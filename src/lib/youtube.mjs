// Sermons from the church's YouTube channel feed (public, no API key, latest 15 uploads only).
// A Sunday sermon is titled "YYYY-MM-DD_Title"; the translated copy ends in "_ter.Mandarin".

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
