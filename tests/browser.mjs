// Plays through the whole course in a real browser.
//   npm install --no-save playwright axe-core && npx playwright install chromium
//   npm run test:browser
// Set CHROME_PATH to use an installed browser. Set SHOTS to a folder to save screenshots.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { CHAPTERS } from '../src/content/chapters.js';
import { PROGRAM_LEVELS, assemble, run } from '../src/core/cpu.js';
import { pipeline } from '../src/core/speed.js';
import { QUESTIONS } from '../src/content/questions.js';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const url = new URL('../index.html', import.meta.url).href;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
const errors = [];
const step = name => console.log('ok  ' + name);

async function open(width, height, reducedMotion = 'reduce') {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) errors.push('Network request: ' + r.url()); });
  await page.goto(url);
  return page;
}
const go = async (page, hash) => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(60); };
const press = (page, name, scope = page) => scope.getByRole('button', { name, exact: true }).first().click();
const goals = (page, n) => page.evaluate(k => Object.keys(JSON.parse(localStorage.getItem('jojoCPUv2')).goals).filter(g => g.startsWith(k + '.')).length, n);
const complete = async (page, n) => { assert.equal(await goals(page, n), CHAPTERS[n - 1].goals.length, `chapter ${n} goals`); step(`chapter ${n} lab can be finished`); };

const page = await open(1280, 900);
const port = label => page.locator(`[aria-label^="${label}"]`).first();
const wire = async (from, to) => { await port(`Output of ${from}`).click(); await port(to).click(); };

await go(page, '#/chapter/1');
await port('Switch A').click();
await press(page, 'Two in a row'); await port('Switch A').click(); await port('Switch B').click();
await press(page, 'Two side by side'); await port('Switch B').click();
await complete(page, 1);

await go(page, '#/chapter/2');
for (let i = 0; i < 3; i++) {
  const target = Number(await page.locator('.lab .target b').innerText());
  for (const worth of [128, 64, 32, 16, 8, 4, 2, 1]) {
    const bit = page.locator('.lab .bit', { hasText: new RegExp(`worth ${worth}$`) });
    if (((await bit.getAttribute('aria-pressed')) === 'true') !== !!(target & worth)) await bit.click();
    if (await goals(page, 2).catch(() => 0) && i === 2) break;
  }
}
await press(page, 'All off');
for (const bit of await page.locator('.lab .bit').all()) await bit.click();
await complete(page, 2);

await go(page, '#/chapter/3');
await press(page, 'NAND');
await wire('input A', 'input 1 of gate 1'); await wire('input A', 'input 2 of gate 1'); await wire('gate 1, NAND', 'the Out lamp');
await press(page, 'AND');
await press(page, 'NAND', page.locator('.circuit')); await press(page, 'NOT', page.locator('.circuit'));
await wire('input A', 'input 1 of gate 1'); await wire('input B', 'input 2 of gate 1'); await wire('gate 1, NAND', 'input 1 of gate 2'); await wire('gate 2, NOT', 'the Out lamp');
await press(page, 'OR');
for (const t of ['NOT', 'NOT', 'NAND']) await press(page, t, page.locator('.circuit'));
await wire('input A', 'input 1 of gate 1'); await wire('input B', 'input 1 of gate 2'); await wire('gate 1, NOT', 'input 1 of gate 3'); await wire('gate 2, NOT', 'input 2 of gate 3'); await wire('gate 3, NAND', 'the Out lamp');
await press(page, 'XOR');
for (const t of ['OR', 'NAND', 'AND']) await press(page, t, page.locator('.circuit'));
await wire('input A', 'input 1 of gate 1'); await wire('input B', 'input 2 of gate 1'); await wire('input A', 'input 1 of gate 2'); await wire('input B', 'input 2 of gate 2');
await wire('gate 1, OR', 'input 1 of gate 3'); await wire('gate 2, NAND', 'input 2 of gate 3'); await wire('gate 3, AND', 'the Out lamp');
await complete(page, 3);
if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/gates.png`, fullPage: true });

await go(page, '#/chapter/4');
await press(page, 'AND', page.locator('.circuit')); await press(page, 'XOR', page.locator('.circuit'));
for (const [a, b] of [['input A', 'input 1 of gate 1'], ['input B', 'input 2 of gate 1'], ['input A', 'input 1 of gate 2'], ['input B', 'input 2 of gate 2'], ['gate 1, AND', 'the Carry lamp'], ['gate 2, XOR', 'the Sum lamp']]) await wire(a, b);
for (const label of ['A8', 'A2']) await page.locator('.adder .bit', { hasText: label }).click();
for (let i = 0; i < 3; i++) {
  await press(page, 'Ask me one');
  const [a, b] = (await page.locator('.adder').innerText()).match(/[AB] = (\d+)/g).map(t => Number(t.slice(4)));
  await page.locator('.ask input').fill(String((a + b) % 16)); await press(page, 'Check');
}
await complete(page, 4);

await go(page, '#/chapter/5');
await press(page, 'Press set'); await press(page, 'Press reset');
await page.locator('.clocked .bit').click(); await press(page, 'Tick the clock'); await page.locator('.clocked .bit').click();
await complete(page, 5);

await go(page, '#/chapter/6');
const slide = (i, v) => page.locator('.slider input').nth(i).evaluate((n, x) => { n.value = x; n.dispatchEvent(new Event('input', { bubbles: true })); }, v);
const left = page.locator('.job .bit').nth(0), right = page.locator('.job .bit').nth(1);
await slide(0, 200); await slide(1, 200); await right.click(); await left.click(); await right.click();
await complete(page, 6);

await go(page, '#/chapter/7');
const setByte = async n => { for (let i = 0; i < 8; i++) { const b = page.locator('.halves .bit').nth(i); if ((await b.getAttribute('aria-pressed') === 'true') !== !!(n & (128 >> i))) await b.click(); } };
await setByte(0x2E); await setByte(0x55); await setByte(0xF0);
await complete(page, 7);

await go(page, '#/chapter/8');
const [watch, game] = [page.locator('.machine').nth(0), page.locator('.machine').nth(1)];
for (let i = 0; i < 15; i++) await press(page, 'One step', watch);
assert.match(await watch.locator('.tile-screen').innerText(), /42/);
for (let i = 0; i < 60 && await goals(page, 8) < 2; i++) {
  if (await game.locator('.ask').isVisible()) {
    const a = Number(await game.locator('.tile-a .tile-value').innerText());
    const [, op, n] = (await game.locator('.ask').innerText()).match(/is (\w+) (\d+)/);
    const box = Number((await game.locator('.row').nth(Number(n)).locator('.row-meaning').innerText()));
    await game.locator('.ask input').fill(String({ SET: Number(n), LOAD: box, ADD: (a + box) & 255, SUB: (a - box) & 255 }[op]));
    await press(page, 'Check', game);
  } else if (await game.getByRole('button', { name: 'One step' }).isDisabled()) await press(page, 'Give me a new program');
  else await press(page, 'One step', game);
}
await complete(page, 8);

for (const n of [9, 10]) {
  await go(page, `#/chapter/${n}`);
  for (const level of PROGRAM_LEVELS.filter(l => l.chapter === n)) {
    await press(page, level.name);
    const { ram, kinds } = assemble(level.answer);
    for (let i = 0; i < 16; i++) {
      if (!ram[i] && kinds[i] === 'op') continue;
      const row = page.locator('.row').nth(i), [name, value] = level.answer.includes(`${i}: `) ? ['number', String(ram[i])] : level.answer.split('\n')[i].split(' ');
      await row.locator('select').selectOption(name);
      if (value !== undefined) { await row.locator('input').fill(value); await row.locator('input').press('Tab'); }
    }
    await press(page, 'Test my program');
    assert.match(await page.locator('.say.won').innerText(), /It works/, level.id);
  }
  await complete(page, n);
}
if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/loops.png`, fullPage: true });

await go(page, '#/chapter/11');
for (let i = 0; i < 12; i++) await press(page, `Box ${i % 3}`);
await press(page, 'Overlap'); await page.locator('.ask input').fill(String(pipeline(5, true).ticks)); await press(page, 'Check');
await press(page, 'Second one is a jump'); await page.locator('.ask input').fill('1'); await press(page, 'Check');
await complete(page, 11);

await go(page, '#/chapter/12');
for (const depth of ['Motherboard', 'Inside the CPU', 'Inside one core', 'One transistor']) {
  await page.locator('.lab .tabs').getByRole('button', { name: depth }).click();
  for (let i = 0; i < 4; i++) {
    await page.locator('.part-list button').nth(i).click();
    for (const option of await page.locator('.mission .option').all()) { await option.click(); if (/Yes/.test(await page.locator('.mission .say').innerText())) break; }
  }
}
await complete(page, 12);

// Answers an exam correctly by reading the page the way a learner would, using the question bank and simulator.
async function sit(hash, wrongOnPurpose = 0) {
  await go(page, hash); await press(page, 'Begin');
  let asked = 0, misses = 0;
  for (; await page.locator('.question').count(); asked++) {
    const text = await page.locator('.question h3').innerText(), known = QUESTIONS.find(q => q.q === text);
    const typed = page.locator('.answer-box');
    if (known) await page.locator('.option span', { hasText: new RegExp(`^${(misses < wrongOnPurpose && ++misses ? known.wrong[0] : known.answer).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).click();
    else if (await typed.count()) {
      const listing = page.locator('.question .listing');
      const code = await listing.count() ? await listing.innerText() : '';
      const s = code && run(assemble(code).ram, { maxOutputs: /third/.test(text) ? 3 : 99 });
      await typed.fill(code ? String(/How many/.test(text) ? s.screen.length : /in A/.test(text) ? s.a : s.screen.at(-1)) : '1');
    } else await page.locator('.option').first().click();
    await page.locator('.question button[type=submit]').click();
  }
  return asked;
}
assert.equal(await sit('#/exam/part3', 2), 12);
assert.match(await page.locator('.result h3').innerText(), /out of 12/);
assert.equal(await sit('#/exam/final'), 24);
step('exams run from start to finish and give a score');
await go(page, '#/practice'); await press(page, 'Start'); assert.ok(await page.locator('.question').count());
step('missed questions appear in practice');
await go(page, '#/certificate/final');
await page.evaluate(() => { const p = JSON.parse(localStorage.getItem('jojoCPUv2')); p.exams.final = { best: 22, passed: true, tries: 1 }; localStorage.setItem('jojoCPUv2', JSON.stringify(p)); });
await page.reload(); await page.getByLabel('Name to print').fill('Ada'); assert.match(await page.locator('.certificate').innerText(), /CPU engineer[\s\S]*Ada[\s\S]*22 out of 24/);
assert.ok(!(await page.evaluate(() => JSON.stringify(localStorage))).includes('Ada'));
step('certificate shows the name and never stores it');
await go(page, '#/machine'); await press(page, 'Fibonacci numbers'); await page.getByLabel('Speed').selectOption({ label: 'Fast' }); await press(page, 'Run');
await page.waitForFunction(() => /144/.test(document.querySelector('.tile-screen').innerText), null, { timeout: 30000 });
step('free machine runs Fibonacci to 144');
await go(page, '#/grown-ups'); await press(page, 'Erase all progress'); await press(page, 'Yes, erase it');
assert.equal(await page.evaluate(() => localStorage.getItem('jojoCPUv2')), JSON.stringify({ goals: {}, checks: {}, exams: {}, review: {}, seen: [], solved: [] }));
step('progress can be erased');

const faults = [];
for (const width of [1280, 768, 390, 320]) {
  const p = await open(width, 844);
  for (const hash of ['#/', ...CHAPTERS.map(c => `#/chapter/${c.n}`), '#/exam/part1', '#/practice', '#/machine', '#/grown-ups', '#/nowhere']) {
    await go(p, hash);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(over <= 0, `${hash} is ${over}px too wide at ${width}px`);
    if (process.env.SHOTS && [1280, 390].includes(width)) await p.screenshot({ path: `${process.env.SHOTS}/${width}${hash.replace(/\W/g, '-')}.png`, fullPage: true });
    if (width === 768) continue;
    if (!await p.evaluate(() => !!window.axe)) await p.addScriptTag({ content: axeSource });
    const found = (await p.evaluate(() => window.axe.run())).violations;
    faults.push(...found.map(v => `${hash} at ${width}px, ${v.id}: ${v.nodes.map(n => n.target).slice(0, 3)}`));
  }
  await p.context().close();
}
assert.deepEqual(faults, []);
step('no sideways scrolling at 320 to 1280 px, and no accessibility faults found by axe');
assert.deepEqual(errors, []);
step('no script errors and no network requests');
await browser.close();
