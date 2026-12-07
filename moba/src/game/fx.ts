import type { Fx, Unit } from "./types";
import { TILT } from "./world";

type List = Fx[];

function push(list: List, f: Partial<Fx> & Pick<Fx, "x" | "y" | "dur" | "draw" | "layer">) {
  list.push({ z: 0, t: 0, ang: 0, ...f } as Fx);
}

export function ringG(list: List, x: number, y: number, r0: number, r1: number, color: string, dur = 0.5, w = 8) {
  push(list, {
    x, y, dur, layer: "g",
    draw: (g, k) => {
      const e = 1 - Math.pow(1 - k, 3);
      const r = r0 + (r1 - r0) * e;
      g.save();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = (1 - k) * 0.95;
      g.strokeStyle = color;
      g.lineWidth = w * (1 - k * 0.6);
      g.shadowColor = color;
      g.shadowBlur = 18;
      g.beginPath();
      g.arc(0, 0, r, 0, 7);
      g.stroke();
      g.restore();
    },
  });
}

export function discG(list: List, x: number, y: number, r: number, color: string, dur = 0.4, a = 0.6) {
  push(list, {
    x, y, dur, layer: "g",
    draw: (g, k) => {
      g.save();
      g.globalCompositeOperation = "lighter";
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
      gr.addColorStop(0, "rgba(255,255,255,0.9)");
      gr.addColorStop(0.35, color);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.globalAlpha = (1 - k) * a;
      g.fillStyle = gr;
      g.beginPath();
      g.arc(0, 0, r * (0.6 + k * 0.5), 0, 7);
      g.fill();
      g.restore();
    },
  });
}

export function crackG(list: List, x: number, y: number, r: number, dur = 1.6) {
  const lines: number[][] = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + Math.random() * 0.4;
    const pts = [0, 0];
    let d = 0;
    let aa = a;
    for (let k = 0; k < 5; k++) {
      d += (r / 5) * (0.7 + Math.random() * 0.5);
      aa += (Math.random() - 0.5) * 0.5;
      pts.push(Math.cos(aa) * d, Math.sin(aa) * d);
    }
    lines.push(pts);
  }
  push(list, {
    x, y, dur, layer: "g",
    draw: (g, k) => {
      g.save();
      g.globalAlpha = Math.min(1, (1 - k) * 2) * 0.85;
      g.strokeStyle = "rgba(20,12,6,0.9)";
      g.lineWidth = 4;
      g.lineJoin = "round";
      const reveal = Math.min(1, k * 8);
      for (const l of lines) {
        g.beginPath();
        g.moveTo(l[0], l[1]);
        for (let i = 2; i < l.length; i += 2) g.lineTo(l[i] * reveal, l[i + 1] * reveal);
        g.stroke();
      }
      g.restore();
    },
  });
}

export function slashA(list: List, x: number, y: number, z: number, ang: number, color: string, size = 80, dur = 0.28, wide = 1.2) {
  push(list, {
    x, y, z, dur, ang, layer: "a",
    draw: (g, k, fx) => {
      const ca = Math.cos(fx.ang);
      const sa = Math.sin(fx.ang) * TILT;
      const a = Math.atan2(sa, ca);
      const e = 1 - Math.pow(1 - k, 2);
      g.save();
      g.translate(0, -fx.z - 42);
      g.rotate(a);
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = Math.min(1, (1 - k) * 1.6);
      const r = size * (0.7 + e * 0.35);
      const sweep = wide * (0.5 + e * 0.6);
      const gr = g.createLinearGradient(0, -r, r, 0);
      gr.addColorStop(0, "rgba(255,255,255,0)");
      gr.addColorStop(0.7, color);
      gr.addColorStop(1, "#ffffff");
      g.fillStyle = gr;
      g.shadowColor = color;
      g.shadowBlur = 16;
      g.beginPath();
      g.arc(0, 0, r, -sweep, sweep);
      g.arc(0, 0, r * 0.62, sweep, -sweep, true);
      g.closePath();
      g.fill();
      g.restore();
    },
  });
}

export function sparkA(list: List, x: number, y: number, z: number, color: string, size = 26, dur = 0.25) {
  const n = 7;
  const rot = Math.random() * 3;
  push(list, {
    x, y, z, dur, layer: "a",
    draw: (g, k) => {
      g.save();
      g.translate(0, -z - 30);
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 1 - k;
      g.strokeStyle = color;
      g.lineWidth = 3 * (1 - k) + 1;
      g.shadowColor = color;
      g.shadowBlur = 10;
      for (let i = 0; i < n; i++) {
        const a = rot + (i / n) * Math.PI * 2;
        const r0 = size * 0.25 * k;
        const r1 = size * (0.4 + k * 0.7);
        g.beginPath();
        g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        g.stroke();
      }
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, size * 0.6);
      gr.addColorStop(0, "rgba(255,255,255,0.9)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.globalAlpha = (1 - k) * 0.8;
      g.beginPath();
      g.arc(0, 0, size * 0.6, 0, 7);
      g.fill();
      g.restore();
    },
  });
}

export function pillarA(list: List, x: number, y: number, color: string, h = 260, w = 40, dur = 0.9) {
  push(list, {
    x, y, dur, layer: "a",
    draw: (g, k) => {
      g.save();
      g.globalCompositeOperation = "lighter";
      const a = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8;
      g.globalAlpha = a * 0.85;
      const ww = w * (1 - k * 0.5);
      const gr = g.createLinearGradient(0, 0, 0, -h);
      gr.addColorStop(0, color);
      gr.addColorStop(0.5, "rgba(255,255,255,0.35)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.fillRect(-ww, -h, ww * 2, h);
      g.restore();
    },
  });
}

export function spinA(list: List, u: Unit, color: string, dur: number, radius: number) {
  push(list, {
    x: u.x, y: u.y, dur, layer: "a", follow: u,
    draw: (g, k) => {
      g.save();
      g.translate(0, -42);
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = Math.min(1, (1 - k) * 2.2);
      g.shadowColor = color;
      g.shadowBlur = 18;
      g.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const a0 = k * 22 + i * 2.094;
        g.strokeStyle = i === 0 ? "#ffffff" : color;
        g.lineWidth = 9 - i * 2;
        g.beginPath();
        g.ellipse(0, 0, radius * 0.92, radius * 0.92 * TILT * 1.05, 0, a0, a0 + 1.7);
        g.stroke();
      }
      g.restore();
    },
  });
}

export function beamA(list: List, x: number, y: number, color: string, dur = 3.6, follow?: Unit) {
  push(list, {
    x, y, dur, layer: "g", follow,
    draw: (g, k, fx) => {
      if (fx.follow && fx.follow.recall <= 0) return;
      g.save();
      g.globalCompositeOperation = "lighter";
      g.strokeStyle = color;
      g.lineWidth = 5;
      g.shadowColor = color;
      g.shadowBlur = 16;
      g.globalAlpha = 0.9;
      g.beginPath();
      g.arc(0, 0, 70 - k * 20, k * 14, k * 14 + 4);
      g.stroke();
      g.beginPath();
      g.arc(0, 0, 44 + k * 12, -k * 18, -k * 18 + 3.6);
      g.stroke();
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 70);
      gr.addColorStop(0, color);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.globalAlpha = 0.25 + 0.3 * k;
      g.fillStyle = gr;
      g.beginPath();
      g.arc(0, 0, 70, 0, 7);
      g.fill();
      g.restore();
    },
  });
}

export function explosionA(list: List, x: number, y: number, size: number, color: string) {
  push(list, {
    x, y, dur: 0.8, layer: "a",
    draw: (g, k) => {
      g.save();
      g.globalCompositeOperation = "lighter";
      const r = size * (0.3 + k * 0.9);
      const gr = g.createRadialGradient(0, -size * 0.4, 0, 0, -size * 0.4, r);
      gr.addColorStop(0, "rgba(255,255,255,0.95)");
      gr.addColorStop(0.3, color);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.globalAlpha = (1 - k) * 0.95;
      g.fillStyle = gr;
      g.beginPath();
      g.arc(0, -size * 0.4, r, 0, 7);
      g.fill();
      g.restore();
    },
  });
}
