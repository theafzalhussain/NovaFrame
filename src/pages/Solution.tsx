import { GuideCards } from "../components/GuideCards";
import type { SiteContent } from "../data/types";
import { relatedSolutions, type Solution } from "../data/solutions";
import { Icon } from "../components/Icons";
import { Link } from "../lib/navigation";
import type { Ref } from "react";

// Shared by the Express renderer and client router. Standard anchors also work without JS.
export default function SolutionPage({ page, content, reveal }: {page: Solution; content: SiteContent; reveal?: Ref<HTMLElement>}) {
  const service = content.collections.services.find(s => s.id === page.service);
  const project = content.collections.projects.find(p => p.id === page.project);
  const contact = service ? "/contact?service=" + encodeURIComponent(service.title) + "&solution=" + page.slug : "/contact?solution=" + page.slug;
  return <article className="shell relative pt-40 pb-24 md:pt-48">
    <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-gold-200"><Link to="/">Home</Link> / <Link to="/services">Services</Link> / <span aria-current="page" className="text-sand">{page.name}</span></nav>
    <p className="eyebrow mt-10">{content.settings.name} · {content.settings.city}</p>
    <h1 className="reveal-now display mt-6 max-w-4xl text-[2.65rem] leading-[1.04] sm:text-6xl md:text-[4.6rem]">{page.name} <span className="serif-accent text-gold">{page.accent}</span></h1>
    <p className="mt-7 max-w-2xl text-lg leading-relaxed text-sand">{page.lead}</p>
    <p className="mt-5 text-sm text-gold-200">Projects ₹7,000–₹25,000 · First-year standard domain included for website builds</p>
    <div className="mt-9 flex flex-wrap gap-4"><Link className="btn btn-gold shine" to={contact}>{page.action}<Icon name="arrow" className="size-4"/></Link><Link className="btn btn-line" to="/pricing#estimator">Estimate project cost</Link></div>
    <div className="mt-16 grid gap-5 md:grid-cols-3">
      {page.stages.map(([title,body], i) => <section ref={reveal} key={title} style={{ animationDelay: `${i * 55}ms` }} className="reveal lux-card wx-summary p-6 md:p-8">
        <h2 className="display text-3xl">{title}</h2>
        <p className="mt-4 leading-relaxed text-sand">{body}</p>
      </section>)}
    </div>
    <section className="mt-16 max-w-3xl"><h2 className="display text-3xl">{page.question}</h2><p className="mt-4 leading-relaxed text-sand">{page.answer}</p>
      <div className="wx-shortcuts">
        {project ? <Link to={'/work/'+project.id}>Explore {project.title}</Link> : <Link to="/work">Explore our work</Link>}
        {service && <Link to={'/services/'+service.id}>{service.title} services</Link>}
        <Link to="/book">Book a free call</Link>
      </div>
    </section>
    <section aria-labelledby="related-guides" className="mt-16 border-t border-gold-300/20 pt-10">
      <h2 id="related-guides" className="display text-3xl">Explore related solutions</h2>
      <nav aria-label="Related solutions"><GuideCards items={relatedSolutions(page.slug)}/></nav>
    </section>
    <div className="lux-card gold-edge mt-12 flex flex-col items-start gap-6 p-7 md:flex-row md:items-center md:justify-between md:p-10">
      <div><h2 className="display text-3xl">Let's scope your project.</h2><p className="mt-2 max-w-xl text-sand">Share your requirements and get a written project quote.</p></div>
      <Link className="btn btn-gold" to={contact}>Request a quote <Icon name="arrow" className="size-4"/></Link>
    </div>
  </article>;
}
