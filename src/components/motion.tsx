import React, { useEffect, useRef, useState } from "react";

/** Fires once when the element first scrolls into view. */
export function useShown<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return { ref, shown };
}

export const Reveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
}> = ({ children, delay = 0, className = "" }) => {
  // Low threshold so tall blocks (like the contact form on tablets) start revealing promptly.
  const { ref, shown } = useShown<HTMLDivElement>(0.08);
  return (
    <div
      ref={ref}
      className={`reveal-hidden ${shown ? "reveal-shown" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

/**
 * Letter-by-letter heading reveal. Letters are grouped per word so a heading can only
 * wrap between words, never mid-word.
 */
export const RevealTitle: React.FC<{
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
  id?: string;
  stagger?: number;
}> = ({ text, className = "", as = "h2", id, stagger = 45 }) => {
  const { ref, shown } = useShown<HTMLElement>(0.35);
  const Tag = as as React.ElementType;
  let letterIndex = 0;
  const words = text.split(" ");

  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      {words.map((word, w) => (
        <React.Fragment key={w}>
          <span aria-hidden="true" className="inline-block whitespace-nowrap">
            {Array.from(word).map((ch) => {
              const i = letterIndex++;
              return (
                <span
                  key={i}
                  className="inline-block transition-all duration-700 ease-[cubic-bezier(.2,.7,.2,1)]"
                  style={{
                    transitionDelay: `${i * stagger}ms`,
                    opacity: shown ? 1 : 0,
                    transform: shown
                      ? "translate3d(0,0,0) rotate(0deg)"
                      : "translate3d(0,.5em,0) rotate(3deg)",
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </span>
          {w < words.length - 1 && <span aria-hidden="true"> </span>}
        </React.Fragment>
      ))}
    </Tag>
  );
};

export const CountUp: React.FC<{ value: number; duration?: number; className?: string }> = ({
  value,
  duration = 1500,
  className = "",
}) => {
  const { ref, shown } = useShown<HTMLSpanElement>(0.4);
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (!shown) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value.toLocaleString());
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(Math.round(eased * value).toLocaleString());
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [shown, value, duration]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
};

export const Marquee: React.FC<{ items: string[]; className?: string }> = ({ items, className = "" }) => {
  const row = [...items, ...items, ...items];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden border-y border-white/20 bg-[#040812]/55 py-2 backdrop-blur-sm ${className}`}
    >
      <div className="marquee-track font-mono text-[10px] tracking-[0.3em] text-white/60 uppercase">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {row.map((item, i) => (
              <span key={`${half}-${i}`} className="flex items-center">
                <span className="px-6">{item}</span>
                <span className="text-[#9de6f0]">·</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export const scrollBehavior = (): ScrollBehavior => (prefersReducedMotion() ? "auto" : "smooth");
