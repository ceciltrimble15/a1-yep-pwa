import test from 'node:test';
import assert from 'node:assert/strict';
import { HERITAGE_SOURCE_LESSON, canOpenHeritagePathway } from './heritageSources.js';
import { VERIFIED_HISTORY_LESSONS } from './verifiedLessons.js';
import { INTERNET_AGE_LESSONS } from './internetAgeLessons.js';

test('heritage lesson is discoverable without replacing existing history lessons', () => {
  const all = [...VERIFIED_HISTORY_LESSONS, ...INTERNET_AGE_LESSONS, HERITAGE_SOURCE_LESSON];
  assert.equal(all.length, 8);
  assert.equal(new Set(all.map(l => l.id)).size, 8);
  assert.ok(HERITAGE_SOURCE_LESSON.sources.some(s => s.label.startsWith('Primary source:')));
  assert.equal(HERITAGE_SOURCE_LESSON.scenes.length, 2);
});

test('lineage source comparison is restricted to older pathways with distinct activities', () => {
  for (const id of ['7-10', '11-13', 'unknown']) assert.equal(canOpenHeritagePathway(id), false);
  for (const id of ['14-17', '18-24']) {
    assert.equal(canOpenHeritagePathway(id), true);
    assert.ok(HERITAGE_SOURCE_LESSON.pathwayDirections[id]);
  }
  assert.notEqual(...Object.values(HERITAGE_SOURCE_LESSON.pathwayDirections));
});

test('the supported answer does not treat a legal label as proof of family ancestry', () => {
  assert.deepEqual(HERITAGE_SOURCE_LESSON.challenge.choices.filter(c => c.correct).map(c => c.id), ['record-only']);
  assert.match(HERITAGE_SOURCE_LESSON.challenge.choices.find(c => c.correct).label, /more evidence/);
});
