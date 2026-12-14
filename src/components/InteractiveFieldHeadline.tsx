import React from "react";
import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface LetterRowProps {
  text: string;
  className: string;
  outlined?: boolean;
  delayBase: number;
}

const LetterRow: React.FC<LetterRowProps> = ({
  text,
  className,
  outlined = false,
  delayBase,
}) => {
  let index = 0;
  return (
    <span className={cn("field-word-row", className)} aria-label={text}>
      {text.split(" ").map((word, wordIndex) => (
        <React.Fragment key={`${word}-${wordIndex}`}>
          <span className="field-word" aria-hidden="true">
            {Array.from(word).map((letter) => {
              const i = index++;
              return (
                <span
                  key={`${letter}-${i}`}
                  className={cn(
                    "field-letter",
                    outlined && "field-letter-outline",
                    i % 3 === 1 && "field-letter-drift"
                  )}
                  style={{ animationDelay: `${delayBase + i * 55}ms` }}
                >
                  {letter}
                </span>
              );
            })}
          </span>
          {wordIndex < text.split(" ").length - 1 && <span aria-hidden="true">&nbsp;</span>}
        </React.Fragment>
      ))}
    </span>
  );
};

interface InteractiveFieldHeadlineProps {
  onExplore: () => void;
}

export const InteractiveFieldHeadline: React.FC<InteractiveFieldHeadlineProps> = React.memo(
  ({ onExplore }) => {
    return (
      <section
        id="world-home"
        aria-label="World in Motion — an interactive field index"
        className="relative isolate flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#080b08] px-4 pt-24 pb-5 sm:px-8 sm:pt-28 sm:pb-7 lg:px-10"
      >
        {/* Cinematic real-world hero backdrop */}
        <div aria-hidden="true" className="absolute inset-0 z-[-1] overflow-hidden">
          <img
            src="/images/atlas/ocean.jpg"
            alt=""
            fetchPriority="high"
            className="field-hero-photo absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070a08] via-[#070a08]/66 to-[#050709]/68" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_56%_41%,rgba(111,163,116,0.16),transparent_78%)]" />
          <div className="field-microgrid absolute inset-0 opacity-70" />
          <div className="hero-aurora-orb hero-aurora-one" />
          <div className="hero-aurora-orb hero-aurora-two" />

          {/* Small naturally moving constellation */}
          <svg viewBox="0 0 1000 500" className="pointer-events-none absolute right-[4%] top-[10%] h-[55%] w-[36%] opacity-45" preserveAspectRatio="none">
            <path className="constellation-path" d="M80 120L235 214L390 95L535 270L730 120L905 230" />
            <path className="constellation-path constellation-path-dim" d="M390 95L450 34L535 270L645 355" />
            {[[80,120],[235,214],[390,95],[535,270],[730,120],[905,230],[450,34],[645,355]].map(([cx,cy],i)=>(
              <circle key={i} className="constellation-node" cx={cx} cy={cy} r={i%3===0?3:1.7} style={{animationDelay:`${i*240}ms`}} />
            ))}
          </svg>
        </div>

        {/* Editorial index bar */}
        <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/20 pb-3 font-mono text-[9px] tracking-[.23em] text-white/70 uppercase sm:text-[10px]">
          <span className="flex items-center gap-2">
            <span className="field-status-dot" />
            Real-world phenomena / interactive journal
          </span>
          <span className="hidden sm:inline">Five environments · many ways to look</span>
          <span>Earth / 01</span>
        </div>

        {/* Huge cursor-reactive editorial headline */}
        <div className="relative z-10 my-auto flex min-h-[58vh] flex-col justify-center py-12 sm:min-h-[58vh] lg:py-8">
          <p className="field-head-kicker mb-3 font-mono text-[9px] tracking-[.3em] text-[#c8ef74] uppercase sm:text-[10px]">
            A field journal of connected systems
          </p>

          <h1 className="field-display-heading select-none">
            <LetterRow
              text="WORLD"
              delayBase={120}
              className="field-row-solid"
            />
            <LetterRow
              text="IN MOTION"
              delayBase={380}
              outlined
              className="field-row-outline"
            />
          </h1>

          <div className="field-head-bottom mt-4 flex flex-col gap-5 sm:mt-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-lg">
              <p className="field-head-subtitle font-editorial text-[clamp(1.6rem,3vw,2.8rem)] leading-none text-[#c8ef74] italic">
                Matter is always moving.
              </p>
              <p className="mt-3 max-w-md text-[13px] leading-relaxed text-white/75 sm:text-[15px]">
                From tides pulled by the Moon to rivers of air across a forest canopy, explore the small forces that shape a living planet.
              </p>
            </div>

            <button type="button" onClick={onExplore} className="field-begin-button group inline-flex w-fit shrink-0 items-center gap-3 rounded-full bg-[#c8ef74] px-5 py-3 font-mono text-[10px] font-bold tracking-[.14em] text-[#12150d] uppercase transition-all hover:scale-[1.035] hover:bg-[#d9ff8c]">
              <span>Enter the field index</span>
              <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-1" />
            </button>
          </div>
        </div>

        {/* Content chips are real natural phenomena, not studio services */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-3 font-mono text-[8px] tracking-[.16em] text-white/60 uppercase sm:text-[9px]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {[
              "Lunar tides",
              "Coriolis force",
              "Cloud streets",
              "Seed dispersal",
              "Crystal growth",
            ].map((item) => (
              <span key={item} className="flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-[#c8ef74]" />{item}
              </span>
            ))}
          </div>
          <span className="hidden sm:inline">Scroll to move · Hover a letter</span>
        </div>
      </section>
    );
  }
);

InteractiveFieldHeadline.displayName = "InteractiveFieldHeadline";