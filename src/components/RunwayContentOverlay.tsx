import React from "react";
import { ArrowDown, ArrowRight, ChevronDown, Compass } from "lucide-react";
import {
  STATIONS,
  STATION_GAP_PX,
  FLIGHT_TRACK_PX,
  FINALE_SCROLL_ID,
  type FeatureNode,
} from "@/data/editionsData";
import { InteractiveImage, type AtlasFx } from "@/components/InteractiveImage";
import { CountUp, Marquee, Reveal, RevealTitle } from "@/components/motion";
import { FinaleSection } from "@/components/FinaleSection";

interface RunwayContentOverlayProps {
  onSelectFeature: (feature: FeatureNode) => void;
  onJumpToStation: (id: string) => void;
  onResetToOrigin: () => void;
  onOpenIndex: () => void;
}

const FX_BY_STATION: Record<string, AtlasFx> = {
  "zone-ocean": "bubbles",
  "zone-forest": "spores",
  "zone-desert": "sand",
  "zone-polar": "snow",
  "zone-earth": "stars",
};

const HOME_STATS = [
  { v: 70, suffix: "%", label: "Earth is ocean" },
  { v: 4200, suffix: "m", label: "Runway flight" },
  { v: 10, suffix: "", label: "Field notes" },
];

/**
 * The scrollable story: five chapter photographs separated by stretches of 3D flight,
 * ending on the finale. Nothing follows the finale here — the site footer comes next.
 */
export const RunwayContentOverlay: React.FC<RunwayContentOverlayProps> = React.memo(
  ({ onSelectFeature, onJumpToStation, onResetToOrigin, onOpenIndex }) => (
    <main className="pointer-events-none relative z-20 w-full">
      <div className="relative w-full" style={{ height: FLIGHT_TRACK_PX }}>
        {STATIONS.map((station, index) => {
          const next = STATIONS[index + 1];
          const isHome = index === 0;
          return (
            <section
              key={station.id}
              id={station.id}
              aria-label={`${station.index} - ${station.title}`}
              className="atlas-station absolute inset-x-0"
              style={{ top: index * STATION_GAP_PX }}
            >
              <div className="relative min-h-[100svh] overflow-hidden">
                <InteractiveImage
                  src={station.image}
                  alt={station.imageAlt}
                  eager={isHome}
                  fx={FX_BY_STATION[station.id] ?? null}
                  className="pointer-events-auto"
                />
                {isHome && (
                  <div aria-hidden="true" className="atlas-rays">
                    <span style={{ left: "18%" }} />
                    <span style={{ left: "46%", animationDelay: "-3s", width: "70px" }} />
                    <span style={{ left: "68%", animationDelay: "-6s", width: "160px" }} />
                  </div>
                )}
                {index > 0 && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[26%] bg-gradient-to-b from-[#05030a] to-transparent" />
                )}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-[#040812] via-[#040812]/50 to-[#040812]/45 sm:via-[#040812]/30" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-r from-[#040812]/60 via-transparent to-transparent" />

                <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1680px] flex-col justify-between px-5 pt-28 pb-36 sm:px-9 sm:pt-32 sm:pb-40 lg:px-14 lg:pt-36">
                  <Reveal className="flex items-center justify-between gap-3 border-t border-white/35 pt-3 font-mono text-[10px] tracking-[.22em] text-white/85 uppercase">
                    <>
                      <span>Field atlas / {station.index} of 05</span>
                      <span className="hidden sm:block">{station.location}</span>
                      <span>{station.startMeters.toLocaleString()} / 4,200</span>
                    </>
                  </Reveal>

                  <div className="pointer-events-auto relative mt-auto max-w-3xl pb-7 sm:pb-10">
                    {isHome && (
                      <Reveal delay={60} className="mb-5 flex flex-wrap items-center gap-3">
                        <>
                          <span className="inline-flex items-center gap-2 rounded-full border border-[#9de6f0]/45 bg-[#06121f]/70 px-3 py-1.5 font-mono text-[9px] tracking-[0.22em] text-[#c8f2fa] uppercase backdrop-blur-md">
                            <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-[#5eead4] text-[#5eead4]" />
                            Live expedition · 5 ecosystems
                          </span>
                          <span className="hidden items-center gap-2 font-mono text-[9px] tracking-[0.22em] text-white/60 uppercase sm:inline-flex">
                            <Compass className="spin-slow h-3.5 w-3.5 text-[#9de6f0]" />
                            Charting a living planet
                          </span>
                        </>
                      </Reveal>
                    )}

                    <Reveal delay={isHome ? 140 : 80}>
                      <p className="mb-4 font-mono text-[10px] tracking-[.28em] text-[#b8eaff] uppercase">{station.subtitle}</p>
                    </Reveal>

                    <RevealTitle
                      as={isHome ? "h1" : "h2"}
                      text={station.megaTitle}
                      className="font-geometric text-[clamp(3.15rem,9vw,9rem)] leading-[.9] font-bold tracking-[-.065em] text-white uppercase drop-shadow-[0_6px_30px_rgba(0,0,0,.4)]"
                    />

                    <Reveal delay={isHome ? 320 : 200}>
                      <p className="mt-5 max-w-xl font-sans text-[clamp(0.95rem,1.35vw,1.15rem)] leading-relaxed text-white/90 drop-shadow-[0_3px_14px_rgba(0,0,0,.7)]">
                        {station.description}
                      </p>
                    </Reveal>
                    <Reveal delay={isHome ? 420 : 300}>
                      <p className="mt-3 font-editorial text-xl text-white/80 italic sm:text-2xl">{station.fieldNote}</p>
                    </Reveal>

                    {isHome && (
                      <Reveal delay={520} className="mt-7 grid max-w-xl grid-cols-3 gap-3">
                        <>
                          {HOME_STATS.map((s) => (
                            <div key={s.label} className="rounded-xl border border-white/20 bg-[#050e1c]/60 px-3 py-3 backdrop-blur-md sm:px-4">
                              <p className="font-geometric text-xl font-bold text-white sm:text-2xl">
                                <CountUp value={s.v} />
                                <span className="text-[#9de6f0]">{s.suffix}</span>
                              </p>
                              <p className="mt-1 font-mono text-[8px] tracking-[0.18em] text-white/60 uppercase sm:text-[9px]">{s.label}</p>
                            </div>
                          ))}
                        </>
                      </Reveal>
                    )}

                    <Reveal delay={isHome ? 640 : 380} className="mt-7 flex flex-wrap gap-x-5 gap-y-3">
                      <>
                        {station.features.map((feature) => (
                          <button
                            key={feature.id}
                            type="button"
                            onClick={() => onSelectFeature(feature)}
                            className="group inline-flex items-center gap-2 border-b border-white/45 pb-1 font-mono text-[10px] tracking-[.08em] text-white transition-colors hover:border-[#88e7f5] hover:text-[#88e7f5]"
                          >
                            <span>{feature.title}</span>
                            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                          </button>
                        ))}
                      </>
                    </Reveal>
                  </div>

                  {isHome ? (
                    <div className="mt-6">
                      <Marquee items={["Ocean", "Forest", "Desert", "Polar", "Earth", "One living planet"]} />
                      <div className="mt-4 flex items-end justify-between gap-3 border-t border-white/30 pt-4 font-mono text-[9px] tracking-[.2em] text-white/75 uppercase">
                        <span className="hidden sm:inline">{station.index} / 05 &nbsp; A journey across connected ecosystems</span>
                        <span className="flex items-center gap-3 text-white/85">
                          <span className="hidden md:inline">Scroll to travel</span>
                          <span className="scroll-cue-line hidden md:block" />
                          <ChevronDown className="cue-bounce h-4 w-4 text-[#9de6f0]" />
                        </span>
                        {next && (
                          <button
                            type="button"
                            onClick={() => onJumpToStation(next.id)}
                            className="pointer-events-auto flex shrink-0 items-center gap-2 text-white transition-colors hover:text-[#88e7f5]"
                          >
                            <span>Next: {next.megaTitle}</span>
                            <ArrowDown className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-end justify-between gap-3 border-t border-white/30 pt-4 font-mono text-[9px] tracking-[.2em] text-white/75 uppercase">
                      <span>{station.index} / 05 &nbsp; A journey across connected ecosystems</span>
                      <button
                        type="button"
                        onClick={() => onJumpToStation(next ? next.id : FINALE_SCROLL_ID)}
                        className={`pointer-events-auto flex shrink-0 items-center gap-2 transition-colors ${
                          next ? "text-white hover:text-[#88e7f5]" : "text-[#ffd9a9] hover:text-white"
                        }`}
                      >
                        <span>Next: {next ? next.megaTitle : "Finale"}</span>
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <FinaleSection onResetToOrigin={onResetToOrigin} onOpenIndex={onOpenIndex} onJumpToStation={onJumpToStation} />
    </main>
  )
);

RunwayContentOverlay.displayName = "RunwayContentOverlay";
