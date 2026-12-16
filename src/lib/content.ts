// Dynamic content, read once at build time. With GKY_LIVE=1 each item comes from gky-api and falls back to
// data/fixtures/ if that item fails; otherwise it is the fixture. Sermons come from the YouTube channel feed.
import { SITE } from '../data/site.mjs';
import { parseSermons } from './youtube.mjs';
import wartaFixture from '../../data/fixtures/warta.json';
import devotionalFixture from '../../data/fixtures/devotional.json';
import announcementsFixture from '../../data/fixtures/announcements.json';
import sermonsFixture from '../../data/fixtures/sermons.json';

const live = process.env.GKY_LIVE === '1';
const fixtures: Record<string, unknown> = { warta: wartaFixture, devotional: devotionalFixture, announcements: announcementsFixture, sermons: sermonsFixture };

// The build date in Jakarta, as yyyy-mm-dd.
const todayJakarta = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });

async function api(path: string, body?: unknown) {
  const res = await fetch(SITE.apiBase + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'gkycitra-site-build' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  const env = await res.json();
  if (env.status !== 'OK') throw new Error(env.message || 'API error');
  return env.data;
}

async function item<T>(key: string, fetcher: (() => Promise<T>) | null): Promise<T> {
  if (live && fetcher) {
    try {
      const v = await fetcher();
      console.log(`  content ${key}: live`);
      return v;
    } catch (e) {
      // The samples are not real content, so a published build stops instead. An empty sermon list is harmless.
      if (process.env.GKY_STRICT === '1' && key !== 'sermons') throw e;
      console.warn(`  content ${key}: live fetch failed (${(e as Error).message}); using fixture`);
    }
  } else {
    console.log(`  content ${key}: fixture`);
  }
  return fixtures[key] as T;
}

export type Warta = { date: string; pdf_url: string | null };
export type Devotional = { title: string; passage: string; reading_date: string } | null;
export type Announcement = { image: string | null; description: string };
export type Sermon = { id: string; title: string; date: string };

async function youtubeSermons(): Promise<Sermon[]> {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${SITE.youtube.channelId}`, {
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`YouTube feed HTTP ${res.status}`);
  return parseSermons(await res.text());
}

export const content = (async () => ({
  warta: await item<Warta>('warta', () => api('/api/mobile/v1/warta/pdf')),
  devotional: await item<Devotional>('devotional', async () => (await api('/api/mobile/v2/devotionals', { reading_date: todayJakarta() }))?.[0] ?? null),
  announcements: await item<Announcement[]>('announcements', () => api('/api/mobile/v1/announcements')),
  sermons: await item<Sermon[]>('sermons', youtubeSermons),
}))();
