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
 * Glitch wipe that covers the switch between two pages.
 * It lives in the root layout, so it survives the route change: it fades in, the new page loads
 * underneath it, and it only fades out once the new page is on screen.
 */

type Phase = "idle" | "in" | "hold" | "out";

const IN_MS = 250; // fade to fully dark (matches wipe-in in globals.css)
const MIN_HOLD_MS = 180; // stay dark at least this long so the glitch is visible
const OUT_MS = 450; // fade out (matches wipe-out in globals.css)
const FAILSAFE_MS = 6000; // if the new page never arrives, fade out anyway

type TransitionContextValue = { go: (href: string) => void };
const TransitionContext = createContext<TransitionContextValue | null>(null);

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function seeded(i: number, n: number): number {
  const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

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

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  const finish = useCallback(() => {
    if (phaseRef.current !== "hold") return;
    if (failsafe.current !== null) {
      window.clearTimeout(failsafe.current);
      failsafe.current = null;
    }
    setPhase("out");
    later(() => setPhase("idle"), OUT_MS + 30);
  }, [setPhase, later]);

  const go = useCallback(
    (href: string) => {
      if (phaseRef.current !== "idle") return;
      scrollTopOnArrival.current = true;
      if (prefersReducedMotion()) {
        router.push(href);
        return;
      }
      setPhase("in");
      later(() => {
        holdStart.current = Date.now();
        setPhase("hold");
        router.push(href);
        failsafe.current = later(finish, FAILSAFE_MS);
      }, IN_MS);
    },
    [router, setPhase, later, finish],
  );

  // The new page has mounted. Next.js skips its own scroll-to-top when the first element of the page
  // (our sticky header) is already in view, so start the new page at the top ourselves.
  useEffect(() => {
    if (scrollTopOnArrival.current) {
      scrollTopOnArrival.current = false;
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    // Let the wipe fade out (after a short minimum hold).
    if (phaseRef.current !== "hold") return;
    const wait = Math.max(0, MIN_HOLD_MS - (Date.now() - holdStart.current));
    later(finish, wait);
  }, [pathname, finish, later]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const value = useMemo(() => ({ go }), [go]);

  return (
    <TransitionContext.Provider value={value}>
      {children}
      {phase !== "idle" && (
        <div aria-hidden="true" data-phase={phase} className="glitch-wipe fixed inset-0 z-[90] overflow-hidden">
          {STREAKS.map((s, i) => (
            <span
              key={i}
              className="glitch-bar"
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
