// The rotatable 3D tour, drawn on a plain 2D canvas with no library.
// It redraws only when something changes, so it uses no power while idle.

import { h, button, redraw, calm } from './dom.js';
import { TOUR } from '../content/tour.js';
import { store } from './store.js';

// id, label, x, y, z, width, height, depth, colour, how far it lifts when exploded
const fins = Array.from({ length: 5 }, (_, i) => ['cooler', '', -3.55 + i * 0.24, 1.95, -1.65, 0.08, 0.22, 1.4, '#c3d3df', 3]);
const SCENES = [
  [['board', 'Motherboard', 0, 0, 0, 9, 0.16, 7, '#1c63a8', 0], ['socket', 'CPU socket', -0.8, 0.22, -0.9, 2.65, 0.25, 2.6, '#d6c9a2', 1], ['package', 'CPU package', -0.8, 0.5, -0.9, 2.05, 0.23, 2, '#dfe6ec', 2],
    ['cooler', 'Cooler', -3.05, 1.5, -1.65, 1.2, 0.7, 1.5, '#8fa5b5', 3], ...fins,
    ...[0, 1, 2].map(i => ['ram', i === 1 ? 'RAM' : '', 2.1 + i * 0.58, 0.38, -1, 0.27, 0.55, 3.8, '#7cc576', 1]),
    ['pcie', 'PCIe slot', -0.8, 0.22, 1.55, 4.2, 0.32, 0.36, '#e6d59e', 1], ['ssd', 'M.2 SSD', 1, 0.3, 2.55, 2.7, 0.16, 0.65, '#4fb3c4', 1], ['chipset', 'Chipset', -2.7, 0.3, 2.65, 1.2, 0.45, 1.1, '#7f90a8', 1],
    ['power', 'Power and VRM', 0.3, 0.28, -2.9, 2.1, 0.35, 0.6, '#e39a55', 1], ...[0, 1, 2].map(i => ['ports', i === 1 ? 'Ports' : '', -4, 0.45, -2.4 + i * 1.4, 0.75, 0.7, 0.85, '#b9c8d6', 1]),
    ['firmware', 'Firmware', 3.3, 0.22, 2.35, 0.95, 0.2, 0.6, '#9a86c9', 1], ['firmware', 'Battery', 3.35, 0.25, 1.15, 0.7, 0.2, 0.7, '#d9dce0', 1]],
  [['die', 'Silicon die', 0, 0, 0, 8, 0.2, 5.5, '#5a6f8c', 0], ...[0, 1, 2, 3].map(i => ['cores', 'Core ' + (i + 1), -2.7 + i * 1.8, 0.3, -0.9, 1.5, 0.4, 2, '#7cc576', 1]),
    ['cache', 'Shared cache', 0, 0.25, 1, 6.8, 0.3, 0.75, '#e39a55', 1.7], ['controller', 'Memory controller', 2.5, 0.25, 2, 2, 0.32, 0.65, '#4fb3c4', 1.3], ['buses', 'Interconnect', -1.45, 0.2, 2, 4, 0.22, 0.45, '#b7a5e0', 1.2]],
  [['cycle', 'Core', 0, 0, 0, 8, 0.15, 5.7, '#456f9e', 0], ['decoder', 'Decoder', -2.65, 0.35, -1.6, 2.05, 0.5, 1.1, '#7fb9e0', 1], ['control', 'Control unit', 0, 0.4, -1.6, 2.05, 0.6, 1.1, '#b7a5e0', 1], ['clock', 'Clock', 2.6, 0.35, -1.6, 1.8, 0.5, 1.1, '#e39a55', 1],
    ['registers', 'Registers', -2.55, 0.3, 0.25, 2.2, 0.4, 1.1, '#7cc576', 1], ['alu', 'ALU', 0.35, 0.5, 0.25, 2.55, 0.8, 1.4, '#ecc15e', 1], ['pipeline', 'Pipeline', 0.3, 0.24, 2, 5.6, 0.3, 0.75, '#4fb3c4', 1]],
  [['channel', 'Silicon body', 0, 0, 0, 7.6, 0.6, 4.5, '#637fa1', 0], ['source', 'Source', -2.55, 0.4, 0.3, 1.9, 0.23, 2, '#8fcee0', 1], ['drain', 'Drain', 2.55, 0.4, 0.3, 1.9, 0.23, 2, '#8fcee0', 1],
    ['insulator', 'Insulating layer', 0, 0.6, 0.3, 2.7, 0.1, 2.1, '#e8edf2', 1], ['gate', 'Gate terminal', 0, 0.92, 0.3, 2.6, 0.4, 2, '#ecc15e', 2]],
];
const FACES = [[[0, 1, 2, 3], 0.45], [[0, 4, 5, 1], 0.65], [[1, 5, 6, 2], 0.8], [[2, 6, 7, 3], 0.68], [[3, 7, 4, 0], 0.8], [[4, 7, 6, 5], 1]];
const CORNERS = [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]];
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * f)).join()})`; };
const inside = (x, y, points) => {
  let hit = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i], [xj, yj] = points[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};
const clamp = (v, low, high) => Math.max(low, Math.min(high, v));

export function tour(root, done) {
  let level = 0, selected = 'board', alone = false, apart = false, lift = 0, conduct = false;
  let angle = 0.38, tilt = 0.72, zoom = 1, W = 0, H = 0, faces = [], labels = [], queued = false, feedback = '';
  const canvas = h('canvas', { class: 'tour-canvas', tabindex: 0, role: 'img', 'aria-label': '3D model. Arrow keys turn it, plus and minus zoom. Every part also has a button below.' });
  const ctx = canvas.getContext('2d'), side = h('div', { class: 'tour-card' }), top = h('div'), below = h('div');
  root.append(top, h('div', { class: 'tour' }, h('div', { class: 'tour-view' }, canvas, below), side));

  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  new ResizeObserver(() => {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2);
    if (!r.width) return;
    W = r.width; H = r.height; canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); queue();
  }).observe(canvas);

  function project(x, y, z) {
    const xx = x * Math.cos(angle) - z * Math.sin(angle), zz = x * Math.sin(angle) + z * Math.cos(angle);
    const scale = Math.min(W / 11.8, H / 8.6) * zoom;
    return [W / 2 + xx * scale, H * 0.55 - (y * Math.cos(tilt) - zz * Math.sin(tilt)) * scale, y * Math.sin(tilt) + zz * Math.cos(tilt)];
  }
  function draw() {
    queued = false;
    if (!canvas.isConnected) return;
    const goal = apart ? 1 : 0;
    lift = calm() || Math.abs(goal - lift) < 0.01 ? goal : lift + (goal - lift) * 0.16;
    if (lift !== goal) queue();
    ctx.clearRect(0, 0, W, H);
    faces = []; const marks = [];
    for (const [id, label, x, y, z, w, ht, d, color, rise] of SCENES[level]) {
      if (alone && id !== selected) continue;
      const cy = y + rise * lift * 0.8, v = CORNERS.map(c => project(x + c[0] * w / 2, cy + c[1] * ht / 2, z + c[2] * d / 2));
      const base = rise === 0 ? -10000 : id === 'socket' ? -9000 : 0;
      for (const [corners, light] of FACES) faces.push({ id, points: corners.map(i => v[i]), depth: base + corners.reduce((n, i) => n + v[i][2], 0) / 4, fill: shade(color, light) });
      if (label) marks.push({ id, label, p: project(x, cy + ht / 2 + 0.16, z) });
    }
    faces.sort((a, b) => a.depth - b.depth);
    for (const f of faces) {
      ctx.beginPath(); f.points.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
      ctx.fillStyle = f.fill; ctx.fill();
      ctx.lineWidth = f.id === selected ? 2.5 : 0.6; ctx.strokeStyle = f.id === selected ? '#ffc21a' : '#0a2a4d'; ctx.stroke();
    }
    if (level === 3 && !alone) {
      const a = project(-1.6, 0.42, 1.35), b = project(1.6, 0.42, 1.35);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineWidth = 6; ctx.strokeStyle = conduct ? '#ffc21a' : '#9fb3c8'; ctx.setLineDash(conduct ? [] : [5, 6]); ctx.stroke(); ctx.setLineDash([]);
    }
    labels = []; ctx.font = '700 13px Atkinson, sans-serif'; ctx.textAlign = 'center';
    marks.sort((a, b) => (b.id === selected) - (a.id === selected));
    for (const { id, label, p } of marks) {
      const w = ctx.measureText(label).width + 16, x = clamp(p[0], w / 2 + 4, W - w / 2 - 4);
      const clash = yy => labels.some(r => Math.abs(r.x - x) < (r.w + w) / 2 + 3 && Math.abs(r.y - yy) < 26);
      let y = clamp(p[1] - 10, 16, H - 16);
      for (let k = 1; k < 14 && clash(y); k++) y = clamp(p[1] - 10 + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 14, 16, H - 16);
      ctx.strokeStyle = '#ffffff99'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = id === selected ? '#ffc21a' : '#fff'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 12, w, 24, 4); ctx.fill();
      ctx.fillStyle = '#0c2340'; ctx.fillText(label, x, y + 5);
      labels.push({ id, x, y, w });
    }
  }

  const pointers = new Map(); let start = null, moved = false, pinch = 0;
  canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); start = [e.clientX, e.clientY]; moved = pointers.size > 1; if (pointers.size === 2) pinch = spread(); };
  const spread = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  canvas.onpointermove = e => {
    const old = pointers.get(e.pointerId); if (!old) return;
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 2) { const d = spread(); zoom = clamp(zoom * d / (pinch || d), 0.55, 2.3); pinch = d; moved = true; } else {
      angle += (e.clientX - old[0]) * 0.009; tilt = clamp(tilt + (e.clientY - old[1]) * 0.007, 0.15, 1.35);
      if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 4) moved = true;
    }
    queue();
  };
  canvas.onpointerup = e => {
    pointers.delete(e.pointerId);
    if (!moved) {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const hit = labels.find(l => Math.abs(l.x - x) < l.w / 2 + 4 && Math.abs(l.y - y) < 16) || [...faces].reverse().find(f => inside(x, y, f.points));
      if (hit) select(hit.id);
    }
  };
  canvas.onpointercancel = e => pointers.delete(e.pointerId);
  // Plain scrolling moves the page. Hold Ctrl or Command (or pinch) to zoom the model.
  canvas.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom = clamp(zoom - e.deltaY * 0.004, 0.55, 2.3); queue(); }, { passive: false });
  canvas.onkeydown = e => {
    const act = { ArrowLeft: () => { angle -= 0.12; }, ArrowRight: () => { angle += 0.12; }, ArrowUp: () => { tilt = clamp(tilt + 0.08, 0.15, 1.35); }, ArrowDown: () => { tilt = clamp(tilt - 0.08, 0.15, 1.35); }, '+': () => { zoom = clamp(zoom + 0.1, 0.55, 2.3); }, '=': () => { zoom = clamp(zoom + 0.1, 0.55, 2.3); }, '-': () => { zoom = clamp(zoom - 0.1, 0.55, 2.3); } }[e.key];
    if (act) { e.preventDefault(); act(); queue(); }
  };

  const mark = (list, id) => { if (!store.data[list].includes(id)) { store.data[list].push(id); store.save(); } };
  const known = new Set(TOUR.flatMap(l => l.parts.map(p => p.id)));
  const count = list => store.data[list].filter(id => known.has(id)).length;
  function select(id) { selected = id; feedback = ''; paint(); }
  function go(n) { level = n; alone = apart = false; lift = 0; angle = 0.38; tilt = 0.72; zoom = 1; select(TOUR[n].parts[0].id); }

  function paint() {
    const { name, note, parts } = TOUR[level], part = parts.find(p => p.id === selected), i = parts.indexOf(part);
    mark('seen', selected);
    if (count('seen') >= 10) done('ten');
    if (TOUR.every(l => l.parts.some(p => store.data.seen.includes(p.id)))) done('levels');
    if (count('solved') >= 8) done('missions');
    redraw(top, h('div', { class: 'tabs', role: 'group', 'aria-label': 'Depth' }, TOUR.map((l, n) => button(l.name, () => go(n), { 'aria-pressed': String(n === level) }))));
    redraw(below, h('p', { class: 'tour-note' }, note), h('div', { class: 'controls' },
      button('Zoom out', () => { zoom = clamp(zoom - 0.15, 0.55, 2.3); queue(); }), button('Zoom in', () => { zoom = clamp(zoom + 0.15, 0.55, 2.3); queue(); }),
      button('Only this part', () => { alone = !alone; paint(); }, { 'aria-pressed': String(alone) }), button('Pull apart', () => { apart = !apart; paint(); }, { 'aria-pressed': String(apart) }),
      level === 3 && button(`Gate voltage ${conduct ? 'high' : 'low'}`, () => { conduct = !conduct; paint(); }, { 'aria-pressed': String(conduct) }),
      button('Reset view', () => { angle = 0.38; tilt = 0.72; zoom = 1; alone = apart = false; paint(); }, { class: 'quiet' })),
    h('div', { class: 'part-list' }, parts.map(p => button((store.data.seen.includes(p.id) ? '✓ ' : '') + p.name, () => select(p.id), { 'aria-pressed': String(p.id === selected) }))));
    // The right answer's place depends on the part, so its position gives nothing away.
    const options = [...part.wrong]; options.splice((part.id.length + part.id.charCodeAt(0) + i) % 3, 0, part.answer);
    redraw(side, h('p', { class: 'tour-count' }, `${count('seen')} of ${known.size} parts found`), h('h3', { 'aria-live': 'polite' }, part.name), h('p', {}, part.text), h('p', { class: 'like' }, part.like), h('p', { class: 'note' }, part.fact),
      h('div', { class: 'mission' }, h('p', {}, h('b', {}, part.q)), options.map(o => button(o, () => { if (o === part.answer) { mark('solved', part.id); feedback = 'Yes, that is right.'; } else feedback = 'Not that one. The clue is in the text above.'; paint(); }, { class: 'option' })),
        h('p', { class: 'say', 'aria-live': 'polite' }, feedback || (store.data.solved.includes(part.id) ? 'You have finished this mission.' : ''))),
      h('div', { class: 'controls' }, button('Back', () => select(parts[i - 1].id), { disabled: i === 0 }), i < parts.length - 1 ? button('Next part', () => select(parts[i + 1].id), { class: 'primary' }) : level < 3 && button('Go deeper', () => go(level + 1), { class: 'primary' })));
    queue();
  }
  paint();
}
