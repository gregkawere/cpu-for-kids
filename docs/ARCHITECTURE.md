# Architecture

`src/` is built into one file, `index.html`, which is committed so that anyone can download and open it.

```text
src/
  core/       Pure logic with no page access. Tested in Node.
    logic.js     bits, gates, circuits, adders, latch, ALU
    cpu.js       the J8: instruction set, assembler, simulator, program challenges
    speed.js     cache and pipeline models
    exam.js      building and marking question sets
    progress.js  saving, moving from version 1, spaced review
  content/    Words and questions.
    chapters.js  the twelve chapters
    questions.js 60 written questions
    makers.js    20 question makers
    tour.js      28 parts for the 3D tour
  ui/         Everything on the page.
    app.js       screens and navigation
    labs.js      one lab for each chapter
    circuit.js   gate puzzles
    machine.js   the J8 on screen
    tour3d.js    3D model on a plain canvas
    quiz.js      checks and exams
    dom.js, store.js   small helpers
  styles.css, template.html, fonts/
scripts/build.mjs   joins the modules, styles and fonts
tests/              core, question and browser tests
```

## Choices

- **No runtime packages.** Nothing to update, and the page works from a USB stick.
- **A small build instead of a bundler.** Browsers do not load modules from `file://`, so the build joins them into one script. Modules share one scope: the build stops if two use the same top-level name. Use one-line `import { x } from './y.js';` and `export` before a declaration.
- **The simulator returns new states.** `tick(state)` never changes its input. It also returns `moves`, which the page uses to draw values travelling between parts. The page never works out CPU behaviour itself.
- **Question makers use the simulator.** Answers about programs come from running them.
- **Randomness is passed in,** so tests can repeat any exam from a seed.
- **Colour has one meaning.** Yellow is 1 and blue-grey is 0. The digit is always shown as well, so nothing depends on colour alone.

## Saved progress

Kept in `localStorage` as `jojoCPUv2`: goals, check and exam scores, review dates, and tour parts. Version 1’s discoveries and missions (`jojoCPUv1`) are carried over the first time. The old quiz score is not, because the exams are different. Damaged data is replaced with empty values.

## Browser test

```sh
npm install --no-save playwright axe-core
npx playwright install chromium
npm run test:browser
```

It completes every goal in every lab, sits exams, checks page width from 320 to 1280 pixels, runs axe on every screen, and fails on any script error or network request.
