import React from "react";
import { ArrowDown, BookOpen, RotateCcw, Sparkles } from "lucide-react";
import { CONTACT_SCROLL_ID, FINALE_SCROLL_ID } from "@/data/editionsData";
import { InteractiveImage } from "@/components/InteractiveImage";
import { CountUp, Reveal, RevealTitle } from "@/components/motion";

interface FinaleSectionProps {
  onResetToOrigin: () => void;
  onOpenIndex: () => void;
  onJumpToStation: (id: string) => void;
}

const STATS = [
  { v: 5, label: "Landscapes" },
  { v: 10, label: "Field notes" },
  { v: 4200, label: "Meters flown" },
  { v: 1, label: "Living planet" },
];

/** The closing chapter. The flight ends here — the footer follows directly beneath it. */
export const FinaleSection: React.FC<FinaleSectionProps> = React.memo(
  ({ onResetToOrigin, onOpenIndex, onJumpToStation }) => (
    <section
      id={FINALE_SCROLL_ID}
      aria-label="Finale — the journey continues"
      className="pointer-events-auto relative min-h-[100svh] overflow-hidden"
    >
      <InteractiveImage
        src="/images/atlas/earth.jpg"
        alt="Clouds and the Earth's surface seen from high above, glowing at the horizon"
        fx="stars"
      />
      {/* Soft hand-off from the runway above, and into the footer below */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[26%] bg-gradient-to-b from-[#05030a] to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-[#040812] via-[#040812]/55 to-[#040812]/50" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3] overflow-hidden">
        <span className="aurora-blob top-[22%] left-[8%] h-64 w-64 bg-[#1e6fff]/45" />
        <span className="aurora-blob top-[38%] right-[10%] h-72 w-72 bg-[#a855f7]/40" style={{ animationDelay: "-4s" }} />
        <span className="aurora-blob bottom-[16%] left-[38%] h-56 w-56 bg-[#2dd4bf]/35" style={{ animationDelay: "-7s" }} />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1680px] flex-col justify-between px-5 pt-28 pb-10 sm:px-9 sm:pt-32 lg:px-14 lg:pt-36">
        <Reveal className="flex items-center justify-between gap-3 border-t border-white/35 pt-3 font-mono text-[10px] tracking-[.22em] text-white/85 uppercase">
          <>
            <span>Field atlas / Finale</span>
            <span className="hidden sm:block">A view from above</span>
            <span>4,200 / 4,200</span>
          </>
        </Reveal>

        <div className="mx-auto my-auto flex w-full max-w-4xl flex-col items-center py-10 text-center">
          <Reveal delay={80}>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ffd9a9]/50 bg-[#140d04]/70 px-4 py-1.5 font-mono text-[9px] tracking-[0.24em] text-[#ffd9a9] uppercase backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              Journey complete · 5 of 5 ecosystems
            </span>
          </Reveal>

          <div className="mt-5">
            <RevealTitle
              as="h2"
              text="THE JOURNEY"
              className="font-geometric text-[clamp(2.6rem,7.5vw,6.5rem)] leading-[.92] font-bold tracking-[-.06em] text-white uppercase drop-shadow-[0_6px_30px_rgba(0,0,0,.45)]"
            />
            <Reveal delay={260}>
              <p className="font-editorial text-[clamp(2rem,5.5vw,4.5rem)] leading-tight font-light text-[#ffd9a9] italic">
                continues wherever you look.
              </p>
            </Reveal>
          </div>

          <Reveal delay={380}>
            <p className="mx-auto mt-5 max-w-xl font-sans text-[clamp(0.95rem,1.35vw,1.1rem)] leading-relaxed text-white/85">
              From sunlit shallows to desert night, frozen seas to the thin blue atmosphere —
              every landscape you crossed belongs to one connected, living planet.
            </p>
          </Reveal>

          <Reveal delay={500} className="mt-8 grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            <>
              {STATS.map((s) => (
                <div key={s.label} className="rounded-xl border border-white/20 bg-[#050e1c]/65 px-3 py-4 backdrop-blur-md">
                  <p className="font-geometric text-2xl font-bold text-white sm:text-3xl">
                    <CountUp value={s.v} />
                  </p>
                  <p className="mt-1 font-mono text-[8px] tracking-[0.18em] text-white/60 uppercase sm:text-[9px]">
                    {s.label}
                  </p>
                </div>
              ))}
            </>
          </Reveal>

          <Reveal delay={620} className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <>
              <button
                type="button"
                onClick={onResetToOrigin}
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#081127] uppercase transition-colors hover:bg-[#a9eaf2]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Fly the atlas again
              </button>
              <button
                type="button"
                onClick={onOpenIndex}
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-[#050e1c]/60 px-6 py-3 font-mono text-[10px] tracking-[0.14em] text-white uppercase backdrop-blur-md transition-colors hover:border-white hover:bg-white/10"
              >
                <BookOpen className="h-3.5 w-3.5" />
                All field notes
              </button>
            </>
          </Reveal>
        </div>

        <div>
          <div className="shimmer-rule h-px w-full" />
          <div className="mt-4 flex items-center justify-between gap-3 font-mono text-[9px] tracking-[.2em] text-white/75 uppercase">
            <span className="hidden sm:inline">Field Atlas · The living planet</span>
            <span className="sm:hidden">Field Atlas</span>
            <button
              type="button"
              onClick={() => onJumpToStation(CONTACT_SCROLL_ID)}
              className="flex shrink-0 items-center gap-2 text-white transition-colors hover:text-[#88e7f5]"
            >
              <span>Contact &amp; details</span>
              <ArrowDown className="cue-bounce h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
);

FinaleSection.displayName = "FinaleSection";
