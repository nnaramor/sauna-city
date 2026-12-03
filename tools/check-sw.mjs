// After a build: every precached file without a content hash in its name must carry a revision,
// or installed copies of the game never pick up the new version of it.
import { readFileSync } from 'fs';
const sw = readFileSync(new URL('../dist/sw.js', import.meta.url), 'utf8');
const entries = [...sw.matchAll(/\{url:"([^"]+)",revision:(null|"[^"]*")\}/g)];
if (!entries.length) throw new Error('check-sw: no precache entries found in dist/sw.js');
const bad = entries.filter(([, url, rev]) => rev === 'null' && !/-[A-Za-z0-9_-]{8}\.(js|css)$/.test(url)).map(([, url]) => url);
if (bad.length) {
  console.error(`check-sw: ${bad.length} unhashed files would be cached forever:\n  ` + bad.slice(0, 10).join('\n  '));
  process.exit(1);
}
console.log(`check-sw: ${entries.length} precache entries OK`);
