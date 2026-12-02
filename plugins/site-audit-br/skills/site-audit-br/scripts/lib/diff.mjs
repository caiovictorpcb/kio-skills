// Before/after: compares two JSON reports on finding id + url, plus score changes.
import { clean } from "./util.mjs";
const PROBLEM = new Set(["warn", "bad"]);
const key = f => `${f.id}|${f.url}`;

function scoreList(scores = {}) {
  const out = {};
  for (const [strategy, s] of Object.entries(scores.psi || {})) {
    for (const [id, v] of Object.entries(s.categories || {})) out[`${strategy} ${id}`] = v;
    for (const m of ["lcp", "cls", "tbt", "fcp"]) if (s[m] != null) out[`${strategy} ${m.toUpperCase()}`] = s[m];
  }
  for (const [label, c] of Object.entries(scores.crux || {})) for (const m of ["lcp", "inp", "cls"]) if (c[m] != null) out[`CrUX ${label} ${m.toUpperCase()}`] = c[m];
  if (scores.geo != null) out["GEO score"] = scores.geo;
  return out;
}

export function diffReports(before, after) {
  const was = new Map(before.findings.filter(f => PROBLEM.has(f.level)).map(f => [key(f), f]));
  const now = new Map(after.findings.filter(f => PROBLEM.has(f.level)).map(f => [key(f), f]));
  const a = scoreList(before.scores), b = scoreList(after.scores);
  return {
    before: { target: before.target, date: before.date }, after: { target: after.target, date: after.date },
    fixed: [...was.values()].filter(f => !now.has(key(f))),
    new: [...now.values()].filter(f => !was.has(key(f))),
    open: [...now.values()].filter(f => was.has(key(f))),
    scores: Object.keys(b).filter(m => m in a && a[m] !== b[m]).map(m => ({ metric: m, before: a[m], after: b[m] })),
  };
}

export function renderDiff(d) {
  const out = [`# Before/after: ${clean(d.after.target)}`, `${d.before.date.slice(0, 10)} → ${d.after.date.slice(0, 10)} · ${d.fixed.length} fixed · ${d.new.length} new · ${d.open.length} still open`];
  const list = (title, fs) => { if (!fs.length) return; out.push(`\n## ${title}`); fs.forEach(f => out.push(`  - ${clean(f.message, 500)}${f.url ? `  (${clean(f.url)})` : ""}`)); };
  if (d.scores.length) { out.push("\n## Scores"); d.scores.forEach(s => out.push(`  - ${s.metric}: ${s.before} → ${s.after}`)); }
  list("Fixed ✅", d.fixed);
  list("New ⚠️", d.new);
  list("Still open", d.open);
  return out.join("\n");
}
