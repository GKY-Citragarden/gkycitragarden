// When the site is served from a sub-folder (GitHub Pages: /repository-name/), prefix the root-relative
// addresses written in the pages. Astro already does this for its own CSS and script files.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export function addBase(html, base) {
  const prefix = base.replace(/\/$/, '');
  if (!prefix) return html;
  const add = (path) => (path === prefix || path.startsWith(prefix + '/') ? path : prefix + path);
  return html
    .replace(/(\s(?:href|src)=")(\/(?!\/)[^"]*)/g, (_, a, p) => a + add(p))
    .replace(/(\ssrcset=")([^"]*)/g, (_, a, list) => a + list.replace(/(^|,\s*)(\/(?!\/)[^\s,]*)/g, (m, s, p) => s + add(p)))
    .replace(/(url\()(\/(?!\/)[^)]*)/g, (_, a, p) => a + add(p));
}

export const applyBase = (base) => ({
  name: 'apply-base',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const root = fileURLToPath(dir);
      for (const f of await readdir(root, { recursive: true })) {
        if (f.endsWith('.html')) await writeFile(root + f, addBase(await readFile(root + f, 'utf8'), base));
      }
    },
  },
});
