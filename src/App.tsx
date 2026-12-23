import { Component, Suspense, useEffect, type ReactNode } from "react";
import Backdrop from "./components/Backdrop";
import CommandPalette from "./components/CommandPalette";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import QuickDock from "./components/QuickDock";
import { revealRef } from "./components/ui";
import { RouterProvider, useRouter } from "./lib/router";
import { ContentProvider, useContent } from "./lib/content";
import { captureReferral, track } from "./lib/api";
import { solutions } from "./data/solutions";
import SolutionPage from "./pages/Solution";
import { prefersLowData } from "./lib/idle";
import { lazyPage } from "./lib/lazyPage";
import { useSeo } from "./lib/useSeo";
import type { SiteContent } from "./data/types";

// The home page ships in the main bundle (most visits start there); every other page is its own
// small file, fetched on first visit or prefetched while the browser is idle.
import Home from "./pages/Home";
const About = lazyPage(() => import("./pages/About"));
const AdminPortal = lazyPage(() => import("./pages/AdminPortal"));
const BookCallPage = lazyPage(() => import("./pages/BookCall"));
const CapabilityDetail = lazyPage(() => import("./pages/CapabilityDetail"));
const CaseStudyPage = lazyPage(() => import("./pages/CaseStudy"));
const ConfirmationPage = lazyPage(() => import("./pages/Confirmation"));
const Contact = lazyPage(() => import("./pages/Contact"));
const EarnPage = lazyPage(() => import("./pages/Earn"));
const PartnerPortal = lazyPage(() => import("./pages/PartnerPortal"));
const InsightsPage = lazyPage(async () => ({ default: (await import("./pages/Insights")).InsightsPage }));
const InsightArticle = lazyPage(async () => ({ default: (await import("./pages/Insights")).InsightArticle }));
const LegalPage = lazyPage(() => import("./pages/Legal"));
const NotFoundPage = lazyPage(() => import("./pages/NotFound"));
const PayPage = lazyPage(() => import("./pages/Pay"));
const Portfolio = lazyPage(() => import("./pages/Portfolio"));
const Pricing = lazyPage(() => import("./pages/Pricing"));
const Services = lazyPage(() => import("./pages/Services"));
const Sitemap = lazyPage(() => import("./pages/Sitemap"));
const TechStack = lazyPage(() => import("./pages/TechStack"));

const onIntent = new Map([
  ["services", Services.preload], ["work", Portfolio.preload], ["pricing", Pricing.preload],
  ["contact", Contact.preload], ["book", BookCallPage.preload], ["studio", About.preload],
  ["insights", InsightsPage.preload], ["services/detail", CapabilityDetail.preload],
  ["work/detail", CaseStudyPage.preload], ["insights/detail", InsightArticle.preload],
  ["tech-stack", TechStack.preload], ["sitemap", Sitemap.preload], ["earn", EarnPage.preload],
  ["privacy", LegalPage.preload], ["terms", LegalPage.preload], ["pay", PayPage.preload],
  ["partner", PartnerPortal.preload], ["confirmation", ConfirmationPage.preload],
  ["admin", AdminPortal.preload], ["portal", AdminPortal.preload],
]);

export function warmPage(path: string) {
  const [, group, slug] = path.split("/");
  return onIntent.get(group + (slug ? "/detail" : ""))?.().catch(() => {});
}

/** Shown only if a page's file is still downloading (e.g. first tap on a slow connection). */
function RouteFallback() {
  return (
    <div className="route-loading grid min-h-screen place-items-center" role="status" aria-label="Loading page">
      <span className="spinner h-7 w-7" />
    </div>
  );
}

/** A page's code failed to download (offline, or a new deploy replaced the old files). */
class RouteBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="shell grid min-h-[75vh] place-items-center pt-36 pb-24 text-center">
        <div>
          <p className="eyebrow is-center">Connection hiccup</p>
          <h1 className="display mt-6 text-[2.3rem] leading-tight sm:text-5xl">This page didn't load.</h1>
          <p className="mx-auto mt-4 max-w-md text-[15px] text-mist">Check your connection, then try again.</p>
          <button type="button" className="btn btn-gold mt-9" onClick={() => window.location.reload()}>
            Reload the page
          </button>
        </div>
      </section>
    );
  }
}

function resolve(path: string, content: SiteContent): ReactNode {
  const [first, second, ...rest] = path.split("/").filter(Boolean);

  if (!first) return <Home />;
  if (rest.length) return <NotFoundPage path={path} />;

  if (!second) {
    const pages: Record<string, ReactNode> = {
      services: <Services />,
      capabilities: <Services />,
      work: <Portfolio />,
      portfolio: <Portfolio />,
      studio: <About />,
      about: <About />,
      "tech-stack": <TechStack />,
      pricing: <Pricing />,
      insights: <InsightsPage />,
      contact: <Contact />,
      book: <BookCallPage />,
      pay: <PayPage />,
      earn: <EarnPage />,
      partner: <PartnerPortal />,
      confirmation: <ConfirmationPage />,
      privacy: <LegalPage doc="privacy" />,
      terms: <LegalPage doc="terms" />,
      sitemap: <Sitemap />,
      admin: <AdminPortal />,
      portal: <AdminPortal />,
    };
    return pages[first] ?? <NotFoundPage path={path} />;
  }

  if (first === "solutions") {
    const page = solutions.find(item => item.slug === second);
    if (page) return <SolutionPage page={page} content={content} reveal={revealRef} />;
  }
  if (first === "work" || first === "portfolio") {
    const project = content.collections.projects.find((p) => p.id === second);
    if (project) return <CaseStudyPage project={project} />;
  }
  if (first === "services" || first === "capabilities") {
    const service = content.collections.services.find((s) => s.id === second);
    if (service) return <CapabilityDetail service={service} />;
  }
  if (first === "insights") {
    const article = content.collections.insights.find((a) => a.id === second);
    if (article) return <InsightArticle article={article} />;
  }
  return <NotFoundPage path={path} />;
}

function Routes() {
  const { path, query } = useRouter();
  const content = useContent();
  const isAdmin = path === "/admin" || path === "/portal";
  const node = resolve(path, content);
  const ref = query.get("ref");

  // Title, description, canonical, Open Graph and JSON-LD for this route.
  useSeo(path, content);

  // Student Partner referral links: `#/?ref=CODE` (or `?ref=CODE` before the hash).
  useEffect(() => {
    if (isAdmin) return;
    captureReferral(ref ?? new URLSearchParams(window.location.search).get("ref"));
  }, [ref, isAdmin]);

  useEffect(() => {
    if (!isAdmin) track("page_view");
  }, [path, isAdmin]);

  // Only fetch the page the visitor is about to use.
  useEffect(() => {
    if (isAdmin || prefersLowData()) return;
    const warm = (event: Event) => {
      const a = event.target instanceof Element ? event.target.closest("a") : null;
      if (!a || a.origin !== location.origin || a.pathname === location.pathname) return;
      warmPage(a.pathname);
    };
    document.addEventListener("focusin", warm);
    document.addEventListener("pointerover", warm, { passive: true });
    document.addEventListener("pointerdown", warm, { passive: true });
    return () => {
      document.removeEventListener("focusin", warm);
      document.removeEventListener("pointerover", warm);
      document.removeEventListener("pointerdown", warm);
    };
  }, [isAdmin]);

  if (isAdmin)
    return (
      <main key="admin">
        <RouteBoundary>
          <Suspense fallback={<RouteFallback />}>{node}</Suspense>
        </RouteBoundary>
      </main>
    );

  return (
    <div className="relative flex min-h-screen flex-col">
      <Backdrop />
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          const main = document.getElementById("main");
          main?.focus();
          main?.scrollIntoView();
        }}
        className="skip-link btn btn-gold btn-sm"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="relative z-10 flex-1 outline-none">
        <Suspense fallback={<RouteFallback />}>
          <RouteBoundary key={path}>{node}</RouteBoundary>
        </Suspense>
      </main>
      <Footer />
      <QuickDock />
      <CommandPalette />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <ContentProvider>
        <Routes />
      </ContentProvider>
    </RouterProvider>
  );
}
