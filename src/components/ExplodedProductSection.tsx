import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useMotionValueEvent, useScroll } from "motion/react";
import { Layers, RotateCw, Sliders } from "lucide-react";
import {
  HARDWARE_FINISHES,
  HARDWARE_LAYERS,
  type HardwareFinish,
} from "@/data/showcaseData";
import { useIsMobile, useReducedMotion } from "@/hooks/useReducedMotion";
import { canUseWebGL, cn } from "@/lib/utils";
import { sound } from "@/lib/audioEngine";

export const ExplodedProductSection: React.FC = React.memo(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const isMobile = useIsMobile(768);
  const prefersReduced = useReducedMotion();

  const [finish, setFinish] = useState<HardwareFinish>(HARDWARE_FINISHES[0]);
  const [activeLayer, setActiveLayer] = useState<number>(1);
  const [explodePct, setExplodePct] = useState<number>(45);
  const [manualOverride, setManualOverride] = useState<boolean>(false);
  const [webglReady, setWebglReady] = useState<boolean>(true);

  const stateRef = useRef({
    targetExplode: 0.45,
    finish,
    activeLayer: 1,
    userRotY: 0.4,
    userRotX: 0.32,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  stateRef.current.finish = finish;
  stateRef.current.activeLayer = activeLayer;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (manualOverride) return;
    // Smooth bell curve: 0 -> 1.0 peak explosion mid-section -> 0.18 reassembled at exit
    let amount = 0;
    if (v < 0.12) {
      amount = (v / 0.12) * 0.25;
    } else if (v < 0.68) {
      amount = 0.25 + ((v - 0.12) / 0.56) * 0.75;
    } else {
      amount = 1.0 - ((v - 0.68) / 0.32) * 0.82;
    }
    const clamped = Math.max(0, Math.min(1, amount));
    stateRef.current.targetExplode = clamped;
    setExplodePct(Math.round(clamped * 100));

    const layerIdx = Math.min(5, Math.floor(v * 6));
    setActiveLayer((prev) => (prev === layerIdx ? prev : layerIdx));
  });

  useEffect(() => {
    if (!canUseWebGL()) {
      setWebglReady(false);
      return;
    }
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglReady(false);
      return;
    }

    let width = Math.max(280, wrap.clientWidth);
    let height = Math.max(300, wrap.clientHeight);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 1.25, 10.6);
    camera.lookAt(0, -0.25, 0);

    // Studio 3-point hardware lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff6e5, 3.1);
    keyLight.position.set(6, 9, 7);
    scene.add(keyLight);

    const rimCyan = new THREE.DirectionalLight(0x38bdf8, 2.1);
    rimCyan.position.set(-7, 3, -5);
    scene.add(rimCyan);

    const rimAmber = new THREE.PointLight(0xf59e0b, 14, 18);
    rimAmber.position.set(4, -3, 5);
    scene.add(rimAmber);

    const root = new THREE.Group();
    scene.add(root);

    // Geological strata and molten interior use the chosen natural-material palette.
    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.bodyHex),
      metalness: 0.82,
      roughness: 0.26,
    });

    const ringMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.ringHex),
      metalness: 0.88,
      roughness: 0.2,
    });

    const accentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.accentHex),
      emissive: new THREE.Color(finish.accentHex),
      emissiveIntensity: 0.45,
      metalness: 0.6,
      roughness: 0.25,
    });

    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x9ca3af,
      metalness: 0.9,
      roughness: 0.24,
    });

    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0x7c2d12,
      emissiveIntensity: 0.22,
      metalness: 0.92,
      roughness: 0.18,
    });

    const glassLensMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      metalness: 0.05,
      roughness: 0.08,
      transmission: 0.72,
      transparent: true,
      opacity: 0.86,
      clearcoat: 1,
    });

    // Build six exploded layers of a stylised stratovolcano cross-section
    const layerGroups: THREE.Group[] = [];

    // L1: Steam and ash plume above the caldera
    const l1 = new THREE.Group();
    for (const [x, y, z, scale] of [
      [-0.48, 0.08, 0, 0.58],
      [0.28, 0.18, 0.08, 0.72],
      [0.72, -0.04, -0.05, 0.5],
    ]) {
      const cloud = new THREE.Mesh(new THREE.IcosahedronGeometry(scale, 2), glassLensMat);
      cloud.position.set(x, y, z);
      cloud.scale.y = 0.68;
      l1.add(cloud);
    }
    const ashDust = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.025, 8, 48),
      accentMat
    );
    ashDust.rotation.x = Math.PI / 2;
    l1.add(ashDust);
    layerGroups.push(l1);

    // L2: Irregular crater lip and raised volcanic rock fragments
    const l2 = new THREE.Group();
    const craterLip = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.2, 20, 64), ringMat);
    craterLip.rotation.x = Math.PI / 2;
    l2.add(craterLip);
    const rockGeo = new THREE.DodecahedronGeometry(0.17, 0);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const rock = new THREE.Mesh(rockGeo, i % 3 === 0 ? bodyMat : ringMat);
      rock.position.set(Math.cos(a) * (0.86 + (i % 2) * 0.12), (i % 3) * 0.045, Math.sin(a) * (0.86 + (i % 2) * 0.12));
      rock.scale.set(0.72 + (i % 4) * 0.12, 0.65 + (i % 3) * 0.18, 0.75);
      l2.add(rock);
    }
    layerGroups.push(l2);

    // L3: The sloped volcanic cone, with contour bands from earlier lava flows
    const l3 = new THREE.Group();
    const volcanoCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 1.82, 1.52, 48, 1, false),
      bodyMat
    );
    l3.add(volcanoCone);
    for (const [r, y] of [[1.1, -0.42], [1.38, -0.16], [1.64, 0.11]] as const) {
      const contour = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 56), ringMat);
      contour.position.y = y;
      contour.rotation.x = Math.PI / 2;
      l3.add(contour);
    }
    for (let i = 0; i < 5; i++) {
      const flow = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.07, 0.74 + i * 0.11, 8), i % 2 ? ringMat : accentMat);
      const a = (i / 5) * Math.PI * 2;
      flow.position.set(Math.cos(a) * (0.7 + i * 0.1), -0.32 + i * 0.08, Math.sin(a) * (0.7 + i * 0.1));
      flow.rotation.z = (Math.PI / 2) * (Math.cos(a) > 0 ? 1 : -1);
      l3.add(flow);
    }
    layerGroups.push(l3);

    // L4: Central volcanic conduit with radiating magma dikes
    const l4 = new THREE.Group();
    const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.34, 1.72, 24), ringMat);
    l4.add(conduit);
    const magmaCore = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 1.5, 20), copperMat);
    l4.add(magmaCore);
    for (let i = 0; i < 6; i++) {
      const dike = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.82, 8), accentMat);
      const a = (i / 6) * Math.PI * 2;
      dike.position.set(Math.cos(a) * 0.44, -0.1, Math.sin(a) * 0.44);
      dike.rotation.z = Math.cos(a) * 0.45;
      dike.rotation.x = Math.sin(a) * 0.45;
      l4.add(dike);
    }
    layerGroups.push(l4);

    // L5: Deep, glowing magma chamber
    const l5 = new THREE.Group();
    const chamberShell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.89, 3), ringMat);
    chamberShell.scale.set(1.12, 0.84, 1.03);
    l5.add(chamberShell);
    const moltenPocket = new THREE.Mesh(new THREE.SphereGeometry(0.67, 32, 24), copperMat);
    moltenPocket.scale.set(1.1, 0.85, 1);
    l5.add(moltenPocket);
    const chamberSeam = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 10, 40), accentMat);
    chamberSeam.rotation.x = Math.PI / 2;
    l5.add(chamberSeam);
    layerGroups.push(l5);

    // L6: Basement rock and older crust
    const l6 = new THREE.Group();
    const bedrock = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 1.96, 0.62, 16), titaniumMat);
    l6.add(bedrock);
    const crustBand = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.12, 8, 40), bodyMat);
    crustBand.rotation.x = Math.PI / 2;
    crustBand.position.y = 0.2;
    l6.add(crustBand);
    for (let i = 0; i < 9; i++) {
      const stratum = new THREE.Mesh(new THREE.BoxGeometry(0.5 + (i % 3) * 0.2, 0.11, 0.28), i % 2 ? titaniumMat : bodyMat);
      const a = (i / 9) * Math.PI * 2;
      stratum.position.set(Math.cos(a) * 1.7, -0.18 + (i % 2) * 0.15, Math.sin(a) * 1.7);
      stratum.rotation.y = -a;
      l6.add(stratum);
    }
    layerGroups.push(l6);

    layerGroups.forEach((g) => root.add(g));

    // Volcanic ash filaments above the opening layer
    for (let i = 0; i < 7; i++) {
      const points = [new THREE.Vector3(-0.7 + i * 0.22, 0, 0), new THREE.Vector3(-0.92 + i * 0.28, 0.55 + (i % 3) * 0.1, 0.04), new THREE.Vector3(-1.15 + i * 0.33, 0.95 + (i % 2) * 0.18, 0.02)];
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xe4e0d3, transparent: true, opacity: 0.35 }));
      l1.add(line);
    }

    // 4 Vertical Precision Alignment Guide Axis Lines
    const axisGroup = new THREE.Group();
    const axisMat = new THREE.LineBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.0,
    });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const rx = Math.cos(a) * 1.5;
      const rz = Math.sin(a) * 1.5;
      const pts = [new THREE.Vector3(rx, -2.6, rz), new THREE.Vector3(rx, 2.6, rz)];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      axisGroup.add(new THREE.Line(lineGeo, axisMat));
    }
    root.add(axisGroup);

    // Layers stack into a compact mountain, then separate into a geological cross-section.
    const assembledY = [2.05, 1.35, 0.45, -0.72, -1.55, -2.48];
    const explodedY = [3.38, 2.28, 0.95, -0.55, -2.05, -3.55];

    // Pointer drag-to-orbit handlers
    const onPointerDown = (e: PointerEvent) => {
      stateRef.current.dragging = true;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!stateRef.current.dragging) return;
      const dx = e.clientX - stateRef.current.lastX;
      const dy = e.clientY - stateRef.current.lastY;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      stateRef.current.userRotY += dx * 0.01;
      stateRef.current.userRotX = Math.max(
        -0.55,
        Math.min(0.85, stateRef.current.userRotX + dy * 0.008)
      );
    };
    const onPointerUp = () => {
      stateRef.current.dragging = false;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

    const onResize = () => {
      if (!wrap) return;
      width = Math.max(280, wrap.clientWidth);
      height = Math.max(300, wrap.clientHeight);
      camera.aspect = width / height;
      camera.position.z = width < 520 ? 11.2 : 9.6;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    onResize();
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
    let smoothExplode = stateRef.current.targetExplode;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (!visible) return;

      const t = now * 0.001;
      smoothExplode += (stateRef.current.targetExplode - smoothExplode) * 0.09;

      // Smoothly lerp finish colors
      bodyMat.color.lerp(new THREE.Color(stateRef.current.finish.bodyHex), 0.1);
      ringMat.color.lerp(new THREE.Color(stateRef.current.finish.ringHex), 0.1);
      accentMat.color.lerp(new THREE.Color(stateRef.current.finish.accentHex), 0.1);
      accentMat.emissive.lerp(new THREE.Color(stateRef.current.finish.accentHex), 0.1);

      // Separate the six geological strata along the explosion axis.
      for (let i = 0; i < layerGroups.length; i++) {
        const y =
          assembledY[i] + (explodedY[i] - assembledY[i]) * smoothExplode;
        layerGroups[i].position.y = y;

        // Subtle counter-rotation of encoder ring & driver during explosion
        if (i === 1 && !prefersReduced) {
          layerGroups[i].rotation.y = smoothExplode * 0.8 + t * 0.25;
        }
        const isHighlighted = stateRef.current.activeLayer === i;
        const targetScale = isHighlighted && smoothExplode > 0.3 ? 1.045 : 1.0;
        layerGroups[i].scale.lerp(
          new THREE.Vector3(targetScale, targetScale, targetScale),
          0.12
        );
      }

      axisMat.opacity = Math.max(0, (smoothExplode - 0.18) * 0.42);

      if (!stateRef.current.dragging && !prefersReduced) {
        stateRef.current.userRotY += 0.0035;
      }

      root.rotation.y = stateRef.current.userRotY + smoothExplode * 0.65;
      root.rotation.x = stateRef.current.userRotX;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
    };
  }, [prefersReduced]);

  return (
    <section
      id="exploded-hardware"
      ref={sectionRef}
      aria-label="Effect 03: Scroll-Scrubbed 3D Exploded Product View"
      className={cn(
        "relative w-full border-t border-white/10 bg-[#08090d]",
        isMobile || prefersReduced ? "py-20" : "h-[280vh]"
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
        {/* Top Section Header + Live Colorway Switcher */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.24em] text-[#F59E0B] uppercase">
              Field note 03 / 07 · Volcano cross-section
            </span>
            <h2 className="font-geometric mt-1.5 text-2xl font-extrabold tracking-tight text-white uppercase sm:text-4xl">
              A Volcano{" "}
              <span className="font-editorial font-normal text-[#FBBF24] lowercase italic">
                from within.
              </span>
            </h2>
          </div>

          {/* Geological surface palette switcher */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[10px] tracking-[0.16em] text-white/50 uppercase">
              Surface: <strong className="text-white">{finish.name}</strong>
            </span>
            <div className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] p-1">
              {HARDWARE_FINISHES.map((item) => {
                const selected = item.id === finish.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      sound.playBlip("mid");
                      setFinish(item);
                    }}
                    title={item.name}
                    aria-label={`Show ${item.name} geology palette`}
                    className={cn(
                      "h-6 w-6 rounded-full border transition-transform",
                      selected
                        ? "scale-110 border-white ring-2 ring-[#F59E0B]/60"
                        : "border-white/25 opacity-75 hover:opacity-100"
                    )}
                    style={{ backgroundColor: item.swatch }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Main 12-Col Stage: 3D Exploded Canvas + 6 Internal Layer Callouts */}
        <div className="my-auto grid grid-cols-1 items-center gap-6 py-4 lg:grid-cols-12 lg:gap-8">
          {/* Left/Center 3D Interactive Stage */}
          <div className="relative lg:col-span-7">
            <div
              ref={canvasWrapRef}
              className="relative h-[340px] w-full overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-b from-[#111420] to-[#07080c] sm:h-[430px] lg:h-[470px]"
            >
              {webglReady ? (
                <canvas
                  ref={canvasRef}
                  className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
                />
              ) : (
                <img
                  src="/images/artifact-metal.jpg"
                  alt="Stylised geological cutaway of volcanic strata"
                  className="h-full w-full object-cover"
                />
              )}

              {/* Top-left badge */}
              <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 rounded-full border border-white/12 bg-[#070709]/70 px-3 py-1 font-mono text-[9px] tracking-[0.18em] text-white/75 uppercase backdrop-blur-md">
                <RotateCw className="h-3 w-3 text-[#38BDF8]" />
                <span>Drag to Orbit</span>
              </div>

              {/* Top-right live explosion percentage */}
              <div className="pointer-events-none absolute top-4 right-4 rounded-full border border-[#F59E0B]/35 bg-[#070709]/75 px-3 py-1 font-mono text-[10px] text-[#FBBF24] backdrop-blur-md">
                EXPLODE · {explodePct}%
              </div>

              {/* Manual explosion scrub slider at bottom of 3D stage */}
              <div className="absolute right-4 bottom-3.5 left-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#070709]/75 px-4 py-2 backdrop-blur-md">
                <Sliders className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                <label
                  htmlFor="explode-slider"
                  className="font-mono text-[9px] tracking-[0.16em] text-white/60 uppercase"
                >
                  Layer Separation
                </label>
                <input
                  id="explode-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={explodePct}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setManualOverride(true);
                    setExplodePct(val);
                    stateRef.current.targetExplode = val / 100;
                  }}
                  className="h-1 flex-1 cursor-pointer accent-[#F59E0B]"
                />
                {manualOverride && (
                  <button
                    type="button"
                    onClick={() => setManualOverride(false)}
                    className="font-mono text-[9px] text-[#38BDF8] underline"
                  >
                    Sync Scroll
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: 6 Internal Sub-Assembly Callout Specs */}
          <div className="flex flex-col gap-2 lg:col-span-5">
            <div className="mb-1 flex items-center justify-between font-mono text-[9px] tracking-[0.2em] text-white/45 uppercase">
              <span className="flex items-center gap-1.5">
                <Layers className="h-3 w-3 text-[#F59E0B]" />
                Geological Strata (6 Layers)
              </span>
              <span>Click Layer to Inspect</span>
            </div>

            {HARDWARE_LAYERS.map((layer, idx) => {
              const isCurrent = idx === activeLayer;
              return (
                <button
                  key={layer.index}
                  type="button"
                  onClick={() => {
                    sound.playBlip("high");
                    setActiveLayer(idx);
                    if (stateRef.current.targetExplode < 0.55) {
                      setManualOverride(true);
                      stateRef.current.targetExplode = 0.85;
                      setExplodePct(85);
                    }
                  }}
                  className={cn(
                    "rounded-xl border px-3.5 py-2.5 text-left transition-all",
                    isCurrent
                      ? "border-[#F59E0B]/60 bg-[#F59E0B]/12 shadow-[0_0_24px_rgba(245,158,11,0.12)]"
                      : "border-white/8 bg-white/[0.025] hover:border-white/25"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "font-mono text-[10px] font-bold",
                          isCurrent ? "text-[#FBBF24]" : "text-white/40"
                        )}
                      >
                        {layer.index}
                      </span>
                      <span className="text-xs font-semibold text-white sm:text-sm">
                        {layer.name}
                      </span>
                    </div>
                    <span className="font-mono text-[9px] text-[#38BDF8]">
                      {layer.tolerance}
                    </span>
                  </div>
                  {isCurrent && (
                    <p className="mt-1.5 pl-6 text-xs leading-relaxed text-white/65">
                      <span className="text-white/85">{layer.material}</span> —{" "}
                      {layer.detail}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
});

ExplodedProductSection.displayName = "ExplodedProductSection";
