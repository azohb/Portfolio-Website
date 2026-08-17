"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
} from "motion/react";

import { buildBug } from "@/lib/bug";

/*
 * A stickman samurai who runs along the foot of the page, tracking how far you
 * have scrolled. Everything is forward kinematics over a joint table — no
 * sprites, no pre-baked paths.
 *
 * The detail that sells it: the gait phase advances with *distance travelled*,
 * not with time. Stop scrolling and he stops mid-stride; scroll fast and he
 * sprints. His feet never skate. When he reaches the contact block at the
 * bottom of the page he plants, draws, cuts, and sheathes.
 *
 * Angles are degrees, 0 = +x (his forward), 90 = up, counter-clockwise.
 */

// Pose columns.
const TORSO = 0;
const HEAD = 1;
const FAR_UPPER = 2;
const FAR_FORE = 3;
const NEAR_UPPER = 4;
const NEAR_FORE = 5;
const FAR_THIGH = 6;
const FAR_SHIN = 7;
const NEAR_THIGH = 8;
const NEAR_SHIN = 9;
const SWORD = 10;
const HIP_DX = 11;
const HIP_DY = 12;
const COLUMNS = 13;
// Everything before the hip offsets is an angle and needs shortest-path fixups.
const ANGLES = HIP_DX;

// Bone lengths, in viewBox units.
const L_THIGH = 24;
const L_SHIN = 26;
const L_TORSO = 38;
const L_NECK = 12;
const L_UPPER = 18;
const L_FORE = 17;
const L_BLADE = 38;
const L_HILT = 7;
const L_GUARD = 4.5;
const HEAD_R = 8.5;

// Jingasa. A shallow cone worn over the crown: rim about 1.6x the head width,
// low peak, and the slopes bowed outward so it reads as a cone and not a
// triangle sitting on a stick.
const HAT_RIM = 14;
const HAT_PEAK = 12;
const HAT_LIFT = 0.5;
const HAT_FLARE = 2.6;
const HAT_SAG = 3;

const HIP_X = 48;
const HIP_Y = 62;
const GROUND = 112;

// Viewport geometry.
const FIG_W = 92;
const FIG_H = 115;
const SCALE = FIG_W / 96;
const PAD = 28;
/** Travel that equals one full gait cycle. Tune this and only this to fix skating. */
const STRIDE = 62;

/*
 * The near arm hangs almost straight so the hand sits at the belt, and the
 * blade rakes back and down from there. Any flatter and the katana reads as a
 * spear through his chest rather than a sword worn at the hip.
 */
const IDLE: readonly number[] = [
  88, 2, 262, 266, 272, 300, 264, 270, 276, 268, 205, 0, 0,
];

/*
 * Draw sequence, played once he arrives. Rows are held by repeating them, and
 * the timings are deliberately uneven — the cut is over in 200ms, the sheathe
 * takes the better part of a second.
 */
const FINALE: readonly (readonly number[])[] = [
  IDLE,
  [84, 4, 300, 340, 25, 30, 250, 276, 300, 250, 400, 2, 6], // nukitsuke, the draw
  [92, -4, 62, 96, 72, 100, 252, 278, 292, 258, 470, 0, 2], // jodan, overhead
  [92, -4, 62, 96, 72, 100, 252, 278, 292, 258, 470, 0, 2],
  [78, 8, 336, 344, 340, 348, 218, 282, 320, 250, 338, 3, 10], // kirioroshi, the cut
  [78, 8, 336, 344, 340, 348, 218, 282, 320, 250, 338, 3, 10],
  IDLE, // noto, sheathed
];
const FINALE_TIMES = [0, 0.62, 1.12, 1.36, 1.56, 1.94, 2.78] as const;
const FINALE_END = FINALE_TIMES[FINALE_TIMES.length - 1];

/*
 * Bug swat. Shorter and sharper than the finale: he coils, cuts once on a low
 * diagonal, holds the follow-through, then sheathes. On the cut row the blade
 * runs from (86.3, 46.6) to (117.4, 68.4), which crosses BUG_X at BUG_Y — the
 * bug is parked exactly on the edge, so the hit is geometric, not faked.
 */
const SLASH: readonly (readonly number[])[] = [
  IDLE,
  [86, -4, 250, 262, 268, 296, 258, 274, 284, 262, 200, -1, 4], // coil
  [82, -6, 200, 210, 330, 335, 232, 280, 300, 258, 325, 2, 6], // the cut
  [82, -6, 200, 210, 330, 335, 232, 280, 300, 258, 325, 2, 6], // zanshin
  IDLE, // sheathed
];
const SLASH_TIMES = [0, 0.22, 0.4, 0.72, 1.3] as const;
const SLASH_END = SLASH_TIMES[SLASH_TIMES.length - 1];
/** Seconds into the slash at which the blade is through the bug. */
const SLASH_CONTACT = SLASH_TIMES[2];

/*
 * Shoot him and he ascends. He drops into a deep coil, then throws it open:
 * chest up, head back, elbows driven behind him, feet braced wide. Hips settle
 * to 1 unit below neutral so both feet stay planted on GROUND through it.
 */
const POWER: readonly (readonly number[])[] = [
  IDLE,
  [80, -6, 258, 292, 262, 296, 250, 290, 290, 250, 205, -1, 3], // coil
  [95, 8, 250, 318, 252, 315, 250, 268, 290, 272, 200, 1, 1], // burst
  [95, 8, 250, 318, 252, 315, 250, 268, 290, 272, 200, 1, 1], // hold
  IDLE,
];
const POWER_TIMES = [0, 0.2, 0.44, 3.5, 4.3] as const;
const POWER_END = POWER_TIMES[POWER_TIMES.length - 1];

// Super Saiyan gold, deliberately not the accent token: the gag only reads in
// gold, whatever colour the rest of the site happens to be wearing.
const AURA = "#fbbf24";
const AURA_CORE = "#fde68a";
const TONGUES = 13;
/** Hair spike angles, measured off the head's own up-axis. */
const HAIR = [-76, -51, -28, -7, 15, 39, 64] as const;

const QUIPS = [
  "// bug fixed",
  "// patched",
  "// resolved",
  "// wontfix",
  "// no repro",
] as const;

const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;
const smooth = (t: number) => t * t * (3 - 2 * t);

type Point = readonly [number, number];

/** Walks `len` from (x, y) along `angle`. SVG y grows downward, hence the flip. */
function walk(x: number, y: number, angle: number, len: number): Point {
  const r = (angle * Math.PI) / 180;
  return [x + Math.cos(r) * len, y - Math.sin(r) * len];
}

const n = (v: number) => Math.round(v * 100) / 100;
const pt = (a: Point) => `${n(a[0])} ${n(a[1])}`;
const mid = (a: Point, b: Point): Point => [
  (a[0] + b[0]) / 2,
  (a[1] + b[1]) / 2,
];
const seg = (a: Point, b: Point) =>
  `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`;
const limb = (a: Point, b: Point, c: Point) =>
  `${seg(a, b)}L${n(c[0])} ${n(c[1])}`;

/* The bug he cuts. It flies rather than crawls so that it is reachable by the
   blade: on the cut keyframe the edge passes y=56.2 at x=100. */
const BUG_X = 100;
const BUG_Y = 56;

/**
 * One running stride. `phase` is the near leg's angle around the cycle; the far
 * leg is half a cycle behind, and the arms counter-swing against their own leg.
 */
function runPose(phase: number): number[] {
  const s = Math.sin(phase);
  const p = new Array<number>(COLUMNS);

  // Knees fold hard through the recovery swing and extend at footstrike.
  const flex = (ph: number) => clamp(46 + 46 * Math.sin(ph + 2.4), 6, 96);
  const nearThigh = 270 + 36 * s;
  const farThigh = 270 - 36 * s;

  // Far arm pumps; the near hand stays clamped on the hilt so the saya does not
  // flap around, which is how you actually run wearing a sword.
  const farUpper = 270 + 42 * s;

  p[TORSO] = 80;
  p[HEAD] = 6;
  p[FAR_UPPER] = farUpper;
  p[FAR_FORE] = farUpper + 50 + 50 * (0.5 + 0.5 * s);
  p[NEAR_UPPER] = 272;
  p[NEAR_FORE] = 300;
  p[FAR_THIGH] = farThigh;
  p[FAR_SHIN] = farThigh - flex(phase + Math.PI);
  p[NEAR_THIGH] = nearThigh;
  p[NEAR_SHIN] = nearThigh - flex(phase);
  p[SWORD] = 205;
  p[HIP_DX] = 0;
  // Two bounces per stride, plus the forward pitch of a run.
  p[HIP_DY] = -2.4 * Math.cos(2 * phase) - 1;
  return p;
}

/** Standing, breathing, hand resting on the hilt. */
function idlePose(t: number): number[] {
  const p = IDLE.slice();
  p[HIP_DY] = Math.sin(t / 900) * 0.9;
  p[TORSO] = 88 + Math.sin(t / 900) * 0.6;
  return p;
}

/** Interpolates a keyframe table, easing each row in and out. */
function keyframePose(
  table: readonly (readonly number[])[],
  times: readonly number[],
  elapsed: number,
): number[] {
  let i = 0;
  while (i < times.length - 2 && elapsed >= times[i + 1]) i += 1;
  const f = clamp((elapsed - times[i]) / (times[i + 1] - times[i]), 0, 1);
  const t = smooth(f);
  const a = table[i];
  const b = table[i + 1];
  return a.map((v, k) => v + (b[k] - v) * t);
}
type Figure = {
  core: string;
  far: string;
  hat: string;
  blade: string;
  hilt: string;
  guard: string;
  headX: number;
  headY: number;
  hipX: number;
  lift: number;
};

function buildFigure(p: number[]): Figure {
  const hip: Point = [HIP_X + p[HIP_DX], HIP_Y + p[HIP_DY]];
  const neck = walk(hip[0], hip[1], p[TORSO], L_TORSO);
  const head = walk(neck[0], neck[1], p[TORSO] + p[HEAD], L_NECK);

  const farElbow = walk(neck[0], neck[1], p[FAR_UPPER], L_UPPER);
  const farHand = walk(farElbow[0], farElbow[1], p[FAR_FORE], L_FORE);
  const nearElbow = walk(neck[0], neck[1], p[NEAR_UPPER], L_UPPER);
  const nearHand = walk(nearElbow[0], nearElbow[1], p[NEAR_FORE], L_FORE);

  const farKnee = walk(hip[0], hip[1], p[FAR_THIGH], L_THIGH);
  const farFoot = walk(farKnee[0], farKnee[1], p[FAR_SHIN], L_SHIN);
  const nearKnee = walk(hip[0], hip[1], p[NEAR_THIGH], L_THIGH);
  const nearFoot = walk(nearKnee[0], nearKnee[1], p[NEAR_SHIN], L_SHIN);

  const tip = walk(nearHand[0], nearHand[1], p[SWORD], L_BLADE);
  const pommel = walk(nearHand[0], nearHand[1], p[SWORD] + 180, L_HILT);
  const guardA = walk(nearHand[0], nearHand[1], p[SWORD] + 90, L_GUARD);
  const guardB = walk(nearHand[0], nearHand[1], p[SWORD] - 90, L_GUARD);

  // The hat is built on the head's own up-axis, so it tilts with every nod and
  // stays seated through the bow and the cut.
  const lift = p[TORSO] + p[HEAD];
  const brim = walk(head[0], head[1], lift, HAT_LIFT);
  const rimA = walk(brim[0], brim[1], lift + 90, HAT_RIM);
  const rimB = walk(brim[0], brim[1], lift - 90, HAT_RIM);
  const apex = walk(head[0], head[1], lift, HAT_PEAK);
  const slopeA = mid(rimA, apex);
  const slopeB = mid(rimB, apex);
  const ctrlA = walk(slopeA[0], slopeA[1], lift + 90, HAT_FLARE);
  const ctrlB = walk(slopeB[0], slopeB[1], lift - 90, HAT_FLARE);
  const under = walk(brim[0], brim[1], lift + 180, HAT_SAG);

  return {
    core: `${seg(hip, neck)}${limb(neck, nearElbow, nearHand)}${limb(hip, nearKnee, nearFoot)}`,
    far: `${limb(neck, farElbow, farHand)}${limb(hip, farKnee, farFoot)}`,
    hat: `M${pt(rimA)}Q${pt(ctrlA)} ${pt(apex)}Q${pt(ctrlB)} ${pt(rimB)}Q${pt(under)} ${pt(rimA)}Z`,
    blade: seg(nearHand, tip),
    hilt: seg(pommel, nearHand),
    guard: seg(guardA, guardB),
    headX: n(head[0]),
    headY: n(head[1]),
    hipX: n(hip[0]),
    lift,
  };
}

/*
 * The aura. Tongues of flame rising off the floor around him, tallest at his
 * centre and splaying outward at the edges. Rebuilt every frame from two
 * detuned sines per tongue, so the flicker never settles into a loop.
 */
function buildAura(
  t: number,
  rage: number,
  hScale: number,
  wScale: number,
  seed: number,
): string {
  let d = "";
  for (let i = 0; i < TONGUES; i += 1) {
    const u = i / (TONGUES - 1);
    const bx = 12 + u * 72;
    const edge = Math.abs(u - 0.5) * 2;
    // A fixed per-tongue offset breaks up the arc, or the row of even tips
    // reads as a hedge rather than a fire.
    const jag = 0.62 + 0.38 * Math.sin(i * 12.9898 + seed);
    const flicker =
      0.8 +
      0.2 *
        Math.sin(t / 71 + i * 2.4 + seed) *
        Math.sin(t / 127 + i * 1.7 + seed);
    const h =
      (22 + Math.pow(1 - edge, 1.7) * 132) * jag * flicker * hScale * rage;
    const w = (5 + (1 - edge) * 4.5) * wScale;
    // Tips curl away from his centre, and hook harder the taller they get.
    const lean = (u - 0.5) * (22 + h * 0.62);
    d +=
      `M${n(bx - w)} ${GROUND}` +
      `C${n(bx - w * 1.15 + lean * 0.12)} ${n(GROUND - h * 0.34)} ` +
      `${n(bx - w * 0.3 + lean * 0.72)} ${n(GROUND - h * 0.74)} ` +
      `${n(bx + lean)} ${n(GROUND - h)}` +
      `C${n(bx + w * 0.3 + lean * 0.72)} ${n(GROUND - h * 0.68)} ` +
      `${n(bx + w * 1.15 + lean * 0.12)} ${n(GROUND - h * 0.3)} ` +
      `${n(bx + w)} ${GROUND}Z`;
  }
  return d;
}

/** Spiked hair, built on the head's up-axis so it tilts with every nod. */
function buildHair(
  hx: number,
  hy: number,
  lift: number,
  t: number,
  rage: number,
): string {
  let d = "";
  for (let i = 0; i < HAIR.length; i += 1) {
    const a = lift + HAIR[i];
    const len =
      (6 + 16 * Math.cos((HAIR[i] * Math.PI) / 180)) *
      rage *
      (0.8 + 0.2 * Math.sin(t / 91 + i * 1.7));
    const tip = walk(hx, hy, a + (HAIR[i] > 0 ? 9 : -9), HEAD_R + len);
    const b1 = walk(hx, hy, a - 14, HEAD_R - 1);
    const b2 = walk(hx, hy, a + 14, HEAD_R - 1);
    d += `M${pt(b1)}L${pt(tip)}L${pt(b2)}Z`;
  }
  return d;
}

const REST = buildFigure(IDLE.slice());

export function Samurai() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const core = useMotionValue(REST.core);
  const far = useMotionValue(REST.far);
  const hat = useMotionValue(REST.hat);
  const blade = useMotionValue(REST.blade);
  const hilt = useMotionValue(REST.hilt);
  const guard = useMotionValue(REST.guard);
  const headX = useMotionValue(REST.headX);
  const headY = useMotionValue(REST.headY);
  const shadowX = useMotionValue(REST.hipX);
  const shadowScale = useMotionValue(1);
  const x = useMotionValue(PAD);
  const y = useMotionValue(0);
  const facing = useMotionValue(1);
  const auraOuter = useMotionValue("");
  const auraInner = useMotionValue("");
  const auraFade = useMotionValue(0);
  const hair = useMotionValue("");
  const hatX = useMotionValue(0);
  const hatY = useMotionValue(0);
  const hatSpin = useMotionValue(0);
  const hatFade = useMotionValue(1);
  const bugTopFill = useMotionValue("");
  const bugTopLine = useMotionValue("");
  const bugBotFill = useMotionValue("");
  const bugBotLine = useMotionValue("");
  const bugFade = useMotionValue(0);
  const quipX = useMotionValue(0);
  const quipY = useMotionValue(0);
  const quipFade = useMotionValue(0);

  const pose = useRef<number[]>(IDLE.slice());
  const travel = useRef(PAD);
  const phase = useRef(0);
  const gait = useRef(0);
  const dir = useRef(1);
  const finaleAt = useRef<number | null>(null);
  const finaleDone = useRef(false);
  const slashAt = useRef<number | null>(null);
  const powerAt = useRef<number | null>(null);
  const quipAt = useRef(-1);
  const quipRef = useRef<HTMLSpanElement>(null);
  const figureRef = useRef<SVGSVGElement>(null);
  const bug = useRef({
    live: false,
    x: BUG_X,
    y: BUG_Y,
    phase: 0,
    cutAt: -1,
    next: 5200,
  });

  /*
   * Shoot him and he ascends. His own listener rather than the bug hunt's, so
   * neither has to know about the other; the click is left to propagate, so a
   * hit here still marks the glass and still activates whatever is beneath.
   */
  useEffect(() => {
    if (reduced) return;

    const provoke = (event: MouseEvent) => {
      if (event.button !== 0) return;
      if (!window.matchMedia("(pointer: fine)").matches) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (powerAt.current !== null || finaleAt.current !== null) return;

      // Zero-width once the layer is display:none below 820px, so this also
      // serves as the breakpoint check.
      const box = figureRef.current?.getBoundingClientRect();
      if (!box || box.width === 0) return;
      if (
        event.clientX < box.left - 6 ||
        event.clientX > box.right + 6 ||
        event.clientY < box.top - 6 ||
        event.clientY > box.bottom + 6
      ) {
        return;
      }

      powerAt.current = performance.now();
      quipAt.current = powerAt.current;
      if (quipRef.current) quipRef.current.textContent = "// power level 9001";
    };

    window.addEventListener("click", provoke, true);
    return () => window.removeEventListener("click", provoke, true);
  }, [reduced]);

  useAnimationFrame((t, dt) => {
    if (reduced) return;
    const step = Math.min(dt, 48);

    // Rises over the coil, holds through the stance, drains as he comes down.
    let rage = 0;
    if (powerAt.current !== null) {
      const elapsed = (t - powerAt.current) / 1000;
      if (elapsed >= POWER_END) powerAt.current = null;
      else
        rage = clamp(
          Math.min(elapsed / 0.34, (POWER_END - elapsed) / 0.66),
          0,
          1,
        );
    }

    const progress = clamp(scrollYProgress.get(), 0, 1);
    const track = Math.max(window.innerWidth - PAD * 2 - FIG_W, 0);

    // Ease toward the scroll-derived target. The lag is what gives him a
    // run-up and a decelerating stop rather than teleporting with the wheel.
    const ease = 1 - Math.exp(-step / 130);
    const previous = travel.current;
    travel.current += (PAD + progress * track - travel.current) * ease;
    const moved = travel.current - previous;
    x.set(travel.current + (Math.random() - 0.5) * 3.4 * rage);
    y.set((Math.random() - 0.5) * 2.6 * rage);

    // Distance, not time, drives the stride.
    phase.current += (Math.abs(moved) / STRIDE) * Math.PI * 2;
    const speed = (Math.abs(moved) / step) * 1000;

    if (Math.abs(moved) > 0.12) dir.current = moved > 0 ? 1 : -1;
    facing.set(
      facing.get() + (dir.current - facing.get()) * (1 - Math.exp(-step / 90)),
    );

    // Arriving at the contact block plants him and triggers the draw, once.
    if (progress < 0.9) {
      finaleDone.current = false;
      finaleAt.current = null;
    } else if (
      progress > 0.985 &&
      speed < 12 &&
      !finaleDone.current &&
      finaleAt.current === null
    ) {
      finaleAt.current = t;
    }

    // --- The bug -------------------------------------------------------
    // He only ever notices one once he has come to a stop.
    const b = bug.current;
    if (rage > 0 && b.live) {
      // Bigger problems. Let it go.
      b.live = false;
      slashAt.current = null;
      b.next = t + 6500;
    }
    if (b.live && (speed > 30 || finaleAt.current !== null)) {
      // He set off again. Drop it rather than slash at nothing.
      b.live = false;
      slashAt.current = null;
      b.next = t + 7000;
    } else if (
      !b.live &&
      speed < 10 &&
      finaleAt.current === null &&
      powerAt.current === null &&
      t > b.next
    ) {
      b.live = true;
      b.x = 170;
      b.y = BUG_Y - 14;
      b.phase = 0;
      b.cutAt = -1;
      if (quipRef.current) {
        quipRef.current.textContent =
          QUIPS[Math.floor(Math.random() * QUIPS.length)];
      }
    }

    if (b.live) {
      b.phase += step / 52;
      if (b.cutAt < 0 && slashAt.current === null) {
        // Drifting in, bobbing the way a fly does.
        b.x += (BUG_X - b.x) * (1 - Math.exp(-step / 420));
        b.y =
          BUG_Y + Math.sin(b.phase * 0.85) * 7 + Math.sin(b.phase * 2.4) * 2.5;
        if (b.x < 112) slashAt.current = t;
      } else if (b.cutAt < 0) {
        // Frozen on the blade's path while he winds up.
        const lock = 1 - Math.exp(-step / 110);
        b.x += (BUG_X - b.x) * lock;
        b.y += (BUG_Y - b.y) * lock;
      }

      const dead = b.cutAt > 0 ? (t - b.cutAt) / 1000 : 0;
      const paths = buildBug(
        b.x,
        b.y,
        Math.sin(b.phase * 3.1) * 18,
        clamp(dead / 0.75, 0, 1),
      );
      bugTopFill.set(paths.topFill);
      bugTopLine.set(paths.topLine);
      bugBotFill.set(paths.botFill);
      bugBotLine.set(paths.botLine);
      bugFade.set(b.cutAt > 0 ? clamp(1 - dead / 0.7, 0, 1) : 1);
      if (dead > 0.85) {
        b.live = false;
        b.next = t + 11000 + Math.random() * 9000;
      }
    } else {
      bugFade.set(0);
    }

    const age = quipAt.current < 0 ? 99 : (t - quipAt.current) / 1000;
    quipFade.set(clamp(Math.min(age / 0.14, (1.7 - age) / 0.45), 0, 1));
    // Lifted clear of the hair while he is ascending, otherwise parked on
    // whichever side the bug was, far enough out to clear the figure.
    const side = facing.get() >= 0 ? 1 : -1;
    quipY.set(-82 * rage);
    quipX.set(
      rage > 0
        ? travel.current + FIG_W / 2
        : travel.current +
            (side > 0 ? BUG_X * SCALE : FIG_W - BUG_X * SCALE) +
            side * 34,
    );

    let target: number[];
    let unwrapped = false;
    if (finaleAt.current !== null) {
      const elapsed = (t - finaleAt.current) / 1000;
      if (elapsed >= FINALE_END) {
        finaleAt.current = null;
        finaleDone.current = true;
        target = idlePose(t);
      } else {
        target = keyframePose(FINALE, FINALE_TIMES, elapsed);
        unwrapped = true;
      }
    } else if (powerAt.current !== null) {
      target = keyframePose(POWER, POWER_TIMES, (t - powerAt.current) / 1000);
    } else if (slashAt.current !== null) {
      const elapsed = (t - slashAt.current) / 1000;
      if (b.live && b.cutAt < 0 && elapsed >= SLASH_CONTACT) {
        b.cutAt = t;
        quipAt.current = t;
      }
      if (elapsed >= SLASH_END) {
        slashAt.current = null;
        target = idlePose(t);
      } else {
        target = keyframePose(SLASH, SLASH_TIMES, elapsed);
      }
    } else {
      const blend = clamp(speed / 55, 0, 1);
      gait.current += (blend - gait.current) * (1 - Math.exp(-step / 110));
      const still = idlePose(t);
      const going = runPose(phase.current);
      target = still.map((v, k) => v + (going[k] - v) * gait.current);
    }

    const p = pose.current;
    if (!unwrapped) {
      // Take the short way round, or unwinding out of the kata rewinds the
      // whole sword sweep backwards.
      for (let k = 0; k < ANGLES; k += 1) {
        p[k] -= Math.round((p[k] - target[k]) / 360) * 360;
      }
    }
    const settle = 1 - Math.exp(-step / 34);
    for (let k = 0; k < COLUMNS; k += 1) p[k] += (target[k] - p[k]) * settle;

    const figure = buildFigure(p);
    core.set(figure.core);
    far.set(figure.far);
    hat.set(figure.hat);
    blade.set(figure.blade);
    hilt.set(figure.hilt);
    guard.set(figure.guard);
    headX.set(figure.headX);
    headY.set(figure.headY);
    shadowX.set(figure.hipX);
    shadowScale.set(1 - gait.current * 0.25);

    auraFade.set(rage);
    if (rage > 0) {
      auraOuter.set(buildAura(t, rage, 1, 1, 0));
      auraInner.set(buildAura(t, rage, 0.55, 1.15, 3.7));
      hair.set(buildHair(figure.headX, figure.headY, figure.lift, t, rage));
    }
    // The jingasa is not built for this. It leaves, and comes back sheepishly.
    hatX.set(-34 * rage);
    hatY.set(-54 * rage);
    hatSpin.set(-200 * rage);
    hatFade.set(1 - rage);
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 hidden h-[120px] min-[820px]:block"
    >
      {/*
       * Nothing here branches on `reduced` — every motion value starts at its
       * rest pose and the frame loop bails out early, so the reduced render is
       * the same tree holding still. Branching the markup instead would hand
       * the server one shape and the client another, and hydration would fail.
       */}
      <motion.div
        className="absolute bottom-0 left-0 will-change-transform"
        style={{ x, y }}
      >
        <motion.div style={{ scaleX: facing }}>
          <svg
            ref={figureRef}
            width={FIG_W}
            height={FIG_H}
            viewBox="0 0 96 120"
            fill="none"
            className="overflow-visible text-text/70"
          >
            <motion.ellipse
              cx={shadowX}
              cy={GROUND + 2}
              rx={17}
              ry={2.2}
              fill="var(--color-accent)"
              opacity={0.12}
              style={{ scaleX: shadowScale }}
            />
            <motion.g
              style={{
                opacity: auraFade,
                filter: `drop-shadow(0 0 9px ${AURA})`,
              }}
            >
              <motion.path d={auraOuter} fill={AURA} fillOpacity={0.34} />
              <motion.path d={auraInner} fill={AURA_CORE} fillOpacity={0.6} />
            </motion.g>
            <g strokeLinecap="round" strokeLinejoin="round">
              <motion.g
                style={{ opacity: bugFade }}
                fill="var(--color-accent)"
                fillOpacity={0.3}
                stroke="var(--color-accent)"
              >
                <motion.path d={bugBotFill} strokeWidth="1.4" />
                <motion.path d={bugBotLine} fill="none" strokeWidth="1.2" />
                <motion.path d={bugTopFill} strokeWidth="1.4" />
                <motion.path d={bugTopLine} fill="none" strokeWidth="1.2" />
              </motion.g>
              <motion.path
                d={far}
                stroke="currentColor"
                strokeWidth="2.4"
                opacity="0.45"
              />
              <motion.path d={core} stroke="currentColor" strokeWidth="2.6" />
              <motion.circle
                cx={headX}
                cy={headY}
                r={HEAD_R}
                stroke="currentColor"
                strokeWidth="2.4"
              />
              <motion.path
                d={hair}
                fill={AURA}
                stroke={AURA_CORE}
                strokeWidth="1.2"
                style={{
                  opacity: auraFade,
                  filter: `drop-shadow(0 0 5px ${AURA})`,
                }}
              />
              <motion.g
                style={{
                  x: hatX,
                  y: hatY,
                  rotate: hatSpin,
                  opacity: hatFade,
                }}
              >
                <motion.path
                  d={hat}
                  fill="var(--color-accent)"
                  fillOpacity={0.2}
                  stroke="var(--color-accent)"
                  strokeWidth="2.2"
                  style={{
                    filter:
                      "drop-shadow(0 0 3px var(--color-accent)) drop-shadow(0 0 8px var(--color-accent))",
                  }}
                />
              </motion.g>
              <motion.path d={hilt} stroke="currentColor" strokeWidth="2.4" />
              <motion.path
                d={guard}
                stroke="var(--color-accent)"
                strokeWidth="2"
              />
              <motion.path
                d={blade}
                stroke="var(--color-accent)"
                strokeWidth="2.4"
              />
            </g>
          </svg>
        </motion.div>
      </motion.div>

      {/*
       * Lives outside the mirrored wrapper, or the text would render backwards
       * whenever he is facing left. Content is set imperatively on each kill so
       * a new quip never costs a re-render.
       */}
      <motion.span
        ref={quipRef}
        className="absolute bottom-[92px] left-0 -translate-x-1/2 font-mono text-[10px] tracking-[0.14em] whitespace-nowrap text-accent"
        style={{ x: quipX, y: quipY, opacity: quipFade }}
      />
    </div>
  );
}
