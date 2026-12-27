// Run after a build: `npm test` (builds, then runs these).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { cleanHtml, dateId } from '../src/lib/clean.mjs';
import { NAV } from '../src/data/site.mjs';

const dist = new URL('../dist/', import.meta.url).pathname;
const pages = new Map();
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) pages.set('/' + relative(dist, p), readFileSync(p, 'utf8'));
  }
})(dist);
const fileFor = (url) => (url.endsWith('/') ? url + 'index.html' : url);

test('internal links and #anchors resolve', () => {
  const bad = [];
  for (const [page, html] of pages) {
    for (const [, href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:)/.test(href)) continue;
      const [target, frag] = href.split('#');
      if (/\.[a-z0-9]+$/i.test(target)) { if (!existsSync(join(dist, target))) bad.push(`${page} -> ${href}`); continue; }
      const targetPage = target ? fileFor(target) : page;
      const doc = pages.get(targetPage);
      if (!doc) bad.push(`${page} -> ${href}`);
      else if (frag && !doc.includes(`id="${frag}"`)) bad.push(`${page} -> ${href} (no such id)`);
    }
  }
  assert.deepEqual(bad, []);
});

test('each page has a title, one h1 and a main landmark', () => {
  for (const [page, html] of pages) {
    if (page === '/404.html') continue;
    assert.match(html, /<title>[^<]+<\/title>/, page);
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, page);
    assert.ok(html.includes('<main id="isi">'), page);
  }
});

test('every menu target exists', () => {
  for (const n of NAV) assert.ok(existsSync(join(dist, n.path, 'index.html')), n.path);
});

test('sitemap lists every page except 404', () => {
  const sm = readFileSync(join(dist, 'sitemap-0.xml'), 'utf8');
  for (const n of NAV) assert.ok(sm.includes(`${n.path}</loc>`), n.path);
  assert.ok(!sm.includes('404'));
});

test('only the 404 page is noindex', () => {
  for (const [page, html] of pages) assert.equal(/name="robots" content="noindex"/.test(html), page === '/404.html', page);
});

test('cleanHtml removes scripts, handlers and non-http links', () => {
  assert.equal(cleanHtml('<p onclick="x()">Hi</p><script>alert(1)</script><img src=x onerror=y>'), '<p>Hi</p>');
  assert.ok(cleanHtml('<a href="https://a.example/">a</a>').includes('href="https://a.example/"'));
  assert.ok(!cleanHtml('<a href="javascript:alert(1)">a</a>').includes('javascript'));
  assert.equal(cleanHtml('1 < 2 & 3'), '1 &lt; 2 &amp; 3');
});

test('dateId formats Indonesian dates', () => {
  assert.equal(dateId('2026-12-13'), '13 Desember 2026');
  assert.equal(dateId(null), '');
});

test('every page is mobile-ready: viewport, menu button and a menu it controls', () => {
  for (const [page, html] of pages) {
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1"/, page);
    assert.match(html, /class="menu-toggle"[^>]*aria-controls="menu"/, page);
    assert.ok(html.includes('id="menu"'), page);
    assert.doesNotMatch(html, /user-scalable=no|maximum-scale/, page);
  }
});

test('every page has the church photo banner', () => {
  for (const [page, html] of pages) assert.match(html, /class="hero hero-photo"[^>]*hero-gereja\.jpg/, page);
});

test('the community pages are built, linked and keep their content out of the build', () => {
  for (const url of ['/berita/duka/', '/berita/pernikahan/', '/berita/ulang-tahun/', '/berita/kelahiran/']) {
    const html = pages.get(fileFor(url));
    assert.ok(html, url);
    assert.ok(html.includes('data-url="https://app.gkycitra.com/api/public/v1/'), `${url} loads its list from gky-api in the browser`);
    assert.ok(html.includes('<noscript>'), url);
  }
  const news = NAV.find((n) => n.path === '/berita/');
  assert.equal(news.children.length, 4);
  for (const c of news.children) assert.ok(pages.get('/berita/index.html').includes(`href="${c.path}"`), c.path);
  assert.ok(pages.has(fileFor('/tentang/rohaniwan/')));
});

test('home page: highlights carousel with one labelled slide per item', () => {
  const home = pages.get('/index.html');
  assert.ok(home.includes('data-carousel'));
  assert.equal((home.match(/aria-roledescription="slide"/g) ?? []).length, 3);
  assert.ok(!home.includes('>Pengumuman<'), 'announcements are not listed twice');
  assert.equal((home.match(/data-open="/g) ?? []).length, 3, 'every picture opens its message');
  assert.ok(home.includes('<dialog'));
  assert.equal((home.match(/data-dot="/g) ?? []).length, 3, 'one dot per picture');
  assert.ok(!home.includes('data-pause'));
});

test('home page: banner with a Rekaman Khotbah button to the YouTube channel', () => {
  const home = pages.get('/index.html');
  assert.match(home, /class="hero hero-photo sermon-hero"[\s\S]*?<h2[^>]*>[^<]+<\/h2>[\s\S]*?<a class="btn gold" href="https:\/\/www\.youtube\.com\/[^"]+">Rekaman Khotbah<\/a>/);
});

test('Tentang Kami and Pembinaan: each section is its own page, listed in a submenu', () => {
  const about = NAV.find((n) => n.path === '/tentang/');
  assert.ok(about.children.length >= 6);
  const home = pages.get('/index.html');
  const pembinaan = NAV.find((n) => n.path === '/pembinaan/');
  assert.equal(pembinaan.children.length, 3);
  for (const c of [...about.children, ...pembinaan.children]) {
    assert.ok(pages.has(fileFor(c.path)), c.path);
    assert.ok(home.includes(`<a href="${c.path}"`), `${c.path} is in the submenu`);
  }
  assert.ok(!pages.get('/tentang/index.html').includes('id="visi"'), 'the overview no longer holds the long sections');
});

test('Komunitas: each komisi is its own page in the submenu, no Komisi overview page', async () => {
  const { KOMISI } = await import('../src/data/site.mjs');
  const community = NAV.find((n) => n.path === '/komunitas/');
  assert.deepEqual(community.children.map((c) => c.path), KOMISI.map((k) => `/komunitas/${k.id}/`));
  assert.equal(KOMISI.length, 6);
  assert.ok(!community.children.some((c) => c.path === '/komunitas/komisi/'));
  assert.ok(!pages.has('/komunitas/komisi/index.html'), 'the single Komisi page is gone');
  const index = pages.get('/komunitas/index.html');
  for (const k of KOMISI) {
    assert.ok(pages.has(`/komunitas/${k.id}/index.html`), k.id);
    assert.ok(index.includes(`href="/komunitas/${k.id}/"`), `${k.id} is on the Komunitas page`);
    const page = pages.get(`/komunitas/${k.id}/index.html`);
    assert.match(page, new RegExp(`<h1[^>]*>${k.nama}</h1>`));
    assert.ok(page.includes(`/api/public/v1/departments/${k.id}`), `${k.id} loads its text from gky-api`);
    assert.ok(!page.includes('[DESKRIPSI'), `${k.id} has no typed placeholder text`);
  }
});

test('Pembinaan follows Komunitas and moved its three pages out of /komunitas/', () => {
  const labels = NAV.map((n) => n.label);
  assert.ok(labels.indexOf('Pembinaan') === labels.indexOf('Komunitas') + 1, 'Pembinaan follows Komunitas');
  for (const gone of ['perwilayahan', 'pembinaan', 'perpustakaan']) assert.ok(!pages.has(`/komunitas/${gone}/index.html`), gone);
  const landing = pages.get('/pembinaan/index.html');
  for (const c of NAV.find((n) => n.path === '/pembinaan/').children) assert.ok(landing.includes(`href="${c.path}"`), c.path);
});
