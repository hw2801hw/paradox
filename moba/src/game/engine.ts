import { BLUE_IDS, BUILDS, HEROES, ITEM_MAP, ITEMS, MAX_LEVEL, RED_IDS, xpNeed } from "./data";
import type { HeroDef, Team } from "./data";
import type { FloatText, Fx, Part, Proj, Unit, Zone } from "./types";
import { BASE_BLUE, BASE_RED, CAMPS, H, W, lanePath, obstacles } from "./world";
import { beamA, crackG, discG, explosionA, pillarA, ringG, slashA, sparkA, spinA } from "./fx";
import { renderGame } from "./render";
import { sfx } from "./sfx";

export const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
let UID = 1;

function blank(kind: Unit["kind"], team: Unit["team"], x: number, y: number): Unit {
  return {
    id: UID++, kind, team, name: "", x, y, z: 0, hp: 1, maxHp: 1, r: 20, alive: true,
    atk: 0, ap: 0, armor: 0, speed: 0, range: 0, atkInt: 1, atkCd: 0, cdr: 0, target: 0,
    face: 1, moving: false, walk: 0, swing: 0, hurt: 0, combo: 0, stun: 0, slow: 0, slowF: 1, shield: 0, shieldT: 0, invuln: false,
    level: 1, xp: 0, gold: 0, kills: 0, deaths: 0, assists: 0, cs: 0, skillLv: [0, 0, 0], cds: [0, 0, 0], skillPts: 0, items: [],
    respawn: 0, flashCd: 0, healCd: 0, recall: 0, streak: 0, streakT: 0, hitBy: {}, isMe: false, lane: 0, ai: "lane", aiT: 0, spent: 0, castLock: 0,
    ranged: false, wp: 1, prog: 0, hx: x, hy: y, mk: "", big: false, aggro: 0, campId: -1,
    inner: false, order: 0, force: 0, forceT: 0, dash: null,
  };
}

export interface HeroRow {
  id: number;
  team: Team;
  heroId: string;
  name: string;
  level: number;
  k: number;
  d: number;
  a: number;
  gold: number;
  items: string[];
  isMe: boolean;
  alive: boolean;
  respawn: number;
  hp: number;
  maxHp: number;
  cs: number;
}

export interface Snap {
  phase: "ready" | "playing" | "over";
  winner: Team | null;
  overShow: boolean;
  time: number;
  kills: [number, number];
  towers: [number, number];
  teamGold: [number, number];
  me: {
    hero: HeroDef;
    hp: number; maxHp: number; shield: number; level: number; xp: number; xpNeed: number; gold: number;
    k: number; d: number; a: number; cs: number;
    skillLv: number[]; cds: number[]; cdMax: number[]; skillPts: number; canLearn: boolean[];
    items: string[]; alive: boolean; respawn: number; flashCd: number; healCd: number; recall: number;
    atk: number; ap: number; armor: number; speed: number; cdr: number; range: number; stun: number;
  };
  rows: HeroRow[];
  allies: HeroRow[];
  target: { name: string; hp: number; maxHp: number; level: number; kind: string; enemy: boolean; heroId: string; atk: number; armor: number } | null;
  feed: { id: number; text: string; team: Team }[];
  chat: { id: number; heroId: string; name: string; text: string; team: Team }[];
  banner: { id: number; text: string; sub: string; team: Team; k: number } | null;
  mode: number;
  paused: boolean;
  spec: number;
  nextItem: { id: string; cost: number } | null;
  fps: number;
  countdown: number;
}

const ROLE_LANE: Record<string, number> = { mage: 1, archer: 2, support: 2, tank: 0, warrior: 0, assassin: 1 };
const SPAWN_OFFS: [number, number][] = [[110, -90], [60, -40], [150, -140], [30, -130], [140, -30]];
const CHAT_LINES = ["收到!", "集合推進!", "注意草叢!", "我來掩護!", "守住兵線!", "小心對面!", "打得漂亮!"];

export class Game {
  units: Unit[] = [];
  byId = new Map<number, Unit>();
  projs: Proj[] = [];
  zones: Zone[] = [];
  fx: Fx[] = [];
  parts: Part[] = [];
  texts: FloatText[] = [];
  timers: { t: number; fn: () => void }[] = [];
  time = 0;
  phase: "ready" | "playing" | "over" = "ready";
  winner: Team | null = null;
  overT = 0;
  paused = false;
  me!: Unit;
  heroes: Unit[] = [];
  cam = { x: BASE_BLUE.x + 100, y: BASE_BLUE.y - 100 };
  shake = 0;
  input = { mx: 0, my: 0, kx: 0, ky: 0, attack: false };
  kills: [number, number] = [0, 0];
  feed: { id: number; text: string; team: Team; t: number }[] = [];
  chat: { id: number; heroId: string; name: string; text: string; team: Team; t: number }[] = [];
  banner: { id: number; text: string; sub: string; team: Team; t: number } | null = null;
  mode = 0;
  spec = 0;
  firstBlood = false;
  waveT = 0;
  tgtId = 0;
  tgtT = -9;
  campLeft: number[] = [];
  evId = 1;
  realT = 0;
  lastIdx = 0;

  canvas!: HTMLCanvasElement;
  ctx!: CanvasRenderingContext2D;
  vw = 1000;
  vh = 500;
  dpr = 1;
  quality = 1;
  raf = 0;
  last = 0;
  frameAcc = 0;
  frameN = 0;
  fps = 60;
  slowFrames = 0;
  running = false;

  // ---------- lifecycle ----------
  attach(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false })!;
    this.resize();
    window.addEventListener("resize", this.onResize);
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }
  detach() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.onResize);
  }
  onResize = () => this.resize();
  resize() {
    this.vw = window.innerWidth;
    this.vh = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2) * this.quality;
    this.canvas.width = Math.floor(this.vw * this.dpr);
    this.canvas.height = Math.floor(this.vh * this.dpr);
    this.canvas.style.width = this.vw + "px";
    this.canvas.style.height = this.vh + "px";
  }
  setQuality(q: number) {
    this.quality = q;
    this.resize();
  }
  loop = (ts: number) => {
    if (!this.running) return;
    const raw = Math.min(0.1, (ts - this.last) / 1000);
    this.last = ts;
    this.realT += raw;
    // adaptive resolution
    this.frameAcc += raw;
    this.frameN++;
    if (this.frameN >= 60) {
      const avg = this.frameAcc / this.frameN;
      this.fps = Math.round(1 / avg);
      if (avg > 0.026) this.slowFrames++;
      else this.slowFrames = Math.max(0, this.slowFrames - 1);
      if (this.slowFrames >= 2 && this.quality > 0.6) {
        this.quality = Math.max(0.6, this.quality - 0.15);
        this.resize();
        this.slowFrames = 0;
      }
      this.frameAcc = 0;
      this.frameN = 0;
    }
    if (!this.paused) this.step(Math.min(0.05, raw));
    renderGame(this, this.ctx, this.vw, this.vh, this.dpr, this.realT);
    this.raf = requestAnimationFrame(this.loop);
  };

  // ---------- setup ----------
  setup(heroId: string) {
    this.units = [];
    this.projs = [];
    this.zones = [];
    this.fx = [];
    this.parts = [];
    this.texts = [];
    this.timers = [];
    this.heroes = [];
    this.feed = [];
    this.chat = [];
    this.banner = null;
    this.time = 0;
    this.phase = "ready";
    this.winner = null;
    this.overT = 0;
    this.kills = [0, 0];
    this.firstBlood = false;
    this.waveT = 4;
    this.tgtId = 0;
    this.shake = 0;
    this.paused = false;
    this.input.attack = false;

    const blueIds = [heroId, ...BLUE_IDS.filter((i) => i !== heroId)];
    blueIds.forEach((id, i) => {
      const u = this.spawnHero(HEROES[id], 0, i);
      if (i === 0) {
        u.isMe = true;
        this.me = u;
      } else u.lane = ROLE_LANE[u.hero!.role];
    });
    const redLanes = [1, 0, 0, 2, 2];
    RED_IDS.forEach((id, i) => {
      const u = this.spawnHero(HEROES[id], 1, i);
      u.lane = redLanes[i];
    });
    // initial leveling
    for (const h of this.heroes) {
      h.skillPts = 1;
      if (!h.isMe) this.autoLearn(h);
    }
    // structures
    for (const team of [0, 1] as Team[]) {
      for (let lane = 0; lane < 3; lane++) {
        const lp = lanePath(team, lane);
        [0.37, 0.2].forEach((f, idx) => {
          const p = lp.at(lp.len * f);
          const t = blank("tower", team, p.x, p.y);
          t.name = idx === 0 ? "外塔" : "內塔";
          t.inner = idx === 1;
          t.lane = lane;
          t.order = idx;
          t.maxHp = t.hp = idx === 0 ? 6500 : 7500;
          t.atk = 175;
          t.range = 540;
          t.atkInt = 1.1;
          t.armor = 90;
          t.r = 62;
          this.units.push(t);
        });
      }
      const base = team === 0 ? BASE_BLUE : BASE_RED;
      const c = blank("crystal", team, base.x, base.y);
      c.name = "水晶";
      c.maxHp = c.hp = 11000;
      c.armor = 100;
      c.r = 80;
      this.units.push(c);
    }
    // jungle
    this.campLeft = CAMPS.map(() => 0);
    CAMPS.forEach((_, i) => this.spawnCamp(i));
    this.reindex();
    this.cam.x = this.me.x;
    this.cam.y = this.me.y;
    this.spec = 0;
  }

  start() {
    sfx.unlock();
    if (this.phase === "ready") {
      this.phase = "playing";
      this.banner = { id: this.evId++, text: "戰鬥開始", sub: "摧毀敵方水晶!", team: 0, t: this.time };
    }
  }

  reindex() {
    this.byId.clear();
    for (const u of this.units) this.byId.set(u.id, u);
  }

  spawnHero(def: HeroDef, team: Team, slot: number): Unit {
    const base = team === 0 ? BASE_BLUE : BASE_RED;
    const [ox, oy] = SPAWN_OFFS[slot];
    const sgn = team === 0 ? 1 : -1;
    const u = blank("hero", team, base.x + ox * sgn, base.y + oy * sgn);
    u.hero = def;
    u.name = def.name;
    u.r = 26;
    u.gold = 600;
    u.lane = 1;
    u.face = team === 0 ? 1 : -1;
    this.recalc(u, true);
    this.units.push(u);
    this.heroes.push(u);
    return u;
  }

  spawnCamp(i: number) {
    const c = CAMPS[i];
    const defs = [
      { big: true, dx: 0, dy: 0 },
      { big: false, dx: -70, dy: 50 },
      { big: false, dx: 70, dy: 50 },
    ];
    for (const d of defs) {
      const m = blank("monster", 2, c.x + d.dx, c.y + d.dy);
      m.mk = c.kind;
      m.big = d.big;
      m.name = c.kind === "wolf" ? "荒原狼" : c.kind === "golem" ? "岩石巨像" : "靈泉水妖";
      m.maxHp = m.hp = d.big ? 3400 : 1700;
      m.atk = d.big ? 95 : 60;
      m.armor = 60;
      m.speed = 250;
      m.range = 120;
      m.atkInt = 1.1;
      m.r = d.big ? 38 : 26;
      m.campId = i;
      this.campLeft[i]++;
      this.units.push(m);
    }
    this.reindex();
  }

  spawnMinion(team: Team, lane: number, idx: number, ranged: boolean) {
    const lp = lanePath(team, lane);
    const s = 1 + this.time / 1300;
    const p = lp.pts[0];
    const m = blank("minion", team, p.x + (Math.random() - 0.5) * 50, p.y + (Math.random() - 0.5) * 50);
    m.lane = lane;
    m.ranged = ranged;
    m.name = "小兵";
    m.maxHp = m.hp = (ranged ? 430 : 680) * s;
    m.atk = (ranged ? 62 : 42) * s;
    m.armor = 20;
    m.speed = 240;
    m.range = ranged ? 380 : 105;
    m.atkInt = ranged ? 1.25 : 1;
    m.r = 18;
    m.face = team === 0 ? 1 : -1;
    m.wp = 1;
    m.aiT = idx * 0.05;
    this.units.push(m);
    this.byId.set(m.id, m);
  }

  // ---------- stats ----------
  recalc(u: Unit, full = false) {
    const d = u.hero!;
    const L = u.level - 1;
    let atk = d.atk + d.atkG * L;
    let ap = d.ap + d.apG * L;
    let hp = d.hp + d.hpG * L;
    let armor = d.armor + d.armorG * L;
    let speed = d.speed;
    let cdr = 0;
    for (const id of u.items) {
      const it = ITEM_MAP[id];
      atk += it.atk ?? 0;
      ap += it.ap ?? 0;
      hp += it.hp ?? 0;
      armor += it.armor ?? 0;
      speed += it.speed ?? 0;
      cdr += it.cdr ?? 0;
    }
    const mul = u.isMe ? 1 : u.team === 1 ? 0.86 : 1.06;
    atk *= mul;
    ap *= mul;
    hp *= mul;
    const ratio = full ? 1 : u.hp / u.maxHp;
    u.atk = atk;
    u.ap = ap;
    u.maxHp = hp;
    u.hp = u.alive ? Math.max(1, hp * ratio) : 0;
    u.armor = armor;
    u.speed = speed;
    u.cdr = Math.min(0.4, cdr);
    u.range = d.range;
    u.atkInt = d.atkInt;
  }

  skillMax(i: number) {
    return i === 2 ? 3 : 4;
  }
  canLearn(u: Unit, i: number) {
    if (u.skillPts <= 0) return false;
    const lv = u.skillLv[i];
    if (lv >= this.skillMax(i)) return false;
    if (i === 2 && u.level < [4, 8, 12][lv]) return false;
    return true;
  }
  learn(u: Unit, i: number): boolean {
    if (!this.canLearn(u, i)) return false;
    u.skillLv[i]++;
    u.skillPts--;
    if (u.isMe) {
      sfx.play("ui", this.realT);
      pillarA(this.fx, u.x, u.y, u.hero!.col.glow, 140, 22, 0.6);
    }
    return true;
  }
  autoLearn(u: Unit): boolean {
    if (this.canLearn(u, 2)) return this.learn(u, 2);
    const order = [0, 1].sort((a, b) => u.skillLv[a] - u.skillLv[b]);
    for (const i of order) if (this.canLearn(u, i)) return this.learn(u, i);
    return false;
  }

  addXp(u: Unit, amt: number) {
    if (u.level >= MAX_LEVEL) return;
    u.xp += amt;
    while (u.level < MAX_LEVEL && u.xp >= xpNeed(u.level)) {
      u.xp -= xpNeed(u.level);
      u.level++;
      u.skillPts++;
      this.recalc(u);
      u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.15);
      pillarA(this.fx, u.x, u.y, "#ffe08a", 300, 38, 1.0);
      ringG(this.fx, u.x, u.y, 30, 150, "#ffe08a", 0.7, 6);
      this.floatText(u, `升級 Lv.${u.level}`, "#ffe08a", 22);
      if (u.isMe) sfx.play("level", this.realT);
      if (!u.isMe) while (u.skillPts > 0 && this.autoLearn(u)) { /* learn all */ }
    }
  }

  // ---------- shop ----------
  buy(u: Unit, id: string): boolean {
    const it = ITEM_MAP[id];
    if (!it || u.items.length >= 6 || u.items.includes(id) || u.gold < it.cost) return false;
    u.gold -= it.cost;
    u.spent += it.cost;
    u.items.push(id);
    this.recalc(u);
    if (u.isMe) sfx.play("ui", this.realT);
    return true;
  }
  sell(u: Unit, id: string) {
    const i = u.items.indexOf(id);
    if (i < 0) return;
    u.items.splice(i, 1);
    u.gold += Math.floor(ITEM_MAP[id].cost * 0.7);
    this.recalc(u);
  }
  nextItem(u: Unit): { id: string; cost: number } | null {
    const build = BUILDS[u.hero!.role];
    for (const id of build) if (!u.items.includes(id)) return { id, cost: ITEM_MAP[id].cost };
    return null;
  }
  quickBuy(): boolean {
    const n = this.nextItem(this.me);
    return !!n && this.buy(this.me, n.id);
  }
  autoBuy(u: Unit) {
    for (const id of BUILDS[u.hero!.role]) {
      if (u.items.includes(id)) continue;
      if (u.items.length >= 6) return;
      if (this.buy(u, id)) continue;
      return;
    }
  }

  // ---------- fx helpers ----------
  burst(x: number, y: number, z: number, n: number, color: string, speed: number, life: number, size: number, add = true, grav = 300) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.3 + Math.random() * 0.7);
      this.parts.push({
        x, y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, vz: 60 + Math.random() * speed * 0.8,
        life: life * (0.5 + Math.random() * 0.5), max: life, size: size * (0.6 + Math.random() * 0.8), color, grav, add,
      });
    }
  }
  floatText(u: { x: number; y: number }, text: string, color: string, size = 18) {
    this.texts.push({ x: u.x + (Math.random() - 0.5) * 24, y: u.y, t: 0, life: 1.0, text, color, size, vx: (Math.random() - 0.5) * 30 });
  }
  say(u: Unit, text: string) {
    this.chat.push({ id: this.evId++, heroId: u.hero!.id, name: u.name, text, team: u.team as Team, t: this.time });
    if (this.chat.length > 6) this.chat.shift();
  }
  later(t: number, fn: () => void) {
    this.timers.push({ t: this.time + t, fn });
  }

  // ---------- combat ----------
  hostile(team: Unit["team"], e: Unit) {
    return e.alive && !e.invuln && e.team !== team;
  }
  effSpeed(u: Unit) {
    return u.speed * (u.slow > 0 ? u.slowF : 1);
  }
  applyCC(u: Unit, stun: number, slow: number) {
    if (u.kind === "tower" || u.kind === "crystal") return;
    if (stun > 0) {
      u.stun = Math.max(u.stun, stun);
      u.recall = 0;
      u.dash = null;
      u.z = 0;
    }
    if (slow > 0) {
      u.slow = Math.max(u.slow, 1.8);
      u.slowF = Math.min(u.slowF, 1 - slow);
    }
  }

  healUnit(u: Unit, amt: number) {
    if (!u.alive) return;
    const a = Math.min(u.maxHp - u.hp, amt);
    if (a <= 0) return;
    u.hp += a;
    this.texts.push({ x: u.x, y: u.y, t: 0, life: 0.9, text: `+${Math.round(a)}`, color: "#7dff9a", size: 17, vx: 0 });
  }

  dealDamage(src: Unit | null, dst: Unit, raw: number, type: "phys" | "mag" | "true" = "phys", skill = false): number {
    if (!dst.alive || dst.invuln) return 0;
    let d = type === "true" ? raw : (raw * 100) / (100 + Math.max(0, dst.armor));
    if (dst.kind === "minion" && src && src.kind === "tower") d *= 1.0;
    if (dst.shield > 0) {
      const a = Math.min(dst.shield, d);
      dst.shield -= a;
      d -= a;
    }
    dst.hp -= d;
    dst.hurt = 0.14;
    dst.recall = 0;
    if (src) {
      if (src.kind === "hero") dst.hitBy[src.id] = this.time;
      if (dst.kind === "monster") dst.target = src.id;
      if (src.isMe && dst.kind !== "minion") {
        this.tgtId = dst.id;
        this.tgtT = this.time;
      }
      if (src.kind === "hero" && dst.kind === "hero") {
        for (const t of this.units) {
          if (t.kind === "tower" && t.alive && t.team === dst.team && dist(t, src) < t.range + 20) {
            t.force = src.id;
            t.forceT = this.time + 2.5;
          }
        }
      }
    }
    const mine = src?.isMe || dst.isMe;
    if (mine || skill || d > 260) {
      const col = dst.isMe ? "#ff6a5a" : skill ? "#ffd04a" : "#ffffff";
      this.texts.push({
        x: dst.x + (Math.random() - 0.5) * 30, y: dst.y - (dst.kind === "tower" ? 140 : 40), t: 0, life: 0.9, text: String(Math.round(d)),
        color: col, size: skill ? 24 : 18, vx: (Math.random() - 0.5) * 40,
      });
    }
    if (src?.isMe) sfx.play("hit", this.realT);
    if (dst.hp <= 0) this.kill(src, dst);
    return d;
  }

  kill(src: Unit | null, dst: Unit) {
    dst.hp = 0;
    dst.alive = false;
    dst.dash = null;
    const killerTeam = src ? src.team : dst.team === 0 ? 1 : 0;
    if (dst.kind === "minion") {
      this.burst(dst.x, dst.y, 20, 8, dst.team === 0 ? "#7ab8ff" : "#ff8a8a", 160, 0.6, 5, true, 200);
      if (src && src.kind === "hero") {
        src.gold += dst.ranged ? 20 : 26;
        src.cs++;
        this.floatText(dst, `+${dst.ranged ? 20 : 26}`, "#ffd76a", 15);
      }
      const xp = dst.ranged ? 32 : 46;
      const near = this.heroes.filter((h) => h.alive && h.team === killerTeam && dist(h, dst) < 1000);
      for (const h of near) this.addXp(h, xp / near.length + 6);
    } else if (dst.kind === "monster") {
      this.burst(dst.x, dst.y, 20, 12, "#ffe08a", 200, 0.7, 6, true, 300);
      if (src && src.kind === "hero") {
        const g = dst.big ? 120 : 60;
        src.gold += g;
        this.floatText(dst, `+${g}`, "#ffd76a", 16);
        this.addXp(src, dst.big ? 130 : 70);
      }
      const c = dst.campId;
      this.campLeft[c]--;
      if (this.campLeft[c] <= 0) this.later(55, () => this.spawnCamp(c));
    } else if (dst.kind === "tower") {
      sfx.play("tower", this.realT);
      explosionA(this.fx, dst.x, dst.y, 260, dst.team === 0 ? "#6ac8ff" : "#ff6a5a");
      ringG(this.fx, dst.x, dst.y, 40, 380, dst.team === 0 ? "#6ac8ff" : "#ff6a5a", 0.9, 12);
      crackG(this.fx, dst.x, dst.y, 160, 5);
      this.burst(dst.x, dst.y, 60, 40, "#c8c0a0", 420, 1.4, 9, false, 700);
      this.burst(dst.x, dst.y, 80, 30, "#ffb860", 360, 1.0, 7, true, 400);
      this.shake = Math.max(this.shake, dist(this.cam, dst) < 900 ? 14 : 4);
      const who = dst.team === 0 ? "我方" : "敵方";
      this.pushFeed(`${who}${dst.inner ? "內塔" : "外塔"}被摧毀`, killerTeam as Team);
      this.banner = { id: this.evId++, text: dst.team === 1 ? "摧毀敵方防禦塔" : "我方防禦塔被摧毀", sub: "", team: killerTeam as Team, t: this.time };
      for (const h of this.heroes) if (h.team === killerTeam) h.gold += 180;
    } else if (dst.kind === "crystal") {
      this.phase = "over";
      this.winner = killerTeam as Team;
      this.overT = 0;
      sfx.play(killerTeam === 0 ? "win" : "lose", this.realT);
      explosionA(this.fx, dst.x, dst.y, 420, dst.team === 0 ? "#6ac8ff" : "#ff6a5a");
      ringG(this.fx, dst.x, dst.y, 60, 700, dst.team === 0 ? "#6ac8ff" : "#ff6a5a", 1.6, 16);
      this.burst(dst.x, dst.y, 100, 80, "#fff2c0", 600, 1.8, 10, true, 300);
      this.shake = 24;
    } else if (dst.kind === "hero") {
      dst.deaths++;
      dst.respawn = 4 + dst.level * 1.6 + this.time / 120;
      dst.recall = 0;
      dst.stun = 0;
      dst.streak = 0;
      this.burst(dst.x, dst.y, 30, 22, dst.hero!.col.glow, 260, 0.9, 6, true, 300);
      ringG(this.fx, dst.x, dst.y, 20, 160, dst.hero!.col.glow, 0.6, 7);
      sfx.play("kill", this.realT);
      if (dst.isMe) this.spec = 0;
      // credits
      const killer = src && src.kind === "hero" ? src : null;
      if (killer) {
        killer.kills++;
        killer.gold += 240 + dst.level * 18;
        this.kills[killer.team as Team]++;
        this.addXp(killer, 80 + dst.level * 28);
        killer.streak = this.time < killer.streakT ? killer.streak + 1 : 1;
        killer.streakT = this.time + 12;
      } else if (src) {
        this.kills[killerTeam as Team]++;
      }
      for (const h of this.heroes) {
        if (h === killer || h.team === dst.team) continue;
        if (h.alive && this.time - (dst.hitBy[h.id] ?? -99) < 8) {
          h.assists++;
          h.gold += 90;
          this.addXp(h, 60);
        }
      }
      const kn = killer ? killer.name : src ? (src.kind === "tower" ? "防禦塔" : "小兵") : "戰場";
      this.pushFeed(`${kn} 擊殺了 ${dst.name}`, killerTeam as Team);
      if (killer) {
        let text = "擊殺";
        let sub = `${killer.name} 擊殺了 ${dst.name}`;
        if (!this.firstBlood) {
          this.firstBlood = true;
          text = "第一滴血";
        } else if (killer.streak >= 2) {
          text = ["", "", "雙殺", "三殺", "四殺", "五殺"][Math.min(5, killer.streak)];
        } else if (dst.level > killer.level + 1) text = "越級擊殺";
        this.banner = { id: this.evId++, text, sub, team: killer.team as Team, t: this.time };
        if (!killer.isMe && killer.team === 0 && Math.random() < 0.6) this.say(killer, "打得漂亮!");
      }
      if (dst.team === 0 && !dst.isMe && Math.random() < 0.7) this.say(dst, "我的狀態不好!");
      if (dst.isMe) this.say(dst, "存活(" + dst.level + "級)");
    }
    this.reindexSoon = true;
  }
  reindexSoon = false;

  pushFeed(text: string, team: Team) {
    this.feed.push({ id: this.evId++, text, team, t: this.time });
    if (this.feed.length > 5) this.feed.shift();
  }

  basicAttack(u: Unit, t: Unit) {
    u.atkCd = u.atkInt;
    u.swing = 0.32;
    u.face = t.x >= u.x ? 1 : -1;
    u.recall = 0;
    const ranged = u.range > 260;
    const hero = u.kind === "hero" ? u.hero! : null;
    const magic = hero ? hero.role === "mage" || hero.role === "support" : false;
    let dmg = magic ? u.atk * 0.6 + u.ap * 0.6 : u.atk;
    if (u.kind === "tower") {
      u.combo = u.target === t.id ? Math.min(4, u.combo + 1) : 0;
      u.target = t.id;
      dmg = u.atk * (1 + 0.22 * u.combo);
    }
    const col = hero ? hero.col.glow : u.team === 0 ? "#7ab8ff" : u.team === 1 ? "#ff7a7a" : "#ffd04a";
    if (ranged || u.kind === "tower") {
      const dx = t.x - u.x;
      const dy = t.y - u.y;
      const L = Math.hypot(dx, dy) || 1;
      this.projs.push({
        x: u.x + (dx / L) * 24, y: u.y + (dy / L) * 24 * 0.8, vx: 0, vy: 0, team: u.team, owner: u.id, dmg, type: magic ? "mag" : "phys",
        r: 12, life: 3, color: col, kind: u.kind === "tower" ? "tower" : hero?.weapon === "bow" ? "arrow" : "orb", homing: t.id,
        speed: u.kind === "tower" ? 1300 : 1150, pierce: false, hit: [], stun: 0, slow: 0, skill: false,
      });
      if (u.isMe) sfx.play("shoot", this.realT);
    } else {
      u.combo = (u.combo + 1) % 3;
      const big = u.combo === 0 && u.kind === "hero";
      this.later(0.12, () => {
        if (!t.alive) return;
        this.dealDamage(u, t, big ? dmg * 1.35 : dmg, "phys");
        const ang = Math.atan2(t.y - u.y, t.x - u.x);
        if (u.kind === "hero") slashA(this.fx, u.x, u.y, 0, ang, col, big ? 105 : 82, big ? 0.34 : 0.26, big ? 1.5 : 1.15);
        sparkA(this.fx, t.x, t.y, 20, col, big ? 40 : 28, 0.22);
        if (big) this.shake = Math.max(this.shake, u.isMe ? 4 : 0);
      });
    }
  }

  // ---------- skills ----------
  cast(u: Unit, i: number, ax: number, ay: number): boolean {
    if (!u.alive || u.stun > 0 || u.dash) return false;
    const s = u.hero!.skills[i];
    const lv = u.skillLv[i];
    if (lv <= 0 || u.cds[i] > 0) return false;
    const mult = 1 + 0.28 * (lv - 1);
    const power = s.dmg * mult + (s.ap ? u.ap : u.atk) * s.scale;
    const type: "phys" | "mag" = s.ap ? "mag" : "phys";
    const col = u.hero!.col.glow;
    let dx = ax - u.x;
    let dy = ay - u.y;
    let L = Math.hypot(dx, dy);
    if (L < 1) {
      dx = u.face;
      dy = 0;
      L = 1;
    }
    const ux = dx / L;
    const uy = dy / L;
    const ang = Math.atan2(uy, ux);
    u.face = ux >= 0 ? 1 : -1;
    u.recall = 0;
    u.cds[i] = s.cd * (1 - u.cdr);
    u.castLock = 0.4;
    u.swing = 0.32;
    if (u.isMe) sfx.play("skill", this.realT);

    switch (s.kind) {
      case "dash": {
        const dd = Math.max(150, Math.min(s.range, L + 20));
        const tx = clamp(u.x + ux * dd, 150, W - 150);
        const ty = clamp(u.y + uy * dd, 150, H - 150);
        u.dash = { vx: ux, vy: uy, t: 0, T: 0.22, dmg: power, rad: s.radius, stun: s.stun ?? 0, slow: s.slow ?? 0, hit: [], color: col, kind: "dash", sx: u.x, sy: u.y, tx, ty, type };
        slashA(this.fx, u.x, u.y, 0, ang, col, 120, 0.3, 1.0);
        break;
      }
      case "leap": {
        const dd = Math.min(s.range, L);
        const tx = clamp(u.x + ux * dd, 150, W - 150);
        const ty = clamp(u.y + uy * dd, 150, H - 150);
        u.dash = { vx: ux, vy: uy, t: 0, T: 0.55, dmg: power, rad: s.radius, stun: s.stun ?? 0, slow: s.slow ?? 0, hit: [], color: col, kind: "leap", sx: u.x, sy: u.y, tx, ty, type };
        this.zones.push({ x: tx, y: ty, r: s.radius, t: 0, delay: 0.55, team: -1 as unknown as Team, owner: u.id, dmg: 0, type, stun: 0, slow: 0, color: col });
        break;
      }
      case "nova": {
        const ticks = s.ticks ?? 1;
        const per = power / ticks;
        for (let k = 0; k < ticks; k++) {
          this.later(k * 0.2, () => {
            if (!u.alive) return;
            this.novaHit(u, u.x, u.y, s.radius, per, type, k === ticks - 1 ? (s.stun ?? 0) : 0, s.slow ?? 0, col, true);
          });
        }
        if (s.ticks) spinA(this.fx, u, col, ticks * 0.2 + 0.2, s.radius);
        break;
      }
      case "shot": {
        const speed = s.range > 1000 ? 1900 : 1350;
        this.projs.push({
          x: u.x + ux * 30, y: u.y + uy * 30 * 0.8, vx: ux * speed, vy: uy * speed, team: u.team, owner: u.id, dmg: power, type, r: s.radius, life: s.range / speed,
          color: col, kind: s.icon === "arrow" || s.icon === "snipe" ? "arrow" : s.icon === "bolt" ? "bolt" : "blade", homing: 0, speed, pierce: !!s.pierce,
          hit: [], stun: s.stun ?? 0, slow: s.slow ?? 0, skill: true,
        });
        break;
      }
      case "zone": {
        const dd = Math.min(s.range, L);
        const tx = u.x + ux * dd;
        const ty = u.y + uy * dd;
        this.zones.push({ x: tx, y: ty, r: s.radius, t: 0, delay: 0.6, team: u.team, owner: u.id, dmg: power, type, stun: s.stun ?? 0, slow: s.slow ?? 0, color: col });
        break;
      }
      case "buff": {
        const isHeal = !!s.heal;
        for (const h of this.heroes) {
          if (!h.alive || h.team !== u.team || dist(h, u) > s.radius) continue;
          if (isHeal) {
            this.healUnit(h, power);
            if (h === u) {
              h.shield = Math.max(h.shield, power * 0.6);
              h.shieldT = 3.5;
            }
          } else {
            h.shield = Math.max(h.shield, s.dmg * mult + u.armor * 1.2);
            h.shieldT = 4.5;
          }
          pillarA(this.fx, h.x, h.y, isHeal ? "#9bffb8" : "#ffe08a", 180, 26, 0.8);
          this.burst(h.x, h.y, 10, 8, isHeal ? "#9bffb8" : "#ffe08a", 120, 0.8, 5, true, -80);
        }
        ringG(this.fx, u.x, u.y, 20, s.radius, isHeal ? "#9bffb8" : "#ffe08a", 0.7, 8);
        discG(this.fx, u.x, u.y, s.radius, isHeal ? "#6aff9a" : "#ffd06a", 0.7, 0.4);
        break;
      }
    }
    return true;
  }

  novaHit(u: Unit, x: number, y: number, r: number, dmg: number, type: "phys" | "mag", stun: number, slow: number, col: string, fxOn: boolean) {
    for (const e of this.units) {
      if (!this.hostile(u.team, e)) continue;
      if (dist(e, { x, y }) > r + e.r) continue;
      this.dealDamage(u, e, dmg, type, true);
      this.applyCC(e, stun, slow);
      sparkA(this.fx, e.x, e.y, 24, col, 34, 0.25);
    }
    if (fxOn) {
      ringG(this.fx, x, y, r * 0.3, r, col, 0.4, 9);
      discG(this.fx, x, y, r, col, 0.35, 0.45);
      this.burst(x, y, 20, 10, col, 180, 0.5, 4, true, 200);
    }
  }

  updateDash(u: Unit, dt: number) {
    const d = u.dash!;
    d.t += dt;
    const k = Math.min(1, d.t / d.T);
    u.moving = false;
    if (d.kind === "dash") {
      const sp = Math.hypot(d.tx - d.sx, d.ty - d.sy) / d.T;
      u.x = clamp(u.x + d.vx * sp * dt, 150, W - 150);
      u.y = clamp(u.y + d.vy * sp * dt, 150, H - 150);
      u.face = d.vx >= 0 ? 1 : -1;
      for (const e of this.units) {
        if (!this.hostile(u.team, e) || d.hit.includes(e.id)) continue;
        if (dist(e, u) < e.r + d.rad) {
          d.hit.push(e.id);
          this.dealDamage(u, e, d.dmg, d.type, true);
          this.applyCC(e, d.stun, d.slow);
          sparkA(this.fx, e.x, e.y, 28, d.color, 40, 0.3);
        }
      }
      this.burst(u.x, u.y, 25, 2, d.color, 80, 0.4, 5, true, 0);
      if (Math.random() < 0.8) slashA(this.fx, u.x, u.y, 0, Math.atan2(d.vy, d.vx) + Math.PI, d.color, 50, 0.2, 0.7);
    } else {
      const e = 1 - Math.pow(1 - k, 2);
      u.x = d.sx + (d.tx - d.sx) * e;
      u.y = d.sy + (d.ty - d.sy) * e;
      u.z = Math.sin(Math.PI * k) * 150;
      u.face = d.tx >= d.sx ? 1 : -1;
      this.burst(u.x, u.y, u.z + 20, 1, d.color, 60, 0.4, 5, true, 0);
    }
    if (k >= 1) {
      if (d.kind === "leap") {
        u.z = 0;
        this.novaHit(u, u.x, u.y, d.rad, d.dmg, d.type, d.stun, d.slow, d.color, true);
        ringG(this.fx, u.x, u.y, 30, d.rad * 1.15, "#ffffff", 0.55, 7);
        crackG(this.fx, u.x, u.y, d.rad * 0.8, 2.2);
        explosionA(this.fx, u.x, u.y, d.rad * 0.7, d.color);
        this.burst(u.x, u.y, 10, 26, "#9a8a6a", 320, 0.9, 8, false, 700);
        if (u.isMe || dist(u, this.cam) < 700) this.shake = Math.max(this.shake, 12);
      }
      u.dash = null;
      this.pushOut(u);
    }
  }

  pushOut(u: Unit) {
    for (const o of obstacles) {
      const ddx = u.x - o.x;
      const ddy = u.y - o.y;
      if (Math.abs(ddx) > 220 || Math.abs(ddy) > 220) continue;
      const m = o.r + u.r * 0.6;
      const d2 = ddx * ddx + ddy * ddy;
      if (d2 < m * m) {
        const d = Math.sqrt(d2) || 1;
        u.x = o.x + (ddx / d) * m;
        u.y = o.y + (ddy / d) * m;
      }
    }
  }

  // spells
  flash() {
    const u = this.me;
    if (!u.alive || u.flashCd > 0 || u.stun > 0) return;
    let dx = this.input.mx + this.input.kx;
    let dy = this.input.my + this.input.ky;
    if (Math.hypot(dx, dy) < 0.15) {
      dx = u.face;
      dy = 0;
    }
    const L = Math.hypot(dx, dy);
    ringG(this.fx, u.x, u.y, 10, 90, "#7fe0ff", 0.4, 6);
    this.burst(u.x, u.y, 30, 16, "#7fe0ff", 200, 0.5, 5, true, 100);
    u.x = clamp(u.x + (dx / L) * 380, 150, W - 150);
    u.y = clamp(u.y + (dy / L) * 380, 150, H - 150);
    this.pushOut(u);
    u.flashCd = 100;
    u.recall = 0;
    ringG(this.fx, u.x, u.y, 10, 90, "#7fe0ff", 0.4, 6);
    this.burst(u.x, u.y, 30, 16, "#fff", 200, 0.5, 5, true, 100);
    sfx.play("skill", this.realT);
  }
  healSpell() {
    const u = this.me;
    if (!u.alive || u.healCd > 0) return;
    for (const h of this.heroes) {
      if (h.alive && h.team === 0 && dist(h, u) < 500) {
        this.healUnit(h, h.maxHp * 0.12 + 150);
        pillarA(this.fx, h.x, h.y, "#9bffb8", 200, 24, 0.8);
      }
    }
    u.healCd = 60;
    sfx.play("level", this.realT);
  }
  startRecall(u: Unit) {
    if (!u.alive || u.recall > 0 || u.stun > 0) return;
    u.recall = 3.6;
    beamA(this.fx, u.x, u.y, "#7fb8ff", 3.6, u);
  }
  recallMe() {
    const u = this.me;
    if (u.recall > 0) {
      u.recall = 0;
      return;
    }
    this.startRecall(u);
  }
  teleportHome(u: Unit) {
    const base = u.team === 0 ? BASE_BLUE : BASE_RED;
    const sgn = u.team === 0 ? 1 : -1;
    ringG(this.fx, u.x, u.y, 20, 140, "#7fb8ff", 0.5, 7);
    pillarA(this.fx, u.x, u.y, "#7fb8ff", 300, 40, 0.8);
    u.x = base.x + 120 * sgn;
    u.y = base.y - 100 * sgn;
    u.hp = u.maxHp;
    u.recall = 0;
    ringG(this.fx, u.x, u.y, 20, 140, "#7fb8ff", 0.5, 7);
    pillarA(this.fx, u.x, u.y, "#7fb8ff", 300, 40, 0.8);
    if (u.isMe) this.cam.x = u.x, (this.cam.y = u.y);
  }
  revive(u: Unit) {
    const base = u.team === 0 ? BASE_BLUE : BASE_RED;
    const sgn = u.team === 0 ? 1 : -1;
    const slot = this.heroes.filter((h) => h.team === u.team).indexOf(u);
    const [ox, oy] = SPAWN_OFFS[Math.max(0, slot) % 5];
    u.alive = true;
    u.x = base.x + ox * sgn;
    u.y = base.y + oy * sgn;
    this.recalc(u, true);
    u.hp = u.maxHp;
    u.slow = 0;
    u.slowF = 1;
    u.stun = 0;
    u.shield = 0;
    u.ai = "lane";
    u.atkCd = 0;
    u.target = 0;
    u.hitBy = {};
    for (let i = 0; i < 3; i++) u.cds[i] = 0;
    ringG(this.fx, u.x, u.y, 20, 180, u.hero!.col.glow, 0.8, 8);
    pillarA(this.fx, u.x, u.y, u.hero!.col.glow, 320, 44, 1);
    if (u.isMe) {
      this.cam.x = u.x;
      this.cam.y = u.y;
    }
    if (u.team === 0 && !u.isMe) this.say(u, "我回來了!");
  }

  // ---------- movement ----------
  move(u: Unit, dx: number, dy: number, dt: number, mag = 1) {
    const sp = this.effSpeed(u) * mag;
    let nx = u.x + dx * sp * dt;
    let ny = u.y + dy * sp * dt;
    for (const o of obstacles) {
      const ddx = nx - o.x;
      const ddy = ny - o.y;
      if (Math.abs(ddx) > 200 || Math.abs(ddy) > 200) continue;
      const m = o.r + u.r * 0.6;
      const d2 = ddx * ddx + ddy * ddy;
      if (d2 < m * m) {
        const d = Math.sqrt(d2) || 1;
        nx = o.x + (ddx / d) * m;
        ny = o.y + (ddy / d) * m;
      }
    }
    u.x = clamp(nx, 150, W - 150);
    u.y = clamp(ny, 150, H - 150);
    if (Math.abs(dx) > 0.15) u.face = dx > 0 ? 1 : -1;
    u.moving = true;
    u.walk += dt * sp * 0.036;
  }
  steer(u: Unit, x: number, y: number, dt: number, stop = 10) {
    const dx = x - u.x;
    const dy = y - u.y;
    const d = Math.hypot(dx, dy);
    if (d > stop) this.move(u, dx / d, dy / d, dt);
    else u.moving = false;
  }

  // ---------- AI ----------
  nearestEnemyHero(u: Unit, r: number): Unit | null {
    let best: Unit | null = null;
    let bd = r;
    for (const h of this.heroes) {
      if (!h.alive || h.team === u.team) continue;
      const d = dist(h, u);
      if (d < bd) {
        bd = d;
        best = h;
      }
    }
    return best;
  }
  countEnemyHeroes(u: Unit, r: number) {
    let n = 0;
    for (const h of this.heroes) if (h.alive && h.team !== u.team && dist(h, u) < r) n++;
    return n;
  }
  towerDanger(u: Unit, x: number, y: number) {
    for (const t of this.units) {
      if ((t.kind !== "tower" && t.kind !== "crystal") || !t.alive || t.team === u.team) continue;
      if (Math.hypot(x - t.x, y - t.y) > t.range + 60 && t.kind === "tower") continue;
      if (t.kind === "crystal" && Math.hypot(x - t.x, y - t.y) > 420) continue;
      let allies = 0;
      for (const m of this.units) if (m.kind === "minion" && m.alive && m.team === u.team && dist(m, t) < 720) allies++;
      if (allies < 2) return true;
    }
    return false;
  }
  acquireHero(u: Unit): Unit | null {
    const reach = Math.max(u.range + 140, 560);
    let best: Unit | null = null;
    let bs = 1e9;
    for (const e of this.units) {
      if (!e.alive || e.invuln || e.team === u.team || e.kind === "monster") continue;
      const d = dist(e, u);
      if (d > reach + e.r) continue;
      if (e.kind === "tower" || e.kind === "crystal") {
        if (this.towerDanger(u, u.x, u.y) && u.hp < u.maxHp * 0.95) continue;
      } else if (this.towerDanger(u, e.x, e.y)) continue;
      let s = d;
      if (e.kind === "hero") s = d - 260 + (e.hp / e.maxHp) * 320;
      else if (e.kind === "tower" || e.kind === "crystal") s = d + 260;
      if (s < bs) {
        bs = s;
        best = e;
      }
    }
    return best;
  }
  castAI(u: Unit, t: Unit, d: number) {
    const sk = u.hero!.skills;
    const isHero = t.kind === "hero";
    for (let i = 2; i >= 0; i--) {
      if (u.cds[i] > 0 || u.skillLv[i] <= 0) continue;
      const s = sk[i];
      if (i === 2 && !isHero) continue;
      if (!isHero && s.kind !== "nova" && s.kind !== "zone" && s.kind !== "shot") continue;
      let ok = false;
      switch (s.kind) {
        case "shot": ok = d <= s.range * 0.92; break;
        case "zone": ok = d <= s.range; break;
        case "nova": ok = d <= s.radius + t.r; break;
        case "dash": ok = isHero && d > 170 && d <= s.range * 0.95; break;
        case "leap": ok = isHero && d > 220 && d <= s.range * 0.95; break;
        case "buff": {
          if (s.heal) {
            for (const h of this.heroes) if (h.alive && h.team === u.team && dist(h, u) < s.radius && h.hp < h.maxHp * 0.65) ok = true;
          } else ok = isHero && d < 520;
          break;
        }
      }
      if (ok) {
        // lead target slightly
        this.cast(u, i, t.x, t.y);
        return;
      }
    }
  }
  aiHero(u: Unit, dt: number) {
    u.aiT -= dt;
    const base = u.team === 0 ? BASE_BLUE : BASE_RED;
    const inBase = dist(u, base) < 440;
    if (inBase && u.gold >= 400 && u.aiT <= 0) {
      this.autoBuy(u);
      u.aiT = 2;
    }
    const ratio = u.hp / u.maxHp;
    const lane = lanePath(u.team as Team, u.lane);
    const near = this.nearestEnemyHero(u, 900);
    if (u.stun > 0) {
      u.moving = false;
      return;
    }
    if (u.ai === "retreat") {
      if (inBase) {
        if (ratio > 0.92) u.ai = "lane";
        u.moving = false;
        return;
      }
      const lp = lane.nearest(u.x, u.y);
      if (!near && u.recall <= 0 && lp.d > 900 && ratio < 0.6) this.startRecall(u);
      if (u.recall > 0 && !near) {
        u.moving = false;
        return;
      }
      const dest = lp.dist > 350 ? base : lane.at(Math.max(0, lp.d - 500));
      this.steer(u, dest.x, dest.y, dt, 30);
      if (near && u.castLock <= 0) this.castAI(u, near, dist(u, near));
      if (near && u.atkCd <= 0 && dist(u, near) < u.range + near.r) this.basicAttack(u, near);
      return;
    }
    if (ratio < 0.3 || (ratio < 0.45 && this.countEnemyHeroes(u, 800) >= 2)) {
      u.ai = "retreat";
      return;
    }
    if (this.time > 5 && u.team === 1 && u.hero!.id === "bai" && Math.floor(this.time) % 60 === 0 && u.aiT < -1) {
      u.lane = Math.floor(Math.random() * 3);
      u.aiT = 0;
    }
    const tgt = this.acquireHero(u);
    if (tgt) {
      u.target = tgt.id;
      const d = dist(u, tgt);
      const reach = u.range + tgt.r + 14;
      const ranged = u.range > 260;
      if (u.castLock <= 0) this.castAI(u, tgt, d);
      if (d > reach * (ranged ? 0.95 : 0.9)) this.steer(u, tgt.x, tgt.y, dt, reach * 0.8);
      else if (ranged && tgt.kind === "hero" && d < reach * 0.4 && tgt.range < 260) {
        const dx = u.x - tgt.x;
        const dy = u.y - tgt.y;
        const L = Math.hypot(dx, dy) || 1;
        this.move(u, dx / L, dy / L, dt, 0.9);
      } else u.moving = false;
      if (d <= reach && u.atkCd <= 0) this.basicAttack(u, tgt);
      return;
    }
    // follow lane behind minions
    const lp = lane.nearest(u.x, u.y);
    let front = -1;
    for (const m of this.units) if (m.kind === "minion" && m.alive && m.team === u.team && m.lane === u.lane) front = Math.max(front, m.prog);
    let limit = 1e9;
    for (const t of this.units) {
      if ((t.kind !== "tower" && t.kind !== "crystal") || !t.alive || t.team === u.team) continue;
      const tp = lane.nearest(t.x, t.y);
      if (tp.dist > 420) continue;
      let allies = 0;
      for (const m of this.units) if (m.kind === "minion" && m.alive && m.team === u.team && dist(m, t) < 720) allies++;
      if (allies >= 2) continue;
      limit = Math.min(limit, tp.d - (t.kind === "tower" ? 600 : 500));
    }
    let want = front >= 0 ? front + 60 : lane.len * 0.3;
    want = Math.max(0, Math.min(want, limit));
    const off = ((u.id % 3) - 1) * 45;
    const dest = lane.at(want);
    const dd = dist(u, dest);
    if (dd > 80 || lp.dist > 200) this.steer(u, dest.x + off, dest.y - off, dt, 30);
    else u.moving = false;
  }

  acquireMinion(u: Unit): Unit | null {
    let best: Unit | null = null;
    let bs = 1e9;
    for (const e of this.units) {
      if (!e.alive || e.invuln || e.team === u.team || e.kind === "monster") continue;
      const d = dist(e, u);
      let lim = 380;
      if (e.kind === "tower" || e.kind === "crystal") lim = u.range + e.r + 60;
      if (d > lim) continue;
      let s = d;
      if (e.kind === "hero") s = d + 140;
      else if (e.kind === "tower" || e.kind === "crystal") s = d + 260;
      if (s < bs) {
        bs = s;
        best = e;
      }
    }
    return best;
  }

  // ---------- update ----------
  controlMe(u: Unit, dt: number) {
    const inp = this.input;
    let mx = inp.mx + inp.kx;
    let my = inp.my + inp.ky;
    const L = Math.hypot(mx, my);
    if (L > 1) {
      mx /= L;
      my /= L;
    }
    if (u.stun <= 0 && L > 0.12) {
      u.recall = 0;
      this.move(u, mx / Math.max(L, 0.001) * (L > 1 ? 1 : 1), my / Math.max(L, 0.001), dt, Math.min(1, L));
    } else u.moving = false;
    if (inp.attack && u.stun <= 0) {
      const t = this.pickTarget(u);
      if (t) {
        u.face = t.x >= u.x ? 1 : -1;
        if (u.atkCd <= 0) this.basicAttack(u, t);
      }
    }
  }

  pickTarget(u: Unit): Unit | null {
    let best: Unit | null = null;
    let bs = 1e9;
    for (const e of this.units) {
      if (!e.alive || e.invuln || e.team === u.team) continue;
      const d = dist(e, u);
      if (d > u.range + e.r + 25) continue;
      let s = d;
      const pri = this.mode;
      if (pri === 1) s = e.kind === "hero" ? e.hp / 100 : 1e5 + d;
      else if (pri === 2) s = e.kind === "minion" || e.kind === "monster" ? e.hp / 100 : 1e5 + d;
      else if (e.kind === "tower" || e.kind === "crystal") s += 150;
      if (s < bs) {
        bs = s;
        best = e;
      }
    }
    return best;
  }

  pressSkill(i: number) {
    const u = this.me;
    if (!u.alive || this.phase !== "playing") return;
    if (u.skillLv[i] <= 0) {
      this.learn(u, i);
      return;
    }
    const s = u.hero!.skills[i];
    // aim: nearest enemy hero within reach, else nearest enemy, else move/face direction
    let aim: { x: number; y: number } | null = null;
    let bd = (s.range || s.radius) + 220;
    for (const e of this.units) {
      if (!e.alive || e.invuln || e.team === u.team) continue;
      const d = dist(e, u);
      const bonus = e.kind === "hero" ? -250 : 0;
      if (d + bonus < bd) {
        bd = d + bonus;
        aim = e;
      }
    }
    if (!aim || (s.kind === "nova" && false)) {
      let dx = this.input.mx + this.input.kx;
      let dy = this.input.my + this.input.ky;
      if (Math.hypot(dx, dy) < 0.15) {
        dx = u.face;
        dy = 0;
      }
      const L = Math.hypot(dx, dy);
      aim = { x: u.x + (dx / L) * Math.max(s.range * 0.7, 200), y: u.y + (dy / L) * Math.max(s.range * 0.7, 200) };
    }
    this.cast(u, i, aim.x, aim.y);
  }

  signal(kind: "attack" | "defend" | "retreat" | "text", text?: string) {
    const lines = { attack: "集合進攻!", defend: "請求防守!", retreat: "撤退!", text: text ?? "" };
    this.say(this.me, lines[kind]);
    sfx.play("ui", this.realT);
    const allies = this.heroes.filter((h) => h.team === 0 && !h.isMe && h.alive);
    if (allies.length) {
      const a = allies[Math.floor(Math.random() * allies.length)];
      this.later(0.9 + Math.random() * 0.6, () => this.say(a, CHAT_LINES[Math.floor(Math.random() * CHAT_LINES.length)]));
    }
  }

  cycleMode() {
    this.mode = (this.mode + 1) % 3;
    sfx.play("ui", this.realT);
  }

  handleKey(code: string, down: boolean): boolean {
    const k = this.input;
    switch (code) {
      case "KeyW": case "ArrowUp": k.ky = down ? -1 : (k.ky === -1 ? 0 : k.ky); return true;
      case "KeyS": case "ArrowDown": k.ky = down ? 1 : (k.ky === 1 ? 0 : k.ky); return true;
      case "KeyA": case "ArrowLeft": k.kx = down ? -1 : (k.kx === -1 ? 0 : k.kx); return true;
      case "KeyD": case "ArrowRight": k.kx = down ? 1 : (k.kx === 1 ? 0 : k.kx); return true;
      case "KeyJ": case "Space": k.attack = down; return true;
    }
    if (!down) return false;
    switch (code) {
      case "KeyU": case "Digit1": this.pressSkill(0); return true;
      case "KeyI": case "Digit2": this.pressSkill(1); return true;
      case "KeyO": case "Digit3": this.pressSkill(2); return true;
      case "KeyK": this.flash(); return true;
      case "KeyL": this.healSpell(); return true;
      case "KeyB": this.recallMe(); return true;
      case "KeyG": this.cycleMode(); return true;
    }
    return false;
  }

  step(dt: number) {
    // camera + ambient always
    this.updateCamera(dt);
    if (this.phase === "ready") {
      for (const u of this.units) if (u.kind === "hero") u.walk += 0;
      this.updateFx(dt);
      return;
    }
    if (this.phase === "over") {
      this.overT += dt;
      dt *= 0.4;
    }
    this.time += dt;
    // timers
    for (let i = this.timers.length - 1; i >= 0; i--) {
      if (this.time >= this.timers[i].t) {
        const f = this.timers[i].fn;
        this.timers.splice(i, 1);
        f();
      }
    }
    if (this.phase === "playing") {
      this.waveT -= dt;
      if (this.waveT <= 0) {
        this.waveT = 28;
        const melee = this.time > 420 ? 4 : 3;
        for (const team of [0, 1] as Team[]) {
          for (let lane = 0; lane < 3; lane++) {
            for (let i = 0; i < melee + 1; i++) {
              this.later(i * 0.8, () => this.spawnMinion(team, lane, i, i === melee));
            }
          }
        }
      }
    }
    // invulnerability
    for (const u of this.units) {
      if (u.kind === "tower" && u.inner) {
        const outer = this.units.find((t) => t.kind === "tower" && t.team === u.team && t.lane === u.lane && !t.inner);
        u.invuln = !!outer && outer.alive;
      } else if (u.kind === "crystal") {
        u.invuln = !this.units.some((t) => t.kind === "tower" && t.inner && t.team === u.team && !t.alive);
      }
    }
    if (this.reindexSoon) {
      this.reindex();
      this.reindexSoon = false;
    }
    const list = this.units.slice();
    for (const u of list) {
      // shared timers
      u.atkCd -= dt;
      u.swing = Math.max(0, u.swing - dt);
      u.hurt = Math.max(0, u.hurt - dt);
      u.stun = Math.max(0, u.stun - dt);
      if (u.slow > 0) {
        u.slow -= dt;
        if (u.slow <= 0) u.slowF = 1;
      }
      if (u.shieldT > 0) {
        u.shieldT -= dt;
        if (u.shieldT <= 0) u.shield = 0;
      }
      u.castLock -= dt;
      if (!u.alive) {
        if (u.kind === "hero") {
          u.respawn -= dt;
          if (u.respawn <= 0 && this.phase === "playing") this.revive(u);
        }
        continue;
      }
      switch (u.kind) {
        case "hero": this.updateHero(u, dt); break;
        case "minion": this.updateMinion(u, dt); break;
        case "tower": this.updateTower(u); break;
        case "monster": this.updateMonster(u, dt); break;
        default: break;
      }
    }
    this.updateProjs(dt);
    this.updateZones(dt);
    this.updateFx(dt);
    this.separate(dt);
    this.units = this.units.filter((u) => u.alive || u.kind === "hero" || u.kind === "tower" || u.kind === "crystal");
    if (this.units.length !== this.byId.size) this.reindex();
    // expire UI events
    this.feed = this.feed.filter((f) => this.time - f.t < 6);
    this.chat = this.chat.filter((c) => this.time - c.t < 7);
  }

  updateHero(u: Unit, dt: number) {
    for (let i = 0; i < 3; i++) u.cds[i] = Math.max(0, u.cds[i] - dt);
    u.flashCd = Math.max(0, u.flashCd - dt);
    u.healCd = Math.max(0, u.healCd - dt);
    u.gold += 7 * dt;
    u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.006 * dt);
    const base = u.team === 0 ? BASE_BLUE : BASE_RED;
    if (dist(u, base) < 430) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.12 * dt);
    if (u.dash) {
      this.updateDash(u, dt);
      return;
    }
    if (u.recall > 0) {
      u.recall -= dt;
      if (u.recall <= 0) this.teleportHome(u);
    }
    u.moving = false;
    if (u.isMe) {
      if (this.phase === "playing") this.controlMe(u, dt);
    } else if (this.phase === "playing") this.aiHero(u, dt);
  }

  updateMinion(u: Unit, dt: number) {
    if (u.stun > 0) {
      u.moving = false;
      return;
    }
    u.aiT -= dt;
    let t = this.byId.get(u.target) ?? null;
    if (t && (!t.alive || t.invuln || dist(u, t) > u.range + t.r + 200)) t = null;
    if (!t || u.aiT <= 0) {
      t = this.acquireMinion(u);
      u.aiT = 0.35;
      u.target = t ? t.id : 0;
    }
    u.moving = false;
    if (t) {
      const d = dist(u, t);
      const reach = u.range + t.r;
      if (d > reach) this.steer(u, t.x, t.y, dt, reach - 8);
      else {
        u.face = t.x >= u.x ? 1 : -1;
        if (u.atkCd <= 0) this.basicAttack(u, t);
      }
    } else {
      const lane = lanePath(u.team as Team, u.lane);
      const p = lane.pts[Math.min(u.wp, lane.pts.length - 1)];
      this.steer(u, p.x, p.y, dt, 20);
      if (dist(u, p) < 80 && u.wp < lane.pts.length - 1) u.wp++;
    }
    const lane = lanePath(u.team as Team, u.lane);
    const a = lane.pts[Math.max(0, u.wp - 1)];
    u.prog = lane.cum[Math.max(0, u.wp - 1)] + dist(a, u);
  }

  updateTower(u: Unit) {
    let tgt = this.byId.get(u.force) ?? null;
    if (!(tgt && tgt.alive && !tgt.invuln && u.forceT > this.time && dist(u, tgt) < u.range + tgt.r)) tgt = null;
    if (!tgt) {
      let bd = 1e9;
      for (const e of this.units) {
        if (!e.alive || e.team === u.team || e.team === 2 || e.kind === "tower" || e.kind === "crystal") continue;
        const d = dist(u, e);
        if (d > u.range + e.r) continue;
        const s = d + (e.kind === "hero" ? 400 : 0);
        if (s < bd) {
          bd = s;
          tgt = e;
        }
      }
    }
    if (tgt && u.atkCd <= 0) this.basicAttack(u, tgt);
    if (!tgt) u.combo = 0;
  }

  updateMonster(u: Unit, dt: number) {
    u.hp = Math.min(u.maxHp, u.hp + (u.target ? 0 : u.maxHp * 0.1 * dt));
    if (u.stun > 0) return;
    let t = this.byId.get(u.target) ?? null;
    if (t && (!t.alive || Math.hypot(u.x - u.hx, u.y - u.hy) > 650)) {
      t = null;
      u.target = 0;
    }
    u.moving = false;
    if (t) {
      const d = dist(u, t);
      const reach = u.range + t.r;
      if (d > reach) this.steer(u, t.x, t.y, dt, reach - 8);
      else {
        u.face = t.x >= u.x ? 1 : -1;
        if (u.atkCd <= 0) this.basicAttack(u, t);
      }
    } else if (Math.hypot(u.x - u.hx, u.y - u.hy) > 12) this.steer(u, u.hx, u.hy, dt, 6);
  }

  updateProjs(dt: number) {
    for (const p of this.projs) {
      p.life -= dt;
      if (p.homing) {
        const t = this.byId.get(p.homing);
        if (!t || !t.alive) {
          p.life = 0;
          continue;
        }
        const tx = t.x;
        const ty = t.y - 10;
        const dx = tx - p.x;
        const dy = ty - p.y;
        const d = Math.hypot(dx, dy);
        const step = p.speed * dt;
        if (d <= step + t.r * 0.5) {
          const src = this.byId.get(p.owner) ?? null;
          this.dealDamage(src, t, p.dmg, p.type);
          sparkA(this.fx, t.x, t.y, 24, p.color, 30, 0.22);
          p.life = 0;
        } else {
          p.x += (dx / d) * step;
          p.y += (dy / d) * step;
          p.vx = dx / d;
          p.vy = dy / d;
        }
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const src = this.byId.get(p.owner) ?? null;
        for (const e of this.units) {
          if (!e.alive || e.invuln || e.team === p.team || p.hit.includes(e.id)) continue;
          if (Math.abs(e.x - p.x) > 200 || Math.abs(e.y - p.y) > 200) continue;
          if (Math.hypot(e.x - p.x, (e.y - p.y) * 1.0) < e.r + p.r) {
            p.hit.push(e.id);
            this.dealDamage(src, e, p.dmg, p.type, true);
            this.applyCC(e, p.stun, p.slow);
            sparkA(this.fx, e.x, e.y, 30, p.color, 40, 0.25);
            this.burst(e.x, e.y, 30, 6, p.color, 160, 0.4, 4, true, 200);
            if (!p.pierce) {
              p.life = 0;
              break;
            }
          }
        }
      }
      if (p.life > 0 && Math.random() < 0.9) {
        this.parts.push({ x: p.x, y: p.y, z: 30, vx: 0, vy: 0, vz: 0, life: 0.25, max: 0.25, size: p.kind === "tower" ? 7 : 5, color: p.color, grav: 0, add: true });
      }
    }
    this.projs = this.projs.filter((p) => p.life > 0);
  }

  updateZones(dt: number) {
    for (const z of this.zones) {
      z.t += dt;
      if (z.t >= z.delay) {
        if (z.team !== (-1 as unknown as number)) {
          const src = this.byId.get(z.owner) ?? null;
          for (const e of this.units) {
            if (!e.alive || e.invuln || e.team === z.team) continue;
            if (dist(e, z) <= z.r + e.r * 0.5) {
              this.dealDamage(src, e, z.dmg, z.type, true);
              this.applyCC(e, z.stun, z.slow);
              sparkA(this.fx, e.x, e.y, 30, z.color, 40, 0.3);
            }
          }
          ringG(this.fx, z.x, z.y, z.r * 0.2, z.r, z.color, 0.5, 10);
          discG(this.fx, z.x, z.y, z.r, z.color, 0.5, 0.55);
          pillarA(this.fx, z.x, z.y, z.color, 340, z.r * 0.28, 0.5);
          explosionA(this.fx, z.x, z.y, z.r * 0.5, z.color);
          this.burst(z.x, z.y, 10, 22, z.color, 280, 0.8, 6, true, 300);
          if (src?.isMe) this.shake = Math.max(this.shake, 6);
        }
        z.t = 1e9;
      }
    }
    this.zones = this.zones.filter((z) => z.t < 1e8);
  }

  updateFx(dt: number) {
    for (const f of this.fx) {
      f.t += dt;
      if (f.follow) {
        f.x = f.follow.x;
        f.y = f.follow.y;
        f.z = f.follow.z;
      }
    }
    this.fx = this.fx.filter((f) => f.t < f.dur);
    for (const p of this.parts) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vz -= p.grav * dt;
      if (p.z < 0) {
        p.z = 0;
        p.vz *= -0.3;
        p.vx *= 0.7;
        p.vy *= 0.7;
      }
    }
    this.parts = this.parts.filter((p) => p.life > 0);
    if (this.parts.length > 900) this.parts.splice(0, this.parts.length - 900);
    for (const t of this.texts) {
      t.t += dt;
      t.x += t.vx * dt;
    }
    this.texts = this.texts.filter((t) => t.t < t.life);
    this.shake = Math.max(0, this.shake - dt * 30);
  }

  separate(dt: number) {
    const mob = this.units.filter((u) => u.alive && (u.kind === "hero" || u.kind === "minion" || u.kind === "monster") && !u.dash);
    for (let i = 0; i < mob.length; i++) {
      const a = mob[i];
      for (let j = i + 1; j < mob.length; j++) {
        const b = mob[j];
        const dx = b.x - a.x;
        if (Math.abs(dx) > 60) continue;
        const dy = b.y - a.y;
        const m = (a.r + b.r) * 0.72;
        const d2 = dx * dx + dy * dy;
        if (d2 >= m * m || d2 === 0) continue;
        const d = Math.sqrt(d2);
        const push = ((m - d) * Math.min(1, dt * 12)) / 2;
        const wa = a.kind === "hero" ? 0.4 : 1;
        const wb = b.kind === "hero" ? 0.4 : 1;
        const tot = wa + wb;
        a.x -= (dx / d) * push * 2 * (wa / tot) * (wb / Math.max(wa, wb));
        a.y -= (dy / d) * push * 2 * (wa / tot) * (wb / Math.max(wa, wb));
        b.x += (dx / d) * push * 2 * (wb / tot) * (wa / Math.max(wa, wb));
        b.y += (dy / d) * push * 2 * (wb / tot) * (wa / Math.max(wa, wb));
      }
    }
    for (const s of this.units) {
      if ((s.kind !== "tower" && s.kind !== "crystal") || !s.alive) continue;
      for (const m of mob) {
        const dx = m.x - s.x;
        const dy = m.y - s.y;
        const mm = s.r * 0.8 + m.r;
        const d2 = dx * dx + dy * dy;
        if (d2 < mm * mm && d2 > 0) {
          const d = Math.sqrt(d2);
          m.x = s.x + (dx / d) * mm;
          m.y = s.y + (dy / d) * mm;
        }
      }
    }
  }

  spectate(id: number) {
    this.spec = id;
  }

  updateCamera(dt: number) {
    let target: Unit = this.me;
    if (this.me && !this.me.alive) {
      const s = this.byId.get(this.spec);
      if (s && s.alive) target = s;
      else {
        const a = this.heroes.find((h) => h.team === 0 && h.alive);
        if (a) target = a;
      }
    }
    if (!target) return;
    const k = 1 - Math.pow(0.0006, dt);
    const lead = target === this.me ? 40 : 0;
    const tx = target.x + (this.input.mx + this.input.kx) * lead;
    const ty = target.y + (this.input.my + this.input.ky) * lead - 20;
    this.cam.x += (tx - this.cam.x) * k;
    this.cam.y += (ty - this.cam.y) * k;
  }

  // ---------- snapshot ----------
  row(h: Unit): HeroRow {
    return {
      id: h.id, team: h.team as Team, heroId: h.hero!.id, name: h.name, level: h.level, k: h.kills, d: h.deaths, a: h.assists, gold: Math.floor(h.gold + h.spent),
      items: h.items, isMe: h.isMe, alive: h.alive, respawn: Math.ceil(Math.max(0, h.respawn)), hp: h.hp, maxHp: h.maxHp, cs: h.cs,
    };
  }

  snapshot(): Snap {
    const m = this.me;
    const rows = this.heroes.map((h) => this.row(h));
    const tgt = this.byId.get(this.tgtId);
    const showT = tgt && tgt.alive && this.time - this.tgtT < 4 && m.alive;
    const towers: [number, number] = [0, 0];
    for (const u of this.units) if (u.kind === "tower" && u.alive) towers[u.team as Team]++;
    const tg: [number, number] = [0, 0];
    for (const r of rows) tg[r.team] += r.gold;
    const ban = this.banner && this.time - this.banner.t < 3 ? { id: this.banner.id, text: this.banner.text, sub: this.banner.sub, team: this.banner.team, k: (this.time - this.banner.t) / 3 } : null;
    const cd = m.hero!.skills.map((s) => s.cd * (1 - m.cdr));
    return {
      phase: this.phase,
      winner: this.winner,
      overShow: this.phase === "over" && this.overT > 2.2,
      time: this.time,
      kills: [this.kills[0], this.kills[1]],
      towers,
      teamGold: tg,
      me: {
        hero: m.hero!, hp: m.hp, maxHp: m.maxHp, shield: m.shield, level: m.level, xp: m.xp, xpNeed: m.level >= MAX_LEVEL ? 1 : xpNeed(m.level), gold: Math.floor(m.gold),
        k: m.kills, d: m.deaths, a: m.assists, cs: m.cs, skillLv: [...m.skillLv], cds: [...m.cds], cdMax: cd, skillPts: m.skillPts,
        canLearn: [0, 1, 2].map((i) => this.canLearn(m, i)), items: [...m.items], alive: m.alive, respawn: Math.ceil(Math.max(0, m.respawn)),
        flashCd: m.flashCd, healCd: m.healCd, recall: m.recall, atk: m.atk, ap: m.ap, armor: m.armor, speed: m.speed, cdr: m.cdr, range: m.range, stun: m.stun,
      },
      rows,
      allies: rows.filter((r) => r.team === 0 && !r.isMe),
      target: showT && tgt ? { name: tgt.name, hp: tgt.hp, maxHp: tgt.maxHp, level: tgt.level, kind: tgt.kind, enemy: tgt.team !== 0, heroId: tgt.hero?.id ?? "", atk: tgt.atk, armor: tgt.armor } : null,
      feed: this.feed.map((f) => ({ id: f.id, text: f.text, team: f.team })),
      chat: this.chat.slice(-3).map((c) => ({ id: c.id, heroId: c.heroId, name: c.name, text: c.text, team: c.team })),
      banner: ban,
      mode: this.mode,
      paused: this.paused,
      spec: this.spec,
      nextItem: this.nextItem(m),
      fps: this.fps,
      countdown: 0,
    };
  }

  itemsList() {
    return ITEMS;
  }
}
