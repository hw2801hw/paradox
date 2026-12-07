import type { Game } from "./engine";
import type { Unit } from "./types";
import { BASE_BLUE, BASE_RED, LANE_PTS, RIVER, TILT, bushes, props, smoothPath } from "./world";
import { blit, getArt } from "./sprites";
import { drawHero, drawHeroBar, drawMinion, drawMonster, drawSmallBar } from "./draw";
import { MAX_LEVEL, xpNeed } from "./data";

interface Cache {
  river: Path2D;
  lanes: Path2D[];
  grass: CanvasPattern;
  stone: CanvasPattern;
  patches: { x: number; y: number; r: number; a: number; t: number }[];
  sparkles: { x: number; y: number; s: number; p: number }[];
  pollen: { x: number; y: number; vx: number; vy: number; s: number; p: number }[];
  vignette?: CanvasGradient;
  vw?: number;
  vh?: number;
}
let C: Cache | null = null;

function seeded(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function init(ctx: CanvasRenderingContext2D): Cache {
  const art = getArt();
  const grass = ctx.createPattern(art.grass, "repeat")!;
  grass.setTransform(new DOMMatrix().scale(0.625));
  const stone = ctx.createPattern(art.stone, "repeat")!;
  stone.setTransform(new DOMMatrix().scale(0.78));
  const r = seeded(99);
  const patches = [];
  for (let i = 0; i < 260; i++) {
    const t = r();
    patches.push({ x: r() * 5000, y: r() * 5000, r: 160 + r() * 360, a: 0.18 + r() * 0.3, t: t < 0.45 ? 0 : t < 0.8 ? 1 : 2 });
  }
  const sparkles = [];
  for (let i = 0; i < 120; i++) {
    const k = r() * 5000;
    sparkles.push({ x: k + (r() - 0.5) * 220, y: k + (r() - 0.5) * 220, s: 8 + r() * 22, p: r() * 6 });
  }
  const pollen = [];
  for (let i = 0; i < 46; i++) pollen.push({ x: r(), y: r(), vx: 6 + r() * 14, vy: -4 - r() * 10, s: 1.2 + r() * 2.4, p: r() * 6 });
  C = { river: smoothPath(RIVER), lanes: LANE_PTS.map(smoothPath), grass, stone, patches, sparkles, pollen };
  return C;
}

export function renderGame(game: Game, ctx: CanvasRenderingContext2D, w: number, h: number, dpr: number, rt: number) {
  const art = getArt();
  const c = C ?? init(ctx);
  const z = Math.max(0.45, Math.min(w / 1200, h / 430));
  const sh = game.shake;
  const cx = game.cam.x + (Math.random() - 0.5) * sh;
  const cy = game.cam.y + (Math.random() - 0.5) * sh;
  const x0 = cx - w / (2 * z) - 120;
  const x1 = cx + w / (2 * z) + 120;
  const y0 = cy - h / (2 * z * TILT) - 120;
  const y1 = cy + h / (2 * z * TILT) + 120;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#2b5a2a";
  ctx.fillRect(0, 0, w * dpr, h * dpr);
  const sx = (x: number) => (x - cx) * z + w / 2;
  const sy = (y: number) => (y - cy) * z * TILT + h / 2;
  const ground = () => ctx.setTransform(z * dpr, 0, 0, z * TILT * dpr, (w / 2 - cx * z) * dpr, (h / 2 - cy * z * TILT) * dpr);
  const at = (x: number, y: number, s = 1) => ctx.setTransform(z * dpr * s, 0, 0, z * dpr * s, sx(x) * dpr, sy(y) * dpr);

  // ---------- ground ----------
  ground();
  ctx.fillStyle = c.grass;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (const p of c.patches) {
    if (p.x < x0 - p.r || p.x > x1 + p.r || p.y < y0 - p.r || p.y > y1 + p.r) continue;
    ctx.globalAlpha = p.a;
    ctx.drawImage(p.t === 0 ? art.blobDark : p.t === 1 ? art.blobLight : art.blobYellow, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
  }
  ctx.globalAlpha = 1;

  // river
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const layers: [number, string, number][] = [
    [560, "#0f3a22", 0.1],
    [500, "#0f3a22", 0.14],
    [440, "#12402a", 0.2],
    [390, "#2c5c32", 0.5],
    [350, "#6f8444", 0.9],
    [320, "#4d6a3a", 1],
    [300, "#145a66", 1],
    [262, "#17707c", 1],
    [214, "#1f8892", 1],
    [150, "#2a9ea4", 0.75],
    [80, "#46b8b6", 0.35],
  ];
  for (const [lw, col, a] of layers) {
    ctx.globalAlpha = a;
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.stroke(c.river);
  }
  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  const flow: [number, number, number, number][] = [[-70, 70, 60, 150], [20, -20, 40, 120], [80, -80, 80, 220]];
  for (const [ox, oy, d1, d2] of flow) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.setLineDash([d1, d2]);
    ctx.lineDashOffset = -rt * (30 + d1 * 0.3);
    ctx.stroke(c.river);
    ctx.restore();
  }
  ctx.setLineDash([]);
  ctx.globalCompositeOperation = "lighter";
  for (const s of c.sparkles) {
    if (s.x < x0 || s.x > x1 || s.y < y0 || s.y > y1) continue;
    const a = Math.max(0, Math.sin(rt * 1.6 + s.p));
    if (a < 0.1) continue;
    ctx.globalAlpha = a * 0.35;
    ctx.fillStyle = "#cffcff";
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, s.s, s.s * 0.18, 0, 0, 7);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;

  // lanes
  for (const lp of c.lanes) {
    ctx.save();
    ctx.translate(0, 9);
    ctx.strokeStyle = "rgba(10,25,10,0.3)";
    ctx.lineWidth = 276;
    ctx.stroke(lp);
    ctx.restore();
    ctx.strokeStyle = "#4e4a36";
    ctx.lineWidth = 252;
    ctx.stroke(lp);
    ctx.strokeStyle = "#cfc7a0";
    ctx.lineWidth = 240;
    ctx.stroke(lp);
    ctx.strokeStyle = c.stone;
    ctx.lineWidth = 226;
    ctx.stroke(lp);
    ctx.strokeStyle = "rgba(255,250,220,0.07)";
    ctx.lineWidth = 120;
    ctx.stroke(lp);
    ctx.strokeStyle = "rgba(40,36,20,0.22)";
    ctx.lineWidth = 232;
    ctx.setLineDash([]);
    ctx.stroke(lp);
    ctx.strokeStyle = c.stone;
    ctx.lineWidth = 214;
    ctx.stroke(lp);
  }

  // bases
  for (const team of [0, 1]) {
    const b = team === 0 ? BASE_BLUE : BASE_RED;
    const col = team === 0 ? "#52d0ff" : "#ff5a5a";
    ctx.fillStyle = "rgba(10,25,10,0.3)";
    ctx.beginPath();
    ctx.arc(b.x, b.y + 12, 484, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#58553f";
    ctx.beginPath();
    ctx.arc(b.x, b.y, 476, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#d3cba4";
    ctx.beginPath();
    ctx.arc(b.x, b.y, 462, 0, 7);
    ctx.fill();
    ctx.fillStyle = c.stone;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 448, 0, 7);
    ctx.fill();
    const rg = ctx.createRadialGradient(b.x, b.y, 80, b.x, b.y, 440);
    rg.addColorStop(0, team === 0 ? "rgba(80,200,255,0.34)" : "rgba(255,90,90,0.34)");
    rg.addColorStop(1, "rgba(0,0,0,0.12)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 448, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.shadowColor = col;
    ctx.shadowBlur = 24;
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.6 + 0.2 * Math.sin(rt * 2);
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 385, 0, 7);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.setLineDash([36, 26]);
    ctx.lineDashOffset = rt * 12;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 330, 0, 7);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    // pool
    const pg = ctx.createRadialGradient(b.x, b.y, 10, b.x, b.y, 170);
    pg.addColorStop(0, "#c9fbff");
    pg.addColorStop(0.5, team === 0 ? "#38b8f0" : "#f06a5a");
    pg.addColorStop(1, team === 0 ? "#1a5aa8" : "#a02838");
    ctx.fillStyle = pg;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 180, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#e6e0c0";
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, 40 + ((rt * 40 + i * 50) % 140), 0, 7);
      ctx.globalAlpha = 1 - ((rt * 40 + i * 50) % 140) / 140;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // cloud shadows
  ctx.globalAlpha = 0.16;
  for (let i = 0; i < 7; i++) {
    const wx = ((i * 1130 + rt * 22) % 6400) - 700;
    const wy = ((i * 977 + rt * 8) % 5600) - 300;
    if (wx < x0 - 600 || wx > x1 || wy < y0 - 400 || wy > y1) continue;
    ctx.drawImage(art.blobDark, wx, wy, 900 + (i % 3) * 250, 600);
  }
  ctx.globalAlpha = 1;

  // zone telegraphs
  for (const zn of game.zones) {
    const k = Math.min(1, zn.t / zn.delay);
    const col = zn.color;
    ctx.save();
    ctx.translate(zn.x, zn.y);
    ctx.globalAlpha = 0.18 + 0.1 * Math.sin(rt * 16);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, zn.r, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(0, 0, zn.r * k, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 0.95;
    ctx.strokeStyle = col;
    ctx.shadowColor = col;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, zn.r, 0, 7);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.setLineDash([22, 18]);
    ctx.lineDashOffset = -rt * 80;
    ctx.beginPath();
    ctx.arc(0, 0, zn.r * 0.72, 0, 7);
    ctx.stroke();
    ctx.restore();
  }

  // unit rings
  const me = game.me;
  const tgt = game.byId.get(game.tgtId);
  for (const u of game.units) {
    if (!u.alive || u.x < x0 || u.x > x1 || u.y < y0 || u.y > y1) continue;
    if (u.kind === "hero") {
      const col = u.isMe ? "#ffb347" : u.team === 0 ? "#4fd0ff" : "#ff5a5a";
      ctx.save();
      ctx.translate(u.x, u.y);
      ctx.shadowColor = col;
      ctx.shadowBlur = 16;
      ctx.strokeStyle = col;
      ctx.globalAlpha = u.isMe ? 0.95 : 0.75;
      ctx.lineWidth = u.isMe ? 7 : 5;
      ctx.beginPath();
      ctx.arc(0, 0, u.isMe ? 54 : 46, 0, 7);
      ctx.stroke();
      if (u.isMe) {
        ctx.lineWidth = 3;
        ctx.setLineDash([14, 12]);
        ctx.lineDashOffset = -rt * 40;
        ctx.beginPath();
        ctx.arc(0, 0, 68, 0, 7);
        ctx.stroke();
        // attack range ring when attacking
        if (game.input.attack) {
          ctx.globalAlpha = 0.35;
          ctx.setLineDash([]);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, u.range + 25, 0, 7);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }
  if (tgt && tgt.alive && game.time - game.tgtT < 4) {
    ctx.save();
    ctx.translate(tgt.x, tgt.y);
    ctx.strokeStyle = "#ff3a3a";
    ctx.shadowColor = "#ff3a3a";
    ctx.shadowBlur = 14;
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.9;
    ctx.setLineDash([18, 10]);
    ctx.lineDashOffset = rt * 30;
    ctx.beginPath();
    ctx.arc(0, 0, tgt.r + 22, 0, 7);
    ctx.stroke();
    ctx.restore();
  }
  // ground fx
  for (const f of game.fx) {
    if (f.layer !== "g") continue;
    ctx.save();
    ctx.translate(f.x, f.y);
    f.draw(ctx, f.t / f.dur, f);
    ctx.restore();
  }

  // ---------- entities ----------
  const wind = (x: number) => Math.sin(rt * 1.3 + x * 0.004) * 0.02;
  // small props (no sorting needed)
  const inView = (x: number, y: number, up = 340) => x > x0 - 200 && x < x1 + 200 && y > y0 - 60 && y < y1 + up;
  const lowBound = (v: number) => {
    let lo = 0;
    let hi = props.length;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (props[m].y < v) lo = m + 1;
      else hi = m;
    }
    return lo;
  };
  const start = lowBound(y0 - 60);
  type Item = { y: number; draw: () => void };
  const items: Item[] = [];
  for (let i = start; i < props.length; i++) {
    const p = props[i];
    if (p.y > y1 + 340) break;
    if (!inView(p.x, p.y)) continue;
    if (p.kind === "tuft" || p.kind === "flower") {
      at(p.x, p.y);
      ctx.transform(1, 0, wind(p.x) * 2.5, 1, 0, 0);
      blit(ctx, (p.kind === "tuft" ? art.tuft : art.flower)[p.v], 0, 0, p.s);
      continue;
    }
    if (p.kind === "tree") {
      items.push({ y: p.y, draw: () => {
        at(p.x, p.y);
        ctx.transform(1, 0, wind(p.x), 1, 0, 0);
        blit(ctx, art.tree[p.v], 0, 0, p.s);
      } });
    } else if (p.kind === "rock") {
      items.push({ y: p.y, draw: () => {
        at(p.x, p.y);
        blit(ctx, art.rock[p.v], 0, 0, p.s);
      } });
    } else if (p.kind === "bush") {
      items.push({ y: p.y + 34 * p.s, draw: () => {
        at(p.x, p.y);
        ctx.transform(1, 0, wind(p.x + 77) * 1.6, 1, 0, 0);
        blit(ctx, art.bush[p.v], 0, 0, p.s);
      } });
    }
  }
  const drawn: Unit[] = [];
  for (const u of game.units) {
    if (u.x < x0 - 300 || u.x > x1 + 300 || u.y < y0 - 100 || u.y > y1 + 400) continue;
    if (u.kind === "tower") {
      items.push({ y: u.y, draw: () => drawTowerEnt(ctx, at, u, rt, art.tower[u.team as 0 | 1]) });
      if (u.alive) drawn.push(u);
    } else if (u.kind === "crystal") {
      items.push({ y: u.y + 30, draw: () => drawCrystalEnt(ctx, at, u, rt, art.nexus[u.team as 0 | 1]) });
      if (u.alive) drawn.push(u);
    } else if (u.alive) {
      // stealth in bushes
      let alpha = 1;
      if (u.kind === "hero") {
        let inB = false;
        for (const b of bushes) {
          if (Math.abs(u.x - b.x) < b.hide && Math.abs(u.y - b.y) < b.hide && Math.hypot(u.x - b.x, u.y - b.y) < b.hide) {
            inB = true;
            break;
          }
        }
        if (inB) {
          if (u.team === me.team || Math.hypot(u.x - me.x, u.y - me.y) < 300) alpha = u.team === me.team ? 0.6 : 0.5;
          else alpha = 0;
        }
      }
      if (alpha <= 0) continue;
      drawn.push(u);
      items.push({ y: u.y, draw: () => {
        at(u.x, u.y - u.z);
        ctx.globalAlpha = alpha;
        if (u.kind === "hero") drawHero(ctx, u, rt);
        else if (u.kind === "minion") drawMinion(ctx, u, rt);
        else drawMonster(ctx, u, rt);
        ctx.globalAlpha = 1;
      } });
    }
  }
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.draw();

  // air fx
  for (const f of game.fx) {
    if (f.layer !== "a") continue;
    at(f.x, f.y);
    f.draw(ctx, f.t / f.dur, f);
  }
  // projectiles
  for (const p of game.projs) {
    if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
    at(p.x, p.y);
    ctx.translate(0, -34);
    ctx.globalCompositeOperation = "lighter";
    const ang = Math.atan2(p.vy * TILT, p.vx);
    if (p.kind === "arrow") {
      ctx.rotate(ang);
      const g1 = ctx.createLinearGradient(-70, 0, 14, 0);
      g1.addColorStop(0, "rgba(255,255,255,0)");
      g1.addColorStop(1, p.color);
      ctx.fillStyle = g1;
      ctx.fillRect(-70, -3.5, 84, 7);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(8, -7);
      ctx.lineTo(8, 7);
      ctx.fill();
    } else if (p.kind === "bolt") {
      ctx.rotate(ang);
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 20;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, 34, -1.1, 1.1);
      ctx.arc(-14, 0, 30, 1.0, -1.0, true);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(8, 0, 16, -0.9, 0.9);
      ctx.arc(2, 0, 14, 0.8, -0.8, true);
      ctx.fill();
    } else if (p.kind === "blade") {
      ctx.rotate(rt * 14);
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 16;
      ctx.fillStyle = p.color;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.ellipse(14, 0, 16, 6, 0, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, 7);
      ctx.fill();
    } else {
      const s = p.kind === "tower" ? 15 : 10;
      const g1 = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 2.2);
      g1.addColorStop(0, "#fff");
      g1.addColorStop(0.3, p.color);
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g1;
      ctx.beginPath();
      ctx.arc(0, 0, s * 2.2, 0, 7);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }
  // particles
  for (const p of game.parts) {
    if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
    const k = p.life / p.max;
    at(p.x, p.y);
    ctx.globalAlpha = Math.min(1, k * 1.5);
    ctx.globalCompositeOperation = p.add ? "lighter" : "source-over";
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, -p.z, p.size * (0.4 + k * 0.6), 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";

  // bars
  for (const u of drawn) {
    at(u.x, u.y - u.z);
    if (u.kind === "hero") {
      drawHeroBar(ctx, u, u.team === me.team, u.level >= MAX_LEVEL ? 1 : u.xp / xpNeed(u.level));
    } else if (u.kind === "minion") {
      ctx.translate(0, 0);
      drawSmallBar(ctx, u, 42, -78, u.team === me.team ? "#6ec6ff" : "#ff7a6a", u.team === me.team ? "#2a74d8" : "#c02a2a");
    } else if (u.kind === "monster") {
      if (u.hp < u.maxHp) drawSmallBar(ctx, u, u.big ? 78 : 56, u.big ? -110 : -78, "#ffd86a", "#d88a1a");
    } else if (u.kind === "tower") {
      drawSmallBar(ctx, u, 130, -318, u.team === me.team ? "#6ec6ff" : "#ff7a6a", u.team === me.team ? "#2a74d8" : "#c02a2a");
    } else if (u.kind === "crystal") {
      drawSmallBar(ctx, u, 170, -250, u.team === me.team ? "#6ec6ff" : "#ff7a6a", u.team === me.team ? "#2a74d8" : "#c02a2a");
    }
  }
  // floating texts
  for (const t of game.texts) {
    const k = t.t / t.life;
    at(t.x, t.y);
    const pop = k < 0.15 ? 0.6 + k * 4 : 1;
    ctx.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
    ctx.font = `900 ${t.size * pop}px 'Noto Sans TC',system-ui,sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(20,10,0,0.9)";
    const yy = -86 - k * 56;
    ctx.strokeText(t.text, 0, yy);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, 0, yy);
  }
  ctx.globalAlpha = 1;

  // ---------- post ----------
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // pollen / fireflies
  ctx.globalCompositeOperation = "lighter";
  for (const p of c.pollen) {
    const px = (((p.x * w + rt * p.vx - cx * z * 0.35) % w) + w) % w;
    const py = (((p.y * h + rt * p.vy - cy * z * 0.2) % h) + h) % h;
    const a = 0.25 + 0.35 * Math.sin(rt * 1.5 + p.p);
    const g1 = ctx.createRadialGradient(px, py, 0, px, py, p.s * 4);
    g1.addColorStop(0, `rgba(255,248,170,${a})`);
    g1.addColorStop(1, "rgba(255,248,170,0)");
    ctx.fillStyle = g1;
    ctx.fillRect(px - p.s * 4, py - p.s * 4, p.s * 8, p.s * 8);
  }
  ctx.globalCompositeOperation = "soft-light";
  const lg = ctx.createLinearGradient(0, 0, w, h);
  lg.addColorStop(0, "rgba(255,236,170,0.32)");
  lg.addColorStop(0.55, "rgba(255,255,255,0)");
  lg.addColorStop(1, "rgba(40,60,140,0.3)");
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
  if (c.vw !== w || c.vh !== h) {
    const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.78);
    vg.addColorStop(0, "rgba(4,16,16,0)");
    vg.addColorStop(1, "rgba(4,14,20,0.55)");
    c.vignette = vg;
    c.vw = w;
    c.vh = h;
  }
  ctx.fillStyle = c.vignette!;
  ctx.fillRect(0, 0, w, h);
  if (me.alive && me.hp / me.maxHp < 0.3 && game.phase === "playing") {
    const a = 0.25 + 0.15 * Math.sin(rt * 6);
    const rg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.7);
    rg.addColorStop(0, "rgba(255,0,0,0)");
    rg.addColorStop(1, `rgba(220,0,0,${a})`);
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
  }
}

type AtFn = (x: number, y: number, s?: number) => void;

function orb(g: CanvasRenderingContext2D, rt: number, color: string, size: number, seed: number) {
  const bob = Math.sin(rt * 2 + seed) * 5;
  const wdt = 0.55 + 0.45 * Math.abs(Math.cos(rt * 1.4 + seed));
  g.save();
  g.translate(0, bob);
  g.globalCompositeOperation = "lighter";
  const gl = g.createRadialGradient(0, 0, 0, 0, 0, size * 3);
  gl.addColorStop(0, color);
  gl.addColorStop(1, "rgba(0,0,0,0)");
  g.globalAlpha = 0.65 + 0.2 * Math.sin(rt * 3);
  g.fillStyle = gl;
  g.beginPath();
  g.arc(0, 0, size * 3, 0, 7);
  g.fill();
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
  const s = size;
  g.fillStyle = color;
  g.strokeStyle = "rgba(255,255,255,0.9)";
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(0, -s * 1.5);
  g.lineTo(s * 0.8 * wdt, 0);
  g.lineTo(0, s * 1.5);
  g.lineTo(-s * 0.8 * wdt, 0);
  g.closePath();
  g.fill();
  g.stroke();
  const lt = g.createLinearGradient(-s, -s, s, s);
  lt.addColorStop(0, "rgba(255,255,255,0.85)");
  lt.addColorStop(0.5, "rgba(255,255,255,0.05)");
  lt.addColorStop(1, "rgba(0,0,0,0.35)");
  g.fillStyle = lt;
  g.fill();
  g.beginPath();
  g.moveTo(0, -s * 1.5);
  g.lineTo(0, s * 1.5);
  g.moveTo(-s * 0.8 * wdt, 0);
  g.lineTo(s * 0.8 * wdt, 0);
  g.strokeStyle = "rgba(255,255,255,0.45)";
  g.stroke();
  g.restore();
}

function drawTowerEnt(ctx: CanvasRenderingContext2D, at: AtFn, u: Unit, rt: number, spr: ReturnType<typeof getArt>["tower"][number]) {
  at(u.x, u.y);
  const col = u.team === 0 ? "#52d0ff" : "#ff5a5a";
  if (!u.alive) {
    ctx.globalAlpha = 0.95;
    const art = getArt();
    blit(ctx, art.rock[1], -26, 8, 0.55);
    blit(ctx, art.rock[0], 34, 14, 0.4);
    blit(ctx, art.rock[2], 4, 22, 0.35);
    ctx.globalAlpha = 1;
    return;
  }
  blit(ctx, spr, 0, 0, 1);
  if (u.hurt > 0) {
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = Math.min(0.3, u.hurt * 2);
    blit(ctx, spr, 0, 0, 1);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
  ctx.save();
  ctx.translate(0, -292);
  orb(ctx, rt, col, 17, u.id);
  ctx.restore();
  if (u.invuln) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.3 + 0.1 * Math.sin(rt * 3);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, -140, 120, 190, 0, 0, 7);
    ctx.stroke();
    const g1 = ctx.createRadialGradient(0, -140, 30, 0, -140, 190);
    g1.addColorStop(0, "rgba(255,255,255,0)");
    g1.addColorStop(1, col);
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = g1;
    ctx.fill();
    ctx.restore();
  }
}

function drawCrystalEnt(ctx: CanvasRenderingContext2D, at: AtFn, u: Unit, rt: number, spr: ReturnType<typeof getArt>["nexus"][number]) {
  at(u.x, u.y);
  const col = u.team === 0 ? "#52d0ff" : "#ff5a5a";
  blit(ctx, spr, 0, 0, 1);
  if (!u.alive) return;
  ctx.save();
  ctx.translate(0, -190);
  ctx.scale(2.1, 2.1);
  ctx.translate(0, -12);
  orb(ctx, rt, col, 22, u.id);
  ctx.restore();
  // orbiting rings
  ctx.save();
  ctx.translate(0, -210);
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = col;
  ctx.lineWidth = 4;
  ctx.shadowColor = col;
  ctx.shadowBlur = 16;
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 90, 24, 0, rt * 2, rt * 2 + 4.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 70, 70 * 0.6, 0.6, -rt * 2.6, -rt * 2.6 + 3.6);
  ctx.stroke();
  ctx.restore();
  if (u.hurt > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = Math.min(0.35, u.hurt * 2);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(0, -200, 70, 100, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  if (u.invuln) {
    ctx.save();
    const g1 = ctx.createRadialGradient(0, -190, 20, 0, -190, 170);
    g1.addColorStop(0, "rgba(255,255,255,0)");
    g1.addColorStop(0.75, col);
    g1.addColorStop(1, "rgba(255,255,255,0.6)");
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.2 + 0.06 * Math.sin(rt * 3);
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.ellipse(0, -170, 150, 180, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  }
}
