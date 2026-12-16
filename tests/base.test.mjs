import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addBase } from '../scripts/apply-base.mjs';

test('sub-folder hosting: root-relative addresses get the prefix once, others are left alone', () => {
  const html = '<a href="/ibadah/"><img src="/logo.png" srcset="/logo.png 1x, /logo@2x.png 2x"></a>'
    + '<div style="--i: url(/hero.jpg)"></div><a href="https://a.example/x">a</a><a href="#top">t</a><a href="/repo/_astro/a.css">c</a>';
  const out = addBase(html, '/repo/');
  for (const want of ['href="/repo/ibadah/"', 'src="/repo/logo.png"', '/repo/logo@2x.png 2x', 'url(/repo/hero.jpg)', 'href="https://a.example/x"', 'href="#top"', 'href="/repo/_astro/a.css"']) {
    assert.ok(out.includes(want), want);
  }
  assert.equal(addBase(html, '/'), html);
});
