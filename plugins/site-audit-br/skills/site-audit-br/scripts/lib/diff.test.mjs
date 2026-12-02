import { test } from "node:test";
import assert from "node:assert/strict";
import { diffReports, renderDiff } from "./diff.mjs";

const F = (id, level, url = "https://a.com.br/") => ({ id, level, url, scope: "page", section: "S", message: `${id} ${level}` });
const R = (findings, scores = {}) => ({ target: "https://a.com.br/", date: "2026-12-01T00:00:00Z", findings, scores });

test("fixed, new and still-open problems, matched on id + url", () => {
  const before = R([F("title", "warn"), F("canonical", "bad"), F("h1", "ok"), F("lang", "bad", "https://a.com.br/sobre")]);
  const after = R([F("title", "ok"), F("canonical", "bad"), F("h1", "warn"), F("lang", "ok")]);
  const d = diffReports(before, after);
  assert.deepEqual(d.fixed.map(f => f.id).sort(), ["lang", "title"]);
  assert.deepEqual(d.new.map(f => f.id), ["h1"]);
  assert.deepEqual(d.open.map(f => f.id), ["canonical"]);
});

test("a problem that disappears with its page counts as fixed; info is never a problem", () => {
  const d = diffReports(R([F("img.alt", "bad", "https://a.com.br/velha"), F("llms", "info")]), R([F("llms", "info")]));
  assert.deepEqual(d.fixed.map(f => f.id), ["img.alt"]);
  assert.equal(d.new.length + d.open.length, 0);
});

test("score deltas for PageSpeed and CrUX, missing scores skipped", () => {
  const psi = (perf, cls) => ({ mobile: { categories: { performance: perf, accessibility: 100 }, titles: { performance: "Performance", accessibility: "Accessibility" }, lcp: "0.8 s", cls } });
  const d = diffReports(R([], { psi: psi(97, "0.101") }), R([], { psi: psi(100, "0.002"), crux: { origin: { lcp: 1800, inp: 90, cls: 0.02 } } }));
  const perf = d.scores.find(s => s.metric === "mobile performance");
  assert.deepEqual([perf.before, perf.after], [97, 100]);
  assert.deepEqual(d.scores.find(s => s.metric === "mobile CLS").after, "0.002");
  assert.equal(d.scores.find(s => s.metric === "mobile accessibility"), undefined, "unchanged scores are left out");
  assert.equal(d.scores.find(s => s.metric.startsWith("CrUX")), undefined, "a score present on one side only is left out");
});

test("identical reports: nothing fixed, nothing new", () => {
  const r = R([F("title", "warn"), F("h1", "ok")]);
  const d = diffReports(r, r);
  assert.equal(d.fixed.length + d.new.length, 0);
  assert.match(renderDiff(d), /0 fixed · 0 new · 1 still open/);
});
