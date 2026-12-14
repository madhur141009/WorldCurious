import React, { useEffect, useRef, useState } from "react";
import {
  Activity,
  Command,
  Cpu,
  Globe2,
  Search,
  Terminal,
  Zap,
} from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { sound } from "@/lib/audioEngine";
import { cn } from "@/lib/utils";

const CODE_SAMPLES: Record<string, { lang: string; code: string }> = {
  spring: {
    lang: "WaterCycle.ts",
    code: `// Water moves between sea, sky and land
const evaporated = ocean.surface * solarEnergy;
const clouds = condense(evaporated, coolAir);
const rain = clouds.precipitate(overLand);
return runoff(rain, watershed);`,
  },
  shader: {
    lang: "OceanFlow.glsl",
    code: `// Simplified rotating surface current
vec2 wind = normalize(uTradeWind);
float coriolis = sin(latitude) * rotation;
vec2 flow = rotate(wind, coriolis);
gl_FragColor = vec4(flowColor(flow), 1.0);`,
  },
  edge: {
    lang: "Monsoon.ts",
    code: `// Seasonal winds follow shifting pressure
const landHeat = warmLand - coolOcean;
const pressureGradient = measure(landHeat);
const moistAir = drawWind(sea, inland);
 return seasonalRain(moistAir, terrain);`,
  },
};

const REGIONS = [
  { id: "atlantic", label: "North Atlantic", context: "warm current", lon: -2.1, lat: 0.62 },
  { id: "equatorial", label: "Equatorial Pacific", context: "trade winds", lon: 0.16, lat: 0.85 },
  { id: "antarctic", label: "Southern Ocean", context: "circumpolar flow", lon: 2.42, lat: 0.6 },
  { id: "indian", label: "Indian Ocean", context: "monsoon cycle", lon: 1.8, lat: 0.05 },
];

/** Mini 3D Dotted Globe Canvas inside Bento Card 2 */
const DottedGlobeCanvas: React.FC<{ activeLon: number }> = ({ activeLon }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();
  const targetLonRef = useRef(activeLon);
  targetLonRef.current = activeLon;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Precompute Fibonacci sphere points
    const pts: { x: number; y: number; z: number; highlight: boolean }[] = [];
    const N = 340;
    for (let i = 0; i < N; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / N);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      pts.push({
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.cos(phi),
        z: Math.sin(phi) * Math.sin(theta),
        highlight: i % 29 === 0,
      });
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    let rot = activeLon;
    let rafId = 0;

    const draw = () => {
      rafId = requestAnimationFrame(draw);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;

      if (!prefersReduced) {
        rot += 0.0055 + (targetLonRef.current - rot) * 0.02;
      }

      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.54;
      const R = Math.min(w, h) * 0.41;

      // Subtle atmospheric rim halo
      const grad = ctx.createRadialGradient(cx, cy, R * 0.65, cx, cy, R * 1.18);
      grad.addColorStop(0, "rgba(56, 189, 248, 0.02)");
      grad.addColorStop(0.75, "rgba(56, 189, 248, 0.14)");
      grad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2);
      ctx.fill();

      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      const tilt = 0.28;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      const beaconsScreen: [number, number][] = [];

      for (const p of pts) {
        const rx = p.x * cosR - p.z * sinR;
        const rz1 = p.x * sinR + p.z * cosR;
        const ry = p.y * cosT - rz1 * sinT;
        const rz = p.y * sinT + rz1 * cosT;

        if (rz < -0.15) continue; // backface fade
        const sx = cx + rx * R;
        const sy = cy - ry * R;
        const alpha = Math.max(0.12, (rz + 0.2) * 0.85);

        if (p.highlight && rz > 0.15) {
          beaconsScreen.push([sx, sy]);
          ctx.fillStyle = `rgba(245, 158, 11, ${Math.min(1, alpha + 0.3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(186, 230, 253, ${(alpha * 0.68).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Glowing arc links between visible edge beacons
      if (beaconsScreen.length >= 2) {
        ctx.strokeStyle = "rgba(245, 158, 11, 0.42)";
        ctx.lineWidth = 1.1;
        for (let i = 0; i < Math.min(beaconsScreen.length - 1, 4); i++) {
          const [x1, y1] = beaconsScreen[i];
          const [x2, y2] = beaconsScreen[i + 1];
          const mx = (x1 + x2) * 0.5;
          const my = (y1 + y2) * 0.5 - 24;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.quadraticCurveTo(mx, my, x2, y2);
          ctx.stroke();
        }
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [prefersReduced]);

  return <canvas ref={canvasRef} className="h-full w-full block" />;
};

export const SaasBentoSection: React.FC = React.memo(() => {
  const gridRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [codeTab, setCodeTab] = useState<"spring" | "shader" | "edge">("spring");
  const [typedLen, setTypedLen] = useState(40);
  const [region, setRegion] = useState(REGIONS[0]);
  const [cmdFilter, setCmdFilter] = useState("");
  const [burstActive, setBurstActive] = useState(false);
  const [scrubIdx, setScrubIdx] = useState(6);

  const fullCode = CODE_SAMPLES[codeTab].code;

  // Typewriter stream when code tab changes
  useEffect(() => {
    setTypedLen(0);
    const id = window.setInterval(() => {
      setTypedLen((n) => {
        if (n >= fullCode.length) {
          window.clearInterval(id);
          return fullCode.length;
        }
        return n + 4;
      });
    }, 18);
    return () => window.clearInterval(id);
  }, [codeTab, fullCode]);

  // Shared Multi-Card Cursor-Tracking Spotlight Handler
  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    for (const card of cardRefs.current) {
      if (!card) continue;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--card-x", `${(e.clientX - rect.left).toFixed(1)}px`);
      card.style.setProperty("--card-y", `${(e.clientY - rect.top).toFixed(1)}px`);
      card.style.setProperty("--spot-alpha", "1");
    }
  };

  const handleGridPointerLeave = () => {
    for (const card of cardRefs.current) {
      if (!card) continue;
      card.style.setProperty("--spot-alpha", "0");
    }
  };

  const commands = [
    { label: "Trace the water cycle", tag: "WATER" },
    { label: "Follow the North Atlantic current", tag: "CURRENT" },
    { label: "Compare monsoon wind seasons", tag: "WIND" },
    { label: "Find a mineral by its optical property", tag: "MINERAL" },
  ].filter((c) => c.label.toLowerCase().includes(cmdFilter.toLowerCase()));

  // Illustrative seasonal daylight arc; not live observation data.
  const chartBars = [24, 30, 43, 59, 73, 86, 96, 100];

  return (
    <section
      id="saas-bento"
      aria-label="Field note 04: Interconnected ocean systems"
      className="relative w-full border-t border-white/10 bg-[#070709] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <span className="font-mono text-[10px] tracking-[0.24em] text-[#38BDF8] uppercase">
              Field note 04 / 07 · The ocean as a connected system
            </span>
            <h2 className="font-geometric mt-2 text-3xl font-extrabold tracking-tight text-white uppercase sm:text-5xl">
              Ocean{" "}
              <span className="font-editorial font-normal text-[#FBBF24] lowercase italic">
                currents.
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-white/65 sm:text-sm">
            Water, heat, and air are always in motion. Move your cursor across the grid to trace how separate processes connect.
          </p>
        </div>

        {/* 12-Column Shared-Spotlight Bento Grid */}
        <div
          ref={gridRef}
          onPointerMove={handleGridPointerMove}
          onPointerLeave={handleGridPointerLeave}
          className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-12"
        >
          {/* Ocean water cycle — animated path diagram */}
          <div
            ref={(el) => {
              cardRefs.current[0] = el;
            }}
            className="bento-card md:col-span-7"
          >
            <div className="bento-card-inner flex h-full flex-col justify-between p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#F59E0B] uppercase">
                    Field process / 01
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-white sm:text-xl">
                    The water cycle
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playBlip("high");
                    setBurstActive(true);
                    window.setTimeout(() => setBurstActive(false), 1100);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/12 px-3 py-1 font-mono text-[10px] text-[#FBBF24] uppercase transition-colors hover:bg-[#F59E0B]/25"
                >
                  <Zap className="h-3 w-3" />
                  <span>Start flow</span>
                </button>
              </div>

              {/* SVG Animated Beams Diagram */}
              <div className="relative my-6 flex h-44 w-full items-center justify-center">
                <svg
                  viewBox="0 0 560 180"
                  className="h-full w-full overflow-visible"
                >
                  {[
                    "M 70 30 C 170 30, 190 90, 280 90",
                    "M 70 90 L 280 90",
                    "M 70 150 C 170 150, 190 90, 280 90",
                    "M 280 90 C 370 90, 390 45, 490 45",
                    "M 280 90 C 370 90, 390 135, 490 135",
                  ].map((d, idx) => (
                    <g key={idx}>
                      <path
                        d={d}
                        fill="none"
                        stroke="rgba(255,255,255,0.09)"
                        strokeWidth="1.5"
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke={idx % 2 === 0 ? "#F59E0B" : "#38BDF8"}
                        strokeWidth={burstActive ? "3" : "1.8"}
                        className="animate-beam"
                        style={{ animationDelay: `${idx * -0.45}s` }}
                      />
                    </g>
                  ))}

                  {/* Left Source Nodes */}
                  {[
                    { y: 30, label: "SUN" },
                    { y: 90, label: "SEA" },
                    { y: 150, label: "LAND" },
                  ].map((n) => (
                    <g key={n.label} transform={`translate(70, ${n.y})`}>
                      <rect
                        x="-38"
                        y="-14"
                        width="76"
                        height="28"
                        rx="8"
                        fill="#141824"
                        stroke="rgba(255,255,255,0.18)"
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#E5E7EB"
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {n.label}
                      </text>
                    </g>
                  ))}

                  {/* Central AI Hub */}
                  <g transform="translate(280, 90)">
                    <circle
                      r={burstActive ? "36" : "30"}
                      fill="rgba(245, 158, 11, 0.16)"
                      stroke="#F59E0B"
                      strokeWidth="1.5"
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#FBBF24"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      WATER
                    </text>
                  </g>

                  {/* Right Destination Nodes */}
                  {[
                    { y: 45, label: "CLOUDS" },
                    { y: 135, label: "RIVERS" },
                  ].map((n) => (
                    <g key={n.label} transform={`translate(490, ${n.y})`}>
                      <rect
                        x="-42"
                        y="-14"
                        width="84"
                        height="28"
                        rx="8"
                        fill="#141824"
                        stroke="rgba(56,189,248,0.38)"
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#BAE6FD"
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {n.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <p className="text-xs text-white/55">
                Sunlight drives evaporation; water condenses into clouds, falls as rain, and returns to the sea.
              </p>
            </div>
          </div>

          {/* Interactive globe focuses on real ocean systems */}
          <div
            ref={(el) => {
              cardRefs.current[1] = el;
            }}
            className="bento-card md:col-span-5"
          >
            <div className="bento-card-inner flex h-full flex-col justify-between p-6 sm:p-7">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-[#38BDF8] uppercase">
                    <Globe2 className="h-3.5 w-3.5" />
                    Field process / 02
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-white sm:text-xl">
                    Ocean circulation
                  </h3>
                </div>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                  {region.context}
                </span>
              </div>

              <div className="relative my-2 h-44 w-full">
                <DottedGlobeCanvas activeLon={region.lon} />
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {REGIONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      sound.playBlip("mid");
                      setRegion(r);
                    }}
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 text-left font-mono text-[10px] transition-colors",
                      region.id === r.id
                        ? "border-[#38BDF8]/60 bg-[#38BDF8]/15 text-white"
                        : "border-white/8 bg-white/[0.02] text-white/55 hover:text-white"
                    )}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live animated physical-model equations */}
          <div
            ref={(el) => {
              cardRefs.current[2] = el;
            }}
            className="bento-card md:col-span-5"
          >
            <div className="bento-card-inner flex h-full flex-col justify-between p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-[#F59E0B] uppercase">
                  <Terminal className="h-3.5 w-3.5" />
                  Field model / 03
                </span>
                <div className="flex gap-1 rounded-lg border border-white/10 bg-black/40 p-0.5">
                  {(["spring", "shader", "edge"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        sound.playBlip("low");
                        setCodeTab(k);
                      }}
                      className={cn(
                        "rounded-md px-2 py-1 font-mono text-[9px] transition-colors",
                        codeTab === k
                          ? "bg-white/15 text-[#FBBF24]"
                          : "text-white/50 hover:text-white"
                      )}
                    >
                      {CODE_SAMPLES[k].lang}
                    </button>
                  ))}
                </div>
              </div>

              <pre className="my-4 min-h-[126px] overflow-x-auto rounded-xl border border-white/8 bg-[#06070b] p-3.5 font-mono text-[11px] leading-relaxed text-[#BAE6FD]">
                <code>{fullCode.slice(0, typedLen)}</code>
                <span className="inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-[#F59E0B]" />
              </pre>

              <p className="text-xs text-white/55">
                Simplified models show the relationships — real weather and current systems are more complex.
              </p>
            </div>
          </div>

          {/* Interactive field index: search for a phenomenon */}
          <div
            ref={(el) => {
              cardRefs.current[3] = el;
            }}
            className="bento-card md:col-span-4"
          >
            <div className="bento-card-inner flex h-full flex-col justify-between p-6">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-white/65 uppercase">
                  <Command className="h-3.5 w-3.5 text-[#38BDF8]" />
                  Field index
                </span>
                <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[9px] text-white/55">
                  TOPIC
                </kbd>
              </div>

              <div className="my-4 rounded-xl border border-white/10 bg-[#07080d] p-2.5">
                <div className="flex items-center gap-2 border-b border-white/8 pb-2">
                  <Search className="h-3.5 w-3.5 text-white/40" />
                  <input
                    type="text"
                    value={cmdFilter}
                    onChange={(e) => setCmdFilter(e.target.value)}
                    placeholder="Find a phenomenon..."
                    aria-label="Search real-world phenomena"
                    className="w-full bg-transparent font-mono text-xs text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
                <div className="mt-2 space-y-1">
                  {commands.map((cmd) => (
                    <div
                      key={cmd.label}
                      className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs text-white/80 hover:bg-white/[0.06]"
                    >
                      <span className="truncate pr-2">{cmd.label}</span>
                      <span className="font-mono text-[9px] text-[#F59E0B]">
                        {cmd.tag}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-xs text-white/55">
                A small index of natural patterns explored across this journal.
              </p>
            </div>
          </div>

          {/* Illustrative seasonal daylight cycle, not a live observation */}
          <div
            ref={(el) => {
              cardRefs.current[4] = el;
            }}
            className="bento-card md:col-span-3"
          >
            <div className="bento-card-inner flex h-full flex-col justify-between p-6">
              <div>
                <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-emerald-400 uppercase">
                  <Activity className="h-3.5 w-3.5" />
                  Field process / 04
                </span>
                <p className="font-geometric mt-2 text-3xl font-extrabold text-white">
                  {scrubIdx < 3 ? "Winter" : scrubIdx < 6 ? "Spring" : "Summer"}
                </p>
                <p className="text-[11px] text-white/50">
                  Relative daylight · illustrative
                </p>
              </div>

              <div
                className="my-4 flex h-28 items-end gap-1.5 pt-4"
                aria-label="Illustration of seasonal daylight changes at a high northern latitude"
              >
                {chartBars.map((val, i) => {
                  const active = i <= scrubIdx;
                  return (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Inspect part ${i + 1} of the illustrative seasonal daylight cycle`}
                      onPointerEnter={() => setScrubIdx(i)}
                      onClick={() => setScrubIdx(i)}
                      style={{ height: `${val}%` }}
                      className={cn(
                        "flex-1 rounded-t-md transition-all",
                        active
                          ? "bg-gradient-to-t from-[#F59E0B] to-[#FBBF24]"
                          : "bg-white/10 hover:bg-white/20"
                      )}
                    />
                  );
                })}
              </div>

              <p className="flex items-center gap-1.5 font-mono text-[10px] text-white/50 uppercase">
                <Cpu className="h-3 w-3 text-[#F59E0B]" />
                Winter → spring → summer
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

SaasBentoSection.displayName = "SaasBentoSection";
