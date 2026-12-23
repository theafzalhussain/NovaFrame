// Narrow migration for existing SQLite or Turso CMS data.
// Preview is read-only; apply only after reviewing the output and backing up.
import "./env.js";
import { db, usingTurso } from "./db.js";
import { defaultContent as defaults } from "../src/data/defaults.js";
import type { AdvancedSettings, SiteSettings } from "../src/data/types.js";

const apply = process.argv.includes("--apply");
const serviceIds = new Set(["web", "app", "backend", "design", "seo", "video"]);
const typeIds = new Set(["website", "store", "webapp", "backend", "mobile", "design", "video", "seo"]);
console.log(usingTurso ? "Hosted database" : "SQLite", apply ? "apply" : "preview");
const tr = await db.transaction(apply ? "write" : "read");
let edits = 0;
try {
  const read = async (key: string) => {
    const { rows } = await tr.execute({ sql: "SELECT value FROM settings WHERE key=?", args: [key] });
    if (!rows.length) throw Error("Missing setting " + key + ". Initialise the site first.");
    return JSON.parse(String(rows[0].value));
  };
  async function update(sql: string, args: string[], label: string) {
    console.log(label);
    edits++;
    if (apply) await tr.execute({ sql, args });
  }
  async function writeSetting(key: string, before: unknown, after: unknown) {
    if (JSON.stringify(before) !== JSON.stringify(after))
      await update("UPDATE settings SET value=?, updated_at=datetime('now') WHERE key=?",
        [JSON.stringify(after), key], "settings/" + key);
  }
  const site: SiteSettings = await read("site");
  const advanced: AdvancedSettings = await read("advanced");
  const nextSite = { ...site,
    announcement: { ...site.announcement, text: site.announcement.text === "₹7,000 websites · 1-year domain" ? defaults.settings.announcement.text : site.announcement.text },
    hero: { ...site.hero, subtitle: site.hero.subtitle.replace("Website packages start at ₹7,000 with a first-year domain.", "Development and SEO projects range from ₹7,000 to ₹25,000, with a first-year standard domain included in every website plan.") }
  };
  const nextAdvanced = { ...advanced,
    estimator: { ...advanced.estimator, types: advanced.estimator.types.map(t => {
      const standard = defaults.advanced.estimator.types.find(d => d.id === t.id);
      return typeIds.has(t.id) && standard ? { ...t, base: standard.base, sizes: standard.sizes } : t;
    }), sizeMultipliers: defaults.advanced.estimator.sizeMultipliers },
    budgetRanges: defaults.advanced.budgetRanges
  };
  await writeSetting("site", site, nextSite);
  await writeSetting("advanced", advanced, nextAdvanced);
  for (const group of ["services", "packages", "faqs"] as const) {
    const { rows } = await tr.execute({ sql: "SELECT id,data FROM content WHERE collection=?", args: [group] });
    for (const item of defaults.collections[group]) {
      if (group === "services" && !serviceIds.has(item.id)) continue;
      if (group === "faqs" && !["pricing", "seo", "start"].includes(item.id)) continue;
      const prev = rows.find(row => row.id === item.id);
      if (!prev) throw Error("Missing " + group + "/" + item.id + ". Review custom CMS IDs before applying.");
      const doc = JSON.parse(String(prev.data));
      const patch = "startingAt" in item ? { startingAt: item.startingAt } :
        "price" in item ? { name: item.name, price: item.price, usd: item.usd, suffix: item.suffix, idealFor: item.idealFor, desc: item.desc, features: item.features } :
        "a" in item ? { a: item.a } : {};
      const json = JSON.stringify({ ...doc, ...patch });
      if (json !== JSON.stringify(doc)) await update(
        "UPDATE content SET data=?, updated_at=datetime('now') WHERE collection=? AND id=?",
        [json, group, item.id], group + "/" + item.id);
    }
  }
  if (apply) await tr.commit(); else await tr.rollback();
  console.log(edits, apply ? "changes applied" : "changes proposed. Review and back up before npm run reprice:development -- --apply");
} finally {
  tr.close();
  db.close();
}
