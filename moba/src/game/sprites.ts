// Procedural, cached art assets for the battlefield
export const S = 2;

export interface Spr {
  c: HTMLCanvasElement;
  ox: number;
  oy: number;
  w: number;
  h: number;
}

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

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  return c;
}

function mk(w: number, h: number, ox: number, oy: number, draw: (g: CanvasRenderingContext2D) => void): Spr {
  const c = canvas(w * S, h * S);
  const g = c.getContext("2d")!;
  g.scale(S, S);
  g.translate(ox, oy);
  draw(g);
  return { c, ox, oy, w, h };
}

export function blit(g: CanvasRenderingContext2D, s: Spr, x = 0, y = 0, k = 1) {
  g.drawImage(s.c, x - s.ox * k, y - s.oy * k, s.w * k, s.h * k);
}

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c: number[], a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// ---------- ground textures ----------
export function makeGrassTile(): HTMLCanvasElement {
  const N = 1024;
  const c = canvas(N, N);
  const g = c.getContext("2d")!;
  const r = rng(5);
  g.fillStyle = "#62a437";
  g.fillRect(0, 0, N, N);
  const wrap = (x: number, y: number, m: number, fn: (dx: number, dy: number) => void) => {
    const xs = [0];
    const ys = [0];
    if (x < m) xs.push(N);
    if (x > N - m) xs.push(-N);
    if (y < m) ys.push(N);
    if (y > N - m) ys.push(-N);
    for (const dx of xs) for (const dy of ys) fn(dx, dy);
  };
  const blobCols = [
    [38, 100, 40],
    [30, 84, 38],
    [150, 200, 70],
    [190, 215, 80],
    [96, 170, 60],
    [60, 140, 70],
  ];
  for (let i = 0; i < 130; i++) {
    const x = r() * N;
    const y = r() * N;
    const rad = 50 + r() * 170;
    const col = blobCols[Math.floor(r() * blobCols.length)];
    wrap(x, y, rad, (dx, dy) => {
      const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad);
      gr.addColorStop(0, rgb(col, 0.2));
      gr.addColorStop(1, rgb(col, 0));
      g.fillStyle = gr;
      g.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2);
    });
  }
  const pal = [
    [34, 96, 38],
    [52, 120, 40],
    [78, 150, 48],
    [118, 184, 64],
    [160, 210, 84],
    [200, 226, 100],
    [40, 110, 70],
  ];
  g.lineCap = "round";
  for (let i = 0; i < 19000; i++) {
    const x = r() * N;
    const y = r() * N;
    const len = 6 + r() * 15;
    const ang = -Math.PI / 2 + (r() - 0.5) * 1.0;
    const col = pal[Math.floor(Math.pow(r(), 1.2) * pal.length)];
    g.strokeStyle = rgb(col, 0.3 + r() * 0.5);
    g.lineWidth = 1 + r() * 1.6;
    wrap(x, y, 20, (dx, dy) => {
      g.beginPath();
      g.moveTo(x + dx, y + dy);
      g.quadraticCurveTo(x + dx + Math.cos(ang) * len * 0.5 + (r() - 0.5) * 3, y + dy + Math.sin(ang) * len * 0.5, x + dx + Math.cos(ang) * len, y + dy + Math.sin(ang) * len);
      g.stroke();
    });
  }
  // tiny dirt specks / clover
  for (let i = 0; i < 500; i++) {
    const x = r() * N;
    const y = r() * N;
    g.fillStyle = r() < 0.5 ? "rgba(120,100,50,0.18)" : "rgba(235,245,150,0.16)";
    g.beginPath();
    g.ellipse(x, y, 2 + r() * 3, 1 + r() * 2, 0, 0, 7);
    g.fill();
  }
  return c;
}

export function makeStoneTile(): HTMLCanvasElement {
  const N = 512;
  const c = canvas(N, N);
  const g = c.getContext("2d")!;
  const r = rng(11);
  g.fillStyle = "#6e6a58";
  g.fillRect(0, 0, N, N);
  const rows = 11;
  const rh = N / rows;
  for (let row = 0; row < rows; row++) {
    const n = 7 + Math.floor(r() * 3);
    const ws: number[] = [];
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const w = 0.7 + r() * 0.8;
      ws.push(w);
      sum += w;
    }
    let x = r() * N;
    for (let i = 0; i < n; i++) {
      const w = (ws[i] / sum) * N;
      const y = row * rh;
      for (const off of [-N, 0]) {
        const px = ((x % N) + N) % N + off;
        const base = 168 + Math.floor((r() - 0.5) * 22);
        const col = [base + 6, base, base - 20];
        g.fillStyle = rgb(col);
        const rad = 8;
        g.beginPath();
        g.roundRect(px + 2.5, y + 2.5, w - 5, rh - 5, rad);
        g.fill();
        const gr = g.createLinearGradient(px, y, px + w * 0.4, y + rh);
        gr.addColorStop(0, "rgba(255,255,230,0.34)");
        gr.addColorStop(0.5, "rgba(255,255,230,0)");
        gr.addColorStop(1, "rgba(30,25,10,0.28)");
        g.fillStyle = gr;
        g.fill();
        g.strokeStyle = "rgba(40,36,24,0.55)";
        g.lineWidth = 1.5;
        g.stroke();
        // specks
        for (let k = 0; k < 5; k++) {
          g.fillStyle = r() < 0.5 ? "rgba(255,255,230,0.13)" : "rgba(40,30,10,0.14)";
          g.beginPath();
          g.arc(px + 6 + r() * (w - 12), y + 6 + r() * (rh - 12), 1 + r() * 2.2, 0, 7);
          g.fill();
        }
        // moss
        if (r() < 0.22) {
          g.fillStyle = "rgba(90,150,50,0.32)";
          g.beginPath();
          g.ellipse(px + r() * w, y + rh - 4, 10 + r() * 14, 4 + r() * 3, 0, 0, 7);
          g.fill();
        }
      }
      x += w;
    }
  }
  return c;
}

export function makeBlob(col: number[]): HTMLCanvasElement {
  const c = canvas(256, 256);
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, rgb(col, 1));
  gr.addColorStop(0.5, rgb(col, 0.5));
  gr.addColorStop(1, rgb(col, 0));
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  return c;
}

// ---------- props ----------
function shadow(g: CanvasRenderingContext2D, x: number, y: number, rx: number, a = 0.4) {
  g.save();
  g.translate(x, y);
  g.scale(1, 0.32);
  const gr = g.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
  gr.addColorStop(0, `rgba(0,18,6,${a})`);
  gr.addColorStop(1, "rgba(0,18,6,0)");
  g.fillStyle = gr;
  g.fillRect(-rx, -rx, rx * 2, rx * 2);
  g.restore();
}

function drawTree(g: CanvasRenderingContext2D, v: number) {
  const r = rng(100 + v * 17);
  shadow(g, 14, 4, 84, 0.45);
  // trunk
  const tg = g.createLinearGradient(-14, 0, 14, 0);
  tg.addColorStop(0, "#5c4026");
  tg.addColorStop(0.5, "#8a6540");
  tg.addColorStop(1, "#3a2616");
  g.fillStyle = tg;
  g.beginPath();
  g.moveTo(-17, 4);
  g.quadraticCurveTo(-9, -8, -8, -40);
  g.lineTo(-6, -92);
  g.lineTo(6, -92);
  g.quadraticCurveTo(8, -30, 18, 4);
  g.quadraticCurveTo(0, 10, -17, 4);
  g.fill();
  g.strokeStyle = "rgba(30,15,5,0.5)";
  g.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.moveTo(-5 + i * 3, -2);
    g.lineTo(-4 + i * 2.5, -70);
    g.stroke();
  }
  if (v < 2) {
    const pal = v === 0 ? [[28, 88, 36], [56, 142, 50], [150, 214, 84]] : [[34, 98, 44], [70, 156, 58], [182, 224, 92]];
    const blobs = [
      [-36, -112, 40], [36, -114, 42], [0, -152, 46], [-22, -84, 36], [26, -86, 38], [0, -118, 50], [-54, -96, 28], [52, -100, 28], [-18, -168, 30], [22, -160, 30],
    ].map((b) => [b[0] + (r() - 0.5) * 8, b[1] + (r() - 0.5) * 8, b[2] * (0.92 + r() * 0.16)]);
    for (const [x, y, rad] of blobs) {
      const gr = g.createRadialGradient(x - rad * 0.35, y - rad * 0.45, rad * 0.1, x, y, rad);
      gr.addColorStop(0, rgb(pal[2]));
      gr.addColorStop(0.45, rgb(pal[1]));
      gr.addColorStop(1, rgb(pal[0]));
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, rad, 0, 7);
      g.fill();
      g.strokeStyle = "rgba(8,36,14,0.35)";
      g.lineWidth = 1.5;
      g.stroke();
    }
    for (let i = 0; i < 200; i++) {
      const b = blobs[Math.floor(r() * blobs.length)];
      const a = Math.PI + r() * Math.PI * 0.9 - 0.2;
      const d = r() * b[2] * 0.85;
      const x = b[0] + Math.cos(a) * d;
      const y = b[1] + Math.sin(a) * d;
      g.fillStyle = rgb(mix(pal[1], pal[2], r()), 0.55);
      g.beginPath();
      g.ellipse(x, y, 3 + r() * 4, 1.8 + r() * 2, r() * 3, 0, 7);
      g.fill();
    }
    for (let i = 0; i < 90; i++) {
      const b = blobs[Math.floor(r() * blobs.length)];
      const a = r() * Math.PI * 0.9;
      const d = r() * b[2] * 0.9;
      g.fillStyle = rgb(pal[0], 0.4);
      g.beginPath();
      g.ellipse(b[0] + Math.cos(a) * d, b[1] + Math.sin(a) * d, 3 + r() * 3, 1.5 + r() * 2, r() * 3, 0, 7);
      g.fill();
    }
  } else {
    const pal = v === 2 ? [[20, 78, 56], [40, 128, 76], [130, 206, 120]] : [[28, 84, 52], [56, 140, 70], [168, 214, 104]];
    for (let t = 0; t < 4; t++) {
      const cy = -50 - t * 44;
      const w = 66 - t * 13;
      const top = cy - 62;
      const gr = g.createLinearGradient(-w, 0, w, 0);
      gr.addColorStop(0, rgb(pal[2]));
      gr.addColorStop(0.4, rgb(pal[1]));
      gr.addColorStop(1, rgb(pal[0]));
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(0, top);
      const teeth = 7;
      for (let i = 0; i <= teeth; i++) {
        const k = i / teeth;
        const x = w - k * 2 * w;
        const y = cy + (i % 2 === 0 ? 0 : 9) + Math.sin(k * 6) * 2;
        g.lineTo(x, y);
      }
      g.closePath();
      g.fill();
      g.strokeStyle = "rgba(6,34,20,0.45)";
      g.lineWidth = 1.5;
      g.stroke();
      g.strokeStyle = rgb(pal[2], 0.55);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, top + 2);
      g.lineTo(-w * 0.8, cy - 4);
      g.stroke();
      for (let i = 0; i < 40; i++) {
        const k = r();
        const x = (r() - 0.5) * w * 1.4 * k;
        const y = top + k * (cy - top) - r() * 6;
        g.strokeStyle = rgb(pal[r() < 0.5 ? 0 : 2], 0.35);
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (r() - 0.5) * 8, y + 8);
        g.stroke();
      }
    }
  }
}

function rockPoly(cx: number, cy: number, rx: number, ry: number, seed: number, n = 9) {
  const r = rng(seed);
  const pts: number[][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.2;
    const k = 0.82 + r() * 0.3;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k * (Math.sin(a) < 0 ? 1.05 : 0.8)]);
  }
  return pts;
}

function drawRockBlob(g: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, seed: number) {
  const r = rng(seed + 3);
  const pts = rockPoly(cx, cy, rx, ry, seed);
  const path = () => {
    g.beginPath();
    const m = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const s = m(pts[pts.length - 1], pts[0]);
    g.moveTo(s[0], s[1]);
    for (let i = 0; i < pts.length; i++) {
      const nx = m(pts[i], pts[(i + 1) % pts.length]);
      g.quadraticCurveTo(pts[i][0], pts[i][1], nx[0], nx[1]);
    }
    g.closePath();
  };
  path();
  const gr = g.createLinearGradient(cx - rx * 0.5, cy - ry, cx + rx * 0.4, cy + ry);
  gr.addColorStop(0, "#c2c6bc");
  gr.addColorStop(0.45, "#8e958e");
  gr.addColorStop(1, "#4a524e");
  g.fillStyle = gr;
  g.fill();
  g.save();
  path();
  g.clip();
  // facets
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    g.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.14)" : i % 3 === 1 ? "rgba(10,20,30,0.17)" : "rgba(10,20,30,0.06)";
    g.beginPath();
    g.moveTo(cx + (r() - 0.5) * rx * 0.3, cy - ry * 0.2);
    g.lineTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.fill();
  }
  // bluish bounce light near bottom
  const bl = g.createLinearGradient(0, cy, 0, cy + ry);
  bl.addColorStop(0, "rgba(40,70,90,0)");
  bl.addColorStop(1, "rgba(30,60,90,0.35)");
  g.fillStyle = bl;
  g.fillRect(cx - rx * 1.2, cy, rx * 2.4, ry * 1.2);
  // moss on top
  for (let i = 0; i < 26; i++) {
    const x = cx + (r() - 0.5) * rx * 1.7;
    const y = cy - ry * (0.35 + r() * 0.7) + r() * ry * 0.25;
    const rad = 8 + r() * 18;
    const mg = g.createRadialGradient(x, y, 0, x, y, rad);
    mg.addColorStop(0, "rgba(120,180,60,0.85)");
    mg.addColorStop(0.6, "rgba(80,140,44,0.6)");
    mg.addColorStop(1, "rgba(60,110,36,0)");
    g.fillStyle = mg;
    g.beginPath();
    g.arc(x, y, rad, 0, 7);
    g.fill();
  }
  // cracks
  g.strokeStyle = "rgba(25,30,30,0.55)";
  g.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    let x = cx + (r() - 0.5) * rx;
    let y = cy - ry * 0.3 + r() * ry * 0.4;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += (r() - 0.5) * 16;
      y += 8 + r() * 10;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.restore();
  path();
  g.strokeStyle = "rgba(24,30,30,0.7)";
  g.lineWidth = 2;
  g.stroke();
  // rim light
  g.strokeStyle = "rgba(255,255,255,0.28)";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, rx * 0.88, Math.PI * 1.05, Math.PI * 1.55);
  g.stroke();
}

function drawRock(g: CanvasRenderingContext2D, v: number) {
  shadow(g, 10, 6, 120, 0.5);
  if (v === 0) {
    drawRockBlob(g, 20, -52, 70, 56, 4);
    drawRockBlob(g, -62, -22, 34, 26, 9);
    drawRockBlob(g, 82, -16, 32, 24, 13);
  } else if (v === 1) {
    drawRockBlob(g, -30, -44, 56, 46, 21);
    drawRockBlob(g, 40, -50, 52, 54, 33);
    drawRockBlob(g, 6, -18, 40, 24, 41);
  } else {
    drawRockBlob(g, 0, -40, 92, 42, 57);
    drawRockBlob(g, -70, -16, 26, 20, 61);
    drawRockBlob(g, 40, -76, 44, 34, 63);
  }
}

function blades(
  g: CanvasRenderingContext2D,
  seed: number,
  count: number,
  spreadX: number,
  spreadY: number,
  hMin: number,
  hMax: number,
  tone: number,
  flowers: number
) {
  const r = rng(seed);
  const tones = [
    [[24, 84, 30], [150, 222, 78]],
    [[22, 92, 56], [124, 220, 140]],
    [[44, 96, 26], [200, 232, 96]],
  ][tone];
  const list: { x: number; y: number; h: number; t: number; b: number; w: number }[] = [];
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const x = Math.cos(a) * spreadX * d;
    const y = Math.sin(a) * spreadY * d;
    const h = (hMin + r() * (hMax - hMin)) * (1 - 0.35 * d);
    list.push({ x, y, h, t: r(), b: (r() - 0.5) * 34, w: 3 + r() * 3.5 });
  }
  list.sort((p, q) => p.y - q.y);
  for (const bl of list) {
    const t = Math.min(1, 0.15 + bl.t * 0.55 + ((bl.y + spreadY) / (spreadY * 2)) * 0.3);
    const gr = g.createLinearGradient(bl.x, bl.y, bl.x, bl.y - bl.h);
    gr.addColorStop(0, rgb(mix(tones[0], tones[1], t * 0.25)));
    gr.addColorStop(1, rgb(mix(tones[0], tones[1], Math.min(1, t + 0.25))));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(bl.x - bl.w / 2, bl.y);
    g.quadraticCurveTo(bl.x + bl.b * 0.2, bl.y - bl.h * 0.6, bl.x + bl.b, bl.y - bl.h);
    g.quadraticCurveTo(bl.x + bl.b * 0.2 + bl.w, bl.y - bl.h * 0.55, bl.x + bl.w / 2, bl.y);
    g.fill();
    g.strokeStyle = "rgba(10,50,16,0.25)";
    g.lineWidth = 0.7;
    g.stroke();
  }
  const fc = ["#c7a0ff", "#ffffff", "#ffd66b", "#ff9ec5"];
  for (let i = 0; i < flowers; i++) {
    const bl = list[Math.floor(r() * list.length)];
    const x = bl.x + bl.b;
    const y = bl.y - bl.h;
    g.fillStyle = fc[Math.floor(r() * (tone === 0 ? 1 : fc.length))];
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      g.ellipse(x + Math.cos(k * 1.256) * 3.2, y + Math.sin(k * 1.256) * 3.2, 2.6, 2, k, 0, 7);
      g.fill();
    }
    g.fillStyle = "#ffe27a";
    g.beginPath();
    g.arc(x, y, 1.6, 0, 7);
    g.fill();
  }
}

function drawBush(g: CanvasRenderingContext2D, v: number) {
  shadow(g, 0, 8, 150, 0.5);
  blades(g, 300 + v * 13, 420, 125, 44, 46, 108, v, 12);
}
function drawTuft(g: CanvasRenderingContext2D, v: number, flower: boolean) {
  shadow(g, 0, 4, 34, 0.25);
  blades(g, 700 + v * 7 + (flower ? 50 : 0), 26, 22, 8, 16, 38, v, flower ? 7 : 0);
}

// ---------- structures ----------
function disc(g: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, th: number, top: string[], side: string[]) {
  const sg = g.createLinearGradient(cx - rx, 0, cx + rx, 0);
  sg.addColorStop(0, side[0]);
  sg.addColorStop(0.5, side[1]);
  sg.addColorStop(1, side[2]);
  g.fillStyle = sg;
  g.beginPath();
  g.ellipse(cx, cy + th, rx, ry, 0, 0, Math.PI);
  g.lineTo(cx - rx, cy);
  g.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true);
  g.closePath();
  g.fillRect(cx - rx, cy, rx * 2, th);
  g.beginPath();
  g.ellipse(cx, cy + th, rx, ry, 0, 0, Math.PI);
  g.lineTo(cx - rx, cy);
  g.lineTo(cx + rx, cy);
  g.closePath();
  g.fill();
  const tg = g.createRadialGradient(cx - rx * 0.3, cy - ry * 0.3, 2, cx, cy, rx);
  tg.addColorStop(0, top[0]);
  tg.addColorStop(1, top[1]);
  g.fillStyle = tg;
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, 7);
  g.fill();
  g.strokeStyle = "rgba(25,25,20,0.5)";
  g.lineWidth = 1.5;
  g.stroke();
}

export function drawTower(g: CanvasRenderingContext2D, team: 0 | 1) {
  const glow = team === 0 ? "#52d0ff" : "#ff5a5a";
  const deep = team === 0 ? "#1c6fc4" : "#b8283a";
  shadow(g, 20, 10, 150, 0.55);
  disc(g, 0, -6, 108, 40, 14, ["#a7a79a", "#7a7a70"], ["#8d8d82", "#b6b6aa", "#5e5e56"]);
  disc(g, 0, -22, 84, 31, 12, ["#bcbcaf", "#8c8c80"], ["#9a9a8f", "#c8c8bb", "#68685f"]);
  // pedestal
  let gr = g.createLinearGradient(-60, 0, 60, 0);
  gr.addColorStop(0, "#c9c9bc");
  gr.addColorStop(0.5, "#a3a396");
  gr.addColorStop(1, "#6a6a60");
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(-60, -30);
  g.lineTo(60, -30);
  g.lineTo(46, -96);
  g.lineTo(-46, -96);
  g.closePath();
  g.fill();
  g.strokeStyle = "rgba(30,30,24,0.55)";
  g.lineWidth = 1.5;
  g.stroke();
  g.strokeStyle = "rgba(40,40,30,0.3)";
  for (const y of [-52, -74]) {
    g.beginPath();
    g.moveTo(-58 + (y + 30) * -0.2, y);
    g.lineTo(58 - (y + 30) * 0.2 * -1, y);
    g.stroke();
  }
  // glowing runes
  g.save();
  g.shadowColor = glow;
  g.shadowBlur = 14;
  g.fillStyle = glow;
  g.globalAlpha = 0.9;
  g.fillRect(-5, -80, 10, 34);
  g.fillRect(-26, -62, 8, 16);
  g.fillRect(18, -62, 8, 16);
  g.restore();
  // column
  gr = g.createLinearGradient(-36, 0, 36, 0);
  gr.addColorStop(0, "#d6d6c8");
  gr.addColorStop(0.45, "#aeaea0");
  gr.addColorStop(1, "#6c6c62");
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(-36, -96);
  g.lineTo(36, -96);
  g.lineTo(30, -214);
  g.lineTo(-30, -214);
  g.closePath();
  g.fill();
  g.stroke();
  for (const y of [-118, -156, -194]) {
    const bg = g.createLinearGradient(-42, 0, 42, 0);
    bg.addColorStop(0, "#e6e1c4");
    bg.addColorStop(0.5, "#b9ac80");
    bg.addColorStop(1, "#7d7050");
    g.fillStyle = bg;
    g.beginPath();
    g.roundRect(-40 + (y + 96) * 0.05 * -1, y - 8, 80 + (y + 96) * 0.1, 14, 6);
    g.fill();
    g.strokeStyle = "rgba(50,40,20,0.6)";
    g.stroke();
  }
  g.save();
  g.shadowColor = glow;
  g.shadowBlur = 10;
  g.strokeStyle = glow;
  g.lineWidth = 3;
  for (const x of [-13, 13]) {
    g.beginPath();
    g.moveTo(x, -104);
    g.lineTo(x * 0.92, -206);
    g.stroke();
  }
  g.restore();
  // top bowl
  g.fillStyle = deep;
  g.beginPath();
  g.ellipse(0, -232, 56, 18, 0, 0, 7);
  g.fill();
  gr = g.createLinearGradient(-56, 0, 56, 0);
  gr.addColorStop(0, "#f1e4a8");
  gr.addColorStop(0.5, "#c9b36a");
  gr.addColorStop(1, "#7c6a38");
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(-34, -212);
  g.lineTo(34, -212);
  g.quadraticCurveTo(52, -226, 58, -244);
  g.lineTo(-58, -244);
  g.quadraticCurveTo(-52, -226, -34, -212);
  g.fill();
  g.strokeStyle = "rgba(70,50,10,0.7)";
  g.stroke();
  g.fillStyle = "#14202c";
  g.beginPath();
  g.ellipse(0, -244, 58, 17, 0, 0, 7);
  g.fill();
  g.strokeStyle = glow;
  g.lineWidth = 3;
  g.save();
  g.shadowColor = glow;
  g.shadowBlur = 12;
  g.stroke();
  g.restore();
  // side flames/lanterns
  for (const s of [-1, 1]) {
    g.fillStyle = "#e4cf86";
    g.beginPath();
    g.moveTo(s * 64, -240);
    g.lineTo(s * 58, -214);
    g.lineTo(s * 70, -214);
    g.closePath();
    g.fill();
  }
}

export function drawNexusBase(g: CanvasRenderingContext2D, team: 0 | 1) {
  const glow = team === 0 ? "#52d0ff" : "#ff5a5a";
  shadow(g, 20, 12, 230, 0.55);
  disc(g, 0, -4, 190, 70, 18, ["#a8a89a", "#78786e"], ["#8a8a80", "#b4b4a8", "#58584f"]);
  disc(g, 0, -24, 150, 56, 16, ["#c0c0b2", "#8e8e82"], ["#9a9a8e", "#c8c8bb", "#64645c"]);
  disc(g, 0, -44, 104, 40, 16, ["#d0d0c2", "#a0a094"], ["#a8a89c", "#d0d0c4", "#6c6c62"]);
  g.save();
  g.strokeStyle = glow;
  g.shadowColor = glow;
  g.shadowBlur = 16;
  g.lineWidth = 3;
  g.globalAlpha = 0.85;
  g.beginPath();
  g.ellipse(0, -44, 82, 30, 0, 0, 7);
  g.stroke();
  g.beginPath();
  g.ellipse(0, -24, 128, 48, 0, 0, 7);
  g.stroke();
  g.restore();
  // four pillars
  for (const [x, y] of [[-150, -34], [150, -34], [-78, 22], [78, 22]]) {
    const gr = g.createLinearGradient(x - 14, 0, x + 14, 0);
    gr.addColorStop(0, "#d6d6c8");
    gr.addColorStop(1, "#6c6c62");
    g.fillStyle = gr;
    g.fillRect(x - 13, y - 86, 26, 86);
    g.strokeStyle = "rgba(30,30,24,0.6)";
    g.strokeRect(x - 13, y - 86, 26, 86);
    g.fillStyle = "#c9b36a";
    g.fillRect(x - 17, y - 94, 34, 10);
    g.save();
    g.shadowColor = glow;
    g.shadowBlur = 16;
    g.fillStyle = glow;
    g.beginPath();
    g.arc(x, y - 106, 9, 0, 7);
    g.fill();
    g.restore();
  }
}

// ---------- registry ----------
export interface Art {
  grass: HTMLCanvasElement;
  stone: HTMLCanvasElement;
  blobDark: HTMLCanvasElement;
  blobLight: HTMLCanvasElement;
  blobYellow: HTMLCanvasElement;
  tree: Spr[];
  rock: Spr[];
  bush: Spr[];
  tuft: Spr[];
  flower: Spr[];
  tower: Spr[];
  nexus: Spr[];
}
let art: Art | null = null;
export function getArt(): Art {
  if (art) return art;
  art = {
    grass: makeGrassTile(),
    stone: makeStoneTile(),
    blobDark: makeBlob([20, 70, 36]),
    blobLight: makeBlob([196, 230, 110]),
    blobYellow: makeBlob([230, 220, 120]),
    tree: [0, 1, 2, 3].map((v) => mk(230, 290, 115, 270, (g) => drawTree(g, v))),
    rock: [0, 1, 2].map((v) => mk(280, 190, 140, 130, (g) => drawRock(g, v))),
    bush: [0, 1, 2].map((v) => mk(320, 230, 160, 160, (g) => drawBush(g, v))),
    tuft: [0, 1, 2].map((v) => mk(90, 70, 45, 55, (g) => drawTuft(g, v, false))),
    flower: [0, 1, 2].map((v) => mk(90, 70, 45, 55, (g) => drawTuft(g, v, true))),
    tower: [0, 1].map((t) => mk(300, 310, 150, 270, (g) => drawTower(g, t as 0 | 1))),
    nexus: [0, 1].map((t) => mk(460, 260, 230, 150, (g) => drawNexusBase(g, t as 0 | 1))),
  };
  return art;
}
