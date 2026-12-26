import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSermons, withRetry } from '../src/lib/youtube.mjs';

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

test('withRetry: succeeds after failures, and gives up after the last try', async () => {
  const sleeps = [];
  const sleep = async (ms) => sleeps.push(ms);
  let calls = 0;
  const v = await withRetry(async () => { if (++calls < 3) throw new Error('503'); return 'ok'; }, { sleep, delayMs: 10 });
  assert.equal(v, 'ok');
  assert.equal(calls, 3);
  assert.deepEqual(sleeps, [10, 20]);
  let n = 0;
  await assert.rejects(withRetry(async () => { n++; throw new Error('still 503'); }, { tries: 3, sleep }), /still 503/);
  assert.equal(n, 3);
});
