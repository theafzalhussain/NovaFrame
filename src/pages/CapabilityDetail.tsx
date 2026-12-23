import { GuideCards } from "../components/GuideCards";
import SampleGallery from "../components/SampleGallery";
import Offers from "../components/Offers";
import {offers} from "../data/offers";
import { solutions } from "../data/solutions";
import Faq from "../components/Faq";
import { Icon } from "../components/Icons";
import ProjectCard from "../components/ProjectCard";
import { Button, IconTile, PageHero, Reveal, SectionHeading } from "../components/ui";
import type { Project, Service } from "../data/types";
import { useContent } from "../lib/content";
import { Link, scrollToId } from "../lib/router";

const CATEGORY_HINTS: Record<string, string[]> = {
  web: ["web", "website", "e-commerce", "web app"],
  backend: ["e-commerce", "web app", "pwa"],
  app: ["pwa", "app", "ai"],
  design: ["website", "web app", "e-commerce", "pwa"],
  seo: ["pwa", "e-commerce", "web app"],
  video: [],
};

function relatedProjects(service: Service, projects: Project[]) {
  const stack = new Set(service.stack.map((s) => s.toLowerCase()));
  const hints = CATEGORY_HINTS[service.id] ?? [];
  return projects
    .map((p) => ({
      p,
      score:
        p.stack.filter((t) => stack.has(t.toLowerCase())).length * 2 +
        (hints.includes(p.category.toLowerCase()) ? 3 : 0) +
        (p.featured ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.p);
}

export default function CapabilityDetail({ service }: { service: Service }) {
  const { collections, settings } = useContent();
  const special = offers.find(o=>o.id===service.id);
  const invite=service.id==="digital-invitations";
  const related = special ? [] : relatedProjects(service, collections.projects);
  const reading: Record<string, string[]> = {
    web: ["what-production-ready-actually-means", "a-news-feed-that-never-goes-blank"],
    app: ["pwa-that-survives-its-api"],
    backend: ["a-cache-that-is-allowed-to-fail"],
  };
  const notes = collections.insights.filter(article => reading[service.id]?.includes(article.id));
  const others = collections.services.filter((s) => s.id !== service.id);

  return (
    <>
      <PageHero
        eyebrow={`Service · ${service.title}`}
        title={service.id==="web"?"Custom website development":invite?"Premium Digital Invitation Card":special?"Digital Marketing Services":service.tagline.split(" ").slice(0, -2).join(" ")}
        highlight={service.id==="web"?`in ${settings.city}`:invite?"& Video Design":special?"in Delhi":service.tagline.split(" ").slice(-2).join(" ")}
        description={service.short}
        aside={
          <div className="lux-card gold-edge overflow-hidden p-7 wx-summary">
            <svg className="wx-etch" viewBox="0 0 240 180" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth=".7">
              {Array.from({length:32},(_,i)=> invite ?
                <ellipse key={i} cx="148" cy="52" rx="34" ry="91" transform={`rotate(${i*5.625} 148 52)`} /> :
                <path key={i} d={`M5 ${90-i*2} C92 ${-100+i*6} 118 ${230-i*6} 250 ${45+i*3}`} />)}
            </svg>
            <IconTile name={service.icon} size="lg" />
            <p className="label mt-7">Starting at</p>
            <p className="display text-gold mt-2 text-[2rem] leading-tight break-words">{service.startingAt}</p>
            {!special && <Link to="/pricing" className="wx-action mt-3">Project packages ₹7,000–₹25,000 <Icon name="arrow-up-right" className="size-4"/></Link>}
            <dl className="mt-6 space-y-3 border-t border-gold-300/10 pt-5 text-[13.5px]">
              <div className="flex justify-between gap-4">
                <dt className="text-mist">Timeline</dt>
                <dd className="font-semibold text-parchment">{service.timeline}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-mist">Payment</dt>
                <dd className="font-semibold text-parchment">{special ? "Per "+special.unit : "Per milestone"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-mist">{special ? "Delivery" : "Support"}</dt>
                <dd className="font-semibold text-parchment">{special ? "Digital" : "30 days included"}</dd>
              </div>
            </dl>
            <p className="mt-5 text-[12.5px] leading-relaxed text-smoke">{service.deliverable}</p>
            {special && <button className="wx-action mt-3" onClick={()=>scrollToId(service.id)}>Compare all three plans <Icon name="arrow-down" className="size-4"/></button>}
          </div>
        }
      >
        {special && <div className="w-full text-gold-200">{service.tagline}</div>}
        {invite && <div className="w-full text-sm text-sand">Premium E-Invites · Animated Invitations · Invitation Videos</div>}
        <Button to={`/contact?service=${encodeURIComponent(service.title)}`} arrow track={`service_start_${service.id}`}>
          {special ? "Request a quote" : "Start a "+service.title.toLowerCase()+" project"}
        </Button>
        <Button to={special ? "/book?topic="+encodeURIComponent(special.title) : "/book"} variant="line">
          Book a free call
        </Button>
        {special && <button className="wx-action" onClick={()=>scrollToId("concepts")}>View designs <Icon name="arrow-down" className="size-4"/></button>}
      </PageHero>

      {special && <SampleGallery invite={invite} />}
      <section className="py-20 md:py-28">
        <div className="shell">
          {(service.id === "app" || service.id === "video") && (
            <section className="mb-16 max-w-3xl space-y-5 leading-relaxed text-sand">
              {service.id === "app" ? (
                <>
                  <h2 className="display text-3xl text-ivory">Does your app need to work offline?</h2>
                  <p>List the actions that must work without a signal. Reading a saved catalogue is different from placing an order. For an order, the app needs to show what is pending and wait for the server before confirming it.</p>
                  <p>Tell us which devices your customers use and whether they need an app store download. We can use those details to compare a progressive web app with a mobile build.</p>
                </>
              ) : (
                <>
                  <h2 className="display text-3xl text-ivory">What should the first cut show?</h2>
                  <p>For a product demo, choose one task and share a recording of the steps. For a launch film, start with the problem a customer recognises and show the result before explaining the features.</p>
                  <p>Include your target platform, duration and available footage. A vertical reel needs different framing and caption placement from a widescreen website video.</p>
                </>
              )}
              <Link to="/pricing" className="wx-action">Review packages and project costs</Link>
            </section>
          )}
          {["web","design","backend","app"].includes(service.id) && (
            <nav className="mb-12" aria-label="Project guides">
              <GuideCards items={solutions.filter(item => service.id === "web" || item.service === service.id || (service.id==="app" && item.slug==="custom-web-apps") || (service.id==="design" && item.slug==="small-business"))}/>
            </nav>
          )}
          {notes.length > 0 && (
            <nav aria-label="Related studio articles" className="mb-12 space-y-3">
              <h2 className="eyebrow">From the engineering team</h2>
              {notes.map(note => <Link key={note.id} className="wx-action mr-3 mb-2" to={`/insights/${note.id}`}>{note.title}</Link>)}
            </nav>
          )}
          {(service.id === "seo" || service.id === "digital-marketing") && (
            <section className="mb-16 max-w-3xl space-y-5 text-sand leading-relaxed">
              {service.id === "seo" ? <>
                <h2 className="display text-3xl text-ivory">Local SEO services for businesses in {settings.city}</h2>
                <p>Start with the service a customer would ask for, even if they have never heard of your brand. We review the pages Google can reach, match searches to the right service, and check how easy it is to call or book on a phone.</p>
                <p>For a business serving customers in person, we check the service area, opening hours and contact details against your public business profile. We compare enquiries from local searches with visits from people already looking for your name.</p>
                {others.some(s=>s.id==="digital-marketing") && <Link className="wx-action" to="/services/digital-marketing">Compare paid campaigns with organic search</Link>}
              </> : <>
                <h2 className="display text-3xl text-ivory">From raw clips to published reels</h2>
                <p>Send product photos, short clips and brand guidelines. We prepare edits and captions for approval, then schedule the finished posts across Instagram and Facebook. You keep control of your accounts and ad budget.</p>
                {others.some(s=>s.id==="seo") && <Link className="wx-action" to="/services/seo">Explore SEO for ongoing search visibility</Link>}
              </>}
              <p><Link className="wx-action" to="/pricing">Compare development, marketing and invitation prices</Link></p>
            </section>
          )}
          {(service.id === "web" || service.id === "design") && (
            <section className="mb-16 max-w-3xl space-y-5 text-sand leading-relaxed">
              <h2 className="display text-3xl text-ivory">
                {service.id === "web" ? "Affordable website development for your business" : "What should your visitors do first?"}
              </h2>
              {service.id === "web" ? (
                <>
                  <p>For a local service business, start with your offer, examples of your work and an easy way to request a quote. If customers need accounts, bookings or a dashboard, scope those workflows as a web app.</p>
                  <p>For an online store, list your product variants, payment methods and return rules before choosing a platform. These decisions shape the catalogue, checkout and order management.</p>
                  {collections.projects.some(p => p.id === "eshopper") && <p><Link className="wx-action" to="/work/eshopper">See how eShopper handles a fashion order</Link></p>}
                </>
              ) : (
                <p>For a service website, we map the route from a visitor’s first question to a completed enquiry. For a store, we start with product comparison and checkout. A mobile prototype lets you review these decisions before development.</p>
              )}
              <p>Website plans start at ₹7,000 with a standard domain for one year. Complete includes hosting, SEO and post-launch support for ₹25,000.</p>
              <p>Planning a project in {settings.city}? <Link className="wx-action" to="/pricing">Compare packages and estimate your budget</Link>.</p>
            </section>
          )}
          <Reveal>
            <SectionHeading align="left" index="01" eyebrow="What's included" title="Scoped in writing," highlight="delivered in full." size="md" />
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {service.items.map((it, i) => (
              <Reveal key={it.title} delay={(i % 3) * 70}>
                <Link to={"/contact?service="+encodeURIComponent(service.title)+"&feature="+encodeURIComponent(it.title)} className="lux-card lux-hover block h-full p-7">
                  <span className="font-mono text-[11px] text-gold-500">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 text-[18px] font-semibold text-ivory">{it.title}</h3>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-mist">{it.desc}</p>
                  <span className="wx-link mt-3">Enquire about this <Icon name="arrow-up-right" className="size-4"/></span>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal delay={120}>
            <div className="mt-10 flex flex-wrap items-center gap-2.5">
              <span className="label mr-2">Core stack</span>
              {service.stack.map((t) => (
                <span key={t} className="chip chip-gold">
                  {t}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {special && <Offers id={service.id} />}
      {related.length ? (
        <section className="border-y border-gold-300/[0.07] bg-ink-900/50 py-20 md:py-28">
          <div className="shell">
            <Reveal>
              <SectionHeading align="left" index="02" eyebrow="Proof" title="Built with the same" highlight="hands and stack." size="md" />
            </Reveal>
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 80}>
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {special ? <section className="shell pb-24">
        <h2 className="display mb-8 text-4xl">Frequently asked questions</h2>
        {service.questions?.map(q=><details key={q.title} className="wx-faq lux-card">
          <summary className="cursor-pointer text-lg text-gold-200">{q.title}</summary>
          <p className="mt-4 max-w-3xl leading-relaxed text-sand">{q.desc}</p></details>)}
        <Link className="btn btn-gold mt-8" to={"/contact?service="+encodeURIComponent(service.title)}>Get a custom quote</Link>
      </section> : <section className="py-20 md:py-28">
        <div className="shell grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <div>
              <SectionHeading align="left" index="03" eyebrow="How it runs" title="Five steps," highlight="zero guesswork." size="md" />
              <ol className="mt-10 space-y-6">
                {collections.process.map((s) => (
                  <li key={s.id} className="flex gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold-300/30 font-display text-[0.95rem] text-gold-200">
                      {s.step}
                    </span>
                    <div>
                      <p className="text-[15px] font-semibold text-ivory">
                        {s.title} <span className="ml-2 font-mono text-[10.5px] font-normal text-smoke">{s.duration}</span>
                      </p>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-mist">{s.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div>
              <p className="label mb-4">Common questions</p>
              <Faq limit={5} />
            </div>
          </Reveal>
        </div>
      </section>}

      <section className="pb-24">
        <div className="shell">
          <Reveal>
            <div className="lux-card p-8 md:p-10">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="label">Explore other services</p>
                  <div className="wx-shortcuts">
                    {others.map((s) => (
                      <Link key={s.id} to={`/services/${s.id}`} className="group">
                        <Icon name={s.icon} className="h-3.5 w-3.5 text-gold-300" /> {s.title}<Icon name="arrow-up-right" className="size-4"/>
                      </Link>
                    ))}
                  </div>
                </div>
                <Button href={`mailto:${settings.email}?subject=${encodeURIComponent(`${service.title} enquiry`)}`} variant="line" icon="mail">
                  Email the founder
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
