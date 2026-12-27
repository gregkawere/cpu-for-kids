import { openProgress } from '../core/progress.js';
let storage;
try { storage = window.localStorage; } catch { storage = null; }
export const store = openProgress(storage);
