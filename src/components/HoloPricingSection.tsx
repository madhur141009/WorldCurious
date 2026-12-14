import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Sparkles, X } from "lucide-react";
import { MATERIAL_STUDIES, type MaterialStudy } from "@/data/showcaseData";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const MineralCard: React.FC<{
  study: MaterialStudy;
  reduced: boolean;
  onSelect: (study: MaterialStudy) => void;
}> = ({ study, reduced, onSelect }) => {
  const move = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - y) * 12).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * 17).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
    el.style.setProperty("--holo-o", "1");
  };
  const leave = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
    e.currentTarget.style.setProperty("--holo-o", "0");
  };

  return (
    <button
      type="button"
      onPointerMove={move}
      onPointerLeave={leave}
      onClick={() => onSelect(study)}
      className="holo-stage group w-full text-left"
    >
      <div className="holo-vip-card relative isolate min-h-[390px] overflow-hidden rounded-3xl border border-white/15 bg-[#0a0c12] p-3 shadow-[0_24px_70px_rgba(0,0,0,.65)] sm:min-h-[455px]">
        <div aria-hidden="true" className="holo-foil-layer" />
        <div aria-hidden="true" className="holo-glare-layer" />
        <div className="relative h-full min-h-[364px] overflow-hidden rounded-[20px] border border-white/10 sm:min-h-[429px]">
          <img src={study.image} alt={study.mineral} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.045]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/95 via-[#08090d]/20 to-[#070709]/20" />
          <div className="absolute top-4 left-4 flex items-center gap-2 font-mono text-[9px] tracking-[.2em] text-white/75 uppercase">
            <span className={`h-1.5 w-1.5 rounded-full ${study.accent === "amber" ? "bg-[#FBBF24]" : study.accent === "cyan" ? "bg-[#38BDF8]" : "bg-[#c084fc]"}`} />
            {study.specimen}
          </div>
          <span className="absolute top-4 right-4 rounded-full border border-white/25 bg-black/25 px-2.5 py-1 font-mono text-[10px] text-white/85 backdrop-blur-sm">
            {study.formula}
          </span>
          <div className="absolute right-5 bottom-5 left-5 z-[5]">
            <p className="font-mono text-[9px] tracking-[.18em] text-[#c8ef74] uppercase">{study.opticalProperty}</p>
            <h3 className="font-geometric mt-1 text-2xl font-bold text-white sm:text-3xl">{study.mineral}</h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/70">{study.description}</p>
            <span className="mt-5 inline-flex items-center gap-2 font-mono text-[9px] tracking-[.16em] text-white/75 uppercase transition-colors group-hover:text-white">
              Examine light behaviour <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>
    </button>
  );
};

export const HoloPricingSection: React.FC = () => {
  const reduced = useReducedMotion();
  const [active, setActive] = useState<MaterialStudy | null>(null);

  return (
    <section id="holo-passes" aria-label="Minerals and light — holographic material studies" className="relative w-full border-t border-white/10 bg-[#08090e] py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-white/10 pb-5">
          <div>
            <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[.24em] text-[#F59E0B] uppercase">
              <Sparkles className="h-3.5 w-3.5" /> Field note 07 / 07 · Mineral optics
            </span>
            <h2 className="font-geometric mt-2 text-3xl font-extrabold tracking-tight text-white uppercase sm:text-5xl">
              Minerals &amp; <span className="font-editorial font-normal text-[#FBBF24] lowercase italic">light.</span>
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-white/65 sm:text-sm">
            Tilt each specimen and watch its spectral foil shift. Every pattern comes from the geometry of a natural material.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {MATERIAL_STUDIES.map((study) => <MineralCard key={study.id} study={study} reduced={reduced} onSelect={setActive} />)}
        </div>
      </div>

      <AnimatePresence>
        {active && (
          <motion.div role="presentation" onClick={() => setActive(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-5 backdrop-blur-lg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div role="dialog" aria-modal="true" aria-label={`${active.mineral} field note`} onClick={(e) => e.stopPropagation()} className="relative max-h-[88dvh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0b0e16] p-6 sm:p-9" initial={{ y: 18, scale: .97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 10, scale: .98 }}>
              <button type="button" aria-label="Close mineral note" onClick={() => setActive(null)} className="absolute top-4 right-4 z-10 rounded-full border border-white/20 bg-black/50 p-2 text-white hover:text-[#FBBF24]"><X className="h-4 w-4" /></button>
              <div className="grid gap-7 md:grid-cols-2 md:items-center">
                <img src={active.image} alt={active.mineral} className="aspect-[4/3] w-full rounded-2xl object-cover" />
                <div>
                  <p className="font-mono text-[10px] tracking-[.22em] text-[#c8ef74] uppercase">{active.specimen} / {active.formula}</p>
                  <h3 className="font-geometric mt-2 text-3xl font-bold text-white sm:text-4xl">{active.mineral}</h3>
                  <p className="mt-2 font-editorial text-2xl text-[#FBBF24] italic">{active.opticalProperty}</p>
                  <p className="mt-5 text-sm leading-relaxed text-white/70">{active.description}</p>
                  <p className="mt-6 font-mono text-[9px] tracking-[.2em] text-white/45 uppercase">Material, viewed through changing light.</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

HoloPricingSection.displayName = "HoloPricingSection";
