import {useRef,useState} from "react";
import {Icon} from "./Icons";
import {Link} from "../lib/router";
import { Reveal } from "./ui";
const samples = [
  ["Wedding","Meher & Kabir","12 • 02 • 2027","emerald"],
  ["Save the date","The Haldi","Aanya & Dev","amber"],
  ["Reception","Noor & Zain","An evening in Delhi","rose"],
  ["Social carousel","Slow mornings","Roast No. 04","amber"],
  ["Reel cover","In motion","Studio sessions","emerald"],
  ["Meta ad","The linen edit","Summer collection","rose"]
];
export default function SampleGallery({invite}:{invite:boolean}) {
  const modal=useRef<HTMLDialogElement>(null);
  const [index,select]=useState(0);
  const collection=samples.slice(invite?0:3,invite?3:6);
  const request=(title:string)=>"/contact?service="+encodeURIComponent(invite?"Digital Invitation Design":"Digital Marketing")+"&sample="+encodeURIComponent(title);
  const artwork=(i:number)=>{
    const [label,title,detail,tone]=collection[i];
    return (
          <div className="relative isolate flex aspect-[4/5] flex-col items-center justify-center overflow-hidden p-6 text-center" style={{background: ["radial-gradient(ellipse at top,#225850,#072526)","linear-gradient(140deg,#ffdf95,#db8728)","radial-gradient(ellipse at bottom,#602b43,#301327)"][["emerald","amber","rose"].indexOf(tone)],color:tone==="amber"?"#4a210d":"#ffe4b1"}}>
            <svg aria-hidden="true" viewBox="0 0 320 400" className="absolute inset-0 -z-10 h-full w-full transition-transform duration-700 motion-safe:group-hover:scale-105" fill="none" stroke="currentColor" strokeWidth=".7">
              <rect x="14" y="14" width="292" height="372" rx={i===1?140:1}/>
              {!invite && <g opacity=".67">
                {Array.from({length:20},(_,j)=>i===0?<circle key={j} cx="248" cy="8" r={12+j*7}/>:i===1?<path key={j} d={`M0 ${10+j*5} Q180 ${200-j*8} 320 ${40+j*5} M0 ${360-j*5} Q180 ${400-j*4} 320 ${285+j*5}`}/>:<rect key={j} x={-66+j*6} y={-64+j*3} width="190" height="160" rx="75" transform="rotate(-22 80 80)"/>)}
                {i!==1 && <g transform="translate(0 400) scale(1 -1)">{Array.from({length:20},(_,j)=><circle key={j} cx="55" cy="0" r={12+j*7}/>)}</g>}
              </g>}
              {invite && [0,1].map(j=><g key={j} transform={`translate(160 ${j?398:2}) rotate(${j*180})`} opacity=".72">
                {Array.from({length:23},(_,k)=><ellipse key={k} cy="56" rx={i===0?13:i===1?27:39} ry="54" transform={`rotate(${(k-11)*9})`} />)}
                <circle r="65"/><circle r="70"/>
              </g>)}
            </svg>
            <p className="text-[10px] uppercase tracking-[.25em]">{label}</p>
            <p className="my-4 font-display text-[clamp(1.9rem,3.2vw,3.6rem)] leading-none" style={{fontFamily:"Fraunces,Georgia,serif",fontStyle:invite?"italic":"normal"}}>{title}</p>
            <p className="text-xs tracking-widest">{detail}</p>
          </div>
    )
  }
  return <section id="concepts" className="shell scroll-mt-32 py-16">
    <p className="eyebrow">Portfolio · Concept samples</p>
    <h2 className="display mt-4 text-4xl md:text-5xl">{invite?"Invitation designs":"Social media creative"}</h2>
    <div className="mt-9 grid gap-6 md:grid-cols-3">
      {collection.map(([label,title],i)=>
        <Reveal as="article" key={title} delay={i * 90} className="wx-print">
          <button type="button" className="group relative block w-full overflow-hidden rounded-xl" aria-label={"Preview "+title} aria-haspopup="dialog" onClick={()=>{select(i);modal.current?.showModal()}}>
            {artwork(i)}
            <span className="wx-lens"><Icon name="plus" className="size-4"/></span>
          </button>
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-3">
            <span className="text-sm text-sand">{label}</span>
            <Link className="wx-action" to={request(title)}>Request this style <Icon name="arrow-up-right" className="size-4"/></Link>
          </div>
        </Reveal>)}
    </div>
    <dialog ref={modal} aria-label="Design preview" className="wx-viewer" onClick={e=>{if(e.target===e.currentTarget)modal.current?.close()}} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight")select((index+(e.key==="ArrowRight"?1:2))%3)}}>
      <div className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <p aria-live="polite" className="text-sm">0{index+1} / 03 · {collection[index][1]}</p>
          <button type="button" className="btn btn-line btn-icon" aria-label="Close preview" onClick={()=>modal.current?.close()}><Icon name="close" className="size-4"/></button>
        </div>
        {artwork(index)}
        <div className="mt-4 flex items-center justify-between gap-1">
          <button className="btn btn-icon btn-line" aria-label="Previous design" onClick={()=>select((index+2)%3)}><Icon name="arrow-left" className="size-4"/></button>
          <Link className="btn btn-gold btn-sm" to={request(collection[index][1])}>Request this style</Link>
          <button className="btn btn-icon btn-line" aria-label="Next design" onClick={()=>select((index+1)%3)}><Icon name="arrow" className="size-4"/></button>
        </div>
      </div>
    </dialog>
  </section>
}
