import { useState, useEffect, useCallback, useRef } from "react";
import { FlythroughCanvas, type ScreenAnchor } from "@/components/FlythroughCanvas";
import { FlythroughHUD } from "@/components/FlythroughHUD";
import { BlueprintOverlay } from "@/components/BlueprintOverlay";
import { SearchModal } from "@/components/SearchModal";
import { FeatureDrawer } from "@/components/FeatureDrawer";
import { AllFeaturesModal } from "@/components/AllFeaturesModal";
import { RunwayContentOverlay } from "@/components/RunwayContentOverlay";
import { SiteFooter } from "@/components/SiteFooter";
import { IntroOverlay, SpeedFX } from "@/components/FlightOverlays";
import { scrollBehavior } from "@/components/motion";
import {
  STATIONS,
  TOTAL_RUNWAY_METERS,
  STATION_GAP_PX,
  FLIGHT_TRACK_PX,
  FINALE_SCROLL_ID,
  CONTACT_SCROLL_ID,
  metersAtScroll,
  type FeatureNode,
} from "@/data/editionsData";
import { sound } from "@/lib/audioEngine";

/** Preserved long-form 3D flythrough, available alongside the new editorial experience. */
export function FieldAtlasExperience({ onBackToWorld }: { onBackToWorld: () => void }) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [activeStationIndex, setActiveStationIndex] = useState(0);
  const [inFinale, setInFinale] = useState(false);
  const [flightPaused, setFlightPaused] = useState(false);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [anchors, setAnchors] = useState<ScreenAnchor[]>([]);
  const [selectedFeature, setSelectedFeature] = useState<FeatureNode | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAllFeaturesOpen, setIsAllFeaturesOpen] = useState(false);
  const lastScrollYRef = useRef(0);
  const velocityRef = useRef(0);

  useEffect(() => {
    let ticking = false;
    let decayRaf = 0;
    let lastEvent = 0;
    let lastDecay = 0;
    const update = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const delta = Math.max(-200, Math.min(200, y - lastScrollYRef.current));
      lastScrollYRef.current = y;
      velocityRef.current = velocityRef.current * 0.8 + delta * 0.2;
      setScrollProgress(metersAtScroll(y) / TOTAL_RUNWAY_METERS);
      setVelocity(velocityRef.current);
      setActiveStationIndex(Math.min(STATIONS.length - 1, Math.max(0, Math.floor((y + vh * 0.45) / STATION_GAP_PX))));
      setInFinale(y + vh * 0.55 >= FLIGHT_TRACK_PX);
      setFlightPaused(y >= FLIGHT_TRACK_PX - 2);
      sound.updateFlightVelocity(velocityRef.current);
    };
    const decay = () => {
      decayRaf = 0;
      const now = performance.now();
      const dt = Math.min(now - lastDecay, 120);
      lastDecay = now;
      if (now - lastEvent > 90) {
        velocityRef.current *= Math.pow(0.85, dt / 16.67);
        if (Math.abs(velocityRef.current) < 0.05) velocityRef.current = 0;
        setVelocity(velocityRef.current);
        sound.updateFlightVelocity(velocityRef.current);
      }
      if (velocityRef.current !== 0) decayRaf = requestAnimationFrame(decay);
    };
    const handleScroll = () => {
      lastEvent = performance.now();
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        update();
        ticking = false;
        if (!decayRaf) {
          lastDecay = performance.now();
          decayRaf = requestAnimationFrame(decay);
        }
      });
    };
    lastScrollYRef.current = window.scrollY;
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      cancelAnimationFrame(decayRaf);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
        sound.playBlip("high");
      }
      if (e.key === "w" && !isSearchOpen && !selectedFeature) {
        setWireframeMode((prev) => !prev);
        sound.playBlip("mid");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen, selectedFeature]);

  const currentMeters = scrollProgress * TOTAL_RUNWAY_METERS;
  const activeStation = STATIONS[activeStationIndex] || STATIONS[0];
  const jumpToStation = useCallback((id: string) => {
    sound.playStationJump();
    if (id === FINALE_SCROLL_ID || id === CONTACT_SCROLL_ID) {
      document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      return;
    }
    const index = STATIONS.findIndex((s) => s.id === id);
    if (index >= 0) window.scrollTo({ top: index * STATION_GAP_PX, behavior: scrollBehavior() });
  }, []);
  const jumpToNextStation = useCallback(() => {
    if (activeStationIndex >= STATIONS.length - 1) return jumpToStation(FINALE_SCROLL_ID);
    jumpToStation(STATIONS[activeStationIndex + 1].id);
  }, [activeStationIndex, jumpToStation]);
  const jumpToPrevStation = useCallback(() => jumpToStation(STATIONS[Math.max(activeStationIndex - 1, 0)].id), [activeStationIndex, jumpToStation]);
  const resetToOrigin = useCallback(() => {
    sound.playStationJump();
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  }, []);
  const handleSelectFeature = useCallback((feature: FeatureNode) => {
    sound.playBlip("high");
    setSelectedFeature(feature);
  }, []);
  const handleJumpToFeatureCoordinates = useCallback((feature: FeatureNode) => {
    setSelectedFeature(null);
    jumpToStation(feature.stationId);
  }, [jumpToStation]);
  const openIndex = useCallback(() => setIsAllFeaturesOpen(true), []);
  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeIndex = useCallback(() => setIsAllFeaturesOpen(false), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);
  const closeFeature = useCallback(() => setSelectedFeature(null), []);
  const toggleWireframe = useCallback(() => setWireframeMode((prev) => !prev), []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#05030a] font-sans text-white selection:bg-[#00f0ff]/30 selection:text-white">
      <IntroOverlay />
      <SpeedFX velocity={velocity} />
      <FlythroughCanvas scrollProgress={scrollProgress} velocity={velocity} activeStationIndex={activeStationIndex} wireframeMode={wireframeMode} paused={flightPaused} onUpdateAnchors={setAnchors} onSelectFeature={handleSelectFeature} />
      <BlueprintOverlay anchors={anchors} activeStation={activeStation} wireframeMode={wireframeMode} onSelectStation={jumpToStation} />
      <FlythroughHUD currentMeters={currentMeters} activeStation={activeStation} velocity={velocity} wireframeMode={wireframeMode} inFinale={inFinale} onBackToWorld={onBackToWorld} onToggleWireframe={toggleWireframe} onOpenSearch={openSearch} onSelectStation={jumpToStation} onNextStation={jumpToNextStation} onPrevStation={jumpToPrevStation} onOpenDrawerList={openIndex} />
      <RunwayContentOverlay onSelectFeature={handleSelectFeature} onJumpToStation={jumpToStation} onResetToOrigin={resetToOrigin} onOpenIndex={openIndex} />
      <SiteFooter onJumpToStation={jumpToStation} onOpenIndex={openIndex} onOpenSearch={openSearch} onResetToOrigin={resetToOrigin} />
      <SearchModal isOpen={isSearchOpen} onClose={closeSearch} onSelectFeature={handleSelectFeature} onJumpToStation={jumpToStation} />
      <FeatureDrawer feature={selectedFeature} onClose={closeFeature} onJumpToCoordinates={handleJumpToFeatureCoordinates} />
      <AllFeaturesModal isOpen={isAllFeaturesOpen} onClose={closeIndex} onSelectFeature={handleSelectFeature} onJumpToStation={jumpToStation} />
    </div>
  );
}
