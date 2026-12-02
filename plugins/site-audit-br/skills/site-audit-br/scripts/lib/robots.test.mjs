// node --test scripts/robots.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { robotsGroups, blocksHome } from "./robots.mjs";

const blocked = (txt, bot) => blocksHome(robotsGroups(txt), bot);

test("allow all", () => assert.equal(blocked("User-agent: *\nAllow: /", "GPTBot"), false));
test("disallow all", () => assert.equal(blocked("User-agent: *\nDisallow: /", "OAI-SearchBot"), true));
test("a named group applies only to that bot", () => {
  const txt = "User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nAllow: /";
  assert.equal(blocked(txt, "GPTBot"), true);
  assert.equal(blocked(txt, "OAI-SearchBot"), false);
});
test("a named group overrides *, case-insensitively", () => assert.equal(blocked("User-agent: *\nDisallow: /\n\nUser-agent: oai-searchbot\nAllow: /", "OAI-SearchBot"), false));
test("several user-agent lines share one group", () => assert.equal(blocked("User-agent: GPTBot\nUser-agent: ClaudeBot\nDisallow: /", "ClaudeBot"), true));
test("partial paths and empty disallow do not block the home page", () => assert.equal(blocked("User-agent: *\nDisallow: /admin\nDisallow:", "Bingbot"), false));
test("the longer rule wins: allow /$ beats disallow /", () => assert.equal(blocked("User-agent: *\nDisallow: /\nAllow: /$", "Googlebot"), false));
test("wildcards", () => assert.equal(blocked("User-agent: *\nDisallow: /*", "Googlebot"), true));
test("comments are ignored", () => assert.equal(blocked("# c\nUser-agent: * # all\nDisallow: / # none", "PerplexityBot"), true));
test("no robots rules at all", () => assert.equal(blocked("", "Googlebot"), false));
