import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDate, formatDateTime, safeUrl, bereavementView, weddingView } from '../src/lib/notices.mjs';

test('dates are shown in Indonesian, Jakarta time', () => {
  assert.equal(formatDate('2026-12-20'), '20 Desember 2026');
  assert.match(formatDateTime('2026-12-21T10:00:00+07:00'), /^Senin, 21 Desember 2026, pukul 10[.:]00$/);
  assert.equal(formatDateTime('not a date'), '');
});

test('only https addresses are used for pictures', () => {
  assert.equal(safeUrl('https://app.gkycitra.com/a.jpg'), 'https://app.gkycitra.com/a.jpg');
  for (const bad of ['javascript:alert(1)', 'http://x.example/a.jpg', 'data:text/html,x', '', null, undefined]) assert.equal(safeUrl(bad), null);
});

test('a bereavement notice shows name, age, dates and place, and tolerates missing fields', () => {
  const v = bereavementView({ name: 'Contoh', age: 80, passed_on: '2026-12-19', service_at: '2026-12-21T10:00:00+07:00', service_place: 'Rumah duka', notes: ' Doakan. ', photo_url: 'https://x.example/p.jpg' });
  assert.equal(v.title, 'Contoh (80 tahun)');
  assert.equal(v.lines.length, 3);
  assert.equal(v.notes, 'Doakan.');
  assert.equal(v.photo, 'https://x.example/p.jpg');
  const bare = bereavementView({ name: 'Contoh', age: null, passed_on: null, service_at: null, service_place: null, notes: null, photo_url: null });
  assert.deepEqual([bare.title, bare.lines, bare.notes, bare.photo], ['Contoh', [], '', null]);
});

test('a wedding shows both names, date and place', () => {
  const v = weddingView({ groom_name: 'A', bride_name: 'B', wedding_at: '2026-12-27T11:00:00+07:00', place: 'Gereja', notes: null });
  assert.equal(v.title, 'A dan B');
  assert.equal(v.lines.length, 2);
});
