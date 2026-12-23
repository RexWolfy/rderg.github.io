// Run this before every commit that changes js/ or css/:  node tools/stamp.mjs
// Browsers may keep a file for hours. If old and new files get mixed, the desktop can fail to start.
// So index.html gives every file an address that changes with its contents. `--check` only says whether it is up to date.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), read = f => readFileSync(join(root, f), 'utf8');
const stamped = f => `${f}?v=${createHash('sha256').update(readFileSync(join(root, f))).digest('hex').slice(0, 8)}`;
const scripts = readdirSync(join(root, 'js'), { recursive: true }).map(f => 'js/' + f.replaceAll('\\', '/')).filter(f => f.endsWith('.js')).sort();

// The files needed to start, so that the browser can fetch them all at once.
const first = new Set();
(function walk(f) {
  if (first.has(f)) return;
  first.add(f);
  for (const m of read(f).matchAll(/^(?:import|export)\b[^;'"]*?(?:from\s*)?['"](\.\.?\/[^'"]+)['"]/gm)) walk(posix.join(posix.dirname(f), m[1]));
})('js/main.js');

const now = read('index.html');
const next = now
  .replace(/(href|src)="((?:css|js)\/[^"?]+)(?:\?v=\w+)?"/g, (_, a, f) => `${a}="${stamped(f)}"`)
  .replace(/<!-- stamp -->[\s\S]*<!-- \/stamp -->/, () => `<!-- stamp -->
<script type="importmap">
{ "imports": {
${scripts.map(f => `  "./${f}": "./${stamped(f)}"`).join(',\n')}
} }
</script>
${[...first].map(f => `<link rel="modulepreload" href="${stamped(f)}">`).join('\n')}
<!-- /stamp -->`);
if (process.argv.includes('--check')) { console.log(now === next ? 'up to date' : 'index.html needs a new stamp'); process.exit(now === next ? 0 : 1); }
writeFileSync(join(root, 'index.html'), next);
console.log(`${scripts.length} scripts stamped, ${first.size} fetched at the start`);
