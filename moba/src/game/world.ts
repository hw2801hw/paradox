export const W = 5000;
export const H = 5000;
export const TILT = 0.8;

export interface Pt {
  x: number;
  y: number;
}
export const P = (x: number, y: number): Pt => ({ x, y });
export const refl = (p: Pt): Pt => ({ x: W - p.x, y: H - p.y });

export class Lane {
  pts: Pt[];
  cum: number[] = [0];
  len = 0;
  constructor(pts: Pt[]) {
    this.pts = pts;
    for (let i = 1; i < pts.length; i++) {
      this.len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      this.cum.push(this.len);
    }
  }
  at(d: number): Pt {
    d = Math.max(0, Math.min(this.len, d));
    for (let i = 1; i < this.pts.length; i++) {
      if (d <= this.cum[i]) {
        const k = (d - this.cum[i - 1]) / (this.cum[i] - this.cum[i - 1] || 1);
        const a = this.pts[i - 1];
        const b = this.pts[i];
        return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
      }
    }
    return this.pts[this.pts.length - 1];
  }
  nearest(x: number, y: number): { d: number; dist: number } {
    let best = 1e9;
    let bd = 0;
    for (let i = 1; i < this.pts.length; i++) {
      const a = this.pts[i - 1];
      const b = this.pts[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const l2 = dx * dx + dy * dy || 1;
      let k = ((x - a.x) * dx + (y - a.y) * dy) / l2;
      k = Math.max(0, Math.min(1, k));
      const px = a.x + dx * k;
      const py = a.y + dy * k;
      const dist = Math.hypot(x - px, y - py);
      if (dist < best) {
        best = dist;
        bd = this.cum[i - 1] + Math.sqrt(l2) * k;
      }
    }
    return { d: bd, dist: best };
  }
}

export const BASE_BLUE = P(400, 4600);
export const BASE_RED = P(4600, 400);
const B = P(560, 4440);
const R = refl(B);

const topBlue: Pt[] = [B, P(440, 3700), P(420, 2500), P(430, 1300), P(540, 760), P(760, 540), P(1300, 430), P(2500, 420), P(3700, 440), R];
const botBlue: Pt[] = topBlue.map(refl).reverse();
const midBlue: Pt[] = [B, P(1100, 3880), P(1760, 3350), P(2500, 2500), P(3250, 1650), P(3900, 1140), R];

export const LANE_PTS: Pt[][] = [topBlue, midBlue, botBlue];
const lanesBlue = LANE_PTS.map((p) => new Lane(p));
const lanesRed = LANE_PTS.map((p) => new Lane([...p].reverse()));
export const lanePath = (team: 0 | 1, i: number) => (team === 0 ? lanesBlue[i] : lanesRed[i]);

export const RIVER: Pt[] = [P(-300, -300), P(800, 650), P(1650, 1800), P(2500, 2500), P(3350, 3250), P(4200, 4350), P(5300, 5300)];

export function distToPoly(pts: Pt[], x: number, y: number): number {
  let best = 1e9;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l2 = dx * dx + dy * dy || 1;
    const k = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2));
    const d = Math.hypot(x - (a.x + dx * k), y - (a.y + dy * k));
    if (d < best) best = d;
  }
  return best;
}
export const distToLanes = (x: number, y: number) => Math.min(...LANE_PTS.map((p) => distToPoly(p, x, y)));

export function smoothPath(pts: Pt[]): Path2D {
  const p = new Path2D();
  p.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2;
    const my = (pts[i].y + pts[i + 1].y) / 2;
    p.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
  }
  const l = pts[pts.length - 1];
  p.lineTo(l.x, l.y);
  return p;
}

// ---- jungle camps ----
export type MonsterKind = "wolf" | "golem" | "spirit";
export interface Camp {
  x: number;
  y: number;
  kind: MonsterKind;
  team: 0 | 1;
}
const westBlue: Pt[] = [P(1150, 3050), P(1250, 2300), P(900, 1700)];
const swap = (p: Pt): Pt => P(p.y, p.x);
const rcl = (p: Pt): Pt => P(W - p.y, H - p.x);
const kinds: MonsterKind[] = ["wolf", "golem", "spirit"];
export const CAMPS: Camp[] = [
  ...westBlue.map((p, i) => ({ ...p, kind: kinds[i], team: 0 as const })),
  ...westBlue.map(rcl).map((p, i) => ({ ...p, kind: kinds[(i + 1) % 3], team: 0 as const })),
  ...westBlue.map(swap).map((p, i) => ({ ...p, kind: kinds[i], team: 1 as const })),
  ...westBlue.map(refl).map((p, i) => ({ ...p, kind: kinds[(i + 1) % 3], team: 1 as const })),
];

// ---- props ----
export type PropKind = "tree" | "rock" | "bush" | "tuft" | "flower";
export interface Prop {
  kind: PropKind;
  x: number;
  y: number;
  v: number;
  s: number;
  r: number; // collision radius
  hide: number; // bush hide radius
}
export const props: Prop[] = [];
export const obstacles: Prop[] = [];
export const bushes: Prop[] = [];

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const rand = rng(20240607);

function free(x: number, y: number, laneClear: number, base = 700, camp = 260): boolean {
  if (Math.hypot(x - BASE_BLUE.x, y - BASE_BLUE.y) < base) return false;
  if (Math.hypot(x - BASE_RED.x, y - BASE_RED.y) < base) return false;
  if (distToLanes(x, y) < laneClear) return false;
  for (const c of CAMPS) if (Math.hypot(x - c.x, y - c.y) < camp) return false;
  return true;
}

function build() {
  const r = rng(77);
  const add = (p: Prop) => {
    props.push(p);
    if (p.r > 0) obstacles.push(p);
    if (p.kind === "bush") bushes.push(p);
  };
  const clearOf = (x: number, y: number, rad: number) => {
    for (const o of props) {
      if (o.kind === "tuft" || o.kind === "flower") continue;
      if (Math.hypot(o.x - x, o.y - y) < rad + Math.max(o.r, o.hide * 0.8, 40)) return false;
    }
    return true;
  };
  // border forest
  for (let t = 0; t < W; t += 105) {
    const j = () => (r() - 0.5) * 50;
    for (const [x, y] of [
      [t + j(), 70 + j()],
      [t + j(), H - 70 + j()],
      [70 + j(), t + j()],
      [W - 70 + j(), t + j()],
    ]) {
      if (Math.hypot(x - BASE_BLUE.x, y - BASE_BLUE.y) < 320 && false) continue;
      add({ kind: "tree", x, y, v: Math.floor(r() * 4), s: 1.25 + r() * 0.35, r: 34, hide: 0 });
    }
  }
  let n = 0;
  let guard = 0;
  while (n < 150 && guard++ < 6000) {
    const x = 200 + r() * (W - 400);
    const y = 200 + r() * (H - 400);
    if (!free(x, y, 175) || !clearOf(x, y, 60)) continue;
    if (distToPoly(RIVER, x, y) < 230) continue;
    add({ kind: "tree", x, y, v: Math.floor(r() * 4), s: 0.9 + r() * 0.4, r: 28, hide: 0 });
    n++;
  }
  n = 0;
  guard = 0;
  while (n < 46 && guard++ < 6000) {
    const x = 250 + r() * (W - 500);
    const y = 250 + r() * (H - 500);
    const s = 0.8 + r() * 0.6;
    if (!free(x, y, 200 + s * 40) || !clearOf(x, y, 80 * s)) continue;
    if (distToPoly(RIVER, x, y) < 250) continue;
    add({ kind: "rock", x, y, v: Math.floor(r() * 3), s, r: 62 * s, hide: 0 });
    n++;
  }
  n = 0;
  guard = 0;
  while (n < 40 && guard++ < 6000) {
    const x = 250 + r() * (W - 500);
    const y = 250 + r() * (H - 500);
    const s = 0.85 + r() * 0.45;
    if (!free(x, y, 170, 800, 200) || !clearOf(x, y, 100 * s)) continue;
    add({ kind: "bush", x, y, v: Math.floor(r() * 3), s, r: 0, hide: 105 * s });
    n++;
  }
  n = 0;
  guard = 0;
  while (n < 700 && guard++ < 12000) {
    const x = 120 + r() * (W - 240);
    const y = 120 + r() * (H - 240);
    if (Math.hypot(x - BASE_BLUE.x, y - BASE_BLUE.y) < 430 || Math.hypot(x - BASE_RED.x, y - BASE_RED.y) < 430) continue;
    const dl = distToLanes(x, y);
    if (dl < 118) continue;
    if (distToPoly(RIVER, x, y) < 150) continue;
    const near = dl < 190;
    if (!near && r() < 0.25) continue;
    add({ kind: r() < 0.3 ? "flower" : "tuft", x, y, v: Math.floor(r() * 3), s: 0.7 + r() * 0.7, r: 0, hide: 0 });
    n++;
  }
  props.sort((a, b) => a.y - b.y);
}
build();

export function inBush(x: number, y: number): boolean {
  for (const b of bushes) if (Math.hypot(x - b.x, y - b.y) < b.hide) return true;
  return false;
}
