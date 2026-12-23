import type { Client } from "@libsql/client";
import { defaultContent as defaults } from "../src/data/defaults.js";
import type { AdvancedSettings, SiteSettings } from "../src/data/types.js";

// Apply once per database. Future edits, unpublishing and deletions stay under CMS control.
export async function upgradeServiceCatalog(db: Client) {
  const marker = "wx_service_catalog_v3";
  const check = { sql: "SELECT 1 FROM settings WHERE key=?", args: [marker] };
  if ((await db.execute(check)).rows.length) return;
  const tx = await db.transaction("write");
  try {
    if ((await tx.execute(check)).rows.length) { await tx.rollback(); return; }
    const {rows} = await tx.execute("SELECT collection,id,data FROM content WHERE collection IN ('services','packages','faqs')");
    const save = async (group:string, id:string, patch:object) => {
      const original = rows.find(r=>r.collection===group && r.id===id);
      if (!original) return;
      const next = JSON.stringify({...JSON.parse(String(original.data)), ...patch});
      if (next !== original.data) await tx.execute({sql:"UPDATE content SET data=?,updated_at=datetime('now') WHERE collection=? AND id=?",args:[next,group,id]});
    };
    const findService = (id:string)=>rows.find(r=>r.collection==="services" && r.id===id);
    for (const svc of defaults.collections.services) {
      const row = findService(svc.id);
      if (svc.id === "digital-marketing" || svc.id === "digital-invitations") {
        if (row) continue;
        const old = svc.id==="digital-invitations" && findService("digital-invitation-design");
        if (old) {
          const data = {...svc,...JSON.parse(String(old.data)),id:svc.id};
          await tx.execute({sql:"UPDATE content SET id=?,data=?,updated_at=datetime('now') WHERE collection='services' AND id=?",args:[svc.id,JSON.stringify(data),old.id]});
        } else {
          await tx.execute({sql:"INSERT INTO content(collection,id,data,sort_order,published) VALUES('services',?,?,(SELECT COALESCE(MAX(sort_order),0)+10 FROM content WHERE collection='services'),1)",args:[svc.id,JSON.stringify(svc)]});
        }
      } else if (row) {
        const doc=JSON.parse(String(row.data));
        const legacy=["Backend, APIs & Admin","SEO & Growth","Video & Motion"].includes(doc.title);
        if (legacy || ["₹2,999","₹3,999","₹6,999","₹1,999","₹999/mo","₹1,499","₹10,000","₹15,000"].includes(doc.startingAt))
          await save("services",svc.id,{startingAt:svc.startingAt,...(legacy?{title:svc.title}:{})});
      }
    }
    const settings = (await tx.execute("SELECT key,value FROM settings WHERE key IN ('site','advanced')")).rows;
    const read = (key:string)=>JSON.parse(String(settings.find(r=>r.key===key)?.value));
    const site:SiteSettings=read("site");
    const advanced:AdvancedSettings=read("advanced");
    const oldBanner=site.announcement?.text?.startsWith("Founding client program — 20% off");
    if(oldBanner || site.announcement?.text==="₹7,000 websites · 1-year domain"){
      site.announcement={...defaults.settings.announcement,enabled:site.announcement.enabled};
      if(oldBanner && site.founding) site.founding.enabled=false;
      if(site.hero?.subtitle?.startsWith("Websites, web apps, online stores and PWAs —")) site.hero.subtitle=defaults.settings.hero.subtitle;
      await tx.execute({sql:"UPDATE settings SET value=?,updated_at=datetime('now') WHERE key='site'",args:[JSON.stringify(site)]});
    }
    const est=advanced.estimator ?? defaults.advanced.estimator;
    const types=defaults.advanced.estimator.types;
    const legacyRates=est.types.some(t=>t.id==="website" && t.base<7000);
    const aliases:Record<string,string>={"SEO & growth":"SEO Services","Backend, APIs & admin panel":"Backend Development","Video & motion":"Video Production"};
    advanced.bookingTopics=[...new Set([...(advanced.bookingTopics??[]).map(t=>aliases[t]??t),...defaults.advanced.bookingTopics])];
    advanced.estimator={...est,types:[...est.types.map(t=>{
      const d=types.find(v=>v.id===t.id);
      return d ? {...t,service:d.service,base:d.base,sizes:d.sizes} : t;
    }), ...types.filter(t=>!est.types.some(v=>v.id===t.id))],sizeMultipliers:defaults.advanced.estimator.sizeMultipliers};
    advanced.budgetRanges=defaults.advanced.budgetRanges;
    await tx.execute({sql:"UPDATE settings SET value=?,updated_at=datetime('now') WHERE key='advanced'",args:[JSON.stringify(advanced)]});
    for(const plan of defaults.collections.packages){
      const row=rows.find(r=>r.collection==="packages" && r.id===plan.id);
      if (!row) continue;
      const doc=JSON.parse(String(row.data));
      if(["₹2,999","₹6,999","₹9,999"].includes(doc.price) || doc.suffix==="website package" || (plan.id==="scale" && doc.idealFor==="Growing businesses with an online store")) await save("packages",plan.id,plan);
    }
    if (legacyRates || oldBanner) for(const faq of defaults.collections.faqs)
      if(["pricing","start","support","seo"].includes(faq.id)) await save("faqs",faq.id,{a:faq.a});
    await tx.execute({sql:"INSERT INTO settings(key,value) VALUES(?,?)",args:[marker,"true"]});
    await tx.commit();
    console.log("[CMS] Service catalog upgrade complete");
  } finally { tx.close(); }
}
