import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useMotionValueEvent, useScroll } from "motion/react";
import { Sparkles } from "lucide-react";
import { PARTICLE_STAGES } from "@/data/showcaseData";
import { useIsMobile, useReducedMotion } from "@/hooks/useReducedMotion";
import { canUseWebGL, cn } from "@/lib/utils";
import { sound } from "@/lib/audioEngine";

export const ParticleMorphSection: React.FC = React.memo(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const isMobile = useIsMobile(768);
  const prefersReduced = useReducedMotion();

  const [stageIndex, setStageIndex] = useState(0);
  const [manualTab, setManualTab] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  const morphFloatRef = useRef(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (manualTab) return;
    const scaled = Math.max(0, Math.min(3, v * 3.25));
    morphFloatRef.current = scaled;
    const idx = Math.min(3, Math.round(scaled));
    setStageIndex((prev) => (prev === idx ? prev : idx));
  });

  useEffect(() => {
    if (!canUseWebGL()) {
      setWebglOk(false);
      return;
    }
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglOk(false);
      return;
    }

    let width = Math.max(280, wrap.clientWidth);
    let height = Math.max(300, wrap.clientHeight);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0, isMobile ? 8.2 : 6.8);

    const COUNT = isMobile ? 1600 : 3400;

    // Generate soft glowing sprite texture
    const spriteCanvas = document.createElement("canvas");
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sCtx = spriteCanvas.getContext("2d");
    if (sCtx) {
      const g = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.32, "rgba(255,245,220,0.85)");
      g.addColorStop(0.7, "rgba(56,189,248,0.22)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      sCtx.fillStyle = g;
      sCtx.fillRect(0, 0, 64, 64);
    }
    const spriteTex = new THREE.CanvasTexture(spriteCanvas);

    // Deterministic PRNG
    let seed = 9187;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Precompute the 4 target 3D shape buffers
    const shapeSphere = new Float32Array(COUNT * 3);
    const shapeTorus = new Float32Array(COUNT * 3);
    const shapeHelix = new Float32Array(COUNT * 3);
    const shapeDiamond = new Float32Array(COUNT * 3);

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;

      // 1. Fibonacci Sphere
      const phi = Math.acos(1 - (2 * (i + 0.5)) / COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const rSphere = 2.25 + (rand() - 0.5) * 0.08;
      shapeSphere[i3] = rSphere * Math.sin(phi) * Math.cos(theta);
      shapeSphere[i3 + 1] = rSphere * Math.cos(phi);
      shapeSphere[i3 + 2] = rSphere * Math.sin(phi) * Math.sin(theta);

      // 2. Trefoil Neural Torus Knot (p=2, q=3)
      const u = (i / COUNT) * Math.PI * 2 * 3;
      const p = 2;
      const q = 3;
      const rKnot = 1.25 + 0.52 * Math.cos(q * u);
      const tubeAngle = rand() * Math.PI * 2;
      const tubeR = 0.22 * Math.sqrt(rand());
      shapeTorus[i3] = rKnot * Math.cos(p * u) + Math.cos(tubeAngle) * tubeR;
      shapeTorus[i3 + 1] = rKnot * Math.sin(p * u) + Math.sin(tubeAngle) * tubeR;
      shapeTorus[i3 + 2] = 0.72 * Math.sin(q * u) + (rand() - 0.5) * 0.24;

      // 3. Twin-Strand DNA Helix + Cross Rungs
      const tHelix = (i / COUNT) * Math.PI * 6 - Math.PI * 3;
      const yHelix = (i / COUNT) * 4.6 - 2.3;
      const rHelix = 1.45;
      if (i % 5 === 0) {
        // Connecting rung
        const lerpRung = rand() * 2 - 1;
        shapeHelix[i3] = Math.cos(tHelix) * rHelix * lerpRung;
        shapeHelix[i3 + 1] = yHelix;
        shapeHelix[i3 + 2] = Math.sin(tHelix) * rHelix * lerpRung;
      } else {
        const strand = i % 2 === 0 ? 0 : Math.PI;
        shapeHelix[i3] =
          Math.cos(tHelix + strand) * rHelix + (rand() - 0.5) * 0.12;
        shapeHelix[i3 + 1] = yHelix + (rand() - 0.5) * 0.08;
        shapeHelix[i3 + 2] =
          Math.sin(tHelix + strand) * rHelix + (rand() - 0.5) * 0.12;
      }

      // 4. Faceted Cryptographic Octahedron (|x| + |y| + |z| = R) + Inner Nucleus
      if (i % 6 === 0) {
        const nr = 0.65 * Math.cbrt(rand());
        shapeDiamond[i3] = nr * Math.sin(phi) * Math.cos(theta);
        shapeDiamond[i3 + 1] = nr * Math.cos(phi);
        shapeDiamond[i3 + 2] = nr * Math.sin(phi) * Math.sin(theta);
      } else {
        let a = rand();
        let b = rand();
        if (a + b > 1) {
          a = 1 - a;
          b = 1 - b;
        }
        const c = 1 - a - b;
        const sx = rand() < 0.5 ? -1 : 1;
        const sy = rand() < 0.5 ? -1 : 1;
        const sz = rand() < 0.5 ? -1 : 1;
        const scaleOct = 2.55;
        shapeDiamond[i3] = a * sx * scaleOct;
        shapeDiamond[i3 + 1] = b * sy * scaleOct;
        shapeDiamond[i3 + 2] = c * sz * scaleOct;
      }
    }

    const shapes = [shapeSphere, shapeTorus, shapeHelix, shapeDiamond];
    const stageColors = [
      new THREE.Color("#38bdf8"),
      new THREE.Color("#f59e0b"),
      new THREE.Color("#34d399"),
      new THREE.Color("#c084fc"),
    ];

    const livePositions = new Float32Array(shapeSphere);
    const displaceOffsets = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);

    for (let i = 0; i < COUNT; i++) {
      colors[i * 3] = 0.22;
      colors[i * 3 + 1] = 0.74;
      colors[i * 3 + 2] = 0.97;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(livePositions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: isMobile ? 0.11 : 0.085,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const pointsMesh = new THREE.Points(geo, mat);
    scene.add(pointsMesh);

    // Cursor repulsion coordinate in 3D space
    const pointer3D = new THREE.Vector3(999, 999, 0);
    const pointerActive = { active: false };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const vec = new THREE.Vector3(nx, ny, 0.5).unproject(camera);
      const dir = vec.sub(camera.position).normalize();
      const dist = -camera.position.z / dir.z;
      pointer3D.copy(camera.position).add(dir.multiplyScalar(dist));
      pointerActive.active = true;
    };

    const onPointerLeave = () => {
      pointerActive.active = false;
    };

    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });

    const onResize = () => {
      if (!wrap) return;
      width = Math.max(280, wrap.clientWidth);
      height = Math.max(300, wrap.clientHeight);
      camera.aspect = width / height;
      camera.position.z = width < 640 ? 8.2 : 6.8;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener("resize", onResize, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: "160px" }
    );
    io.observe(wrap);

    let rafId = 0;
    let smoothMorph = morphFloatRef.current;
    const liveColor = new THREE.Color("#38bdf8");

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!visible) return;

      const t = now * 0.001;
      smoothMorph += (morphFloatRef.current - smoothMorph) * 0.08;

      const idxA = Math.max(0, Math.min(3, Math.floor(smoothMorph)));
      const idxB = Math.max(0, Math.min(3, idxA + 1));
      const frac = smoothMorph - idxA;
      const smoothFrac = frac * frac * (3 - 2 * frac);
      // Spark scatter peaks halfway through each transition (frac = 0.5)
      const scatter = prefersReduced ? 0 : Math.sin(frac * Math.PI) * 0.55;

      const bufA = shapes[idxA];
      const bufB = shapes[idxB];

      liveColor.lerpColors(stageColors[idxA], stageColors[idxB], smoothFrac);

      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      const colAttr = geo.attributes.color as THREE.BufferAttribute;

      // Inverse-rotate pointer into local mesh space so cursor repulsion matches exact rotated particles
      const localPtr = pointer3D.clone();
      pointsMesh.worldToLocal(localPtr);

      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3;
        let tx = bufA[i3] + (bufB[i3] - bufA[i3]) * smoothFrac;
        let ty = bufA[i3 + 1] + (bufB[i3 + 1] - bufA[i3 + 1]) * smoothFrac;
        let tz = bufA[i3 + 2] + (bufB[i3 + 2] - bufA[i3 + 2]) * smoothFrac;

        if (scatter > 0.005) {
          tx += Math.sin(i * 1.7 + t * 3) * scatter;
          ty += Math.cos(i * 2.3 + t * 2.5) * scatter;
          tz += Math.sin(i * 3.1 - t * 2) * scatter;
        }

        // Cursor smoke repulsion in local space
        if (pointerActive.active && !prefersReduced) {
          const dx = tx - localPtr.x;
          const dy = ty - localPtr.y;
          const dz = tz - localPtr.z;
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq < 1.85 && dSq > 0.0001) {
            const d = Math.sqrt(dSq);
            const force = ((1.36 - d) / 1.36) * 0.24;
            displaceOffsets[i3] += (dx / d) * force;
            displaceOffsets[i3 + 1] += (dy / d) * force;
            displaceOffsets[i3 + 2] += (dz / d) * force;
          }
        }

        // Spring back smoothly
        displaceOffsets[i3] *= 0.88;
        displaceOffsets[i3 + 1] *= 0.88;
        displaceOffsets[i3 + 2] *= 0.88;

        posAttr.array[i3] = tx + displaceOffsets[i3];
        posAttr.array[i3 + 1] = ty + displaceOffsets[i3 + 1];
        posAttr.array[i3 + 2] = tz + displaceOffsets[i3 + 2];

        const shimmer = i % 7 === 0 ? 0.25 : 0;
        colAttr.array[i3] = Math.min(1, liveColor.r + shimmer);
        colAttr.array[i3 + 1] = Math.min(1, liveColor.g + shimmer);
        colAttr.array[i3 + 2] = Math.min(1, liveColor.b + shimmer);
      }

      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      if (!prefersReduced) {
        pointsMesh.rotation.y = t * 0.24 + smoothMorph * 0.8;
        pointsMesh.rotation.x = Math.sin(t * 0.3) * 0.16;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      geo.dispose();
      mat.dispose();
      spriteTex.dispose();
      renderer.dispose();
    };
  }, [isMobile, prefersReduced]);

  const currentStage = PARTICLE_STAGES[stageIndex] ?? PARTICLE_STAGES[0];

  return (
    <section
      id="particle-morph"
      ref={sectionRef}
      aria-label="Effect 05: GPU Particle Shape Morphing"
      className={cn(
        "relative w-full border-t border-white/10 bg-[#07080c]",
        isMobile || prefersReduced ? "py-20" : "h-[270vh]"
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full max-w-7xl flex-col justify-between px-5 sm:px-8 lg:px-12",
          !isMobile && !prefersReduced
            ? "sticky top-0 h-[100svh] py-20"
            : "py-4"
        )}
      >
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.24em] text-[#38BDF8] uppercase">
              Effect 05 / 07 · GPU Point-Cloud Morph + Cursor Smoke Forcefield
            </span>
            <h2 className="font-geometric mt-1.5 text-2xl font-extrabold tracking-tight text-white uppercase sm:text-4xl">
              Abstract tech made{" "}
              <span className="font-editorial font-normal text-[#FBBF24] lowercase italic">
                visible.
              </span>
            </h2>
          </div>

          <span className="font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase">
            Swipe Pointer Through Particles · Scroll or Click Tabs
          </span>
        </div>

        {/* Main Stage */}
        <div className="my-auto grid grid-cols-1 items-center gap-6 py-4 lg:grid-cols-12">
          {/* Left Narrative + 4 Shape Tabs */}
          <div className="order-2 flex flex-col gap-4 lg:order-1 lg:col-span-5">
            <div className="rounded-2xl border border-white/12 bg-[#0d1018]/90 p-6">
              <div className="flex items-center justify-between">
                <span
                  className="font-mono text-[10px] font-bold tracking-[0.22em] uppercase"
                  style={{ color: currentStage.accent }}
                >
                  {currentStage.code}
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[9px] text-white/65">
                  {currentStage.fieldContext}
                </span>
              </div>

              <h3 className="font-geometric mt-3 text-2xl font-bold text-white sm:text-3xl">
                {currentStage.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-white/70">
                {currentStage.description}
              </p>
            </div>

            {/* Interactive Shape Selector Pills */}
            <div className="grid grid-cols-2 gap-2">
              {PARTICLE_STAGES.map((st, idx) => {
                const active = idx === stageIndex;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      sound.playBlip("high");
                      setManualTab(true);
                      morphFloatRef.current = idx;
                      setStageIndex(idx);
                    }}
                    className={cn(
                      "flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left font-mono text-[10px] tracking-[0.12em] uppercase transition-all",
                      active
                        ? "border-[#F59E0B] bg-[#F59E0B]/15 text-white"
                        : "border-white/10 bg-white/[0.03] text-white/55 hover:border-white/30 hover:text-white"
                    )}
                  >
                    <span>{st.title}</span>
                    <Sparkles
                      className="h-3 w-3 shrink-0"
                      style={{ color: active ? st.accent : "rgba(255,255,255,0.3)" }}
                    />
                  </button>
                );
              })}
            </div>
            {manualTab && !isMobile && (
              <button
                type="button"
                onClick={() => setManualTab(false)}
                className="self-start font-mono text-[10px] text-[#38BDF8] underline"
              >
                Resume scroll-driven morphing
              </button>
            )}
          </div>

          {/* Right WebGL Point-Cloud Stage */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div
              ref={canvasWrapRef}
              className="relative h-[340px] w-full overflow-hidden rounded-3xl border border-white/12 bg-[radial-gradient(circle_at_50%_50%,#121728_0%,#07080c_78%)] sm:h-[430px] lg:h-[460px]"
            >
              {webglOk ? (
                <canvas
                  ref={canvasRef}
                  aria-label="Interactive 3D morphing particle sculpture"
                  className="block h-full w-full cursor-crosshair"
                />
              ) : (
                <img
                  src="/images/gallery-sphere.jpg"
                  alt="Orbital geometric sculpture"
                  className="h-full w-full object-cover"
                />
              )}
              <div className="pointer-events-none absolute bottom-3.5 left-4 font-mono text-[9px] tracking-[0.2em] text-white/45 uppercase">
                3,400 Additive Point-Sprites · Cursor Repulsion Active
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

ParticleMorphSection.displayName = "ParticleMorphSection";
