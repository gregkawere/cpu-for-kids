// Small models of the two big speed tricks: cache and pipelining.

export const HIT_TICKS = 1;
export const MISS_TICKS = 10;

// A tiny cache that throws out whatever was used longest ago.
export function cacheRead(cache, box, slots = 4) {
  const hit = cache.includes(box);
  const next = [box, ...cache.filter(b => b !== box)].slice(0, slots);
  return { cache: next, hit, ticks: hit ? HIT_TICKS : MISS_TICKS };
}

export function cacheRun(boxes, slots = 4) {
  let cache = [], ticks = 0, hits = 0;
  for (const box of boxes) {
    const r = cacheRead(cache, box, slots);
    cache = r.cache; ticks += r.ticks; hits += r.hit ? 1 : 0;
  }
  return { cache, ticks, hits };
}

// Three stages. A jump is only known at execute, so two wrongly fetched instructions are thrown away.
// jumpAt is the index of an instruction that jumps, or -1.
export function pipeline(count, overlap, jumpAt = -1) {
  const starts = [];
  for (let i = 0; i < count; i++) {
    if (i === 0) starts.push(0);
    else if (!overlap) starts.push(starts[i - 1] + 3);
    else starts.push(starts[i - 1] + 1 + (i - 1 === jumpAt ? 2 : 0));
  }
  return { starts, ticks: count ? starts[count - 1] + 3 : 0 };
}
