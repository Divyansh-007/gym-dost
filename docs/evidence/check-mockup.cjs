const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const markup = readFileSync(path.join(__dirname, 'workout-timeline-mockup.html'), 'utf8');
const elements = new Map();
function element(selector) {
  if (!elements.has(selector)) {
    elements.set(selector, {
      listeners: new Map(),
      children: Array.from({ length: 6 }, () => ({ focus() {} })),
      setAttribute(name, value) { this[name] = value; },
      addEventListener(name, handler) { this.listeners.set(name, handler); }
    });
  }
  return elements.get(selector);
}

const exercise = element('#exercise');
const metricButtons = ['volume', 'load'].map(metric => {
  const button = element(metric);
  button.dataset = { metric };
  return button;
});
exercise.value = 'Bench press';
vm.runInNewContext(markup.match(/<script>([\s\S]*?)<\/script>/)[1], {
  document: { querySelector: element, querySelectorAll: () => metricButtons }
});

assert.equal(element('#value').textContent, '1,035 kg');
assert.equal(element('polyline').points.split(' ').length, 6);
assert.equal((element('#timeline').innerHTML.match(/<details/g) || []).length, 6);
assert.match(element('#timeline').innerHTML, /Set 3 · 45 kg × 7/);
element('#points').listeners.get('click')({
  target: { closest: () => ({ dataset: { index: '3' } }) }
});
assert.equal(element('#value').textContent, '765 kg');
assert.equal(element('#comparison').textContent, '17 Nov · −212.5 kg vs last session');
assert.match(element('#timeline').innerHTML, /<details open><summary class="session"><div>17 Nov/);
element('load').listeners.get('click')();
assert.equal(element('#value').textContent, '42.5 kg');
assert.equal(element('load')['aria-pressed'], true);
exercise.value = 'Squat';
exercise.listeners.get('change')();
assert.equal(element('#value').textContent, '60 kg');
assert.equal(element('#goal').textContent, '62.5 kg · 3 × 8 reps');

console.log('Mockup check passed for six sessions, the selected dip, both metrics, and exercise switching.');
