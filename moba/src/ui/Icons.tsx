import type { ReactNode } from "react";

const W = "#ffffff";

function glyph(name: string, c: string): ReactNode {
  const st = { fill: "none", stroke: W, strokeWidth: 4.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "slash":
      return (
        <>
          <path d="M8 54 C22 30 38 18 57 8 C47 26 30 42 8 54Z" fill={W} />
          <path d="M16 58 C30 44 46 34 60 30" {...st} stroke={c} />
          <path d="M6 40 C14 30 24 24 34 20" {...st} strokeWidth={3} stroke={c} />
        </>
      );
    case "spin":
      return (
        <>
          {[0, 120, 240].map((r) => (
            <g key={r} transform={`rotate(${r} 32 32)`}>
              <path d="M32 9 A23 23 0 0 1 53 24" {...st} />
              <path d="M53 24 L44 24 L51 33Z" fill={W} stroke={W} strokeWidth={1} />
            </g>
          ))}
          <circle cx="32" cy="32" r="5" fill={c} />
        </>
      );
    case "leap":
      return (
        <>
          <path d="M32 5 L47 24 H38 V40 H26 V24 H17Z" fill={W} />
          <path d="M8 50 Q32 62 56 50" {...st} stroke={c} />
          <path d="M14 56 L8 62 M50 56 L56 62 M32 58 L32 64" {...st} strokeWidth={3} stroke={c} />
        </>
      );
    case "bolt":
      return (
        <>
          <path d="M42 6 A26 26 0 1 0 42 58 A19 19 0 1 1 42 6Z" fill={W} />
          <path d="M30 32 H60" {...st} stroke={c} />
          <path d="M60 32 L50 25 V39Z" fill={c} />
        </>
      );
    case "ring":
      return (
        <>
          <circle cx="32" cy="32" r="24" {...st} />
          <circle cx="32" cy="32" r="13" {...st} stroke={c} />
          <circle cx="32" cy="32" r="4" fill={W} />
          <path d="M32 2 V10 M32 54 V62 M2 32 H10 M54 32 H62" {...st} strokeWidth={3} />
        </>
      );
    case "meteor":
      return (
        <>
          <circle cx="42" cy="22" r="13" fill={W} />
          <path d="M34 30 L8 56 M42 36 L20 58 M30 22 L8 40" {...st} stroke={c} strokeWidth={5} />
        </>
      );
    case "arrow":
      return (
        <>
          <path d="M10 54 L50 14" {...st} />
          <path d="M58 6 L40 12 L52 24Z" fill={W} />
          <path d="M10 54 L8 42 M10 54 L22 56 M18 46 L14 36 M18 46 L28 48" {...st} strokeWidth={3} stroke={c} />
        </>
      );
    case "rain":
      return (
        <>
          {[16, 32, 48].map((x, i) => (
            <g key={x}>
              <path d={`M${x} ${6 + i * 3} V${36 + i * 3}`} {...st} />
              <path d={`M${x} ${46 + i * 3} L${x - 7} ${34 + i * 3} H${x + 7}Z`} fill={W} />
            </g>
          ))}
          <ellipse cx="32" cy="56" rx="26" ry="6" {...st} stroke={c} strokeWidth={3} />
        </>
      );
    case "snipe":
      return (
        <>
          <circle cx="32" cy="32" r="19" {...st} />
          <path d="M32 4 V18 M32 46 V60 M4 32 H18 M46 32 H60" {...st} />
          <circle cx="32" cy="32" r="4" fill={c} />
          <path d="M6 58 L58 6" {...st} stroke={c} strokeWidth={3} />
        </>
      );
    case "lotus":
      return (
        <>
          {[-64, -32, 0, 32, 64].map((a) => (
            <ellipse key={a} cx="32" cy="26" rx="7" ry="17" transform={`rotate(${a} 32 46)`} fill={a === 0 ? W : c} stroke={W} strokeWidth={2} />
          ))}
          <path d="M14 56 Q32 48 50 56" {...st} strokeWidth={3} />
        </>
      );
    case "heal":
      return (
        <>
          <path d="M25 10 h14 v15 h15 v14 h-15 v15 h-14 v-15 h-15 v-14 h15z" fill={W} />
          <circle cx="32" cy="32" r="27" {...st} stroke={c} strokeWidth={3} />
        </>
      );
    case "bloom":
      return (
        <>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <circle key={a} cx={32 + Math.cos((a * Math.PI) / 180) * 16} cy={32 + Math.sin((a * Math.PI) / 180) * 16} r="10" fill={a % 120 === 0 ? W : c} stroke={W} strokeWidth={2} />
          ))}
          <circle cx="32" cy="32" r="8" fill="#ffe27a" stroke={W} strokeWidth={2} />
        </>
      );
    case "dash":
      return (
        <>
          <path d="M8 12 L28 32 L8 52" {...st} stroke={c} />
          <path d="M26 12 L46 32 L26 52" {...st} />
          <path d="M44 12 L62 32 L44 52" {...st} stroke={c} />
        </>
      );
    case "quake":
      return (
        <>
          <path d="M34 4 L26 20 L38 28 L24 44 L32 60" {...st} />
          <path d="M26 20 L8 24 M38 28 L58 24 M24 44 L8 50 M32 52 L54 54" {...st} strokeWidth={3} stroke={c} />
        </>
      );
    case "shield":
      return (
        <>
          <path d="M32 4 L56 13 V32 C56 47 45 56 32 62 C19 56 8 47 8 32 V13Z" fill={W} />
          <path d="M32 12 L48 18 V32 C48 42 40 49 32 54Z" fill={c} />
        </>
      );
    case "blades":
      return (
        <>
          <path d="M10 10 L50 50 M54 10 L14 50" {...st} />
          <path d="M8 56 L18 46 M56 56 L46 46" {...st} stroke={c} strokeWidth={6} />
          <circle cx="32" cy="30" r="5" fill={c} />
        </>
      );
    default:
      return <circle cx="32" cy="32" r="14" fill={W} />;
  }
}

export function SkillIcon({ name, color, size = 64 }: { name: string; color: string; size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle at 35% 28%, ${color}ee 0%, ${color}77 38%, #0c1424 82%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "inset 0 0 12px rgba(0,0,0,.7)",
      }}
    >
      <svg viewBox="0 0 64 64" width={size * 0.66} height={size * 0.66} style={{ filter: `drop-shadow(0 0 4px ${color}) drop-shadow(0 1px 1px #000)` }}>
        {glyph(name, color)}
      </svg>
    </div>
  );
}

const CAT: Record<string, [string, string]> = {
  atk: ["#ff9a5a", "#7a1c10"],
  ap: ["#c58aff", "#35146a"],
  def: ["#7ab8ff", "#12305a"],
  move: ["#6ee8b0", "#0c4a3a"],
};

function itemGlyph(icon: string): ReactNode {
  const st = { fill: "none", stroke: "#fff", strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (icon) {
    case "sword":
      return (<><path d="M14 50 L46 18 L50 14 L48 22 L20 54Z" fill="#fff" /><path d="M10 42 L22 54 M8 56 L16 48" {...st} /></>);
    case "greatsword":
      return (<><path d="M32 4 L40 16 V42 H24 V16Z" fill="#fff" /><path d="M16 42 H48 M32 42 V58" {...st} /></>);
    case "axe":
      return (<><path d="M20 58 L44 10" {...st} /><path d="M40 8 C58 12 58 34 40 38 C46 28 44 18 40 8Z" fill="#fff" /></>);
    case "book":
      return (<><path d="M10 12 H30 Q32 12 32 14 V54 Q30 50 10 50Z M54 12 H34 Q32 12 32 14 V54 Q34 50 54 50Z" fill="#fff" /><path d="M18 22 H26 M38 22 H46" {...st} strokeWidth={2.5} stroke="#7a4ad8" /></>);
    case "staff":
      return (<><path d="M16 58 L40 24" {...st} /><circle cx="44" cy="18" r="11" fill="#fff" /><circle cx="44" cy="18" r="5" fill="#b97aff" /></>);
    case "crown":
      return (<><path d="M8 48 L12 20 L24 32 L32 14 L40 32 L52 20 L56 48Z" fill="#fff" /><path d="M10 54 H54" {...st} /></>);
    case "armor":
      return (<><path d="M12 12 L24 8 Q32 16 40 8 L52 12 L56 26 L46 28 V56 H18 V28 L8 26Z" fill="#fff" /></>);
    case "heart":
      return (<path d="M32 56 C8 38 8 14 24 14 C29 14 32 18 32 18 C32 18 35 14 40 14 C56 14 56 38 32 56Z" fill="#fff" />);
    case "ring":
      return (<><circle cx="32" cy="38" r="16" {...st} strokeWidth={7} /><path d="M32 22 L26 10 H38Z" fill="#fff" /></>);
    case "shield":
      return (<path d="M32 4 L56 13 V32 C56 47 45 56 32 62 C19 56 8 47 8 32 V13Z" fill="#fff" />);
    case "boot":
      return (<path d="M18 8 H34 V30 L56 40 V54 H12 V36 Q18 30 18 22Z" fill="#fff" />);
    default:
      return <circle cx="32" cy="32" r="14" fill="#fff" />;
  }
}

export function ItemIcon({ icon, cat, size = 40, dim = false }: { icon: string; cat: string; size?: number; dim?: boolean }) {
  const [a, b] = CAT[cat] ?? CAT.atk;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.16,
        background: `linear-gradient(145deg, ${a} 0%, ${b} 85%)`,
        border: "2px solid #e6c97a",
        boxShadow: "inset 0 0 8px rgba(0,0,0,.55), 0 1px 3px #000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: dim ? 0.5 : 1,
      }}
    >
      <svg viewBox="0 0 64 64" width={size * 0.66} height={size * 0.66} style={{ filter: "drop-shadow(0 1px 1.5px #000)" }}>
        {itemGlyph(icon)}
      </svg>
    </div>
  );
}

// ---- HUD glyphs ----
type P = { size?: number; color?: string };
const svgp = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24" });

export const IconSword = ({ size = 24, color = "#7ec8ff" }: P) => (
  <svg {...svgp(size)} fill={color} style={{ filter: "drop-shadow(0 1px 2px #000a)" }}><path d="M19.5 2 22 4.5l-1 5.6-9.4 9.4-1.8-1.8L19 8.4 19.5 2ZM3.2 16.3l4.5 4.5-2.4 1.2-.3-1.3-1.4.5-1.3-1.3.5-1.4-1.3-.3 1.2-2.4Zm2.1-1.6 1.4-1.4 4 4-1.4 1.4-4-4Z" /></svg>
);
export const IconShield = ({ size = 24, color = "#f2f6ff" }: P) => (
  <svg {...svgp(size)} fill={color} style={{ filter: "drop-shadow(0 1px 2px #000a)" }}><path d="M12 2 20 5v6c0 5-3.4 9-8 11-4.6-2-8-6-8-11V5l8-3Z" opacity=".95" /></svg>
);
export const IconFlag = ({ size = 24, color = "#58e07a" }: P) => (
  <svg {...svgp(size)} fill={color} style={{ filter: "drop-shadow(0 1px 2px #000a)" }}><path d="M5 2h2v20H5V2Zm3 1 12 4.5L8 12V3Z" /></svg>
);
export const IconChat = ({ size = 24, color = "#7ec8ff" }: P) => (
  <svg {...svgp(size)} style={{ filter: "drop-shadow(0 1px 2px #000a)" }}><path d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.5 3.4 6L4.5 21l4.2-2.2c1 .3 2.1.4 3.3.4 5.5 0 10-3.6 10-8S17.500 3 12 3Z" fill={color} /><circle cx="7.500" cy="11" r="1.400" fill="#0b1d33" /><circle cx="12" cy="11" r="1.400" fill="#0b1d33" /><circle cx="16.500" cy="11" r="1.400" fill="#0b1d33" /></svg>
);
export const IconGear = ({ size = 24, color = "#3aa0ff" }: P) => (
  <svg {...svgp(size)} fill={color} style={{ filter: "drop-shadow(0 1px 3px #000a)" }}><path d="M19.400 13a7.800 7.800 0 0 0 0-2l2.100-1.600-2-3.500-2.500 1a7.600 7.600 0 0 0-1.700-1L14.900 3h-4l-.4 2.900c-.6.300-1.200.600-1.700 1l-2.500-1-2 3.500L6.400 11a7.800 7.800 0 0 0 0 2l-2.100 1.600 2 3.500 2.500-1c.5.400 1.100.7 1.700 1l.4 2.900h4l.4-2.900c.6-.3 1.200-.6 1.700-1l2.500 1 2-3.500L19.400 13ZM12.900 15.500a3.500 3.500 0 1 1 0-7 3.500 3.500 0 0 1 0 7Z" /></svg>
);
export const IconSkull = ({ size = 18, color = "#e6ecf5" }: P) => (
  <svg {...svgp(size)} fill={color}><path d="M12 2C7 2 4 5.500 4 10c0 2.700 1.200 4.500 3 5.700V19h2v-2h2v2h2v-2h2v2h2v-3.300c1.800-1.200 3-3 3-5.700 0-4.500-3-8-8-8Zm-3.500 9a1.800 1.800 0 1 1 0-3.600 1.800 1.800 0 0 1 0 3.600Zm7 0a1.800 1.800 0 1 1 0-3.600 1.800 1.800 0 0 1 0 3.600Z" /></svg>
);
export const IconHand = ({ size = 18, color = "#e6ecf5" }: P) => (
  <svg {...svgp(size)} fill={color}><path d="M12 2c-1 0-1.800.8-1.800 1.800V10h-1V5.500c0-1-.8-1.800-1.800-1.800S5.600 4.500 5.600 5.500V14c0 4.400 3 8 7 8s6.800-3 6.800-7V8.500c0-1-.8-1.800-1.800-1.800s-1.800.8-1.800 1.800V10h-1V3.800C13.800 2.800 13 2 12 2Z" /></svg>
);
export const IconList = ({ size = 22, color = "#e6ecf5" }: P) => (
  <svg {...svgp(size)} fill={color}><path d="M4 5h2v2H4V5Zm4 0h12v2H8V5ZM4 11h2v2H4v-2Zm4 0h12v2H8v-2ZM4 17h2v2H4v-2Zm4 0h12v2H8v-2Z" /></svg>
);
export const IconBag = ({ size = 26 }: P) => (
  <svg {...svgp(size)} style={{ filter: "drop-shadow(0 1px 2px #000a)" }}>
    <path d="M9 3h6l-1.200 3h-3.600L9 3Z" fill="#c78a1c" />
    <path d="M8.500 6.500h7c3 2.500 4.500 6 4.500 9 0 3-2.500 5-8 5s-8-2-8-5c0-3 1.500-6.500 4.500-9Z" fill="#f6c84a" stroke="#a8700e" strokeWidth=".8" />
    <text x="12" y="17.500" textAnchor="middle" fontSize="9" fontWeight="900" fill="#8a5206" fontFamily="sans-serif">S</text>
  </svg>
);
export const IconSpeaker = ({ size = 22, color = "#8fd0ff" }: P) => (
  <svg {...svgp(size)} fill={color}><path d="M3 9v6h4l5 4V5L7 9H3Zm13.500 3a4.500 4.500 0 0 0-2.500-4v8a4.500 4.500 0 0 0 2.500-4ZM14 3.200v2.100a7 7 0 0 1 0 13.400v2.100a9 9 0 0 0 0-17.600Z" /></svg>
);
export const IconMic = ({ size = 22, color = "#9aa6b8" }: P) => (
  <svg {...svgp(size)} fill={color}><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.900V21h2v-3.100A7 7 0 0 0 19 11h-2Z" /><path d="M3 3l18 18" stroke={color} strokeWidth="2" /></svg>
);
export const IconPlus = ({ size = 22, color = "#8fd0ff" }: P) => (
  <svg {...svgp(size)}><path d="M12 3C6.500 3 2 6.600 2 11c0 2.400 1.300 4.500 3.400 6L4.500 21l4.200-2.200c1 .3 2.100.4 3.300.4 5.500 0 10-3.600 10-8S17.500 3 12 3Z" fill={color} /><path d="M11 7h2v3h3v2h-3v3h-2v-3H8v-2h3V7Z" fill="#0b1d33" /></svg>
);
export const IconWifi = ({ size = 14, color = "#5df08a" }: P) => (
  <svg {...svgp(size)} fill={color}><path d="M12 18.500 9.500 16a3.500 3.500 0 0 1 5 0L12 18.500ZM12 12c-2 0-3.800.8-5.100 2.100L5.500 12.700A8.500 8.500 0 0 1 12 10a8.500 8.500 0 0 1 6.500 2.700l-1.400 1.400A7.400 7.400 0 0 0 12 12ZM12 6c-3.600 0-6.800 1.500-9.100 3.800L1.500 8.400A15 15 0 0 1 12 4a15 15 0 0 1 10.500 4.400l-1.400 1.400A13 13 0 0 0 12 6Z" /></svg>
);
export const IconCoin = ({ size = 14 }: P) => (
  <svg {...svgp(size)}><circle cx="12" cy="12" r="10" fill="#f6c84a" stroke="#a8700e" strokeWidth="1.500" /><circle cx="12" cy="12" r="6" fill="none" stroke="#c78a1c" strokeWidth="1.500" /></svg>
);
export const IconHome = ({ size = 30 }: P) => (
  <svg {...svgp(size)} style={{ filter: "drop-shadow(0 0 5px #4cc9ff)" }}>
    <path d="M12 2c3 3.500 6 6 6 10a6 6 0 0 1-12 0c0-4 3-6.500 6-10Z" fill="#7fd6ff" />
    <path d="M12 6c1.800 2.200 3.500 3.800 3.500 6a3.500 3.500 0 0 1-7 0c0-2.200 1.700-3.800 3.500-6Z" fill="#e8fbff" />
  </svg>
);
export const IconHeal = ({ size = 30 }: P) => (
  <svg {...svgp(size)} style={{ filter: "drop-shadow(0 0 5px #6aff8a)" }}>
    <path d="M4 20C4 9 12 3 21 3c0 9-6 17-17 17Z" fill="#8cf06a" stroke="#2a8a2a" strokeWidth="1" />
    <path d="M7 17C10 12 13 9 17 7" stroke="#e8ffd8" strokeWidth="1.800" strokeLinecap="round" fill="none" />
    <path d="M12 8h3v3h3v3h-3v3h-3v-3H9v-3h3V8Z" fill="#ffd84a" opacity=".95" />
  </svg>
);
export const IconFlash = ({ size = 26 }: P) => (
  <svg {...svgp(size)} fill="none" stroke="#bfe8ff" strokeWidth="2" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 4px #4cc9ff)" }}>
    <path d="M12 5a7 7 0 1 1-6.500 4.400" /><path d="M4 5.500 6 10l4.500-1.800" fill="#bfe8ff" />
  </svg>
);
export const IconHelmet = ({ size = 26, color = "#cfe0f2" }: P) => (
  <svg {...svgp(size)} fill={color} style={{ filter: "drop-shadow(0 1px 2px #000a)" }}>
    <path d="M12 3c-4 0-7 3-7 7v6l3 2v3h2v-3h4v3h2v-3l3-2v-6c0-4-3-7-7-7Zm-4 8h8v3h-2.500v-1.500h-3V14H8v-3Z" />
  </svg>
);
export const IconCamera = ({ size = 26, color = "#e6f4ff" }: P) => (
  <svg {...svgp(size)} fill={color}><path d="M3 7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2.500l5-3v11l-5-3V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" /></svg>
);
export const IconBattery = ({ size = 22 }: P) => (
  <svg width={size} height={size * 0.55} viewBox="0 0 26 14"><rect x="1" y="1.500" width="21" height="11" rx="2.500" fill="none" stroke="#e8eef8" strokeWidth="1.500" /><rect x="3.500" y="4" width="14" height="6" rx="1" fill="#e8eef8" /><rect x="23" y="5" width="2.500" height="4" rx="1" fill="#e8eef8" /></svg>
);
export const IconClose = ({ size = 22, color = "#fff" }: P) => (
  <svg {...svgp(size)} stroke={color} strokeWidth="3" strokeLinecap="round"><path d="M5 5l14 14M19 5 5 19" /></svg>
);
