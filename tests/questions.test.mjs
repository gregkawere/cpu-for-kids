import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS } from '../src/content/questions.js';
import { MAKERS } from '../src/content/makers.js';
import { CHAPTERS, PARTS } from '../src/content/chapters.js';
import { TOUR } from '../src/content/tour.js';
import { EXAMS, buildSet, getQuestion, isRight, mark, seededRandom } from '../src/core/exam.js';

test('ids are unique and every chapter has enough questions', () => {
  const ids = [...QUESTIONS, ...MAKERS].map(q => q.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const c of CHAPTERS) { assert.ok(QUESTIONS.filter(q => q.chapter === c.n).length >= 5); assert.ok(MAKERS.some(m => m.chapter === c.n)); }
});
test('fixed questions have different options and an explanation', () => {
  for (const q of QUESTIONS) { assert.equal(new Set([q.answer, ...q.wrong]).size, 4, q.id); assert.ok(q.why.length > 20, q.id); }
});
test('the right answer cannot be guessed from its length', () => {
  const longest = QUESTIONS.filter(q => q.wrong.every(w => w.length < q.answer.length)).length / QUESTIONS.length;
  const shortest = QUESTIONS.filter(q => q.wrong.every(w => w.length > q.answer.length)).length / QUESTIONS.length;
  assert.ok(longest < 0.4, `longest ${longest}`); assert.ok(shortest < 0.4, `shortest ${shortest}`);
});
test('the right answer cannot be guessed from its position', () => {
  const places = [0, 0, 0, 0];
  for (let seed = 0; seed < 4000; seed++) { const q = getQuestion('3a', seededRandom(seed)); places[q.options.indexOf(q.answer)]++; }
  for (const n of places) assert.ok(n > 850 && n < 1150, String(places));
});
test('made questions are sound for hundreds of different seeds', () => {
  for (const maker of MAKERS) for (let seed = 0; seed < 400; seed++) {
    const q = getQuestion(maker.id, seededRandom(seed)), where = `${maker.id} seed ${seed}: ${JSON.stringify(q)}`;
    assert.ok(q.q && q.why && q.answer !== '' && !/undefined|NaN|null/.test(JSON.stringify(q)), where);
    if (q.options) { assert.equal(q.options.filter(o => o === q.answer).length, 1, where); assert.equal(new Set(q.options).size, q.options.length, where); assert.ok(q.options.length >= 2, where); }
    else assert.match(q.answer, /^\d+$/, where);
  }
});
test('exams have the right size, no repeats and cover every chapter', () => {
  for (const exam of EXAMS) for (let seed = 0; seed < 50; seed++) {
    const set = buildSet(exam.chapters, exam.size, seededRandom(seed));
    assert.equal(set.length, exam.size); assert.equal(new Set(set.map(q => q.id)).size, exam.size);
    assert.deepEqual([...new Set(set.map(q => q.chapter))].sort((a, b) => a - b), exam.chapters);
  }
});
test('marking', () => {
  assert.ok(isRight({ answer: '12' }, ' 12 ')); assert.ok(isRight({ answer: '0101' }, '101')); assert.ok(isRight({ answer: '00101110' }, '0010 1110'));
  assert.ok(!isRight({ answer: '0' }, '')); assert.ok(!isRight({ answer: '12' }, '1e1')); assert.ok(!isRight({ answer: '12' }, null));
  const set = buildSet([1, 2, 3, 4], 12, seededRandom(1)), all = set.map(q => q.answer);
  assert.ok(mark(set, all).pass);
  const ten = mark(set, all.map((a, i) => (i < 2 ? 'zzz' : a))); assert.equal(ten.score, 10); assert.ok(ten.pass);
  assert.ok(!mark(set, all.map((a, i) => (i < 3 ? 'zzz' : a))).pass);
});
test('course structure', () => {
  assert.deepEqual(CHAPTERS.map(c => c.n), PARTS.flatMap(p => p.chapters));
  for (const c of CHAPTERS) assert.ok(c.predict.options[c.predict.answer] && c.goals.length && c.story.length >= 3);
  const parts = TOUR.flatMap(l => l.parts); assert.equal(parts.length, 28); assert.equal(new Set(parts.map(p => p.id)).size, 28);
  for (const p of parts) assert.equal(new Set([p.answer, ...p.wrong]).size, 3, p.id);
});
