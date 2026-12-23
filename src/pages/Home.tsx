import { Suspense, useEffect, useRef, useState } from "react";
import { lazyPage } from "../lib/lazyPage";
import { useSpotlight } from "../lib/spotlight";
import HeroCanvas from "../components/HeroCanvas";
import Picture from "../components/Picture";
import { Icon } from "../components/Icons";
import { StatusDot, useStudioStatus } from "../components/StudioStatus";
import { Button, Eyebrow, Marquee, Reveal, Stat } from "../components/ui";
import type { Project } from "../data/types";
import { useContent } from "../lib/content";
import { usePauseOffscreen } from "../lib/onscreen";
import { scrollToId } from "../lib/router";
import { availabilityLabel, hostOf, whatsappLink } from "../lib/site";
import { track } from "../lib/api";
import { cn } from "../utils/cn";

/* ------------------------------------------------------------------ */
/* Rotating headline word                                             */
/* ------------------------------------------------------------------ */
function Rotator({ words }: { words: string[] }) {
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    if (words.length < 2 || typeof IntersectionObserver === "undefined") return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    // Only cycles while the headline is on screen and the tab is visible.
    let id = 0;
    let onScreen = false;
    const sync = () => {
      const run = onScreen && !document.hidden && !motion.matches;
      if (run && !id) id = window.setInterval(() => setIndex((i) => (i + 1) % words.length), 2800);
      if (!run && id) {
        window.clearInterval(id);
        id = 0;
      }
    };
    const io = new IntersectionObserver((entries) => {
      onScreen = Boolean(entries[0]?.isIntersecting);
      sync();
    });
    if (ref.current) io.observe(ref.current);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.clearInterval(id);
    };
  }, [words.length]);
  if (!words.length) return null;
  const active = index % words.length;
  // The gold gradient is applied per word: background-clip:text on the parent
  // would paint through every (hidden) child's glyphs.
  return (
    <span ref={ref} className="rotator serif-accent">
      {words.map((word, i) => {
        const state = i === active ? "active" : (i + 1) % words.length === active ? "prev" : "next";
        return (
          <span key={word + i} data-state={state} aria-hidden={state !== "active"} className="text-gold-shine">
            {word}
          </span>
        );
      })}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                               */
/* ------------------------------------------------------------------ */
/** Flagship products pinned to the hero, in this order. Missing ones are back-filled from other live projects. */
const HERO_PROJECT_IDS = ["eshopper", "moviezone", "parikshio"];

function heroProjects(projects: Project[]) {
  const isLive = (p: Project) => /^https?:\/\//.test(p.liveUrl ?? "");
  const pinned = HERO_PROJECT_IDS.map((id) => projects.find((p) => p.id === id)).filter((p): p is Project => Boolean(p && isLive(p)));
  const rest = projects.filter((p) => isLive(p) && !pinned.includes(p));
  return [...pinned, ...rest].slice(0, 3);
}

/** "Parikshio - Online Examination Platform" → "Parikshio" (the host line already says what it is). */
const shortTitle = (title: string) => title.split(/\s+[-–—|:]\s+/)[0].trim();

function Hero() {
  const spotlight = useSpotlight();
  const { settings, collections } = useContent();
  const status = useStudioStatus();
  const live = heroProjects(collections.projects);
  const pauseOffscreen = usePauseOffscreen(); // headline shimmer, floating cards and pulses stop once scrolled away

  return (
    <section ref={pauseOffscreen} className="relative flex min-h-[100svh] items-center overflow-hidden pt-36 pb-24 lg:pt-32 lg:pb-28">
      {/* Cursor spotlight (desktop mouse only) */}
      <div
        ref={spotlight}
        aria-hidden
        className="spot hero-spot"
      />
      <div className="pointer-events-none absolute inset-0 lg:left-[36%]">
        <HeroCanvas className="hero-canvas h-full w-full opacity-45 lg:opacity-100" />
      </div>
      {/* Atmosphere: warm aura behind the instrument and a fine gold hairline grid that fades out */}
      <div
        className="pointer-events-none absolute inset-0 lg:left-[30%]"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 52% 58% at 62% 46%, rgb(212 173 102 / 0.14), transparent 70%), radial-gradient(ellipse 30% 30% at 80% 20%, rgb(227 200 140 / 0.06), transparent 70%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.5] [mask-image:radial-gradient(ellipse_70%_60%_at_65%_45%,#000,transparent_75%)]"
        aria-hidden
        style={{
          backgroundImage:
            "linear-gradient(rgb(227 200 140 / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(227 200 140 / 0.05) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/75 to-transparent lg:via-ink-950/30" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink-950 to-transparent" aria-hidden />

      <div className="shell relative w-full">
        <div className="max-w-[47rem]">
          <Reveal immediate>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Eyebrow>{settings.hero.eyebrow}</Eyebrow>
              {/* Studio coordinates: a quiet nod to the instrument in the scene */}
              <span className="hidden items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-smoke md:inline-flex" aria-hidden>
                <span className="h-1 w-1 rotate-45 bg-gold-400/70" />
                {"28.61\u00b0N \u00b7 77.21\u00b0E"}
              </span>
            </div>
          </Reveal>
          <Reveal immediate delay={90}>
            <h1 className="display mt-8 text-[2.9rem] leading-[0.98] sm:text-[4.4rem] lg:text-[5.4rem] lg:[text-shadow:0_0_24px_rgb(8_7_6/0.9),0_0_60px_rgb(8_7_6/0.7)]">
              {settings.hero.title}
              <br />
              <Rotator words={settings.hero.rotating} />
            </h1>
          </Reveal>
          <Reveal immediate delay={170}>
            <p className="mt-8 max-w-xl text-[16.5px] leading-relaxed text-sand md:text-[19px] lg:[text-shadow:0_0_14px_rgb(8_7_6/0.95),0_0_32px_rgb(8_7_6/0.85)]">{settings.hero.subtitle}</p>
          </Reveal>
          <Reveal immediate delay={250}>
            <div className="mt-11 flex flex-wrap items-center gap-3.5">
              <Button to="/book" size="lg" arrow track="hero_book">
                Book a free strategy call
              </Button>
              <Button to="/work" size="lg" variant="line" track="hero_work">
                See live work
              </Button>
            </div>
            <div className="hero-meta mt-7 inline-flex flex-wrap items-center gap-x-4 gap-y-2 rounded-full px-4 py-2 text-[13px] text-mist">
              <span className="inline-flex items-center gap-2">
                <StatusDot online={status.online} />
                {availabilityLabel(settings)}
              </span>
              <span className="hidden h-3 w-px bg-gold-300/20 sm:block" />
              <a
                href={whatsappLink(settings)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("cta_click", { label: "hero_whatsapp" })}
                className="inline-flex items-center gap-2 text-parchment transition hover:text-gold-200"
              >
                <Icon name="whatsapp" className="h-4 w-4 text-gold-300" /> WhatsApp the founder
              </a>
            </div>
          </Reveal>
        </div>

        <Reveal delay={330}>
          <div className="hero-instrument mt-16 max-w-3xl lg:mt-20">
            <span className="hero-corner top-2.5 left-2.5 border-t border-l" aria-hidden />
            <span className="hero-corner top-2.5 right-2.5 border-t border-r" aria-hidden />
            <span className="hero-corner bottom-2.5 left-2.5 border-b border-l" aria-hidden />
            <span className="hero-corner right-2.5 bottom-2.5 border-r border-b" aria-hidden />
            <div className="grid grid-cols-2 sm:grid-cols-4">
              {settings.stats.map((s, i) => (
                <div
                  key={s.label}
                  className={cn(
                    "relative px-6 pt-8 pb-7 sm:px-7",
                    i % 2 === 1 && "border-l border-gold-300/[0.08]",
                    i >= 2 && "border-t border-gold-300/[0.08] sm:border-t-0",
                    i === 2 && "sm:border-l",
                  )}
                >
                  <span className="absolute top-3.5 right-4 font-mono text-[9.5px] tracking-[0.2em] text-gold-300/45" aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Stat value={s.value} suffix={s.suffix} label={s.label} />
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      {/* Live products floating over the sphere */}
      <div className="absolute right-[4%] bottom-[10%] hidden w-[286px] flex-col gap-3 xl:flex">
        <p className="label flex items-center gap-2 pl-1 text-[10px] text-gold-300/80">
          <span className="h-px w-6 bg-gold-400/60" /> Live in production
        </p>
        {live.map((p, i) => (
          <a
            key={p.id}
            href={p.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("cta_click", { label: `hero_live_${p.id}` })}
            className={cn(
              "lux-glass group relative flex items-center gap-3.5 overflow-hidden rounded-2xl px-4 py-3.5 transition duration-300 hover:-translate-y-0.5 hover:border-gold-300/45 hover:shadow-[0_18px_50px_-18px_rgb(212_173_102/0.35)]",
              i === 1 ? "animate-floaty-slow -translate-x-6" : i === 2 ? "animate-floaty [animation-delay:-4s]" : "animate-floaty",
            )}
          >
            <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-300/40 to-transparent" />
            <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-gold-300/15 bg-ink-850">
              {p.cover ? <Picture src={p.cover} alt="" sizes="44px" className="h-full w-full object-cover object-top" /> : null}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-[13.5px] font-semibold text-ivory">
                <span className="truncate">{shortTitle(p.title)}</span>
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sage animate-pulse-dot" />
              </span>
              <span className="block truncate font-mono text-[10.5px] text-mist">{hostOf(p.liveUrl).replace(/^www\./, "")}</span>
            </span>
            <Icon name="arrow-up-right" className="h-4 w-4 text-gold-300 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        ))}
      </div>
      <button
        type="button"
        onClick={() => scrollToId("proof")}
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-smoke transition hover:text-gold-200 md:flex"
        aria-label="Scroll to content"
      >
        <span className="label text-[9.5px]">Scroll</span>
        <span className="scroll-cue h-10 w-px bg-gradient-to-b from-gold-400/70 to-transparent" />
      </button>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Proof strip                                                        */
/* ------------------------------------------------------------------ */
function ProofStrip() {
  const { collections } = useContent();
  const products = collections.projects.map((p) => (
    <span key={p.id} className="flex items-center gap-14">
      <span className="flex items-baseline gap-3">
        <span className="display serif-accent text-[1.65rem] text-parchment">{p.title}</span>
        <span className="font-mono text-[11px] text-smoke">{hostOf(p.liveUrl) || p.category}</span>
      </span>
      <span className="h-1.5 w-1.5 rotate-45 bg-gold-500/70" />
    </span>
  ));
  const tools = Array.from(new Set(collections.projects.flatMap((p) => p.stack))).slice(0, 22);

  return (
    <section id="proof" className="relative border-y border-gold-300/[0.08] bg-ink-950/70 py-10">
      <span aria-hidden className="pointer-events-none absolute inset-x-[12%] -top-px h-px bg-gradient-to-r from-transparent via-gold-300/45 to-transparent" />
      <p className="label mb-7 flex items-center justify-center gap-3">
        <span aria-hidden className="h-px w-8 bg-gradient-to-r from-transparent to-gold-400/60" />
        Live in production — open any of them
        <span aria-hidden className="h-px w-8 bg-gradient-to-l from-transparent to-gold-400/60" />
      </p>
      <Marquee items={products} gap="gap-14" />
      <Marquee
        className="mt-6"
        reverse
        gap="gap-10"
        items={tools.map((t) => (
          <span key={t} className="font-mono text-[11.5px] tracking-[0.18em] text-smoke uppercase">
            {t}
          </span>
        ))}
      />
    </section>
  );
}

// Keep the long catalogue and its widgets out of the initial render. The
// hero and proof strip are always present, including on slow connections.
const HomeSections = lazyPage(() => import("./HomeSections"));

export default function Home() {
  return (
    <>
      <Hero />
      <ProofStrip />
      <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
        <HomeSections />
      </Suspense>
    </>
  );
}
