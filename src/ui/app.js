// Screens and navigation.

import { h, button, calm } from './dom.js';
import { store } from './store.js';
import { LABS } from './labs.js';
import { quiz } from './quiz.js';
import { machine } from './machine.js';
import { CHAPTERS, PARTS } from '../content/chapters.js';
import { EXAMS, buildSet, getQuestion, shuffle } from '../core/exam.js';
import { dueCards } from '../core/progress.js';

const NAME = 'Jojo’s CPU Adventure';
const random = Math.random;
const app = document.getElementById('app');
const link = (href, label, props = {}) => h('a', { href, ...props }, label);
const goalsDone = c => c.goals.filter(([id]) => store.data.goals[`${c.n}.${id}`]).length;
const chapterDone = c => goalsDone(c) === c.goals.length && !!store.data.checks[c.n]?.passed;
const examPassed = id => !!store.data.exams[id]?.passed;

function home() {
  const next = CHAPTERS.find(c => !chapterDone(c)), due = dueCards(store.data, Date.now()).length, started = CHAPTERS.some(c => goalsDone(c));
  const chip = c => {
    const finished = chapterDone(c), n = goalsDone(c);
    return h('li', { class: 'chip-slot' + (finished ? ' done' : '') }, link(`#/chapter/${c.n}`, [h('span', { class: 'chip-number' }, String(c.n)), h('span', { class: 'chip-title' }, c.title),
      h('span', { class: 'chip-state' }, finished ? 'Finished ✓' : n ? `${n} of ${c.goals.length} goals` : c === next ? 'Start here' : 'Not started')], { class: 'chip-card' + (c === next ? ' next' : '') }));
  };
  app.append(
    h('section', { class: 'hero' }, h('div', { class: 'hero-text' }, h('h1', { tabindex: -1 }, 'Build a computer, starting with one switch'),
      h('p', {}, 'Twelve chapters. Each one uses only what you made in the last. By the end you will have written programs for a CPU, and you will know why every part of it works.'),
      h('p', { class: 'controls' }, next ? link(`#/chapter/${next.n}`, started ? `Carry on with chapter ${next.n}` : 'Start chapter 1', { class: 'button primary' }) : link('#/exam/final', 'Take the final exam', { class: 'button primary' }), due > 0 && link('#/practice', `Practise ${due} you missed`, { class: 'button' }))),
    heroSwitch()),
    h('section', { class: 'map', 'aria-label': 'Course map' }, PARTS.map((part, i) => {
      const exam = EXAMS.find(e => e.id === part.exam), score = store.data.exams[exam.id];
      return h('div', { class: 'part' }, h('h2', {}, `Part ${i + 1}. ${part.name}`), h('ol', { class: 'chips' }, part.chapters.map(n => chip(CHAPTERS[n - 1]))),
        h('p', { class: 'part-exam' }, link(`#/exam/${exam.id}`, score ? `${exam.name}: best ${score.best} of ${exam.size}${score.passed ? ', passed ✓' : ''}` : `Take the ${exam.name.toLowerCase()}`)));
    })),
    h('section', { class: 'after' }, h('h2', {}, 'The whole computer'), h('p', {}, link('#/exam/final', examPassed('final') ? 'Final exam, passed ✓' : 'Final exam, 24 questions'), ' covers all twelve chapters. ', link('#/machine', 'The free machine'), ' is yours to program however you like.')));
}

// The hero is the first idea of the course, live: one switch, one light.
function heroSwitch() {
  const lamp = h('div', { class: 'hero-lamp', 'aria-hidden': 'true' });
  const note = h('p', { 'aria-live': 'polite' }, 'This is where every computer begins.');
  let on = false, flips = 0;
  const b = button('Switch is off', () => {
    on = !on; flips++; b.textContent = on ? 'Switch is on' : 'Switch is off'; b.setAttribute('aria-pressed', String(on)); box.classList.toggle('on', on);
    note.textContent = flips === 1 ? 'You just stored one bit.' : flips < 5 ? `One bit: ${on ? 1 : 0}.` : 'A CPU does this billions of times a second, without a finger.';
  }, { class: 'hero-switch', 'aria-pressed': 'false' });
  const box = h('div', { class: 'hero-demo' }, lamp, h('div', { class: 'hero-wire', 'aria-hidden': 'true' }), b, note);
  return box;
}

function chapter(n) {
  const c = CHAPTERS[n - 1];
  if (!c) return missing();
  const goalList = h('ul', { class: 'goals' }), lab = h('div', { class: 'lab-body' }), after = h('p', { class: 'say', 'aria-live': 'polite' }), checkBox = h('div');
  const paintGoals = () => goalList.replaceChildren(...c.goals.map(([id, text]) => { const ok = store.data.goals[`${n}.${id}`]; return h('li', { class: ok ? 'done' : '' }, h('span', { class: 'tick', 'aria-hidden': 'true' }, ok ? '✓' : ''), text, ok && h('span', { class: 'hidden-text' }, ' (done)')); }));
  const done = id => {
    const key = `${n}.${id}`;
    if (store.data.goals[key]) return;
    store.data.goals[key] = true; store.save(); paintGoals();
    announce(`Goal done: ${c.goals.find(g => g[0] === id)[1]}`);
  };
  const guess = h('div', { class: 'options' }, c.predict.options.map((o, i) => button(o, e => {
    guess.querySelectorAll('button').forEach((b, j) => { b.disabled = true; if (j === c.predict.answer) b.classList.add('right'); });
    if (i !== c.predict.answer) e.currentTarget.classList.add('wrong');
    after.textContent = `${i === c.predict.answer ? 'Good prediction. ' : 'That is a very common guess. '}${c.predict.after} See for yourself in the lab.`;
  }, { class: 'option' })));
  const startCheck = () => quiz(checkBox, buildSet([n], 4, random), {
    onFinish: r => { const old = store.data.checks[n]; store.data.checks[n] = { best: Math.max(old?.best || 0, r.score), passed: !!old?.passed || r.score >= 3 }; store.save(); },
    finish: r => [h('p', {}, r.score >= 3 ? 'You have got this chapter.' : 'Not quite yet. You need 3. Look back at the story or the lab, then try a new set.'), h('div', { class: 'controls' }, button('Try different questions', startCheck),
      r.score >= 3 && (n < 12 ? link(`#/chapter/${n + 1}`, `Go to chapter ${n + 1}: ${CHAPTERS[n].title}`, { class: 'button primary' }) : link('#/exam/final', 'Take the final exam', { class: 'button primary' })))],
  });
  checkBox.append(h('p', {}, 'Four questions, new ones each time. Three right finishes the check.'), button('Start the check', startCheck, { class: 'primary' }));

  const story = h('section', { class: 'story' }, c.story.map(p => h('p', {}, p)), readAloud(c));
  paintGoals();
  app.append(h('article', { class: 'chapter' },
    h('header', { class: 'chapter-head' }, h('p', { class: 'crumb' }, `Chapter ${n} of 12`), h('h1', { tabindex: -1 }, c.title), h('p', { class: 'big' }, c.big)),
    h('div', { class: 'reading-column' }, story, h('section', { class: 'predict' }, h('h2', {}, 'Guess first'), h('p', {}, c.predict.q), guess, after)),
    h('section', { class: 'lab' }, h('div', { class: 'lab-head' }, h('h2', {}, 'Lab'), goalList), lab),
    h('div', { class: 'reading-column' },
      h('section', { class: 'real' }, h('h2', {}, 'In a real computer'), h('p', {}, c.real)),
      h('section', {}, h('h2', {}, 'Words to keep'), h('dl', {}, c.words.map(([w, d]) => [h('dt', {}, w), h('dd', {}, d)]))),
      h('section', { class: 'check' }, h('h2', {}, 'Check yourself'), checkBox)),
    h('nav', { class: 'pager', 'aria-label': 'Chapters' }, n > 1 ? link(`#/chapter/${n - 1}`, `Back to ${CHAPTERS[n - 2].title}`) : h('span'), link('#/', 'Course map'), n < 12 ? link(`#/chapter/${n + 1}`, `On to ${CHAPTERS[n].title}`) : h('span'))));
  LABS[c.lab](lab, done);
}

function readAloud(c) {
  if (!('speechSynthesis' in window)) return null;
  const b = button('Read this to me', () => {
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); b.textContent = 'Read this to me'; return; }
    const speech = new SpeechSynthesisUtterance([c.big, ...c.story].join(' '));
    speech.lang = 'en'; speech.rate = 0.95; speech.onend = speech.onerror = () => { b.textContent = 'Read this to me'; };
    speechSynthesis.speak(speech); b.textContent = 'Stop reading';
  }, { class: 'quiet' });
  return b;
}

function exam(id) {
  const e = EXAMS.find(x => x.id === id);
  if (!e) return missing();
  const box = h('div'), best = store.data.exams[id];
  const begin = () => quiz(box, buildSet(e.chapters, e.size, random), { exam: true,
    onFinish: r => { const old = store.data.exams[id]; store.data.exams[id] = { best: Math.max(old?.best || 0, r.score), passed: !!old?.passed || r.pass, tries: (old?.tries || 0) + 1 }; store.save(); },
    finish: r => [h('p', {}, r.pass ? `You passed. You have earned the ${e.badge} badge.` : `The pass mark is ${Math.ceil(e.size * 0.8)}. You are not there yet, and now you know what to work on.`),
      r.weak.length > 0 && h('p', {}, 'Worth another look: ', r.weak.map((n, i) => [i ? ', ' : '', link(`#/chapter/${n}`, CHAPTERS[n - 1].title)])),
      h('div', { class: 'controls' }, r.pass && link(`#/certificate/${id}`, 'Get your certificate', { class: 'button primary' }), button('Take a new exam', begin))] });
  box.append(h('ul', { class: 'facts' }, h('li', {}, `${e.size} questions from chapters ${e.chapters[0]} to ${e.chapters.at(-1)}`), h('li', {}, `${Math.ceil(e.size * 0.8)} right to pass`), h('li', {}, 'No time limit. Pencil and paper are allowed.'), h('li', {}, 'You see the answers and the reasons at the end'), h('li', {}, 'A new set of questions every time')),
    best && h('p', {}, `Your best so far: ${best.best} of ${e.size}${best.passed ? ', passed' : ''}.`) || '', h('div', { class: 'controls' }, button('Begin', begin, { class: 'primary' }), best?.passed && link(`#/certificate/${id}`, 'Certificate', { class: 'button' })));
  app.append(h('div', { class: 'reading-column page' }, h('p', { class: 'crumb' }, e.name), h('h1', { tabindex: -1 }, e.title), box));
}

function practice() {
  const box = h('div');
  const begin = ids => quiz(box, ids.map(id => getQuestion(id, random)), { finish: () => [h('p', {}, 'Questions you got right will come back in a day or more, to make sure they stick.'), link('#/', 'Course map', { class: 'button primary' })] });
  const due = dueCards(store.data, Date.now()).filter(id => getQuestion(id, random)), waiting = Object.keys(store.data.review).length - due.length;
  if (due.length) box.append(h('p', {}, `${due.length} ready to try again. Questions you miss come back the same day, then after 1, 3 and 7 days, until you get them every time.`), button('Start', () => begin(shuffle(due, random).slice(0, 10)), { class: 'primary' }));
  else box.append(h('p', {}, waiting > 0 ? `Nothing is due today. ${waiting} will come back later.` : 'Nothing here yet. When you miss a question in a check or an exam, it will wait for you here.'), link('#/', 'Course map', { class: 'button primary' }));
  app.append(h('div', { class: 'reading-column page' }, h('h1', { tabindex: -1 }, 'Practice'), box));
}

const EXAMPLES = [
  ['Add two numbers', 'LOAD 14\nADD 15\nSHOW\nSTOP\n14: 20\n15: 22'], ['Countdown', 'SET 5\nSHOW\nJZERO 5\nSUB 15\nJUMP 1\nSTOP\n15: 1'],
  ['Doubling until it overflows', 'SET 1\nSHOW\nSAVE 15\nADD 15\nJCARRY 6\nJUMP 1\nSTOP'],
  ['Fibonacci numbers', 'LOAD 14\nSHOW\nADD 15\nJCARRY 10\nSAVE 13\nLOAD 15\nSAVE 14\nLOAD 13\nSAVE 15\nJUMP 0\nSTOP\n13: 0\n14: 1\n15: 1'],
  ['A program that changes itself', 'LOAD 0\nADD 15\nSAVE 0\nSHOW\nSTOP\n15: 1'],
];
function freeMachine() {
  const place = h('div');
  app.append(h('div', { class: 'page' }, h('h1', { tabindex: -1 }, 'The free machine'), h('p', { class: 'narrow' }, 'This is the J8 with no puzzle attached. Change any box, or start from an example and take it apart.'),
    h('div', { class: 'controls' }, h('span', {}, 'Examples:'), EXAMPLES.map(([name, text]) => button(name, () => m.load(text)))), place));
  const m = machine(place, { text: EXAMPLES[0][1], editable: true, showText: true });
}

function certificate(id) {
  const e = EXAMS.find(x => x.id === id);
  if (!e) return missing();
  if (!examPassed(id)) { app.append(h('div', { class: 'reading-column page' }, h('h1', { tabindex: -1 }, 'Certificate'), h('p', {}, 'Pass the exam first and your certificate will be here.'), link(`#/exam/${id}`, `Go to the ${e.name.toLowerCase()}`, { class: 'button primary' }))); return; }
  const shown = h('p', { class: 'cert-name' }, '\u00a0');
  app.append(h('div', { class: 'page' }, h('h1', { tabindex: -1, class: 'no-print' }, 'Your certificate'), h('div', { class: 'controls no-print' }, h('label', {}, 'Name to print ', h('input', { type: 'text', maxlength: 40, autocomplete: 'off', oninput: x => { shown.textContent = x.target.value || '\u00a0'; } })), button('Print', () => window.print(), { class: 'primary' })), h('p', { class: 'note no-print' }, 'The name is not saved anywhere.'),
    h('div', { class: 'certificate' }, h('p', { class: 'cert-badge' }, e.badge), shown, h('p', {}, `passed the ${e.name.toLowerCase()}, “${e.title}”, with a best score of ${store.data.exams[id].best} out of ${e.size}.`), h('p', {}, NAME))));
}

function grownUps() {
  app.append(h('div', { class: 'reading-column page' }, h('h1', { tabindex: -1 }, 'For grown-ups'),
    h('h2', {}, 'What this is'), h('p', {}, 'A free, open-source course about how a CPU works, for curious learners from about age 8. Younger children will want company from chapter 6 onwards. Nothing before that needs more than adding small numbers.'),
    h('h2', {}, 'How to help'), h('ul', {}, h('li', {}, 'Ask for a guess before each experiment, and ask why. A wrong guess that gets tested is worth more than a right one that does not.'), h('li', {}, 'When a program fails, do not fix it. Ask, “Which step surprised you?”'), h('li', {}, 'One chapter at a sitting is plenty. Come back for practice a day later.'), h('li', {}, 'Exams are open-book and can be repeated. Use them to find gaps.')),
    h('h2', {}, 'What is simplified'), h('ul', {}, h('li', {}, 'The J8 is a teaching computer made for this course. It has 16 bytes of memory and one working register. It is small enough to see all at once, and complete enough to run real programs.'), h('li', {}, 'The switch circuits use a resistor to pull the output up. Real chips use CMOS, with pairs of transistors.'), h('li', {}, 'The cache and pipeline use round numbers. Real delays vary a lot.'), h('li', {}, 'The 3D models are diagrams, not copies of a product. Do not use them to take a computer apart.')),
    h('h2', {}, 'Privacy'), h('p', {}, 'There is no account, no advertising and no tracking. Progress is kept only in this browser, and this page never sends it anywhere.'),
    h('h2', {}, 'Progress on this device'), h('p', {}, store.saved ? 'Progress is being saved in this browser.' : 'This browser is not allowing progress to be saved, so it will last only until you close the page.'), resetBox(),
    h('h2', {}, 'Source and teaching guide'), h('p', {}, link('https://github.com/gregkawere/cpu-for-kids', 'The project on GitHub'), ' has a teacher guide with answers, the research behind the course, and how to contribute.')));
}
function resetBox() {
  const box = h('div', { class: 'controls' });
  const first = () => box.replaceChildren(button('Erase all progress', () => { box.replaceChildren(h('span', {}, 'Erase every goal, exam and badge on this device?'), button('Yes, erase it', () => { store.reset(); box.replaceChildren(h('span', { role: 'status' }, 'Progress erased.')); }, { class: 'danger' }), button('Keep it', first)); }));
  first();
  return box;
}
const missing = () => app.append(h('div', { class: 'reading-column page' }, h('h1', { tabindex: -1 }, 'There is no page here'), link('#/', 'Go to the course map', { class: 'button primary' })));

const toast = document.getElementById('toast'); let toastTimer;
function announce(text) { toast.textContent = text; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 3200); }

let first = true;
function route() {
  const [, page = '', arg] = location.hash.split('/');
  window.speechSynthesis?.cancel();
  app.replaceChildren();
  ({ '': home, chapter: () => chapter(Number(arg)), exam: () => exam(arg), practice, machine: freeMachine, certificate: () => certificate(arg), 'grown-ups': grownUps }[page] || missing)();
  const title = app.querySelector('h1');
  document.title = page ? `${title.textContent} | ${NAME}` : NAME;
  document.querySelectorAll('.top nav a').forEach(a => { if (a.getAttribute('href') === `#/${page}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (!first) { window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'instant' }); title.focus({ preventScroll: true }); }
  first = false;
}
window.addEventListener('hashchange', route);
route();
