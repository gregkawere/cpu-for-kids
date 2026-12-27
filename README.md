# Jojo’s CPU Adventure

**Build a computer from first principles, starting with one switch.**

A free, open-source course for curious learners from about age 8. It starts with a single switch. Twelve chapters later you are writing programs for a working 8-bit CPU, and you know why every part of it is there.

It is one HTML file. It needs no installation, no account and no internet.

![The course map, drawn as a circuit board](docs/images/course-map.png)

## Start

Download [`index.html`](index.html) and open it in any modern browser. That is all.

## What you learn

Each chapter uses only what came before it.

| Part | Chapters | You will |
| --- | --- | --- |
| 1. From switch to sum | Switches, Bits, Gates, Adding | Wire up NOT, AND, OR and XOR from NAND gates, then build an adder |
| 2. From memory to machine | Remembering, Choosing, Memory and codes, The loop that runs everything | Store a bit in a loop, drive an ALU, read machine code, be the CPU |
| 3. From program to real computer | Your first programs, Loops and decisions, Going faster, A real computer | Write eight programs, beat a cache, time a pipeline, explore a 3D computer |

Every chapter has the same shape: a short story, a guess, a hands-on lab with goals, a fact about real computers, and a four-question check.

![Stepping through a program on the J8](docs/images/machine.png)

## What is inside

- **A real simulated computer, the J8.** 16 bytes of memory, ten instructions, true fetch, decode and execute. You can change any byte and watch what happens. [Full specification](docs/MACHINE.md).
- **Gate puzzles** checked against every row of the truth table.
- **Eight programming challenges**, tested with numbers the learner has not seen where the challenge takes input.
- **Four exams.** 60 written questions and 20 question makers that build fresh problems, so memorising answers does not work. Every mistake is explained.
- **Practice** that brings missed questions back after 1, 3 and 7 days.
- **A 3D tour** with 28 parts, from the motherboard down to one transistor.
- **A free machine** with examples to take apart.
- **Printable certificates.** The name you type is never saved.

It works with a keyboard, a mouse or touch, and can read the stories aloud on devices that support it.

## Documentation

| For | Read |
| --- | --- |
| Parents and teachers | [Teacher guide, with answers](docs/TEACHER_GUIDE.md) |
| Anyone curious about the design | [Research and benchmark](docs/RESEARCH.md) |
| Programmers of the J8 | [Machine specification](docs/MACHINE.md) |
| Contributors | [Contributing](CONTRIBUTING.md) and [architecture](docs/ARCHITECTURE.md) |
| Everyone | [Changelog](CHANGELOG.md) |

## Work on it

You need Node 20 or newer. The build and the core tests use no packages.

```sh
npm run build     # turn src/ into index.html
npm test          # test the simulator, questions and exams
npm run check     # confirm index.html matches src/
```

Edit files in `src/`, never `index.html` directly.

## Publish it

On GitHub, open **Settings**, then **Pages**. Choose **Deploy from a branch**, then **main** and **/ (root)**.

## Privacy

There is no login, no advertising and no tracking. Progress stays in the browser. The page makes no network requests, and a test enforces that. Links to outside sites open only when clicked. Your hosting provider may keep its own logs.

## Limits

- The course has not yet been tested in a study with children. The design follows published research, but that is not proof that this course works. [What we do and do not know](docs/RESEARCH.md#what-we-do-not-know).
- Automated checks run in Chromium. Safari, Firefox and screen readers still need testing by people.
- It is in English only.
- The models are simplified. Each simplification is listed in the [teacher guide](docs/TEACHER_GUIDE.md#what-is-simplified).

## Licence

[MIT](LICENSE). The embedded Atkinson Hyperlegible fonts are by the Braille Institute and the Atkinson Hyperlegible Mono project authors, under the [SIL Open Font License](src/fonts/).
