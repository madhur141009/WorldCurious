import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Grid, Maximize2, Move, Waves, X, ZoomIn, ZoomOut, Compass } from "lucide-react";
import { WORLD_STUDIES, type WorldStudy } from "@/data/showcaseData";
import { LiquidReveal } from "@/components/LiquidReveal";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { sound } from "@/lib/audioEngine";
import { cn } from "@/lib/utils";

interface SpatialSilkGalleryProps { scrollVelocity: number; }

export const SpatialSilkGallery: React.FC<SpatialSilkGalleryProps> = React.memo(({ scrollVelocity }) => {
  const prefersReduced = useReducedMotion();
  const [viewMode, setViewMode] = useState<"silk" | "spatial">("silk");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeStudy, setActiveStudy] = useState<WorldStudy | null>(null);
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const stagePlaneRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0.92);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const pan = useRef({ x: 0, y: 0, vx: 0, vy: 0, dragging: false, moved: false, lastX: 0, lastY: 0 });

  useEffect(() => {
    if (prefersReduced || !displacementRef.current) return;
    const scale = Math.min(24, Math.abs(scrollVelocity) * 0.9);
    displacementRef.current.setAttribute("scale", (hoveredId ? Math.max(12, scale) : scale).toFixed(1));
  }, [scrollVelocity, hoveredId, prefersReduced]);

  useEffect(() => {
    if (viewMode !== "spatial") return;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const p = pan.current;
      if (!p.dragging) {
        p.x += p.vx; p.y += p.vy; p.vx *= 0.92; p.vy *= 0.92;
        p.x = Math.max(-650, Math.min(650, p.x));
        p.y = Math.max(-420, Math.min(420, p.y));
      }
      if (stagePlaneRef.current) stagePlaneRef.current.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) scale(${zoom})`;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [viewMode, zoom]);

  useEffect(() => {
    if (!activeStudy) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setActiveStudy(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeStudy]);

  const skew = prefersReduced ? 0 : Math.max(-3.8, Math.min(3.8, scrollVelocity * 0.12));

  return (
    <section id="spatial-gallery" aria-label="Field photographs and an infinite landscape canvas" className="relative w-full border-t border-white/10 bg-[#070709] py-24 sm:py-28">
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0"><defs><filter id="field-silk-warp" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.014 0.022" numOctaves="2" seed="11" result="silkNoise"/><feDisplacementMap ref={displacementRef} in="SourceGraphic" in2="silkNoise" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg>
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-white/10 pb-5">
          <div><span className="font-mono text-[10px] tracking-[0.24em] text-[#c8ef74] uppercase">Field index 06 / Worlds in detail</span><h2 className="font-geometric mt-2 text-3xl font-extrabold tracking-tight text-white uppercase sm:text-5xl">Earth, in <span className="font-editorial font-normal text-[#c8ef74] lowercase italic">fragments.</span></h2></div>
          <div className="max-w-md"><p className="text-xs leading-relaxed text-white/65 sm:text-sm">Six observations from ocean, forest, desert, ice, sky, and mineral worlds. In the spatial view, drag the canvas and open a note.</p><div className="mt-2 flex items-center gap-3 font-mono text-[9px] tracking-wider text-white/40 uppercase"><span>Scroll velocity: {Math.round(Math.abs(scrollVelocity))}</span><span className="h-1 w-1 rounded-full bg-[#c8ef74]"/><span>Images ripple with motion</span></div></div>
        </div>

        <div className="mt-5 flex justify-end">
          <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#0e1017] p-1"><button type="button" onClick={() => {sound.playBlip("mid");setViewMode("silk");}} className={cn("inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[10px] tracking-[.12em] uppercase transition-colors",viewMode==="silk"?"bg-white text-[#08090c]":"text-white/65 hover:text-white")}><Waves className="h-3.5 w-3.5"/>Silk images</button><button type="button" onClick={() => {sound.playBlip("high");setViewMode("spatial");}} className={cn("inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[10px] tracking-[.12em] uppercase transition-colors",viewMode==="spatial"?"bg-[#c8ef74] text-[#10150b]":"text-white/65 hover:text-white")}><Move className="h-3.5 w-3.5"/>Spatial map</button></div>
        </div>

        {viewMode === "silk" ? (
          <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:gap-9">
            {WORLD_STUDIES.map((study, index) => <motion.article key={study.id} style={prefersReduced?undefined:{transform:`skewY(${skew.toFixed(2)}deg)`}} transition={{duration:.25}} onPointerEnter={()=>setHoveredId(study.id)} onPointerLeave={()=>setHoveredId(null)} className={cn("group overflow-hidden border-b border-white/15 pb-4",index%2===1&&"md:mt-14")}>
              <button type="button" onClick={()=>{sound.playStationJump();setActiveStudy(study);}} className="block w-full text-left"><div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090b10]"><img src={study.image} alt={study.imageAlt} loading="lazy" style={!prefersReduced&&(hoveredId===study.id||Math.abs(scrollVelocity)>4)?{filter:"url(#field-silk-warp)"}:undefined} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"/><div className="absolute inset-0 bg-gradient-to-t from-[#080a0f]/80 via-transparent to-black/20"/><span className="absolute top-4 left-4 rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[9px] tracking-[.18em] text-white/85 uppercase backdrop-blur-md">{study.code} · {study.category}</span><span className="absolute right-4 bottom-4 rounded-full border border-white/20 bg-black/55 p-2.5 text-white/85 backdrop-blur-md transition-all group-hover:border-[#c8ef74] group-hover:bg-[#c8ef74] group-hover:text-[#081127]"><Maximize2 className="h-4 w-4"/></span></div><div className="flex items-end justify-between gap-4 pt-4"><div><p className="font-mono text-[9px] tracking-wider text-[#8ddbf2] uppercase">{study.location}</p><h3 className="font-geometric mt-1 text-2xl font-bold text-white transition-colors group-hover:text-[#c8ef74]">{study.title}</h3><p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/65 sm:text-sm">{study.summary}</p></div><ArrowUpRight className="mb-1 h-4 w-4 shrink-0 text-white/45 transition-colors group-hover:text-[#c8ef74]"/></div></button>
            </motion.article>)}
          </div>
        ) : (
          <div className="mt-8 overflow-hidden rounded-3xl border border-white/15 bg-[#090b10]"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0d1018] px-4 py-3 font-mono text-[9px] tracking-wider text-white/60 uppercase"><span className="flex items-center gap-2"><Grid className="h-3.5 w-3.5 text-[#c8ef74]"/>Drag the canvas · Open a photograph to read the field note</span><div className="flex items-center gap-2"><span className="hidden text-white/40 sm:inline">Pan ({Math.round(coords.x)}, {Math.round(coords.y)})</span><button type="button" aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(.65,+(z-.12).toFixed(2)))} className="rounded-lg border border-white/15 p-1.5 hover:text-white"><ZoomOut className="h-3.5 w-3.5"/></button><span className="w-10 text-center text-white">{Math.round(zoom*100)}%</span><button type="button" aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(1.24,+(z+.12).toFixed(2)))} className="rounded-lg border border-white/15 p-1.5 hover:text-white"><ZoomIn className="h-3.5 w-3.5"/></button><button type="button" onClick={()=>{pan.current.x=0;pan.current.y=0;pan.current.vx=0;pan.current.vy=0;setCoords({x:0,y:0});setZoom(.92);}} className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 hover:border-[#c8ef74] hover:text-[#c8ef74]"><Compass className="h-3 w-3"/>Center</button></div></div>
            <div ref={boardRef} onPointerDown={e=>{pan.current.dragging=true;pan.current.moved=false;pan.current.lastX=e.clientX;pan.current.lastY=e.clientY;}} onPointerMove={e=>{if(!pan.current.dragging)return;const dx=e.clientX-pan.current.lastX,dy=e.clientY-pan.current.lastY;if(Math.hypot(dx,dy)>3)pan.current.moved=true;pan.current.lastX=e.clientX;pan.current.lastY=e.clientY;pan.current.x+=dx;pan.current.y+=dy;pan.current.vx=dx*.42;pan.current.vy=dy*.42;setCoords({x:pan.current.x,y:pan.current.y});}} onPointerUp={()=>{pan.current.dragging=false;}} onPointerCancel={()=>{pan.current.dragging=false;}} onPointerLeave={()=>{pan.current.dragging=false;}} className="studio-grid relative h-[540px] w-full cursor-grab touch-none overflow-hidden select-none active:cursor-grabbing sm:h-[600px]"><div ref={stagePlaneRef} className="absolute top-1/2 left-1/2 will-change-transform">{WORLD_STUDIES.map(study=><button key={study.id} type="button" onClick={()=>{if(pan.current.moved){pan.current.moved=false;return;}sound.playStationJump();setActiveStudy(study);}} style={{transform:`translate3d(${study.boardX}px,${study.boardY}px,0)`}} className="group absolute top-0 left-0 w-[278px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-white/15 bg-[#10131d]/95 p-3 text-left shadow-[0_24px_60px_rgba(0,0,0,.75)] transition-colors hover:border-[#c8ef74] sm:w-[300px]"><div className="h-[155px] overflow-hidden rounded-xl bg-black sm:h-[170px]"><img src={study.image} alt={study.imageAlt} draggable={false} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"/></div><p className="mt-3 font-mono text-[9px] text-[#8ddbf2] uppercase">{study.category} · {study.location}</p><span className="mt-1 flex items-center justify-between gap-2 font-geometric text-sm font-bold text-white sm:text-base">{study.title}<ArrowUpRight className="h-4 w-4 shrink-0 text-white/50 group-hover:text-[#c8ef74]"/></span></button>)}</div></div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {activeStudy&&<motion.div role="presentation" onClick={()=>setActiveStudy(null)} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl sm:p-8"><motion.div role="dialog" aria-modal="true" aria-label={activeStudy.title} onClick={e=>e.stopPropagation()} layoutId={`world-note-${activeStudy.id}`} className="relative max-h-[90dvh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/18 bg-[#0d1018] text-white"><button type="button" onClick={()=>setActiveStudy(null)} aria-label="Close field note" className="absolute top-4 right-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/75 hover:border-[#c8ef74] hover:text-[#c8ef74]"><X className="h-4 w-4"/></button><div className="h-[270px] sm:h-[390px]"><LiquidReveal ariaLabel={`Explore ${activeStudy.title} through an interactive field-note reveal`} radius={82} shape="trail" trail={14} autoDrift glow="mixed" hint="Move for a field-note reveal" base={<div className="relative h-full w-full"><img src={activeStudy.image} alt={activeStudy.imageAlt} className="h-full w-full object-cover brightness-75"/><div className="absolute inset-0 bg-gradient-to-t from-[#0d1018] via-transparent to-black/40"/></div>} reveal={<div className="relative h-full w-full bg-[#07121e]"><img src={activeStudy.image} alt="" className="h-full w-full object-cover saturate-125 contrast-110"/><div className="studio-grid absolute inset-0 bg-[#9de6f0]/15 mix-blend-screen"/><div className="absolute inset-x-5 bottom-5 rounded-xl border border-[#c8ef74]/55 bg-black/75 p-3 font-mono text-[11px] leading-relaxed text-[#d8f99b] sm:inset-x-7 sm:bottom-7 sm:text-xs">FIELD NOTE / {activeStudy.revealNote}</div></div>}/></div><div className="p-6 sm:p-8"><div className="flex flex-wrap items-center justify-between gap-3"><span className="font-mono text-[10px] tracking-[.18em] text-[#8ddbf2] uppercase">{activeStudy.code} · {activeStudy.category} · {activeStudy.location}</span><span className="rounded-full border border-[#c8ef74]/35 bg-[#c8ef74]/10 px-3 py-1 font-mono text-[9px] text-[#d8f99b] uppercase">Observation</span></div><h3 className="font-geometric mt-3 text-3xl font-extrabold sm:text-4xl">{activeStudy.title}</h3><p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/75 sm:text-base">{activeStudy.summary}</p><div className="mt-6 grid gap-2 border-t border-white/10 pt-5 sm:grid-cols-2">{activeStudy.observations.map((fact,i)=><p key={fact} className="flex gap-2.5 rounded-xl bg-white/[.035] p-3 text-xs leading-relaxed text-white/75"><span className="font-mono text-[#c8ef74]">0{i+1}</span>{fact}</p>)}</div></div></motion.div></motion.div>}
      </AnimatePresence>
    </section>
  );
});

SpatialSilkGallery.displayName = "SpatialSilkGallery";
