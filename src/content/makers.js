// Question makers. Each one builds a fresh problem, so an exam cannot be passed by memorising answers.
// Problems about the J8 are worked out by the real simulator, never typed in by hand.

import { GATES, bitText, rippleAdd, switchOutput, SWITCH_NETS, ALU_OPS, alu } from '../core/logic.js';
import { OPS, assemble, run, encode, decode } from '../core/cpu.js';
import { cacheRun, pipeline, HIT_TICKS, MISS_TICKS } from '../core/speed.js';

const int = (random, low, high) => low + Math.floor(random() * (high - low + 1));
const pick = (random, list) => list[Math.floor(random() * list.length)];

// Keeps the right answer plus up to three different wrong ones.
const choices = (answer, wrong) => [...new Set([answer, ...wrong].map(String))].slice(0, 4);
const near = (n, extra = []) => [...extra.filter(x => x >= 0), n + 1, n > 0 ? n - 1 : n + 2, n + 10];

const program = lines => ({ code: lines.join('\n'), result: run(assemble(lines.join('\n')).ram) });

export const MAKERS = [
  { id: 'm1', chapter: 1, make(random) {
    const net = pick(random, ['row', 'side']), a = int(random, 0, 1), b = 1 - a;
    const out = switchOutput(net, a, b);
    const word = v => (v ? 'on' : 'off');
    return { q: `${SWITCH_NETS[net].name}, between the output and ground. The first switch is ${word(a)} and the second is ${word(b)}. What is the output?`,
      answer: String(out), options: ['0', '1'],
      why: net === 'row' ? 'In a row, the switch that is off leaves a gap. No path to ground, so the output stays at 1.' : 'Side by side, the switch that is on makes a path to ground, so the output drops to 0.' };
  } },
  { id: 'm2', chapter: 2, make(random) {
    const n = int(random, 17, 200), columns = [128, 64, 32, 16, 8, 4, 2, 1].filter(c => n & c);
    return { q: `Type this binary number as an ordinary number: ${bitText(n, 8)}`, answer: String(n), why: `Add the columns that hold a 1: ${columns.join(' + ')} = ${n}.` };
  } },
  { id: 'm2b', chapter: 2, make(random) {
    const n = int(random, 5, 15), columns = [8, 4, 2, 1].filter(c => n & c);
    return { q: `Type ${n} as a 4-bit binary number.`, answer: bitText(n, 4), why: `${n} = ${columns.join(' + ')}, so put a 1 in ${columns.length > 1 ? 'those columns' : 'that column'}: ${bitText(n, 4)}.` };
  } },
  { id: 'm3', chapter: 3, make(random) {
    const name = pick(random, ['NAND', 'AND', 'OR', 'XOR']), a = int(random, 0, 1), b = int(random, 0, 1);
    return { q: `A = ${a} and B = ${b} go into ${/^[AOX]/.test(name) ? 'an ' + name : 'a ' + name} gate. What comes out?`, answer: String(GATES[name].fn(a, b)), options: ['0', '1'], why: `${name}: ${GATES[name].rule}` };
  } },
  { id: 'm3b', chapter: 3, make(random) {
    const first = pick(random, ['AND', 'OR', 'XOR', 'NAND']), a = int(random, 0, 1), b = int(random, 0, 1);
    const mid = GATES[first].fn(a, b);
    return { q: `A = ${a} and B = ${b}. They go through ${first}, and the result goes through NOT. What comes out?`, answer: String(1 - mid), options: ['0', '1'], why: `${first} gives ${mid}. NOT flips it to ${1 - mid}.` };
  } },
  { id: 'm4', chapter: 4, make(random) {
    const a = int(random, 3, 12), b = int(random, 1, 15 - a);
    return { q: `Add these and type the 4-bit answer in binary: ${bitText(a, 4)} + ${bitText(b, 4)}`, answer: bitText(a + b, 4), why: `Work from the right and carry when a column makes 2 or 3. In ordinary numbers this is ${a} + ${b} = ${a + b}.` };
  } },
  { id: 'm4b', chapter: 4, make(random) {
    const a = int(random, 8, 15), b = int(random, 17 - a, 15), r = rippleAdd(a, b, 4);
    return { q: `A 4-bit adder adds ${a} + ${b}. The top carry is lost. What number do its four sum bits show?`, answer: String(r.sum), why: `${a} + ${b} = ${a + b}. Four bits cannot show the 16, so ${a + b} − 16 = ${r.sum} is left.` };
  } },
  { id: 'm5', chapter: 5, make(random) {
    const first = int(random, 0, 1);
    return { q: `A clocked bit’s input is ${first} when the clock ticks. Then the input changes to ${1 - first}, and there is no new tick. What does the bit hold?`, answer: String(first), options: ['0', '1'], why: `It copied ${first} at the tick. It ignores its input until the next one.` };
  } },
  { id: 'm6', chapter: 6, make(random) {
    const op = pick(random, ALU_OPS), b = int(random, 1, 7), a = int(random, 8, 15), answer = alu(op.code, a, b);
    return { q: `The ALU gets ${a} (${bitText(a, 4)}) and ${b} (${bitText(b, 4)}). The job is ${op.name}. What comes out, as an ordinary number?`, answer: String(answer), options: choices(answer, [...ALU_OPS.map(o => alu(o.code, a, b)), ...near(answer)]),
      why: op.code < 2 ? `${a} ${op.code ? '−' : '+'} ${b} = ${answer}.` : `Line up the bits. ${op.name} gives ${bitText(answer, 4)}, which is ${answer}.` };
  } },
  { id: 'm7', chapter: 7, make(random) {
    const op = pick(random, OPS.filter(o => o.operand)), n = int(random, 10, 15), byte = encode(op.name, n);
    const other = OPS.filter(o => o.operand && o !== op);
    return { q: `On the J8, ${op.name} is job ${op.code}. What does the byte ${bitText(byte >> 4, 4)} ${bitText(n, 4)} mean?`, answer: decode(byte).text,
      options: choices(decode(byte).text, [`${op.name} ${n - 8}`, `${pick(random, other).name} ${n}`, `${op.name} ${n === 15 ? 14 : n + 1}`]), why: `The first half is ${op.code}, so the job is ${op.name}. The second half, ${bitText(n, 4)}, is ${n}.` };
  } },
  { id: 'm7b', chapter: 7, make(random) {
    const n = int(random, 1, 15);
    return { q: `ADD is job 2. Type the eight bits for ADD ${n}.`, answer: bitText(encode('ADD', n), 8), why: `0010 for job 2, then ${bitText(n, 4)} for ${n}.` };
  } },
  { id: 'm8', chapter: 8, make(random) {
    const at = int(random, 2, 13);
    return { q: `The program counter is ${at}. The CPU fetches and does an ADD instruction. What is the program counter now?`, answer: String(at + 1), options: choices(at + 1, [at, at + 2, 0]), why: `Fetch moves the program counter on by one, and ADD does not change it. So it is ${at + 1}.` };
  } },
  { id: 'm8b', chapter: 8, make(random) {
    const x = int(random, 2, 9), y = int(random, 20, 60), { code, result } = program([`SET ${x}`, 'ADD 14', 'STOP', `14: ${y}`]);
    return { q: 'What is in A when this program stops?', code, answer: String(result.a), why: `SET puts ${x} in A. ADD 14 adds what is in box 14, which is ${y}. The 14 is a place, not an amount. So A is ${result.a}.` };
  } },
  { id: 'm9', chapter: 9, make(random) {
    const x = int(random, 30, 60), y = int(random, 3, 20), { code, result } = program(['LOAD 14', 'SUB 15', 'SAVE 13', 'ADD 13', 'SHOW', 'STOP', `14: ${x}`, `15: ${y}`]);
    return { q: 'What does this program show?', code, answer: String(result.screen[0]), why: `${x} − ${y} = ${x - y}. SAVE copies that into box 13 and leaves it in A. ADD 13 then adds it to itself: ${result.screen[0]}.` };
  } },
  { id: 'm9b', chapter: 9, make(random) {
    const n = int(random, 10, 15), v = int(random, 40, 99), { code, result } = program([`LOAD ${n}`, 'SHOW', `SET ${n}`, 'STOP', `${n}: ${v}`]);
    return { q: 'What does this program show?', code, answer: String(result.screen[0]), why: `LOAD ${n} gets the number that is in box ${n}, which is ${v}. SET comes after SHOW, so it does not matter.` };
  } },
  { id: 'm10', chapter: 10, make(random) {
    const start = int(random, 6, 15), down = pick(random, [2, 3]), from = start - (start % down);
    const { code, result } = program([`SET ${from}`, 'SUB 15', 'SHOW', 'JZERO 5', 'JUMP 1', 'STOP', `15: ${down}`]);
    return { q: 'How many numbers does this program show before it stops?', code, answer: String(result.screen.length), why: `It takes ${down} away each time round and shows ${result.screen.join(', ')}. When A reaches 0, JZERO leaves the loop.` };
  } },
  { id: 'm10b', chapter: 10, make(random) {
    const add = int(random, 2, 9), turns = 3;
    const code = ['ADD 15', 'SHOW', 'JUMP 0', `15: ${add}`].join('\n');
    const shown = run(assemble(code).ram, { maxOutputs: turns }).screen;
    return { q: 'A starts at 0. What is the third number this program shows?', code, answer: String(shown[2]), why: `Each time round adds ${add}. It shows ${shown.join(', ')} and carries on.` };
  } },
  { id: 'm11', chapter: 11, make(random) {
    const count = int(random, 4, 9), { ticks } = pipeline(count, true);
    return { q: `A pipeline has 3 stages and nothing goes wrong. How many ticks until ${count} instructions are finished?`, answer: String(ticks), options: choices(ticks, [count, count * 3, count + 3]), why: `The first takes 3 ticks. The other ${count - 1} finish one tick apart: 3 + ${count - 1} = ${ticks}.` };
  } },
  { id: 'm11b', chapter: 11, make(random) {
    const [a, b, c] = [int(random, 0, 4), int(random, 5, 9), int(random, 10, 15)];
    const list = pick(random, [[a, b, a, a], [a, b, a, c], [a, a, a, b]]), r = cacheRun(list);
    return { q: `The cache is empty and has room for 4 boxes. A hit costs ${HIT_TICKS} tick and a miss costs ${MISS_TICKS}. The CPU reads boxes ${list.join(', ')}. How many ticks is that?`, answer: String(r.ticks), why: `The first visit to each box is a miss and every repeat is a hit: ${list.length - r.hits} × ${MISS_TICKS} + ${r.hits} × ${HIT_TICKS} = ${r.ticks}.` };
  } },
  { id: 'm12', chapter: 12, make(random) {
    const order = ['Register', 'Cache', 'RAM', 'SSD'], i = int(random, 0, 2);
    const two = [order[i], order[int(random, i + 1, 3)]];
    return { q: `Which can the CPU reach faster: ${two[random() < 0.5 ? 0 : 1] === two[0] ? two.join(' or ') : [...two].reverse().join(' or ')}?`, answer: two[0], options: two, why: 'From fastest to slowest: registers, cache, RAM, SSD. The faster ones are smaller.' };
  } },
];
