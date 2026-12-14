import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { REAL_WORLD_TOPICS, STUDIO_CHAPTERS } from "@/data/showcaseData";

interface Props { onClose: () => void; onJumpTo: (id: string) => void; onOpenAtlas: () => void; }

const NOTE_COPY: Record<string, string> = {
  "gravity-hero": "Drag the phenomena and feel how gravity, motion, and chance shape a moving system.",
  "portal-zoom": "A seasonal wind reversal carries moisture inland and changes the weather across regions.",
  "exploded-hardware": "Follow a stratovolcano from an ash-filled crater to the magma and older crust below.",
  "saas-bento": "Trace the exchanges of heat and water that move through connected ocean basins.",
  "particle-morph": "Four natural patterns form from repetition: gyres, cyclones, genetic helices, and mineral lattices.",
  "spatial-gallery": "Move between field photographs and notice the forces that shape each landscape.",
  "holo-passes": "Explore how crystal geometry, material, and light create colour and double refraction.",
};

export function WorldIndexModal({ onClose, onJumpTo, onOpenAtlas }: Props) {
  return (
    <div role="presentation" onMouseDown={onClose} className="fixed inset-0 z-[70] flex items-center justify-center bg-[#030710]/85 p-4 backdrop-blur-xl sm:p-8">
      <section role="dialog" aria-modal="true" aria-label="World in Motion field index" onMouseDown={e => e.stopPropagation()} className="flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0b1115] text-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-white/10 p-5 sm:p-7">
          <div><p className="font-mono text-[9px] tracking-[.22em] text-[#c8ef74] uppercase">World in Motion / 7 field notes</p><h2 className="mt-1 font-geometric text-2xl font-bold sm:text-3xl">A small index of the living world.</h2><p className="mt-2 max-w-xl text-sm text-white/60">Choose a phenomenon to move through its interactive study.</p></div>
          <button type="button" onClick={onClose} aria-label="Close field index" className="rounded-full border border-white/20 p-2 text-white/65 hover:text-white"><X className="h-4 w-4" /></button>
        </div>
        <div className="grid grid-cols-1 gap-2 overflow-y-auto p-4 sm:grid-cols-2 sm:p-6">
          {STUDIO_CHAPTERS.map(ch => <button key={ch.id} type="button" onClick={() => { onJumpTo(ch.id); onClose(); }} className="group rounded-xl border border-white/10 bg-white/[.025] p-4 text-left transition-colors hover:border-[#c8ef74]/40 hover:bg-[#c8ef74]/[.05]">
            <div className="flex items-center justify-between gap-2"><span className="font-mono text-[10px] text-[#c8ef74]">{ch.code} / {ch.label}</span><ArrowRight className="h-3.5 w-3.5 text-white/40 transition-all group-hover:translate-x-1 group-hover:text-[#c8ef74]" /></div>
            <h3 className="mt-2 font-geometric text-base font-bold text-white">{ch.fieldLens}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-white/60">{NOTE_COPY[ch.id]}</p>
            <p className="mt-3 font-mono text-[9px] tracking-wider text-white/35 uppercase">Interactive study · {ch.effectTag}</p>
          </button>)}
        </div>
        <div className="border-t border-white/10 px-5 py-4 sm:px-7"><p className="font-mono text-[9px] tracking-[.18em] text-white/40 uppercase">Quick phenomena</p><div className="mt-2 flex flex-wrap gap-2">{REAL_WORLD_TOPICS.slice(0,8).map(topic=><span key={topic} className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-white/60">{topic}</span>)}</div></div>
        <button type="button" onClick={() => { onClose(); onOpenAtlas(); }} className="group flex w-full items-center justify-between gap-3 border-t border-white/10 px-5 py-4 text-left text-sm text-white/75 transition-colors hover:text-[#9de6f0] sm:px-7"><span>Want a longer journey? Open the 3D Field Atlas</span><ArrowUpRight className="h-4 w-4" /></button>
      </section>
    </div>
  );
}
