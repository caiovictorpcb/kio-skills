// node --test scripts/lib/security.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { headerFindings, exposedFiles } from "./security.mjs";
import { collector } from "./util.mjs";

const run = (hdrs, https = true) => {
  const c = collector("site", "https://x.com");
  headerFindings(new Headers(hdrs), https, c);
  return Object.fromEntries(c.list.map(f => [f.id, f.level]));
};

test("hardened response passes", () => {
  const r = run({
    "strict-transport-security": "max-age=63072000; includeSubDomains",
    "x-content-type-options": "nosniff",
    "content-security-policy": "frame-ancestors 'self'",
    "referrer-policy": "strict-origin-when-cross-origin",
    server: "Vercel",
  });
  assert.deepEqual(r, { "sec.hsts": "ok", "sec.nosniff": "ok", "sec.frames": "ok", "sec.csp": "ok", "sec.referrer": "ok", "sec.version": "ok" });
});

test("bare response warns", () => {
  const r = run({});
  assert.equal(r["sec.hsts"], "warn");
  assert.equal(r["sec.nosniff"], "warn");
  assert.equal(r["sec.frames"], "warn");
  assert.equal(r["sec.csp"], "warn");
  assert.equal(r["sec.referrer"], "info");
});

test("short HSTS warns, no HSTS check over http", () => {
  assert.equal(run({ "strict-transport-security": "max-age=3600" })["sec.hsts"], "warn");
  assert.equal(run({}, false)["sec.hsts"], undefined);
});

test("X-Frame-Options alone restricts framing", () => assert.equal(run({ "x-frame-options": "DENY" })["sec.frames"], "ok"));
test("server with version and x-powered-by warn", () => {
  assert.equal(run({ server: "nginx/1.18.0" })["sec.version"], "warn");
  assert.equal(run({ "x-powered-by": "Next.js" })["sec.version"], "warn");
});

const fakeNet = bodies => ({ get: async u => ({ status: bodies[new URL(u).pathname] ? 200 : 404, body: bodies[new URL(u).pathname] || "" }) });
const exposed = async bodies => { const c = collector("site", "https://x.com"); await exposedFiles("https://x.com", fakeNet(bodies), c); return c.list[0]; };

test("real .env is flagged", async () => assert.equal((await exposed({ "/.env": "DATABASE_URL=postgres://x\n" })).level, "bad"));
test("SPA fallback HTML is not a leak", async () => assert.equal((await exposed({ "/.env": "<!doctype html><html>app</html>", "/.git/config": "<html></html>" })).level, "ok"));
test("exposed .git/config is flagged", async () => assert.equal((await exposed({ "/.git/config": "[core]\n\trepositoryformatversion = 0" })).level, "bad"));

test("frame-ancestors that allows anyone warns, even with X-Frame-Options", () => {
  for (const v of ["*", "https:", "'self' *"]) assert.equal(run({ "content-security-policy": `frame-ancestors ${v}`, "x-frame-options": "DENY" })["sec.frames"], "warn", v);
  assert.equal(run({ "content-security-policy": "default-src 'self'; frame-ancestors https://a.com" })["sec.frames"], "ok");
  assert.equal(run({ "x-frame-options": "ALLOWALL; not deny" })["sec.frames"], "warn");
});
test("export and lowercase keys in .env are flagged", async () => {
  assert.equal((await exposed({ "/.env": "export API_KEY=x" })).level, "bad");
  assert.equal((await exposed({ "/.env": "# " + "x".repeat(5000) + "\ndb_password=x" })).level, "bad");
});
test("a failed request is reported as unchecked, never as ok", async () => {
  const c = collector("site", "https://x.com");
  await exposedFiles("https://x.com", { get: async () => { throw new Error("timeout"); } }, c);
  assert.deepEqual(c.list.map(f => [f.id, f.level]), [["sec.exposed.unchecked", "warn"]]);
});
test("a hostile body full of blank lines is checked fast", async () => {
  const t = Date.now();
  await exposed({ "/.env": "\n".repeat(2_000_000) });
  assert.ok(Date.now() - t < 1000);
});
