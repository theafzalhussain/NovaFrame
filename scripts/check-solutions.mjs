import assert from 'node:assert/strict';
const origin = new URL(process.argv[2] || 'http://localhost:4000').origin;
const html = await (await fetch(origin + '/services')).text();
for (const slug of ['small-business','website-redesign','custom-web-apps','ecommerce','website-developer-delhi-ncr','restaurant-website-development','salon-website-development','real-estate-website-development']) {
  const path = '/solutions/' + slug;
  assert(html.includes('href="'+path+'"'), path);
  const r = await fetch(origin + path);
  assert.equal(r.status,200);
  const page = await r.text();
  assert(page.includes('solution='+slug),path);
  const graph = JSON.parse(page.match(/<script[^>]*id="wx-jsonld"[^>]*>([\s\S]*?)<\/script>/)[1])['@graph'];
  assert(graph.some(n => n['@type']==='Service' && n.url===origin+path),path);
  assert(graph.some(n => n['@type']==='BreadcrumbList'),path);
  console.log('OK',path);
}
for (const [from,to] of [['/index.html','/'],['/about','/studio'],['/capabilities/web','/services/web'],['/portfolio/eshopper','/work/eshopper']]) {
  const r = await fetch(origin + from + '?ref=test',{redirect:'manual'});
  assert.equal(r.status,301,from);
  assert.equal(new URL(r.headers.get('location'),origin).href,origin+to+'?ref=test');
  console.log('OK',from);
}
assert.equal((await fetch(origin+'/solutions/unknown-test-guide')).status,404);
