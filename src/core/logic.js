// Pure logic: bits, gates, circuits, adders, a latch. No DOM here, so it can be tested in Node.

export const toBits = (n, width) => Array.from({ length: width }, (_, i) => (n >> (width - 1 - i)) & 1);
export const fromBits = bits => bits.reduce((n, b) => n * 2 + b, 0);
export const bitText = (n, width) => toBits(n, width).join('');

export const GATES = {
  NAND: { inputs: 2, fn: (a, b) => 1 - (a & b), rule: 'Output is 0 only when both inputs are 1.' },
  NOT: { inputs: 1, fn: a => 1 - a, rule: 'Output is the opposite of the input.' },
  AND: { inputs: 2, fn: (a, b) => a & b, rule: 'Output is 1 only when both inputs are 1.' },
  OR: { inputs: 2, fn: (a, b) => a | b, rule: 'Output is 1 when at least one input is 1.' },
  XOR: { inputs: 2, fn: (a, b) => a ^ b, rule: 'Output is 1 when the inputs are different.' },
};

// A circuit is { gates: [{ type, in: [source, source] }], outs: [source] }.
// A source is an input name such as 'A', another gate such as 'g0', or null when unwired.
// A gate with an unwired input has the value null: unknown, not 0.
export function evalCircuit(circuit, inputs) {
  const values = { ...inputs };
  const visit = (source, trail) => {
    if (source === null || source === undefined) return null;
    if (source in values) return values[source];
    const index = Number(source.slice(1));
    const gate = circuit.gates[index];
    if (!gate || trail.includes(source)) return null;
    const args = gate.in.map(s => visit(s, [...trail, source]));
    values[source] = args.includes(null) ? null : GATES[gate.type].fn(...args);
    return values[source];
  };
  circuit.gates.forEach((_, i) => visit('g' + i, []));
  return { values, outs: circuit.outs.map(s => visit(s, [])) };
}

export function makesLoop(circuit, gateIndex, source) {
  if (!source || source[0] !== 'g') return false;
  const index = Number(source.slice(1));
  if (index === gateIndex) return true;
  return circuit.gates[index].in.some(s => makesLoop(circuit, gateIndex, s));
}

export const CIRCUIT_LEVELS = [
  { id: 'not', name: 'NOT', inputs: ['A'], outs: ['Out'], parts: ['NAND'], par: 1, want: ([a]) => [1 - a],
    brief: 'Flip the input. When A is 0 the output is 1, and when A is 1 the output is 0.',
    hint: 'One NAND is enough. What happens if you wire A to both of its inputs?' },
  { id: 'and', name: 'AND', inputs: ['A', 'B'], outs: ['Out'], parts: ['NAND', 'NOT'], par: 2, want: ([a, b]) => [a & b],
    brief: 'The output is 1 only when A and B are both 1.',
    hint: 'NAND means “not AND”. What undoes a NOT?' },
  { id: 'or', name: 'OR', inputs: ['A', 'B'], outs: ['Out'], parts: ['NAND', 'NOT', 'AND'], par: 3, want: ([a, b]) => [a | b],
    brief: 'The output is 1 when A or B (or both) is 1.',
    hint: 'Flip A. Flip B. Then feed both flipped signals into a NAND.' },
  { id: 'xor', name: 'XOR', inputs: ['A', 'B'], outs: ['Out'], parts: ['NAND', 'NOT', 'AND', 'OR'], par: 3, want: ([a, b]) => [a ^ b],
    brief: 'The output is 1 when A and B are different.',
    hint: '“At least one is 1” and “not both are 1”. You have a gate for each half of that sentence.' },
  { id: 'half', name: 'Half adder', inputs: ['A', 'B'], outs: ['Carry', 'Sum'], parts: ['NAND', 'NOT', 'AND', 'OR', 'XOR'], par: 2, want: ([a, b]) => [a & b, a ^ b],
    brief: 'Add two bits. Two outputs: Sum is the ones column, Carry is the twos column.',
    hint: 'Look at the Sum column of the table by itself. Which gate has that pattern? Now look at Carry.' },
];

export function checkCircuit(circuit, level) {
  const rows = [];
  for (let n = 0; n < 2 ** level.inputs.length; n++) {
    const bits = toBits(n, level.inputs.length);
    const inputs = Object.fromEntries(level.inputs.map((name, i) => [name, bits[i]]));
    const got = evalCircuit(circuit, inputs).outs;
    const want = level.want(bits);
    rows.push({ bits, got, want, ok: got.every((g, i) => g === want[i]) });
  }
  return { rows, pass: rows.every(r => r.ok) };
}

// Transistors as switches between a pulled-up output and ground.
export const SWITCH_NETS = {
  one: { name: 'One switch', inputs: 1, gate: 'NOT', drains: a => a === 1 },
  row: { name: 'Two in a row', inputs: 2, gate: 'NAND', drains: (a, b) => a === 1 && b === 1 },
  side: { name: 'Two side by side', inputs: 2, gate: 'NOR', drains: (a, b) => a === 1 || b === 1 },
};
export const switchOutput = (net, a, b) => (SWITCH_NETS[net].drains(a, b) ? 0 : 1);

export function fullAdder(a, b, carryIn) {
  const half = a ^ b;
  return { sum: half ^ carryIn, carry: (a & b) | (half & carryIn) };
}

// Columns are returned right to left: columns[0] is the ones column.
export function rippleAdd(a, b, width) {
  const columns = [];
  let carry = 0;
  for (let i = 0; i < width; i++) {
    const x = (a >> i) & 1, y = (b >> i) & 1;
    const result = fullAdder(x, y, carry);
    columns.push({ a: x, b: y, carryIn: carry, sum: result.sum, carryOut: result.carry });
    carry = result.carry;
  }
  return { columns, sum: columns.reduce((n, c, i) => n + (c.sum << i), 0), carry };
}

// Two cross-coupled NAND gates. Buttons are "active low": pressing one sends a 0.
export function latch(state, pressSet, pressReset) {
  let { q, notQ } = state;
  for (let i = 0; i < 6; i++) {
    const nextQ = 1 - ((pressSet ? 0 : 1) & notQ);
    const nextNotQ = 1 - ((pressReset ? 0 : 1) & nextQ);
    if (nextQ === q && nextNotQ === notQ) break;
    q = nextQ; notQ = nextNotQ;
  }
  return { q, notQ };
}

export const ALU_OPS = [
  { code: 0, name: 'ADD', fn: (a, b) => a + b },
  { code: 1, name: 'SUB', fn: (a, b) => a - b },
  { code: 2, name: 'AND', fn: (a, b) => a & b },
  { code: 3, name: 'OR', fn: (a, b) => a | b },
];
export const alu = (code, a, b) => ALU_OPS[code].fn(a, b) & 255;
