import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowDown, Flame, Orbit, RotateCcw, Sparkles } from "lucide-react";
import { GRAVITY_PILLS, type PhysicsPillDef } from "@/data/showcaseData";
import { MagneticButton } from "@/components/MagneticButton";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { sound } from "@/lib/audioEngine";
import { cn } from "@/lib/utils";

interface RigidPill {
  id: number;
  label: string;
  accent: PhysicsPillDef["accent"];
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
  vAngle: number;
  radius: number;
}

const ACCENT_PALETTE: Record<
  PhysicsPillDef["accent"],
  { bg: string; border: string; text: string; dot: string }
> = {
  amber: {
    bg: "rgba(245, 158, 11, 0.14)",
    border: "rgba(251, 191, 36, 0.65)",
    text: "#FEF3C7",
    dot: "#F59E0B",
  },
  cyan: {
    bg: "rgba(56, 189, 248, 0.14)",
    border: "rgba(103, 232, 249, 0.6)",
    text: "#E0F2FE",
    dot: "#38BDF8",
  },
  emerald: {
    bg: "rgba(52, 211, 153, 0.13)",
    border: "rgba(110, 231, 183, 0.55)",
    text: "#D1FAE5",
    dot: "#34D399",
  },
  rose: {
    bg: "rgba(251, 113, 133, 0.14)",
    border: "rgba(253, 164, 175, 0.58)",
    text: "#FFE4E6",
    dot: "#FB7185",
  },
  ivory: {
    bg: "rgba(255, 255, 255, 0.08)",
    border: "rgba(255, 255, 255, 0.34)",
    text: "#F5F5F7",
    dot: "#E5E7EB",
  },
};

interface GravityHeroProps {
  onExploreNext: () => void;
  onOpenAtlas: () => void;
}

export const GravityHero: React.FC<GravityHeroProps> = React.memo(
  ({ onExploreNext, onOpenAtlas }) => {
    const prefersReduced = useReducedMotion();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const arenaRef = useRef<HTMLDivElement>(null);
    const [zeroG, setZeroG] = useState(false);

    const zeroGRef = useRef(false);
    zeroGRef.current = zeroG;

    const bodiesRef = useRef<RigidPill[]>([]);
    const spawnFnRef = useRef<() => void>(() => {});

    const triggerShockwave = useCallback(() => {
      sound.playStationJump();
      const bodies = bodiesRef.current;
      for (const b of bodies) {
        b.vy = -(10 + Math.random() * 11);
        b.vx += (Math.random() - 0.5) * 16;
        b.vAngle = (Math.random() - 0.5) * 0.18;
      }
    }, []);

    const toggleZeroG = useCallback(() => {
      sound.playBlip("mid");
      setZeroG((prev) => {
        const next = !prev;
        if (next) {
          for (const b of bodiesRef.current) {
            b.vy = -1.5 - Math.random() * 3.5;
            b.vx += (Math.random() - 0.5) * 4;
            b.vAngle = (Math.random() - 0.5) * 0.05;
          }
        }
        return next;
      });
    }, []);

    useEffect(() => {
      const canvas = canvasRef.current;
      const arena = arenaRef.current;
      if (!canvas || !arena) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      let width = arena.clientWidth;
      let height = arena.clientHeight;
      let rafId = 0;
      let visible = true;

      const pointer = {
        x: -999,
        y: -999,
        px: -999,
        py: -999,
        down: false,
        grabbedId: -1,
      };

      const buildBodies = () => {
        const compact = width < 640;
        const count = compact ? 10 : GRAVITY_PILLS.length;
        const fontSize = compact ? 11.5 : 13.5;
        ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;

        const nextBodies: RigidPill[] = [];
        for (let i = 0; i < count; i++) {
          const def = GRAVITY_PILLS[i];
          const textW = ctx.measureText(def.label.toUpperCase()).width;
          const pillW = Math.min(width - 28, Math.round(textW + (compact ? 38 : 48)));
          const pillH = compact ? 34 : 42;
          const cols = compact ? 2 : 4;
          const col = i % cols;
          const row = Math.floor(i / cols);
          const laneW = (width - 40) / cols;

          nextBodies.push({
            id: i,
            label: def.label,
            accent: def.accent,
            x: 20 + laneW * (col + 0.5) + (Math.random() - 0.5) * 24,
            y: prefersReduced
              ? height - pillH * 0.7 - row * (pillH + 10)
              : -35 - row * 62 - Math.random() * 35,
            vx: prefersReduced ? 0 : (Math.random() - 0.5) * 3.2,
            vy: 0,
            w: pillW,
            h: pillH,
            angle: prefersReduced ? 0 : (Math.random() - 0.5) * 0.28,
            vAngle: prefersReduced ? 0 : (Math.random() - 0.5) * 0.03,
            // Effective collision proxy radius scaled neatly to capsule dimensions
            radius: Math.sqrt(pillW * pillH) * 0.44,
          });
        }
        bodiesRef.current = nextBodies;
      };

      const resize = () => {
        width = Math.max(280, arena.clientWidth);
        height = Math.max(240, arena.clientHeight);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (bodiesRef.current.length === 0) {
          buildBodies();
        } else {
          for (const b of bodiesRef.current) {
            b.x = Math.min(Math.max(b.w / 2, b.x), width - b.w / 2);
            b.y = Math.min(Math.max(b.h / 2, b.y), height - b.h / 2);
          }
        }
      };

      spawnFnRef.current = () => {
        sound.playBlip("low");
        buildBodies();
      };

      resize();

      const getLocalCoords = (clientX: number, clientY: number) => {
        const rect = canvas.getBoundingClientRect();
        return {
          x: clientX - rect.left,
          y: clientY - rect.top,
        };
      };

      const onPointerDown = (e: PointerEvent) => {
        const pt = getLocalCoords(e.clientX, e.clientY);
        pointer.x = pt.x;
        pointer.y = pt.y;
        pointer.px = pt.x;
        pointer.py = pt.y;
        pointer.down = true;

        // Check if user grabbed a pill
        for (let i = bodiesRef.current.length - 1; i >= 0; i--) {
          const b = bodiesRef.current[i];
          const dx = pt.x - b.x;
          const dy = pt.y - b.y;
          if (Math.abs(dx) < b.w * 0.55 && Math.abs(dy) < b.h * 0.75) {
            pointer.grabbedId = b.id;
            sound.playBlip("high");
            canvas.setPointerCapture?.(e.pointerId);
            break;
          }
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        const pt = getLocalCoords(e.clientX, e.clientY);
        pointer.px = pointer.x;
        pointer.py = pointer.y;
        pointer.x = pt.x;
        pointer.y = pt.y;

        // Gentle hover knock when skimming across pills with a mouse
        if (!pointer.down && e.pointerType === "mouse" && !prefersReduced) {
          const mvx = Math.max(-14, Math.min(14, pt.x - pointer.px));
          const mvy = Math.max(-14, Math.min(14, pt.y - pointer.py));
          if (Math.hypot(mvx, mvy) > 1.2) {
            for (const b of bodiesRef.current) {
              const dist = Math.hypot(pt.x - b.x, pt.y - b.y);
              if (dist < b.w * 0.48) {
                b.vx += mvx * 0.24;
                b.vy += mvy * 0.24 - 0.6;
                b.vAngle += mvx * 0.004;
              }
            }
          }
        }
      };

      const onPointerUp = () => {
        pointer.down = false;
        pointer.grabbedId = -1;
      };

      const onPointerLeave = () => {
        pointer.down = false;
        pointer.grabbedId = -1;
        pointer.x = -999;
        pointer.y = -999;
      };

      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { passive: true });
      canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });
      window.addEventListener("resize", resize, { passive: true });

      const io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
        },
        { rootMargin: "120px" }
      );
      io.observe(arena);

      const drawCapsule = (b: RigidPill, isGrabbed: boolean) => {
        const pal = ACCENT_PALETTE[b.accent];
        const r = b.h / 2;
        const hw = b.w / 2;
        const hh = b.h / 2;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);

        ctx.beginPath();
        ctx.roundRect(-hw, -hh, b.w, b.h, r);

        ctx.fillStyle = isGrabbed ? "rgba(245, 158, 11, 0.28)" : pal.bg;
        ctx.fill();

        ctx.lineWidth = isGrabbed ? 1.8 : 1.15;
        ctx.strokeStyle = isGrabbed ? "#FBBF24" : pal.border;
        ctx.stroke();

        // Status dot on left of capsule
        ctx.beginPath();
        ctx.arc(-hw + 16, 0, 3.3, 0, Math.PI * 2);
        ctx.fillStyle = pal.dot;
        ctx.fill();

        // Crisp monospace label
        const compact = width < 640;
        ctx.font = `600 ${compact ? 11 : 12.5}px "JetBrains Mono", monospace`;
        ctx.fillStyle = pal.text;
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        ctx.fillText(b.label.toUpperCase(), -hw + 27, 0.5);

        ctx.restore();
      };

      const step = () => {
        rafId = requestAnimationFrame(step);
        if (!visible) return;

        const bodies = bodiesRef.current;
        const gravity = prefersReduced ? 0 : zeroGRef.current ? 0.0 : 0.42;
        const damping = zeroGRef.current ? 0.992 : 0.985;

        if (!prefersReduced) {
          for (const b of bodies) {
            if (pointer.grabbedId === b.id && pointer.down) {
              const tx = Math.min(Math.max(b.w / 2, pointer.x), width - b.w / 2);
              const ty = Math.min(Math.max(b.h / 2, pointer.y), height - b.h / 2);
              b.vx = (tx - b.x) * 0.35;
              b.vy = (ty - b.y) * 0.35;
              b.x = tx;
              b.y = ty;
              b.angle *= 0.9;
              continue;
            }

            b.vy += gravity;
            if (zeroGRef.current) {
              // Gentle cosmic drift in Zero-G
              b.vy += Math.sin(performance.now() * 0.0015 + b.id) * 0.015;
            }

            b.vx *= damping;
            b.vy *= damping;
            b.vAngle *= 0.95;

            b.x += b.vx;
            b.y += b.vy;
            b.angle += b.vAngle;

            // Keep angles readable (-42deg to +42deg) with soft restoring torque on floor
            if (b.angle > 0.75) {
              b.angle = 0.75;
              b.vAngle *= -0.4;
            } else if (b.angle < -0.75) {
              b.angle = -0.75;
              b.vAngle *= -0.4;
            }

            const halfW = (Math.abs(Math.cos(b.angle)) * b.w + Math.abs(Math.sin(b.angle)) * b.h) * 0.5;
            const halfH = (Math.abs(Math.sin(b.angle)) * b.w + Math.abs(Math.cos(b.angle)) * b.h) * 0.5;

            // Floor collision
            if (b.y + halfH > height - 8) {
              b.y = height - 8 - halfH;
              b.vy *= -0.48;
              b.vx *= 0.9;
              b.angle *= 0.92;
              if (Math.abs(b.vy) < 0.45) b.vy = 0;
            }
            // Ceiling boundary (for Zero-G & shockwaves)
            if (b.y - halfH < 8 && zeroGRef.current) {
              b.y = 8 + halfH;
              b.vy *= -0.65;
            } else if (b.y < -360) {
              b.y = -360;
              b.vy = 0;
            }

            // Left / Right walls
            if (b.x - halfW < 8) {
              b.x = 8 + halfW;
              b.vx *= -0.6;
            } else if (b.x + halfW > width - 8) {
              b.x = width - 8 - halfW;
              b.vx *= -0.6;
            }
          }

          // Pairwise capsule-box impulse separation (2 solver iterations for stable stacking)
          for (let iter = 0; iter < 2; iter++) {
            for (let i = 0; i < bodies.length; i++) {
              for (let j = i + 1; j < bodies.length; j++) {
                const a = bodies[i];
                const b = bodies[j];

                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const minX = (a.w + b.w) * 0.47;
                const minY = (a.h + b.h) * 0.52;

                if (Math.abs(dx) < minX && Math.abs(dy) < minY) {
                  const overlapX = minX - Math.abs(dx);
                  const overlapY = minY - Math.abs(dy);

                  if (overlapY < overlapX) {
                    const sign = dy >= 0 ? 1 : -1;
                    const push = overlapY * 0.5;
                    if (pointer.grabbedId !== a.id) a.y -= sign * push;
                    if (pointer.grabbedId !== b.id) b.y += sign * push;

                    const rvy = b.vy - a.vy;
                    if (rvy * sign < 0) {
                      const imp = rvy * 0.36;
                      a.vy += imp;
                      b.vy -= imp;
                      a.vAngle += (dx / minX) * 0.004;
                      b.vAngle -= (dx / minX) * 0.004;
                    }
                  } else {
                    const sign = dx >= 0 ? 1 : -1;
                    const push = overlapX * 0.5;
                    if (pointer.grabbedId !== a.id) a.x -= sign * push;
                    if (pointer.grabbedId !== b.id) b.x += sign * push;

                    const rvx = b.vx - a.vx;
                    if (rvx * sign < 0) {
                      const imp = rvx * 0.42;
                      a.vx += imp;
                      b.vx -= imp;
                    }
                  }
                }
              }
            }
          }
        }

        // Render arena
        ctx.clearRect(0, 0, width, height);

        // Subtle horizon floor glow
        const floorGrad = ctx.createLinearGradient(0, height - 80, 0, height);
        floorGrad.addColorStop(0, "rgba(245, 158, 11, 0)");
        floorGrad.addColorStop(1, "rgba(245, 158, 11, 0.07)");
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, height - 80, width, 80);

        for (const b of bodies) {
          drawCapsule(b, pointer.grabbedId === b.id && pointer.down);
        }
      };

      rafId = requestAnimationFrame(step);

      return () => {
        cancelAnimationFrame(rafId);
        io.disconnect();
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("resize", resize);
      };
    }, [prefersReduced]);

    return (
      <section
        id="gravity-hero"
        aria-label="Kinetic Lab Hero and Interactive Gravity Playground"
        className="studio-grid relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-24 pb-8 sm:pt-28 sm:pb-10"
      >
        {/* Ambient radial top spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px]"
          style={{
            background:
              "radial-gradient(55% 65% at 50% 10%, rgba(245,158,11,0.14) 0%, rgba(56,189,248,0.08) 44%, transparent 78%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
          {/* Top metadata strip */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 font-mono text-[10px] tracking-[0.22em] text-white/55 uppercase"
          >
            <span className="flex items-center gap-2 text-[#c8ef74]">
              <Sparkles className="h-3.5 w-3.5" />
              Field index 01 / 07 · The living world, in motion
            </span>
            <span className="hidden md:inline">
              Earth's small forces · connected at planetary scale
            </span>
            <span className="text-emerald-400">Touch / Mouse / Scroll</span>
          </motion.div>

          {/* Monumental Studio Headline */}
          <div className="mt-5 lg:mt-6">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <h1 className="field-display-heading" aria-label="World in Motion">
                <span className="field-word-row field-row-solid" aria-hidden="true">
                  {Array.from("WORLD").map((ch, idx) => (
                    <span key={idx} className="field-letter">{ch}</span>
                  ))}
                </span>
                <span className="field-word-row field-row-outline" aria-hidden="true">
                  {Array.from("IN MOTION").map((ch, idx) => (
                    ch === " " ? <span key={idx} className="field-space">&nbsp;</span> : (
                      <span key={idx} className={cn("field-letter field-letter-outline", idx % 4 === 2 && "field-letter-drift")}>{ch}</span>
                    )
                  ))}
                </span>
              </h1>
              <p className="font-editorial mt-3 text-[clamp(1.8rem,4vw,3.4rem)] font-normal text-[#c8ef74] italic">
                — nature, at full scale.
              </p>
            </motion.div>

          </div>

          <div className="mt-5 flex flex-col justify-between gap-5 sm:flex-row sm:items-end lg:mt-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl"
            >
              <p className="text-sm leading-relaxed text-white/70 sm:text-base">
                The Moon moves the tides. Warm air lifts a storm. A seed travels on the wind.
                Explore the quiet forces linking land, sea, sky, and life.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <MagneticButton
                  onClick={onExploreNext}
                  className="rounded-full bg-white px-6 py-3 font-mono text-[11px] font-bold tracking-[0.14em] text-[#070709] uppercase transition-colors hover:bg-[#FBBF24]"
                >
                  <span>Explore 7 Phenomena</span>
                  <ArrowDown className="ml-2 h-3.5 w-3.5" />
                </MagneticButton>

                <MagneticButton
                  onClick={onOpenAtlas}
                  className="rounded-full border border-white/20 bg-white/[0.04] px-5 py-3 font-mono text-[11px] tracking-[0.14em] text-white uppercase transition-colors hover:border-[#F59E0B] hover:text-[#FBBF24]"
                >
                  Take the 3D Atlas Flight
                </MagneticButton>
              </div>
            </motion.div>
          </div>

          {/* Interactive 2D Physics Arena */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.25 }}
            className="mt-6 overflow-hidden rounded-3xl border border-white/12 bg-[#0b0d13]/85 shadow-[0_30px_90px_rgba(0,0,0,0.75)] backdrop-blur-xl"
          >
            {/* Arena Header Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5 sm:px-5">
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-white/60 uppercase">
                <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                <span>Grab, Drag &amp; Fling A Real-World Phenomenon</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleZeroG}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors",
                    zeroG
                      ? "border-[#38BDF8] bg-[#38BDF8]/20 text-[#38BDF8]"
                      : "border-white/15 bg-white/[0.04] text-white/75 hover:border-white/35 hover:text-white"
                  )}
                >
                  <Orbit className="h-3 w-3" />
                  <span>{zeroG ? "Zero-G Active" : "Zero-G"}</span>
                </button>

                <button
                  type="button"
                  onClick={triggerShockwave}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/12 px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-[#FBBF24] uppercase transition-colors hover:bg-[#F59E0B]/25"
                >
                  <Flame className="h-3 w-3" />
                  <span>Shockwave</span>
                </button>

                <button
                  type="button"
                  onClick={() => spawnFnRef.current()}
                  aria-label="Respawn physics pills"
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-white/70 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span className="hidden sm:inline">Drop</span>
                </button>
              </div>
            </div>

            {/* Canvas Stage */}
            <div
              ref={arenaRef}
              className="relative h-[250px] w-full touch-none select-none sm:h-[290px] lg:h-[310px]"
            >
              <canvas
                ref={canvasRef}
                aria-label="Interactive physics capabilities playground"
                className="block h-full w-full cursor-grab active:cursor-grabbing"
              />
            </div>
          </motion.div>
        </div>
      </section>
    );
  }
);

GravityHero.displayName = "GravityHero";
