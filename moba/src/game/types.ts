import type { HeroDef, Team } from "./data";

export type UKind = "hero" | "minion" | "tower" | "crystal" | "monster";

export interface DashState {
  vx: number;
  vy: number;
  t: number;
  T: number;
  dmg: number;
  rad: number;
  stun: number;
  slow: number;
  hit: number[];
  color: string;
  kind: "dash" | "leap";
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  type: "phys" | "mag";
}

export interface Unit {
  id: number;
  kind: UKind;
  team: Team | 2;
  name: string;
  x: number;
  y: number;
  z: number;
  hp: number;
  maxHp: number;
  r: number;
  alive: boolean;
  atk: number;
  ap: number;
  armor: number;
  speed: number;
  range: number;
  atkInt: number;
  atkCd: number;
  cdr: number;
  target: number;
  face: 1 | -1;
  moving: boolean;
  walk: number;
  swing: number;
  hurt: number;
  combo: number;
  stun: number;
  slow: number;
  slowF: number;
  shield: number;
  shieldT: number;
  invuln: boolean;
  // hero
  hero?: HeroDef;
  level: number;
  xp: number;
  gold: number;
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  skillLv: number[];
  cds: number[];
  skillPts: number;
  items: string[];
  respawn: number;
  flashCd: number;
  healCd: number;
  recall: number;
  streak: number;
  streakT: number;
  hitBy: Record<number, number>;
  isMe: boolean;
  lane: number;
  ai: "lane" | "retreat";
  aiT: number;
  spent: number;
  castLock: number;
  // minion
  ranged: boolean;
  wp: number;
  prog: number;
  // monster
  hx: number;
  hy: number;
  mk: string;
  big: boolean;
  aggro: number;
  campId: number;
  // structure
  inner: boolean;
  order: number;
  force: number;
  forceT: number;
  dash: DashState | null;
}

export interface Proj {
  x: number;
  y: number;
  vx: number;
  vy: number;
  team: Team | 2;
  owner: number;
  dmg: number;
  type: "phys" | "mag";
  r: number;
  life: number;
  color: string;
  kind: "arrow" | "orb" | "bolt" | "blade" | "tower";
  homing: number;
  speed: number;
  pierce: boolean;
  hit: number[];
  stun: number;
  slow: number;
  skill: boolean;
}

export interface Zone {
  x: number;
  y: number;
  r: number;
  t: number;
  delay: number;
  team: Team | 2;
  owner: number;
  dmg: number;
  type: "phys" | "mag";
  stun: number;
  slow: number;
  color: string;
}

export interface Fx {
  x: number;
  y: number;
  z: number;
  layer: "g" | "a";
  t: number;
  dur: number;
  ang: number;
  follow?: Unit;
  draw: (g: CanvasRenderingContext2D, k: number, fx: Fx) => void;
}

export interface Part {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  max: number;
  size: number;
  color: string;
  grav: number;
  add: boolean;
}

export interface FloatText {
  x: number;
  y: number;
  t: number;
  life: number;
  text: string;
  color: string;
  size: number;
  vx: number;
}
