import type { Unit } from "./types";

export function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  if (k < 0) {
    r *= 1 + k;
    g *= 1 + k;
    b *= 1 + k;
  } else {
    r += (255 - r) * k;
    g += (255 - g) * k;
    b += (255 - b) * k;
  }
  return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
}

function grad(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  return gr;
}

function groundShadow(g: CanvasRenderingContext2D, rx: number, ry: number, a = 0.35) {
  g.fillStyle = `rgba(0,16,6,${a})`;
  g.beginPath();
  g.ellipse(0, 2, rx, ry, 0, 0, 7);
  g.fill();
}

function flame(g: CanvasRenderingContext2D, color: string, t: number, n: number, spread: number, height: number, size: number, seed: number) {
  g.save();
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const k = (t * 0.9 + i / n + seed * 0.13) % 1;
    const a = i * 2.4 + t * 1.6 + seed;
    const x = Math.cos(a) * (spread + 6 * Math.sin(i * 1.7));
    const y = -8 - k * height;
    const s = (1 - k) * size + 2.5;
    g.save();
    g.translate(x, y);
    g.scale(1, 1.9);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, s);
    gr.addColorStop(0, "rgba(255,255,255,0.85)");
    gr.addColorStop(0.35, color);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = (1 - k) * 0.85;
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, s, 0, 7);
    g.fill();
    g.restore();
  }
  g.restore();
}

function weapon(g: CanvasRenderingContext2D, kind: string, glow: string, sub: string, t: number) {
  g.lineCap = "round";
  switch (kind) {
    case "sword": {
      g.save();
      g.shadowColor = glow;
      g.shadowBlur = 12;
      g.fillStyle = grad(g, 0, -4, 0, 4, [[0, "#ffffff"], [1, "#a8c4dc"]]);
      g.beginPath();
      g.moveTo(-6, -2.6);
      g.lineTo(52, -3.4);
      g.quadraticCurveTo(66, -1, 70, 2);
      g.lineTo(-6, 3);
      g.closePath();
      g.fill();
      g.restore();
      g.strokeStyle = glow;
      g.globalAlpha = 0.7;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(62, 0);
      g.stroke();
      g.globalAlpha = 1;
      g.fillStyle = "#d9b45a";
      g.fillRect(-1, -8, 5, 16);
      g.fillStyle = "#2a2f44";
      g.fillRect(-14, -3, 13, 6);
      break;
    }
    case "spear": {
      g.strokeStyle = "#5a3a22";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(-18, 0);
      g.lineTo(62, 0);
      g.stroke();
      g.save();
      g.shadowColor = glow;
      g.shadowBlur = 10;
      g.fillStyle = grad(g, 60, -9, 60, 9, [[0, "#fff"], [1, sub]]);
      g.beginPath();
      g.moveTo(58, -8);
      g.lineTo(88, 0);
      g.lineTo(58, 8);
      g.quadraticCurveTo(64, 0, 58, -8);
      g.fill();
      g.restore();
      g.fillStyle = glow;
      g.fillRect(52, -3, 6, 6);
      break;
    }
    case "staff": {
      g.strokeStyle = "#7a5a32";
      g.lineWidth = 3.6;
      g.beginPath();
      g.moveTo(-20, 0);
      g.lineTo(52, 0);
      g.stroke();
      g.strokeStyle = "#e6c870";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(58, 0, 9, 0.6, Math.PI * 2 - 0.6);
      g.stroke();
      g.save();
      g.shadowColor = glow;
      g.shadowBlur = 18;
      const pul = 6.5 + Math.sin(t * 4) * 1.2;
      const gr = g.createRadialGradient(58, 0, 0, 58, 0, pul);
      gr.addColorStop(0, "#fff");
      gr.addColorStop(0.5, glow);
      gr.addColorStop(1, sub);
      g.fillStyle = gr;
      g.beginPath();
      g.arc(58, 0, pul, 0, 7);
      g.fill();
      g.restore();
      break;
    }
    case "bow": {
      g.save();
      g.shadowColor = glow;
      g.shadowBlur = 6;
      g.strokeStyle = "#d7a84a";
      g.lineWidth = 4;
      g.beginPath();
      g.arc(18, 0, 34, -1.15, 1.15);
      g.stroke();
      g.restore();
      g.strokeStyle = "rgba(255,255,255,0.8)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(18 + Math.cos(-1.15) * 34, Math.sin(-1.15) * 34);
      g.lineTo(18 + Math.cos(1.15) * 34 - 8, Math.sin(1.15) * 34 * 0.0);
      g.lineTo(18 + Math.cos(1.15) * 34, Math.sin(1.15) * 34);
      g.stroke();
      g.strokeStyle = "#e9e2c8";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-8, 0);
      g.lineTo(34, 0);
      g.stroke();
      g.fillStyle = glow;
      g.beginPath();
      g.moveTo(34, -4);
      g.lineTo(44, 0);
      g.lineTo(34, 4);
      g.fill();
      break;
    }
    case "dagger": {
      for (const o of [-6, 6]) {
        g.save();
        g.translate(0, o);
        g.shadowColor = glow;
        g.shadowBlur = 8;
        g.fillStyle = grad(g, 0, -3, 0, 3, [[0, "#fff"], [1, "#a8a8b8"]]);
        g.beginPath();
        g.moveTo(-2, -3);
        g.lineTo(26, -1);
        g.lineTo(34, 1);
        g.lineTo(-2, 3);
        g.fill();
        g.restore();
        g.fillStyle = "#3a2228";
        g.fillRect(-9, o < 0 ? -9 : -3, 8, 6);
      }
      break;
    }
    case "hammer": {
      g.strokeStyle = "#5a3a22";
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(-16, 0);
      g.lineTo(46, 0);
      g.stroke();
      g.fillStyle = grad(g, 44, -16, 44, 16, [[0, "#d9d9d9"], [0.5, "#8d93a0"], [1, "#4a5060"]]);
      g.strokeStyle = "#232834";
      g.lineWidth = 1.6;
      g.beginPath();
      g.roundRect(40, -17, 30, 34, 6);
      g.fill();
      g.stroke();
      g.fillStyle = glow;
      g.globalAlpha = 0.8;
      g.fillRect(52, -5, 6, 10);
      g.globalAlpha = 1;
      break;
    }
  }
}

export function drawHero(g: CanvasRenderingContext2D, u: Unit, t: number) {
  const d = u.hero!;
  const c = d.col;
  const f = u.face;
  const moving = u.moving;
  const ph = u.walk;
  const bob = moving ? Math.abs(Math.sin(ph)) * 3 : Math.sin(t * 2.2 + u.id) * 1.2;
  const atk = u.swing > 0 ? 1 - u.swing / 0.32 : -1;
  const sway = Math.sin(t * 4 + u.id) * 2.5;
  const dark = shade(c.main, -0.45);
  const longHair = d.role === "mage" || d.role === "support" || d.id === "ao" || d.id === "jin";

  g.save();
  g.scale(1.14, 1.14);
  groundShadow(g, 27, 9);
  flame(g, c.glow, t, d.id === "jin" ? 11 : 6, 20, 82, d.id === "jin" ? 15 : 9, u.id);

  // back hair + cape
  g.save();
  g.translate(0, -bob);
  const trail = moving ? -f * 12 : 0;
  g.fillStyle = grad(g, 0, -64, 0, -6, [[0, shade(c.sub, -0.35)], [1, shade(c.main, -0.5)]]);
  g.beginPath();
  g.moveTo(-13, -64);
  g.lineTo(13, -64);
  g.quadraticCurveTo(18 + trail * 0.6, -36, 14 + trail + sway, -8);
  g.quadraticCurveTo(trail * 0.5 + sway, -2, -14 + trail + sway, -9);
  g.quadraticCurveTo(-18 + trail * 0.6, -38, -13, -64);
  g.fill();
  g.strokeStyle = "rgba(0,0,0,0.35)";
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();

  // legs
  for (const s of [-1, 1]) {
    const sw = moving ? Math.sin(ph + (s > 0 ? 0 : Math.PI)) : 0;
    const lift = moving ? Math.max(0, sw) * 5 : 0;
    const lx = s * 8 + sw * 4 * f;
    g.fillStyle = grad(g, lx - 6, 0, lx + 6, 0, [[0, shade(c.main, -0.1)], [1, dark]]);
    g.beginPath();
    g.roundRect(lx - 6, -34 - bob * 0.5, 12, 30 - lift, 5);
    g.fill();
    g.fillStyle = grad(g, 0, -10, 0, 0, [[0, shade(c.sub, -0.2)], [1, shade(c.sub, -0.6)]]);
    g.strokeStyle = "rgba(0,0,0,0.5)";
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(lx + f * 2.5, -3.5 - lift, 9, 5, 0, 0, 7);
    g.fill();
    g.stroke();
  }

  g.save();
  g.translate(0, -bob);

  const hy = -81;
  // back hair
  g.fillStyle = c.hair;
  g.strokeStyle = "rgba(0,0,0,0.4)";
  g.lineWidth = 1.2;
  if (longHair) {
    g.beginPath();
    g.moveTo(-17, hy - 4);
    g.quadraticCurveTo(-26 - sway, hy + 26, -15 - sway * 1.4, hy + 46);
    g.lineTo(-4, hy + 38);
    g.lineTo(6, hy + 48 + sway);
    g.quadraticCurveTo(24 + sway, hy + 26, 17, hy - 4);
    g.closePath();
    g.fill();
    g.stroke();
  } else {
    g.beginPath();
    g.ellipse(-f * 2, hy - 2, 17.5, 17, 0, 0, 7);
    g.fill();
    g.stroke();
  }
  // back arm
  g.strokeStyle = shade(c.main, -0.2);
  g.lineWidth = 8;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-f * 17, -60);
  g.lineTo(-f * 21, -44 + (moving ? Math.sin(ph) * 3 : 0));
  g.stroke();
  g.fillStyle = c.skin;
  g.beginPath();
  g.arc(-f * 21, -41 + (moving ? Math.sin(ph) * 3 : 0), 4.2, 0, 7);
  g.fill();

  // torso
  g.fillStyle = grad(g, -19, 0, 19, 0, [[0, shade(c.main, 0.22)], [0.55, c.main], [1, dark]]);
  g.strokeStyle = "rgba(0,0,0,0.55)";
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-19, -63);
  g.quadraticCurveTo(0, -69, 19, -63);
  g.lineTo(15, -32);
  g.quadraticCurveTo(0, -28, -15, -32);
  g.closePath();
  g.fill();
  g.stroke();
  // chest trim
  g.strokeStyle = shade(c.sub, 0.1);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-12, -62);
  g.lineTo(0, -46);
  g.lineTo(12, -62);
  g.stroke();
  g.save();
  g.shadowColor = c.glow;
  g.shadowBlur = 8;
  g.fillStyle = c.glow;
  g.beginPath();
  g.moveTo(0, -56);
  g.lineTo(4, -49);
  g.lineTo(0, -42);
  g.lineTo(-4, -49);
  g.fill();
  g.restore();
  // belt
  g.fillStyle = "#d8b45a";
  g.fillRect(-15, -36, 30, 5);
  g.fillStyle = "#fff3c0";
  g.fillRect(-3, -37, 6, 7);
  // pauldrons
  for (const s of [-1, 1]) {
    const pg = g.createRadialGradient(s * 19 - 2, -66, 1, s * 19, -63, 10);
    pg.addColorStop(0, shade(c.sub, 0.5));
    pg.addColorStop(1, shade(c.sub, -0.4));
    g.fillStyle = pg;
    g.strokeStyle = "rgba(0,0,0,0.5)";
    g.beginPath();
    g.arc(s * 19, -63, 8.5, 0, 7);
    g.fill();
    g.stroke();
  }

  // head
  // face
  g.fillStyle = grad(g, 0, hy - 14, 0, hy + 14, [[0, shade(c.skin, 0.1)], [1, shade(c.skin, -0.12)]]);
  g.beginPath();
  g.ellipse(0, hy, 14, 14.5, 0, 0, 7);
  g.fill();
  g.strokeStyle = "rgba(60,30,20,0.35)";
  g.stroke();
  // blush
  g.fillStyle = "rgba(255,120,120,0.22)";
  g.beginPath();
  g.ellipse(f * 3 - 8, hy + 5, 3.4, 2, 0, 0, 7);
  g.ellipse(f * 3 + 8, hy + 5, 3.4, 2, 0, 0, 7);
  g.fill();
  // eyes
  for (const ex of [-5.5, 4.5]) {
    const x = f * 3 + ex;
    g.fillStyle = "#fff";
    g.beginPath();
    g.ellipse(x, hy + 0.5, 3.1, 3.9, 0, 0, 7);
    g.fill();
    g.fillStyle = shade(c.glow, -0.25);
    g.beginPath();
    g.ellipse(x + f * 0.8, hy + 1, 2.1, 3.1, 0, 0, 7);
    g.fill();
    g.fillStyle = "#101820";
    g.beginPath();
    g.arc(x + f * 0.8, hy + 1.2, 1.2, 0, 7);
    g.fill();
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(x + f * 0.2, hy - 0.8, 0.9, 0, 7);
    g.fill();
    g.strokeStyle = "rgba(30,20,20,0.8)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x - 3.2, hy - 4.2 + (d.role === "warrior" || d.role === "assassin" ? (ex < 0 ? 0.6 : -0.6) : 0));
    g.lineTo(x + 3.2, hy - 4.6);
    g.stroke();
  }
  // mouth
  g.strokeStyle = "rgba(120,50,50,0.7)";
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(f * 3, hy + 8, 2.4, 0.2, Math.PI - 0.2);
  g.stroke();

  // fringe
  g.fillStyle = grad(g, 0, hy - 18, 0, hy, [[0, shade(c.hair, 0.2)], [1, c.hair]]);
  g.strokeStyle = "rgba(0,0,0,0.4)";
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-16, hy + 1);
  g.quadraticCurveTo(-18, hy - 20, 0, hy - 19);
  g.quadraticCurveTo(18, hy - 20, 16, hy + 1);
  g.lineTo(11, hy - 7);
  g.lineTo(6, hy - 1);
  g.lineTo(0, hy - 9);
  g.lineTo(-6, hy - 1);
  g.lineTo(-11, hy - 8);
  g.closePath();
  g.fill();
  g.stroke();

  // accessories
  switch (d.id) {
    case "jin":
      g.fillStyle = shade(c.hair, 0);
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(-12 + i * 8, hy - 17);
        g.lineTo(-8 + i * 8 + (i - 1.5) * 3, hy - 30 - (i % 2) * 5);
        g.lineTo(-4 + i * 8, hy - 17);
        g.fill();
      }
      g.fillStyle = c.sub;
      g.fillRect(-15, hy - 10, 30, 3.5);
      break;
    case "chan":
    case "gu": {
      g.save();
      g.shadowColor = c.glow;
      g.shadowBlur = 8;
      g.fillStyle = "#ffe9a0";
      g.beginPath();
      g.arc(-8, hy - 19, 6.5, 0.4, Math.PI * 2 - 0.4);
      g.arc(-6, hy - 19, 5, Math.PI * 2 - 0.5, 0.5, true);
      g.fill();
      g.restore();
      if (d.id === "gu") {
        g.fillStyle = "#e6c25a";
        g.beginPath();
        g.moveTo(-14, hy - 1);
        g.lineTo(14, hy - 1);
        g.lineTo(11, hy + 6);
        g.quadraticCurveTo(0, hy + 10, -11, hy + 6);
        g.fill();
      }
      break;
    }
    case "yu":
      g.fillStyle = "#c8323a";
      g.fillRect(-15, hy - 11, 30, 4.5);
      g.fillRect(f > 0 ? -22 : 15, hy - 10, 8, 3);
      g.fillStyle = "#c9c9c0";
      g.beginPath();
      g.moveTo(-10, hy + 8);
      g.quadraticCurveTo(0, hy + 20, 10, hy + 8);
      g.quadraticCurveTo(0, hy + 12, -10, hy + 8);
      g.fill();
      break;
    case "lian": {
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 2 ? "#ffd1e6" : "#ff9ec5";
        g.beginPath();
        g.ellipse(9 + Math.cos(i * 1.05) * 6, hy - 16 + Math.sin(i * 1.05) * 6, 4.5, 2.6, i * 1.05, 0, 7);
        g.fill();
      }
      g.fillStyle = "#ffe27a";
      g.beginPath();
      g.arc(9, hy - 16, 2.4, 0, 7);
      g.fill();
      break;
    }
    case "pan":
      g.fillStyle = "#b8b8b8";
      g.fillRect(-15, hy - 11, 30, 4);
      g.fillStyle = c.hair;
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.moveTo(-10 + i * 9, hy - 18);
        g.lineTo(-6 + i * 9 + (i - 1) * 3, hy - 31);
        g.lineTo(-1 + i * 9, hy - 18);
        g.fill();
      }
      break;
    case "mo":
      g.fillStyle = "#1c0e14";
      g.beginPath();
      g.moveTo(-18, hy + 2);
      g.quadraticCurveTo(-20, hy - 24, 0, hy - 24);
      g.quadraticCurveTo(20, hy - 24, 18, hy + 2);
      g.lineTo(14, hy - 6);
      g.lineTo(-14, hy - 6);
      g.fill();
      g.fillStyle = "#8e1c2c";
      g.beginPath();
      g.moveTo(-14, hy + 3);
      g.lineTo(14, hy + 3);
      g.quadraticCurveTo(12, hy + 15, 0, hy + 16);
      g.quadraticCurveTo(-12, hy + 15, -14, hy + 3);
      g.fill();
      break;
    case "bai":
      g.fillStyle = "#3a1018";
      g.beginPath();
      g.moveTo(-17, hy - 2);
      g.quadraticCurveTo(-19, hy - 20, 0, hy - 21);
      g.quadraticCurveTo(19, hy - 20, 17, hy - 2);
      g.lineTo(-17, hy - 2);
      g.fill();
      g.fillStyle = "#d8d0c0";
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(s * 13, hy - 14);
        g.quadraticCurveTo(s * 26, hy - 20, s * 22, hy - 36);
        g.quadraticCurveTo(s * 17, hy - 24, s * 8, hy - 18);
        g.fill();
      }
      g.save();
      g.shadowColor = c.glow;
      g.shadowBlur = 8;
      g.fillStyle = c.glow;
      g.beginPath();
      g.arc(0, hy - 14, 3.2, 0, 7);
      g.fill();
      g.restore();
      break;
    case "ao":
      g.fillStyle = "#f2e7c8";
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(s * 9, hy - 16);
        g.quadraticCurveTo(s * 20, hy - 22, s * 16, hy - 34);
        g.quadraticCurveTo(s * 11, hy - 26, s * 5, hy - 17);
        g.fill();
      }
      break;
    case "tie":
      g.fillStyle = grad(g, -16, 0, 16, 0, [[0, "#6a6a82"], [1, "#2a2a3a"]]);
      g.beginPath();
      g.moveTo(-17, hy + 1);
      g.quadraticCurveTo(-18, hy - 22, 0, hy - 22);
      g.quadraticCurveTo(18, hy - 22, 17, hy + 1);
      g.lineTo(-17, hy + 1);
      g.fill();
      g.fillStyle = "#b06bff";
      g.fillRect(-12, hy - 6, 24, 3);
      g.fillStyle = "#4a4a62";
      g.beginPath();
      g.moveTo(-2, hy - 22);
      g.lineTo(0, hy - 34);
      g.lineTo(2, hy - 22);
      g.fill();
      break;
  }
  g.restore();

  // weapon arm
  g.save();
  g.translate(0, -bob);
  const base = d.weapon === "bow" ? -0.15 : d.weapon === "staff" ? -1.35 : -0.95;
  const th = atk >= 0 ? base + Math.sin(atk * Math.PI * 0.9) * 1.9 + atk * 0.4 : base + Math.sin(t * 2 + u.id) * 0.05;
  const hx = f * (24 + (atk >= 0 ? Math.sin(atk * Math.PI) * 9 : 0));
  const hyy = -44 + (moving ? Math.sin(ph) * 2 : 0);
  g.strokeStyle = shade(c.main, -0.1);
  g.lineWidth = 8;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(f * 17, -60);
  g.lineTo(hx, hyy);
  g.stroke();
  g.save();
  g.translate(hx, hyy);
  g.scale(f, 1);
  g.rotate(th);
  weapon(g, d.weapon, c.glow, c.sub, t);
  g.restore();
  g.fillStyle = c.skin;
  g.beginPath();
  g.arc(hx, hyy, 4.4, 0, 7);
  g.fill();
  g.restore();

  // status
  if (u.shield > 0) {
    g.save();
    g.translate(0, -44);
    const sg = g.createRadialGradient(0, 0, 20, 0, 0, 58);
    sg.addColorStop(0, "rgba(180,240,255,0)");
    sg.addColorStop(0.8, "rgba(160,230,255,0.28)");
    sg.addColorStop(1, "rgba(210,250,255,0.75)");
    g.fillStyle = sg;
    g.beginPath();
    g.ellipse(0, 0, 44, 58, 0, 0, 7);
    g.fill();
    g.restore();
  }
  if (u.stun > 0) {
    for (let i = 0; i < 3; i++) {
      const a = t * 6 + i * 2.09;
      g.fillStyle = "#ffe14a";
      g.save();
      g.translate(Math.cos(a) * 18, -112 + Math.sin(a) * 5);
      g.rotate(a);
      g.beginPath();
      for (let k = 0; k < 5; k++) {
        const aa = (k * 4 * Math.PI) / 5;
        g.lineTo(Math.cos(aa) * 5, Math.sin(aa) * 5);
      }
      g.fill();
      g.restore();
    }
  }
  if (u.hurt > 0) {
    g.globalCompositeOperation = "lighter";
    g.fillStyle = `rgba(255,255,255,${Math.min(0.35, u.hurt * 2)})`;
    g.beginPath();
    g.ellipse(0, -44, 22, 46, 0, 0, 7);
    g.fill();
    g.globalCompositeOperation = "source-over";
  }
  g.restore();
}

export function drawMinion(g: CanvasRenderingContext2D, u: Unit, t: number) {
  const blue = u.team === 0;
  const main = blue ? "#2f7be0" : "#d8384a";
  const light = blue ? "#8cc4ff" : "#ff9a9a";
  const f = u.face;
  const ph = u.walk;
  const bob = u.moving ? Math.abs(Math.sin(ph)) * 2.4 : Math.sin(t * 2 + u.id) * 0.8;
  const atk = u.swing > 0 ? 1 - u.swing / 0.3 : -1;
  g.save();
  g.scale(1.05, 1.05);
  groundShadow(g, 16, 5.5, 0.32);
  for (const s of [-1, 1]) {
    const sw = u.moving ? Math.sin(ph + (s > 0 ? 0 : Math.PI)) : 0;
    g.fillStyle = "#35302e";
    g.beginPath();
    g.roundRect(s * 5 - 3.5 + sw * 2 * f, -16 - bob * 0.5, 7, 15, 3);
    g.fill();
  }
  g.translate(0, -bob);
  // body
  g.fillStyle = grad(g, -11, 0, 11, 0, [[0, light], [0.4, main], [1, shade(main, -0.5)]]);
  g.strokeStyle = "rgba(0,0,0,0.5)";
  g.lineWidth = 1.2;
  g.beginPath();
  g.roundRect(-11, -37, 22, 24, 8);
  g.fill();
  g.stroke();
  g.fillStyle = "#e6c25a";
  g.fillRect(-11, -20, 22, 3);
  // head
  g.fillStyle = "#f3d5b8";
  g.beginPath();
  g.arc(0, -46, 10.5, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = "#1c1c28";
  for (const ex of [-4, 4]) {
    g.beginPath();
    g.ellipse(f * 2 + ex, -46, 1.6, 2.4, 0, 0, 7);
    g.fill();
  }
  if (u.ranged) {
    // wizard hat
    g.fillStyle = grad(g, -12, 0, 12, 0, [[0, light], [1, shade(main, -0.4)]]);
    g.beginPath();
    g.moveTo(-14, -52);
    g.quadraticCurveTo(0, -56, 14, -52);
    g.lineTo(f * 6 + 2, -76);
    g.closePath();
    g.fill();
    g.stroke();
    // staff
    g.save();
    g.translate(f * 13, -28);
    g.rotate(atk >= 0 ? -0.8 + atk * 1.2 : -0.3);
    g.strokeStyle = "#7a5a32";
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(0, 8);
    g.lineTo(0, -26);
    g.stroke();
    g.shadowColor = light;
    g.shadowBlur = 10;
    g.fillStyle = light;
    g.beginPath();
    g.arc(0, -28, 4.4, 0, 7);
    g.fill();
    g.restore();
  } else {
    // helmet
    g.fillStyle = grad(g, -11, -58, 11, -40, [[0, "#d7dbe2"], [1, "#6a7280"]]);
    g.beginPath();
    g.moveTo(-11.5, -45);
    g.quadraticCurveTo(-12, -60, 0, -60);
    g.quadraticCurveTo(12, -60, 11.5, -45);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = main;
    g.fillRect(-1.5, -64, 3, 8);
    // shield
    g.fillStyle = grad(g, -7, -34, 7, -14, [[0, light], [1, shade(main, -0.35)]]);
    g.beginPath();
    g.roundRect(-f * 13 - 7, -35, 14, 20, 5);
    g.fill();
    g.stroke();
    // sword
    g.save();
    g.translate(f * 12, -26);
    g.rotate(atk >= 0 ? -1.3 + atk * 2.4 : -0.9);
    g.scale(f, 1);
    g.fillStyle = "#e8eef6";
    g.beginPath();
    g.moveTo(0, -2);
    g.lineTo(24, -1);
    g.lineTo(28, 0.5);
    g.lineTo(0, 2);
    g.fill();
    g.fillStyle = "#c9a24a";
    g.fillRect(-1, -4.5, 3, 9);
    g.restore();
  }
  if (u.stun > 0) {
    g.fillStyle = "#ffe14a";
    g.font = "bold 12px sans-serif";
    g.fillText("✦", -5, -80);
  }
  if (u.hurt > 0) {
    g.globalCompositeOperation = "lighter";
    g.fillStyle = `rgba(255,255,255,${Math.min(0.4, u.hurt * 2.4)})`;
    g.beginPath();
    g.ellipse(0, -30, 13, 28, 0, 0, 7);
    g.fill();
    g.globalCompositeOperation = "source-over";
  }
  g.restore();
}

export function drawMonster(g: CanvasRenderingContext2D, u: Unit, t: number) {
  const s = u.big ? 1.55 : 1;
  const f = u.face;
  const bob = u.moving ? Math.abs(Math.sin(u.walk)) * 3 : Math.sin(t * 2 + u.id) * 1.2;
  const atk = u.swing > 0 ? 1 - u.swing / 0.3 : 0;
  g.save();
  g.scale(s, s);
  groundShadow(g, 30, 10, 0.4);
  if (u.mk === "wolf") {
    const body = grad(g, 0, -50, 0, 0, [[0, "#9aa4b4"], [1, "#4a5260"]]);
    g.translate(f * atk * 8, -bob);
    g.fillStyle = "#586070";
    for (const x of [-16, 12]) {
      g.beginPath();
      g.roundRect(x - 4, -18, 8, 18, 3);
      g.fill();
    }
    g.fillStyle = body;
    g.strokeStyle = "rgba(0,0,0,0.5)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(-2, -30, 28, 18, 0, 0, 7);
    g.fill();
    g.stroke();
    // tail
    g.beginPath();
    g.moveTo(-f * 24, -34);
    g.quadraticCurveTo(-f * 44, -44 + Math.sin(t * 5) * 4, -f * 40, -18);
    g.quadraticCurveTo(-f * 34, -34, -f * 24, -26);
    g.fill();
    // head
    g.beginPath();
    g.ellipse(f * 24, -40, 15, 13, 0, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = "#3a404c";
    g.beginPath();
    g.moveTo(f * 20, -50);
    g.lineTo(f * 17, -64);
    g.lineTo(f * 28, -52);
    g.fill();
    g.beginPath();
    g.moveTo(f * 30, -48);
    g.lineTo(f * 34, -62);
    g.lineTo(f * 38, -46);
    g.fill();
    g.fillStyle = "#e8eaf0";
    g.beginPath();
    g.ellipse(f * 36, -36, 7, 5, 0, 0, 7);
    g.fill();
    g.save();
    g.shadowColor = "#ffcc33";
    g.shadowBlur = 10;
    g.fillStyle = "#ffd84a";
    g.beginPath();
    g.ellipse(f * 26, -43, 3, 2.2, 0, 0, 7);
    g.fill();
    g.restore();
  } else if (u.mk === "golem") {
    g.translate(0, -bob * 0.5);
    const blocks: [number, number, number, number][] = [[-14, -2, 16, 14], [6, -2, 16, 14], [-22, -34, 44, 32], [-10, -58, 28, 24]];
    for (const [x, y, w, h] of blocks) {
      g.fillStyle = grad(g, x, y - h, x + w, y, [[0, "#b8bcb0"], [1, "#586058"]]);
      g.strokeStyle = "rgba(0,0,0,0.55)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.roundRect(x, y - h, w, h, 5);
      g.fill();
      g.stroke();
    }
    g.fillStyle = "rgba(100,170,60,0.7)";
    g.beginPath();
    g.ellipse(-4, -66, 12, 4, 0, 0, 7);
    g.fill();
    g.save();
    g.shadowColor = "#ff9a3a";
    g.shadowBlur = 10;
    g.fillStyle = "#ffb04a";
    g.fillRect(-8 + f * 2, -52, 6, 4);
    g.fillRect(4 + f * 2, -52, 6, 4);
    g.restore();
    g.fillStyle = grad(g, 0, 0, 0, 0, [[0, "#9a9e92"], [1, "#9a9e92"]]);
    g.save();
    g.translate(f * 28, -30 - atk * 10);
    g.beginPath();
    g.roundRect(-9, -9, 18, 18, 5);
    g.fillStyle = "#8c9086";
    g.fill();
    g.stroke();
    g.restore();
  } else {
    const fl = -34 - Math.sin(t * 2.4 + u.id) * 6 - bob;
    g.translate(0, fl);
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 3; i++) {
      const gr = g.createRadialGradient(-f * (10 + i * 12), 8 + i * 4, 0, -f * (10 + i * 12), 8 + i * 4, 16 - i * 3);
      gr.addColorStop(0, "rgba(120,200,255,0.55)");
      gr.addColorStop(1, "rgba(60,100,255,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.arc(-f * (10 + i * 12), 8 + i * 4, 16 - i * 3, 0, 7);
      g.fill();
    }
    g.globalCompositeOperation = "source-over";
    const bg = g.createRadialGradient(-5, -6, 2, 0, 0, 26);
    bg.addColorStop(0, "#e8fbff");
    bg.addColorStop(0.5, "#6ec8ff");
    bg.addColorStop(1, "#2a4cc0");
    g.fillStyle = bg;
    g.strokeStyle = "rgba(10,20,80,0.6)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(0, 0, 24, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = "#0a1430";
    for (const ex of [-8, 8]) {
      g.beginPath();
      g.ellipse(f * 3 + ex, -2, 3.2, 5, 0, 0, 7);
      g.fill();
    }
    g.fillStyle = "#fff";
    for (const ex of [-8, 8]) {
      g.beginPath();
      g.arc(f * 3 + ex - 0.8, -4, 1.3, 0, 7);
      g.fill();
    }
  }
  if (u.hurt > 0) {
    g.globalCompositeOperation = "lighter";
    g.fillStyle = `rgba(255,255,255,${Math.min(0.4, u.hurt * 2.4)})`;
    g.beginPath();
    g.ellipse(0, -30, 30, 28, 0, 0, 7);
    g.fill();
    g.globalCompositeOperation = "source-over";
  }
  g.restore();
}

// ---------- bars ----------
function bar(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, ratio: number, c1: string, c2: string, seg: number, shield = 0) {
  g.fillStyle = "rgba(6,10,18,0.82)";
  g.strokeStyle = "rgba(0,0,0,0.9)";
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(x - 1.5, y - 1.5, w + 3, h + 3, 3);
  g.fill();
  g.stroke();
  const fw = Math.max(0, Math.min(1, ratio)) * w;
  g.fillStyle = grad(g, 0, y, 0, y + h, [[0, c1], [1, c2]]);
  g.fillRect(x, y, fw, h);
  g.fillStyle = "rgba(255,255,255,0.28)";
  g.fillRect(x, y, fw, h * 0.35);
  if (shield > 0) {
    g.fillStyle = "rgba(235,250,255,0.92)";
    g.fillRect(x + fw, y, Math.min(w - fw, shield * w), h);
  }
  if (seg > 1) {
    g.fillStyle = "rgba(0,0,0,0.65)";
    for (let i = 1; i < seg; i++) g.fillRect(x + (w / seg) * i - 0.6, y, 1.2, h);
  }
}

export function drawHeroBar(g: CanvasRenderingContext2D, u: Unit, ally: boolean, xpRatio: number) {
  const w = 94;
  const x = -w / 2 + 8;
  const y = -150;
  const seg = Math.max(2, Math.ceil(u.maxHp / 700));
  if (u.isMe) bar(g, x, y, w, 9, u.hp / u.maxHp, "#9bff6a", "#36b83a", seg, u.shield / u.maxHp);
  else if (ally) bar(g, x, y, w, 9, u.hp / u.maxHp, "#8cf06a", "#34aa3a", seg, u.shield / u.maxHp);
  else bar(g, x, y, w, 9, u.hp / u.maxHp, "#ff6a5a", "#c01c28", seg, u.shield / u.maxHp);
  bar(g, x, y + 11.5, w, 4, xpRatio, "#58b8ff", "#2060d8", 1);
  // level badge
  g.save();
  g.translate(x - 8, y + 4);
  const bg = g.createRadialGradient(-2, -2, 1, 0, 0, 12);
  bg.addColorStop(0, "#3a4358");
  bg.addColorStop(1, "#0e121c");
  g.fillStyle = bg;
  g.strokeStyle = u.isMe ? "#ffd86a" : ally ? "#8be0ff" : "#ff8a8a";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(0, 0, 11.5, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = "#fff";
  g.font = "bold 13px 'Noto Sans TC',system-ui,sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(String(u.level), 0, 1);
  g.restore();
  if (u.isMe) {
    // rank crown
    g.save();
    g.translate(x - 26, y - 16);
    g.shadowColor = "#ffd24a";
    g.shadowBlur = 10;
    g.fillStyle = grad(g, -12, -12, 12, 12, [[0, "#fff6c8"], [0.5, "#ffc93a"], [1, "#b8761a"]]);
    g.strokeStyle = "#6a3a08";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-15, -4);
    g.lineTo(-8, 5);
    g.lineTo(0, 12);
    g.lineTo(8, 5);
    g.lineTo(15, -4);
    g.lineTo(9, -6);
    g.lineTo(0, -14);
    g.lineTo(-9, -6);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#6ad6ff";
    g.beginPath();
    g.moveTo(0, -8);
    g.lineTo(6, 0);
    g.lineTo(0, 8);
    g.lineTo(-6, 0);
    g.fill();
    g.restore();
  }
}

export function drawSmallBar(g: CanvasRenderingContext2D, u: Unit, w: number, y: number, c1: string, c2: string) {
  bar(g, -w / 2, y, w, w > 60 ? 8 : 5, u.hp / u.maxHp, c1, c2, w > 60 ? Math.ceil(u.maxHp / 1000) : 1);
}
