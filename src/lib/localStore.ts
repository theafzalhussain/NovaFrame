// Shared storage for the demo workspace. Public pages can read a saved
// snapshot without downloading the admin and forms adapter.
import { COLLECTION_NAMES, type CollectionName, type SiteContent } from "../data/types";
import { cloneDefaults, defaultContent } from "../data/defaults";
import type { ApiResult, Booking, Lead, ContentEntry } from "./api";

export const KEYS = {
  content: "wx_local_content_v2",
  leads: "wx_local_leads_v2",
  notes: "wx_local_lead_notes_v2",
  bookings: "wx_local_bookings_v2",
  subscribers: "wx_local_subscribers_v2",
  events: "wx_local_events_v2",
  audit: "wx_local_audit_v2",
};

type LocalStore = {
  modified: boolean;
  settings: { site: SiteContent["settings"]; advanced: SiteContent["advanced"] };
  collections: Record<CollectionName, ContentEntry[]>;
};

export function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota or privacy mode — ignore */
  }
}

export const nowSql = () => new Date().toISOString().replace("T", " ").slice(0, 19);
export function freshStore(): LocalStore {
  const defaults = cloneDefaults();
  const collections = {} as Record<CollectionName, ContentEntry[]>;
  for (const name of COLLECTION_NAMES) {
    collections[name] = (defaults.collections[name] as unknown as { id: string }[]).map((item, i) => ({
      id: item.id,
      data: item as ContentEntry["data"],
      published: true,
      sortOrder: (i + 1) * 10,
      createdAt: nowSql(),
      updatedAt: nowSql(),
    }));
  }
  return { modified: false, settings: { site: defaults.settings, advanced: defaults.advanced }, collections };
}

export function store(): LocalStore {
  const s = read<LocalStore | null>(KEYS.content, null);
  if (!s || !s.collections) return freshStore();
  // New collections added in later versions get their defaults.
  for (const name of COLLECTION_NAMES) {
    if (!Array.isArray(s.collections[name])) s.collections[name] = freshStore().collections[name];
  }
  s.settings = {
    site: { ...defaultContent.settings, ...s.settings?.site },
    advanced: { ...defaultContent.advanced, ...s.settings?.advanced },
  };
  return s;
}
export function saveStore(s: LocalStore) {
  s.modified = true;
  write(KEYS.content, s);
}

/** True when the visitor (or the demo admin) has edited local content. */
export function localContentModified() {
  return read<LocalStore | null>(KEYS.content, null)?.modified === true;
}

export function localContentSnapshot(): SiteContent {
  const s = store();
  const collections = {} as SiteContent["collections"];
  for (const name of COLLECTION_NAMES) {
    (collections as Record<string, unknown>)[name] = [...s.collections[name]]
      .filter((e) => e.published)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((e) => ({ ...e.data, id: e.id }));
  }
  return { settings: s.settings.site, advanced: s.settings.advanced, collections };
}

export type LocalEvent = { name: string; path: string; sid: string; referrer?: string; meta?: Record<string, unknown>; at: string };

const ref = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

function estimate(budget: string) {
  const r = store().settings.advanced.budgetRanges.find((b) => b.label === budget);
  if (!r) return null;
  return r.max === null ? Math.round(r.min * 1.25) : Math.round((r.min + r.max) / 2);
}

export const okR = <T>(data?: T, status = 200): ApiResult<T> => ({ ok: true, data, status, offline: true });
export const failR = <T>(status: number, error: string): ApiResult<T> => ({ ok: false, error, status, offline: true });

// Keep the public fallback available if a visitor loses the connection
// after opening a form. Only the demo admin needs the larger adapter.
export function localPublicRequest<T>(method: string, fullPath: string, body?: unknown): ApiResult<T> {
  const [path] = fullPath.split("?");
  const b = (body ?? {}) as Record<string, unknown>;
  const s = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  /* ---------------- public ---------------- */
  if (path === "/content" && method === "GET") return okR(localContentSnapshot() as T);

  if (path === "/enquiries" && method === "POST") {
    if (s(b.website)) return okR({ reference: ref("WX") } as T, 201);
    const leads = read<Lead[]>(KEYS.leads, []);
    const reference = ref("WX");
    const budget = s(b.budget, 80) || "Not specified";
    leads.unshift({
      id: Date.now(),
      reference,
      name: s(b.name, 120),
      companyName: s(b.companyName, 160),
      email: s(b.email, 160).toLowerCase(),
      phone: s(b.phone, 40),
      service: s(b.service, 100) || "General enquiry",
      budget,
      timeline: s(b.timeline, 80),
      details: s(b.details, 5000),
      status: "new",
      priority: "normal",
      valueEstimate: estimate(budget),
      notes: "",
      source: s(b.source, 30) || "contact",
      createdAt: nowSql(),
      updatedAt: nowSql(),
    });
    write(KEYS.leads, leads.slice(0, 300));
    return okR({ reference, message: "Saved in this browser" } as T, 201);
  }

  if (path === "/bookings/availability" && method === "GET") {
    const taken: Record<string, string[]> = {};
    for (const bk of read<Booking[]>(KEYS.bookings, [])) {
      if (bk.status === "scheduled" || bk.status === "confirmed") (taken[bk.date] ??= []).push(bk.time);
    }
    return okR({ taken } as T);
  }

  if (path === "/bookings" && method === "POST") {
    const bookings = read<Booking[]>(KEYS.bookings, []);
    const date = s(b.date, 10);
    const time = s(b.time, 12);
    if (bookings.some((x) => x.date === date && x.time === time && (x.status === "scheduled" || x.status === "confirmed"))) {
      return failR(409, "That slot was just taken — please pick another time.");
    }
    const reference = ref("WXC");
    const leadId = Date.now();
    const site = store().settings.site;
    const leads = read<Lead[]>(KEYS.leads, []);
    leads.unshift({
      id: leadId,
      reference: ref("WX"),
      name: s(b.name, 120),
      companyName: s(b.companyName, 160),
      email: s(b.email, 160).toLowerCase(),
      phone: s(b.phone, 40),
      service: `Discovery call — ${s(b.topic, 100) || "General"}`,
      budget: s(b.budget, 80) || "To discuss on call",
      timeline: `Call booked for ${date} · ${time} ${site.timezoneLabel}`,
      details: s(b.notes, 2000) || "Discovery call requested.",
      status: "new",
      priority: "normal",
      valueEstimate: estimate(s(b.budget, 80)),
      notes: "",
      source: "booking",
      createdAt: nowSql(),
      updatedAt: nowSql(),
    });
    write(KEYS.leads, leads.slice(0, 300));
    bookings.unshift({
      id: leadId + 1,
      reference,
      name: s(b.name, 120),
      email: s(b.email, 160).toLowerCase(),
      phone: s(b.phone, 40),
      companyName: s(b.companyName, 160),
      topic: s(b.topic, 100) || "Discovery call",
      budget: s(b.budget, 80),
      notes: s(b.notes, 2000),
      date,
      time,
      timezone: site.timezone,
      status: "scheduled",
      meetingLink: "",
      internalNotes: "",
      enquiryId: leadId,
      createdAt: nowSql(),
    });
    write(KEYS.bookings, bookings.slice(0, 300));
    return okR({ reference, date, time, timezone: site.timezoneLabel, durationMinutes: site.booking.durationMinutes } as T, 201);
  }

  if (path === "/subscribe" && method === "POST") {
    const list = read<{ id: number; email: string; source: string; createdAt: string }[]>(KEYS.subscribers, []);
    const email = s(b.email, 160).toLowerCase();
    const existing = list.some((x) => x.email === email);
    if (!existing) list.unshift({ id: Date.now(), email, source: s(b.source, 40) || "footer", createdAt: nowSql() });
    write(KEYS.subscribers, list);
    return okR({ subscribed: true, existing } as T);
  }

  if (path === "/events" && method === "POST") {
    const events = read<LocalEvent[]>(KEYS.events, []);
    events.push({ name: s(b.name, 40), path: s(b.path, 200), sid: s(b.sid, 64), referrer: s(b.referrer, 300), meta: b.meta as Record<string, unknown>, at: new Date().toISOString() });
    write(KEYS.events, events.slice(-1500));
    return okR(null as T, 202);
  }

  return failR(503, "The API server is offline.");
}
