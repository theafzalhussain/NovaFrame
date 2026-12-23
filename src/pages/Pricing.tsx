import Offers from "../components/Offers";
import Comparison from "../components/Comparison";
import Estimator from "../components/Estimator";
import Faq from "../components/Faq";
import { Icon } from "../components/Icons";
import { Button, IconTile, PageHero, Reveal, SectionHeading } from "../components/ui";
import { useContent } from "../lib/content";
import { usePauseOffscreen } from "../lib/onscreen";
import { scrollToId } from "../lib/router";
import { cn } from "../utils/cn";

export default function Pricing() {
  const { collections } = useContent();
  const plansRef = usePauseOffscreen(); // "Recommended" animated border only runs while visible

  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Development & project packages."
        highlight="₹7,000 to ₹25,000."
        description="Website, app, SaaS, backend, SEO and other development project packages have one-time fees. Marketing is billed monthly and invitations are priced per occasion. We agree on deliverables and milestone payments in writing before work begins."
      >
        <button type="button" onClick={() => scrollToId("estimator")} className="btn btn-gold shine">
          Estimate my project <Icon name="arrow-down" className="h-3.5 w-3.5" />
        </button>
        <button className="btn btn-line" onClick={()=>scrollToId("digital-marketing")}>Marketing plans</button>
        <button className="btn btn-line" onClick={()=>scrollToId("digital-invitations")}>Invitation prices</button>
        <Button to="/book" variant="line">
          Talk to the founder
        </Button>
      </PageHero>

      <div className="shell mb-12">
        <div className="lux-inset rounded-2xl p-6 text-sm leading-relaxed text-sand">
          <strong className="text-gold-100">Your first domain is included.</strong> Every website plan covers one available standard domain for the first year.
          Complete includes one year of standard hosting. Hosting on other plans, renewals, premium domains, ad spend and third-party fees are separate.
          We confirm any external costs before you decide.
        </div>
      </div>

      <section ref={plansRef} className="pb-24">
        <div className="shell grid gap-6 lg:grid-cols-3">
          {collections.packages.map((pkg, i) => (
            <Reveal key={pkg.id} delay={i * 90}>
              <article className={cn("lux-card relative flex h-full flex-col p-6 md:p-8 lg:px-6 xl:px-8", pkg.best && "gold-orbit bg-gradient-to-b from-gold-400/[0.08] to-transparent")}>
                {pkg.best ? (
                  <span className="mb-4 inline-flex w-fit rounded-full bg-gradient-to-b from-gold-200 to-gold-500 px-3.5 py-1 font-mono text-[10px] font-medium tracking-[0.16em] text-ink-950 uppercase shadow-lg shadow-black/40">
                    Recommended
                  </span>
                ) : (
                  <span className="mb-4 inline-flex w-fit py-1 font-mono text-[10px] font-medium tracking-[0.16em] text-gold-200 uppercase">
                    {pkg.id === "launch" ? "Essentials" : pkg.id === "scale" ? "Complete scope" : "Project plan"}
                  </span>
                )}
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <h2 className="display text-[2rem]">{pkg.name}</h2>
                  <span className="chip">{pkg.timeline}</span>
                </div>
                <p className="mt-2 lg:min-h-[3.25em] text-[13.5px] font-medium text-gold-300/85">{pkg.idealFor}</p>
                <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="display text-gold text-[2.6rem] leading-none sm:text-[3rem]">{pkg.price}</span>
                  {pkg.usd && <span className="text-[13px] text-mist">{pkg.usd}</span>}
                </div>
                <p className="mt-2 font-mono text-[10.5px] tracking-[0.16em] text-smoke uppercase">{pkg.suffix}</p>
                <p className="mt-5 lg:min-h-[5em] text-[14.5px] leading-relaxed text-mist">{pkg.desc}</p>
                <ul className="mt-5 space-y-3 border-t border-gold-300/10 pt-5">
                  {pkg.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-[14px] text-parchment">
                      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" strokeWidth={2.2} />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-9">
                  <Button
                    to={`/contact?plan=${encodeURIComponent(pkg.id)}`}
                    variant={pkg.best ? "gold" : "line"}
                    arrow
                    className="w-full"
                    track={`pricing_${pkg.id}`}
                  >
                    {`Start with ${pkg.name}`}
                  </Button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="shell mt-6 text-center text-[12.5px] text-smoke">
          Features depend on the selected service and agreed scope; the project fee never exceeds ₹25,000. Prices exclude applicable GST and separate third-party costs. International projects are quoted in USD.
        </p>
      </section>

      <Offers />
      <section id="estimator" className="scroll-mt-28 border-y border-gold-300/[0.07] bg-ink-900/50 py-24 md:py-32">
        <div className="shell">
          <Reveal>
            <SectionHeading index="01" eyebrow="Instant estimate" title="Your project," highlight="priced in seconds." />
          </Reveal>
          <Reveal delay={100} className="mt-14">
            <Estimator />
          </Reveal>
        </div>
      </section>

      <section className="py-24 md:py-32">
        <div className="shell">
          <Reveal>
            <SectionHeading index="02" eyebrow="Always included" title="What every engagement" highlight="comes with." />
          </Reveal>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {collections.guarantees.map((g, i) => (
              <Reveal key={g.id} delay={(i % 3) * 70}>
                <div className="lux-card flex h-full items-start gap-4 p-6">
                  <IconTile name={g.icon} size="sm" />
                  <div>
                    <p className="text-[15px] font-semibold text-ivory">{g.title}</p>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-mist">{g.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={100}>
            <div className="mt-16">
              <p className="label mb-6 text-center">How we compare</p>
              <Comparison />
            </div>
          </Reveal>
        </div>
      </section>

      <section id="faq" className="scroll-mt-28 border-t border-gold-300/[0.07] py-24 md:py-32">
        <div className="shell">
          <Reveal>
            <SectionHeading index="03" eyebrow="Questions" title="Every answer," highlight="in one place." />
          </Reveal>
          <Reveal delay={100} className="mt-14">
            <Faq />
          </Reveal>
        </div>
      </section>
    </>
  );
}
