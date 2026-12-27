// The J8 on screen: CPU parts, 16 memory boxes, and values that travel between them.

import { h, s, button, calm } from './dom.js';
import { OPS, boot, tick, decode, encode, assemble, toText } from '../core/cpu.js';
import { bitText } from '../core/logic.js';

export function machine(root, { text = 'STOP', editable = false, showText = false, askA = false, onAnswer, onHalt, onChange } = {}) {
  let { ram, kinds } = assemble(text);
  let state = boot(ram), timer = null, asked = false, clearWires = null;
  const parts = {}, rows = [];

  const tile = (id, name, note) => {
    const value = h('b', { class: 'tile-value' });
    const extra = h('span', { class: 'tile-extra' });
    parts[id] = { box: h('div', { class: 'tile tile-' + id }, h('span', { class: 'tile-name' }, name), value, extra, note && h('span', { class: 'tile-note' }, note)), value, extra };
    return parts[id].box;
  };
  const wires = s('svg', { class: 'wires', 'aria-hidden': 'true' });
  const cpu = h('div', { class: 'cpu' },
    tile('pc', 'Program counter', 'next box to fetch'), tile('ir', 'Instruction register', 'doing now'),
    tile('control', 'Control', 'what it means'), tile('a', 'A register', 'working on'),
    tile('alu', 'ALU', 'does sums'), tile('screen', 'Screen'));
  const memory = h('div', { class: 'memory', role: 'group', 'aria-label': 'Memory, 16 boxes' });
    const voice = h('p', { class: 'say', 'aria-live': 'polite' }, 'Press “One step” to begin.');
  const ask = h('form', { class: 'ask', hidden: true, onsubmit: answer });

  const stepButton = button('One step', () => { stop(); step(); }, { class: 'primary' });
  const wholeButton = button('One instruction', () => { stop(); do { if (!step()) break; } while (state.phase !== 'fetch' && !state.halted); });
  const runButton = button('Run', () => (timer ? stop() : start()));
  const speed = h('select', { 'aria-label': 'Speed', onchange: () => { if (timer) { stop(); start(); } } },
    h('option', { value: 1100 }, 'Slow'), h('option', { value: 350 }, 'Medium'), h('option', { value: 40 }, 'Fast'));
  const resetButton = button('Reset', reset);
  const stage = h('div', { class: 'machine-stage' },
    h('div', { class: 'machine-left' }, cpu, h('div', { class: 'controls' }, stepButton, wholeButton, runButton, speed, resetButton), ask, voice), memory, wires);

  function start() {
    if (state.halted) reset();
    timer = setInterval(() => { if (!step() || state.halted) stop(); }, Number(speed.value));
    runButton.textContent = 'Pause';
  }
  function stop() { clearInterval(timer); timer = null; runButton.textContent = 'Run'; }
  function reset() { stop(); state = boot(ram); asked = false; ask.hidden = true; voice.textContent = 'Ready at box 0.'; wires.replaceChildren(); paint(); }

  // Returns false when the machine is waiting for a prediction or has stopped.
  function step() {
    if (!root.isConnected) { stop(); return false; }
    if (state.halted) return false;
    const { op, operand } = decode(state.ir);
    if (askA && state.phase === 'execute' && !asked && op && ['SET', 'LOAD', 'ADD', 'SUB'].includes(op.name)) {
      const input = h('input', { inputmode: 'numeric', autocomplete: 'off', size: 5 });
      ask.replaceChildren(h('label', {}, `The instruction is ${op.name} ${operand}. What will be in A next? `, input), h('button', { type: 'submit', class: 'primary' }, 'Check'));
      ask.hidden = false; input.focus();
      return false;
    }
    asked = false;
    const result = tick(state);
    state = result.state;
    voice.textContent = result.say;
    paint(result.moves);
    if (state.halted) onHalt?.(state);
    return true;
  }
  function answer(event) {
    event.preventDefault();
    const given = ask.querySelector('input').value.trim();
    if (!/^\d+$/.test(given)) return;
    ask.hidden = true; asked = true; step();
    const right = Number(given) === state.a;
    voice.textContent = (right ? 'Correct. ' : `Not this time: you said ${given}. `) + voice.textContent;
    onAnswer?.(right); stepButton.focus();
  }

  function edit(i, byte, kind) {
    ram[i] = byte; kinds[i] = kind; reset(); buildRows(); onChange?.();
  }
  function buildRows() {
    const active = document.activeElement?.dataset?.cell;
    rows.length = 0;
    memory.replaceChildren(...ram.map((byte, i) => {
      const { op, operand } = decode(byte), isNumber = kinds[i] === 'num' || !op;
      const bits = h('span', { class: 'row-bits' }), meaning = h('span', { class: 'row-meaning' });
      if (editable) {
        meaning.append(h('select', { 'aria-label': `Box ${i}, kind`, 'data-cell': `${i}k`, onchange: e => {
          const name = e.target.value;
          if (name === 'number') edit(i, 0, 'num');
          else edit(i, encode(name, OPS.find(o => o.name === name).operand ? operand : 0), 'op');
        } }, ...OPS.map(o => h('option', { value: o.name, selected: !isNumber && o === op }, o.name)), h('option', { value: 'number', selected: isNumber }, 'number')));
        if (isNumber || op.operand) {
          meaning.append(h('input', { type: 'number', min: 0, max: isNumber ? 255 : 15, value: isNumber ? byte : operand, 'data-cell': `${i}n`,
            'aria-label': isNumber ? `Box ${i}, number from 0 to 255` : `Box ${i}, ${op.operand} for ${op.name}, 0 to 15`,
            onchange: e => {
              const n = Math.max(0, Math.min(isNumber ? 255 : 15, Math.trunc(Number(e.target.value) || 0)));
              edit(i, isNumber ? n : encode(op.name, n), isNumber ? 'num' : 'op');
            } }));
        }
      }
      const row = h('div', { class: 'row' }, h('span', { class: 'row-address' }, String(i)), bits, meaning);
      rows.push({ row, bits, meaning }); parts['ram' + i] = { box: row };
      return row;
    }));
    if (active) memory.querySelector(`[data-cell="${active}"]`)?.focus({ preventScroll: true });
    paint();
  }

  function paint(moves = []) {
    const { op, operand } = decode(state.ir), busy = state.phase !== 'fetch' || state.halted || state.done > 0;
    parts.pc.value.textContent = state.pc;
    parts.ir.value.textContent = bitText(state.ir, 8).replace(/(....)/, '$1 ');
    parts.control.value.textContent = !busy ? 'waiting' : state.phase === 'decode' ? 'not read yet' : op ? op.name + (op.operand ? ' ' + operand : '') : 'unknown';
    parts.a.value.textContent = state.a;
    parts.a.extra.textContent = bitText(state.a, 8);
    parts.alu.value.textContent = state.carry ? 'carry 1' : 'carry 0';
    parts.alu.box.classList.toggle('carry', !!state.carry);
    parts.screen.value.textContent = state.screen.length ? state.screen.slice(-12).join(' ') : 'blank';
    rows.forEach(({ row, bits, meaning }, i) => {
      const byte = state.ram[i];
      row.classList.toggle('next', !state.halted && state.pc === i && state.phase === 'fetch');
      row.classList.toggle('current', state.phase !== 'fetch' && state.at === i);
      bits.textContent = bitText(byte, 8).replace(/(....)/, '$1 ');
      if (!editable) meaning.textContent = kinds[i] === 'num' ? String(byte) : decode(byte).text;
      else {
        const box = meaning.querySelector('input');
        if (box && kinds[i] === 'num') box.value = byte;
      }
    });
    stepButton.disabled = wholeButton.disabled = state.halted;
    draw(moves);
  }

  // Wires are measured from the real positions of the tiles, so they fit any screen width.
  function draw(moves) {
    clearTimeout(clearWires);
    wires.replaceChildren();
    root.querySelectorAll('.lit').forEach(n => n.classList.remove('lit'));
    const frame = stage.getBoundingClientRect();
    if (!frame.width) return;
    wires.setAttribute('viewBox', `0 0 ${frame.width} ${frame.height}`);
    // A value cannot leave a part before the values it depends on have arrived there.
    const lasts = 480, starts = [];
    moves.forEach(({ from }, i) => { starts.push(Math.max(0, ...moves.slice(0, i).map((m, j) => (m.to === from ? starts[j] + lasts : 0)))); });
    const first = performance.now();
    moves.forEach(({ from, to, value }, i) => {
      const a = parts[from]?.box, b = parts[to]?.box;
      if (!a || !b) return;
      b.classList.add('lit');
      if (Number(speed.value) < 100 && timer) return;
      const p = a.getBoundingClientRect(), r = b.getBoundingClientRect();
      const centre = q => [q.left - frame.left + q.width / 2, q.top - frame.top + q.height / 2];
      let [x1, y1] = centre(p), [x2, y2] = centre(r);
      if (from.startsWith('ram')) x1 = p.left - frame.left + 14;
      if (to.startsWith('ram')) x2 = r.left - frame.left + 14;
      const path = `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
      const label = String(value), width = label.length * 9 + 16;
      const chip = s('g', { class: 'chip' }, s('rect', { x: -width / 2, y: -13, width, height: 26, rx: 4 }), s('text', { y: 5, 'text-anchor': 'middle' }, label));
      const line = s('path', { d: path });
      wires.append(line, chip);
      const length = line.getTotalLength(), place = t => { const at = line.getPointAtLength(length * t); chip.setAttribute('transform', `translate(${at.x} ${at.y})`); };
      if (calm()) return place(0.5);
      place(0);
      const began = first + starts[i];
      if (starts[i]) chip.style.visibility = line.style.visibility = 'hidden';
      const move = now => {
        if (!chip.isConnected) return;
        const t = Math.max(0, Math.min(1, (now - began) / lasts));
        if (t > 0) chip.style.visibility = line.style.visibility = '';
        place(t * t * (3 - 2 * t));
        if (t < 1) requestAnimationFrame(move);
      };
      requestAnimationFrame(move);
    });
    clearWires = setTimeout(() => wires.replaceChildren(), calm() ? 4000 : 1500);
  }

  const api = {
    get ram() { return [...ram]; },
    get text() { return toText(ram, kinds); },
    load(newText) {
      const result = assemble(newText);
      if (result.errors.length) return result.errors;
      ram = result.ram; kinds = result.kinds; reset(); buildRows(); onChange?.();
      return [];
    },
    reset,
  };

  root.append(h('div', { class: 'machine' }, stage));
  if (showText) {
    const area = h('textarea', { rows: 10, spellcheck: 'false', 'aria-label': 'Program as text' });
    const note = emptyNote();
    root.append(h('details', { class: 'as-text' }, h('summary', {}, 'Copy or paste a program as text'), area,
      h('div', { class: 'controls' },
        button('Show this program as text', () => { area.value = api.text; }),
        button('Load the text into memory', () => {
          const errors = api.load(area.value);
          note.textContent = errors.length ? errors.map(e => `Line ${e.line}: ${e.message}`).join(' ') : 'Loaded.';
        })), note));
  }
  buildRows();
  return api;
}
const emptyNote = () => h('p', { class: 'say', 'aria-live': 'polite' });
