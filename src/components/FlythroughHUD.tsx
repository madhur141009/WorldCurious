import { useState } from "react";
import {
  ArrowLeft,
  ArrowDown,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  Mail,
  Search,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  STATIONS,
  TOTAL_RUNWAY_METERS,
  FINALE_SCROLL_ID,
  CONTACT_SCROLL_ID,
  type StationMilestone,
} from "@/data/editionsData";
import { sound } from "@/lib/audioEngine";

interface FlythroughHUDProps {
  currentMeters: number;
  activeStation: StationMilestone;
  velocity: number;
  wireframeMode: boolean;
  /** True once the finale takes over the screen — flight controls step aside. */
  inFinale: boolean;
  onBackToWorld: () => void;
  onToggleWireframe: () => void;
  onOpenSearch: () => void;
  onSelectStation: (stationId: string) => void;
  onNextStation: () => void;
  onPrevStation: () => void;
  onOpenDrawerList: () => void;
}

const iconBtn =
  "flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-white/60 hover:text-white";

export function FlythroughHUD({
  currentMeters,
  activeStation,
  wireframeMode,
  inFinale,
  onBackToWorld,
  onToggleWireframe,
  onOpenSearch,
  onSelectStation,
  onNextStation,
  onPrevStation,
  onOpenDrawerList,
}: FlythroughHUDProps) {
  const [muted, setMuted] = useState(sound.getMuted());
  const progress = Math.min(Math.max(currentMeters / TOTAL_RUNWAY_METERS, 0), 1);
  const fade = (hiddenClass: string) =>
    `transition-all duration-500 ease-out ${inFinale ? `pointer-events-none opacity-0 ${hiddenClass}` : "opacity-100"}`;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between text-white">
      <header className="pointer-events-auto flex min-h-16 items-center justify-between gap-2 border-b border-white/15 bg-[#050914]/85 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
        <button
          type="button"
          onClick={() => onSelectStation(STATIONS[0].id)}
          className="flex shrink-0 items-center gap-2.5 text-left"
          aria-label="Field Atlas — back to the start"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#9cdef0]/50 text-[#9cdef0]">
            <Compass className="h-4 w-4" />
          </span>
          <span className="flex flex-col">
            <span className="font-geometric text-sm leading-none font-bold tracking-[-.03em] sm:text-base">FIELD / ATLAS</span>
            <span className="mt-1 hidden font-mono text-[8px] tracking-[.17em] text-white/55 uppercase sm:block">
              A journey through Earth
            </span>
          </span>
        </button>
        <nav aria-label="Chapters" className="hidden items-center gap-1 lg:flex">
          {STATIONS.map((station) => {
            const active = station.id === activeStation.id && !inFinale;
            return (
              <button
                key={station.id}
                type="button"
                onClick={() => onSelectStation(station.id)}
                aria-current={active ? "true" : undefined}
                title={station.title}
                className={`rounded-full px-3 py-2 font-mono text-[10px] tracking-[.12em] uppercase transition-colors ${
                  active ? "bg-white/15 text-white" : "text-white/60 hover:text-white"
                }`}
              >
                {station.megaTitle}
              </button>
            );
          })}
          <span aria-hidden="true" className="mx-1.5 h-4 w-px bg-white/15" />
          <button
            type="button"
            onClick={() => onSelectStation(CONTACT_SCROLL_ID)}
            className={`rounded-full px-3 py-2 font-mono text-[10px] tracking-[.12em] uppercase transition-colors ${
              inFinale ? "text-[#ffd9a9]" : "text-white/60 hover:text-white"
            }`}
          >
            Contact
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onBackToWorld}
            aria-label="Return to World Motion"
            title="Return to World Motion"
            className={`${iconBtn} h-8 w-8 text-[#c8ef74]`}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Search field notes" onClick={onOpenSearch} className={iconBtn}>
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Contact us"
            onClick={() => onSelectStation(CONTACT_SCROLL_ID)}
            className={`${iconBtn} lg:hidden`}
          >
            <Mail className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={wireframeMode ? "Show solid terrain" : "Show terrain wireframe"}
            aria-pressed={wireframeMode}
            onClick={onToggleWireframe}
            className={`${iconBtn} hidden sm:flex ${wireframeMode ? "text-[#9cdef0]" : ""}`}
          >
            <Layers className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={muted ? "Turn on flight sound" : "Mute flight sound"}
            onClick={() => {
              sound.setMuted(!muted);
              setMuted(!muted);
            }}
            className={`${iconBtn} hidden sm:flex`}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            aria-label="Open all field notes"
            onClick={onOpenDrawerList}
            className={`${iconBtn} sm:hidden`}
          >
            <BookOpen className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenDrawerList}
            className="ml-1 hidden rounded-full bg-white px-4 py-2.5 font-mono text-[9px] font-semibold tracking-[.09em] text-[#091326] uppercase transition-colors hover:bg-[#a9eaf2] sm:block"
          >
            Field notes
          </button>
        </div>
      </header>

      <div
        inert={inFinale}
        className={`pointer-events-auto absolute top-20 right-4 rounded-full border border-white/15 bg-[#050914]/65 px-3 py-1.5 font-mono text-[10px] text-white/80 backdrop-blur-md sm:right-7 lg:top-24 ${fade("-translate-y-2")}`}
      >
        {activeStation.index} / 05 <span className="mx-1.5 text-white/30">|</span> {Math.round(currentMeters).toLocaleString()} / 4,200
      </div>

      <aside
        aria-label="Chapter navigation"
        inert={inFinale}
        className={`pointer-events-auto absolute top-1/2 right-5 hidden -translate-y-1/2 flex-col gap-2 rounded-2xl border border-white/15 bg-[#050914]/70 p-2 backdrop-blur-xl xl:flex ${fade("translate-x-4")}`}
      >
        {STATIONS.map((station) => (
          <button
            key={station.id}
            type="button"
            onClick={() => onSelectStation(station.id)}
            title={station.title}
            aria-label={`Go to ${station.title}`}
            className={`flex h-9 w-9 items-center justify-center rounded-xl font-mono text-[10px] transition-colors ${
              station.id === activeStation.id ? "bg-white text-[#081127]" : "text-white/60 hover:bg-white/10 hover:text-white"
            }`}
          >
            {station.index}
          </button>
        ))}
      </aside>

      <div
        inert={inFinale}
        className={`pointer-events-auto bg-gradient-to-t from-[#050914] via-[#050914]/95 to-transparent px-4 pt-8 pb-[max(16px,env(safe-area-inset-bottom))] sm:px-7 lg:px-10 ${fade("translate-y-10")}`}
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="flex items-center justify-between gap-3 pb-4 font-mono text-[9px] tracking-[.16em] text-white/70 uppercase sm:text-[10px]">
            <span>
              {activeStation.index} / 05 &nbsp; {activeStation.title}
            </span>
            <span className="hidden items-center gap-2 text-white/50 sm:flex">
              Scroll to travel <ArrowDown className="h-3 w-3" />
            </span>
            <span>{Math.round(progress * 100)}% explored</span>
          </div>
          <div className="relative h-px bg-white/25">
            <div className="h-full bg-[#a9eaf2]" style={{ width: `${progress * 100}%` }} />
            {STATIONS.map((station) => (
              <button
                key={station.id}
                type="button"
                onClick={() => onSelectStation(station.id)}
                title={station.title}
                aria-label={`Jump to ${station.title}`}
                className="absolute top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                style={{ left: `${(station.startMeters / TOTAL_RUNWAY_METERS) * 100}%` }}
              >
                <span
                  className={`h-2 w-2 rounded-full border border-white ${
                    station.id === activeStation.id ? "bg-[#a9eaf2] shadow-[0_0_14px_#a9eaf2]" : "bg-[#091326]"
                  }`}
                />
              </button>
            ))}
            <button
              type="button"
              onClick={() => onSelectStation(FINALE_SCROLL_ID)}
              title="Finale"
              aria-label="Jump to the finale"
              className="absolute top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              style={{ left: "100%" }}
            >
              <span className="h-2.5 w-2.5 rotate-45 border border-[#ffd9a9] bg-[#091326]" />
            </button>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onPrevStation}
              aria-label="Previous chapter"
              className="flex shrink-0 items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 font-mono text-[9px] tracking-[.1em] text-white/80 hover:border-white/70"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Previous</span>
            </button>
            <span className="truncate text-center font-editorial text-base text-white/70 italic sm:text-lg">
              {activeStation.fieldNote}
            </span>
            <button
              type="button"
              onClick={onNextStation}
              aria-label="Next chapter"
              className="flex shrink-0 items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 font-mono text-[9px] tracking-[.1em] text-white/80 hover:border-white/70"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
