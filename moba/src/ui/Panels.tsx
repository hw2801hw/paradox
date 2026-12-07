import { useState } from "react";
import type { ReactNode } from "react";
import type { Game, HeroRow, Snap } from "../game/engine";
import { BLUE_IDS, HEROES, ITEMS, ITEM_MAP } from "../game/data";
import type { ItemCat } from "../game/data";
import { sfx } from "../game/sfx";
import { IconClose, IconCoin, IconSkull, IconSword, IconHand, ItemIcon, SkillIcon } from "./Icons";

const k = (n: number) => (n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n));
const fmtTime = (t: number) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

function Modal({ children, onClose, width = 900, z = 50 }: { children: ReactNode; onClose?: () => void; width?: number; z?: number }) {
  return (
    <div
      onPointerDown={(e) => e.target === e.currentTarget && onClose?.()}
      style={{ position: "absolute", inset: 0, zIndex: z, background: "rgba(2,6,12,.58)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "auto" }}
    >
      <div className="fade-up" style={{ width: `min(${width}px, 96vw)`, maxHeight: "94vh" }}>{children}</div>
    </div>
  );
}

// ---------------- Scoreboard ----------------
function Row({ r, side, snap }: { r: HeroRow; side: 0 | 1; snap: Snap }) {
  const def = HEROES[r.heroId];
  const accent = side === 0 ? "#5fb8ff" : "#ff6a6a";
  return (
    <div
      style={{
        display: "flex", alignItems: "center", gap: 8, height: 62, padding: "0 10px", overflow: "hidden", flexDirection: side === 0 ? "row" : "row",
        background: r.isMe ? "linear-gradient(90deg, rgba(220,60,80,.75), rgba(150,30,50,.45))" : "linear-gradient(90deg, rgba(20,32,56,.25), rgba(20,32,56,.05))",
        borderBottom: "1px solid rgba(160,200,255,.08)",
      }}
    >
      <div style={{ position: "relative", width: 46, height: 46, flexShrink: 0, filter: r.alive ? undefined : "grayscale(1) brightness(.6)" }}>
        <img src={def.portrait} alt="" draggable={false} style={{ width: 46, height: 46, borderRadius: 6, objectFit: "cover", border: `2px solid ${accent}` }} />
        <div className="num txo" style={{ position: "absolute", left: 2, bottom: 0, fontSize: 13 }}>{r.level}</div>
        {!r.alive && <div className="num txo" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{r.respawn}</div>}
      </div>
      <div style={{ width: 92, flexShrink: 0 }}>
        <div className="txo" style={{ fontSize: 15, fontWeight: 800 }}>{r.name}</div>
        <div className="txo" style={{ fontSize: 11, color: side === 0 ? "#ff9aa6" : "#8ec8ff", fontWeight: 700 }}>巔峰召喚師{r.id % 10 || 10}</div>
      </div>
      <div className="num txo" style={{ width: 78, textAlign: "center", fontSize: 16 }}>
        {r.k} / {r.d} / {r.a}
      </div>
      <div className="num txo" style={{ width: 50, textAlign: "center", fontSize: 15, color: "#ffe38a" }}>{r.gold}</div>
      <div style={{ display: "flex", gap: 3, flex: 1, justifyContent: "flex-end" }}>
        {Array.from({ length: 6 }).map((_, i) => {
          const it = r.items[i] ? ITEM_MAP[r.items[i]] : null;
          return it ? <ItemIcon key={i} icon={it.icon} cat={it.cat} size={25} /> : <div key={i} style={{ width: 25, height: 25, borderRadius: 5, background: "rgba(8,14,26,.6)", border: "1px solid rgba(160,190,230,.18)" }} />;
        })}
      </div>
      <span style={{ display: "none" }}>{snap.time}</span>
    </div>
  );
}

export function Scoreboard({ snap, onClose }: { snap: Snap; onClose: () => void }) {
  const [tab, setTab] = useState(0);
  const blue = snap.rows.filter((r) => r.team === 0);
  const red = snap.rows.filter((r) => r.team === 1);
  const tabs = ["戰績", "屬性", "英雄", "技能"];
  const me = snap.me;
  return (
    <Modal onClose={onClose} width={1120}>
      <div style={{ position: "relative", borderRadius: 6, overflow: "hidden", border: "2px solid #6a98d8", boxShadow: "0 12px 40px #000c, 0 0 0 1px #0a1630", background: "linear-gradient(180deg, rgba(14,24,48,.96), rgba(8,14,30,.96))" }}>
        {/* header */}
        <div style={{ display: "flex", height: 52, position: "relative" }}>
          <div style={{ flex: 1, background: "linear-gradient(90deg, #1c3f86, #2d68c8 75%, #3a78d8)", display: "flex", alignItems: "center", gap: 18, padding: "0 18px" }}>
            <span className="num txo" style={{ fontSize: 14, color: "#cfe6ff" }}>防禦塔 {snap.towers[0]}</span>
            <span className="num txo" style={{ fontSize: 16, color: "#ffe38a", display: "flex", alignItems: "center", gap: 4 }}><IconCoin />{k(snap.teamGold[0])}</span>
            <span className="num txo" style={{ marginLeft: "auto", fontSize: 12, opacity: 0.8 }}>{fmtTime(snap.time)}</span>
          </div>
          <div style={{ flex: 1, background: "linear-gradient(90deg, #b8283a, #8a1a30 30%, #5a1020)", display: "flex", alignItems: "center", gap: 18, padding: "0 70px 0 18px", justifyContent: "flex-end" }}>
            <span className="num txo" style={{ fontSize: 16, color: "#ffe38a", display: "flex", alignItems: "center", gap: 4 }}><IconCoin />{k(snap.teamGold[1])}</span>
            <span className="num txo" style={{ fontSize: 14, color: "#ffd0d0" }}>防禦塔 {snap.towers[1]}</span>
          </div>
          <div className="num txo" style={{ position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", fontSize: 32, lineHeight: "52px", whiteSpace: "nowrap" }}>
            <span style={{ color: "#bfe6ff" }}>{snap.kills[0]}</span>
            <span style={{ fontSize: 22, margin: "0 8px", color: "#fff" }}>vs</span>
            <span style={{ color: "#ffc8c8" }}>{snap.kills[1]}</span>
          </div>
          <div onPointerDown={onClose} style={{ position: "absolute", right: 8, top: 6, width: 40, height: 40, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <IconClose size={32} />
          </div>
        </div>
        <div style={{ display: "flex" }}>
          <div style={{ flex: 1, minHeight: 330 }}>
            {tab === 0 && (
              <div style={{ display: "flex" }}>
                <div style={{ flex: 1, borderRight: "1px solid rgba(160,200,255,.15)" }}>
                  <div style={{ display: "flex", height: 28, alignItems: "center", padding: "0 12px", fontSize: 12, color: "#8fb0d8", gap: 10 }}>
                    <span style={{ width: 138 }} />
                    <span style={{ width: 78, display: "flex", justifyContent: "center", gap: 10 }}><IconSword size={15} color="#8fb0d8" /><IconSkull size={15} color="#8fb0d8" /><IconHand size={15} color="#8fb0d8" /></span>
                    <span style={{ width: 50, textAlign: "center" }}>經濟</span>
                  </div>
                  {blue.map((r) => <Row key={r.id} r={r} side={0} snap={snap} />)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ height: 28 }} />
                  {red.map((r) => <Row key={r.id} r={r} side={1} snap={snap} />)}
                </div>
              </div>
            )}
            {tab === 1 && (
              <div style={{ padding: 24, display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px 40px", fontSize: 16 }}>
                {[
                  ["物理攻擊", Math.round(me.atk)], ["法術強度", Math.round(me.ap)], ["物理 / 法術防禦", Math.round(me.armor)], ["最大生命", Math.round(me.maxHp)],
                  ["移動速度", Math.round(me.speed)], ["冷卻縮減", Math.round(me.cdr * 100) + "%"], ["攻擊距離", Math.round(me.range)], ["補刀數", me.cs],
                ].map(([a, b]) => (
                  <div key={String(a)} style={{ display: "flex", justifyContent: "space-between", padding: "8px 14px", background: "rgba(80,130,210,.14)", borderRadius: 6 }}>
                    <span className="txo" style={{ color: "#a8c8f0" }}>{a}</span>
                    <span className="num txo">{b}</span>
                  </div>
                ))}
              </div>
            )}
            {tab === 2 && (
              <div style={{ padding: 24, display: "flex", gap: 22, alignItems: "center" }}>
                <img src={me.hero.portrait} alt="" draggable={false} style={{ width: 200, height: 200, borderRadius: 12, border: "3px solid #e6c97a", objectFit: "cover" }} />
                <div>
                  <div className="txo" style={{ fontSize: 30, fontWeight: 900 }}>{me.hero.name} <span style={{ fontSize: 16, color: "#ffe38a" }}>{me.hero.title}</span></div>
                  <div className="txo" style={{ fontSize: 14, color: "#8ec8ff", margin: "4px 0 10px" }}>{me.hero.roleName} · 等級 {me.level}</div>
                  <div style={{ fontSize: 15, lineHeight: 1.7, color: "#d8e6f8", maxWidth: 480 }}>{me.hero.blurb}</div>
                </div>
              </div>
            )}
            {tab === 3 && (
              <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
                {me.hero.skills.map((s, i) => (
                  <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", padding: 10, background: "rgba(80,130,210,.14)", borderRadius: 8 }}>
                    <SkillIcon name={s.icon} color={me.hero.col.glow} size={52} />
                    <div style={{ flex: 1 }}>
                      <div className="txo" style={{ fontWeight: 800, fontSize: 16 }}>{s.name} <span style={{ fontSize: 12, color: "#ffe38a" }}>Lv.{me.skillLv[i]} · 冷卻 {s.cd}s</span></div>
                      <div style={{ fontSize: 13, color: "#c4d8f0", marginTop: 2 }}>{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ width: 54, background: "linear-gradient(180deg,#1a3a78,#0e2048)", borderLeft: "1px solid #6a98d8", display: "flex", flexDirection: "column" }}>
            {tabs.map((t, i) => (
              <div
                key={t}
                onPointerDown={() => setTab(i)}
                style={{
                  flex: 1, writingMode: "vertical-rl", textAlign: "center", fontSize: 16, fontWeight: 800, letterSpacing: ".3em", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  background: tab === i ? "linear-gradient(90deg, rgba(120,190,255,.45), rgba(120,190,255,.1))" : "transparent", color: tab === i ? "#fff" : "#8fb0d8",
                  borderBottom: "1px solid rgba(160,200,255,.15)", borderRight: tab === i ? "3px solid #8fd6ff" : "3px solid transparent",
                }}
              >
                {t}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ---------------- Shop ----------------
export function Shop({ game, snap, onClose }: { game: Game; snap: Snap; onClose: () => void }) {
  const [cat, setCat] = useState<ItemCat | "all">("all");
  const me = snap.me;
  const cats: [ItemCat | "all", string][] = [["all", "全部"], ["atk", "攻擊"], ["ap", "法術"], ["def", "防禦"], ["move", "移動"]];
  const list = ITEMS.filter((i) => cat === "all" || i.cat === cat);
  return (
    <Modal onClose={onClose} width={760}>
      <div style={{ borderRadius: 10, overflow: "hidden", border: "2px solid #c9a85a", background: "linear-gradient(180deg, rgba(22,30,52,.97), rgba(10,14,28,.97))", boxShadow: "0 14px 44px #000c" }}>
        <div style={{ display: "flex", alignItems: "center", padding: "10px 16px", background: "linear-gradient(90deg,#5a3c10,#2a1c08)", borderBottom: "2px solid #c9a85a" }}>
          <div className="txo" style={{ fontSize: 22, fontWeight: 900, color: "#ffe9a6", letterSpacing: ".15em" }}>裝備商店</div>
          <div className="num txo" style={{ marginLeft: 24, fontSize: 20, color: "#ffe38a", display: "flex", alignItems: "center", gap: 6 }}><IconCoin size={20} />{me.gold}</div>
          <div style={{ marginLeft: "auto", cursor: "pointer" }} onPointerDown={onClose}><IconClose size={30} /></div>
        </div>
        <div style={{ display: "flex", gap: 6, padding: "10px 16px 4px" }}>
          {cats.map(([id, label]) => (
            <div key={id} onPointerDown={() => setCat(id)} className="txo" style={{ padding: "5px 18px", borderRadius: 16, cursor: "pointer", fontWeight: 800, fontSize: 14, background: cat === id ? "linear-gradient(#ffe58a,#d89a22)" : "rgba(120,150,200,.18)", color: cat === id ? "#4a2a00" : "#cfe0f8", textShadow: cat === id ? "none" : undefined }}>{label}</div>
          ))}
        </div>
        <div className="scroll-thin" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10, padding: "10px 16px 14px", maxHeight: "48vh", overflowY: "auto" }}>
          {list.map((it) => {
            const owned = me.items.includes(it.id);
            const can = me.gold >= it.cost && !owned && me.items.length < 6;
            return (
              <div
                key={it.id}
                onPointerDown={() => (owned ? game.sell(game.me, it.id) : game.buy(game.me, it.id))}
                style={{
                  display: "flex", gap: 10, padding: 8, borderRadius: 8, cursor: "pointer", alignItems: "center",
                  background: owned ? "linear-gradient(90deg, rgba(80,200,120,.28), rgba(40,90,60,.2))" : can ? "linear-gradient(90deg, rgba(255,210,100,.2), rgba(120,100,40,.12))" : "rgba(40,54,84,.45)",
                  border: `1px solid ${owned ? "#6ad88a" : can ? "#e6c97a" : "rgba(140,170,220,.2)"}`,
                }}
              >
                <ItemIcon icon={it.icon} cat={it.cat} size={48} dim={!can && !owned} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="txo" style={{ fontWeight: 800, fontSize: 14 }}>{it.name}</div>
                  <div style={{ fontSize: 11, color: "#b4c8e4", lineHeight: 1.35 }}>{it.desc}</div>
                  <div className="num txo" style={{ fontSize: 13, color: owned ? "#8affb0" : can ? "#ffe38a" : "#ff9a8a", display: "flex", alignItems: "center", gap: 3, marginTop: 2 }}>
                    {owned ? "已擁有 · 點擊出售" : (<><IconCoin size={13} />{it.cost}</>)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}

// ---------------- Menu ----------------
export function PauseMenu({ game, onResume, onRestart, onExit }: { game: Game; onResume: () => void; onRestart: () => void; onExit: () => void }) {
  const [snd, setSnd] = useState(sfx.enabled);
  const [q, setQ] = useState(game.quality);
  const opt = (label: string, v: number) => (
    <div key={v} onPointerDown={() => { game.setQuality(v); setQ(v); }} className="txo" style={{ flex: 1, textAlign: "center", padding: "7px 0", borderRadius: 8, cursor: "pointer", fontWeight: 800, background: Math.abs(q - v) < 0.08 ? "linear-gradient(#5cc0ff,#2a7fe0)" : "rgba(120,150,200,.2)", border: "1px solid rgba(190,220,255,.4)" }}>{label}</div>
  );
  return (
    <Modal width={420} z={60}>
      <div className="glass" style={{ borderRadius: 14, padding: 24, border: "2px solid #8fb8f0" }}>
        <div className="txo" style={{ textAlign: "center", fontSize: 26, fontWeight: 900, letterSpacing: ".3em", marginBottom: 16 }}>遊戲暫停</div>
        <div className="txo" style={{ fontSize: 13, color: "#9bb8e0", marginBottom: 6 }}>畫質</div>
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>{opt("流暢", 0.7)}{opt("標準", 0.85)}{opt("高清", 1)}</div>
        <div onPointerDown={() => { sfx.enabled = !snd; setSnd(!snd); }} className="txo" style={{ display: "flex", justifyContent: "space-between", padding: "9px 14px", borderRadius: 8, background: "rgba(120,150,200,.2)", cursor: "pointer", fontWeight: 800, marginBottom: 18 }}>
          <span>音效</span>
          <span style={{ color: snd ? "#7dff9a" : "#ff9a8a" }}>{snd ? "開啟" : "關閉"}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <button className="gold-btn" onPointerDown={onResume} style={{ padding: "10px 0", borderRadius: 10, fontSize: 18 }}>繼續遊戲</button>
          <button className="blue-btn" onPointerDown={onRestart} style={{ padding: "9px 0", borderRadius: 10, fontSize: 16 }}>重新開始</button>
          <button className="blue-btn" onPointerDown={onExit} style={{ padding: "9px 0", borderRadius: 10, fontSize: 16, filter: "hue-rotate(150deg)" }}>返回英雄選擇</button>
        </div>
      </div>
    </Modal>
  );
}

// ---------------- Start ----------------
export function StartScreen({ hero, onPick, onStart }: { hero: string; onPick: (id: string) => void; onStart: () => void }) {
  const d = HEROES[hero];
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 70, pointerEvents: "auto", overflow: "hidden", background: "radial-gradient(ellipse at 30% 40%, rgba(10,30,60,.55), rgba(2,6,14,.9))", backdropFilter: "blur(4px)" }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: "2vh 3vw", gap: "3vw", flexWrap: "wrap", overflowY: "auto" }}>
        {/* left info */}
        <div style={{ flex: "1 1 420px", maxWidth: 560 }} className="fade-up">
          <div className="txo" style={{ fontSize: 14, letterSpacing: ".5em", color: "#8fd6ff", fontWeight: 800 }}>5 V 5 · MOBA ARENA</div>
          <div className="shine-text" style={{ fontSize: "clamp(40px, 7vw, 76px)", fontWeight: 900, lineHeight: 1.05, letterSpacing: ".08em", filter: "drop-shadow(0 4px 6px #000)" }}>蒼穹戰場</div>
          <div className="txo" style={{ fontSize: 15, color: "#cfe0f8", margin: "8px 0 18px", lineHeight: 1.7 }}>選擇你的英雄,與三名 AI 隊友並肩作戰,推倒敵方防禦塔、摧毀敵方水晶,贏得勝利!</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {BLUE_IDS.map((id) => {
              const h = HEROES[id];
              const on = id === hero;
              return (
                <div key={id} onPointerDown={() => onPick(id)} style={{ cursor: "pointer", textAlign: "center", transform: on ? "translateY(-6px) scale(1.06)" : undefined, transition: "transform .15s" }}>
                  <div style={{ width: 78, height: 78, borderRadius: 12, padding: 3, background: on ? "linear-gradient(135deg,#fff2b0,#f2a81c,#fff2b0)" : "linear-gradient(135deg,#6a88b8,#1c2c48)", boxShadow: on ? "0 0 22px #ffc93a" : "0 3px 8px #000a" }}>
                    <img src={h.portrait} alt="" draggable={false} style={{ width: "100%", height: "100%", borderRadius: 9, objectFit: "cover", filter: on ? undefined : "brightness(.7) saturate(.8)" }} />
                  </div>
                  <div className="txo" style={{ fontSize: 13, fontWeight: 800, marginTop: 4, color: on ? "#ffe38a" : "#cfe0f8" }}>{h.name}</div>
                  <div style={{ fontSize: 10, color: "#8fb0d8" }}>{h.roleName}</div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 20, display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
            <button className="gold-btn" onPointerDown={onStart} style={{ padding: "14px 56px", borderRadius: 40, fontSize: 24, letterSpacing: ".3em" }}>開始對戰</button>
            <div className="txo" style={{ fontSize: 12, color: "#9bb8e0", lineHeight: 1.6 }}>WASD 移動 · J 普攻<br />U / I / O 技能 · K 閃現</div>
          </div>
        </div>
        {/* right hero card */}
        <div className="fade-up" style={{ flex: "0 1 400px", minWidth: 280 }}>
          <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", border: "2px solid #e6c97a", boxShadow: "0 14px 40px #000c, 0 0 40px rgba(120,190,255,.25)", background: "#08101c" }}>
            <img key={hero} src={d.portrait} alt="" draggable={false} style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover", display: "block", animation: "fadeUp .4s" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "36px 16px 12px", background: "linear-gradient(transparent, rgba(4,8,16,.95))" }}>
              <div className="txo" style={{ fontSize: 30, fontWeight: 900 }}>{d.name} <span style={{ fontSize: 15, color: "#ffe38a", fontWeight: 700 }}>{d.title}</span></div>
              <div className="txo" style={{ fontSize: 12, color: "#cfe0f8", lineHeight: 1.5, marginTop: 2 }}>{d.blurb}</div>
            </div>
            <div className="txo" style={{ position: "absolute", top: 12, left: 12, padding: "3px 14px", borderRadius: 14, fontWeight: 900, fontSize: 13, background: "linear-gradient(#5cc0ff,#2a7fe0)", border: "1px solid #bfe6ff" }}>{d.roleName}</div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            {d.skills.map((s, i) => (
              <div key={i} className="glass" style={{ flex: 1, borderRadius: 10, padding: 8, textAlign: "center" }}>
                <div style={{ display: "flex", justifyContent: "center" }}><SkillIcon name={s.icon} color={d.col.glow} size={44} /></div>
                <div className="txo" style={{ fontSize: 12, fontWeight: 800, marginTop: 4 }}>{s.name}</div>
                <div style={{ fontSize: 10, color: "#9bb8e0", lineHeight: 1.3, marginTop: 2 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------- Game over ----------------
export function GameOver({ snap, onAgain, onMenu }: { snap: Snap; onAgain: () => void; onMenu: () => void }) {
  const win = snap.winner === 0;
  const me = snap.rows.find((r) => r.isMe)!;
  return (
    <Modal width={620} z={65}>
      <div style={{ textAlign: "center", position: "relative" }}>
        <div
          className="shine-text"
          style={{
            fontSize: "clamp(56px,11vw,120px)", fontWeight: 900, letterSpacing: ".15em", lineHeight: 1.1,
            filter: `drop-shadow(0 6px 8px #000) drop-shadow(0 0 24px ${win ? "rgba(255,210,80,.9)" : "rgba(120,140,200,.7)"})`,
            ...(win ? {} : { background: "linear-gradient(100deg,#cfd8e8 20%,#8a9ab8 50%,#cfd8e8 80%)", WebkitBackgroundClip: "text", backgroundClip: "text" }),
          }}
        >
          {win ? "勝 利" : "失 敗"}
        </div>
        <div className="glass" style={{ borderRadius: 14, padding: "16px 22px", margin: "10px auto 18px", maxWidth: 480, border: `2px solid ${win ? "#e6c97a" : "#8a9ab8"}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img src={HEROES[me.heroId].portrait} alt="" style={{ width: 72, height: 72, borderRadius: 12, border: "2px solid #e6c97a", objectFit: "cover" }} />
            <div style={{ textAlign: "left", flex: 1 }}>
              <div className="txo" style={{ fontSize: 22, fontWeight: 900 }}>{me.name} <span style={{ fontSize: 13, color: "#ffe38a" }}>Lv.{me.level}</span></div>
              <div className="num txo" style={{ fontSize: 24 }}>{me.k} / {me.d} / {me.a}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="txo" style={{ fontSize: 12, color: "#9bb8e0" }}>對戰時長</div>
              <div className="num txo" style={{ fontSize: 22 }}>{fmtTime(snap.time)}</div>
              <div className="num txo" style={{ fontSize: 13, color: "#ffe38a" }}>經濟 {k(me.gold)} · 補刀 {me.cs}</div>
            </div>
          </div>
          <div className="num txo" style={{ marginTop: 10, fontSize: 20 }}>
            <span style={{ color: "#6ec6ff" }}>{snap.kills[0]}</span> <span style={{ fontSize: 14 }}>vs</span> <span style={{ color: "#ff7a7a" }}>{snap.kills[1]}</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
          <button className="gold-btn" onPointerDown={onAgain} style={{ padding: "12px 38px", borderRadius: 30, fontSize: 20 }}>再來一局</button>
          <button className="blue-btn" onPointerDown={onMenu} style={{ padding: "12px 30px", borderRadius: 30, fontSize: 18 }}>返回選擇</button>
        </div>
      </div>
    </Modal>
  );
}
