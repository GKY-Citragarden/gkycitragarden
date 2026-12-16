// Lists [PLACEHOLDER] text left in the built pages. With --fail, exits 1 if there is any.
// With --md, writes the list as a checklist for the church team to docs/church-text-needed.md.
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const PLACEHOLDER = /\[[A-Z][A-Z ,/&.-]*\]/g;

function* htmlFiles(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* htmlFiles(p);
    else if (p.endsWith('.html')) yield p;
  }
}

const found = [];
const byPage = new Map(); // page -> placeholders in its own content
const footerText = new Set();
const strip = (h) => h.replace(/<[^>]+>/g, ' ');
// Lines of visible text that contain a placeholder; a line that is only a placeholder gets the line before it.
const lines = (h) => {
  const all = h.replace(/<(br|\/p|\/h\d|\/div|\/li)[^>]*>/g, '\n').replace(/<[^>]+>/g, ' ').split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const short = (l) => l.length < 45 && !/[.:]$/.test(l) && !PLACEHOLDER.test(l);
  return all.flatMap((l, i) => {
    PLACEHOLDER.lastIndex = 0;
    if (!PLACEHOLDER.test(l)) return [];
    PLACEHOLDER.lastIndex = 0;
    return [i > 0 && short(all[i - 1]) ? `${all[i - 1]} → ${l}` : l];
  });
};
for (const file of htmlFiles(dist)) {
  const html = readFileSync(file, 'utf8');
  const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
  for (const l of lines(footer)) footerText.add(l);
  const own = lines(html.replace(footer, ''));
  const page = '/' + relative(dist, file).replace(/index\.html$/, '').replace(/\.html$/, '');
  if (own.length) byPage.set(page, own);
  for (const m of strip(html).match(PLACEHOLDER) ?? []) found.push(`${relative(dist, file)}: ${m}`);
}
console.log(`${found.length} placeholder(s) in the built pages`);
for (const f of found.slice(0, 20)) console.log('  ' + f);
if (found.length && process.argv.includes('--fail')) process.exit(1);

if (process.argv.includes('--md')) {
  const items = (list) => [...new Set(list)].map((m) => `- [ ] ${m}`).join('\n');
  const out = ['# Church text needed', '',
    'Each line below is shown on the website with a part in [SQUARE BRACKETS] that still needs real text. Tick a line when it is supplied.', '',
    '## On every page (footer)', '', items([...footerText]), ''];
  for (const [page, list] of [...byPage].sort()) out.push(`## ${page}`, '', items(list), '');
  const file = new URL('../docs/church-text-needed.md', import.meta.url);
  mkdirSync(new URL('../docs/', import.meta.url), { recursive: true });
  writeFileSync(file, out.join('\n'));
  console.log('wrote docs/church-text-needed.md');
}
