import React, { useState } from "react";
import {
  ArrowUp,
  Check,
  Clock,
  Mail,
  Send,
  Sparkles,
} from "lucide-react";
import { STUDIO_CHAPTERS } from "@/data/showcaseData";
import { MagneticButton } from "@/components/MagneticButton";
import { sound } from "@/lib/audioEngine";
import { cn } from "@/lib/utils";

const SELECTABLE_EFFECTS = [
  "3D Exploded Product",
  "SaaS Spotlight Bento",
  "Gravity Physics Hero",
  "GPU Particle Morph",
  "Liquid Silk Gallery",
  "Infinite Spatial Canvas",
  "Holographic Foil Cards",
  "Typography Portal Zoom",
  "Snake Liquid Reveal",
];

interface StudioFooterProps {
  selectedEffects: string[];
  selectedTier: string;
  onToggleEffect: (effect: string) => void;
  onJumpTo: (id: string) => void;
}

export const StudioFooter: React.FC<StudioFooterProps> = React.memo(
  ({ selectedEffects, selectedTier, onToggleEffect, onJumpTo }) => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [notes, setNotes] = useState("");
    const [error, setError] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (name.trim().length < 2) {
        setError("Please enter your name.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
        setError("Please enter a valid work email.");
        return;
      }
      setError("");
      sound.playStationJump();
      setSubmitted(true);
    };

    const marqueeItems = [
      "3D EXPLODED VIEWS",
      "SAAS BENTO GRIDS",
      "GRAVITY PHYSICS",
      "WEBGL SHADERS",
      "PARTICLE MORPHING",
      "HOLOGRAPHIC FOIL",
      "INFINITE CANVAS",
      "DYNAMIC ISLAND UI",
    ];

    return (
      <footer
        id="studio-contact"
        className="relative w-full overflow-hidden border-t border-white/12 bg-[#06070a] text-white"
      >
        {/* Infinite Capability Marquee Strip */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-b border-white/10 bg-[#0b0d14] py-3"
        >
          <div className="marquee-track font-mono text-[10px] tracking-[0.28em] text-white/55 uppercase">
            {[0, 1].map((half) => (
              <div key={half} className="flex shrink-0 items-center">
                {marqueeItems.map((item, idx) => (
                  <span key={`${half}-${idx}`} className="flex items-center">
                    <span className="px-7">{item}</span>
                    <span className="text-[#F59E0B]">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Main Interactive Project Configurator & Studio Details */}
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-12 lg:py-24">
          {/* Left Column: Pitch + Studio Availability */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3.5 py-1 font-mono text-[10px] tracking-[0.18em] text-emerald-300 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Booking Q2 / Q3 Client Sprints
            </span>

            <h2 className="font-geometric mt-5 text-4xl leading-[0.95] font-extrabold tracking-tight text-white uppercase sm:text-5xl">
              Ready to make your brand{" "}
              <span className="font-editorial font-normal text-[#FBBF24] lowercase italic">
                unforgettable?
              </span>
            </h2>

            <p className="mt-5 text-sm leading-relaxed text-white/65 sm:text-base">
              Pick the exact interactive modules you liked on this page. You&apos;ll
              receive a custom interactive prototype plan, timeline, and fixed
              quote within 24 hours.
            </p>

            <div className="mt-8 space-y-3 rounded-2xl border border-white/10 bg-[#0c0e15] p-5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-mono text-[10px] text-white/50 uppercase">
                  <Mail className="h-3.5 w-3.5 text-[#F59E0B]" />
                  Direct Studio Desk
                </span>
                <a
                  href="mailto:hello@kineticlab.studio"
                  className="font-mono text-xs text-white hover:text-[#FBBF24]"
                >
                  hello@kineticlab.studio
                </a>
              </div>

              <div className="flex items-center justify-between border-t border-white/8 pt-3 text-xs">
                <span className="flex items-center gap-2 font-mono text-[10px] text-white/50 uppercase">
                  <Clock className="h-3.5 w-3.5 text-[#38BDF8]" />
                  Avg. Turnaround
                </span>
                <span className="font-mono text-xs text-white/85">
                  7 Days (Hero) · 3 Weeks (Full Site)
                </span>
              </div>
            </div>

            {/* Quick Chapter Jump Index */}
            <div className="mt-8">
              <p className="font-mono text-[10px] tracking-[0.22em] text-white/40 uppercase">
                Replay Any Showcase Module
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {STUDIO_CHAPTERS.map((chap) => (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => onJumpTo(chap.id)}
                    className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] text-white/70 transition-colors hover:border-[#F59E0B]/50 hover:text-white"
                  >
                    <span className="mr-1.5 text-[#F59E0B]">{chap.code}</span>
                    {chap.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Effect Picker & Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-white/14 bg-[#0c0f17] p-6 shadow-2xl sm:p-9">
              {submitted ? (
                <div className="flex min-h-[380px] flex-col items-center justify-center py-8 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-400 ring-1 ring-emerald-400/40">
                    <Check className="h-6 w-6" />
                  </span>
                  <h3 className="font-geometric mt-5 text-2xl font-bold sm:text-3xl">
                    Blueprint Received, {name.trim().split(" ")[0]}.
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-white/70">
                    Selected package:{" "}
                    <strong className="text-[#FBBF24]">
                      {selectedTier || "Custom Build"}
                    </strong>{" "}
                    with{" "}
                    <strong className="text-white">
                      {selectedEffects.length} interactive modules
                    </strong>
                    . We&apos;ll reply to {email} within one business day.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName("");
                      setEmail("");
                      setNotes("");
                    }}
                    className="mt-7 rounded-full border border-white/20 px-6 py-2.5 font-mono text-[10px] tracking-[0.15em] uppercase hover:border-white"
                  >
                    Configure Another Project
                  </button>
                </div>
              ) : (
                <form noValidate onSubmit={handleSubmit} className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-[#F59E0B] uppercase">
                        <Sparkles className="h-3 w-3" />
                        Interactive Scope Builder
                      </span>
                      <h3 className="font-geometric mt-1 text-xl font-bold sm:text-2xl">
                        Customize Your Build
                      </h3>
                    </div>

                    {selectedTier && (
                      <span className="rounded-full border border-[#F59E0B]/50 bg-[#F59E0B]/15 px-3 py-1 font-mono text-[10px] text-[#FBBF24]">
                        Pass: {selectedTier}
                      </span>
                    )}
                  </div>

                  {/* Toggleable Effect Chips */}
                  <div>
                    <label className="mb-2.5 block font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase">
                      1. Select Effects You Want Included ({selectedEffects.length} Picked)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {SELECTABLE_EFFECTS.map((eff) => {
                        const active = selectedEffects.includes(eff);
                        return (
                          <button
                            key={eff}
                            type="button"
                            onClick={() => {
                              sound.playBlip("mid");
                              onToggleEffect(eff);
                            }}
                            className={cn(
                              "rounded-full border px-3.5 py-1.5 font-mono text-[10px] transition-all",
                              active
                                ? "border-[#F59E0B] bg-[#F59E0B] font-bold text-[#070709]"
                                : "border-white/14 bg-white/[0.03] text-white/70 hover:border-white/35 hover:text-white"
                            )}
                          >
                            {active ? "✓ " : "+ "}
                            {eff}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Contact Inputs */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="brief-name"
                        className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase"
                      >
                        Your Name
                      </label>
                      <input
                        id="brief-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Rivera"
                        className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#F59E0B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="brief-email"
                        className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase"
                      >
                        Work Email
                      </label>
                      <input
                        id="brief-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@startup.io"
                        className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#F59E0B] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="brief-notes"
                      className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase"
                    >
                      Project Goals &amp; Launch Window (Optional)
                    </label>
                    <textarea
                      id="brief-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Launching our AI product in 4 weeks — looking for a flagship homepage + 3D interactive tour..."
                      className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#F59E0B] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p className="font-mono text-xs text-rose-400">{error}</p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="font-mono text-[10px] text-white/45 uppercase">
                      Fixed-Scope Pricing · Full Source Ownership
                    </span>

                    <MagneticButton
                      type="submit"
                      className="rounded-full bg-white px-7 py-3.5 font-mono text-[11px] font-bold tracking-[0.15em] text-[#070709] uppercase transition-colors hover:bg-[#FBBF24]"
                    >
                      <span>Send Project Brief</span>
                      <Send className="ml-2 h-3.5 w-3.5" />
                    </MagneticButton>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Monumental Animated Studio Wordmark */}
        <div aria-hidden="true" className="overflow-hidden px-4 pb-2">
          <p className="studio-wordmark font-geometric text-center leading-[0.84] font-extrabold tracking-[-0.05em] whitespace-nowrap select-none">
            KINETIC.LAB
          </p>
        </div>

        {/* Bottom Colophon */}
        <div className="border-t border-white/10 px-5 py-6 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="font-mono text-[10px] tracking-[0.18em] text-white/45 uppercase">
              © {new Date().getFullYear()} KINETIC.LAB · Creative Engineering Showcase
            </p>

            <button
              type="button"
              onClick={() => onJumpTo("gravity-hero")}
              className="group inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-white/75 uppercase hover:text-[#FBBF24]"
            >
              <span>Back to Top</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 transition-transform group-hover:-translate-y-0.5 group-hover:border-[#F59E0B]">
                <ArrowUp className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </div>
      </footer>
    );
  }
);

StudioFooter.displayName = "StudioFooter";
