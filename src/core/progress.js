// Progress lives in one browser only. Nothing is sent anywhere.

const KEY = 'jojoCPUv2', OLD_KEY = 'jojoCPUv1';
const DAY = 24 * 60 * 60 * 1000;
export const REVIEW_GAPS = [0, 1, 3, 7].map(days => days * DAY);

export const emptyProgress = () => ({ goals: {}, checks: {}, exams: {}, review: {}, seen: [], solved: [] });

const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

// Damaged or unexpected data falls back to an empty value instead of breaking the page.
export function cleanProgress(raw, old) {
  const p = emptyProgress();
  if (isObject(raw)) {
    for (const k of ['goals', 'checks', 'exams', 'review']) if (isObject(raw[k])) p[k] = raw[k];
    for (const k of ['seen', 'solved']) if (Array.isArray(raw[k])) p[k] = raw[k].filter(x => typeof x === 'string');
  } else if (isObject(old)) {
    for (const k of ['seen', 'solved']) if (Array.isArray(old[k])) p[k] = old[k].filter(x => typeof x === 'string');
  }
  return p;
}

export function openProgress(storage) {
  const read = key => { try { return JSON.parse(storage.getItem(key)); } catch { return null; } };
  const store = { data: cleanProgress(read(KEY), read(OLD_KEY)), saved: true };
  store.save = () => { try { storage.setItem(KEY, JSON.stringify(store.data)); store.saved = true; } catch { store.saved = false; } };
  store.reset = () => {
    store.data = emptyProgress();
    try { storage.removeItem(OLD_KEY); } catch { /* storage is off */ }
    store.save();
  };
  return store;
}

// A missed question comes back now, then after 1, 3 and 7 days. A miss sends it back to the start.
export function recordAnswer(data, id, right, now) {
  const card = data.review[id];
  if (!right) data.review[id] = { step: 0, due: now };
  else if (card) {
    if (now < card.due) return;
    const step = card.step + 1;
    if (step >= REVIEW_GAPS.length) delete data.review[id];
    else data.review[id] = { step, due: now + REVIEW_GAPS[step] };
  }
}
export const dueCards = (data, now) => Object.keys(data.review).filter(id => data.review[id].due <= now);
