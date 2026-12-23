// Run against a local production build served by the Node API.
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";

const origin = new URL(process.argv[2] || "http://localhost:4000").origin;
const get = (path, headers) => fetch(new URL(path, origin), { headers, signal: AbortSignal.timeout(15000) });

const response = await get("/api/content");
assert.equal(response.status, 200);
const etag = response.headers.get("etag");
assert.ok(etag, "Missing public content validator");
const { data } = await response.json();
const unchanged = await get("/api/content", { "If-None-Match": etag });
assert.equal(unchanged.status, 304);
assert.equal((await unchanged.arrayBuffer()).byteLength, 0);
console.log("Unchanged content returned an empty 304 response");

const assets = new Set();
for (const [path, entry] of [["/", null], ["/services", "Services"], ["/work", "Portfolio"], ["/pricing", "Pricing"]]) {
  const page = await get(path);
  assert.equal(page.status, 200, path);
  const html = await page.text();
  assert.ok(html.includes(`name="wx-content-etag" content="${etag.replaceAll('"', "&quot;")}"`), path);
  const preloads = [...html.matchAll(/<link rel="modulepreload"[^>]*href="([^"]+)"/g)].map(m => m[1]);
  if (entry) assert.ok(preloads.some(url => url.startsWith(`/assets/${entry}-`)), path);
  else {
    const record = html.match(/<script type="application\/json" id="wx-record">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(record, "Missing home hero");
    assert.deepEqual(JSON.parse(record).hero, data.settings.hero);
  }
  for (const url of preloads) {
    assert.match(url, /^\/assets\//);
    assert.doesNotMatch(url, /\/(three|heroScene|AdminPortal|PartnerPortal|localApi|HomeSections)-/);
    assets.add(url);
  }
  const main = html.match(/<script type="module"[^>]*src="(\/assets\/[^"]+)"/)?.[1];
  assert.ok(main);
  assets.add(main);
}

for (const url of assets) {
  const asset = await get(url);
  assert.equal(asset.status, 200, url);
  assert.match(asset.headers.get("cache-control") || "", /immutable/, url);
  const bytes = Buffer.from(await asset.arrayBuffer());
  if (url.startsWith("/assets/index-")) console.log(`Entry script ${bytes.length} bytes, ${gzipSync(bytes).length} bytes gzipped`);
}
console.log(`Checked HTML validators, route preloads and caching for ${assets.size} assets`);
