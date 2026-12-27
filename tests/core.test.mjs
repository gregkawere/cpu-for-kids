import test from 'node:test';
import assert from 'node:assert/strict';
import * as logic from '../src/core/logic.js';
import { OPS, PROGRAM_LEVELS, assemble, boot, checkProgram, decode, encode, run, tick, toText } from '../src/core/cpu.js';
import { cacheRun, pipeline } from '../src/core/speed.js';
import { cleanProgress, dueCards, emptyProgress, openProgress, recordAnswer, REVIEW_GAPS } from '../src/core/progress.js';

const go = (text, options) => run(assemble(text).ram, options);

test('bits convert both ways for every byte', () => {
  for (let n = 0; n < 256; n++) { assert.equal(logic.fromBits(logic.toBits(n, 8)), n); assert.equal(logic.bitText(n, 8), n.toString(2).padStart(8, '0')); }
});

test('switch circuits behave as the gates they are named after', () => {
  for (const a of [0, 1]) for (const b of [0, 1]) {
    assert.equal(logic.switchOutput('one', a), logic.GATES.NOT.fn(a));
    assert.equal(logic.switchOutput('row', a, b), logic.GATES.NAND.fn(a, b));
    assert.equal(logic.switchOutput('side', a, b), 1 - logic.GATES.OR.fn(a, b));
  }
});

const g = (type, ...pins) => ({ type, in: pins });
const SOLVED = {
  not: { gates: [g('NAND', 'A', 'A')], outs: ['g0'] },
  and: { gates: [g('NAND', 'A', 'B'), g('NOT', 'g0')], outs: ['g1'] },
  or: { gates: [g('NOT', 'A'), g('NOT', 'B'), g('NAND', 'g0', 'g1')], outs: ['g2'] },
  xor: { gates: [g('OR', 'A', 'B'), g('NAND', 'A', 'B'), g('AND', 'g0', 'g1')], outs: ['g2'] },
  half: { gates: [g('AND', 'A', 'B'), g('XOR', 'A', 'B')], outs: ['g0', 'g1'] },
};
test('every gate puzzle can be solved with its own parts, at par', () => {
  for (const level of logic.CIRCUIT_LEVELS) {
    const circuit = SOLVED[level.id];
    assert.ok(logic.checkCircuit(circuit, level).pass, level.id);
    assert.equal(circuit.gates.length, level.par, level.id);
    assert.ok(circuit.gates.every(x => level.parts.includes(x.type)), level.id);
  }
});
test('an unwired circuit never passes, and loops are refused', () => {
  for (const level of logic.CIRCUIT_LEVELS) assert.ok(!logic.checkCircuit({ gates: [], outs: level.outs.map(() => null) }, level).pass);
  const circuit = { gates: [g('NOT', null), g('NOT', 'g0')], outs: ['g1'] };
  assert.ok(logic.makesLoop(circuit, 0, 'g1')); assert.ok(logic.makesLoop(circuit, 0, 'g0')); assert.ok(!logic.makesLoop(circuit, 1, 'g0'));
});

test('the ripple adder is right for every pair of 4-bit numbers', () => {
  for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) { const r = logic.rippleAdd(a, b, 4); assert.equal(r.sum + 16 * r.carry, a + b); }
});
test('the latch keeps its bit after either button is released', () => {
  let s = { q: 0, notQ: 1 };
  s = logic.latch(logic.latch(s, true, false), false, false); assert.deepEqual(s, { q: 1, notQ: 0 });
  s = logic.latch(s, false, false); assert.equal(s.q, 1);
  s = logic.latch(logic.latch(s, false, true), false, false); assert.deepEqual(s, { q: 0, notQ: 1 });
});

test('instructions encode and decode', () => {
  assert.equal(encode('ADD', 14), 0b00101110);
  for (const op of OPS) for (let n = 0; n < 16; n++) { const d = decode(encode(op.name, n)); assert.equal(d.op, op); assert.equal(d.operand, n); }
  assert.equal(decode(0xA0).op, null);
});
test('fetch, decode and execute happen in order, and fetch moves the counter', () => {
  let s = boot(assemble('SET 5\nSTOP').ram);
  s = tick(s).state; assert.deepEqual([s.phase, s.pc, s.a], ['decode', 1, 0]);
  s = tick(s).state; assert.deepEqual([s.phase, s.a], ['execute', 0]);
  s = tick(s).state; assert.deepEqual([s.phase, s.a, s.ticks, s.done], ['fetch', 5, 3, 1]);
});
test('tick never changes the state it was given', () => {
  const s = Object.freeze({ ...boot(assemble('SET 3\nSAVE 9\nSHOW\nSTOP').ram) }); Object.freeze(s.ram); Object.freeze(s.screen);
  let now = s; while (!now.halted) { now = tick(now).state; Object.freeze(now.ram); Object.freeze(now.screen); }
  assert.equal(s.ram[9], 0); assert.equal(now.ram[9], 3);
});
test('sums wrap at 8 bits and set the carry flag, for every pair of bytes', () => {
  for (let a = 0; a < 256; a += 5) for (let b = 0; b < 256; b += 3) {
    const plus = go(`LOAD 14\nADD 15\nSTOP\n14: ${a}\n15: ${b}`), minus = go(`LOAD 14\nSUB 15\nSTOP\n14: ${a}\n15: ${b}`);
    assert.deepEqual([plus.a, plus.carry], [(a + b) % 256, a + b > 255 ? 1 : 0]);
    assert.deepEqual([minus.a, minus.carry], [(a - b + 256) % 256, a < b ? 1 : 0]);
  }
});
test('jumps, faults, wrap-around and the safety limit', () => {
  assert.deepEqual(go('SET 0\nJZERO 3\nSTOP\nSET 9\nSHOW\nSTOP').screen, [9]);
  assert.deepEqual(go('SET 1\nJZERO 3\nSTOP\nSHOW\nSTOP').screen, []);
  assert.match(go('0: 200').fault, /not an instruction/);
  const loop = go('JUMP 0', { maxInstructions: 50 }); assert.equal(loop.halted, false); assert.equal(loop.done, 50);
  let s = boot(new Array(16).fill(encode('SHOW'))); for (let i = 0; i < 48; i++) s = tick(s).state; assert.equal(s.pc, 0);
});
test('the assembler explains mistakes and round-trips', () => {
  const messages = text => assemble(text).errors.map(e => e.message).join(' ');
  assert.match(messages('FLY 3'), /not an instruction/); assert.match(messages('ADD'), /needs a number/); assert.match(messages('ADD 16'), /0 to 15/);
  assert.match(messages('300'), /255/); assert.match(messages('STOP 1'), /does not take/); assert.match(messages('16: 1'), /no box 16/); assert.match(messages('ADD 1 2'), /too many/);
  const { ram, kinds } = assemble('load 14 # a comment\n\nSTOP\n14: 0\n15: 46'), again = assemble(toText(ram, kinds));
  assert.deepEqual(again.ram, ram); assert.equal(again.kinds[15], 'num');
});
test('every programming challenge has a working answer, and its starting program fails', () => {
  for (const level of PROGRAM_LEVELS) {
    const { ram, errors } = assemble(level.answer); assert.deepEqual(errors, [], level.id);
    const result = checkProgram(ram, level); assert.ok(result.pass, `${level.id}: ${result.why}`);
    assert.ok(!checkProgram(assemble(level.start).ram, level).pass, level.id);
  }
});
test('challenges reject answers that only work for the example numbers', () => {
  const level = PROGRAM_LEVELS.find(l => l.id === 'addtwo');
  assert.ok(!checkProgram(assemble('LOAD 13\nSHOW\nSTOP\n13: 42').ram, level).pass);
  assert.match(checkProgram(assemble('JUMP 0').ram, level).why, /never stopped/);
});

test('cache and pipeline models', () => {
  assert.deepEqual(cacheRun([1, 1, 1]), { cache: [1], ticks: 12, hits: 2 });
  assert.equal(cacheRun([0, 1, 2, 3, 4, 0]).hits, 0);
  assert.equal(cacheRun([0, 1, 2, 3, 0, 4, 0]).hits, 2);
  assert.equal(pipeline(5, true).ticks, 7); assert.equal(pipeline(5, false).ticks, 15); assert.equal(pipeline(5, true, 1).ticks, 9); assert.equal(pipeline(5, false, 1).ticks, 15);
});

test('progress survives bad data, carries over from version 1 and works with no storage', () => {
  assert.deepEqual(cleanProgress(null, null), emptyProgress());
  assert.deepEqual(cleanProgress({ goals: [], seen: 'x', review: null }, null), emptyProgress());
  assert.deepEqual(cleanProgress(null, { seen: ['ram', 4], solved: ['ram'], best: 9 }).seen, ['ram']);
  const none = openProgress(null); none.save(); assert.equal(none.saved, false);
  const box = new Map(), storage = { getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v), removeItem: k => box.delete(k) };
  const p = openProgress(storage); p.data.goals['1.one'] = true; p.save(); assert.equal(openProgress(storage).data.goals['1.one'], true);
  p.reset(); assert.deepEqual(openProgress(storage).data, emptyProgress());
});
test('missed questions come back on schedule and then leave', () => {
  const data = emptyProgress(); let now = 1000;
  recordAnswer(data, 'x', true, now); assert.deepEqual(data.review, {});
  recordAnswer(data, 'x', false, now); assert.deepEqual(dueCards(data, now), ['x']);
  for (const gap of REVIEW_GAPS.slice(1)) { recordAnswer(data, 'x', true, now); assert.deepEqual(dueCards(data, now), []); recordAnswer(data, 'x', true, now); now += gap; assert.deepEqual(dueCards(data, now), ['x']); }
  recordAnswer(data, 'x', true, now); assert.deepEqual(data.review, {});
});
