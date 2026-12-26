// Saves the current sermon list to data/sermons-snapshot.json, the last resort when YouTube does not answer during a build.
// Run it now and then: npm run snapshot:sermons (then commit the file).
import { writeFileSync } from 'node:fs';
import { SITE } from '../src/data/site.mjs';
import { parseSermons, withRetry } from '../src/lib/youtube.mjs';

const list = await withRetry(
  async () => {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${SITE.youtube.channelId}`, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`YouTube feed HTTP ${res.status}`);
    return parseSermons(await res.text());
  },
  { tries: 8, delayMs: 3000 },
);
if (list.length === 0) throw new Error('The feed has no dated sermons; not overwriting the snapshot');
writeFileSync(new URL('../data/sermons-snapshot.json', import.meta.url), JSON.stringify(list, null, 2) + '\n');
console.log(`Saved ${list.length} sermons.`);
