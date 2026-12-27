// The J8: a small, complete, 8-bit teaching computer.
// One byte per instruction: 4 bits say what to do, 4 bits say which box or number.
// 16 boxes of memory. One working register, A. See docs/MACHINE.md.

export const MEMORY_SIZE = 16;

export const OPS = [
  { code: 0, name: 'STOP', operand: null, means: () => 'Stop the program.' },
  { code: 1, name: 'LOAD', operand: 'box', means: n => `Copy the number in box ${n} into A.` },
  { code: 2, name: 'ADD', operand: 'box', means: n => `Add the number in box ${n} to A.` },
  { code: 3, name: 'SUB', operand: 'box', means: n => `Take the number in box ${n} away from A.` },
  { code: 4, name: 'SAVE', operand: 'box', means: n => `Copy A into box ${n}.` },
  { code: 5, name: 'SET', operand: 'number', means: n => `Put the number ${n} into A.` },
  { code: 6, name: 'JUMP', operand: 'box', means: n => `Go to box ${n} for the next instruction.` },
  { code: 7, name: 'JZERO', operand: 'box', means: n => `If A is 0, go to box ${n}. If not, carry on.` },
  { code: 8, name: 'JCARRY', operand: 'box', means: n => `If the carry flag is 1, go to box ${n}. If not, carry on.` },
  { code: 9, name: 'SHOW', operand: null, means: () => 'Show A on the screen.' },
];
const OP_BY_NAME = Object.fromEntries(OPS.map(op => [op.name, op]));

export const encode = (name, operand = 0) => (OP_BY_NAME[name].code << 4) | (operand & 15);

export function decode(byte) {
  const op = OPS[byte >> 4] || null;
  const operand = byte & 15;
  return {
    op, operand,
    text: op ? op.name + (op.operand ? ' ' + operand : '') : 'not an instruction',
    means: op ? op.means(operand) : `${byte >> 4} is not a job this CPU knows.`,
  };
}

// Text format: one item per line. "ADD 14" or "25" fills the next box; "14: 25" fills box 14.
// "#" starts a comment. Returns { ram, kinds, errors }.
export function assemble(text) {
  const ram = new Array(MEMORY_SIZE).fill(0);
  const kinds = new Array(MEMORY_SIZE).fill('op');
  const errors = [];
  let at = 0;
  text.split('\n').forEach((raw, i) => {
    const line = raw.replace(/#.*/, '').trim();
    if (!line) return;
    const fail = message => errors.push({ line: i + 1, message });
    let body = line;
    const placed = line.match(/^(\d+)\s*:\s*(.*)$/);
    if (placed) { at = Number(placed[1]); body = placed[2]; }
    if (at >= MEMORY_SIZE) return fail(`There is no box ${at}. Boxes go from 0 to 15.`);
    const [word, arg, extra] = body.split(/\s+/);
    if (extra !== undefined) return fail(`“${body}” has too many parts.`);
    if (/^\d+$/.test(word)) {
      if (arg !== undefined) return fail(`“${body}” mixes a number with something else.`);
      if (Number(word) > 255) return fail(`${word} does not fit in a box. The biggest number is 255.`);
      ram[at] = Number(word); kinds[at] = 'num';
    } else {
      const op = OP_BY_NAME[word.toUpperCase()];
      if (!op) return fail(`“${word}” is not an instruction this CPU knows.`);
      if (op.operand && !/^\d+$/.test(arg || '')) return fail(`${op.name} needs a number after it.`);
      if (!op.operand && arg !== undefined) return fail(`${op.name} does not take a number.`);
      if (op.operand && Number(arg) > 15) return fail(`${op.name} can only use numbers from 0 to 15.`);
      ram[at] = encode(op.name, Number(arg || 0));
    }
    at++;
  });
  return { ram, kinds, errors };
}

export const toText = (ram, kinds) => ram
  .map((byte, i) => `${i}: ${kinds[i] === 'num' || !decode(byte).op ? byte : decode(byte).text}`)
  .filter((_, i) => ram[i] !== 0 || kinds[i] === 'num').join('\n');

export const boot = ram => ({
  ram: [...ram], pc: 0, ir: 0, a: 0, carry: 0, screen: [], phase: 'fetch', at: 0,
  halted: false, fault: null, ticks: 0, done: 0,
});

// One phase of fetch, decode, execute. Returns a new state, what moved, and a sentence about it.
export function tick(old) {
  if (old.halted) return { state: old, moves: [], say: 'The program has stopped.' };
  const s = { ...old, ram: [...old.ram], screen: [...old.screen], ticks: old.ticks + 1 };
  const moves = [];
  let say = '';

  if (s.phase === 'fetch') {
    s.at = s.pc;
    s.ir = s.ram[s.pc];
    s.pc = (s.pc + 1) % MEMORY_SIZE;
    s.phase = 'decode';
    moves.push({ from: 'pc', to: 'ram' + s.at, value: s.at }, { from: 'ram' + s.at, to: 'ir', value: s.ir });
    say = `Fetch. The program counter said ${s.at}, so the byte in box ${s.at} is copied into the instruction register. The program counter moves on to ${s.pc}.`;
    return { state: s, moves, say };
  }

  const { op, operand, means } = decode(s.ir);
  if (s.phase === 'decode') {
    s.phase = 'execute';
    moves.push({ from: 'ir', to: 'control', value: op ? op.name : '?' });
    say = op ? `Decode. The first four bits are ${op.code}, which means ${op.name}. ${means}`
      : `Decode. The first four bits are ${s.ir >> 4}. This CPU has no job with that number.`;
    return { state: s, moves, say };
  }

  s.phase = 'fetch';
  s.done++;
  const box = 'ram' + operand, value = s.ram[operand];
  if (!op) {
    s.halted = true;
    s.fault = `Box ${s.at} holds ${s.ir}, which is not an instruction. The CPU cannot tell data from instructions: it does whatever the program counter points at.`;
    say = s.fault;
  } else switch (op.name) {
    case 'STOP': s.halted = true; say = 'Execute. The CPU stops.'; break;
    case 'LOAD':
      s.a = value; moves.push({ from: box, to: 'a', value });
      say = `Execute. ${value} is copied from box ${operand} into A.`; break;
    case 'SET':
      s.a = operand; moves.push({ from: 'ir', to: 'a', value: operand });
      say = `Execute. The number ${operand} goes straight into A.`; break;
    case 'ADD': case 'SUB': {
      const total = op.name === 'ADD' ? old.a + value : old.a - value;
      s.a = total & 255;
      s.carry = total === s.a ? 0 : 1;
      moves.push({ from: 'a', to: 'alu', value: old.a }, { from: box, to: 'alu', value }, { from: 'alu', to: 'a', value: s.a });
      say = `Execute. The ALU works out ${old.a} ${op.name === 'ADD' ? '+' : '−'} ${value}. A becomes ${s.a}.`
        + (s.carry ? ` The true answer, ${total}, does not fit in 8 bits, so it wraps around and the carry flag turns on.` : '');
      break;
    }
    case 'SAVE':
      s.ram[operand] = s.a; moves.push({ from: 'a', to: box, value: s.a });
      say = `Execute. A is copied into box ${operand}. A keeps its ${s.a} too.`; break;
    case 'SHOW':
      s.screen.push(s.a); moves.push({ from: 'a', to: 'screen', value: s.a });
      say = `Execute. ${s.a} appears on the screen.`; break;
    default: {
      const go = op.name === 'JUMP' || (op.name === 'JZERO' && s.a === 0) || (op.name === 'JCARRY' && s.carry === 1);
      if (go) { s.pc = operand; moves.push({ from: 'ir', to: 'pc', value: operand }); }
      const why = { JUMP: '', JZERO: ` A is ${s.a}.`, JCARRY: ` The carry flag is ${s.carry}.` }[op.name];
      say = `Execute.${why} ${go ? `The program counter changes to ${operand}, so that is where the next fetch happens.` : `No jump. The program counter stays at ${s.pc}.`}`;
    }
  }
  return { state: s, moves, say };
}

export function run(ram, { maxInstructions = 5000, maxOutputs = Infinity } = {}) {
  let s = boot(ram);
  while (!s.halted && s.done < maxInstructions && s.screen.length < maxOutputs) s = tick(s).state;
  return s;
}

// Each test overwrites the data boxes in `given`, so a program must work for any numbers.
export const PROGRAM_LEVELS = [
  { id: 'show7', chapter: 9, name: 'Show 7', brief: 'Make the screen show 7, then stop.',
    start: 'STOP', tests: [{ given: {}, screen: [7] }],
    hint: 'Put 7 into A. Then show A. Then stop.', answer: 'SET 7\nSHOW\nSTOP' },
  { id: 'addtwo', chapter: 9, name: 'Add two boxes', brief: 'Add the numbers in boxes 14 and 15. Show the total, then stop.',
    start: 'STOP\n14: 20\n15: 22', tests: [{ given: { 14: 20, 15: 22 }, screen: [42] }, { given: { 14: 3, 15: 9 }, screen: [12] }, { given: { 14: 0, 15: 200 }, screen: [200] }],
    hint: 'LOAD brings the first number into A. ADD can add the second one straight from its box.', answer: 'LOAD 14\nADD 15\nSHOW\nSTOP\n14: 20\n15: 22' },
  { id: 'show40', chapter: 9, name: 'Show 40', brief: 'Show 40, then stop. SET only has four bits for its number, so SET 40 is impossible.',
    start: 'STOP', tests: [{ given: {}, screen: [40] }],
    hint: 'A box can hold any number up to 255. Change a spare box from an instruction to a number.', answer: 'LOAD 15\nSHOW\nSTOP\n15: 40' },
  { id: 'swap', chapter: 9, name: 'Swap', brief: 'Swap the numbers in boxes 14 and 15, then stop.',
    start: 'STOP\n14: 5\n15: 80', tests: [{ given: { 14: 5, 15: 80 }, boxes: { 14: 80, 15: 5 } }, { given: { 14: 255, 15: 0 }, boxes: { 14: 0, 15: 255 } }],
    hint: 'If you copy 15 over 14 straight away, the old 14 is gone. Save it in a spare box first.', answer: 'LOAD 14\nSAVE 13\nLOAD 15\nSAVE 14\nLOAD 13\nSAVE 15\nSTOP\n14: 5\n15: 80' },
  { id: 'countup', chapter: 10, name: 'Count forever', brief: 'Show 1, 2, 3, 4, 5 and keep going without stopping.',
    start: 'STOP\n15: 1', tests: [{ given: {}, starts: [1, 2, 3, 4, 5, 6, 7, 8] }],
    hint: 'Box 15 already holds 1. Add it, show A, then jump back and do it again.', answer: 'ADD 15\nSHOW\nJUMP 0\n15: 1' },
  { id: 'countdown', chapter: 10, name: 'Lift-off', brief: 'Show 5, 4, 3, 2, 1, 0, then stop.',
    start: 'STOP\n15: 1', tests: [{ given: {}, screen: [5, 4, 3, 2, 1, 0] }],
    hint: 'After each SHOW, ask JZERO whether it is time to leave the loop.', answer: 'SET 5\nSHOW\nJZERO 5\nSUB 15\nJUMP 1\nSTOP\n15: 1' },
  { id: 'bigger', chapter: 10, name: 'Which is bigger?', brief: 'Show the bigger of the numbers in boxes 14 and 15, then stop.',
    start: 'STOP\n14: 9\n15: 30', tests: [{ given: { 14: 9, 15: 30 }, screen: [30] }, { given: { 14: 77, 15: 12 }, screen: [77] }, { given: { 14: 8, 15: 8 }, screen: [8] }],
    hint: 'Work out box 14 minus box 15. If the answer went below zero, the carry flag turns on. JCARRY can act on that.', answer: 'LOAD 14\nSUB 15\nJCARRY 6\nLOAD 14\nSHOW\nSTOP\nLOAD 15\nSHOW\nSTOP\n14: 9\n15: 30' },
  { id: 'times', chapter: 10, name: 'Multiply', brief: 'This CPU cannot multiply. Teach it: show box 14 times box 15, then stop. It should work when box 15 is 0 too.',
    start: 'STOP\n14: 6\n15: 7', tests: [{ given: { 14: 6, 15: 7 }, screen: [42] }, { given: { 14: 12, 15: 12 }, screen: [144] }, { given: { 14: 9, 15: 0 }, screen: [0] }, { given: { 14: 0, 15: 3 }, screen: [0] }],
    hint: '6 × 7 is 6 added 7 times. Keep a running total in one box, and count box 15 down to zero.',
    answer: 'LOAD 15\nJZERO 8\nSUB 13\nSAVE 15\nLOAD 12\nADD 14\nSAVE 12\nJUMP 0\nLOAD 12\nSHOW\nSTOP\n12: 0\n13: 1\n14: 6\n15: 7' },
];

export function checkProgram(ram, level) {
  for (const test of level.tests) {
    const start = [...ram];
    for (const [box, n] of Object.entries(test.given)) start[box] = n;
    const end = run(start, test.starts ? { maxOutputs: test.starts.length } : {});
    const data = Object.entries(test.given).map(([box, n]) => `box ${box} = ${n}`).join(' and ');
    const when = data ? `With ${data}: ` : '';
    const wanted = test.screen || test.starts;
    if (end.fault) return { pass: false, why: when + end.fault };
    if (!test.starts && !end.halted) return { pass: false, why: when + 'the program never stopped. Look for a loop with no way out.' };
    if (wanted && wanted.join() !== end.screen.join()) {
      const shown = end.screen.length > 8 ? end.screen.slice(0, 8).join(', ') + '…' : end.screen.join(', ');
      return { pass: false, why: `${when}the screen should show ${wanted.join(', ')}. It showed ${shown || 'nothing'}.` };
    }
    for (const [box, n] of Object.entries(test.boxes || {})) {
      if (end.ram[box] !== n) return { pass: false, why: `${when}box ${box} should end up holding ${n}. It holds ${end.ram[box]}.` };
    }
  }
  return { pass: true, why: level.tests.length > 1 ? `It works, and it passed with ${level.tests.length} different sets of numbers.` : 'It works.' };
}
