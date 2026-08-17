"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { EASE } from "@/lib/motion";

/** Swappable accent palette. `lime` matches the original design token. */
export const ACCENTS = [
  { id: "lime", label: "Lime", value: "#4ade80", hover: "#86efac" },
  { id: "ice", label: "Ice", value: "#38bdf8", hover: "#7dd3fc" },
  { id: "amber", label: "Amber", value: "#fbbf24", hover: "#fcd34d" },
  { id: "violet", label: "Violet", value: "#a78bfa", hover: "#c4b5fd" },
  { id: "rose", label: "Rose", value: "#fb7185", hover: "#fda4af" },
] as const;

export type AccentId = (typeof ACCENTS)[number]["id"];

const STORAGE_KEY = "portfolio-accent";

/* The chosen accent lives in localStorage, which makes it an external store.
   Reading it through useSyncExternalStore keeps SSR honest — the server always
   renders the default and React swaps in the saved value after hydration. */
const listeners = new Set<() => void>();

function readAccent(): AccentId {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && ACCENTS.some((a) => a.id === saved)) return saved as AccentId;
  } catch {
    /* storage unavailable (private mode) */
  }
  return "lime";
}

function serverAccent(): AccentId {
  return "lime";
}

function subscribeAccent(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function writeAccent(id: AccentId) {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    /* non-fatal — the accent still applies for this session */
  }
  listeners.forEach((listener) => listener());
}

type Particle = {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  rotate: number;
  size: number;
  tone: string;
};

type Crack = {
  id: number;
  x: number;
  y: number;
  ring: string;
  spurs: string;
  spin: number;
  power: number;
};

/** Width of the impact SVG in px. Its viewBox is centred on the hit. */
const CRACK = 132;
/** Rapid fire should not carpet the screen. */
const MAX_CRACKS = 7;

const round = (v: number) => Math.round(v * 10) / 10;

/* One bullet hole: a ring of long splinters separated by short notches, plus a
   few fractures running out past it. Every value is jittered, so no two shots
   leave the same mark. Called from an event handler, never during render. */
function shatter(power: number) {
  const spikes = 7 + Math.floor(Math.random() * 3);
  const tips: [number, number][] = [];
  const ring: string[] = [];

  for (let i = 0; i < spikes; i += 1) {
    const base = (i / spikes) * Math.PI * 2;
    const tipAngle = base + (Math.random() - 0.5) * 0.42;
    const tipRadius = (34 + Math.random() * 15) * power;
    const notchAngle = base + Math.PI / spikes + (Math.random() - 0.5) * 0.42;
    const notchRadius = (11 + Math.random() * 9) * power;

    const tip: [number, number] = [
      Math.cos(tipAngle) * tipRadius,
      Math.sin(tipAngle) * tipRadius,
    ];
    tips.push(tip);
    ring.push(`${round(tip[0])} ${round(tip[1])}`);
    ring.push(
      `${round(Math.cos(notchAngle) * notchRadius)} ${round(Math.sin(notchAngle) * notchRadius)}`,
    );
  }

  // Every third tip, from a random start, so there are always two or three.
  const offset = Math.floor(Math.random() * spikes);
  const spurs = tips
    .filter((_, i) => (i + offset) % 3 === 0)
    .map(([tx, ty]) => `M 0 0 L ${round(tx * 1.32)} ${round(ty * 1.32)}`)
    .join(" ");

  return { ring: `M ${ring.join(" L ")} Z`, spurs };
}

type Fx = {
  accent: AccentId;
  setAccent: (id: AccentId) => void;
  /** Confetti burst at a viewport coordinate. Defaults to the screen centre. */
  burst: (x?: number, y?: number) => void;
  /** Cracked-glass impact mark. `power` scales its size and weight. */
  crack: (x: number, y: number, power?: number) => void;
  toast: (message: string) => void;
};

const FxContext = createContext<Fx | null>(null);

export function useFx() {
  const ctx = useContext(FxContext);
  if (!ctx) throw new Error("useFx must be used inside <FxProvider>.");
  return ctx;
}

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Reduced-motion preference, safe to branch the *rendered tree* on.
 *
 * Motion's own `useReducedMotion()` reports the real setting on the very first
 * client render, which the server had no way of knowing — so switching markup,
 * variants or inline styles on it fails hydration and forces React to throw the
 * server HTML away. This reports false until hydration is done, then re-renders
 * with the truth. Use it for anything React renders; use `useReducedMotion()`
 * for anything that only runs after mount.
 */
export function useSoftMotion() {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => false,
  );
}

export function FxProvider({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const accent = useSyncExternalStore(
    subscribeAccent,
    readAccent,
    serverAccent,
  );
  const [particles, setParticles] = useState<Particle[]>([]);
  const [cracks, setCracks] = useState<Crack[]>([]);
  const [message, setMessage] = useState<{ id: number; text: string } | null>(
    null,
  );
  const seq = useRef(0);

  // Accent lives as a token override on <html>, so every `*-accent` utility,
  // the outlined strokes and the ambient layers all follow along.
  useEffect(() => {
    const next = ACCENTS.find((a) => a.id === accent) ?? ACCENTS[0];
    const root = document.documentElement;
    root.style.setProperty("--color-accent", next.value);
    root.style.setProperty("--color-accent-hover", next.hover);
  }, [accent]);

  const setAccent = useCallback((id: AccentId) => writeAccent(id), []);

  const toast = useCallback((text: string) => {
    const id = ++seq.current;
    setMessage({ id, text });
    window.setTimeout(() => {
      setMessage((current) => (current?.id === id ? null : current));
    }, 2600);
  }, []);

  const burst = useCallback(
    (x?: number, y?: number) => {
      if (reduced) return;
      const originX = x ?? window.innerWidth / 2;
      const originY = y ?? window.innerHeight / 2;
      const batch: Particle[] = Array.from({ length: 28 }, () => {
        const angle = Math.random() * Math.PI * 2;
        const distance = 90 + Math.random() * 190;
        return {
          id: ++seq.current,
          x: originX,
          y: originY,
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance + 120,
          rotate: (Math.random() - 0.5) * 540,
          size: 4 + Math.random() * 6,
          tone:
            Math.random() > 0.35 ? "var(--color-accent)" : "var(--color-text)",
        };
      });

      setParticles((current) => [...current, ...batch]);
      const ids = new Set(batch.map((p) => p.id));
      window.setTimeout(() => {
        setParticles((current) => current.filter((p) => !ids.has(p.id)));
      }, 1700);
    },
    [reduced],
  );

  const crack = useCallback(
    (x: number, y: number, power = 1) => {
      if (reduced) return;
      const id = ++seq.current;
      const spin = Math.random() * 360;
      const mark = { id, x, y, spin, power, ...shatter(power) };
      setCracks((current) => [...current, mark].slice(-MAX_CRACKS));
      window.setTimeout(() => {
        setCracks((current) => current.filter((c) => c.id !== id));
      }, 1200);
    },
    [reduced],
  );

  const value = useMemo(
    () => ({ accent, setAccent, burst, crack, toast }),
    [accent, setAccent, burst, crack, toast],
  );

  return (
    <FxContext.Provider value={value}>
      {children}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[95]"
      >
        {cracks.map((c) => (
          <motion.svg
            key={c.id}
            className="absolute"
            style={{ left: c.x - CRACK / 2, top: c.y - CRACK / 2 }}
            width={CRACK}
            height={CRACK}
            viewBox={`${-CRACK / 2} ${-CRACK / 2} ${CRACK} ${CRACK}`}
            fill="none"
            initial={{ opacity: 1, scale: 0.8, rotate: c.spin }}
            animate={{ opacity: 0, scale: 1, rotate: c.spin }}
            transition={{
              scale: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 0.52, delay: 0.44 },
            }}
          >
            <g
              stroke="var(--color-text)"
              strokeWidth={1}
              strokeLinecap="round"
              style={{ filter: "drop-shadow(0 0 4px var(--color-accent))" }}
            >
              <motion.path
                d={c.ring}
                opacity={0.62 * c.power}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              />
              {c.spurs ? (
                <motion.path
                  d={c.spurs}
                  opacity={0.34 * c.power}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                />
              ) : null}
            </g>
          </motion.svg>
        ))}

        {particles.map((p) => (
          <motion.span
            key={p.id}
            className="absolute top-0 left-0 block"
            style={{ width: p.size, height: p.size, background: p.tone }}
            initial={{ x: p.x, y: p.y, opacity: 1, rotate: 0 }}
            animate={{
              x: p.x + p.dx,
              y: p.y + p.dy,
              opacity: 0,
              rotate: p.rotate,
            }}
            transition={{ duration: 1.15, ease: [0.22, 0.61, 0.36, 1] }}
          />
        ))}
      </div>

      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-7 z-[92] flex justify-center px-4"
      >
        <AnimatePresence>
          {message ? (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.34, ease: EASE }}
              className="border border-accent/40 bg-surface px-4 py-[10px] font-mono text-[12.5px] text-text"
            >
              {message.text}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </FxContext.Provider>
  );
}
