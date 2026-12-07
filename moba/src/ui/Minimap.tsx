import { useEffect, useRef } from "react";
import type { Game } from "../game/engine";
import { BASE_BLUE, BASE_RED, H, LANE_PTS, RIVER, TILT, W } from "../game/world";
import { HEROES } from "../game/data";

const imgs: Record<string, HTMLImageElement> = {};
export function portrait(id: string): HTMLImageElement {
  if (!imgs[id]) {
    const im = new Image();
    im.src = HEROES[id].portrait;
    imgs[id] = im;
  }
  return imgs[id];
}

const SIZE = 168;

function buildBg(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = SIZE * 3;
  c.height = SIZE * 3;
  const g = c.getContext("2d")!;
  g.scale(3, 3);
  const k = SIZE / W;
  const gr = g.createLinearGradient(0, 0, SIZE, SIZE);
  gr.addColorStop(0, "#1c3a30");
  gr.addColorStop(1, "#16302a");
  g.fillStyle = gr;
  g.fillRect(0, 0, SIZE, SIZE);
  // jungle blotches
  for (let i = 0; i < 40; i++) {
    const x = (Math.sin(i * 12.9) * 0.5 + 0.5) * SIZE;
    const y = (Math.cos(i * 7.3) * 0.5 + 0.5) * SIZE;
    const rg = g.createRadialGradient(x, y, 0, x, y, 22);
    rg.addColorStop(0, i % 2 ? "rgba(70,120,70,0.25)" : "rgba(10,25,20,0.35)");
    rg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rg;
    g.fillRect(x - 22, y - 22, 44, 44);
  }
  g.lineCap = "round";
  g.lineJoin = "round";
  // river
  g.strokeStyle = "#2c7a9a";
  g.lineWidth = 15;
  g.beginPath();
  RIVER.forEach((p, i) => (i ? g.lineTo(p.x * k, p.y * k) : g.moveTo(p.x * k, p.y * k)));
  g.stroke();
  g.strokeStyle = "#4aa8c8";
  g.lineWidth = 6;
  g.stroke();
  // lanes
  for (const lane of LANE_PTS) {
    g.beginPath();
    lane.forEach((p, i) => (i ? g.lineTo(p.x * k, p.y * k) : g.moveTo(p.x * k, p.y * k)));
    g.strokeStyle = "#0c1618";
    g.lineWidth = 12;
    g.stroke();
    g.strokeStyle = "#7c8794";
    g.lineWidth = 9;
    g.stroke();
    g.strokeStyle = "#a4adb8";
    g.lineWidth = 3;
    g.stroke();
  }
  // bases
  for (const [b, col] of [[BASE_BLUE, "#3fb8ff"], [BASE_RED, "#ff5a5a"]] as const) {
    const rg = g.createRadialGradient(b.x * k, b.y * k, 2, b.x * k, b.y * k, 26);
    rg.addColorStop(0, col + "cc");
    rg.addColorStop(1, col + "00");
    g.fillStyle = rg;
    g.beginPath();
    g.arc(b.x * k, b.y * k, 26, 0, 7);
    g.fill();
  }
  return c;
}

export function Minimap({ game }: { game: Game }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const bg = buildBg();
    const cv = ref.current!;
    const g = cv.getContext("2d")!;
    const k = SIZE / W;
    const draw = () => {
      g.setTransform(3, 0, 0, 3, 0, 0);
      g.clearRect(0, 0, SIZE, SIZE);
      g.drawImage(bg, 0, 0, SIZE, SIZE);
      const t = performance.now() / 1000;
      for (const u of game.units) {
        if (!u.alive && u.kind !== "tower") continue;
        const x = u.x * k;
        const y = u.y * k;
        if (u.kind === "tower") {
          if (!u.alive) continue;
          g.fillStyle = u.team === 0 ? "#52d0ff" : "#ff5a5a";
          g.strokeStyle = "#0a1018";
          g.lineWidth = 1;
          g.beginPath();
          g.rect(x - 3.2, y - 3.2, 6.4, 6.4);
          g.fill();
          g.stroke();
        } else if (u.kind === "crystal") {
          if (!u.alive) continue;
          g.fillStyle = u.team === 0 ? "#52d0ff" : "#ff5a5a";
          g.strokeStyle = "#fff";
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(x, y - 7);
          g.lineTo(x + 5, y);
          g.lineTo(x, y + 7);
          g.lineTo(x - 5, y);
          g.closePath();
          g.fill();
          g.stroke();
        } else if (u.kind === "minion") {
          g.fillStyle = u.team === 0 ? "#6ec6ff" : "#ff6a6a";
          g.beginPath();
          g.arc(x, y, 1.5, 0, 7);
          g.fill();
        } else if (u.kind === "monster") {
          g.fillStyle = "#ffd04a";
          g.beginPath();
          g.arc(x, y, u.big ? 2.4 : 1.6, 0, 7);
          g.fill();
        }
      }
      for (const u of game.heroes) {
        if (!u.alive) continue;
        const x = u.x * k;
        const y = u.y * k;
        const r = u.isMe ? 9.5 : 8;
        g.save();
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.clip();
        const im = portrait(u.hero!.id);
        if (im.complete && im.naturalWidth) g.drawImage(im, x - r, y - r, r * 2, r * 2);
        else {
          g.fillStyle = "#555";
          g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        g.restore();
        g.lineWidth = u.isMe ? 2 : 1.6;
        g.strokeStyle = u.isMe ? "#ffd86a" : u.team === 0 ? "#4fd0ff" : "#ff5a5a";
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.stroke();
        if (u.isMe) {
          g.strokeStyle = `rgba(255,216,106,${0.5 + 0.5 * Math.sin(t * 5)})`;
          g.lineWidth = 1;
          g.beginPath();
          g.arc(x, y, r + 2.5 + Math.sin(t * 5), 0, 7);
          g.stroke();
        }
      }
      // camera frame
      const vw = (game.vw / Math.max(0.45, Math.min(game.vw / 1200, game.vh / 430))) * k;
      const vh = (game.vh / (Math.max(0.45, Math.min(game.vw / 1200, game.vh / 430)) * TILT)) * k;
      g.strokeStyle = "rgba(255,255,255,0.8)";
      g.lineWidth = 1;
      g.strokeRect(Math.max(0, game.cam.x * k - vw / 2), Math.max(0, game.cam.y * k - vh / 2), Math.min(vw, SIZE), Math.min(vh, SIZE));
      void H;
    };
    draw();
    const id = setInterval(draw, 90);
    return () => clearInterval(id);
  }, [game]);
  return <canvas ref={ref} width={SIZE * 3} height={SIZE * 3} style={{ width: SIZE, height: SIZE, display: "block" }} />;
}
