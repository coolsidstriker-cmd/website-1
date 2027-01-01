"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Page-to-page transition (lives in the root layout so it survives the route change):
 *
 *   1. "out"  - the whole page whips to the RIGHT with a heavy sideways motion blur and fades to dark
 *   2. "hold" - dark gap while the next page loads
 *   3. "in"   - the new page slides in (blurred, then sharp) while the dark layer fades away
 *
 * The CSS for the dark layer is in globals.css (.nt-overlay). Timings here must match it.
 */

type Phase = "idle" | "out" | "hold" | "in";

const OUT_MS = 230; // old page whips away (matches nt-ov-in in globals.css)
const MIN_HOLD_MS = 110; // stay dark at least this long
const IN_MS = 460; // new page slides in (matches nt-ov-out in globals.css)
const FAILSAFE_MS = 6000; // if the new page never arrives, come back anyway

// Whip to the right: accelerates, gets blurrier, fades out.
const OUT_FRAMES: Keyframe[] = [
  { offset: 0, transform: "translateX(0)", opacity: 1, filter: "none" },
  { offset: 0.28, transform: "translateX(7vw)", opacity: 0.95, filter: "url(#nt-mb-1)" },
  { offset: 0.62, transform: "translateX(17vw)", opacity: 0.55, filter: "url(#nt-mb-2)" },
  { offset: 1, transform: "translateX(32vw)", opacity: 0, filter: "url(#nt-mb-3)" },
];

// New page settles in: starts off to the right and blurred, ends sharp and in place.
const IN_FRAMES: Keyframe[] = [
  { offset: 0, transform: "translateX(10vw)", opacity: 0.15, filter: "url(#nt-mb-3)" },
  { offset: 0.35, transform: "translateX(4vw)", opacity: 0.7, filter: "url(#nt-mb-2)" },
  { offset: 0.7, transform: "translateX(1vw)", opacity: 1, filter: "url(#nt-mb-1)" },
  { offset: 1, transform: "translateX(0)", opacity: 1, filter: "none" },
];

type TransitionContextValue = { go: (href: string) => void };
const TransitionContext = createContext<TransitionContextValue | null>(null);

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function seeded(i: number, n: number): number {
  const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// Horizontal light streaks that flash in the dark gap.
const STREAKS = Array.from({ length: 9 }, (_, i) => ({
  top: 6 + i * 10.5 + seeded(i, 5) * 4,
  height: 2 + Math.round(seeded(i, 6) * 5),
  left: Math.round(seeded(i, 7) * 45),
  width: 30 + Math.round(seeded(i, 8) * 55),
  color: i % 2 === 0 ? "#22d3ee" : "#c084fc",
  delay: Math.round(seeded(i, 9) * 160),
}));

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [phase, setPhaseState] = useState<Phase>("idle");
  const phaseRef = useRef<Phase>("idle");
  const holdStart = useRef(0);
  const scrollTopOnArrival = useRef(false);
  const timers = useRef<number[]>([]);
  const failsafe = useRef<number | null>(null);
  const outAnim = useRef<Animation | null>(null);
  const inAnim = useRef<Animation | null>(null);

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  const startIn = useCallback(() => {
    if (phaseRef.current !== "hold") return;
    if (failsafe.current !== null) {
      window.clearTimeout(failsafe.current);
      failsafe.current = null;
    }
    setPhase("in");

    const site = document.getElementById("site");
    outAnim.current?.cancel();
    outAnim.current = null;
    if (site && typeof site.animate === "function") {
      inAnim.current = site.animate(IN_FRAMES, {
        duration: IN_MS,
        easing: "cubic-bezier(0.16, 0.84, 0.3, 1)",
        fill: "forwards",
      });
    }

    later(() => {
      inAnim.current?.cancel();
      inAnim.current = null;
      document.documentElement.style.overflowX = "";
      setPhase("idle");
    }, IN_MS + 60);
  }, [setPhase, later]);

  const go = useCallback(
    (href: string) => {
      if (phaseRef.current !== "idle") return;
      scrollTopOnArrival.current = true;

      const site = document.getElementById("site");
      if (prefersReducedMotion() || !site || typeof site.animate !== "function") {
        router.push(href);
        return;
      }

      setPhase("out");
      document.documentElement.style.overflowX = "hidden"; // no sideways scrollbar while the page moves
      outAnim.current = site.animate(OUT_FRAMES, {
        duration: OUT_MS,
        easing: "cubic-bezier(0.55, 0, 0.9, 0.5)",
        fill: "forwards",
      });

      later(() => {
        holdStart.current = Date.now();
        setPhase("hold");
        router.push(href);
        failsafe.current = later(startIn, FAILSAFE_MS);
      }, OUT_MS);
    },
    [router, setPhase, later, startIn],
  );

  // The new page has mounted. Next.js skips its own scroll-to-top when the first element of the page
  // (our sticky header) is already in view, so start the new page at the top ourselves.
  useEffect(() => {
    if (scrollTopOnArrival.current) {
      scrollTopOnArrival.current = false;
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    if (phaseRef.current !== "hold") return;
    const wait = Math.max(0, MIN_HOLD_MS - (Date.now() - holdStart.current));
    later(startIn, wait);
  }, [pathname, startIn, later]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const value = useMemo(() => ({ go }), [go]);

  return (
    <TransitionContext.Provider value={value}>
      {/* Sideways-only blur filters used by the whip (three strengths). */}
      <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="nt-mb-1" x="-25%" y="0" width="150%" height="100%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="7 0" />
          </filter>
          <filter id="nt-mb-2" x="-25%" y="0" width="150%" height="100%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="22 0" />
          </filter>
          <filter id="nt-mb-3" x="-25%" y="0" width="150%" height="100%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="48 0" />
          </filter>
        </defs>
      </svg>

      {children}

      {phase !== "idle" && (
        <div aria-hidden="true" data-phase={phase} className="nt-overlay fixed inset-0 z-[90] overflow-hidden">
          {STREAKS.map((s, i) => (
            <span
              key={i}
              className="nt-streak"
              style={
                {
                  top: `${s.top}%`,
                  height: `${s.height}px`,
                  left: `${s.left}%`,
                  width: `${s.width}%`,
                  "--c": s.color,
                  animationDelay: `${s.delay}ms`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
    </TransitionContext.Provider>
  );
}

export function usePageTransition(): TransitionContextValue {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("usePageTransition must be used inside <TransitionProvider>");
  return ctx;
}
