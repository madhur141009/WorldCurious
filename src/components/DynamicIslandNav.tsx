import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, ChevronDown, Compass, Volume2, VolumeX, X } from "lucide-react";
import { STUDIO_CHAPTERS } from "@/data/showcaseData";
import { MagneticButton } from "@/components/MagneticButton";
import { sound } from "@/lib/audioEngine";
import { cn } from "@/lib/utils";

interface DynamicIslandNavProps {
  activeChapterId: string;
  onJumpTo: (id: string) => void;
  onOpenIndex: () => void;
  onOpenAtlas: () => void;
}
type IslandMode = "compact" | "chapters";

export const DynamicIslandNav: React.FC<DynamicIslandNavProps> = React.memo(({ activeChapterId, onJumpTo, onOpenIndex, onOpenAtlas }) => {
  const [mode, setMode] = useState<IslandMode>("compact");
  const [muted, setMuted] = useState(sound.getMuted());
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });
  const active = STUDIO_CHAPTERS.find((c) => c.id === activeChapterId) ?? STUDIO_CHAPTERS[0];

  useEffect(() => {
    if (mode === "compact") return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMode("compact"); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  const jump = (id: string) => {
    setMode("compact");
    window.setTimeout(() => onJumpTo(id), 80);
  };
  const toggleAudio = () => {
    const next = !muted;
    sound.setMuted(next);
    setMuted(next);
    if (!next) sound.playBlip("high");
  };

  return (
    <>
      <AnimatePresence>
        {mode !== "compact" && <motion.button type="button" aria-label="Close the field index" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => setMode("compact")} className="fixed inset-0 z-40 cursor-default bg-black/50 backdrop-blur-[2px]" />}
      </AnimatePresence>
      <header className="pointer-events-none fixed inset-x-0 top-3.5 z-50 flex justify-center px-3 sm:top-5">
        <motion.div layout transition={{ type: "spring", stiffness: 360, damping: 30, mass: 0.7 }} style={{ borderRadius: mode === "compact" ? 9999 : 26 }} className={cn("pointer-events-auto relative overflow-hidden border border-white/14 bg-[#0c0e14]/92 text-white shadow-[0_20px_70px_rgba(0,0,0,0.85)] backdrop-blur-2xl", mode === "compact" ? "w-auto max-w-[96vw]" : "w-full max-w-3xl")}>
          <div className="flex items-center justify-between gap-1.5 px-2.5 py-2 sm:gap-3 sm:px-4">
            <button type="button" onClick={() => jump("world-home")} className="flex shrink-0 items-center gap-2 rounded-full py-1 pr-1.5 text-left">
              <span className="relative flex h-2.5 w-2.5 items-center justify-center"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c8ef74] opacity-60" /><span className="relative h-2 w-2 rounded-full bg-[#c8ef74]" /></span>
              <span className="font-geometric text-[10px] font-extrabold tracking-tight text-white sm:text-sm">WORLD<span className="text-[#c8ef74]">/</span>MOTION</span>
            </button>
            <button type="button" onClick={() => { sound.playBlip("mid"); setMode((m) => m === "chapters" ? "compact" : "chapters"); }} aria-expanded={mode === "chapters"} aria-controls="world-index-panel" className="group flex min-w-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2 py-1.5 font-mono text-[9px] tracking-[0.1em] text-white/85 uppercase transition-colors hover:border-[#c8ef74]/50 sm:gap-2 sm:px-3 sm:text-[10px]">
              <span className="text-[#c8ef74]">{active.code}</span><span className="hidden max-w-[145px] truncate sm:inline">{active.label}</span><span className="max-w-[51px] truncate sm:hidden">{active.label.split(" ")[0]}</span><ChevronDown className={cn("h-3 w-3 shrink-0 text-white/50 transition-transform", mode === "chapters" && "rotate-180 text-[#c8ef74]")} />
            </button>
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <button type="button" onClick={toggleAudio} aria-label={muted ? "Enable ambient audio" : "Mute ambient audio"} className={cn("hidden h-8 w-8 items-center justify-center rounded-full border transition-colors sm:flex", !muted ? "border-[#38BDF8]/50 bg-[#38BDF8]/15 text-[#38BDF8]" : "border-white/12 bg-white/[0.03] text-white/60 hover:text-white")}>{!muted ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}</button>
              <button type="button" onClick={onOpenAtlas} aria-label="Open the parallel 3D Field Atlas" title="Open 3D Field Atlas" className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#9de6f0] transition-colors hover:border-[#9de6f0] sm:flex"><Compass className="h-3.5 w-3.5" /></button>
              <MagneticButton strength={0.15} onClick={() => { setMode("compact"); onOpenIndex(); }} className="rounded-full bg-[#c8ef74] px-2.5 py-1.5 font-mono text-[9px] font-bold tracking-[.09em] text-[#10150b] uppercase transition-colors hover:bg-[#ddff97] sm:px-3.5">Field notes</MagneticButton>
              {mode === "chapters" && <button type="button" onClick={() => setMode("compact")} aria-label="Close field index" className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 hover:bg-white/20"><X className="h-3.5 w-3.5" /></button>}
            </div>
          </div>
          <div className="h-[1.5px] w-full bg-white/[0.06]"><motion.div style={{ scaleX: progress }} className="h-full w-full origin-left bg-gradient-to-r from-[#c8ef74] via-[#7dd3fc] to-[#a78bfa]" /></div>
          <AnimatePresence initial={false}>
            {mode === "chapters" && <motion.nav id="world-index-panel" aria-label="Real-world field topics" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.24 }} className="overflow-hidden">
              <div className="flex items-center justify-between px-4 pt-4 font-mono text-[9px] tracking-[.2em] text-white/45 uppercase sm:px-5"><span>Field index · 7 chapters</span><span className="text-[#c8ef74]">Real-world phenomena</span></div>
              <div className="grid grid-cols-1 gap-1 p-3 sm:grid-cols-2 sm:p-4">
                {STUDIO_CHAPTERS.map((chapter) => {
                  const current = chapter.id === active.id;
                  return <button key={chapter.id} type="button" onClick={() => jump(chapter.id)} className={cn("group flex items-center justify-between rounded-xl border px-3 py-3 text-left transition-colors", current ? "border-[#c8ef74]/45 bg-[#c8ef74]/10" : "border-white/8 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]")}>
                    <span><span className="flex items-center gap-2"><span className="font-mono text-[10px] text-[#c8ef74]">{chapter.code}</span><span className="font-sans text-xs font-semibold text-white">{chapter.label}</span></span><span className="mt-1 block pl-6 font-mono text-[9px] text-[#8ddbf2]/80">{chapter.effectTag}</span><span className="mt-0.5 block pl-6 text-[10px] text-white/45">Explore: {chapter.fieldLens}</span></span><ArrowUpRight className="h-4 w-4 shrink-0 text-white/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#c8ef74]" />
                  </button>;
                })}
                <button type="button" onClick={() => { setMode("compact"); onOpenAtlas(); }} className="group flex items-center justify-between rounded-xl border border-[#9de6f0]/25 bg-[#38bdf8]/[0.05] px-3 py-3 text-left transition-colors hover:border-[#9de6f0]/60 sm:col-span-2"><span><span className="block font-sans text-xs font-semibold text-white">Open the 3D Field Atlas</span><span className="mt-1 block font-mono text-[9px] text-[#9de6f0]/75">A separate, longer flythrough through five Earth environments</span></span><ArrowUpRight className="h-4 w-4 text-[#9de6f0]" /></button>
              </div>
            </motion.nav>}
          </AnimatePresence>
        </motion.div>
      </header>
    </>
  );
});

DynamicIslandNav.displayName = "DynamicIslandNav";
