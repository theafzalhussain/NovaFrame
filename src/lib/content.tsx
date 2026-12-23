/**
 * ContentProvider — every section of the site reads from here.
 *
 *   1. Renders instantly from the last live copy (localStorage) or the shipped defaults
 *   2. Fetches /api/content unless the HTML already verified the cached snapshot
 *   3. Re-fetches when the admin saves (same tab), another tab changes, or the tab regains focus
 */
import { startTransition, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { blanks } from "../data/blanks";
import { defaultContent } from "../data/defaults";
import { COLLECTION_NAMES, type CollectionName, type Collections, type SiteContent } from "../data/types";
import { API_BASE, api, isDemoSession } from "./api";
import { localContentModified, localContentSnapshot } from "./localStore";

const CACHE_KEY = "wx_content_cache_v6";

export type ContentSource = "defaults" | "cache" | "live" | "local";
type ContentValue = SiteContent & { source: ContentSource; refresh: () => Promise<void> };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function deepMerge<T>(base: T, override: unknown): T {
  if (!isObject(base) || !isObject(override)) return (override ?? base) as T;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(override)) {
    const cur = (base as Record<string, unknown>)[k];
    out[k] = isObject(cur) && isObject(v) ? deepMerge(cur, v) : v;
  }
  return out as T;
}

/** Fill gaps so a partially edited record can never crash a page. */
export function normalizeContent(input: Partial<SiteContent> | null | undefined): SiteContent {
  const collections = {} as Collections;
  for (const name of COLLECTION_NAMES) {
    const list = input?.collections?.[name];
    (collections as Record<string, unknown>)[name] = Array.isArray(list)
      ? list.filter(isObject).map((item) => ({ ...blanks[name], ...item }))
      : defaultContent.collections[name];
  }
  return {
    settings: deepMerge(defaultContent.settings, input?.settings),
    advanced: deepMerge(defaultContent.advanced, input?.advanced),
    collections,
  };
}

function readCacheRaw(): string | null {
  try {
    return localStorage.getItem(CACHE_KEY);
  } catch {
    return null;
  }
}

type CachedContent = SiteContent & { etag?: string };

function readCache(raw: string | null): CachedContent | null {
  try {
    return raw ? (JSON.parse(raw) as CachedContent) : null;
  } catch {
    return null;
  }
}

function writeCache(json: string) {
  try {
    localStorage.setItem(CACHE_KEY, json);
  } catch {
    /* storage full / private mode */
  }
}

type State = { content: SiteContent; source: ContentSource; json: string | null; verified?: boolean };

function initialState(): State {
  const state = storedState();
  // Only trust the host's snapshot for its own API. Static/PHP and separate
  // API deployments continue to validate through the regular content call.
  if (API_BASE !== "/api" || state.verified || state.source === "local") return state;
  const seed = document.getElementById("wx-record")?.textContent;
  if (!seed) return state;
  try {
    const { key, item, hero, stats, announcement } = JSON.parse(seed);
    if (hero && Array.isArray(stats) && announcement) {
      const settings = { ...state.content.settings, hero, stats, announcement };
      return { ...state, json: null, content: { ...state.content, settings } };
    }
    if ((key !== "projects" && key !== "services" && key !== "insights") || typeof item?.id !== "string") return state;
    const collections = state.content.collections;
    const rows = collections[key as "projects" | "services" | "insights"];
    const data = rows.some(r => r.id === item.id) ? rows.map(r => r.id === item.id ? item : r) : [...rows, item];
    return { ...state, json: null, content: { ...state.content, collections: { ...collections, [key]: data } } };
  } catch {
    return state;
  }
}

function storedState(): State {
  if (isDemoSession() && localContentModified()) return { content: normalizeContent(localContentSnapshot()), source: "local", json: null };
  const raw = readCacheRaw();
  const cached = readCache(raw);
  if (cached?.settings && cached.collections && cached.advanced) {
    const tag = document.querySelector<HTMLMetaElement>('meta[name="wx-content-etag"]')?.content;
    const verified = API_BASE === "/api" && !!tag && cached.etag === tag;
    return { content: normalizeContent(cached), source: "cache", json: raw, verified };
  }
  if (localContentModified()) return { content: normalizeContent(localContentSnapshot()), source: "local", json: null };
  return { content: defaultContent, source: "defaults", json: null };
}

// Overlap the first content request with font loading. The provider takes
// ownership on mount and releases this reference after its first effect.
let bootstrap: { state: State; request?: ReturnType<typeof api.content> } | undefined;
export function prepareContent() {
  const state = initialState();
  bootstrap = { state, request: state.verified ? undefined : api.content() };
}

const ContentContext = createContext<ContentValue>({ ...defaultContent, source: "defaults", refresh: async () => {} });

export function ContentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(() => bootstrap?.state ?? initialState());
  const shown = useRef(state);
  const inFlight = useRef<Promise<void> | null>(null);

  const refresh = useCallback((force = false): Promise<void> => {
    if (inFlight.current && !force) return inFlight.current;
    // A save may occur while an earlier refresh is in flight. Only the newest
    // response may replace the screen or update the shared browser cache.
    const task = (bootstrap?.request ?? api.content()).then(res => {
      if (task !== inFlight.current || !res.ok || !res.data) return;
      if (res.offline && !isDemoSession() && (readCacheRaw() || !localContentModified())) return;
      const { settings, advanced, collections } = res.data;
      const json = res.offline ? null : JSON.stringify({ settings, advanced, collections, etag: res.etag });
      if (json && json === shown.current.json) return;
      const next = normalizeContent(res.data);
      if (json) writeCache(json);
      const identical = JSON.stringify(next) === JSON.stringify(shown.current.content);
      shown.current = { content: next, source: res.offline ? "local" : "live", json };
      if (!identical) {
        const update = shown.current;
        startTransition(() => setState(update));
      }
    }).finally(() => {
      if (task === inFlight.current) inFlight.current = null;
    });
    inFlight.current = task;
    return task;
  }, []);

  useEffect(() => {
    if (!shown.current.verified) void refresh();
    bootstrap = undefined;
    const onUpdate = () => void refresh(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === CACHE_KEY || e.key?.startsWith("wx_local_content")) void refresh(true);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    window.addEventListener("wx:content-updated", onUpdate);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("wx:content-updated", onUpdate);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  const value = useMemo<ContentValue>(() => ({ ...state.content, source: state.source, refresh }), [state, refresh]);
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  return useContext(ContentContext);
}

export function useSettings() {
  return useContext(ContentContext).settings;
}

export function useCollection<K extends CollectionName>(name: K): Collections[K] {
  return useContext(ContentContext).collections[name];
}
