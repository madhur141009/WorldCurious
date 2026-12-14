import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Sparkles } from "lucide-react";
import { useIsMobile, useReducedMotion } from "@/hooks/useReducedMotion";

export const PortalZoomSection: React.FC = React.memo(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const isMobile = useIsMobile(768);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Vector mask group scales cleanly around the central letter O (at 800, 450 in 1600x900 viewBox)
  const portalScale = useTransform(
    scrollYProgress,
    [0.04, 0.74],
    [1, isMobile ? 26 : 36]
  );
  const apertureRadius = useTransform(scrollYProgress, [0.16, 0.52], [0, 48]);
  const curtainOpacity = useTransform(scrollYProgress, [0.58, 0.8], [1, 0]);
  const introLabelOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const innerBgScale = useTransform(scrollYProgress, [0, 1], [1.16, 1.0]);
  const revealedCardOpacity = useTransform(scrollYProgress, [0.56, 0.8], [0, 1]);
  const revealedCardY = useTransform(scrollYProgress, [0.56, 0.8], [36, 0]);

  if (prefersReduced) {
    return (
      <section
        id="portal-zoom"
        aria-label="Field note on monsoon weather systems"
        className="relative w-full overflow-hidden border-y border-white/10 py-24 px-5 sm:px-10"
      >
        <div className="mx-auto max-w-6xl rounded-3xl border border-white/15 bg-[#0c0e15] p-8 sm:p-14">
          <span className="font-mono text-[10px] tracking-[0.24em] text-[#38BDF8] uppercase">
            Field note 02 / 07 · Monsoon weather systems
          </span>
          <h2 className="portal-animated-fill font-geometric mt-3 text-5xl font-extrabold uppercase sm:text-7xl">
            MONSOON
          </h2>
          <p className="mt-4 max-w-xl text-base text-white/75">
            A monsoon is a seasonal reversal of winds. Heating differences between land and ocean help shift pressure and draw moist air inland.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="portal-zoom"
      ref={sectionRef}
      aria-label="Field note 02: Monsoon weather systems revealed through a typography portal"
      className="relative h-[240vh] w-full"
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden bg-[#070709]">
        {/* LAYER 1 (Inside the Portal): Full-bleed living visual cinema */}
        <motion.div
          style={{ scale: innerBgScale }}
          className="absolute inset-0 z-0 will-change-transform"
        >
          <img
            src="/images/atlas/polar.jpg"
            alt="A dramatic cloud and ice landscape in a polar atmosphere"
            className="h-full w-full object-cover brightness-95 saturate-125"
          />
          {/* Moving atmospheric light wash over the artwork */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 mix-blend-screen opacity-65"
            style={{
              background:
                "radial-gradient(50% 50% at 50% 50%, rgba(56,189,248,0.28), rgba(245,158,11,0.22) 48%, transparent 80%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/40 to-[#070709]/70"
          />
        </motion.div>

        {/* LAYER 2: Revealed Editorial Story Card once camera flies through the letter O */}
        <motion.div
          style={{ opacity: revealedCardOpacity, y: revealedCardY }}
          className="relative z-10 mx-auto max-w-3xl px-6 text-center will-change-transform"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/45 bg-[#070709]/75 px-4 py-1.5 font-mono text-[10px] tracking-[0.22em] text-[#FBBF24] uppercase backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            Weather note · Seasonal winds
          </span>
          <h2 className="font-geometric mt-5 text-[clamp(2.1rem,5.4vw,4.5rem)] leading-[0.96] font-extrabold tracking-tight text-white uppercase drop-shadow-[0_8px_32px_rgba(0,0,0,0.8)]">
            Moving air{" "}
            <span className="font-editorial font-normal text-[#FBBF24] lowercase italic">
              shapes whole seasons.
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
            A monsoon is a seasonal reversal of winds. Heating differences between land and ocean help shift pressure and draw moist air inland.
          </p>
        </motion.div>

        {/* LAYER 3: Vector SVG Knockout Mask Curtain (scales cleanly to 36x without pixelation) */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: curtainOpacity }}
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
        >
          <svg
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
          >
            <defs>
              <mask id="kinetic-portal-mask">
                {/* White = solid dark curtain; Black = transparent window showing the live scene */}
                <rect x="0" y="0" width="1600" height="900" fill="white" />
                <motion.g
                  style={{
                    scale: portalScale,
                    transformOrigin: "800px 450px",
                  }}
                >
                  <text
                    x="800"
                    y="454"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="black"
                    fontFamily="Syne, Plus Jakarta Sans, sans-serif"
                    fontWeight="800"
                    fontSize={isMobile ? "124" : "168"}
                    letterSpacing="-4"
                  >
                    MONSOON
                  </text>
                  {/* Smoothly opens the center of 'O' only after zoom begins so entry letterforms stay 100% pure */}
                  <motion.circle cx="848" cy="454" r={apertureRadius} fill="black" />
                </motion.g>
              </mask>
            </defs>

            <rect
              x="0"
              y="0"
              width="1600"
              height="900"
              fill="#070709"
              mask="url(#kinetic-portal-mask)"
            />
          </svg>

          {/* Subtle prompt before flying into the O */}
          <motion.div
            style={{ opacity: introLabelOpacity }}
            className="absolute inset-x-0 top-24 flex flex-col items-center gap-2 px-4 text-center sm:top-28"
          >
            <span className="font-mono text-[10px] tracking-[0.26em] text-[#38BDF8] uppercase">
              Field note 02 / 07 · Weather systems
            </span>
            <span className="font-mono text-[11px] tracking-[0.18em] text-white/55 uppercase">
              Scroll to fly through the letterforms ↓
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
});

PortalZoomSection.displayName = "PortalZoomSection";
