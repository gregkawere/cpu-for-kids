# Research and benchmark

This page explains why version 2 is built the way it is. It is a short, focused review, not a systematic one: about seven searches in December 2026, mostly reading abstracts and summaries. Claims below go no further than that reading.

## What the research suggests, and what we did

| Finding | Source | What it changed here |
| --- | --- | --- |
| How learners *use* a visualisation matters more than what it shows. A meta-study of 24 experiments points this way. | Hundhausen, Douglas and Stasko, 2002 [1] | Version 1 mostly played prepared animations. Now each lab needs the learner to build, predict or fix something. |
| Visualisation has little teaching value unless it engages learners in an activity. | Naps and others, 2002 [2] | Almost every goal needs the learner to make, find or work out something. The main exception is stepping through one program in chapter 8. |
| PRIMM (predict, run, investigate, modify, make) gives programming lessons a helpful order. It was studied with around 500 learners aged 11 to 14. | Sentance, Waite and Kallia, 2019 [3] | Every chapter asks for a guess first. Chapter 8 is predict and run. Chapters 9 and 10 are modify and make. |
| One classroom study found PRIMM worked for simple problems, but pupils struggled with the “make” step on larger ones. | PRIDAM paper [4] | Challenges grow by one idea at a time, and each has a hint about the plan. |
| Being quizzed improves learning compared with other strategies. A meta-analysis reports an effect of about 0.5, and feedback is one thing that changes its size. | Yang and others, 2021 [5] | A check in every chapter, four exams, and an explanation for every question. |
| The benefit of spacing depends on the course and the feedback. | STEM course study, 2024 [6] | Missed questions return after 1, 3 and 7 days. The exact gaps are our choice, not a finding. |
| Children often know the names of parts but not how they work together. | Robertson, 2018 [7]; Hammond and Rogers, 2007 [8] | The course starts with one switch and builds up. The tour of named parts moved to the end. |
| A “notional machine”, a simplified computer made for learning, helps learners reason about what a program does. Few have been properly evaluated. | Fincher and others, 2020 [9]; NSF-funded review [10] | The J8 is one. It is small enough to see whole, and it is specified and tested. |

## Benchmark against similar projects

These are the closest well-known alternatives. All are good. The question was what is missing for a child learning alone.

| | Begins at | Ends at | Best for | Gap for our learner |
| --- | --- | --- | --- | --- |
| [Nand to Tetris](https://www.nand2tetris.org) | NAND | Compiler and operating system | University students and determined adults | Uses a hardware description language. One semester of work. |
| [NandGame](https://nandgame.com) | NAND | A CPU and assembler | Puzzle lovers | Reviewers found the text sparse by the ALU stage. |
| Turing Complete (Steam) | Basic gates | CPU design, including pipelines | Teenagers and adults who like games | Paid, and needs installing. |
| Little Man Computer simulators | A finished machine | Assembly programs | Classes aged 11 to 18 | Usually decimal, and the machine arrives ready-made. |
| **This project, version 2** | One switch | Assembly programs, cache, pipeline | Learners from about 8, at home or in class | Smaller than all of these. No multi-bit circuit building, no compiler. |

What we borrowed: gates that become parts for the next puzzle (NandGame), a machine small enough to hold in your head (Little Man Computer), and instructions made of real bits.

## Version 1 and version 2

Measured by running both in the same browser, or counted from the source.

| | Version 1 | Version 2 |
| --- | --- | --- |
| Order | Motherboard down to transistor | Switch up to computer |
| CPU | Prepared text for one ADD | Working simulator that runs any program |
| Learner builds or programs | One 4-bit number | 5 circuits, 8 programs |
| Exam questions | 10, always the same | 60 written, plus 20 question makers |
| Position of the right answer | Fixed, repeating 1, 2, 3 | Shuffled, and tested for evenness |
| Choices in each mini-mission | 2 | 3 |
| Returning to missed questions | No | Yes |
| Accessibility rules failed (axe, automatic) | 1, in 4 places | 0, on 18 screens at 3 widths |
| Automated tests | None in the repository | 25 core tests and a browser play-through |
| Source layout | 123 lines, the longest over 7,000 characters | 17 modules and a build script |
| File size | 46 KB | About 230 KB, of which about 60 KB is fonts |

One teaching mistake was fixed. In version 1, selecting the transistor’s **gate terminal** in the 3D model opened the lesson on **logic gates**. They are different things. The deepest level of the tour now describes only the parts of a transistor, and a question in chapter 1 checks the difference.

## What we do not know

- Whether learners do better with this course than with another. Nobody has tested that.
- Whether age 8 is the right place to start for every chapter. Most of the studies above involve older learners.
- Whether 1, 3 and 7 days are the best gaps.

The most useful contribution would be watching a few children use it and [reporting](https://github.com/gregkawere/cpu-for-kids/issues) where they got stuck. Please leave out names and other personal details.

## Sources

1. Hundhausen, Douglas, Stasko (2002). [A Meta-Study of Algorithm Visualization Effectiveness](https://doi.org/10.1006/jvlc.2002.0237).
2. Naps and others (2002). [Exploring the role of visualization and engagement in computer science education](https://doi.org/10.1145/960568.782998).
3. Sentance, Waite, Kallia (2019). [Teaching computer programming with PRIMM: a sociocultural perspective](https://doi.org/10.1080/08993408.2019.1608781). See also the Raspberry Pi Foundation’s [PRIMM summary](https://static.raspberrypi.org/files/curriculum/quickreads/11-Pedagogy_Summary_PRIMM_V4_2023.pdf).
4. [A framework for teaching programming: PRIDAM](https://core.ac.uk/download/386104044.pdf).
5. Yang, Luo, Vadillo, Yu, Shanks (2021). [Testing (Quizzing) Boosts Classroom Learning](https://scholars.hkbu.edu.hk/en/publications/testing-quizzing-boosts-classroom-learning-a-systematic-and-meta-/).
6. [Spaced retrieval practice in nine introductory STEM courses](https://link.springer.com/article/10.1186/s40594-024-00468-5) (2024).
7. Robertson (2018). [What Children Want to Know About Computers](https://cacm.acm.org/blogs/blog-cacm/231993-what-children-want-to-know-about-computers/fulltext).
8. Hammond, Rogers (2007). [An investigation of children’s conceptualisation of computers and how they work](https://doi.org/10.1007/s10639-006-9022-4).
9. Fincher and others (2020). [Notional Machines in Computing Education: The Education of Attention](https://doi.org/10.1145/3437800.3439202).
10. [What makes notional machines effective](https://par.nsf.gov/servlets/purl/10404382).

Benchmark reading: [Nand to Tetris in CACM](https://cacm.acm.org/research/nand-to-tetris-building-a-modern-computer-system-from-first-principles), [Hackaday on NandGame](https://hackaday.com/2018/08/20/build-a-fun-cpu-in-your-browser), [a Turing Complete review](https://ahm3dgg.github.io/HAX/Turing-Complete-Review), [Computing at School on LMC simulators](https://www.computingatschool.org.uk/resources/2016/february/risc-simulator-with-fetchexecute-and-register-based-cpu-model).
