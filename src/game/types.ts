export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type DifficultyMode = 'easy' | 'normal' | 'hard';

export type CharacterId = 'mint' | 'peach';

export type ClothingCategory = 'top' | 'bottom' | 'shoes' | 'acc';

export type ClothingKind =
  | 'tshirt'
  | 'hoodie'
  | 'jacket'
  | 'jeans'
  | 'shorts'
  | 'skirt'
  | 'sneakers'
  | 'boots'
  | 'cap'
  | 'glasses'
  | 'bag';

export type ClothingColor = 'red' | 'blue' | 'green' | 'yellow' | 'purple' | 'black';

export interface ClothingItem {
  kind: ClothingKind;
  color: ClothingColor;
}

export interface ClothingMeta {
  kind: ClothingKind;
  labelTh: string;
  category: ClothingCategory;
}

export interface ColorMeta {
  id: ClothingColor;
  labelTh: string;
  hex: string;
  dark: string;
  light: string;
}

export interface CharacterMeta {
  id: CharacterId;
  nameTh: string;
  shortTh: string;
  outfitMain: string;
  outfitDark: string;
  hairColor: string;
  accentColor: string;
  shoeColor: string;
  taglineTh: string;
}

export interface DifficultyConfig {
  id: DifficultyMode;
  labelTh: string;
  durationSec: number;
  promptSize: number;
  matchColor: boolean;
  playerSpeed: number;
  botSpeed: number;
  botThinkDelaySec: number;
  botMistakeChance: number;
  correctPoints: number;
  wrongPenalty: number;
  setBonus: number;
  shuffleIntervalSec: number;
  descTh: string;
}

export interface PromptSlot {
  id: string;
  kind: ClothingKind;
  color: ClothingColor | null; // null means any color matches (easy mode)
  collected: boolean;
}

export interface ActivePrompt {
  setNumber: number;
  slots: PromptSlot[];
  matchColor: boolean;
}

export interface Rack {
  id: string;
  x: number; // center x in world px
  y: number; // center y in world px
  w: number; // collision width
  h: number; // collision height
  category: ClothingCategory;
  item: ClothingItem;
  respawnTimer: number; // > 0 when temporarily empty after grab
  shakeTimer: number;
}

export interface Obstacle {
  id: string;
  x: number; // left
  y: number; // top
  w: number;
  h: number;
  kind: 'fountain' | 'wall' | 'plant' | 'bench' | 'counter';
}

export interface GrabLogEntry {
  id: string;
  actor: 'player' | 'bot';
  item: ClothingItem;
  result: 'correct' | 'wrong';
  targetSummary: string;
  pointsDelta: number;
  timeRemainingSec: number;
  setNumber: number;
}

export interface ActorStats {
  score: number;
  correct: number;
  wrong: number;
  setsCompleted: number;
}

export interface GrabEvaluation {
  outcome: 'correct' | 'wrong' | 'duplicate';
  matchedSlotIndex: number;
  pointsDelta: number;
  setCompleted: boolean;
  updatedSlots: PromptSlot[];
  targetSummary: string;
}

export interface LastFeedback {
  id: number;
  actor: 'player' | 'bot';
  result: 'correct' | 'wrong';
  item: ClothingItem;
  pointsDelta: number;
  setCompleted: boolean;
  detailTh: string;
}

export interface HudSnapshot {
  phase: GamePhase;
  mode: DifficultyMode;
  playerChar: CharacterId;
  botChar: CharacterId;
  timeRemainingSec: number;
  durationSec: number;
  playerStats: ActorStats;
  botStats: ActorStats;
  playerPrompt: ActivePrompt;
  botPrompt: ActivePrompt;
  lastPlayerFeedback: LastFeedback | null;
  playerGrabLog: GrabLogEntry[];
  botGrabLog: GrabLogEntry[];
  bestScore: number;
  winner: 'player' | 'bot' | 'draw' | null;
  muted: boolean;
}

export const WORLD_WIDTH = 480;
export const WORLD_HEIGHT = 304;
export const TILE_SIZE = 16;

export const PLAYABLE_BOUNDS = {
  left: 16,
  right: 464,
  top: 48, // leave top boutique wall & awning strip clear
  bottom: 290,
};

export const CLOTHING_CATALOG: Record<ClothingKind, ClothingMeta> = {
  tshirt: { kind: 'tshirt', labelTh: 'เสื้อยืด', category: 'top' },
  hoodie: { kind: 'hoodie', labelTh: 'ฮู้ดดี้', category: 'top' },
  jacket: { kind: 'jacket', labelTh: 'แจ็คเก็ต', category: 'top' },
  jeans: { kind: 'jeans', labelTh: 'กางเกงยีนส์', category: 'bottom' },
  shorts: { kind: 'shorts', labelTh: 'ขาสั้น', category: 'bottom' },
  skirt: { kind: 'skirt', labelTh: 'กระโปรง', category: 'bottom' },
  sneakers: { kind: 'sneakers', labelTh: 'ผ้าใบ', category: 'shoes' },
  boots: { kind: 'boots', labelTh: 'บูท', category: 'shoes' },
  cap: { kind: 'cap', labelTh: 'หมวกแก๊ป', category: 'acc' },
  glasses: { kind: 'glasses', labelTh: 'แว่นตา', category: 'acc' },
  bag: { kind: 'bag', labelTh: 'กระเป๋า', category: 'acc' },
};

export const ALL_CLOTHING_KINDS: ClothingKind[] = Object.keys(
  CLOTHING_CATALOG
) as ClothingKind[];

export const CATEGORY_LABELS_TH: Record<ClothingCategory, string> = {
  top: 'โซนเสื้อ',
  bottom: 'โซนกางเกง',
  shoes: 'โซนรองเท้า',
  acc: 'โซนหมวก/กระเป๋า',
};

export const CATEGORY_COLORS: Record<ClothingCategory, { awning: string; awningLight: string; floor: string }> = {
  top: { awning: '#248a7e', awningLight: '#6cc9bd', floor: '#eaf5f3' },
  bottom: { awning: '#dc5b48', awningLight: '#f3a093', floor: '#fbeee9' },
  shoes: { awning: '#3b6fd8', awningLight: '#91b4f5', floor: '#edf2fc' },
  acc: { awning: '#d4921c', awningLight: '#f4cd74', floor: '#fcf4e3' },
};

export const COLORS: Record<ClothingColor, ColorMeta> = {
  red: { id: 'red', labelTh: 'แดง', hex: '#e04656', dark: '#9e2333', light: '#f68a95' },
  blue: { id: 'blue', labelTh: 'ฟ้า', hex: '#3482f2', dark: '#1a4fa6', light: '#87b8fc' },
  green: { id: 'green', labelTh: 'เขียว', hex: '#22a569', dark: '#126940', light: '#7ad7ac' },
  yellow: { id: 'yellow', labelTh: 'เหลือง', hex: '#ebb01f', dark: '#a67408', light: '#fae084' },
  purple: { id: 'purple', labelTh: 'ม่วง', hex: '#8b5cf6', dark: '#542cb3', light: '#c3abfa' },
  black: { id: 'black', labelTh: 'ดำ', hex: '#3b3e52', dark: '#1d1f2b', light: '#6f7490' },
};

export const ALL_COLORS: ClothingColor[] = Object.keys(COLORS) as ClothingColor[];

export const CHARACTERS: Record<CharacterId, CharacterMeta> = {
  mint: {
    id: 'mint',
    nameTh: 'ดรีมรีรัมย์',
    shortTh: 'ดรีมรีรัมย์',
    outfitMain: '#249b8d',
    outfitDark: '#16635a',
    hairColor: '#3a2b35',
    accentColor: '#f6d55c',
    shoeColor: '#f8fafc',
    taglineTh: 'สายสตรีท คล่องตัว',
  },
  peach: {
    id: 'peach',
    nameTh: 'โอมโอ๊มม',
    shortTh: 'โอมโอ๊มม',
    outfitMain: '#e0634e',
    outfitDark: '#993a2a',
    hairColor: '#5c3424',
    accentColor: '#ffd166',
    shoeColor: '#ffd166',
    taglineTh: 'สายแฟชั่น สายลุย',
  },
};

export const DIFFICULTY_CONFIGS: Record<DifficultyMode, DifficultyConfig> = {
  easy: {
    id: 'easy',
    labelTh: 'ง่าย',
    durationSec: 75,
    promptSize: 2,
    matchColor: false,
    playerSpeed: 116,
    botSpeed: 50,
    botThinkDelaySec: 1.5,
    botMistakeChance: 0.34,
    correctPoints: 100,
    wrongPenalty: 10,
    setBonus: 150,
    shuffleIntervalSec: 0, // static racks in easy mode
    descTh: '75 วิ · 2 ชิ้น · ดูแค่ชนิดเสื้อผ้า',
  },
  normal: {
    id: 'normal',
    labelTh: 'ทั่วไป',
    durationSec: 60,
    promptSize: 3,
    matchColor: true,
    playerSpeed: 122,
    botSpeed: 66,
    botThinkDelaySec: 1.05,
    botMistakeChance: 0.2,
    correctPoints: 120,
    wrongPenalty: 20,
    setBonus: 200,
    shuffleIntervalSec: 24,
    descTh: '60 วิ · 3 ชิ้น · ตรงทั้งชนิดและสี',
  },
  hard: {
    id: 'hard',
    labelTh: 'ยาก',
    durationSec: 50,
    promptSize: 4,
    matchColor: true,
    playerSpeed: 128,
    botSpeed: 84,
    botThinkDelaySec: 0.65,
    botMistakeChance: 0.08,
    correctPoints: 150,
    wrongPenalty: 30,
    setBonus: 260,
    shuffleIntervalSec: 15,
    descTh: '50 วิ · 4 ชิ้น · บอทไว ของสลับบ่อย',
  },
};

export const DIFFICULTY_ORDER: DifficultyMode[] = ['easy', 'normal', 'hard'];
