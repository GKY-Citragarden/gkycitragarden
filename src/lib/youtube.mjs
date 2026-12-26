// Sermons from the church's YouTube channel feed (public, no API key, latest 15 uploads only).
// A Sunday sermon is titled "YYYY-MM-DD_Title"; the translated copy ends in "_ter.Mandarin".

// Runs fn up to `tries` times, waiting longer after each failure. The YouTube feed now and then answers 503.
export async function withRetry(fn, { tries = 4, delayMs = 2000, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  let error;
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      return await fn(attempt);
    } catch (e) {
      error = e;
      if (attempt < tries) await sleep(delayMs * attempt);
    }
  }
  throw error;
}

const decode = (s) => s.replace(/&(amp|lt|gt|quot|#39|apos);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'" })[e]);

export function parseSermons(xml, limit = 3) {
  const sermons = [];
  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
    const title = decode(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '').trim();
    const match = title.match(/^(\d{4}-\d{2}-\d{2})_(.+)$/);
    if (!id || !match || /_ter\.\s*mandarin$/i.test(title)) continue;
    sermons.push({ id, date: match[1], title: match[2].trim() });
  }
  return sermons.sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
}
