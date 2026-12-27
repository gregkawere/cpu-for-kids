// Builds the single-file app: index.html. No packages needed, only Node 20 or newer.
//   node scripts/build.mjs           write index.html
//   node scripts/build.mjs --check   fail if index.html is out of date
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(join(root, path), 'utf8').replaceAll('\r\n', '\n');

// Puts each module after the modules it imports, then joins them into one script.
// All modules share one scope, so top-level names must be unique across src/.
const ordered = [], visiting = new Set();
function visit(path) {
  if (ordered.some(m => m.path === path)) return;
  if (visiting.has(path)) throw new Error(`Circular import at ${path}`);
  visiting.add(path);
  const source = read(path);
  for (const [, , from] of source.matchAll(/^import\s+(.+?)\s+from\s+'(.+?)';$/gm)) visit(relative(root, join(root, dirname(path), from)).replaceAll('\\', '/'));
  ordered.push({ path, source });
}
visit('src/ui/app.js');

const names = new Map();
const script = ordered.map(({ path, source }) => {
  for (const [, name] of source.matchAll(/^(?:export )?(?:const|let|function|class) (\w+)/gm)) {
    if (names.has(name)) throw new Error(`“${name}” is declared in both ${names.get(name)} and ${path}. Rename one.`);
    names.set(name, path);
  }
  const body = source.replace(/^import .*;$/gm, '').replace(/^export /gm, '').trim();
  if (/^\s*(import|export)\b/m.test(body)) throw new Error(`${path} uses an import or export style this build does not support.`);
  return `// ${path}\n${body}`;
}).join('\n\n');
const wrapped = `(() => {\n'use strict';\n${script}\n})();`;
if (/<\/script/i.test(wrapped)) throw new Error('A source file contains a closing script tag.');
new Function(wrapped);

const font = (file, family, weight) => `@font-face{font-family:${family};font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(join(root, 'src/fonts', file)).toString('base64')}) format("woff2")}`;
const styles = [
  font('atkinson-hyperlegible-latin-400-normal.woff2', 'Atkinson', 400),
  font('atkinson-hyperlegible-latin-700-normal.woff2', 'Atkinson', 700),
  font('atkinson-hyperlegible-mono-latin-600-normal.woff2', '"Atkinson Mono"', 600),
  read('src/styles.css'),
].join('\n');

const html = read('src/template.html').replace('/*STYLES*/', () => styles).replace('/*SCRIPT*/', () => wrapped);
if (process.argv.includes('--check')) {
  if (read('index.html') !== html) { console.error('index.html is out of date. Run: npm run build'); process.exit(1); }
  console.log('index.html is up to date.');
} else {
  writeFileSync(join(root, 'index.html'), html);
  console.log(`index.html written: ${Math.round(Buffer.byteLength(html) / 1024)} KB from ${ordered.length} modules.`);
}
