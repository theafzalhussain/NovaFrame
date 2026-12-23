import { readFileSync } from "node:fs";
const origin = new URL(process.argv[2] || "http://localhost:4000").origin;
const urls = JSON.parse(readFileSync(new URL("./gsc-pages.json",import.meta.url),"utf8"));
const get = async path => fetch(origin + path, {redirect:"manual",signal:AbortSignal.timeout(15000)});
const xml = await (await get("/sitemap.xml")).text();
const listed = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x => x[1]));
let failed = 0;
for(const path of urls) {
  const issues = [];
  if(!listed.has(origin + path)) issues.push("absent from sitemap");
  try {
    const res = await get(path);
    if(res.status !== 200) issues.push("HTTP " + res.status);
    const html = await res.text();
    if(!html.includes('<link rel="canonical" href="' + origin + path + '"')) issues.push("check canonical");
    if(/noindex/i.test(res.headers.get("x-robots-tag") || "") || /<meta name="robots" content="[^"]*noindex/i.test(html)) issues.push("noindex");
    if(!/<title>[^<]+<\/title>/.test(html)) issues.push("missing title");
  } catch(e) { issues.push(e.message); }
  if(issues.length) failed++;
  console.log(path,issues.join(", ") || "OK");
}
console.log(urls.length,"exported URLs,",failed,"need review. This does not check Google's index.");
if(failed) process.exitCode=1;
