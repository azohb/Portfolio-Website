/**
 * The bug, as vector geometry. Shared by the samurai (who cuts a small one at
 * the bottom of the page) and the bug hunt (bigger ones you shoot).
 *
 * Roughly 12 units across, so only the silhouette survives at render size —
 * shell, antennae, one wing, three legs, nothing finer. It is modelled as two
 * halves from the outset; a kill only has to push them apart.
 */

type Point = readonly [number, number];
type Poly = readonly Point[];

export type BugPaths = {
  topFill: string;
  topLine: string;
  botFill: string;
  botLine: string;
};

const n = (v: number) => Math.round(v * 100) / 100;

/** Lays a local polygon down at (cx, cy), rotated `rot` degrees clockwise. */
function place(poly: Poly, cx: number, cy: number, rot: number, close = false) {
  const r = (rot * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  let d = "";
  for (let i = 0; i < poly.length; i += 1) {
    const [px, py] = poly[i];
    d += `${i === 0 ? "M" : "L"}${n(cx + px * cos - py * sin)} ${n(cy + px * sin + py * cos)}`;
  }
  return close ? `${d}Z` : d;
}

const TOP: Poly = [
  [-5.4, 0],
  [-4.2, -3.2],
  [-1.4, -4.4],
  [1.8, -4],
  [4.6, -1.6],
  [5.8, 0],
];
const BOTTOM: Poly = [
  [-5.4, 0],
  [-4.2, 3.2],
  [-1.4, 4.4],
  [1.8, 4],
  [4.6, 1.6],
  [5.8, 0],
];
const ANTENNAE: readonly Poly[] = [
  [
    [4.4, -2],
    [8.4, -5.2],
  ],
  [
    [2.6, -3.6],
    [4.8, -7.6],
  ],
];
const LEGS: readonly Poly[] = [
  [
    [-3, 3.2],
    [-5.4, 6.8],
  ],
  [
    [0.2, 4.2],
    [0.4, 7.6],
  ],
  [
    [3.2, 3],
    [5.6, 6.2],
  ],
];
const WING: Poly = [
  [-0.8, -2.2],
  [-5.6, -6.6],
  [-8.4, -2.8],
];

/** Widest extent once the halves have fully parted, in local units. */
export const BUG_REACH = 28;

/**
 * `split` is 0 while the bug is whole and ramps to 1 once it has been hit, at
 * which point the halves part along the cut and the heavier one drops.
 * `heading` (degrees clockwise, 0 = facing +x) turns the whole insect, cut
 * included, so a roaming bug can face where it is going.
 */
export function buildBug(
  cx: number,
  cy: number,
  flutter: number,
  split: number,
  heading = 0,
): BugPaths {
  const push = split * 15;
  const r = (heading * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  const at = (dx: number, dy: number): Point => [
    cx + dx * cos - dy * sin,
    cy + dx * sin + dy * cos,
  ];

  const [tx, ty] = at(push * 0.55, -push * 1.05);
  const [bx, by] = at(-push * 0.35, push * 1.3);
  const tr = heading - split * 55;
  const br = heading + split * 70;

  return {
    topFill: place(TOP, tx, ty, tr, true),
    topLine:
      place(ANTENNAE[0], tx, ty, tr) +
      place(ANTENNAE[1], tx, ty, tr) +
      place(WING, tx, ty, tr + flutter),
    botFill: place(BOTTOM, bx, by, br, true),
    botLine:
      place(LEGS[0], bx, by, br) +
      place(LEGS[1], bx, by, br) +
      place(LEGS[2], bx, by, br),
  };
}
