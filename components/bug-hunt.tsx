"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

import { BUG_REACH, buildBug } from "@/lib/bug";

import { useFx } from "./fx-provider";

/*
 * Bugs wander across the page every so often. The cursor is already a
 * crosshair, so you can shoot them.
 *
 * The overlay never takes pointer events — clicks are hit-tested against the
 * bugs in the capture phase instead. A miss falls straight through to whatever
 * is underneath, and only a real hit swallows the click.
 */

const SCALE = 3; // local units -> px, giving a shell about 33px across
const BOX = BUG_REACH * 2 * SCALE;
const HIT = 30; // px from centre that counts as a hit
const SPEED = 0.075; // px per ms
const MARGIN = 120; // px band at the edges where it steers back inward
const ROAM_MS = 15000; // how long it hangs about before giving up and leaving
const SPLIT_MS = 520;
const FADE_MS = 700;
const CLEAR_MS = 1600; // from hit to slot free again
const EDGE_PAD = 44; // spawn distance outside the viewport, just enough to hide
const INTRO_MS = [500, 1400, 2300]; // opening wave, one per slot
const GAP_MS = 20000;
const JITTER_MS = 16000;
const SLOTS = 3;
const MAX_LIVE = 2;

const QUIPS = [
  "kill -9",
  "SIGKILL",
  "squashed",
  "exit 0",
  "no repro",
  "resolved",
] as const;

const DEG = 180 / Math.PI;
const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;
/** Shortest signed turn from one heading to another, in degrees. */
const turnTo = (from: number, to: number) =>
  ((((to - from) % 360) + 540) % 360) - 180;

type Target = { x: number; y: number; alive: boolean; hit: () => void };

/*
 * Module scope rather than props: the overlay is a singleton, and a plain click
 * handler has to read every sprite's live position without any of it passing
 * through render. Keeping it out of React also satisfies the compiler's rule
 * against mutating a ref handed down as a prop.
 */
const targets: (Target | null)[] = Array(SLOTS).fill(null);
const aim = { x: -9999, y: -9999 };

type Sim = {
  live: boolean;
  intro: boolean;
  nextAt: number;
  x: number;
  y: number;
  heading: number;
  seed: number;
  born: number;
  leaving: boolean;
  struck: boolean;
  cutAt: number;
};

function enter(sim: Sim, t: number, side: number) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (side === 0) {
    sim.x = -EDGE_PAD;
    sim.y = Math.random() * h;
  } else if (side === 1) {
    sim.x = w + EDGE_PAD;
    sim.y = Math.random() * h;
  } else if (side === 2) {
    sim.x = Math.random() * w;
    sim.y = -EDGE_PAD;
  } else {
    sim.x = Math.random() * w;
    sim.y = h + EDGE_PAD;
  }
  // Aimed loosely at the middle, so it always makes it into view.
  sim.heading =
    Math.atan2(h / 2 - sim.y, w / 2 - sim.x) * DEG + (Math.random() - 0.5) * 50;
  sim.live = true;
  sim.seed = Math.random() * 100;
  sim.born = t;
  sim.leaving = false;
  sim.struck = false;
  sim.cutAt = -1;
}

function BugSprite({ index }: { index: number }) {
  const topFill = useMotionValue("");
  const topLine = useMotionValue("");
  const botFill = useMotionValue("");
  const botLine = useMotionValue("");
  const x = useMotionValue(-9999);
  const y = useMotionValue(-9999);
  const fade = useMotionValue(0);
  const lock = useMotionValue(0);
  const quipX = useMotionValue(0);
  const quipY = useMotionValue(0);
  const quipFade = useMotionValue(0);

  const quipRef = useRef<HTMLSpanElement>(null);
  const sim = useRef<Sim>({
    live: false,
    intro: true,
    nextAt: -1,
    x: -9999,
    y: -9999,
    heading: 0,
    seed: 0,
    born: 0,
    leaving: false,
    struck: false,
    cutAt: -1,
  });
  const target = useRef<Target>({
    x: -9999,
    y: -9999,
    alive: false,
    hit: () => {
      sim.current.struck = true;
    },
  });

  useEffect(() => {
    targets[index] = target.current;
    return () => {
      targets[index] = null;
    };
  }, [index]);

  useAnimationFrame((t, dt) => {
    const s = sim.current;
    const step = Math.min(dt, 48);

    if (s.nextAt < 0) {
      s.nextAt = t + INTRO_MS[index];
      return;
    }

    if (!s.live) {
      // Coming back to a backgrounded tab should not empty the whole pool at
      // once, so a long stall pushes the next appearance out again.
      if (dt > 500 && !s.intro) s.nextAt = t + 4000 + Math.random() * GAP_MS;
      const busy = targets.filter((slot) => slot?.alive).length >= MAX_LIVE;
      if (t < s.nextAt || (busy && !s.intro) || document.hidden) return;
      // The opening wave takes a side each, so they never all arrive together.
      enter(s, t, s.intro ? index : Math.floor(Math.random() * 4));
      s.intro = false;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;

    if (s.struck && s.cutAt < 0) {
      s.cutAt = t;
      target.current.alive = false;
      quipX.set(s.x);
      quipY.set(s.y - 30);
      if (quipRef.current) {
        quipRef.current.textContent = QUIPS[(Math.random() * QUIPS.length) | 0];
      }
    }

    if (s.cutAt < 0) {
      // Idle drift, so it never flies in a straight line.
      s.heading +=
        (Math.sin(t / 620 + s.seed) * 0.075 +
          Math.sin(t / 197 + s.seed * 2.7) * 0.05) *
        step;

      if (!s.leaving && t - s.born > ROAM_MS) s.leaving = true;

      const cx = w / 2;
      const cy = h / 2;
      if (s.leaving) {
        const out = Math.atan2(s.y - cy, s.x - cx) * DEG;
        s.heading += turnTo(s.heading, out) * (1 - Math.exp(-step / 520));
      } else {
        // How far into the edge band it has strayed, 0 when comfortably inside.
        const edge = Math.max(
          (MARGIN - s.x) / MARGIN,
          (s.x - (w - MARGIN)) / MARGIN,
          (MARGIN - s.y) / MARGIN,
          (s.y - (h - MARGIN)) / MARGIN,
        );
        if (edge > 0) {
          const home = Math.atan2(cy - s.y, cx - s.x) * DEG;
          s.heading +=
            turnTo(s.heading, home) *
            clamp(edge, 0, 1) *
            (1 - Math.exp(-step / 300));
        }
      }

      const r = s.heading / DEG;
      s.x += Math.cos(r) * SPEED * step;
      s.y += Math.sin(r) * SPEED * step;

      target.current.x = s.x;
      target.current.y = s.y;
      target.current.alive = true;

      if (
        s.leaving &&
        (s.x < -BOX || s.x > w + BOX || s.y < -BOX || s.y > h + BOX)
      ) {
        s.live = false;
        target.current.alive = false;
        fade.set(0);
        s.nextAt = t + GAP_MS + Math.random() * JITTER_MS;
        return;
      }
    }

    const dead = s.cutAt < 0 ? 0 : t - s.cutAt;
    const split = clamp(dead / SPLIT_MS, 0, 1);
    const paths = buildBug(
      0,
      0,
      Math.sin(t / 28 + s.seed) * 24,
      split,
      s.heading,
    );
    topFill.set(paths.topFill);
    topLine.set(paths.topLine);
    botFill.set(paths.botFill);
    botLine.set(paths.botLine);

    x.set(s.x - BOX / 2);
    y.set(s.y - BOX / 2);
    fade.set(s.cutAt < 0 ? 1 : clamp(1 - dead / FADE_MS, 0, 1));

    // Reticle, so you can tell when the crosshair is actually on target.
    const ax = aim.x - s.x;
    const ay = aim.y - s.y;
    const on = s.cutAt < 0 && ax * ax + ay * ay < HIT * HIT;
    lock.set(
      lock.get() + ((on ? 1 : 0) - lock.get()) * (1 - Math.exp(-step / 70)),
    );

    if (s.cutAt >= 0) {
      quipY.set(s.y - 30 - clamp(dead / 900, 0, 1) * 24);
      quipFade.set(clamp(Math.min(dead / 90, (1400 - dead) / 400), 0, 1));
      if (dead > CLEAR_MS) {
        s.live = false;
        fade.set(0);
        s.nextAt = t + GAP_MS + Math.random() * JITTER_MS;
      }
    }
  });

  return (
    <>
      <motion.svg
        width={BOX}
        height={BOX}
        viewBox={`${-BUG_REACH} ${-BUG_REACH} ${BUG_REACH * 2} ${BUG_REACH * 2}`}
        fill="none"
        className="absolute top-0 left-0 overflow-visible"
        style={{ x, y, opacity: fade }}
      >
        <motion.circle
          r={HIT / SCALE}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={0.5}
          strokeDasharray="2.4 3.2"
          style={{ opacity: lock }}
        />
        <g
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="var(--color-accent)"
          fillOpacity={0.28}
          stroke="var(--color-accent)"
          style={{ filter: "drop-shadow(0 0 5px var(--color-accent))" }}
        >
          <motion.path d={botFill} strokeWidth={0.75} />
          <motion.path d={botLine} fill="none" strokeWidth={0.6} />
          <motion.path d={topFill} strokeWidth={0.75} />
          <motion.path d={topLine} fill="none" strokeWidth={0.6} />
        </g>
      </motion.svg>

      <motion.span
        ref={quipRef}
        className="absolute top-0 left-0 -translate-x-1/2 font-mono text-[11px] tracking-[0.14em] whitespace-nowrap text-accent"
        style={{ x: quipX, y: quipY, opacity: quipFade }}
      />
    </>
  );
}

export function BugHunt() {
  const reduced = useReducedMotion();
  const { burst, crack } = useFx();
  const [enabled, setEnabled] = useState(false);

  // Shooting needs something to aim with, so this matches the custom cursor.
  useEffect(() => {
    if (reduced) return;
    const mq = window.matchMedia("(pointer: fine)");
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [reduced]);

  useEffect(() => {
    if (!enabled) return;

    const track = (event: PointerEvent) => {
      aim.x = event.clientX;
      aim.y = event.clientY;
    };

    const shoot = (event: MouseEvent) => {
      if (event.button !== 0) return;
      // Never steal a click from an open command palette.
      if (document.querySelector('[role="dialog"]')) return;

      let best: Target | null = null;
      let closest = HIT * HIT;
      for (const slot of targets) {
        if (!slot?.alive) continue;
        const dx = slot.x - event.clientX;
        const dy = slot.y - event.clientY;
        const distance = dx * dx + dy * dy;
        if (distance <= closest) {
          closest = distance;
          best = slot;
        }
      }
      if (!best) {
        // A miss marks the glass, and the click carries on through to whatever
        // was underneath. A hit gets confetti instead — the crack just muddied it.
        crack(event.clientX, event.clientY, 0.62);
        return;
      }

      best.hit();
      burst(event.clientX, event.clientY);
      // Only swallowed on a hit, so a miss still activates whatever is beneath.
      event.preventDefault();
      event.stopPropagation();
    };

    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("click", shoot, true);
    return () => {
      window.removeEventListener("pointermove", track);
      window.removeEventListener("click", shoot, true);
    };
  }, [enabled, burst, crack]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
    >
      {Array.from({ length: SLOTS }, (_, i) => (
        <BugSprite key={i} index={i} />
      ))}
    </div>
  );
}
