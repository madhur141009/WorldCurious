import { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { SmoothScrollProvider, useSmoothScroll } from "@/components/SmoothScrollProvider";
import { DynamicIslandNav } from "@/components/DynamicIslandNav";
import { GravityHero } from "@/components/GravityHero";
import { PortalZoomSection } from "@/components/PortalZoomSection";
import { ExplodedProductSection } from "@/components/ExplodedProductSection";
import { SaasBentoSection } from "@/components/SaasBentoSection";
import { ParticleMorphSection } from "@/components/ParticleMorphSection";
import { SpatialSilkGallery } from "@/components/SpatialSilkGallery";
import { HoloPricingSection } from "@/components/HoloPricingSection";
import { WorldFooter } from "@/components/WorldFooter";
import { WorldIndexModal } from "@/components/WorldIndexModal";
import { FieldAtlasExperience } from "@/components/FieldAtlasExperience";
import { STUDIO_CHAPTERS } from "@/data/showcaseData";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { scrollBehavior } from "@/components/motion";

function detectAtlasRoute() {
  if (typeof window === "undefined") return false;
  return window.location.pathname.replace(/\/$/, "") === "/atlas" || window.location.hash === "#atlas";
}

function WorldMotionExperience({ onOpenAtlas }: { onOpenAtlas: () => void }) {
  const { scrollToElement } = useSmoothScroll();
  const prefersReduced = useReducedMotion();
  const [activeChapterId, setActiveChapterId] = useState(STUDIO_CHAPTERS[0].id);
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [showFieldIndex, setShowFieldIndex] = useState(false);
  const velocityRef = useRef(0);
  const lastYRef = useRef(0);

  useEffect(() => {
    let raf = 0;
    let decayRaf = 0;
    let lastEvent = 0;
    let lastDecay = 0;
    const update = () => {
      const y = window.scrollY;
      const delta = Math.max(-150, Math.min(150, y - lastYRef.current));
      lastYRef.current = y;
      velocityRef.current = velocityRef.current * 0.76 + delta * 0.24;
      setScrollVelocity(velocityRef.current);
      const guideLine = window.innerHeight * 0.43;
      let current = STUDIO_CHAPTERS[0].id;
      for (const chapter of STUDIO_CHAPTERS) {
        const el = document.getElementById(chapter.id);
        if (el && el.getBoundingClientRect().top <= guideLine) current = chapter.id;
      }
      setActiveChapterId((prev) => (prev === current ? prev : current));
    };
    const decay = () => {
      decayRaf = 0;
      const now = performance.now();
      const dt = Math.min(now - lastDecay, 120);
      lastDecay = now;
      if (now - lastEvent > 90) {
        velocityRef.current *= Math.pow(0.85, dt / 16.67);
        if (Math.abs(velocityRef.current) < 0.05) velocityRef.current = 0;
        setScrollVelocity(velocityRef.current);
      }
      if (velocityRef.current !== 0) decayRaf = requestAnimationFrame(decay);
    };
    const onScroll = () => {
      lastEvent = performance.now();
      cancelAnimationFrame(decayRaf);
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        update();
        if (!decayRaf) {
          lastDecay = performance.now();
          decayRaf = requestAnimationFrame(decay);
        }
      });
    };
    lastYRef.current = window.scrollY;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(decayRaf);
    };
  }, []);

  useEffect(() => {
    if (!showFieldIndex) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setShowFieldIndex(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showFieldIndex]);

  const jumpTo = useCallback((id: string) => scrollToElement(id), [scrollToElement]);
  const backToTop = useCallback(() => window.scrollTo({ top: 0, behavior: scrollBehavior() }), []);
  const openFieldIndex = useCallback(() => setShowFieldIndex(true), []);
  const closeFieldIndex = useCallback(() => setShowFieldIndex(false), []);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#080b08] text-[#f4f5ee]">
      <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 z-40 opacity-[0.035] mix-blend-screen" />
      <DynamicIslandNav activeChapterId={activeChapterId} onJumpTo={jumpTo} onOpenIndex={openFieldIndex} onOpenAtlas={onOpenAtlas} />
      <main>
        <GravityHero onExploreNext={() => jumpTo("portal-zoom")} onOpenAtlas={onOpenAtlas} />
        <PortalZoomSection />
        <ExplodedProductSection />
        <SaasBentoSection />
        <ParticleMorphSection />
        <SpatialSilkGallery scrollVelocity={scrollVelocity} />
        <HoloPricingSection />
      </main>
      <WorldFooter onJumpTo={jumpTo} onBackToTop={backToTop} onOpenAtlas={onOpenAtlas} />
      {showFieldIndex && <WorldIndexModal onClose={closeFieldIndex} onJumpTo={jumpTo} onOpenAtlas={onOpenAtlas} />}
      <div className="sr-only" aria-live="polite">{prefersReduced ? "Reduced motion is active." : ""}</div>
      <button type="button" onClick={openFieldIndex} className="fixed right-4 bottom-4 z-30 hidden rounded-full border border-white/20 bg-[#0b1423]/90 px-3.5 py-2 font-mono text-[9px] tracking-[.12em] text-white/70 uppercase backdrop-blur-md transition-colors hover:border-[#c8ef74] hover:text-[#c8ef74] sm:inline-flex">Field index</button>
    </div>
  );
}

export function App() {
  const [isFieldAtlas, setIsFieldAtlas] = useState(detectAtlasRoute);
  useEffect(() => {
    const syncRoute = () => setIsFieldAtlas(detectAtlasRoute());
    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
    };
  }, []);

  const switchExperience = useCallback((showAtlas: boolean) => {
    window.history.pushState({ experience: showAtlas ? "atlas" : "world" }, "", showAtlas ? "/#atlas" : "/#world-home");
    setIsFieldAtlas(showAtlas);
    window.scrollTo(0, 0);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        {isFieldAtlas ? <FieldAtlasExperience onBackToWorld={() => switchExperience(false)} /> : <WorldMotionExperience onOpenAtlas={() => switchExperience(true)} />}
      </SmoothScrollProvider>
    </MotionConfig>
  );
}

export default App;
