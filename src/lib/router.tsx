import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { RouterContext, type RouterValue } from "./navigation";
export { Link, useRouter, type RouterValue } from "./navigation";

/**
 * Clean-path router: `/work/eshopper?tab=x`.
 *
 * The site used to run on hash routes (`#/work/eshopper`). Search engines drop the
 * fragment before fetching, so every page collapsed into a single indexable URL ("/").
 * Real paths give each page its own URL, which is what makes per-page titles,
 * descriptions, canonicals and the XML sitemap count for anything.
 *
 * `<Link>` renders an ordinary `<a href="/work/eshopper">`, so crawlers follow it and
 * middle-click / ctrl-click / "open in new tab" behave the way visitors expect.
 *
 * Old `#/...` links (bookmarks, already-indexed URLs, links inside sent emails) are
 * rewritten to the clean path on arrival, so nothing that used to work breaks.
 * A bare `#section` is still treated as an in-page anchor.
 */
function normalize(pathname: string) {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  return clean || "/";
}

/**
 * Rewrites a legacy `#/path` URL to the real path before React first renders, so the
 * address bar, the canonical tag and analytics all agree on one URL. Returns the hash
 * that was carried over (e.g. "#main"), which the caller scrolls to after mount.
 */
function migrateLegacyHash(): string {
  if (typeof window === "undefined") return "";
  const raw = window.location.hash.replace(/^#/, "");
  if (!raw.startsWith("/")) return window.location.hash;
  const [pathname, search = ""] = raw.split("?");
  const target = normalize(pathname);
  // A referral code may sit in front of the hash (`/?ref=X#/book`) — keep both sets of params.
  const merged = new URLSearchParams(window.location.search);
  for (const [key, value] of new URLSearchParams(search)) merged.set(key, value);
  const qs = merged.toString();
  window.history.replaceState(null, "", `${target}${qs ? `?${qs}` : ""}`);
  return "";
}

migrateLegacyHash();

function readLocation() {
  if (typeof window === "undefined") return {path:"/",search:"",hash:""};
  const { pathname, search, hash } = window.location;
  const path = normalize(pathname).replace(/^\/(services|capabilities)\/digital-invitation-design$/, "/services/digital-invitations");
  if (path !== normalize(pathname)) window.history.replaceState(null,"",path+search+hash);
  return {path, search:search.slice(1), hash};
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState(readLocation);
  const [pending, startNavigation] = useTransition();
  const previous = useRef(loc.path);
  useEffect(() => {
    const onPop = () => startNavigation(() => setLoc(readLocation()));
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onPop);
    };
  }, []);

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    const dest = new URL(to.startsWith("#") || to.startsWith("?") ? to : "/"+to.replace(/^\/+/, ""),window.location.href);
    const url = normalize(dest.pathname)+dest.search+dest.hash;
    const current = location.pathname+location.search+location.hash;
    if (url === current && !dest.hash) {
      window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
      return;
    }
    if (url !== current) history[opts?.replace ? "replaceState" : "pushState"](null,"",url);
    // Let Suspense keep the current page interactive while a new route downloads.
    startNavigation(() => setLoc(readLocation()));
  }, []);

  useLayoutEffect(() => {
    const changed = previous.current !== loc.path;
    previous.current = loc.path;
    if (changed) window.scrollTo({ top: 0, behavior: "instant" });
    if (!loc.hash) return;
    let id=loc.hash.slice(1);
    try { id=decodeURIComponent(id); } catch { return; }
    // A deep link can arrive before its lazy page has mounted.
    const jump = () => {
      if (!document.getElementById(id)) return false;
      scrollToId(id);
      return true;
    };
    if (jump()) return;
    const observer=new MutationObserver(()=>{if(jump()) observer.disconnect()});
    observer.observe(document.body,{childList:true,subtree:true});
    const timeout=window.setTimeout(()=>observer.disconnect(),8000);
    return ()=>{observer.disconnect();window.clearTimeout(timeout)};
  }, [loc]);

  const value = useMemo<RouterValue>(
    () => ({
      path: loc.path,
      query: new URLSearchParams(loc.search),
      segments: loc.path.split("/").filter(Boolean),
      navigate,
    }),
    [loc, navigate],
  );

  return (
    <RouterContext.Provider value={value}>
      {children}
      {pending && <div className="route-progress" role="status" aria-label="Loading page" />}
    </RouterContext.Provider>
  );
}

/**
 * Smooth-scroll to an element on the current page.
 * Off-screen page sections skip rendering (`content-visibility: auto`) and only carry estimated
 * heights, so they are rendered for the duration of the scroll — otherwise a long scroll on a phone
 * would land short of its target.
 */
export function scrollToId(id: string, block: ScrollLogicalPosition = "start") {
  const target = document.getElementById(id);
  if (!target) return;
  const root = document.documentElement;
  root.classList.add("cv-measure");
  // scrollIntoView measures the updated sections itself, including scroll padding.
  target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block });
  let timer = 0;
  const done = () => {
    window.clearTimeout(timer);
    window.removeEventListener("scrollend", done);
    root.classList.remove("cv-measure");
  };
  window.addEventListener("scrollend", done, { once: true });
  timer = window.setTimeout(done, 2000);
}
