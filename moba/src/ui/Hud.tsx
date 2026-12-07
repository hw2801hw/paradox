import { useRef, useState } from "react";
import type { CSSProperties, PointerEvent as RPE, ReactNode } from "react";
import type { Game, Snap } from "../game/engine";
import { HEROES, ITEM_MAP } from "../game/data";
import { Minimap } from "./Minimap";
import {
  IconBag, IconBattery, IconCamera, IconChat, IconCoin, IconFlag, IconFlash, IconGear, IconHand, IconHeal, IconHelmet, IconHome,
  IconList, IconMic, IconPlus, IconShield, IconSkull, IconSpeaker, IconSword, IconWifi, ItemIcon, SkillIcon,
} from "./Icons";

export interface HudProps {
  game: Game;
  snap: Snap;
  s: number;
  tips: boolean;
  onScore: () => void;
  onShop: () => void;
  onMenu: () => void;
}

const fmtTime = (t: number) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const fmtCd = (c: number) => (c >= 10 ? String(Math.ceil(c)) : c >= 1 ? String(Math.ceil(c)) : c.toFixed(1));

function Portrait({ id, size, ring = "#5fd0ff", gray = false, children }: { id: string; size: number; ring?: string; gray?: boolean; children?: ReactNode }) {
  return (
    <div
      style={{
        width: size, height: size, borderRadius: "50%", position: "relative", flexShrink: 0,
        background: `conic-gradient(from 200deg, ${ring}, #ffffff 25%, ${ring} 50%, #1a3050 75%, ${ring})`, padding: 2.5,
        boxShadow: `0 0 8px ${ring}88, 0 2px 4px #000a`,
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", background: "#0a1220", position: "relative", filter: gray ? "grayscale(1) brightness(.6)" : undefined }}>
        <img src={HEROES[id].portrait} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {children}
    </div>
  );
}

function Joystick({ game }: { game: Game }) {
  const base = useRef<HTMLDivElement>(null);
  const [k, setK] = useState({ x: 0, y: 0 });
  const [act, setAct] = useState(false);
  const pid = useRef<number | null>(null);
  const upd = (e: RPE) => {
    const r = base.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const max = r.width * 0.36;
    const L = Math.hypot(dx, dy) || 1;
    const m = Math.min(1, L / max);
    const nx = (dx / L) * m;
    const ny = (dy / L) * m;
    game.input.mx = m < 0.12 ? 0 : nx;
    game.input.my = m < 0.12 ? 0 : ny;
    setK({ x: nx * 52, y: ny * 52 });
  };
  const end = () => {
    pid.current = null;
    game.input.mx = 0;
    game.input.my = 0;
    setK({ x: 0, y: 0 });
    setAct(false);
  };
  return (
    <div
      ref={base}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        pid.current = e.pointerId;
        setAct(true);
        upd(e);
      }}
      onPointerMove={(e) => pid.current === e.pointerId && upd(e)}
      onPointerUp={end}
      onPointerCancel={end}
      style={{ width: 190, height: 190, position: "relative", touchAction: "none" }}
    >
      {/* outer ring */}
      <div
        style={{
          position: "absolute", left: 20, top: 20, width: 150, height: 150, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(10,20,36,.35) 55%, rgba(10,20,36,.6) 100%)",
          border: "2px solid rgba(160,210,255,.28)", boxShadow: act ? "0 0 18px rgba(120,200,255,.5), inset 0 0 20px rgba(80,160,255,.25)" : "inset 0 0 18px rgba(0,0,0,.5)",
        }}
      />
      <svg width="190" height="190" viewBox="0 0 190 190" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <path d="M30 118 A74 74 0 0 0 76 168" fill="none" stroke="#6fd6ff" strokeWidth="5" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 5px #4cc9ff)" }} />
        {[0, 90, 180, 270].map((a) => (
          <path key={a} transform={`rotate(${a} 95 95)`} d="M95 22 l9 14 h-18z" fill="rgba(200,230,255,.45)" />
        ))}
      </svg>
      {/* knob */}
      <div
        style={{
          position: "absolute", left: 95 - 38 + k.x, top: 95 - 38 + k.y, width: 76, height: 76, borderRadius: "50%",
          background: "radial-gradient(circle at 35% 28%, #5c7ea8 0%, #223a5e 55%, #0e1a30 100%)",
          border: "3px solid rgba(190,225,255,.75)", boxShadow: "0 4px 10px #000a, inset 0 0 14px rgba(120,190,255,.35)",
          display: "flex", alignItems: "center", justifyContent: "center", transition: act ? "none" : "all .12s",
        }}
      >
        <svg width="44" height="44" viewBox="0 0 24 24" fill="#cfe9ff" style={{ filter: "drop-shadow(0 0 4px #4cc9ff)" }}>
          <path d="M12 2l2.200 7.800L22 12l-7.800 2.200L12 22l-2.200-7.800L2 12l7.800-2.200L12 2Z" />
        </svg>
      </div>
    </div>
  );
}

function SkillBtn({
  size, icon, color, lv, max, cd, cdMax, canLearn, onPress, hint,
}: {
  size: number; icon: string; color: string; lv: number; max: number; cd: number; cdMax: number; canLearn: boolean; onPress: () => void; hint: string;
}) {
  const locked = lv <= 0;
  const prog = !locked && cd > 0 ? Math.min(1, cd / cdMax) : 0;
  const ready = !locked && cd <= 0;
  const ring = ready ? "conic-gradient(#fff2b0, #ffc93a, #fff2b0, #ffc93a, #fff2b0)" : `conic-gradient(from 0deg, #e8c46a ${(1 - prog) * 360}deg, #2a3446 0)`;
  return (
    <div
      onPointerDown={(e) => {
        e.preventDefault();
        onPress();
      }}
      className="btn-round"
      style={{
        width: size, height: size, padding: 4, background: ring, position: "relative",
        boxShadow: ready ? `0 0 14px ${color}aa, 0 3px 6px #000a` : "0 3px 6px #000a", touchAction: "none",
        filter: locked ? "grayscale(.85) brightness(.75)" : undefined,
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", position: "relative", border: "2px solid #0a0f1a" }}>
        <SkillIcon name={icon} color={color} size={size - 12} />
        {prog > 0 && (
          <>
            <div style={{ position: "absolute", inset: 0, background: `conic-gradient(rgba(4,8,16,.72) ${prog * 360}deg, rgba(4,8,16,0) 0)` }} />
            <div className="num txo" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.4, color: "#fff" }}>
              {fmtCd(cd)}
            </div>
          </>
        )}
      </div>
      {/* level pips */}
      <div style={{ position: "absolute", bottom: -4, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 3 }}>
        {Array.from({ length: max }).map((_, i) => (
          <div key={i} style={{ width: 7, height: 7, borderRadius: 2, transform: "rotate(45deg)", background: i < lv ? "linear-gradient(135deg,#fff3b0,#f2a81c)" : "#1a2230", border: "1px solid #000", boxShadow: i < lv ? "0 0 4px #ffd24a" : undefined }} />
        ))}
      </div>
      {canLearn && (
        <div
          className="learn-badge"
          style={{
            position: "absolute", top: -8, right: -4, width: 26, height: 26, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #fff6b8, #ffb800)",
            border: "2px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", color: "#7a3c00", fontWeight: 900, fontSize: 17, lineHeight: 1,
          }}
        >
          ▲
        </div>
      )}
      <div className="txo" style={{ position: "absolute", top: 1, left: 7, fontSize: 10, fontWeight: 800, opacity: 0.75 }}>{hint}</div>
    </div>
  );
}

function RoundBtn({
  size, children, label, cd, cdMax, onPress, border = "#8fb0d8", extra,
}: {
  size: number; children: ReactNode; label?: string; cd?: number; cdMax?: number; onPress: () => void; border?: string; extra?: CSSProperties;
}) {
  const prog = cd && cdMax && cd > 0 ? Math.min(1, cd / cdMax) : 0;
  return (
    <div
      className="btn-round"
      onPointerDown={(e) => {
        e.preventDefault();
        onPress();
      }}
      style={{
        width: size, height: size, borderRadius: "50%", position: "relative", overflow: "hidden",
        background: "radial-gradient(circle at 35% 28%, #34527a 0%, #14233c 62%, #0a1220 100%)",
        border: `3px solid ${border}`, boxShadow: "0 3px 6px #000a, inset 0 0 10px rgba(0,0,0,.6)",
        display: "flex", alignItems: "center", justifyContent: "center", ...extra,
      }}
    >
      {children}
      {prog > 0 && (
        <>
          <div style={{ position: "absolute", inset: 0, background: `conic-gradient(rgba(4,8,16,.75) ${prog * 360}deg, rgba(4,8,16,0) 0)` }} />
          <div className="num txo" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.34 }}>{fmtCd(cd!)}</div>
        </>
      )}
      {label && (
        <div className="txo" style={{ position: "absolute", bottom: 3, left: 0, right: 0, textAlign: "center", fontSize: 11, fontWeight: 800, color: "#e8f2ff" }}>{label}</div>
      )}
    </div>
  );
}

export function Hud({ game, snap, s, tips, onScore, onShop, onMenu }: HudProps) {
  const me = snap.me;
  const col = me.hero.col.glow;
  const [chatOpen, setChatOpen] = useState(false);
  const dead = !me.alive;
  const modeLabels = ["就近", "優先英雄", "優先小兵"];
  const next = snap.nextItem;
  const canNext = next ? me.gold >= next.cost : false;
  const atkDown = useRef(false);
  const pressedAtk = (v: boolean) => {
    atkDown.current = v;
    game.input.attack = v;
  };
  const sideBtn = (child: ReactNode, onClick: () => void, key: string) => (
    <div
      key={key}
      className="btn-round"
      onPointerDown={(e) => {
        e.preventDefault();
        onClick();
      }}
      style={{
        width: 42, height: 42, display: "flex", alignItems: "center", justifyContent: "center",
        background: "radial-gradient(circle at 35% 30%, rgba(40,70,110,.75), rgba(8,14,26,.8))", border: "1.5px solid rgba(170,210,255,.35)",
        boxShadow: "0 2px 6px #000a",
      }}
    >
      {child}
    </div>
  );
  const quick = ["我的狀態不好!", "存活", "加油!", "注意!"];

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", fontFamily: "var(--font)" }}>
      {/* ---------- TOP LEFT ---------- */}
      <div style={{ position: "absolute", left: 10, top: 8, transform: `scale(${s})`, transformOrigin: "top left", pointerEvents: "auto" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <div>
            <div
              style={{
                width: 176, height: 176, padding: 4, borderRadius: 8,
                background: "linear-gradient(135deg, #cfe3ff, #5a7aa8 40%, #1c2c48 60%, #8fb0e0)", boxShadow: "0 4px 14px #000a",
              }}
            >
              <div style={{ borderRadius: 5, overflow: "hidden", border: "1px solid #000" }}>
                <Minimap game={game} />
              </div>
            </div>
            <div className="glass" style={{ marginTop: 8, display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 12px 3px 6px", borderRadius: 14 }}>
              <IconBag size={30} />
              <span className="num txo" style={{ fontSize: 20, color: "#ffe38a" }}>{me.gold}</span>
            </div>
          </div>
          <div>
            <div style={{ display: "flex", gap: 7 }}>
              {snap.allies.map((a) => (
                <div key={a.id} style={{ position: "relative", cursor: dead ? "pointer" : "default" }} onPointerDown={() => dead && game.spectate(a.id)}>
                  <Portrait id={a.heroId} size={42} gray={!a.alive} ring={dead && snap.spec === a.id ? "#ffd86a" : "#5fd0ff"}>
                    {!a.alive && (
                      <div className="num txo" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{a.respawn}</div>
                    )}
                  </Portrait>
                  <div style={{ height: 4, marginTop: 3, background: "#06101c", border: "1px solid #000", borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ width: `${(a.hp / a.maxHp) * 100}%`, height: "100%", background: "linear-gradient(#9bff7a,#2fb040)" }} />
                  </div>
                  {a.alive && <div style={{ position: "absolute", top: -9, left: "50%", marginLeft: -6, width: 0, height: 0, borderLeft: "6px solid transparent", borderRight: "6px solid transparent", borderTop: "8px solid #52e070", filter: "drop-shadow(0 1px 1px #000)" }} />}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                {sideBtn(<IconSpeaker size={22} />, () => {}, "sp")}
                <span className="txo" style={{ fontSize: 11, fontWeight: 700, color: "#cfe6ff" }}>全隊</span>
              </div>
              {sideBtn(<IconMic size={22} />, () => {}, "mic")}
              {sideBtn(<IconPlus size={22} />, () => setChatOpen((v) => !v), "plus")}
            </div>
          </div>
        </div>
      </div>

      {/* ---------- CHAT FEED ---------- */}
      <div style={{ position: "absolute", left: "36%", top: 62 * s, transform: `scale(${s})`, transformOrigin: "top left", display: "flex", flexDirection: "column", gap: 6 }}>
        {snap.chat.map((c) => (
          <div key={c.id} className="slide-in" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Portrait id={c.heroId} size={34} ring={c.team === 0 ? "#5fd0ff" : "#ff6a6a"} />
            <div
              className="txo"
              style={{
                padding: "5px 26px 5px 10px", borderRadius: "4px 16px 16px 4px", fontWeight: 800, fontSize: 15, minWidth: 130,
                background: "linear-gradient(90deg, rgba(40,110,200,.75), rgba(40,110,200,.15))", borderLeft: "3px solid #8fd6ff",
              }}
            >
              {c.text}
            </div>
          </div>
        ))}
      </div>

      {/* quick chat menu */}
      {chatOpen && (
        <div className="glass fade-up" style={{ position: "absolute", left: 10 + 200 * s, top: 110 * s, transform: `scale(${s})`, transformOrigin: "top left", borderRadius: 10, padding: 8, pointerEvents: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
          {quick.map((q) => (
            <div key={q} onPointerDown={() => { game.signal("text", q); setChatOpen(false); }} className="txo" style={{ padding: "6px 14px", borderRadius: 6, cursor: "pointer", fontWeight: 700, fontSize: 14, background: "rgba(80,140,220,.25)" }}>{q}</div>
          ))}
        </div>
      )}

      {/* ---------- BANNER + FEED ---------- */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 58 * s, display: "flex", flexDirection: "column", alignItems: "center", pointerEvents: "none" }}>
        {snap.banner && snap.banner.text && (
          <div key={snap.banner.id} className="banner-anim" style={{ transform: `scale(${s})`, transformOrigin: "top center", textAlign: "center", marginBottom: 4 }}>
            <div
              style={{
                padding: "4px 70px", position: "relative",
                background: `linear-gradient(90deg, transparent, ${snap.banner.team === 0 ? "rgba(30,120,255,.6)" : "rgba(255,50,60,.6)"} 25%, ${snap.banner.team === 0 ? "rgba(30,120,255,.6)" : "rgba(255,50,60,.6)"} 75%, transparent)`,
              }}
            >
              <div className="shine-text" style={{ fontSize: 46, fontWeight: 900, letterSpacing: "0.12em", filter: "drop-shadow(0 3px 4px #000) drop-shadow(0 0 12px rgba(255,220,120,.7))" }}>{snap.banner.text}</div>
              {snap.banner.sub && <div className="txo" style={{ fontSize: 15, fontWeight: 700, color: "#e8f4ff", marginTop: -4 }}>{snap.banner.sub}</div>}
            </div>
          </div>
        )}
        <div style={{ transform: `scale(${s})`, transformOrigin: "top center", display: "flex", flexDirection: "column", gap: 3, alignItems: "center" }}>
          {snap.feed.slice(-3).map((f) => (
            <div key={f.id} className="slide-in txo" style={{ padding: "2px 14px", borderRadius: 12, fontSize: 13, fontWeight: 700, background: "rgba(6,12,22,.6)", border: `1px solid ${f.team === 0 ? "#4fb8ff" : "#ff6a6a"}88`, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: 4, background: f.team === 0 ? "#4fb8ff" : "#ff5a5a", boxShadow: `0 0 6px ${f.team === 0 ? "#4fb8ff" : "#ff5a5a"}` }} />
              {f.text}
            </div>
          ))}
        </div>
      </div>

      {/* dead pill */}
      {dead && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 8 * s, display: "flex", justifyContent: "center" }}>
          <div className="num txo" style={{ transform: `scale(${s})`, transformOrigin: "top center", textAlign: "center" }}>
            <div style={{ padding: "3px 32px", borderRadius: "0 0 20px 20px", background: "linear-gradient(#a82030, #5a0c18)", border: "1px solid #ff8a8a", fontSize: 12, letterSpacing: ".1em" }}>復活倒數 · 觀戰中</div>
            <div style={{ fontSize: 40, lineHeight: 1.1 }}>{me.respawn}</div>
          </div>
        </div>
      )}

      {/* ---------- TOP RIGHT ---------- */}
      <div style={{ position: "absolute", right: 10, top: 6, transform: `scale(${s})`, transformOrigin: "top right", display: "flex", alignItems: "flex-start", gap: 12, pointerEvents: "auto" }}>
        {snap.target && (
          <div className="glass fade-up" style={{ width: 260, borderRadius: 10, padding: "6px 10px", display: "flex", gap: 8, alignItems: "center" }}>
            {snap.target.heroId ? (
              <Portrait id={snap.target.heroId} size={40} ring={snap.target.enemy ? "#ff6a6a" : "#5fd0ff"} />
            ) : (
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: snap.target.enemy ? "radial-gradient(#ff8a7a,#6a1218)" : "radial-gradient(#8ac8ff,#122a5a)", border: "2px solid #fff6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                {snap.target.kind === "tower" ? "塔" : snap.target.kind === "crystal" ? "晶" : snap.target.kind === "monster" ? "野" : "兵"}
              </div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="txo" style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 800 }}>
                <span>{snap.target.name}{snap.target.heroId ? ` Lv.${snap.target.level}` : ""}</span>
                <span className="num" style={{ color: "#ffe9a6" }}>{Math.ceil(snap.target.hp)}/{Math.round(snap.target.maxHp)}</span>
              </div>
              <div style={{ height: 10, marginTop: 3, background: "#06101c", border: "1px solid #000", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${(snap.target.hp / snap.target.maxHp) * 100}%`, height: "100%", background: snap.target.enemy ? "linear-gradient(#ff7a6a,#c0202c)" : "linear-gradient(#7ac8ff,#2a6ad8)", transition: "width .1s" }} />
              </div>
              <div className="num txo" style={{ display: "flex", gap: 10, fontSize: 11, color: "#c8dcf4", marginTop: 2 }}>
                <span style={{ color: "#ff9a7a" }}>⚔ {Math.round(snap.target.atk)}</span>
                <span style={{ color: "#8ac8ff" }}>🛡 {Math.round(snap.target.armor)}</span>
              </div>
            </div>
          </div>
        )}
        <div style={{ textAlign: "center", paddingTop: 2 }}>
          <div className="num txo" style={{ fontSize: 15, color: "#e8f0ff" }}>{fmtTime(snap.time)}</div>
          <div className="num txo" style={{ fontSize: 26, lineHeight: 1, whiteSpace: "nowrap" }}>
            <span style={{ color: "#6ec6ff" }}>{snap.kills[0]}</span>
            <span style={{ fontSize: 18, color: "#d8e4f4", margin: "0 5px" }}>vs</span>
            <span style={{ color: "#ff6a6a" }}>{snap.kills[1]}</span>
          </div>
        </div>
        <div style={{ paddingTop: 2 }}>
          <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 8 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
              <IconWifi size={15} />
              <span className="num txo" style={{ fontSize: 11, color: "#5df08a" }}>{28 + (Math.floor(snap.time * 3) % 9)}ms</span>
            </span>
            <IconBattery size={22} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
            <span className="num txo" style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 17 }}><IconSword size={17} color="#e6ecf5" />{me.k}</span>
            <span className="num txo" style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 17 }}><IconSkull size={17} />{me.d}</span>
            <span className="num txo" style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 17 }}><IconHand size={17} />{me.a}</span>
            <div onPointerDown={onScore} style={{ cursor: "pointer", padding: 2 }}><IconList size={24} /></div>
          </div>
        </div>
        <div className="btn-round" onPointerDown={onMenu} style={{ width: 50, height: 50, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <IconGear size={50} />
        </div>
      </div>

      {/* right column */}
      <div style={{ position: "absolute", right: 14, top: 70 * s, transform: `scale(${s})`, transformOrigin: "top right", display: "flex", flexDirection: "column", gap: 14, pointerEvents: "auto" }}>
        {sideBtn(<IconSword size={28} />, () => game.signal("attack"), "a")}
        {sideBtn(<IconShield size={26} />, () => game.signal("defend"), "d")}
        {sideBtn(<IconFlag size={28} />, () => game.signal("retreat"), "r")}
        {sideBtn(<IconChat size={26} />, () => setChatOpen((v) => !v), "c")}
      </div>

      {/* tips */}
      {tips && (
        <div className="glass fade-up txo" style={{ position: "absolute", left: 10, top: 228 * s, maxWidth: 330, transform: `scale(${s})`, transformOrigin: "top left", borderRadius: 8, padding: "6px 12px", fontSize: 12, lineHeight: 1.6, color: "#d8ecff" }}>
          <b style={{ color: "#ffe38a" }}>操作</b>:搖桿 / WASD 移動 · J / 空白鍵 普攻 · U I O 技能 · K 閃現 · L 恢復 · B 回城 · Tab 戰績 · 點擊技能上的 ▲ 升級
        </div>
      )}

      {/* ---------- BOTTOM LEFT: JOYSTICK ---------- */}
      <div style={{ position: "absolute", left: 6, bottom: 4, transform: `scale(${s})`, transformOrigin: "bottom left", pointerEvents: "auto", filter: dead ? "grayscale(1) opacity(.6)" : undefined }}>
        <Joystick game={game} />
      </div>

      {/* ---------- BOTTOM CENTER ---------- */}
      <div style={{ position: "absolute", left: "47%", bottom: 12 * s, transform: `scale(${s})`, transformOrigin: "bottom left", pointerEvents: "auto", display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>
        {dead && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 10px", borderRadius: 30, background: "rgba(6,12,22,.65)", border: "1px solid rgba(160,200,255,.3)", marginBottom: 4 }}>
            <IconCamera size={26} />
            {snap.allies.map((a) => (
              <div key={a.id} onPointerDown={() => game.spectate(a.id)} style={{ cursor: "pointer" }}>
                <Portrait id={a.heroId} size={44} gray={!a.alive} ring={snap.spec === a.id ? "#ffd86a" : "#5fd0ff"} />
              </div>
            ))}
          </div>
        )}
        <div style={{ display: "flex", gap: 4, padding: 4, borderRadius: 6, background: "rgba(6,12,22,.45)", border: "1px solid rgba(255,255,255,.1)" }} onPointerDown={onShop}>
          {Array.from({ length: 6 }).map((_, i) => {
            const id = me.items[i];
            const it = id ? ITEM_MAP[id] : null;
            return (
              <div key={i} style={{ width: 34, height: 34, cursor: "pointer" }}>
                {it ? <ItemIcon icon={it.icon} cat={it.cat} size={34} /> : <div style={{ width: 34, height: 34, borderRadius: 5, background: "rgba(10,18,32,.7)", border: "1.5px solid rgba(160,190,230,.25)" }} />}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 12, filter: dead ? "grayscale(.9)" : undefined }}>
          <RoundBtn size={52} label="回城" onPress={() => game.recallMe()} border={me.recall > 0 ? "#6fe0ff" : "#8fb0d8"} extra={me.recall > 0 ? { boxShadow: "0 0 16px #4cc9ff, 0 3px 6px #000a" } : undefined}>
            <div style={{ marginTop: -8 }}><IconHome size={30} /></div>
            {me.recall > 0 && <div style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: `${(1 - me.recall / 3.6) * 100}%`, background: "#6fe0ff" }} />}
          </RoundBtn>
          <RoundBtn size={52} label="恢復" cd={me.healCd} cdMax={60} onPress={() => game.healSpell()} border="#8fd88a">
            <div style={{ marginTop: -8 }}><IconHeal size={30} /></div>
          </RoundBtn>
          <RoundBtn
            size={52}
            border={canNext ? "#ffd86a" : "#8fb0d8"}
            onPress={() => {
              if (!game.quickBuy()) onShop();
            }}
            extra={canNext ? { boxShadow: "0 0 14px #ffc93a, 0 3px 6px #000a" } : undefined}
          >
            {next ? (
              <>
                <div style={{ marginTop: -8 }}><ItemIcon icon={ITEM_MAP[next.id].icon} cat={ITEM_MAP[next.id].cat} size={30} dim={!canNext} /></div>
                <div className="num txo" style={{ position: "absolute", bottom: 2, left: 0, right: 0, textAlign: "center", fontSize: 12, color: canNext ? "#ffe38a" : "#aab8cc", display: "flex", justifyContent: "center", alignItems: "center", gap: 2 }}>
                  <IconCoin size={11} />{next.cost}
                </div>
              </>
            ) : (
              <span className="txo" style={{ fontSize: 11 }}>已滿</span>
            )}
          </RoundBtn>
        </div>
      </div>

      {/* ---------- BOTTOM RIGHT: ACTIONS ---------- */}
      <div style={{ position: "absolute", right: 6, bottom: 4, width: 330, height: 330, transform: `scale(${s})`, transformOrigin: "bottom right", pointerEvents: "none", filter: dead ? "grayscale(1) opacity(.6)" : undefined }}>
        <div style={{ position: "absolute", left: 265 - 50, top: 265 - 50, pointerEvents: "auto" }}>
          <div
            className="btn-round"
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              pressedAtk(true);
            }}
            onPointerUp={() => pressedAtk(false)}
            onPointerCancel={() => pressedAtk(false)}
            onLostPointerCapture={() => pressedAtk(false)}
            style={{
              width: 100, height: 100, borderRadius: "50%", padding: 5,
              background: "conic-gradient(from 30deg, #7fe8c8, #2a9a8a, #bfffe8, #2a9a8a, #7fe8c8)", boxShadow: "0 0 18px rgba(100,240,200,.55), 0 4px 10px #000a",
            }}
          >
            <div
              style={{
                width: "100%", height: "100%", borderRadius: "50%", border: "3px solid #0a1a24",
                background: "radial-gradient(circle at 35% 28%, #6a8cb8 0%, #26416a 50%, #0e1a30 100%)", display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <svg width="56" height="56" viewBox="0 0 64 64" style={{ filter: "drop-shadow(0 0 6px #7fe8ff) drop-shadow(0 2px 1px #000)" }}>
                <path d="M14 8 L34 8 L48 22 L48 30 L36 30 L28 24 L22 24 L22 40 L40 58 L34 62 L10 38 Z" fill="#cfe8ff" stroke="#fff" strokeWidth="1.5" />
                <path d="M30 34 L54 58 L48 62 L26 40Z" fill="#9ec4ea" />
              </svg>
            </div>
          </div>
        </div>
        {[
          { x: 126, y: 280, size: 68, i: 0, hint: "U" },
          { x: 177, y: 192, size: 68, i: 1, hint: "I" },
          { x: 270, y: 140, size: 74, i: 2, hint: "O" },
        ].map((b) => (
          <div key={b.i} style={{ position: "absolute", left: b.x - b.size / 2, top: b.y - b.size / 2, pointerEvents: "auto" }}>
            <SkillBtn
              size={b.size}
              icon={me.hero.skills[b.i].icon}
              color={col}
              lv={me.skillLv[b.i]}
              max={b.i === 2 ? 3 : 4}
              cd={me.cds[b.i]}
              cdMax={me.cdMax[b.i]}
              canLearn={me.canLearn[b.i]}
              onPress={() => game.pressSkill(b.i)}
              hint={b.hint}
            />
          </div>
        ))}
        <div style={{ position: "absolute", left: 304 - 23, top: 199 - 23, pointerEvents: "auto" }}>
          <RoundBtn size={46} cd={me.flashCd} cdMax={100} onPress={() => game.flash()} border="#8fb0d8">
            <IconFlash size={28} />
          </RoundBtn>
        </div>
        <div style={{ position: "absolute", left: 194 - 23, top: 292 - 23, pointerEvents: "auto" }}>
          <RoundBtn size={46} onPress={() => game.cycleMode()} border="#8fb0d8">
            <IconHelmet size={26} />
            <div className="txo" style={{ position: "absolute", bottom: -1, left: 0, right: 0, textAlign: "center", fontSize: 9, fontWeight: 800, background: "rgba(0,0,0,.55)" }}>{modeLabels[snap.mode]}</div>
          </RoundBtn>
        </div>
      </div>
    </div>
  );
}
