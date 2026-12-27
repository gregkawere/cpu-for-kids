// Builds and marks question sets. Randomness is passed in, so tests can repeat an exam exactly.

import { QUESTIONS } from '../content/questions.js';
import { MAKERS } from '../content/makers.js';

export function seededRandom(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6D2B79F5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const EXAMS = [
  { id: 'part1', name: 'Part 1 exam', title: 'From switch to sum', chapters: [1, 2, 3, 4], size: 12, badge: 'Circuit builder' },
  { id: 'part2', name: 'Part 2 exam', title: 'From memory to machine', chapters: [5, 6, 7, 8], size: 12, badge: 'Machine reader' },
  { id: 'part3', name: 'Part 3 exam', title: 'From program to real computer', chapters: [9, 10, 11, 12], size: 12, badge: 'Machine programmer' },
  { id: 'final', name: 'Final exam', title: 'The whole computer', chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], size: 24, badge: 'CPU engineer' },
];
export const PASS_MARK = 0.8;

const present = (q, random) => (q.options ? { ...q, options: shuffle(q.options, random) } : q);

export function getQuestion(id, random) {
  const fixed = QUESTIONS.find(q => q.id === id);
  if (fixed) return present({ ...fixed, options: [fixed.answer, ...fixed.wrong] }, random);
  const maker = MAKERS.find(m => m.id === id);
  return maker ? present({ id, chapter: maker.chapter, ...maker.make(random) }, random) : null;
}

// Every chapter gets an equal share, and each share includes worked problems as well as ideas.
export function buildSet(chapters, size, random) {
  const share = Math.ceil(size / chapters.length);
  const picked = chapters.flatMap(chapter => {
    const ideas = shuffle(QUESTIONS.filter(q => q.chapter === chapter), random).map(q => q.id);
    const problems = shuffle(MAKERS.filter(m => m.chapter === chapter), random).map(m => m.id);
    const wanted = Math.min(problems.length, Math.max(1, Math.floor(share / 2)));
    return [...problems.slice(0, wanted), ...ideas].slice(0, share);
  });
  return shuffle(picked, random).slice(0, size).map(id => getQuestion(id, random));
}

const tidy = text => String(text).trim().toUpperCase().replace(/\s+/g, ' ');
export const isRight = (q, given) => {
  if (given === null || given === undefined || tidy(given) === '') return false;
  if (q.options || !/^\d+$/.test(q.answer)) return tidy(given) === tidy(q.answer);
  const digits = tidy(given).replace(/ /g, '');
  return /^\d+$/.test(digits) && Number(digits) === Number(q.answer);
};

export function mark(questions, answers) {
  const results = questions.map((q, i) => ({ q, given: answers[i], right: isRight(q, answers[i]) }));
  const score = results.filter(r => r.right).length;
  const weak = [...new Set(results.filter(r => !r.right).map(r => r.q.chapter))].sort((a, b) => a - b);
  return { results, score, total: questions.length, pass: score >= Math.ceil(questions.length * PASS_MARK), weak };
}
