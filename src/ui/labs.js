// One hands-on lab per chapter. Each gets an empty element and done(goalId).

import { h, s, button, bitButton, redraw, say } from './dom.js';
import { circuitPuzzle } from './circuit.js';
import { machine } from './machine.js';
import { tour } from './tour3d.js';
import { CIRCUIT_LEVELS, SWITCH_NETS, switchOutput, bitText, toBits, rippleAdd, latch, ALU_OPS, alu } from '../core/logic.js';
import { OPS, PROGRAM_LEVELS, checkProgram, decode } from '../core/cpu.js';
import { cacheRead, pipeline } from '../core/speed.js';

const randomInt = (low, high) => low + Math.floor(Math.random() * (high - low + 1));
const area = (root, cls = '') => { const box = h('div', { class: cls }); root.append(box); return box; };
const tabs = (items, current, onpick, label) => h('div', { class: 'tabs', role: 'group', 'aria-label': label }, items.map(([id, name]) =>
  button(name, () => onpick(id), { 'aria-pressed': String(id === current) })));

function switches(root, done) {
  const box = area(root);
  let net = 'one', a = 0, b = 0;
  const paint = () => {
    const { inputs, name, gate } = SWITCH_NETS[net], out = switchOutput(net, a, b), drains = !out;
    const spots = net === 'one' ? [[200, 215]] : net === 'row' ? [[200, 180], [200, 250]] : [[140, 215], [260, 215]];
    const on = [a, b];
    if (drains && !(net === 'side' && a && b)) done(net);
    const sw = ([x, y], i) => s('g', { class: 'switch' + (on[i] ? ' on' : ''), role: 'button', tabindex: 0, 'aria-pressed': String(!!on[i]), 'aria-label': `Switch ${'AB'[i]} ${on[i]}`, onclick: () => flip(i), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(i); } } },
      s('rect', { class: 'reach', x: x - 62, y: y - 28, width: 90, height: 56 }),
      s('path', { class: on[i] ? 'flow' : 'cold', d: `M${x} ${y - 25} V${y - 16} ${on[i] ? `V${y + 16}` : `M${x} ${y + 16}`} V${y + 25}` }),
      s('path', { class: 'arm', d: on[i] ? `M${x} ${y - 16} V${y + 16}` : `M${x} ${y + 16} L${x + 18} ${y - 12}` }),
      s('circle', { cx: x, cy: y - 16, r: 4 }), s('circle', { cx: x, cy: y + 16, r: 4 }),
      s('rect', { class: 'pad', x: x - 60, y: y - 17, width: 44, height: 34, rx: 5 }), s('text', { x: x - 38, y: y + 6, 'text-anchor': 'middle' }, `${'AB'[i]} ${on[i]}`));
    const cls = drains ? 'flow' : 'cold';
    const joins = net === 'one' ? [`M200 110 V190`, `M200 240 V300`] : net === 'row' ? ['M200 110 V155', 'M200 205 V225', 'M200 275 V300'] : ['M200 110 V140 H140 V190', 'M200 140 H260 V190', 'M140 240 V275 H200 V300', 'M260 240 V275 H200'];
    redraw(box, tabs(Object.entries(SWITCH_NETS).map(([id, n]) => [id, n.name]), net, id => { net = id; a = b = 0; paint(); }, 'Circuit'),
      s('svg', { class: 'schematic', viewBox: '40 0 330 335', role: 'group', 'aria-label': name },
        s('text', { x: 200, y: 20, 'text-anchor': 'middle' }, 'Power (1)'),
        s('path', { class: 'hot', d: 'M200 28 V42 l-9 5 18 9 -18 9 18 9 -18 9 9 5 V110' }), s('text', { x: 215, y: 70 }, 'resistor'),
        joins.map(d => s('path', { class: cls, d })),
        s('path', { class: out ? 'hot' : 'cold', d: 'M200 110 H305' }), s('circle', { cx: 200, cy: 110, r: 5 }),
        s('g', { class: 'lamp ' + (out ? 'one' : 'zero') }, s('circle', { cx: 326, cy: 110, r: 21 }), s('text', { x: 326, y: 116, 'text-anchor': 'middle' }, String(out)), s('text', { class: 'lamp-name', x: 326, y: 150, 'text-anchor': 'middle' }, 'Output')),
        s('path', { class: 'ground', d: 'M178 300 H222 M186 307 H214 M193 314 H207' }), s('text', { x: 232, y: 312 }, 'Ground (0)'),
        spots.map(sw)),
      say(drains ? 'There is a clear path to the ground, so the output is pulled down to 0.' : 'There is a gap on every path to the ground, so the output stays at 1.'),
      h('table', { class: 'truth' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'A'), inputs === 2 && h('th', { scope: 'col' }, 'B'), h('th', { scope: 'col' }, 'Output'))),
        h('tbody', {}, (inputs === 2 ? [[0, 0], [0, 1], [1, 0], [1, 1]] : [[0], [1]]).map(r => h('tr', { class: r[0] === a && (inputs === 1 || r[1] === b) ? 'here' : '' }, r.map(v => h('td', {}, String(v))), h('td', {}, String(switchOutput(net, r[0], r[1]))))))),
      h('p', { class: 'note' }, `This pattern has a name you will meet in chapter 3: ${gate}.`));
  };
  const flip = i => { if (i) b = 1 - b; else a = 1 - a; paint(); };
  paint();
}

function bits(root, done) {
  const box = area(root);
  let value = 0, target = 5, made = 0, note = 'Tap the bits that add up to the target.';
  const paint = () => redraw(box,
    h('p', { class: 'target' }, 'Make ', h('b', {}, String(target))),
    h('div', { class: 'bits' }, toBits(value, 8).map((bit, i) => bitButton(bit, () => { value ^= 128 >> i; look(); }, { worth: 128 >> i }))),
    h('p', { class: 'sum' }, value ? [128, 64, 32, 16, 8, 4, 2, 1].filter(c => value & c).join(' + ') + ' = ' : '', h('b', {}, String(value))),
    say(note), h('div', { class: 'controls' }, button('New target', () => { next(); paint(); }), button('All off', () => { value = 0; paint(); }, { class: 'quiet' })));
  const next = () => { const old = target; while (target === old || target === value) target = randomInt(made < 1 ? 3 : 20, made < 1 ? 15 : 250); };
  const look = () => {
    note = value < target ? 'Too small so far.' : 'Too big. Turn something off.';
    if (value === 255) done('max');
    if (value === target) {
      made++; note = `Yes, ${bitText(value, 8)} is ${value}. That is ${made} made.`;
      if (made >= 3) done('three');
      next();
    } else if (value === 255) note = 'All eight are on: 255, the most a byte can hold.';
    paint();
  };
  paint();
}

function gates(root, done) {
  const box = area(root);
  const open = id => {
    box.replaceChildren(tabs(CIRCUIT_LEVELS.slice(0, 4).map(l => [l.id, l.name]), id, open, 'Gate to build'));
    circuitPuzzle(box, CIRCUIT_LEVELS.find(l => l.id === id), done);
  };
  open('not');
}

function adder(root, done) {
  root.append(h('h3', {}, 'Add two bits with gates'));
  circuitPuzzle(root, CIRCUIT_LEVELS[4], done);
  root.append(h('h3', {}, 'Four full adders in a line'));
  const box = area(root);
  let a = 5, b = 1, asking = false, correct = 0, note = 'Flip any bit and watch the carries move from right to left.';
  const paint = () => {
    const r = rippleAdd(a, b, 4), cols = [...r.columns].reverse();
    if (!asking && r.columns.every(c => c.carryOut)) { done('ripple'); note = 'Every column passed on a carry. That is the longest wait this adder can have.'; }
    const row = (label, cells) => h('tr', {}, h('th', { scope: 'row' }, label), cells.map(c => h('td', {}, c)));
    const hide = v => (asking ? '?' : String(v));
    const guess = h('input', { inputmode: 'numeric', size: 5, autocomplete: 'off' });
    redraw(box, h('table', { class: 'adder' }, h('tbody', {},
      row('Carry in', cols.map(c => h('span', { class: !asking && c.carryIn ? 'carry-on' : '' }, hide(c.carryIn)))),
      row(`A = ${a}`, cols.map((c, i) => bitButton(c.a, () => { a ^= 8 >> i; asking = false; note = 'Changed A.'; paint(); }, { label: `A${8 >> i}` }))),
      row(`B = ${b}`, cols.map((c, i) => bitButton(c.b, () => { b ^= 8 >> i; asking = false; note = 'Changed B.'; paint(); }, { label: `B${8 >> i}` }))),
      row(asking ? 'Sum' : `Sum = ${r.sum}`, cols.map(c => h('span', { class: 'sum-bit' + (!asking && c.sum ? ' on' : '') }, hide(c.sum)))))),
    !asking && h('p', {}, r.carry ? `A carry falls off the left end. The true answer is ${a + b}, but four bits can only show ${r.sum}.` : `${a} + ${b} = ${r.sum}`),
    say(note),
    asking ? h('form', { class: 'ask', onsubmit: e => {
      e.preventDefault(); if (!guess.value.trim()) return;
      const right = Number(guess.value) === r.sum; asking = false;
      if (right) correct++;
      note = right ? `Correct. That is ${correct}.` : `The sum bits show ${r.sum}. Follow the carries to see why.`;
      if (correct >= 3) done('predict');
      paint(); box.querySelector('.ask-me')?.focus();
    } }, h('label', {}, 'What number will the four sum bits show? ', guess), h('button', { type: 'submit', class: 'primary' }, 'Check'))
      : h('div', { class: 'controls' }, button('Ask me one', () => { a = randomInt(1, 15); b = randomInt(1, 15); asking = true; note = 'Work it out in columns. If the total passes 15, take away 16.'; paint(); box.querySelector('form input').focus(); }, { class: 'ask-me' })));
  };
  paint();
}

function memory(root, done) {
  root.append(h('h3', {}, 'Two NAND gates in a loop'), h('p', {}, 'Each output feeds the other gate. Press and let go.'));
  const loop = area(root);
  let state = { q: 0, notQ: 1 }, was = 'The loop is holding a 0.', stored = false;
  const push = (set, reset) => {
    state = latch(latch(state, set, reset), false, false);
    was = set ? 'You let go, and it is still 1. The loop remembered.' : 'Back to 0, and it stays there.';
    if (set) { stored = true; done('set'); } else if (stored) done('reset');
    paint();
  };
  const paint = () => redraw(loop,
    s('svg', { class: 'schematic', viewBox: '0 0 360 200', role: 'img', 'aria-label': `Two NAND gates, each feeding the other. Stored bit ${state.q}.` },
      s('path', { class: state.q ? 'hot' : 'cold', d: 'M190 55 H330 M260 55 V88 L95 118 V135 H120' }),
      s('path', { class: state.notQ ? 'hot' : 'cold', d: 'M190 145 H330 M230 145 V112 L95 82 V65 H120' }),
      s('path', { class: 'hot', d: 'M50 45 H120 M50 155 H120' }),
      [[55, 'NAND'], [145, 'NAND']].map(([y, t]) => s('g', { class: 'gate' }, s('rect', { x: 120, y: y - 24, width: 70, height: 48, rx: 5 }), s('text', { x: 155, y: y + 5, 'text-anchor': 'middle' }, t))),
      s('text', { x: 10, y: 50 }, 'Set'), s('text', { x: 4, y: 160 }, 'Reset'),
      s('g', { class: 'lamp ' + (state.q ? 'one' : 'zero') }, s('circle', { cx: 335, cy: 55, r: 19 }), s('text', { x: 335, y: 61, 'text-anchor': 'middle' }, String(state.q)))),
    h('div', { class: 'controls' }, button('Press set', () => push(true, false)), button('Press reset', () => push(false, true))), say(was));
  paint();

  root.append(h('h3', {}, 'A bit that waits for the clock'), h('p', {}, 'The stored bit copies the input only when the clock ticks.'));
  const clocked = area(root);
  let input = 0, bit = 0, history = [], note = 'Change the input. Nothing happens until you tick.';
  const paint2 = () => {
    if (bit === 1 && input === 0) { done('hold'); note = 'The input is 0, but the bit still holds the 1 it copied at the last tick.'; }
    redraw(clocked, h('div', { class: 'clocked' }, bitButton(input, () => { input = 1 - input; note = 'The input changed. The stored bit did not.'; paint2(); }, { label: 'Input' }),
      button('Tick the clock', () => { bit = input; history = [...history, bit].slice(-10); note = `Tick. The bit copied the ${bit}.`; paint2(); }, { class: 'primary' }),
      h('span', { class: 'stored' + (bit ? ' on' : '') }, 'Stored bit ', h('b', {}, String(bit)))),
    say(note), h('p', { class: 'note' }, history.length ? `Copied at each tick so far: ${history.join(' ')}` : 'No ticks yet.'));
  };
  paint2();
}

function aluLab(root, done) {
  const box = area(root);
  let a = 12, b = 10, code = 0;
  const seen = new Set();
  const paint = () => {
    const result = alu(code, a, b), raw = ALU_OPS[code].fn(a, b);
    seen.add(code);
    if (seen.size === 4) done('each');
    if (result === 0 && a && b) done('zero');
    if (code === 0 && raw > 255) done('wrap');
    const number = (label, v, set) => h('label', { class: 'slider' }, h('span', {}, `${label} = ${v}`), h('input', { type: 'range', min: 0, max: 255, value: v, oninput: e => { set(Number(e.target.value)); paint(); } }), h('code', {}, bitText(v, 8)));
    redraw(box, number('First number', a, v => { a = v; }), number('Second number', b, v => { b = v; }),
      h('div', { class: 'job' }, h('span', {}, 'Job bits'), toBits(code, 2).map((v, i) => bitButton(v, () => { code ^= 2 >> i; paint(); }, { label: i ? 'right' : 'left' }))),
      h('div', { class: 'units' }, ALU_OPS.map(o => h('div', { class: 'unit' + (o.code === code ? ' chosen' : '') }, h('span', {}, `${bitText(o.code, 2)} ${o.name}`), h('b', {}, String(alu(o.code, a, b))), h('code', {}, bitText(alu(o.code, a, b), 8)), h('span', { class: 'unit-note' }, o.code === code ? 'let through' : 'ignored')))),
      h('p', { class: 'target' }, 'Out comes ', h('b', {}, String(result))),
      say(raw > 255 || raw < 0 ? `The true answer is ${raw}. It does not fit in 8 bits, so it wraps around to ${result}.` : `All four circuits did their job. The chooser let ${ALU_OPS[code].name} through.`));
  };
  paint();
}

function decodeLab(root, done) {
  const box = area(root);
  let byte = 65;
  const paint = () => {
    const d = decode(byte);
    if (byte === 0x2E) done('add');
    if (byte === 0x55) done('set');
    if (!d.op) done('bad');
    const half = (from, label) => h('div', { class: 'half' }, h('span', {}, label), h('div', { class: 'bits' }, [0, 1, 2, 3].map(i => bitButton((byte >> (7 - from - i)) & 1, () => { byte ^= 128 >> (from + i); paint(); }, { worth: 8 >> i }))));
    const letter = byte >= 33 && byte < 127 ? String.fromCharCode(byte) : 'no printed letter';
    redraw(box, h('div', { class: 'halves' }, half(0, 'What to do (job number)'), half(4, 'Which box or number')),
      h('div', { class: 'readings' }, [['As an instruction', d.text], ['As a number', byte], ['As a letter', letter]].map(([n, v]) => h('div', { class: 'reading' }, h('span', {}, n), h('b', {}, String(v)))),
        h('div', { class: 'reading' }, h('span', {}, 'As a shade of grey'), h('b', { class: 'shade', style: `background:rgb(${byte},${byte},${byte})`, role: 'img', 'aria-label': `${Math.round(byte / 2.55)}% bright` }))),
      say(d.means),
      h('table', { class: 'truth codes' }, h('caption', {}, 'The J8 instruction set'), h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Job'), h('th', { scope: 'col' }, 'Bits'), h('th', { scope: 'col' }, 'Name'), h('th', { scope: 'col' }, 'What it does'))),
        h('tbody', {}, OPS.map(o => h('tr', { class: d.op === o ? 'here' : '' }, h('td', {}, String(o.code)), h('td', {}, bitText(o.code, 4)), h('td', {}, o.name), h('td', {}, o.means('n')))))));
  };
  paint();
}

function cycle(root, done) {
  root.append(h('h3', {}, 'Watch one program'), h('p', {}, 'This program adds two boxes and saves the answer. Take it one step at a time.'));
  machine(area(root), { text: 'LOAD 14\nADD 15\nSAVE 13\nSHOW\nSTOP\n13: 0\n14: 25\n15: 17', onHalt: () => done('watch') });
  root.append(h('h3', {}, 'Now you be the CPU'));
  const score = h('p', { class: 'target', 'aria-live': 'polite' }), box = area(root);
  root.insertBefore(score, box);
  let streak = 0;
  const show = () => { score.replaceChildren('In a row: ', h('b', {}, `${streak} of 5`)); };
  const fresh = () => {
    const [x, y, z] = [randomInt(2, 15), randomInt(20, 60), randomInt(1, 19)];
    const lines = [Math.random() < 0.5 ? `SET ${x}` : 'LOAD 14', 'ADD 14', Math.random() < 0.5 ? 'SUB 15' : 'ADD 15', 'SHOW', 'SET ' + randomInt(0, 15), 'ADD 15', 'STOP', `14: ${y}`, `15: ${z}`];
    box.replaceChildren();
    machine(box, { text: lines.join('\n'), askA: true, onAnswer: ok => { streak = ok ? streak + 1 : 0; show(); if (streak >= 5) done('predict'); } });
    box.append(button('Give me a new program', fresh));
  };
  show(); fresh();
}

const programLab = chapter => (root, done) => {
  const levels = PROGRAM_LEVELS.filter(l => l.chapter === chapter), box = area(root), drafts = {};
  const open = id => {
    const level = levels.find(l => l.id === id), place = h('div'), result = say(''), hint = h('p', { class: 'hint', hidden: true }, level.hint);
    box.replaceChildren(tabs(levels.map(l => [l.id, l.name]), id, open, 'Challenge'), h('p', {}, level.brief), place,
      h('div', { class: 'controls' }, button('Test my program', () => {
        const r = checkProgram(m.ram, level); result.textContent = r.why; result.classList.toggle('won', r.pass);
        if (r.pass) done(id);
      }, { class: 'primary' }), button('Give me a hint', () => { hint.hidden = !hint.hidden; }, { class: 'quiet' }), button('Start again', () => { delete drafts[id]; open(id); }, { class: 'quiet' })), result, hint);
    const m = machine(place, { text: drafts[id] || level.start, editable: true, onChange: () => { drafts[id] = m.text; result.textContent = ''; result.classList.remove('won'); } });
  };
  open(levels[0].id);
};

function speed(root, done) {
  root.append(h('h3', {}, 'The cache'), h('p', {}, 'Read 12 boxes, any you like, repeats allowed. The cache holds the last 4 different boxes. A hit costs 1 tick and a miss costs 10.'));
  const box = area(root);
  let cache = [], log = [], ticks = 0;
  const read = n => { if (log.length >= 12) return; const r = cacheRead(cache, n); cache = r.cache; ticks += r.ticks; log.push([n, r.hit]); if (log.length === 12 && ticks <= 50) done('cache'); paint(); };
  const paint = () => redraw(box, h('div', { class: 'boxes' }, Array.from({ length: 8 }, (_, i) => button(`Box ${i}`, () => read(i), { class: cache.includes(i) ? 'cached' : '' }))),
    h('p', { class: 'cache-line' }, 'In the cache: ', cache.length ? cache.map(n => h('b', {}, String(n))) : 'nothing yet'),
    h('p', { class: 'reads' }, log.map(([n, hit]) => h('span', { class: hit ? 'hit' : 'missed' }, `${n} ${hit ? 'hit' : 'miss'}`))),
    say(`${log.length} of 12 reads, ${ticks} ticks.` + (log.length < 12 ? '' : ticks <= 50 ? ' Fast. You used the same few boxes again and again, which is what most programs do.' : ' Too slow. Each new box costs a long trip. Try using fewer different boxes.')),
    h('div', { class: 'controls' }, button('Start again', () => { cache = []; log = []; ticks = 0; paint(); })));
  paint();

  root.append(h('h3', {}, 'The pipeline'));
  const pipe = area(root);
  let count = 5, overlap = false, jump = false, answered = false, note = 'First guess the ticks for this setting. Then the chart appears.';
  const paint2 = () => {
    const r = pipeline(count, overlap, jump ? 1 : -1), guess = h('input', { inputmode: 'numeric', size: 4, autocomplete: 'off' });
    const change = f => () => { f(); answered = false; note = 'New setting. What is your guess?'; paint2(); };
    redraw(pipe, h('div', { class: 'controls' }, button('One fewer', change(() => { count = Math.max(3, count - 1); })), h('b', {}, `${count} instructions`), button('One more', change(() => { count = Math.min(7, count + 1); })),
      button('Overlap', change(() => { overlap = !overlap; }), { 'aria-pressed': String(overlap) }), button('Second one is a jump', change(() => { jump = !jump; }), { 'aria-pressed': String(jump) })),
    !answered && h('form', { class: 'ask', onsubmit: e => {
      e.preventDefault(); if (!guess.value.trim()) return;
      answered = true; const right = Number(guess.value) === r.ticks;
      note = `${right ? 'Correct' : 'Not quite'}: ${r.ticks} ticks.` + (jump && overlap ? ' The two instructions after the jump were already started. They are thrown away, and that costs 2 ticks.' : '');
      if (right && overlap) done('pipe');
      if (jump && overlap) done('jump');
      paint2();
    } }, h('label', {}, 'Ticks until all are finished? ', guess), h('button', { type: 'submit', class: 'primary' }, 'Check')),
    answered && h('div', { class: 'scroll', tabindex: 0, role: 'group', 'aria-label': 'Pipeline chart' }, h('table', { class: 'pipe' }, h('caption', {}, 'F fetch, D decode, E execute'), h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Tick'), Array.from({ length: r.ticks }, (_, t) => h('th', { scope: 'col' }, String(t + 1))))),
      h('tbody', {}, r.starts.map((start, i) => h('tr', {}, h('th', { scope: 'row' }, jump && i === 1 ? 'Jump' : String(i + 1)), Array.from({ length: r.ticks }, (_, t) => { const stage = 'FDE'[t - start]; return h('td', { class: stage ? 'stage-' + stage : '' }, stage || ''); })))))),
    say(note));
  };
  paint2();
}

export const LABS = { switches, bits, gates, adder, memory, alu: aluLab, decode: decodeLab, cycle, write: programLab(9), loops: programLab(10), speed, tour };

