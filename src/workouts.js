const millisecondsPerDay = 24 * 60 * 60 * 1000;

function formNumber(value, syntax) {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return NaN;
  const text = value.trim();
  return syntax.test(text) ? Number(text) : NaN;
}

function positiveInteger(value, label) {
  const number = formNumber(value, /^\d+(?:\.0+)?$/);
  if (!Number.isSafeInteger(number) || number < 1) {
    throw new RangeError(`${label} must be a positive whole number.`);
  }
  return number;
}

export function validateSet({ kg, reps }) {
  const weight = formNumber(kg, /^(?:\d+(?:\.\d+)?|\.\d+)$/);
  if (!Number.isFinite(weight) || weight < 0 || weight > Number.MAX_SAFE_INTEGER) {
    throw new RangeError('Weight must be zero or a positive number.');
  }
  return { kg: weight, reps: positiveInteger(reps, 'Reps') };
}

function calendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new RangeError('Enter a valid calendar date in YYYY-MM-DD format.');
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new RangeError('Enter a valid calendar date in YYYY-MM-DD format.');
  }
  return date;
}

function compareAscending(first, second) {
  if (first < second) return -1;
  if (first > second) return 1;
  return 0;
}

function compareSets(first, second) {
  const firstPosition = first.position ?? Infinity;
  const secondPosition = second.position ?? Infinity;
  return compareAscending(firstPosition, secondPosition) || compareAscending(first.id, second.id);
}

function completedExerciseSessions(workouts, sets, exerciseId) {
  const setsByWorkout = new Map();
  for (const set of sets) {
    if (set.exerciseId !== exerciseId) continue;
    if (!setsByWorkout.has(set.workoutId)) setsByWorkout.set(set.workoutId, []);
    setsByWorkout.get(set.workoutId).push(set);
  }

  const sessions = [];
  for (const workout of workouts) {
    const exerciseSets = setsByWorkout.get(workout.id);
    if (workout.status !== 'completed' || !exerciseSets) continue;
    sessions.push({
      workoutId: workout.id,
      date: workout.date,
      time: calendarDate(workout.date).getTime(),
      sets: exerciseSets.sort(compareSets),
    });
  }

  return sessions.sort((first, second) => (
    first.time - second.time || compareAscending(first.workoutId, second.workoutId)
  ));
}

export function exerciseTrend(workouts, sets, exerciseId, metric) {
  if (metric !== 'heaviest' && metric !== 'volume') {
    throw new RangeError('Choose the heaviest or volume trend metric.');
  }
  return completedExerciseSessions(workouts, sets, exerciseId).map((session) => ({
    workoutId: session.workoutId,
    date: session.date,
    value: metric === 'heaviest'
      ? session.sets.reduce((max, set) => Math.max(max, set.kg), 0)
      : session.sets.reduce((total, set) => total + set.kg * set.reps, 0),
    sets: session.sets,
  }));
}

export function targetStatus(target, workouts, sets, today) {
  const targetDate = calendarDate(target.date);
  const todayTime = calendarDate(today).getTime();
  const { kg, reps } = validateSet(target);
  const requiredSets = positiveInteger(target.sets, 'Sets');

  // Treat the supplied local dates as UTC midnights for calendar arithmetic.
  const daysSinceMonday = (targetDate.getUTCDay() + 6) % 7;
  const weekStart = targetDate.getTime() - daysSinceMonday * millisecondsPerDay;
  const nextWeekStart = weekStart + 7 * millisecondsPerDay;
  if (todayTime < weekStart) return 'upcoming';

  for (const session of completedExerciseSessions(workouts, sets, target.exerciseId)) {
    if (session.time < weekStart || session.time >= nextWeekStart || session.time > todayTime) continue;
    const matchingSets = session.sets.filter((set) => set.kg >= kg && set.reps >= reps);
    if (matchingSets.length >= requiredSets) return 'achieved';
  }

  return todayTime < nextWeekStart ? 'active' : 'overdue';
}

export function milestoneStatus(milestone, workouts, sets) {
  const { kg, reps } = validateSet(milestone);
  for (const session of completedExerciseSessions(workouts, sets, milestone.exerciseId)) {
    const matchingSet = session.sets.find((set) => set.kg >= kg && set.reps >= reps);
    if (matchingSet) return matchingSet;
  }
  return null;
}
