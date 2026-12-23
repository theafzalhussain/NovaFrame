import assert from 'node:assert/strict';
const site=new URL(process.argv[2] || 'http://localhost:4000').origin;
const {data}=await (await fetch(site+'/api/content')).json();
const {advanced,collections,settings}=data;
const amounts=['₹7,000','₹15,000','₹25,000'];
assert.deepEqual(collections.packages.map(p=>p.price),amounts);
assert(!settings.founding.enabled && !settings.announcement.text.includes('20%'));
assert(advanced.bookingTopics.includes("Digital Marketing"));
assert(advanced.estimator.types.some(t=>t.service==="Digital Marketing"));
for (const id of ["website","store","webapp","backend","mobile","design","video","seo"]) {
  const t=advanced.estimator.types.find(t=>t.id===id);
  assert.equal(t.base,7000);
  assert.deepEqual(advanced.estimator.sizeMultipliers.map(m=>Math.round(t.base*m)),[7000,15000,25000]);
}
assert.equal(advanced.estimator.types.find(t=>t.id==="marketing").base,5000);
assert.equal(advanced.estimator.types.find(t=>t.id==="invitation").base,999);
for (const price of [7000,9999,10000,14999,15000,19999,20000,25000])
  assert.equal(advanced.budgetRanges.filter(b=>price>=b.min && (b.max==null || price<b.max)).length,1);
async function graph(path){
 const r=await fetch(site+path);assert.equal(r.status,200);
 const html=await r.text();
 return JSON.parse(html.match(/<script[^>]*id="wx-jsonld"[^>]*>([\s\S]*?)<\/script>/)[1])['@graph'];
}
const catalog=(await graph('/pricing')).find(n=>n['@type']==='OfferCatalog');
assert.deepEqual(catalog.itemListElement.map(o=>o.price),[7000,15000,25000]);
assert(collections.services.some(s=>s.id==='digital-marketing'));
assert(collections.services.some(s=>s.id==="digital-invitations"));
for(const s of collections.services){
 const item=(await graph('/services/'+s.id)).find(n=>n['@type']==='Service');
 assert.equal(item.offers.price,Number(s.startingAt.replace(/\D/g,'')));
 assert(item.offers.price>=(s.id==="digital-invitations"?999:s.id==="digital-marketing"?5000:7000) && item.offers.price<=25000);
 if (["web","app","backend","design","seo","video"].includes(s.id)) assert.equal(item.offers.price,7000);
 console.log('OK',s.id,s.startingAt);
}
console.log('OK project budgets, plans, service offers, booking and estimator configuration');
for(const [id,prices] of Object.entries({'digital-invitations':[999,1999,3000],'digital-marketing':[5000,7500,10000]})){
 const path='/services/'+id;
 const s=(await graph(path)).find(v=>v['@type']==='Service');
 assert.deepEqual(s.hasOfferCatalog.itemListElement.map(p=>p.price),prices);
 const html=await (await fetch(site+path)).text();
 assert(html.includes('rel="canonical" href="'+site+path+'"'));
 if(id==='digital-invitations'){
   assert(html.includes('Digital Invitation Card Design &amp; Wedding E-Invites in Delhi | WebXStudio'));
   assert(html.includes('Premium Digital Invitation Card &amp; Video Design'));
 }
 console.log('Verified offer list and canonical',id);
}
