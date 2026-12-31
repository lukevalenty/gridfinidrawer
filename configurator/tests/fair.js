// Time limits that hold on a busy computer too: the processor time of a piece of work, not the clock, and beside it a small fixed task just before and after. When that takes longer than on a calm computer, so may the work.
// On a calm computer nothing is allowed that was not before: the allowance is never below 1.
const REF = 3;      // ms this task takes on the computer the limits were made on, when it is calm
let sink = 0;
function task() {      // numbers, small arrays and a map, like the planner
  const m = new Map(); let x = 1;
  for (let i = 0; i < 60000; i++) { x = x * 48271 % 2147483647; const k = x % 997, a = m.get(k) || [0, 0]; m.set(k, [a[0] + 1, a[1] + Math.sqrt(x)]); }
  for (const [k, a] of m) sink += k * a[1] / a[0]; return sink;
}
const cpu = f => { const t = process.cpuUsage(), v = f(), u = process.cpuUsage(t); return [(u.user + u.system) / 1000, v]; };
for (let i = 0; i < 20; i++) task();
// SLACK=2: limits twice as long, for computers that are so different that the small task does not say enough (GitHub's have many programs on one processor)
const SLACK = Math.max(1, +process.env.SLACK || 1);
// limit: over it on a computer that is busy now, the work is done again, twice at most, and the best counts; on a calm one the first time counts
// { value, ms: processor time, fair: what it would have been on a calm computer, times: how much slower this one is now }
function once(f) { const [a] = cpu(task), [ms, value] = cpu(f), [b] = cpu(task), times = Math.max(1, (a + b) / 2 / REF); return { value, ms, times, fair: ms / times / SLACK }; }
function measure(f, limit = Infinity) { let m = once(f); for (let i = 0; i < 2 && m.fair > limit && m.times > 1.2; i++) { const n = once(f); if (n.fair < m.fair) m = n; } return m; }
module.exports = { measure, task, cpu };
