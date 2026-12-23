import {useContent} from "../lib/content";
import {Icon} from "./Icons";
import {offers,money} from "../data/offers";
import {Link} from "../lib/router";
import { Reveal } from "./ui";
export default function Offers({id}:{id?:string}){
 const {collections}=useContent();
 return <>{offers.filter(o=>!id || o.id===id).map(o=>
  <section key={o.id} id={o.id} className="shell scroll-mt-28 pb-24">
    <p className="eyebrow">{o.unit==="month"?"Monthly plans":"One-time design fees"}</p>
    <h2 className="display mt-4 text-4xl md:text-6xl">{o.title}</h2>
    <p className="mt-5 max-w-3xl leading-relaxed text-sand">{o.note}</p>
    <div className="mt-9 grid gap-5 lg:grid-cols-3">{o.plans.map((p,i)=>
      <Reveal as="article" key={p.key} delay={i * 90} className={'lux-card wx-plan flex flex-col p-7 '+(i===1?'gold-edge wx-featured':'')}>
        <div className="wx-level"><span>0{i+1} &nbsp; / &nbsp; 03</span><span>{["Essential","Recommended","Complete"][i]}</span></div>
        <h3 className="display text-3xl">{p.name}</h3>
        <div className="mt-6"><span className="display text-gold text-5xl">{money(p.price)}</span> <span className="text-sm text-sand">/ {o.unit}</span></div>
        <ul className="my-7 space-y-4 border-t border-gold-300/20 pt-6 text-sm text-sand">{p.features.map(f=><li key={f} className="flex gap-3"><span aria-hidden className="wx-tick"><Icon name="check" className="size-3"/></span>{f}</li>)}</ul>
        <Link className={'btn mt-auto shine '+(i===1?'btn-gold':'btn-line')} to={'/contact?offer='+p.key}>Choose {p.name} <Icon name="arrow" className="size-4"/></Link>
      </Reveal>)}</div>
    {!id && collections.services.some(s=>s.id===o.id) && <Link className="wx-action mt-6" to={'/services/'+o.id}>Explore {o.title} <Icon name="arrow-up-right" className="size-4"/></Link>}
  </section>)}</>
}
