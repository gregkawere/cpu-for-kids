// Fixed questions. Wrong answers are based on mistakes people really make, and `why` answers them.
const q = (id, chapter, text, answer, wrong, why) => ({ id, chapter, q: text, answer, wrong, why });

export const QUESTIONS = [
  q('1a', 1, 'What turns a transistor on?', 'Electricity at its gate', ['A finger pressing it', 'Heat from the processor', 'A program written inside it'], 'A transistor is a switch worked by electricity. That is what lets one switch control another.'),
  q('1b', 1, 'Why does it matter that a transistor is worked by electricity?', 'One can control the next', ['It never uses any power', 'It can hold a whole number', 'It is easier to press than a button'], 'The output of one switch can be the input of another, so a chain of switches can act by itself.'),
  q('1c', 1, 'Two switches sit side by side on the way to ground. When is there a path?', 'When at least one is on', ['Only when both are on', 'Only when both are off', 'There is always a path, on or off'], 'Side by side gives two possible routes. One open route is enough.'),
  q('1d', 1, 'In our circuit, what is the output when no path to ground exists?', '1', ['0', 'Nothing at all', 'It depends on which switch is off'], 'The resistor joins the output to the power, so it sits at 1 until a path drains it.'),
  q('1e', 1, 'A transistor’s “gate” and a “logic gate” are…', 'different things', ['two names for the same thing', 'both kinds of memory', 'both made from a single wire'], 'A transistor’s gate is one leg of one switch. A logic gate is a whole circuit made of several transistors.'),

  q('2a', 2, 'How many bits are in a byte?', '8', ['2', '10', '16'], 'A byte is eight bits, which gives 256 different patterns.'),
  q('2b', 2, 'What is the biggest number one byte can hold?', '255', ['8', '256', '11111111'], 'All eight columns add up to 255. There are 256 patterns, but one of them is 0.'),
  q('2c', 2, 'What is really on a wire that holds a 1?', 'A voltage in the high range', ['A tiny digit 1', 'Exactly one electron', 'A small piece of the program'], '0 and 1 are names we give to two ranges of voltage.'),
  q('2d', 2, 'In binary, each column is worth…', 'twice the one on its right', ['ten times the one on its right', 'one more than the one on its right', 'the same as every other column'], 'With two symbols, each new column doubles: 1, 2, 4, 8 and so on.'),
  q('2e', 2, 'How many different patterns can 3 bits make?', '8', ['3', '6', '9'], 'Each bit doubles the count: 2, then 4, then 8.'),

  q('3a', 3, 'When is the output of a NAND gate 0?', 'Only when both inputs are 1', ['Only when both inputs are 0', 'When the inputs are different', 'When at least one input is 1'], 'NAND is “not AND”. AND gives 1 for two 1s, so NAND gives 0.'),
  q('3b', 3, 'Which gate gives 1 only when its inputs are different?', 'XOR', ['OR', 'AND', 'NAND'], 'XOR means “one or the other, but not both”.'),
  q('3c', 3, 'What is special about NAND?', 'Every other gate can be built from it', ['It is the only gate that uses electricity', 'It can remember without a loop', 'It is the only gate that has two inputs'], 'You built NOT, AND, OR and XOR starting from NAND alone.'),
  q('3d', 3, 'What does a truth table show?', 'The output for every possible input', ['Which answers in the exam are true', 'How fast the gate is', 'The order that gates were built in'], 'A gate with two inputs has four possible input patterns, so its table has four rows.'),
  q('3e', 3, 'You put a NOT after a NAND. What have you made?', 'AND', ['OR', 'NAND again', 'A bit of memory'], 'NAND is AND flipped. Flip it again and you are back to AND.'),

  q('4a', 4, 'In binary, what is 1 + 1?', '10', ['2', '11', '1'], 'One plus one is two, and two is written 10 in binary: write 0, carry 1.'),
  q('4b', 4, 'In a half adder, which gate makes the carry?', 'AND', ['OR', 'XOR', 'NOT'], 'There is a carry only when both bits are 1. That is the rule for AND.'),
  q('4c', 4, 'Why does a full adder need three inputs?', 'For the carry from the column before', ['For a spare in case one breaks', 'For the clock signal', 'To add three separate numbers in one go'], 'Each column adds its own two bits and the carry arriving from the right.'),
  q('4d', 4, 'What is overflow?', 'The answer needs more bits than there are', ['The CPU gets too hot', 'Too many programs are running', 'A carry of 0 in the first column'], 'A 4-bit adder cannot show 16. The top carry falls off the end.'),
  q('4e', 4, 'Why can a long chain of adders be slow?', 'Each column waits for a carry', ['Big numbers are heavier', 'It has to count up one at a time', 'It has to look each answer up in RAM'], 'The last column cannot be sure of its answer until the carry has passed through all the others.'),

  q('5a', 5, 'What lets a circuit remember a bit?', 'Its output feeds back into its input', ['It is made from a special metal', 'It is much bigger than a gate', 'It writes the bit onto the SSD'], 'In the loop, each gate holds the other steady.'),
  q('5b', 5, 'What does a clocked bit do between ticks?', 'Ignores its input and holds its value', ['Follows its input all the time', 'Goes back to 0', 'Switches off to save power'], 'It copies its input only at the tick. That keeps all the parts in step.'),
  q('5c', 5, 'What is a register?', 'A small, fast store inside the CPU', ['A list of who used the computer', 'A slot for adding extra RAM', 'A file that is kept on the SSD'], 'A register is a row of clocked bits. The J8’s A register holds one byte.'),
  q('5d', 5, 'What happens to a latch when the power goes off?', 'It forgets its bit', ['It keeps its bit', 'It copies its bit to the SSD', 'It flips to the opposite bit'], 'The loop needs power to hold itself in place.'),
  q('5e', 5, 'What is the clock in a CPU for?', 'Making parts change in step', ['Showing the time of day', 'Counting how old the CPU is', 'Turning the computer off at night'], 'The clock is a steady tick. Registers copy their inputs at each tick, together.'),

  q('6a', 6, 'How does our ALU pick one answer?', 'A chooser lets one through', ['It asks the program counter', 'It turns the other circuits off', 'It picks the biggest of the answers'], 'All the circuits work at once. The job bits tell the chooser which answer to pass on.'),
  q('6b', 6, 'What does ALU stand for?', 'Arithmetic logic unit', ['Automatic loading unit', 'All logic used', 'Address lookup unit'], 'Arithmetic is sums. Logic is AND, OR and so on.'),
  q('6c', 6, 'The job bits going into an ALU stand for…', 'what to do', ['a number to be added', 'a place in memory', 'the time'], 'Bits can stand for an amount, or for an order. Here they are an order.'),
  q('6d', 6, 'With 2 job bits, how many jobs can you choose from?', '4', ['2', '3', '8'], 'Two bits make four patterns: 00, 01, 10 and 11.'),
  q('6e', 6, 'What is 5 AND 3, bit by bit? (0101 AND 0011)', '0001', ['0111', '1000', '0110'], 'Only the ones column has a 1 in both numbers. AND is not the same as adding.'),

  q('7a', 7, 'What is a memory address?', 'The number of a box', ['The number inside a box', 'The name of a program', 'The street where the computer is'], 'Address 14 tells you where to look. It does not tell you what you will find there.'),
  q('7b', 7, 'Where does the J8 keep its instructions?', 'In the same memory as its data', ['In the ALU', 'In a special memory just for them', 'They are built into the screen'], 'Instructions and data are both bytes in the same 16 boxes.'),
  q('7c', 7, 'What does the opcode part of an instruction say?', 'Which job to do', ['Which box to use', 'Who wrote it', 'How long the job will take'], 'The first four bits are the job. The last four are the box or number.'),
  q('7d', 7, 'Can the same byte be both a number and an instruction?', 'Yes, it depends how it is used', ['No, instructions have a special mark', 'No, numbers are kept in a different memory', 'Only if the program has a bug in it'], '0010 1110 is 46 if you load it and ADD 14 if you fetch it.'),
  q('7e', 7, 'The J8 uses four bits for the box number. Why does it have only 16 boxes?', 'Four bits make 16 patterns', ['Sixteen is the fastest number', 'Registers are full after 16', 'The screen only has 16 lines'], 'Boxes 0 to 15 use every pattern. More boxes would need a longer address.'),

  q('8a', 8, 'What does the program counter hold?', 'The address of the next instruction', ['The number of programs running', 'The answer to the last sum', 'How many instructions have been done so far'], 'It keeps your place in the program. It is an address, not a count of work done.'),
  q('8b', 8, 'What is the right order?', 'Fetch, decode, execute', ['Decode, fetch, execute', 'Execute, fetch, decode', 'Fetch, execute, decode'], 'You must get the instruction before you can read it, and read it before you can do it.'),
  q('8c', 8, 'Which part does the sum in an ADD instruction?', 'The ALU', ['The program counter', 'The instruction register', 'The memory box'], 'The numbers go to the ALU and the answer comes back to A.'),
  q('8d', 8, 'Does a CPU understand the program it runs?', 'No, it follows each instruction', ['Yes, like a person reading', 'Yes, but only short programs', 'Only if the program has no bugs'], 'It will follow a silly instruction as happily as a sensible one.'),
  q('8e', 8, 'After LOAD 14, what is in box 14?', 'The same number as before', ['Nothing, it moved to A', '0', 'The number that used to be in A'], 'LOAD copies. The box keeps its number.'),

  q('9a', 9, 'What does SAVE 14 do?', 'Copies A into box 14', ['Copies box 14 into A', 'Puts the number 14 into A', 'Moves A to box 14 and empties A'], 'SAVE goes from A to memory. LOAD goes the other way. Both copy.'),
  q('9b', 9, 'What is the difference between SET 9 and LOAD 9?', 'SET uses 9 itself, LOAD uses box 9', ['There is no difference', 'LOAD is a faster kind of SET', 'SET changes box 9, LOAD changes A'], 'In SET, the operand is the number. In LOAD, the operand says where the number is.'),
  q('9c', 9, 'You forget STOP at the end. What will the J8 do?', 'Run whatever is in the next box', ['Notice the mistake and stop', 'Go back and run it again', 'Turn itself off after one tick'], 'The CPU cannot tell where a program ends. It simply fetches the next byte.'),
  q('9d', 9, 'Why does swapping two boxes need a third box?', 'One number would be written over', ['Boxes can only be used once', 'SAVE needs two empty boxes', 'The ALU needs somewhere to work'], 'Copying one box over the other destroys what was there, so keep a copy first.'),
  q('9e', 9, 'Your program shows the wrong number. What is the best first move?', 'Step through and watch each change', ['Change instructions at random', 'Delete it all and give up', 'Run it again and hope that it changes'], 'The CPU does the same thing every time. Find the first step that surprises you.'),

  q('10a', 10, 'What does JUMP change?', 'The program counter', ['The A register', 'The number in a box', 'The speed of the clock'], 'A jump is only a new address in the program counter.'),
  q('10b', 10, 'A is 3 and the CPU does JZERO 9. What happens next?', 'It carries on to the next box', ['It goes to box 9', 'It stops', 'It goes to box 3'], 'JZERO jumps only when A is 0.'),
  q('10c', 10, 'A loop has no way out. What happens?', 'It runs until something else stops it', ['It stops after 100 turns', 'It breaks the CPU', 'It skips to the end by itself'], 'A CPU never gets bored. It repeats until it is stopped from outside.'),
  q('10d', 10, 'How can a CPU with no multiply instruction multiply?', 'By adding again and again', ['It cannot be done', 'By loading the answer from the ALU', 'By running two programs at once'], '6 × 7 is 6 added 7 times. A loop does the repeating.'),
  q('10e', 10, 'When the CPU jumps back to the start of a loop, what happens to A?', 'It keeps its number', ['It goes back to 0', 'It gets the new address', 'It is copied to box 0'], 'A jump touches only the program counter, so a loop can build up an answer.'),

  q('11a', 11, 'Why does a cache help?', 'It keeps recent things close by', ['It makes the clock tick faster', 'It adds more space for files', 'It cools the processor down'], 'Programs tend to use the same things again soon. Close copies save long trips.'),
  q('11b', 11, 'What is a cache miss?', 'What you want is not in the cache', ['The cache is broken', 'The CPU did the wrong sum', 'A program that is missing its STOP'], 'A miss is normal. The CPU goes to main memory and keeps a copy for next time.'),
  q('11c', 11, 'What does a pipeline do?', 'Overlaps steps of different instructions', ['Makes each instruction skip a step', 'Carries water to cool the chip', 'Joins two computers with a cable'], 'Each instruction still goes through every step. Several are on the way at once.'),
  q('11d', 11, 'Why can a jump slow a pipeline down?', 'The wrong instructions were already started', ['Jumping uses more electricity', 'The clock has to be started again', 'It has to clear all of the memory first'], 'The next instructions were fetched before the jump was known, so they are thrown away.'),
  q('11e', 11, 'Which is the fastest for the CPU to reach?', 'A register', ['The cache', 'RAM', 'The SSD'], 'Registers are inside the core. Then come cache, RAM and SSD, each slower and bigger.'),

  q('12a', 12, 'Which part keeps your files when the power is off?', 'The SSD', ['RAM', 'The cache', 'The registers'], 'RAM, cache and registers all forget without power.'),
  q('12b', 12, 'What is a CPU core?', 'A machine that runs instructions', ['The metal lid of the CPU', 'The coldest part of the chip', 'A place where files are stored'], 'Each core runs its own fetch, decode, execute loop.'),
  q('12c', 12, 'Why does a CPU need a cooler?', 'Its circuits give off heat', ['It runs on cold air', 'It keeps the files fresh', 'To push the electricity along'], 'Billions of switches changing billions of times a second waste some energy as heat.'),
  q('12d', 12, 'A program does one long chain of steps, each needing the last answer. Will four cores make it four times faster?', 'No, the steps cannot be shared', ['Yes, exactly four times', 'Yes, but only with more RAM', 'No, extra cores are only for games'], 'Cores help when work can be split. A chain of steps has to be done in order.'),
  q('12e', 12, 'Which order goes from biggest to smallest?', 'Motherboard, CPU, core, transistor', ['CPU, motherboard, transistor, core', 'Core, CPU, motherboard, transistor', 'Transistor, core, CPU, motherboard'], 'The CPU sits on the motherboard, holds cores, and each core holds a huge number of transistors.'),
];
