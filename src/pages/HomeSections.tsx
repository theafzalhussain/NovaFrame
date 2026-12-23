import { usePauseOffscreen } from "../lib/onscreen";
import { GuideCards } from "../components/GuideCards";
import { solutions } from "../data/solutions";
import Comparison from "../components/Comparison";
import Estimator from "../components/Estimator";
import Faq from "../components/Faq";
import FoundingProgram from "../components/FoundingProgram";
import ProjectCard, { ProjectLinks, StatusPill } from "../components/ProjectCard";
import ProjectVisual from "../components/ProjectVisual";
import Picture from "../components/Picture";
import Testimonials from "../components/Testimonials";
import { Seal } from "../components/Brand";
import { Icon } from "../components/Icons";
import { Button, IconTile, Reveal, SectionHeading, SpotlightCard } from "../components/ui";
import type { Project } from "../data/types";
import { useContent } from "../lib/content";
import { Link, scrollToId } from "../lib/router";
import { cn } from "../utils/cn";

/* ------------------------------------------------------------------ */
/* Services                                                           */
/* ------------------------------------------------------------------ */
function ServicesSection() {
  const { collections, settings } = useContent();
  const services = collections.services;
  return (
    <section className="relative py-28 md:py-36">
      <div className="shell">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <SectionHeading
              align="left"
              index="01"
              eyebrow="Services"
              title="Web design and development"
              highlight={`in ${settings.city}.`}
              description="Choose a service for your business website, online store or custom application. See what we deliver, what it costs and how long it takes."
            />
          </Reveal>
          <Reveal delay={100}>
            <Button to="/services" variant="line" arrow>
              All services
            </Button>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.id} delay={(i % 3) * 80} className={cn(i === 0 && "lg:col-span-2")}>
              <SpotlightCard className="h-full" ticks={i === 0}>
                <Link to={`/services/${s.id}`} className="flex h-full flex-col p-7 md:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <IconTile name={s.icon} size="lg" />
                    <span className="display serif-accent text-[2.6rem] leading-none text-gold-300/25">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="display mt-8 text-[1.85rem] leading-tight">{s.title}</h3>
                  <p className="mt-2 text-[14px] font-medium text-gold-300/85">{s.tagline}</p>
                  <p className="mt-4 text-[14.5px] leading-relaxed text-mist">{s.short}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {s.items.slice(0, i === 0 ? 6 : 3).map((it) => (
                      <li key={it.title} className="chip">
                        {it.title}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex items-center justify-between border-t border-gold-300/10 pt-5 text-[13px]">
                    <span className="text-mist">
                      From <span className="font-semibold text-parchment">{s.startingAt}</span> · {s.timeline}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-gold-200 transition-all group-hover:gap-2.5">
                      Explore <Icon name="arrow" className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </SpotlightCard>
            </Reveal>
          ))}

          {/* First card spans two columns, so the grid holds services.length + 1 cells before this tile. */}
          <Reveal delay={160} className={cn({ 0: "lg:col-span-3", 1: "lg:col-span-2", 2: "" }[(services.length + 1) % 3])}>
            <div className="lux-card gold-edge relative flex h-full flex-col justify-between gap-8 overflow-hidden p-8 md:flex-row md:items-center">
              <div className="dot-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden />
              <div className="relative max-w-lg">
                <span className="chip chip-gold">Not sure what you need?</span>
                <h3 className="display mt-5 text-[1.9rem] leading-tight">
                  Get a transparent estimate <span className="serif-accent text-gold">in 30 seconds.</span>
                </h3>
                <p className="mt-3 text-[14.5px] text-mist">No email required. Turn it into a fixed, written quote when you're ready.</p>
              </div>
              <button type="button" onClick={() => scrollToId("estimator")} className="btn btn-gold shine relative shrink-0">
                Open the estimator <Icon name="arrow-down" className="h-3.5 w-3.5" />
              </button>
            </div>
          </Reveal>
        </div>
        <nav className="wx-shortcuts" aria-label="Project planning">
          {services.map(s=><Link key={s.id} to={"/services/"+s.id}><Icon name={s.icon} className="size-5"/>{s.title}<Icon name="arrow-up-right" className="size-4"/></Link>)}
          <Link to="/insights"><Icon name="book" className="size-5"/>Engineering notes<Icon name="arrow-up-right" className="size-4"/></Link>
        </nav>
        <section className="mt-16 border-t border-gold-300/20 pt-10" aria-labelledby="industry-guides">
          <h3 id="industry-guides" className="display text-4xl text-ivory md:text-5xl">Websites for <span className="serif-accent text-gold">your business</span></h3>
          <p className="mt-3 max-w-2xl text-sand">Find the right scope for your industry. Explore business website design, custom applications and project delivery across Delhi NCR.</p>
          <GuideCards items={solutions}/>
        </section>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Selected work                                                      */
/* ------------------------------------------------------------------ */
function FeatureRow({ project, index, total, flip }: { project: Project; index: number; total: number; flip: boolean }) {
  return (
    <article className="lux-card lux-hover group grid overflow-hidden lg:grid-cols-[1.15fr_0.85fr]">
      <Link
        to={`/work/${project.id}`}
        className={cn("relative block aspect-[16/11] overflow-hidden border-gold-300/10 lg:aspect-auto lg:min-h-[480px]", flip ? "lg:order-2 lg:border-l" : "lg:border-r")}
        aria-label={`${project.title} case study`}
      >
        <ProjectVisual project={project} />
        <div className="absolute bottom-4 left-4">
          <StatusPill status={project.status} />
        </div>
      </Link>
      <div className="flex flex-col p-7 md:p-10">
        <div className="flex items-center justify-between">
          <span className="label text-gold-400">{project.category}</span>
          <span className="font-mono text-[11px] text-smoke">
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </div>
        <h3 className="display mt-5 text-[2.4rem] leading-none md:text-[2.9rem]">{project.title}</h3>
        <p className="mt-3 text-[15px] font-medium text-gold-300/85">{project.subtitle}</p>
        <p className="mt-5 text-[15px] leading-relaxed text-mist">{project.summary}</p>
        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-gold-300/10 pt-7">
          {project.metrics.slice(0, 4).map((m) => (
            <div key={m.label}>
              <div className="display text-gold text-[1.9rem] leading-none">{m.value}</div>
              <div className="mt-1.5 text-[12px] text-smoke">{m.label}</div>
            </div>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap gap-1.5">
          {project.stack.slice(0, 6).map((t) => (
            <span key={t} className="rounded-md border border-gold-300/10 px-2 py-1 font-mono text-[10.5px] text-mist">
              {t}
            </span>
          ))}
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
          <ProjectLinks project={project} />
          <Link to={`/work/${project.id}`} className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-gold-200 transition-all hover:gap-3">
            Read the case study <Icon name="arrow" className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function SelectedWork() {
  const { collections } = useContent();
  const featured = collections.projects.filter((p) => p.featured);
  const list = (featured.length ? featured : collections.projects).slice(0, 4);
  const liveCount = collections.projects.filter((p) => p.liveUrl).length;
  return (
    <section className="relative border-y border-gold-300/[0.07] bg-ink-900/50 py-28 md:py-36">
      <div className="shell">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <SectionHeading
              align="left"
              index="02"
              eyebrow="Selected work"
              title={`${liveCount} live products.`}
              highlight="Every one of them clickable."
              description="Not mock-ups, not borrowed logos. Real products with real APIs, failure handling and measured performance — the standard we bring to every client build."
            />
          </Reveal>
          <Reveal delay={100}>
            <Button to="/work" variant="line" arrow>
              All work
            </Button>
          </Reveal>
        </div>

        <div className="mt-16 space-y-6">
          {list.slice(0, 2).map((p, i) => (
            <Reveal key={p.id}>
              <FeatureRow project={p} index={i} total={list.length} flip={i % 2 === 1} />
            </Reveal>
          ))}
        </div>
        {list.length > 2 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {list.slice(2).map((p, i) => (
              <Reveal key={p.id} delay={i * 90}>
                <ProjectCard project={p} />
              </Reveal>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Why us — proof, code, comparison, guarantees                       */
/* ------------------------------------------------------------------ */
function WhyUs() {
  const { collections } = useContent();

  return (
    <section className="relative py-28 md:py-36">
      <div className="shell">
        <Reveal>
          <SectionHeading
            index="03"
            eyebrow="Why WebXstudio"
            title="Agency-grade craft."
            highlight="Founder-level accountability."
            description="We sit between slow, expensive agencies and unpredictable freelancers: clean engineering, direct access to the person building it, and pricing a growing business can plan around."
          />
        </Reveal>

        <div className="mt-16 grid gap-px overflow-hidden rounded-[26px] border border-gold-300/10 bg-gold-300/10 md:grid-cols-2 lg:grid-cols-3">
          {collections.whyUs.map((w, i) => (
            <Reveal key={w.id} delay={(i % 3) * 70} className="h-full">
              <div className="why-cell group h-full bg-ink-950 p-8 transition-colors duration-500 hover:bg-ink-900">
                <div className="flex items-center justify-between">
                  <IconTile name={w.icon} className="transition duration-500 group-hover:-translate-y-0.5" />
                  <span className="font-mono text-[11px] text-smoke transition-colors duration-500 group-hover:text-gold-300">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-7 text-[18px] font-semibold text-ivory">{w.title}</h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-mist">{w.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={100}>
          <div className="mt-20">
            <p className="label mb-6 text-center">How we compare</p>
            <Comparison />
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {collections.guarantees.map((g) => (
              <div key={g.id} className="lux-inset flex items-start gap-4 rounded-2xl p-5 transition-colors duration-500 hover:border-gold-300/25 hover:bg-gold-300/[0.04]">
                <IconTile name={g.icon} size="sm" />
                <div>
                  <p className="text-[14.5px] font-semibold text-ivory">{g.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-mist">{g.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Process                                                            */
/* ------------------------------------------------------------------ */
function ProcessSection() {
  const { collections } = useContent();
  const pause = usePauseOffscreen();
  const steps = collections.process;
  return (
    <section ref={pause} className="relative border-y border-gold-300/[0.07] bg-ink-900/50 py-28 md:py-36">
      <div className="shell">
        <Reveal>
          <SectionHeading
            index="04"
            eyebrow="How we work"
            title="From first call to launch —"
            highlight="in writing, every step."
            description="Predictable deliverables, a live demo every week and a shared board you can check any time."
          />
        </Reveal>

        <div className="relative mt-20">
          {/* The rail draws itself in once the steps reveal, then a glint of light runs along it. */}
          <Reveal className="absolute top-[27px] right-[10%] left-[10%] hidden lg:block">
            <div className="process-rail h-px bg-gradient-to-r from-transparent via-gold-400/50 to-transparent" aria-hidden />
          </Reveal>
          <ol className="grid gap-10 lg:gap-6" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(190px, 1fr))` }}>
            {steps.map((s, i) => (
              <Reveal key={s.id} as="li" delay={i * 90} className="group relative text-left lg:text-center">
                <div className="flex items-center gap-4 lg:flex-col lg:gap-0">
                  <span className="relative z-[1] grid h-14 w-14 shrink-0 place-items-center rounded-full border border-gold-300/40 bg-ink-950 bg-[radial-gradient(circle_at_35%_30%,rgb(227_200_140/0.14),transparent_70%)] font-display text-[1.15rem] text-gold-200 shadow-[0_0_0_6px_rgba(8,7,6,1)] transition duration-500 group-hover:border-gold-200/80 group-hover:text-ivory group-hover:shadow-[0_0_0_6px_rgba(8,7,6,1),0_0_30px_rgba(212,173,102,0.45)]">
                    {s.step}
                  </span>
                  <span className="chip lg:mt-6">{s.duration}</span>
                </div>
                <h3 className="mt-5 text-[17px] font-semibold text-ivory">{s.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-mist lg:mx-auto lg:max-w-[230px]">{s.desc}</p>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal delay={120}>
          <div className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {collections.rhythm.map((r) => (
              <div key={r.id} className="lux-card lux-hover group p-6">
                <Icon name={r.icon} className="h-5 w-5 text-gold-300 transition duration-500 group-hover:-translate-y-0.5 group-hover:text-gold-200" />
                <p className="mt-4 text-[15px] font-semibold text-ivory">{r.title}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-mist">{r.desc}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Estimator                                                          */
/* ------------------------------------------------------------------ */
function EstimatorSection() {
  return (
    <section id="estimator" className="relative scroll-mt-28 py-28 md:py-36">
      <div className="shell">
        <Reveal>
          <SectionHeading
            index="05"
            eyebrow="Instant estimate"
            title="Know the ballpark"
            highlight="before you call."
            description="Most studios hide pricing behind a form. Tell us what you're building and see a transparent range and timeline — then turn it into a fixed quote."
          />
        </Reveal>
        <Reveal delay={120} className="mt-14">
          <Estimator />
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Founder                                                            */
/* ------------------------------------------------------------------ */
function FounderSection() {
  const { collections, settings } = useContent();
  const founder = collections.team[0];
  const pause = usePauseOffscreen();
  if (!founder) return null;
  const portraitRole = founder.role.replace(/\bLead Engineer\b/i, "Full Stack Developer");
  return (
    <section ref={pause} className="relative overflow-hidden border-y border-gold-300/[0.07] bg-ink-900/50 py-28 md:py-36">
      <div className="shell grid items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <Reveal>
          <div className="relative mx-auto w-full max-w-[420px]">
            {/* soft glow behind the portrait */}
            <div aria-hidden className="portrait-glow pointer-events-none absolute -inset-5 -z-10 rounded-[40px] bg-gold-400/10 blur-3xl" />
            <figure className="portrait-frame group relative aspect-[4/5] overflow-hidden rounded-[28px] bg-ink-850 shadow-2xl shadow-black/40 ring-1 ring-gold-300/15">
              {founder.photo ? (
                <Picture
                  src={founder.photo}
                  alt={`${founder.name}, ${portraitRole}`}
                  sizes="(min-width: 1024px) 460px, 90vw"
                  className="h-full w-full object-cover object-[50%_22%] transition duration-700 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="display text-gold grid h-full place-items-center text-[6rem]">{founder.initials}</div>
              )}
              {/* readability gradient */}
              <div className="absolute inset-x-0 bottom-0 z-[4] h-2/5 bg-gradient-to-t from-ink-950 via-ink-950/60 to-transparent" />
              {/* name plate */}
              <figcaption className="absolute inset-x-6 bottom-6 z-[5] flex flex-col gap-3">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="display text-[1.6rem] leading-none text-ivory">{founder.name}</p>
                    <p className="mt-1.5 text-[12.5px] font-medium tracking-wide text-gold-200">{portraitRole}</p>
                  </div>
                  <span className="chip shrink-0">
                    <Icon name="map-pin" className="h-3.5 w-3.5 text-gold-300" /> {founder.location ?? settings.city}
                  </span>
                </div>
                {founder.links?.length ? (
                  <div className="flex flex-wrap gap-2">
                    {founder.links.map((l) => (
                      <a
                        key={l.label}
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={l.label}
                        className="lux-glass grid h-10 w-10 place-items-center rounded-full text-parchment transition hover:scale-105 hover:text-gold-200"
                      >
                        <Icon name={l.label.toLowerCase() === "portfolio" ? "globe" : l.label.toLowerCase()} className="h-4 w-4" />
                      </a>
                    ))}
                  </div>
                ) : null}
              </figcaption>
            </figure>
            <Seal size={120} className="absolute -top-6 -right-6 hidden drop-shadow-lg sm:block" />
          </div>
        </Reveal>

        <div>
          <Reveal>
            <SectionHeading align="left" index="06" eyebrow="Meet the founder" title="The person who answers" highlight="is the person who builds." size="md" />
          </Reveal>
          <Reveal delay={60}>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3.5 py-1.5 text-[12px] font-medium text-emerald-200">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Available for new projects
              </span>
              {founder.focus ? <span className="chip">{founder.focus}</span> : null}
            </div>
          </Reveal>
          <Reveal delay={90}>
            <p className="mt-7 text-[16px] leading-relaxed text-sand">{founder.bio}</p>
          </Reveal>
          {founder.quote ? (
            <Reveal delay={150}>
              <blockquote className="relative mt-8 border-l border-gold-400/60 pl-6">
                <p className="display serif-accent text-[1.4rem] leading-snug text-gold-100">“{founder.quote}”</p>
              </blockquote>
            </Reveal>
          ) : null}
          {founder.credentials?.length ? (
            <Reveal delay={200}>
              <ul className="mt-9 grid gap-3 sm:grid-cols-2">
                {founder.credentials.map((c) => (
                  <li key={c.title} className="flex items-start gap-3">
                    <Icon name="award" className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                    <span>
                      <span className="block text-[13.5px] font-semibold text-parchment">{c.title}</span>
                      <span className="block text-[12px] text-smoke">
                        {c.org}
                        {c.year ? ` · ${c.year}` : ""}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ) : null}
          <Reveal delay={250}>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Button to="/book" arrow track="founder_book">
                Book a call with {founder.name.split(" ")[0]}
              </Button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                */
/* ------------------------------------------------------------------ */
function FaqSection({ index }: { index: string }) {
  return (
    <section className="relative py-28 md:py-36">
      <div className="shell">
        <Reveal>
          <SectionHeading
            index={index}
            eyebrow="Questions"
            title="Everything you'd ask"
            highlight="before starting."
            description="Full transparency protects both sides — including the question about trusting a young studio."
          />
        </Reveal>
        <Reveal delay={120} className="mt-14">
          <Faq limit={6} />
        </Reveal>
        <Reveal delay={160}>
          <p className="mt-10 text-center text-[14px] text-mist">
            Still curious?{" "}
            <Link to="/pricing" className="font-semibold text-gold-200 underline-offset-4 hover:underline">
              See every answer
            </Link>{" "}
            or{" "}
            <Link to="/contact" className="font-semibold text-gold-200 underline-offset-4 hover:underline">
              ask us directly
            </Link>
            .
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export default function HomeSections() {
  const { collections } = useContent();
  const hasTestimonials = collections.testimonials.length > 0;
  return (
    <>
      <ServicesSection />
      <SelectedWork />
      <WhyUs />
      <ProcessSection />
      <EstimatorSection />
      <FounderSection />
      <FoundingProgram />
      <Testimonials index="07" />
      <FaqSection index={hasTestimonials ? "08" : "07"} />
    </>
  );
}
