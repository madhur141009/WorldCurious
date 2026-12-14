import { useState } from "react";
import { ArrowUp, Check, ExternalLink } from "lucide-react";
import { FIELD_NOTE_TOPICS, STUDIO_CHAPTERS } from "@/data/showcaseData";
import { Marquee, Reveal, RevealTitle } from "@/components/motion";

const SOURCES = [
  { name: "NOAA Ocean Service", href: "https://oceanservice.noaa.gov/" },
  { name: "NASA Earth Observatory", href: "https://earthobservatory.nasa.gov/" },
  { name: "Global Forest Watch", href: "https://www.globalforestwatch.org/" },
  { name: "NSIDC · Snow & Ice", href: "https://nsidc.org/" },
  { name: "USGS · Volcanoes", href: "https://www.usgs.gov/programs/VHP" },
];

export function WorldFooter({ onJumpTo, onBackToTop, onOpenAtlas }: { onJumpTo: (id:string)=>void; onBackToTop:()=>void; onOpenAtlas:()=>void }) {
  const [saved, setSaved] = useState<string[]>(["Ocean circulation"]);
  const toggle = (topic:string) => setSaved(current => current.includes(topic) ? current.filter(t=>t!==topic) : [...current, topic]);
  const date = new Date().getFullYear();
  return <footer id="field-footer" className="relative z-20 overflow-hidden border-t border-white/10 bg-[#080b09] text-white">
    <Marquee items={["Ocean currents","Forest canopies","Dune drift","Aurora borealis","Crystal growth","One living planet"]} />
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-20">
      <div className="lg:col-span-5">
        <Reveal><span className="font-mono text-[9px] tracking-[.24em] text-[#c8ef74] uppercase">The field journal ends here</span></Reveal>
        <RevealTitle text="STAY CURIOUS" as="h2" className="mt-3 font-geometric text-[clamp(2.3rem,5.5vw,4.8rem)] font-extrabold tracking-[-.05em] text-white" />
        <Reveal delay={180}><p className="mt-3 max-w-md font-editorial text-2xl leading-snug text-[#c8ef74] italic">A small index is a beginning, not a boundary.</p></Reveal>
        <Reveal delay={260}><p className="mt-4 max-w-md text-sm leading-relaxed text-white/65">Choose a few threads you want to follow. Your reading list stays right here in this browser — no signup, account, or tracking.</p></Reveal>
        <Reveal delay={360}>
          <div className="mt-6 flex flex-wrap gap-2">{FIELD_NOTE_TOPICS.map(topic=>{const active=saved.includes(topic);return <button key={topic} type="button" aria-pressed={active} onClick={()=>toggle(topic)} className={`rounded-full border px-3 py-1.5 font-mono text-[9px] transition-colors ${active?"border-[#c8ef74]/65 bg-[#c8ef74]/10 text-[#d8f99b]":"border-white/15 text-white/55 hover:border-white/35 hover:text-white"}`}>{active?"✓ "+topic:"+ "+topic}</button>})}</div>
          <p aria-live="polite" className="mt-3 flex min-h-5 items-center gap-2 font-mono text-[9px] tracking-[.12em] text-white/45 uppercase"><Check className="h-3 w-3 text-[#c8ef74]"/>{saved.length ? `${saved.length} observations saved locally` : "Your field list is clear"}</p>
        </Reveal>
      </div>
      <nav aria-label="Explore chapters" className="lg:col-span-3">
        <h3 className="font-mono text-[9px] tracking-[.2em] text-white/45 uppercase">Explore again</h3>
        <ul className="mt-4 space-y-3">{STUDIO_CHAPTERS.map(ch=><li key={ch.id}><button type="button" onClick={()=>onJumpTo(ch.id)} className="group flex items-baseline gap-3 text-left text-sm text-white/70 transition-colors hover:text-white"><span className="font-mono text-[9px] text-[#c8ef74]/60">{ch.code}</span><span className="link-sweep">{ch.fieldLens}</span></button></li>)}</ul>
         <button type="button" onClick={onOpenAtlas} className="mt-5 inline-flex items-center gap-2 border-b border-[#9de6f0]/45 pb-1 text-left text-sm text-[#b5edf6] hover:text-white">Take the long 3D Field Atlas flight <ExternalLink className="h-3 w-3"/></button>
      </nav>
      <nav aria-label="Scientific references" className="lg:col-span-4">
        <h3 className="font-mono text-[9px] tracking-[.2em] text-white/45 uppercase">Further reading</h3>
        <p className="mt-2 text-xs leading-relaxed text-white/45">Start with the researchers, observatories, and public science services behind the phenomena.</p>
        <ul className="mt-4 space-y-3">{SOURCES.map(s=><li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 text-sm text-white/70 hover:text-white"><span className="link-sweep">{s.name}</span><ExternalLink className="h-3 w-3 text-white/35 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#c8ef74]"/></a></li>)}</ul>
      </nav>
    </div>
    <div aria-hidden="true" className="overflow-hidden px-3 pb-3 sm:px-6"><p className="field-footer-wordmark text-center font-geometric leading-[.82] font-bold tracking-[-.05em] whitespace-nowrap select-none">WORLD/MOTION</p></div>
    <div className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-5 font-mono text-[9px] tracking-[.14em] text-white/45 uppercase sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12"><span>© {date} World / Motion · A field journal for Earth</span><span>Photo credits: Francesco Ungaro · Jonathan Cooper · Nothing Ahead / Pexels</span><button type="button" onClick={onBackToTop} className="group inline-flex w-fit items-center gap-2 text-white/75 hover:text-[#c8ef74]">Back to top <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 transition-transform group-hover:-translate-y-0.5"><ArrowUp className="h-3.5 w-3.5"/></span></button></div></div>
  </footer>;
}
