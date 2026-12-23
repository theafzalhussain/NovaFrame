// Existing databases only. No seed, reset or schema operations during preview.
import "./env.js";
import { db, usingTurso } from "./db.js";
import { defaultContent as defaults } from "../src/data/defaults.js";
import type { SiteSettings, AdvancedSettings } from "../src/data/types.js";

const narrow = process.argv.includes("--offers-only");
const apply = process.argv.includes("--apply");
console.log(usingTurso ? "Hosted database" : "SQLite", apply ? "apply" : "preview");
const tr = await db.transaction(apply ? "write" : "read");
let edits = 0;
try {
  async function update(sql:string,args:string[],label:string) {
    console.log(label);
    edits++;
    if (apply) await tr.execute({sql,args});
  }
  const read = async (key:string) => {
    const {rows} = await tr.execute({sql:"SELECT value FROM settings WHERE key=?",args:[key]});
    if (!rows.length) throw Error("Missing " + key + ". Start the app once before migrating.");
    return JSON.parse(String(rows[0].value));
  };
  const site: SiteSettings = await read("site");
  const advanced: AdvancedSettings = await read("advanced");
  const oldId="digital-invitation-design";
  const legacy=(await tr.execute("SELECT id FROM content WHERE collection='services' AND id IN ('digital-invitation-design','digital-invitations')")).rows;
  if(legacy.length>1) throw Error("Both invitation slugs exist. Merge their CMS records first.");
  if(legacy[0]?.id===oldId) await update("UPDATE content SET id=? WHERE collection='services' AND id=?",["digital-invitations",oldId],"Move invitation page to canonical address");
  const settings = {
    site: {...site, description: defaults.settings.description, announcement: defaults.settings.announcement,
      hero:{...site.hero,eyebrow:defaults.settings.hero.eyebrow,subtitle:defaults.settings.hero.subtitle},
      founding:{...site.founding,enabled:false,perks:defaults.settings.founding.perks}},
    advanced: {...advanced, estimator:defaults.advanced.estimator,budgetRanges:defaults.advanced.budgetRanges,
      bookingTopics:Array.from(new Set([...(advanced.bookingTopics || defaults.advanced.bookingTopics),"Digital Marketing","Digital Invitation Design"]))}
  };
  if(narrow){
    settings.site=site;
    const types=defaults.advanced.estimator.types;
    settings.advanced={...advanced,bookingTopics:settings.advanced.bookingTopics,
      estimator:{...advanced.estimator,types:[...advanced.estimator.types.filter(t=>!["marketing","invitation"].includes(t.id)).map(t=>({...t,service:types.find(d=>d.id===t.id)?.service??t.service})),...types.filter(t=>["marketing","invitation"].includes(t.id))]}};
  }
  settings.advanced.bookingTopics=settings.advanced.bookingTopics.map(t=>({"SEO & growth":"SEO Services","Backend, APIs & admin panel":"Backend Development","Video & motion":"Video Production"} as Record<string,string>)[t]??t);
  for(const key of ["site","advanced"] as const) {
    const json=JSON.stringify(settings[key]);
    if(json!==JSON.stringify(key==="site"?site:advanced))
      await update("UPDATE settings SET value=?, updated_at=datetime('now') WHERE key=?",[json,key],
        key==="site"?"site: description, hero introduction, announcement and founding offer":"advanced: update estimator and booking topics");
  }
  for(const group of ["services","packages","faqs"] as const) {
    const {rows}=await tr.execute({sql:"SELECT id,data FROM content WHERE collection=?",args:[group]});
    for(const item of defaults.collections[group]) {
      if(group==="faqs" && !["support","pricing","seo"].includes(item.id)) continue;
      const special=group==="services" && ["digital-invitations","digital-marketing"].includes(item.id);
      if(narrow && !(group==="services" || special || (group==="packages" && item.id==="scale") || (group==="faqs" && item.id==="seo"))) continue;
      const prev=rows.find(r=>r.id===item.id);
      if(!prev) {
        if(special)
          await update("INSERT INTO content(collection,id,data,sort_order,published) VALUES(?,?,?,(SELECT COALESCE(MAX(sort_order),0)+10 FROM content WHERE collection='services'),1)",[group,item.id,JSON.stringify(item)],"Add "+item.id);
        else if(group==="packages") throw Error("Missing package "+item.id+". Review custom package IDs.");
        continue;
      }
      const doc=JSON.parse(String(prev.data));
      const patch=narrow && "startingAt" in item && !special ? {title:item.title} : narrow && "features" in item ? {features:item.features,desc:item.desc,idealFor:item.idealFor} : "startingAt" in item && item.id!=="seo" && !special ? {startingAt:item.startingAt,title:item.title} : item;
      const json=JSON.stringify({...doc,...patch});
      if (json!==JSON.stringify(doc))
        await update("UPDATE content SET data=?, updated_at=datetime('now') WHERE collection=? AND id=?",[json,group,item.id],
          group+"/"+item.id+("startingAt" in item ? " → "+item.startingAt : "price" in item ? " → "+item.price : " → revised FAQ"));
    }
  }
  if(apply) await tr.commit();
  else await tr.rollback();
  console.log(edits,apply?"changes applied":"changes proposed. Review and back up before npm run reprice -- --apply");
} finally {tr.close();db.close();}
