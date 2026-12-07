import jin from "../assets/heroes/jin.jpg";
import chan from "../assets/heroes/chan.jpg";
import yu from "../assets/heroes/yu.jpg";
import lian from "../assets/heroes/lian.jpg";
import pan from "../assets/heroes/pan.jpg";
import gu from "../assets/heroes/gu.jpg";
import mo from "../assets/heroes/mo.jpg";
import bai from "../assets/heroes/bai.jpg";
import ao from "../assets/heroes/ao.jpg";
import tie from "../assets/heroes/tie.jpg";

export type Team = 0 | 1;
export type SkillKind = "dash" | "nova" | "shot" | "zone" | "buff" | "leap";
export type Role = "warrior" | "mage" | "archer" | "support" | "tank" | "assassin";
export type WeaponKind = "sword" | "staff" | "bow" | "dagger" | "hammer" | "spear";

export interface SkillDef {
  name: string;
  desc: string;
  kind: SkillKind;
  cd: number;
  dmg: number;
  scale: number;
  ap?: boolean;
  range: number;
  radius: number;
  icon: string;
  stun?: number;
  slow?: number;
  heal?: boolean;
  ticks?: number;
  pierce?: boolean;
}

export interface HeroDef {
  id: string;
  name: string;
  title: string;
  role: Role;
  roleName: string;
  portrait: string;
  hp: number;
  hpG: number;
  atk: number;
  atkG: number;
  ap: number;
  apG: number;
  armor: number;
  armorG: number;
  speed: number;
  range: number;
  atkInt: number;
  weapon: WeaponKind;
  col: { main: string; sub: string; hair: string; glow: string; skin: string };
  skills: SkillDef[];
  blurb: string;
}

const sk = (
  name: string,
  desc: string,
  kind: SkillKind,
  cd: number,
  dmg: number,
  scale: number,
  range: number,
  radius: number,
  icon: string,
  extra: Partial<SkillDef> = {}
): SkillDef => ({ name, desc, kind, cd, dmg, scale, range, radius, icon, ...extra });

export const HEROES: Record<string, HeroDef> = {
  jin: {
    id: "jin", name: "燼", title: "蒼焰劍客", role: "warrior", roleName: "戰士", portrait: jin,
    hp: 3600, hpG: 400, atk: 150, atkG: 17, ap: 0, apG: 0, armor: 95, armorG: 9, speed: 345, range: 150, atkInt: 0.85,
    weapon: "sword",
    col: { main: "#1c2c5a", sub: "#3aa7ff", hair: "#eaf3ff", glow: "#4cc9ff", skin: "#f3d6bc" },
    blurb: "背負蒼炎的劍客,以迅捷突進與旋風斬切入戰場,終結技躍起重擊並眩暈範圍內的敵人。",
    skills: [
      sk("蒼焰斬", "向前突進並斬擊路徑上的敵人。", "dash", 5, 150, 0.9, 340, 80, "slash"),
      sk("焰輪旋舞", "揮舞劍刃旋轉三次,對周圍敵人造成傷害並減速。", "nova", 7, 210, 0.8, 0, 205, "spin", { ticks: 3, slow: 0.35 }),
      sk("蒼龍降世", "躍向目標區域重擊地面,造成大量傷害並眩暈。", "leap", 32, 430, 1.3, 540, 275, "leap", { stun: 1.1 }),
    ],
  },
  chan: {
    id: "chan", name: "月嬋", title: "月華仙子", role: "mage", roleName: "法師", portrait: chan,
    hp: 2800, hpG: 300, atk: 110, atkG: 11, ap: 160, apG: 36, armor: 60, armorG: 6, speed: 335, range: 560, atkInt: 1.0,
    weapon: "staff",
    col: { main: "#e9fbff", sub: "#35c6c0", hair: "#38d3d6", glow: "#7ff3ff", skin: "#fbe3d2" },
    blurb: "執掌月華的遠程法師,擅長用月光箭矢與範圍法術消磨敵人。",
    skills: [
      sk("月華箭", "射出一道月光,貫穿路徑上的敵人。", "shot", 4, 150, 0.75, 780, 55, "bolt", { ap: true, pierce: true }),
      sk("寒月環", "在目標區域降下寒月,造成傷害並大幅減速。", "zone", 8, 190, 0.7, 650, 205, "ring", { ap: true, slow: 0.5 }),
      sk("月落星沉", "召喚巨大月輪墜落,範圍傷害並眩暈。", "zone", 36, 420, 1.1, 720, 340, "meteor", { ap: true, stun: 0.9 }),
    ],
  },
  yu: {
    id: "yu", name: "黃羽", title: "穿雲神射", role: "archer", roleName: "射手", portrait: yu,
    hp: 3000, hpG: 330, atk: 140, atkG: 15, ap: 0, apG: 0, armor: 70, armorG: 7, speed: 335, range: 600, atkInt: 0.8,
    weapon: "bow",
    col: { main: "#a5652a", sub: "#ffcf5a", hair: "#7a5a3a", glow: "#ffd86a", skin: "#d9a577" },
    blurb: "百步穿楊的老練射手,擁有射程極遠的穿透箭矢與箭雨壓制。",
    skills: [
      sk("穿雲箭", "射出穿透箭矢,貫穿所有敵人。", "shot", 5, 140, 1.0, 820, 45, "arrow", { pierce: true }),
      sk("箭雨", "朝目標區域傾瀉箭雨並減速。", "zone", 9, 200, 0.8, 660, 215, "rain", { slow: 0.4 }),
      sk("破天一箭", "蓄力射出超遠距離巨箭,命中敵人造成傷害與眩暈。", "shot", 34, 380, 1.5, 1300, 75, "snipe", { pierce: true, stun: 0.6 }),
    ],
  },
  lian: {
    id: "lian", name: "青蓮", title: "碧玉醫者", role: "support", roleName: "輔助", portrait: lian,
    hp: 3100, hpG: 340, atk: 105, atkG: 10, ap: 140, apG: 30, armor: 75, armorG: 7, speed: 340, range: 520, atkInt: 1.0,
    weapon: "staff",
    col: { main: "#2e9a6c", sub: "#b6ffd8", hair: "#69e3b0", glow: "#9bffcf", skin: "#fbe3d2" },
    blurb: "以蓮華之力治癒隊友,並用結界控制戰場。",
    skills: [
      sk("蓮刃", "擲出蓮刃,對路徑上的敵人造成傷害。", "shot", 4, 120, 0.7, 700, 50, "lotus", { ap: true }),
      sk("淨蓮之息", "治療範圍內的友軍並為自身附加護盾。", "buff", 10, 240, 0.8, 0, 390, "heal", { ap: true, heal: true }),
      sk("蓮華結界", "展開蓮華結界,範圍傷害並長時間眩暈。", "zone", 34, 250, 0.8, 600, 300, "bloom", { ap: true, stun: 1.2 }),
    ],
  },
  pan: {
    id: "pan", name: "磐岩", title: "不屈壁壘", role: "tank", roleName: "坦克", portrait: pan,
    hp: 4400, hpG: 470, atk: 120, atkG: 12, ap: 0, apG: 0, armor: 130, armorG: 11, speed: 335, range: 150, atkInt: 1.0,
    weapon: "hammer",
    col: { main: "#a2522a", sub: "#ffb35a", hair: "#ff7a3a", glow: "#ffb86a", skin: "#f3d6bc" },
    blurb: "戰場上的磐石,以衝鋒與震地控制敵人,為隊友承受傷害。",
    skills: [
      sk("裂地衝鋒", "向前衝鋒並眩暈路徑上的敵人。", "dash", 7, 130, 0.7, 330, 95, "dash", { stun: 0.6 }),
      sk("震地", "重擊地面,對周圍敵人造成傷害並減速。", "nova", 8, 160, 0.6, 0, 235, "quake", { slow: 0.4 }),
      sk("磐石壁壘", "為自己與附近友軍施加巨大護盾。", "buff", 30, 520, 0.0, 0, 330, "shield", { heal: false }),
    ],
  },
  gu: {
    id: "gu", name: "鬼穀", title: "玄機謀士", role: "mage", roleName: "法師", portrait: gu,
    hp: 2800, hpG: 300, atk: 110, atkG: 11, ap: 160, apG: 36, armor: 60, armorG: 6, speed: 335, range: 560, atkInt: 1.0,
    weapon: "staff",
    col: { main: "#33286a", sub: "#ffd24a", hair: "#3a2a6a", glow: "#c8a0ff", skin: "#ecd0b4" },
    blurb: "洞悉天機的謀士。",
    skills: [
      sk("玄機箭", "", "shot", 4, 150, 0.75, 780, 55, "bolt", { ap: true, pierce: true }),
      sk("天機陣", "", "zone", 8, 190, 0.7, 650, 205, "ring", { ap: true, slow: 0.5 }),
      sk("乾坤倒轉", "", "zone", 36, 420, 1.1, 720, 340, "meteor", { ap: true, stun: 0.9 }),
    ],
  },
  mo: {
    id: "mo", name: "墨影", title: "暗夜刺客", role: "assassin", roleName: "刺客", portrait: mo,
    hp: 3000, hpG: 340, atk: 160, atkG: 17, ap: 0, apG: 0, armor: 70, armorG: 7, speed: 360, range: 140, atkInt: 0.8,
    weapon: "dagger",
    col: { main: "#2a1420", sub: "#ff3a4a", hair: "#222", glow: "#ff5a6a", skin: "#e2b898" },
    blurb: "潛行於暗影中的刺客。",
    skills: [
      sk("影襲", "", "dash", 5, 150, 1.0, 380, 80, "dash"),
      sk("千刃", "", "nova", 6, 190, 0.8, 0, 185, "blades", { ticks: 2 }),
      sk("暗殺", "", "leap", 30, 450, 1.4, 600, 210, "leap", { stun: 0.5 }),
    ],
  },
  bai: {
    id: "bai", name: "白焰", title: "修羅戰將", role: "warrior", roleName: "戰士", portrait: bai,
    hp: 3700, hpG: 410, atk: 150, atkG: 16, ap: 0, apG: 0, armor: 95, armorG: 9, speed: 340, range: 150, atkInt: 0.9,
    weapon: "spear",
    col: { main: "#5a1620", sub: "#ff6a3a", hair: "#ffe8e0", glow: "#ff5a3a", skin: "#e8c0a0" },
    blurb: "浴血而生的戰將。",
    skills: [
      sk("血怒衝", "", "dash", 5, 150, 0.9, 340, 80, "slash"),
      sk("嗜血旋風", "", "nova", 7, 210, 0.8, 0, 205, "spin", { ticks: 3, slow: 0.35 }),
      sk("修羅降臨", "", "leap", 32, 430, 1.3, 540, 275, "leap", { stun: 1.1 }),
    ],
  },
  ao: {
    id: "ao", name: "敖烈", title: "冰龍之子", role: "archer", roleName: "射手", portrait: ao,
    hp: 3000, hpG: 330, atk: 140, atkG: 15, ap: 0, apG: 0, armor: 70, armorG: 7, speed: 335, range: 600, atkInt: 0.8,
    weapon: "bow",
    col: { main: "#dfe9f5", sub: "#8fd6ff", hair: "#f2f6ff", glow: "#a8e6ff", skin: "#f6e0d0" },
    blurb: "冰龍後裔。",
    skills: [
      sk("寒霜箭", "", "shot", 5, 140, 1.0, 820, 45, "arrow", { pierce: true }),
      sk("冰雨", "", "zone", 9, 200, 0.8, 660, 215, "rain", { slow: 0.4 }),
      sk("龍息", "", "shot", 34, 380, 1.5, 1300, 75, "snipe", { pierce: true, stun: 0.6 }),
    ],
  },
  tie: {
    id: "tie", name: "鐵衛", title: "暗紫重騎", role: "tank", roleName: "坦克", portrait: tie,
    hp: 4400, hpG: 470, atk: 120, atkG: 12, ap: 0, apG: 0, armor: 130, armorG: 11, speed: 335, range: 150, atkInt: 1.0,
    weapon: "hammer",
    col: { main: "#3a2a5a", sub: "#b06bff", hair: "#222", glow: "#c08cff", skin: "#d9b898" },
    blurb: "身披重甲的騎士。",
    skills: [
      sk("鐵騎衝撞", "", "dash", 7, 130, 0.7, 330, 95, "dash", { stun: 0.6 }),
      sk("鎮魂擊", "", "nova", 8, 160, 0.6, 0, 235, "quake", { slow: 0.4 }),
      sk("重甲壁壘", "", "buff", 30, 520, 0.0, 0, 330, "shield", { heal: false }),
    ],
  },
};

export const BLUE_IDS = ["jin", "chan", "yu", "lian", "pan"];
export const RED_IDS = ["gu", "mo", "bai", "ao", "tie"];

export type ItemCat = "atk" | "ap" | "def" | "move";
export interface ItemDef {
  id: string;
  name: string;
  cost: number;
  cat: ItemCat;
  icon: string;
  atk?: number;
  ap?: number;
  hp?: number;
  armor?: number;
  speed?: number;
  cdr?: number;
  desc: string;
}

export const ITEMS: ItemDef[] = [
  { id: "blade", name: "鐵劍", cost: 400, cat: "atk", icon: "sword", atk: 35, desc: "+35 物理攻擊" },
  { id: "axe", name: "暗影戰斧", cost: 1000, cat: "atk", icon: "axe", atk: 90, hp: 300, desc: "+90 攻擊 +300 生命" },
  { id: "dagger", name: "破曉", cost: 1600, cat: "atk", icon: "sword", atk: 110, speed: 20, cdr: 0.1, desc: "+110 攻擊 +20 移速 +10% 冷卻" },
  { id: "bf", name: "無盡戰刃", cost: 2000, cat: "atk", icon: "greatsword", atk: 170, desc: "+170 物理攻擊" },
  { id: "wand", name: "魔道書", cost: 450, cat: "ap", icon: "book", ap: 60, desc: "+60 法術強度" },
  { id: "staff", name: "回響之杖", cost: 1400, cat: "ap", icon: "staff", ap: 150, cdr: 0.1, desc: "+150 法強 +10% 冷卻" },
  { id: "crown", name: "痛苦面具", cost: 2100, cat: "ap", icon: "crown", ap: 260, desc: "+260 法術強度" },
  { id: "vest", name: "布甲", cost: 450, cat: "def", icon: "armor", armor: 70, desc: "+70 防禦" },
  { id: "ruby", name: "紅玉水晶", cost: 800, cat: "def", icon: "heart", hp: 600, desc: "+600 生命" },
  { id: "heart", name: "守護者之鎧", cost: 1300, cat: "def", icon: "heart", hp: 1000, desc: "+1000 生命" },
  { id: "ring", name: "蒼炎戰戒", cost: 1500, cat: "def", icon: "ring", atk: 60, hp: 500, armor: 50, desc: "+60 攻擊 +500 生命 +50 防禦" },
  { id: "shield", name: "不祥征兆", cost: 1800, cat: "def", icon: "shield", armor: 180, hp: 600, desc: "+180 防禦 +600 生命" },
  { id: "boot", name: "疾行之靴", cost: 400, cat: "move", icon: "boot", speed: 45, desc: "+45 移動速度" },
  { id: "boot2", name: "冷靜之靴", cost: 900, cat: "move", icon: "boot", speed: 50, cdr: 0.15, desc: "+50 移速 +15% 冷卻縮減" },
];
export const ITEM_MAP: Record<string, ItemDef> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

export const BUILDS: Record<Role, string[]> = {
  warrior: ["boot", "axe", "ring", "bf", "shield", "dagger"],
  mage: ["boot2", "wand", "staff", "crown", "heart", "vest"],
  archer: ["boot", "blade", "dagger", "bf", "axe", "vest"],
  support: ["boot2", "wand", "heart", "staff", "shield", "vest"],
  tank: ["boot2", "ruby", "vest", "heart", "shield", "ring"],
  assassin: ["boot", "axe", "dagger", "bf", "ring", "vest"],
};

export const xpNeed = (lv: number) => 170 + lv * 115;
export const MAX_LEVEL = 15;
