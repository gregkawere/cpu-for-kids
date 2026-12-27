// Asks a set of questions. "practice" explains after each answer; "exam" explains everything at the end.

import { h } from './dom.js';
import { store } from './store.js';
import { mark, isRight } from '../core/exam.js';
import { recordAnswer } from '../core/progress.js';

const codeBlock = q => q.code && h('pre', { class: 'listing' }, q.code);

export function quiz(root, questions, { exam = false, onFinish, finish }) {
  const answers = []; let at = 0;
  function show() {
    const q = questions[at], last = at === questions.length - 1;
    let given = null, checked = false;
    const verdict = h('div', { class: 'verdict', 'aria-live': 'polite' });
    const heading = h('h3', { tabindex: -1 }, q.q);
    const submit = h('button', { type: 'submit', class: 'primary' }, exam ? (last ? 'Finish the exam' : 'Next question') : 'Check');
    const input = q.options ? null : h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', class: 'answer-box' });
    const fields = q.options ? h('fieldset', {}, h('legend', { class: 'hidden-text' }, q.q), q.options.map((o, i) => h('label', { class: 'option' }, h('input', { type: 'radio', name: 'answer', value: String(i), onchange: () => { given = o; } }), h('span', {}, o))))
      : h('label', {}, 'Your answer ', input);
    const form = h('form', { class: 'question', onsubmit: e => {
      e.preventDefault();
      if (checked) return next();
      if (input) given = input.value;
      if (given === null || !String(given).trim()) { verdict.replaceChildren(h('p', {}, 'Choose or type an answer first. A guess is fine.')); return; }
      answers.push(given);
      const right = isRight(q, given);
      recordAnswer(store.data, q.id, right, Date.now()); store.save();
      if (exam) return next();
      checked = true;
      form.querySelectorAll('input').forEach(n => { n.disabled = true; });
      form.querySelectorAll('.option').forEach((n, i) => { if (q.options[i] === q.answer) n.classList.add('right'); else if (q.options[i] === given) n.classList.add('wrong'); });
      verdict.replaceChildren(h('p', {}, h('b', {}, right ? 'Correct. ' : `The answer is ${q.answer}. `), q.why));
      submit.textContent = last ? 'See how you did' : 'Next question'; submit.focus();
    } }, h('p', { class: 'count' }, `Question ${at + 1} of ${questions.length}`), h('progress', { max: questions.length, value: at, 'aria-label': 'Progress' }), heading, codeBlock(q), fields, verdict, submit);
    root.replaceChildren(form);
    if (at > 0) heading.focus({ preventScroll: true });
  }
  function next() {
    at++;
    if (at < questions.length) return show();
    const result = mark(questions, answers);
    onFinish?.(result);
    const title = h('h3', { tabindex: -1 }, `${result.score} out of ${result.total}`);
    root.replaceChildren(h('div', { class: 'result' }, title, finish?.(result)),
      exam && h('details', { class: 'review', open: !result.pass }, h('summary', {}, 'Go through the answers'), result.results.map((r, i) => h('div', { class: 'review-item ' + (r.right ? 'right' : 'wrong') },
        h('p', {}, h('b', {}, `${i + 1}. ${r.q.q}`)), codeBlock(r.q), h('p', {}, r.right ? `✓ ${r.q.answer}` : `✗ You said ${r.given}. The answer is ${r.q.answer}.`), h('p', { class: 'note' }, `${r.q.why} (Chapter ${r.q.chapter})`)))) || '');
    title.focus();
  }
  show();
}
