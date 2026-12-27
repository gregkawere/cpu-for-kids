# Teacher and parent guide

**This page contains answers.**

## Planning

Allow 20 to 40 minutes for a chapter. These times are estimates and have not been tested with a class. Chapters 1 to 5 need only counting and small sums. Expect younger children to want company from chapter 6.

A session that works alone, in pairs or on a projector:

1. **Remember.** Open Practice, or ask what last time’s main idea was.
2. **Guess.** Read the story and make the prediction. Ask for a reason.
3. **Lab.** Complete the goals. Pairs can take turns, one speaking and one tapping.
4. **Explain.** “Tell me how it works as if I had never seen it.”
5. **Check.** Four questions. Three right finishes the chapter.

A chapter counts as finished when every lab goal and the check are done. Nothing is locked, so you can start anywhere.

## Chapters, ideas and common mix-ups

| | Chapter | The one idea | Watch for |
| --- | --- | --- | --- |
| 1 | Switches | A switch can work another switch | Confusing a transistor’s gate with a logic gate |
| 2 | Bits | Two symbols are enough for any number | Reading 1100 as “one thousand one hundred” |
| 3 | Gates | NAND builds every other gate | Thinking OR means “one but not both” |
| 4 | Adding | Adding is gates in a pattern | Forgetting the carry coming in |
| 5 | Remembering | A loop can hold a bit | Thinking the stored bit follows its input |
| 6 | Choosing | Bits can be orders | Thinking the unused circuits are asleep |
| 7 | Memory and codes | An instruction is a number | Mixing up a box’s number with what is in it |
| 8 | The loop that runs everything | Fetch, decode, execute | Thinking LOAD empties the box |
| 9 | Your first programs | Small exact steps | Using SET 14 when LOAD 14 is meant |
| 10 | Loops and decisions | A jump changes the program counter | Thinking a jump clears A |
| 11 | Going faster | Keep things close, overlap work | Thinking a pipeline shortens each instruction |
| 12 | A real computer | It is all in there | Thinking four cores means four times faster |

## Without a screen

- **Human CPU** (chapter 8). Put 16 numbered envelopes on a wall. One child is the program counter, one is A, one is the ALU. Run a program from slips of paper in the envelopes.
- **Finger binary** (chapter 2). Five fingers are worth 1, 2, 4, 8 and 16. Count to 31 on one hand.
- **Sandwich pipeline** (chapter 11). Three children, three stations, five sandwiches. Time it with and without overlapping.

## Answers

### Gate puzzles

| Build | One answer |
| --- | --- |
| NOT | A into both inputs of a NAND |
| AND | NAND, then NOT |
| OR | NOT A and NOT B, both into a NAND |
| XOR | (A OR B) AND (A NAND B) |
| Half adder | Sum = A XOR B, Carry = A AND B |

### Other labs

- **Carry through all four columns:** for example 1111 + 0001.
- **ALU gives 0:** SUB with two equal numbers. AND also works when no column has two 1s.
- **ADD 14** is `0010 1110`. **SET 5** is `0101 0101`. Any byte starting `1010` or higher is not an instruction.
- **Cache:** use four or fewer different boxes. Four misses and eight hits cost 48 ticks.

### Programs

Other answers are fine if they pass the test.

**Show 7** (chapter 9)

```text
SET 7
SHOW
STOP
```

**Add two boxes** (chapter 9)

```text
LOAD 14
ADD 15
SHOW
STOP
14: 20
15: 22
```

**Show 40** (chapter 9)

```text
LOAD 15
SHOW
STOP
15: 40
```

**Swap** (chapter 9)

```text
LOAD 14
SAVE 13
LOAD 15
SAVE 14
LOAD 13
SAVE 15
STOP
14: 5
15: 80
```

**Count forever** (chapter 10)

```text
ADD 15
SHOW
JUMP 0
15: 1
```

**Lift-off** (chapter 10)

```text
SET 5
SHOW
JZERO 5
SUB 15
JUMP 1
STOP
15: 1
```

**Which is bigger?** (chapter 10)

```text
LOAD 14
SUB 15
JCARRY 6
LOAD 14
SHOW
STOP
LOAD 15
SHOW
STOP
14: 9
15: 30
```

**Multiply** (chapter 10)

```text
LOAD 15
JZERO 8
SUB 13
SAVE 15
LOAD 12
ADD 14
SAVE 12
JUMP 0
LOAD 12
SHOW
STOP
12: 0
13: 1
14: 6
15: 7
```

## Exams

| Exam | Chapters | Questions | To pass |
| --- | --- | --- | --- |
| Part 1 | 1 to 4 | 12 | 10 |
| Part 2 | 5 to 8 | 12 | 10 |
| Part 3 | 9 to 12 | 12 | 10 |
| Final | 1 to 12 | 24 | 20 |

Each exam is a new mix. It includes worked problems from every chapter. Learners see all the explanations at the end, with links to the chapters worth another look.

Results are stored only in the learner’s own browser, and a learner could edit them. Use the exams for learning, not for grades.

## What is simplified

- The switch circuits use a resistor to pull the output up. Real chips use CMOS, with pairs of nMOS and pMOS transistors.
- All four ALU circuits run at once. Real designs often share one adder for ADD and SUB and quieten unused parts.
- The course does not build the clocked bit from gates. It says “a little more wiring”.
- Every J8 instruction takes three ticks. Real instructions vary a lot.
- Cache and pipeline costs are round numbers. The jump cost assumes no branch prediction.
- 3D parts are blocks. They do not show real sizes or positions.
