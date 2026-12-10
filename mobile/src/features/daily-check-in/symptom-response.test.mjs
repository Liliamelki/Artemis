import assert from 'node:assert/strict';
import test from 'node:test';

import {
  addSymptom,
  confirmNoSymptoms,
  countSymptomDataDays,
  getSymptomDataStatus,
  hasSufficientSymptomData,
  removeSymptom,
  toggleNoSymptoms,
} from './symptom-response.ts';
import {
  getSymptomResponseForDay,
  getSymptomResponseSnapshot,
  saveSymptomResponse,
  subscribeToSymptomResponses,
} from './symptom-response-store.ts';

test('only symptom declarations and explicit no-symptoms days count as data', () => {
  const responsesByDay = new Map([
    ['2026-01-01', { kind: 'symptoms', symptomIds: ['fake-symptom-1'] }],
    ['2026-01-02', { kind: 'none' }],
    ['2026-01-03', { kind: 'unknown' }],
  ]);

  assert.equal(countSymptomDataDays(responsesByDay), 2);
  assert.equal(hasSufficientSymptomData(responsesByDay), false);
});

test('symptom statistics become sufficient at five data days', () => {
  const responsesByDay = new Map([
    ['2026-01-01', { kind: 'symptoms', symptomIds: ['fake-symptom-1'] }],
    ['2026-01-02', { kind: 'none' }],
    ['2026-01-03', { kind: 'symptoms', symptomIds: ['fake-symptom-2'] }],
    ['2026-01-04', { kind: 'none' }],
    ['2026-01-05', { kind: 'symptoms', symptomIds: ['fake-symptom-3'] }],
  ]);

  assert.equal(
    hasSufficientSymptomData(new Map([...responsesByDay].slice(0, 4))),
    false
  );
  assert.equal(countSymptomDataDays(responsesByDay), 5);
  assert.equal(hasSufficientSymptomData(responsesByDay), true);
});

test('symptom data status follows the 4, 5, 30 and 31 day thresholds', () => {
  assert.equal(getSymptomDataStatus(4), 'insufficient');
  assert.equal(getSymptomDataStatus(5), 'limited');
  assert.equal(getSymptomDataStatus(30), 'limited');
  assert.equal(getSymptomDataStatus(31), 'quantity-sufficient');
});

test('empty symptom entries do not count as symptom data days', () => {
  const responsesByDay = new Map([
    ['2026-01-01', { kind: 'symptoms', symptomIds: [] }],
    ['2026-01-02', { kind: 'unknown' }],
  ]);

  assert.equal(countSymptomDataDays(responsesByDay), 0);
});

test('saving or clearing a response updates the in-memory statistics snapshot', () => {
  const dateKey = '2099-12-30';
  let updateCount = 0;
  const unsubscribe = subscribeToSymptomResponses(() => {
    updateCount += 1;
  });

  saveSymptomResponse(dateKey, { kind: 'none' });
  assert.equal(countSymptomDataDays(getSymptomResponseSnapshot()), 1);
  assert.equal(updateCount, 1);
  assert.deepEqual(getSymptomResponseForDay(dateKey), { kind: 'none' });

  saveSymptomResponse(dateKey, { kind: 'unknown' });
  assert.equal(countSymptomDataDays(getSymptomResponseSnapshot()), 0);
  assert.equal(updateCount, 2);
  assert.deepEqual(getSymptomResponseForDay(dateKey), { kind: 'unknown' });
  unsubscribe();
});

test('a no-symptoms declaration can be cleared back to unknown', () => {
  const declared = toggleNoSymptoms({ kind: 'unknown' });
  assert.deepEqual(declared, {
    next: { kind: 'none' },
    requiresConfirmation: false,
  });

  assert.deepEqual(toggleNoSymptoms(declared.next).next, {
    kind: 'unknown',
  });
});

test('adding a symptom replaces the no-symptoms declaration', () => {
  assert.deepEqual(addSymptom({ kind: 'none' }, 'symptom-1'), {
    kind: 'symptoms',
    symptomIds: ['symptom-1'],
  });
});

test('duplicate symptom identifiers are not added twice', () => {
  const current = { kind: 'symptoms', symptomIds: ['symptom-1'] };
  assert.equal(addSymptom(current, 'symptom-1'), current);
});

test('removing the last symptom leaves the response unknown', () => {
  assert.deepEqual(
    removeSymptom(
      { kind: 'symptoms', symptomIds: ['symptom-1'] },
      'symptom-1'
    ),
    { kind: 'unknown' }
  );
});

test('declaring no symptoms with selected symptoms requires confirmation', () => {
  const current = { kind: 'symptoms', symptomIds: ['symptom-1'] };
  const transition = toggleNoSymptoms(current);

  assert.equal(transition.requiresConfirmation, true);
  assert.equal(transition.next, current);
  assert.deepEqual(confirmNoSymptoms(), { kind: 'none' });
});
