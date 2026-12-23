import assert from "node:assert/strict";
const origin = process.argv[2] || "http://localhost:4000";
const pages = ["/services/web", "/services/app", "/services/video", "/insights", "/terms"];
const home = await (await fetch(origin)).text();
const all = [...home.matchAll(/href="(\/(?:work|insights)\/[^"]+)"/g)].map(m => m[1]);
assert(all.length > 0, "No links to articles or case studies");
for (const path of new Set([...pages, ...all])) {
  assert(home.includes('href="' + path + '"') || path === "/terms", path);
  const res = await fetch(new URL(path, origin));
  assert.equal(res.status, 200, path);
  const html = await res.text();
  const detail = html.match(/<noscript><div>([\s\S]*?)<\/div><\/noscript>/)?.[1] || "";
  assert(detail.includes("<h1>"), path);
  if (path.startsWith("/services/") || path.startsWith("/insights/") || path.startsWith("/work/")) {
    assert((detail.match(/<p>/g) || []).length > 1, path);
  }
  console.log("OK", path);
}
