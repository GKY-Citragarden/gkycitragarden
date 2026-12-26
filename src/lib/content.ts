// Dynamic content, read once at build time. With GKY_LIVE=1 each item comes from gky-api and falls back to
// data/fixtures/ if that item fails; otherwise it is the fixture. Sermons come from the YouTube channel feed.
import { SITE } from '../data/site.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseSermons, withRetry } from './youtube.mjs';
import wartaFixture from '../../data/fixtures/warta.json';
import devotionalFixture from '../../data/fixtures/devotional.json';
import announcementsFixture from '../../data/fixtures/announcements.json';
import sermonsFixture from '../../data/fixtures/sermons.json';
import ministersFixture from '../../data/fixtures/ministers.json';
import areasFixture from '../../data/fixtures/areas.json';
import sermonsSnapshot from '../../data/sermons-snapshot.json';

const live = process.env.GKY_LIVE === '1';
const fixtures: Record<string, unknown> = { warta: wartaFixture, devotional: devotionalFixture, announcements: announcementsFixture, sermons: sermonsFixture, ministers: ministersFixture, areas: areasFixture };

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

// Lists whose endpoints may not be deployed yet. If one fails on a live build the page shows no list, never the samples,
// and the build goes on.
async function optionalList<T>(key: string, path: string): Promise<T[]> {
  if (!live) return fixtures[key] as T[];
  try {
    const rows = await api(`${path}?limit=100`);
    console.log(`  content ${key}: live`);
    return rows as T[];
  } catch (e) {
    console.warn(`  content ${key}: live fetch failed (${(e as Error).message}); showing no list`);
    return [];
  }
}

async function item<T>(key: string, fetcher: (() => Promise<T>) | null): Promise<T> {
  if (live && fetcher) {
    try {
      const v = await fetcher();
      console.log(`  content ${key}: live`);
      return v;
    } catch (e) {
      // The samples are not real content, so a published build stops and the last published site stays up.
      if (process.env.GKY_STRICT === '1') throw e;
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
export type Minister = { id: number; name: string; role: string; bio: string; photo_url: string | null };
export type Area = { id: number; name: string; gembala: string };
export type Sermon = { id: string; title: string; date: string };

// The feed often answers 503 for a while. It is tried up to six times, alternating between the channel feed and the
// uploads-playlist feed. When GKY_CACHE_DIR is set (CI keeps that folder between runs) the last good list is saved
// there, and used if every attempt fails; after that comes data/sermons-snapshot.json.
const feeds = [`channel_id=${SITE.youtube.channelId}`, `playlist_id=UU${SITE.youtube.channelId.slice(2)}`];

async function youtubeSermons(): Promise<Sermon[]> {
  const cache = process.env.GKY_CACHE_DIR ? `${process.env.GKY_CACHE_DIR}/sermons.json` : null;
  try {
    const list = await withRetry(
      async (attempt) => {
        if (attempt > 1) console.warn(`  content sermons: trying the YouTube feed again (${attempt})`);
        const res = await fetch(`https://www.youtube.com/feeds/videos.xml?${feeds[(attempt - 1) % feeds.length]}`, {
          signal: AbortSignal.timeout(20_000),
        });
        if (!res.ok) throw new Error(`YouTube feed HTTP ${res.status}`);
        return parseSermons(await res.text());
      },
      { tries: 6, delayMs: 3000 },
    );
    if (cache) {
      mkdirSync(process.env.GKY_CACHE_DIR!, { recursive: true });
      writeFileSync(cache, JSON.stringify(list));
    }
    return list;
  } catch (e) {
    if (cache) {
      try {
        const saved = JSON.parse(readFileSync(cache, 'utf8')) as Sermon[];
        console.warn(`  content sermons: YouTube did not answer (${(e as Error).message}); using the list saved from the last good build`);
        return saved;
      } catch {
        /* nothing saved yet */
      }
    }
    // Last resort: the list stored in the repository (npm run snapshot:sermons). Older, but real.
    if (sermonsSnapshot.length > 0) {
      console.warn(`  content sermons: YouTube did not answer (${(e as Error).message}); using the list stored in the repository`);
      return sermonsSnapshot as Sermon[];
    }
    throw e;
  }
}

export const content = (async () => ({
  warta: await item<Warta>('warta', () => api('/api/mobile/v1/warta/pdf')),
  devotional: await item<Devotional>('devotional', async () => (await api('/api/mobile/v2/devotionals', { reading_date: todayJakarta() }))?.[0] ?? null),
  announcements: await item<Announcement[]>('announcements', () => api('/api/mobile/v1/announcements')),
  sermons: await item<Sermon[]>('sermons', youtubeSermons),
  ministers: await optionalList<Minister>('ministers', '/api/public/v1/ministers'),
  areas: await optionalList<Area>('areas', '/api/public/v1/areas'),
}))();
