// The invented things of story.txt as the lists that go into items/AREA.json
import fs from 'node:fs';
export function areas() {
  const out = {}; let now = null; for (const line of fs.readFileSync(new URL('story.txt', import.meta.url), 'utf8').split('\n')) {
    const h = /^== (.+)$/.exec(line); if (h) { now = out[h[1].trim()] = {}; continue; } if (!now || !line.includes('|')) continue;
    const [name, size, count, group, use, more = ''] = line.split('|').map(s => s.trim()), t = { size: size.split('x').map(Number), from: 'told', count: +count, group }, words = more.replace(/with (.+)$/, (_, w) => { t.with = w; return ''; }).split(/\s+/).filter(Boolean);
    if (use) t.use = use; if (words.includes('round')) t.round = true; for (const w of words) if (['loose', 'soft'].includes(w)) t.how = w; const c = words.filter(w => ['sharp', 'battery', 'magnet', 'child', 'heavy'].includes(w)); if (c.length) t.careful = c; now[name] = t;
  } return out;
}
