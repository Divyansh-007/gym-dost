import assert from 'node:assert/strict';
import test from 'node:test';
import { exerciseTrend, milestoneStatus, targetStatus, validateSet } from '../src/workouts.js';

const lift = 'bench-press';
const workout = (id, date, status = 'completed') => ({ id, date, status });
const set = (id, workoutId, kg, reps, exerciseId = lift) => ({ id, workoutId, exerciseId, kg, reps });
const target = { exerciseId: lift, date: '2026-12-02', kg: 45, reps: 8, sets: 3 };
const milestone = { exerciseId: lift, kg: 45, reps: 8 };

test('normalizes numeric form input and supports bodyweight sets', () => {
  assert.deepEqual(validateSet({ kg: ' 45.5 ', reps: '8' }), { kg: 45.5, reps: 8 });
  assert.deepEqual(validateSet({ kg: '0', reps: 3 }), { kg: 0, reps: 3 });
});

test('rejects blank, nonnumeric, non-finite, and negative weights', () => {
  for (const kg of ['', ' ', null, false, [], 'missing', NaN, Infinity, -0.1]) {
    assert.throws(() => validateSet({ kg, reps: 8 }));
  }
});

test('rejects missing, zero, negative, fractional, and non-finite reps', () => {
  for (const reps of ['', null, 0, -1, 1.5, '8.5', Infinity]) {
    assert.throws(() => validateSet({ kg: 45, reps }));
  }
});

test('rejects negative and nondecimal weight text before conversion', () => {
  for (const kg of ['-1e-324', '0x20', '0b1000']) {
    assert.throws(() => validateSet({ kg, reps: 8 }), RangeError, kg);
  }
  assert.deepEqual(validateSet({ kg: '.5', reps: '08' }), { kg: 0.5, reps: 8 });
});

test('rejects fractional and nondecimal rep text before conversion', () => {
  for (const reps of ['8.0000000000000001', '0x20', '0b1000']) {
    assert.throws(() => validateSet({ kg: 45, reps }), RangeError, reps);
  }
});

test('accepts decimal reps with an all-zero fractional part', () => {
  assert.deepEqual(validateSet({ kg: '45', reps: '8.0' }), { kg: 45, reps: 8 });
  assert.deepEqual(validateSet({ kg: '45', reps: '08.000' }), { kg: 45, reps: 8 });
});

test('accepts a decimal target set count with an all-zero fractional part', () => {
  const workouts = [workout('a', '2026-12-02')];
  const sets = [set('s1', 'a', 45, 8), set('s2', 'a', 45, 8), set('s3', 'a', 45, 8)];
  assert.equal(targetStatus({ ...target, sets: '3.000' }, workouts, sets, '2026-12-02'), 'achieved');
  assert.throws(() => targetStatus({ ...target, sets: '3.0000000000000001' }, workouts, sets, '2026-12-02'), RangeError);
});

test('rejects unsafe integer weights, reps, and target set counts', () => {
  const unsafe = '9007199254740993';

  assert.throws(() => validateSet({ kg: unsafe, reps: 8 }), RangeError);
  assert.throws(() => validateSet({ kg: 45, reps: unsafe }), RangeError);
  assert.throws(() => validateSet({ kg: 45, reps: Number.MAX_SAFE_INTEGER + 1 }), RangeError);
  assert.throws(() => targetStatus({ ...target, sets: unsafe }, [], [], '2026-12-02'), RangeError);
  assert.deepEqual(validateSet({ kg: 0, reps: '9007199254740991' }), {
    kg: 0,
    reps: Number.MAX_SAFE_INTEGER,
  });
});

test('gives each completed exercise session its total volume and underlying sets', () => {
  const workouts = [workout('one', '2026-11-30')];
  const benchSets = [set('s1', 'one', 45, 8), set('s2', 'one', 45, 8), set('s3', 'one', 45, 7)];
  const sets = [...benchSets, set('s4', 'one', 120, 5, 'deadlift')];

  assert.deepEqual(exerciseTrend(workouts, sets, lift, 'volume'), [
    { workoutId: 'one', date: '2026-11-30', value: 1035, sets: benchSets },
  ]);
});

test('uses the heaviest set even when another set contributes more volume', () => {
  const workouts = [workout('one', '2026-11-30')];
  const sets = [set('s1', 'one', 45, 8), set('s2', 'one', 40, 12), set('s3', 'one', 40, 7)];
  assert.equal(exerciseTrend(workouts, sets, lift, 'heaviest')[0].value, 45);
});

test('sorts same-day sessions by ID and leaves gaps for drafts and missed weeks', () => {
  const workouts = [
    workout('d', '2026-12-14'),
    workout('b', '2026-11-30'),
    workout('draft', '2026-12-07', 'draft'),
    workout('empty', '2026-12-08'),
    workout('a', '2026-11-30'),
  ];
  const sets = [
    set('s2', 'a', 15, 4), set('s1', 'a', 14, 4),
    set('s3', 'draft', 22, 4), set('s4', 'd', 20, 4),
    set('s5', 'b', 18, 4), set('orphan', 'missing', 100, 9),
  ];
  const points = exerciseTrend(workouts, sets, lift, 'heaviest');

  assert.deepEqual(points.map(({ workoutId, date }) => [workoutId, date]), [
    ['a', '2026-11-30'], ['b', '2026-11-30'], ['d', '2026-12-14'],
  ]);
  assert.deepEqual(points[0].sets.map(({ id }) => id), ['s1', 's2']);
});

test('requires all qualifying target sets in the same completed workout', () => {
  const workouts = [
    workout('a', '2026-11-30'), workout('b', '2026-12-02'),
    workout('draft', '2026-12-01', 'draft'),
  ];
  const sets = [
    set('s1', 'a', 45, 8), set('s2', 'a', 46, 10), set('s3', 'b', 45, 8),
    set('s4', 'a', 48, 7), set('s5', 'a', 44, 10), set('s6', 'a', 45, 8, 'deadlift'),
    set('s7', 'draft', 45, 8), set('s8', 'draft', 45, 8), set('s9', 'draft', 45, 8),
  ];

  assert.equal(targetStatus(target, workouts, sets, '2026-12-02'), 'active');
});

test('recalculates both goals from a corrected workout', () => {
  const workouts = [workout('a', '2026-12-02')];
  const sets = [set('s1', 'a', 45, 8), set('s2', 'a', 47, 9), set('s3', 'a', 45, 8)];
  const correction = sets.map((entry) => ({ ...entry, reps: 7 }));

  assert.equal(targetStatus(target, workouts, sets, '2026-12-07'), 'achieved');
  assert.equal(targetStatus(target, workouts, correction, '2026-12-07'), 'overdue');
  assert.deepEqual(milestoneStatus(milestone, workouts, sets), set('s1', 'a', 45, 8));
  assert.equal(milestoneStatus(milestone, workouts, correction), null);
});

test('uses a Monday-to-Sunday week across a calendar-year change', () => {
  const weeklyTarget = { ...target, date: '2026-12-31' };
  const monday = workout('monday', '2027-01-04');
  const sunday = workout('sunday', '2027-01-03');
  const sets = [
    set('s1', 'monday', 45, 8), set('s2', 'monday', 45, 8), set('s3', 'monday', 45, 8),
    set('s4', 'sunday', 45, 8), set('s5', 'sunday', 45, 8), set('s6', 'sunday', 45, 8),
  ];

  assert.equal(targetStatus(weeklyTarget, [monday], sets, '2026-12-27'), 'upcoming');
  assert.equal(targetStatus(weeklyTarget, [monday], sets, '2027-01-03'), 'active');
  assert.equal(targetStatus(weeklyTarget, [monday], sets, '2027-01-04'), 'overdue');
  assert.equal(targetStatus(weeklyTarget, [sunday], sets, '2027-01-03'), 'achieved');
  assert.equal(targetStatus(weeklyTarget, [sunday], sets, '2027-01-02'), 'active');
});

test('finds the earliest qualifying completed set for the selected exercise', () => {
  const workouts = [
    workout('later', '2026-12-02'), workout('draft', '2026-11-20', 'draft'),
    workout('earliest', '2026-11-30'), workout('different', '2026-11-22'),
  ];
  const sets = [
    set('d', 'later', 46, 8), set('z', 'draft', 50, 15), set('e', 'different', 46, 8, 'deadlift'),
    set('b', 'earliest', 46, 8), set('a', 'earliest', 50, 7),
  ];
  assert.deepEqual(milestoneStatus(milestone, workouts, sets), set('b', 'earliest', 46, 8));
});

test('rejects invalid calendar dates and accepts real leap days', () => {
  const workouts = [workout('a', '2024-02-29')];
  const sets = [set('s1', 'a', 45, 8)];

  assert.equal(exerciseTrend(workouts, sets, lift, 'heaviest')[0].date, '2024-02-29');
  assert.throws(() => exerciseTrend([workout('a', '2026-02-29')], sets, lift, 'heaviest'), RangeError);
  assert.throws(() => targetStatus({ ...target, date: '2026-02-30' }, [], [], '2026-12-02'), RangeError);
  assert.throws(() => targetStatus(target, [], [], '2026-12-2'), RangeError);
});

test('rejects an unknown trend metric and a nonpositive target set count', () => {
  assert.throws(() => exerciseTrend([], [], lift, 'unknown'), RangeError);
  assert.throws(() => targetStatus({ ...target, sets: 0 }, [], [], '2026-12-02'), RangeError);
});

test('sorts positioned sets by logging order with an ID tie-breaker and fallback', () => {
  const workouts = [workout('one', '2026-12-02')];
  const sets = [
    set('a', 'one', 40, 8),
    { ...set('c', 'one', 42, 8), position: 1 },
    { ...set('d', 'one', 43, 8), position: 0 },
    { ...set('b', 'one', 41, 8), position: 1 },
  ];

  assert.deepEqual(exerciseTrend(workouts, sets, lift, 'heaviest')[0].sets.map(({ id }) => id), [
    'd', 'b', 'c', 'a',
  ]);
});
