import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSermons } from '../src/lib/youtube.mjs';

const entry = (id, title) => `<entry><yt:videoId>${id}</yt:videoId><title>${title}</title></entry>`;

test('sermons: dated titles only, no Mandarin copies, newest first', () => {
  const xml = [
    entry('aaaaaaaaaaa', '2026-11-29_Wonderful Counselor'),
    entry('bbbbbbbbbbb', '2026-12-06_Almighty God_ter.Mandarin'),
    entry('ccccccccccc', 'Full But Empty'),
    entry('ddddddddddd', '2026-12-13_Grace &amp; Peace'),
  ].join('');
  assert.deepEqual(parseSermons(xml), [
    { id: 'ddddddddddd', date: '2026-12-13', title: 'Grace & Peace' },
    { id: 'aaaaaaaaaaa', date: '2026-11-29', title: 'Wonderful Counselor' },
  ]);
  assert.equal(parseSermons(xml, 1).length, 1);
});
