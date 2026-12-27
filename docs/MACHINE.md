# The J8 machine

The J8 is a teaching computer made for this course. The code is in [`src/core/cpu.js`](../src/core/cpu.js).

## Parts

| Part | Size | Job |
| --- | --- | --- |
| Memory | 16 boxes of 8 bits | Holds instructions and data together |
| Program counter | 4 bits | Address of the next instruction |
| Instruction register | 8 bits | The instruction being done now |
| A | 8 bits | The number being worked on |
| Carry flag | 1 bit | 1 if the last ADD or SUB did not fit in 0 to 255 |
| Screen | A list | Every number shown so far |

Everything starts at 0 when the machine is reset.

## Instructions

Each instruction is one byte. The first four bits are the job. The last four are the operand, `n`.

| Bits | Name | What it does | Changes carry |
| --- | --- | --- | --- |
| `0000 ----` | `STOP` | Stop | No |
| `0001 nnnn` | `LOAD n` | A = box n | No |
| `0010 nnnn` | `ADD n` | A = A + box n | Yes |
| `0011 nnnn` | `SUB n` | A = A − box n | Yes |
| `0100 nnnn` | `SAVE n` | box n = A | No |
| `0101 nnnn` | `SET n` | A = n | No |
| `0110 nnnn` | `JUMP n` | Program counter = n | No |
| `0111 nnnn` | `JZERO n` | Jump if A is 0 | No |
| `1000 nnnn` | `JCARRY n` | Jump if the carry flag is 1 | No |
| `1001 ----` | `SHOW` | Add A to the screen | No |

Bytes from `1010 0000` upwards are not instructions. Running one stops the machine with an explanation.

## Details that matter

- Every instruction takes three ticks: fetch, decode, execute.
- The program counter moves on during **fetch**. After box 15 it goes back to 0.
- Sums wrap around. 255 + 1 is 0 with carry 1. 0 − 1 is 255 with carry 1.
- After SUB, carry 1 means the answer went below zero. Some real processors, including Arm, use the opposite meaning.
- `JZERO` looks at A itself. Many real processors look at a zero flag set by the last sum.
- An empty box is 0, which is `STOP`, so running off the end of a short program is harmless.
- Programs can change their own instructions. The free machine has an example.

## Writing programs as text

One item per line fills the next box. `14: 25` fills box 14. `#` starts a comment.

```text
LOAD 14   # get the first number
ADD 15    # add the second
SHOW
STOP
14: 20
15: 22
```
