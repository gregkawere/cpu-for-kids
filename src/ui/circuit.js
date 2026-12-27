// The gate puzzles. Tap an output, then an input, to join them with a wire.

import { h, s, button, redraw } from './dom.js';
import { evalCircuit, makesLoop, checkCircuit, toBits } from '../core/logic.js';

const GATE_W = 58, GATE_H = 42;

export function circuitPuzzle(root, level, onPass) {
  const circuit = { gates: [], outs: level.outs.map(() => null) };
  let inputs = level.inputs.map(() => 0), held = null, message = 'Add a gate, then join it up.', passed = false, width = 600;
  const box = h('div', { class: 'circuit' });
  const hint = h('p', { class: 'hint', hidden: true }, level.hint);
  root.append(h('p', {}, level.brief), box, button('Give me a hint', () => { hint.hidden = !hint.hidden; }, { class: 'quiet' }), hint);
  const watcher = new ResizeObserver(() => { const w = Math.round(box.clientWidth); if (w && w !== width) { width = w; paint(); } });
  watcher.observe(box);

  const depth = (source, seen = 0) => {
    if (!source || source[0] !== 'g' || seen > 12) return 0;
    return 1 + Math.max(0, ...circuit.gates[Number(source.slice(1))].in.map(x => depth(x, seen + 1)));
  };
  const name = source => (source[0] === 'g' ? `gate ${Number(source.slice(1)) + 1}, ${circuit.gates[Number(source.slice(1))].type}` : `input ${source}`);

  function join(target) {
    if (!held) {
      const old = target.get();
      if (old) { target.set(null); message = 'Wire removed.'; } else message = 'First tap an output (a round dot on the right of an input or a gate). Then tap here.';
      return paint();
    }
    if (target.gate !== undefined && makesLoop(circuit, target.gate, held)) message = 'That would make a loop. Loops can remember things, and you will meet them in chapter 5.';
    else { target.set(held); message = `Joined ${name(held)} to ${target.label}.`; }
    held = null; paint();
  }
  function removeGate(i) {
    circuit.gates.splice(i, 1);
    const fix = x => (!x || x[0] !== 'g' ? x : x === 'g' + i ? null : Number(x.slice(1)) > i ? 'g' + (Number(x.slice(1)) - 1) : x);
    circuit.gates.forEach(g => { g.in = g.in.map(fix); });
    circuit.outs = circuit.outs.map(fix);
    held = null; message = 'Gate removed.'; paint();
  }

  function paint() {
    const named = Object.fromEntries(level.inputs.map((n, i) => [n, inputs[i]]));
    const live = evalCircuit(circuit, named), check = checkCircuit(circuit, level);
    if (check.pass && !passed) { passed = true; message = `It works for every row. You built ${level.name} with ${circuit.gates.length} ${circuit.gates.length === 1 ? 'gate' : 'gates'}.${circuit.gates.length > level.par ? ` It can be done with ${level.par}.` : ''}`; onPass(level.id); }

    const columns = [];
    circuit.gates.forEach((_, i) => { const d = depth('g' + i) - 1; (columns[d] ||= []).push(i); });
    const used = columns.length || 1;
    const height = Math.max(230, 40 + 74 * Math.max(...columns.map(c => (c ? c.length : 0)), 2));
    const at = {};
    level.inputs.forEach((n, i) => { at[n] = [42, height * (i + 1) / (level.inputs.length + 1)]; });
    const left = 74, right = width - 74, slot = (right - left) / used;
    columns.forEach((list, c) => list?.forEach((g, i) => { at['g' + g] = [left + slot * (c + 0.5), height * (i + 1) / (list.length + 1) + (c % 2 ? 9 : 0)]; }));
    const outAt = level.outs.map((_, i) => [width - 40, height * (i + 1) / (level.outs.length + 1)]);
    const outOf = source => (source[0] === 'g' ? [at[source][0] + GATE_W / 2 + 7, at[source][1]] : [at[source][0] + 24, at[source][1]]);
    const tone = v => (v === null || v === undefined ? 'unknown' : v ? 'one' : 'zero');

    const wire = (source, to) => {
      const [x1, y1] = outOf(source), [x2, y2] = to, bend = Math.max(16, Math.abs(x2 - x1) / 2);
      return s('path', { class: 'wire ' + tone(live.values[source]), d: `M${x1} ${y1} C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}` });
    };
    const press = action => ({ role: 'button', tabindex: 0, onclick: action, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); action(); } } });
    const outPort = source => s('g', { class: `port ${tone(live.values[source])}${held === source ? ' held' : ''}`, 'aria-label': `Output of ${name(source)}`, 'aria-pressed': String(held === source),
      ...press(() => { held = held === source ? null : source; message = held ? `Holding ${name(source)}. Now tap where the wire should go.` : 'Let go.'; paint(); }) },
    s('circle', { class: 'reach', cx: outOf(source)[0], cy: outOf(source)[1], r: 17 }), s('circle', { cx: outOf(source)[0], cy: outOf(source)[1], r: 7 }));
    const inPort = (x, y, target) => s('g', { class: `port in ${tone(live.values[target.get()])}${held ? ' ready' : ''}`, 'aria-label': target.label + (target.get() ? `, joined to ${name(target.get())}` : ', empty'), ...press(() => join(target)) },
      s('circle', { class: 'reach', cx: x, cy: y, r: 14 }), s('rect', { x: x - 6, y: y - 6, width: 12, height: 12 }));

    const wires = [], ports = [], bodies = [];
    level.inputs.forEach((n, i) => {
      const [x, y] = at[n];
      bodies.push(s('g', { class: 'source ' + tone(inputs[i]), 'aria-label': `Input ${n} ${inputs[i]}, press to flip`, ...press(() => { inputs[i] = 1 - inputs[i]; message = `Input ${n} is now ${inputs[i]}.`; paint(); }) },
        s('rect', { x: x - 36, y: y - 21, width: 50, height: 42, rx: 6 }), s('text', { x: x - 11, y: y + 6, 'text-anchor': 'middle' }, `${n} ${inputs[i]}`)));
      ports.push(outPort(n));
    });
    circuit.gates.forEach((gate, i) => {
      const [x, y] = at['g' + i];
      bodies.push(s('g', { class: 'gate' }, s('rect', { x: x - GATE_W / 2, y: y - GATE_H / 2, width: GATE_W, height: GATE_H, rx: 5 }), s('text', { x, y: y + 5, 'text-anchor': 'middle' }, gate.type)));
      gate.in.forEach((source, pin) => {
        const px = x - GATE_W / 2 - 5, py = gate.in.length === 1 ? y : y + (pin ? 14 : -14);
        if (source) wires.push(wire(source, [px, py]));
        ports.push(inPort(px, py, { gate: i, label: `input ${pin + 1} of gate ${i + 1}, ${gate.type}`, get: () => gate.in[pin], set: v => { gate.in[pin] = v; } }));
      });
      ports.push(outPort('g' + i));
      bodies.push(s('g', { class: 'remove', 'aria-label': `Remove gate ${i + 1}, ${gate.type}`, ...press(() => removeGate(i)) },
        s('circle', { class: 'reach', cx: x, cy: y - GATE_H / 2 - 8, r: 12 }), s('text', { x, y: y - GATE_H / 2 - 4, 'text-anchor': 'middle' }, '×')));
    });
    level.outs.forEach((n, i) => {
      const [x, y] = outAt[i], v = live.outs[i];
      if (circuit.outs[i]) wires.push(wire(circuit.outs[i], [x - 24, y]));
      bodies.push(s('g', { class: 'lamp ' + tone(v) }, s('circle', { cx: x + 4, cy: y, r: 20 }), s('text', { x: x + 4, y: y + 6, 'text-anchor': 'middle' }, v === null ? '?' : String(v)), s('text', { class: 'lamp-name', x: x + 4, y: y + 38, 'text-anchor': 'middle' }, n)));
      ports.push(inPort(x - 24, y, { label: `the ${n} lamp`, get: () => circuit.outs[i], set: v2 => { circuit.outs[i] = v2; } }));
    });

    const table = h('table', { class: 'truth' }, h('thead', {}, h('tr', {}, ...level.inputs.map(n => h('th', { scope: 'col' }, n)), ...level.outs.flatMap(n => [h('th', { scope: 'col' }, `${n} wanted`), h('th', { scope: 'col' }, `${n} now`)]))),
      h('tbody', {}, check.rows.map((r, i) => h('tr', { class: (r.ok ? 'good' : '') + (toBits(i, inputs.length).join() === inputs.join() ? ' here' : '') },
        r.bits.map(b => h('td', {}, String(b))), r.want.flatMap((w, j) => [h('td', {}, String(w)), h('td', { class: r.got[j] === w ? 'match' : 'miss' }, r.got[j] === null ? '?' : `${r.got[j]} ${r.got[j] === w ? '✓' : '✗'}`)])))));

    redraw(box,
      h('div', { class: 'controls' }, h('span', {}, 'Add a gate:'), ...level.parts.map(type => button(type, () => {
        if (circuit.gates.length >= 7) message = 'Seven gates is plenty. Remove one first.';
        else { circuit.gates.push({ type, in: type === 'NOT' ? [null] : [null, null] }); message = `${type} added. Tap a round output, then a square input, to join them.`; }
        paint();
      })), button('Clear', () => { circuit.gates = []; circuit.outs = level.outs.map(() => null); held = null; message = 'Cleared.'; paint(); }, { class: 'quiet' })),
      s('svg', { class: 'board', viewBox: `0 0 ${width} ${height}`, width, height, role: 'group', 'aria-label': `Circuit board for ${level.name}` }, bodies, wires, ports),
      h('p', { class: 'say' + (check.pass ? ' won' : ''), 'aria-live': 'polite' }, message), table);
  }
  paint();
}
