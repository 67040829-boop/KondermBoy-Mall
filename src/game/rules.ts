import {
  ActivePrompt,
  ALL_CLOTHING_KINDS,
  ALL_COLORS,
  CLOTHING_CATALOG,
  ClothingCategory,
  ClothingColor,
  ClothingItem,
  ClothingKind,
  COLORS,
  DIFFICULTY_CONFIGS,
  DifficultyMode,
  GrabEvaluation,
  Obstacle,
  PLAYABLE_BOUNDS,
  PromptSlot,
  Rack,
} from './types';

export type RngFn = () => number;

export function pickRandom<T>(items: readonly T[], rng: RngFn = Math.random): T {
  const idx = Math.min(items.length - 1, Math.floor(rng() * items.length));
  return items[idx];
}

export function formatItemLabel(item: ClothingItem): string {
  return `${CLOTHING_CATALOG[item.kind].labelTh} ${COLORS[item.color].labelTh}`;
}

export function formatSlotLabel(slot: PromptSlot): string {
  const kindLabel = CLOTHING_CATALOG[slot.kind].labelTh;
  if (!slot.color) return `${kindLabel} (สีใดก็ได้)`;
  return `${kindLabel} ${COLORS[slot.color].labelTh}`;
}

export function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function computeAccuracy(correct: number, wrong: number): number {
  const total = correct + wrong;
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}

export function determineWinner(
  playerScore: number,
  botScore: number,
  playerCorrect: number,
  botCorrect: number
): 'player' | 'bot' | 'draw' {
  if (playerScore > botScore) return 'player';
  if (botScore > playerScore) return 'bot';
  if (playerCorrect > botCorrect) return 'player';
  if (botCorrect > playerCorrect) return 'bot';
  return 'draw';
}

export function doesItemMatchSlot(item: ClothingItem, slot: PromptSlot): boolean {
  if (item.kind !== slot.kind) return false;
  if (slot.color !== null && item.color !== slot.color) return false;
  return true;
}

export function generatePrompt(
  mode: DifficultyMode,
  setNumber: number,
  rng: RngFn = Math.random
): ActivePrompt {
  const config = DIFFICULTY_CONFIGS[mode];
  const categories: ClothingCategory[] = ['top', 'bottom', 'shoes', 'acc'];

  // Shuffle categories so prompts span different mall zones
  const shuffledCats = [...categories];
  for (let i = shuffledCats.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledCats[i], shuffledCats[j]] = [shuffledCats[j], shuffledCats[i]];
  }

  const chosenCats = shuffledCats.slice(0, config.promptSize);
  const usedKinds = new Set<ClothingKind>();
  const usedColors = new Set<ClothingColor>();

  const slots: PromptSlot[] = chosenCats.map((cat, idx) => {
    const candidates = ALL_CLOTHING_KINDS.filter(
      (k) => CLOTHING_CATALOG[k].category === cat && !usedKinds.has(k)
    );
    const kind = pickRandom(candidates.length > 0 ? candidates : ALL_CLOTHING_KINDS, rng);
    usedKinds.add(kind);

    let color: ClothingColor | null = null;
    if (config.matchColor) {
      const availColors = ALL_COLORS.filter((c) => !usedColors.has(c));
      color = pickRandom(availColors.length > 0 ? availColors : ALL_COLORS, rng);
      usedColors.add(color);
    }

    return {
      id: `s-${setNumber}-${idx}-${kind}`,
      kind,
      color,
      collected: false,
    };
  });

  return {
    setNumber,
    slots,
    matchColor: config.matchColor,
  };
}

export function evaluateGrab(
  prompt: ActivePrompt,
  item: ClothingItem,
  mode: DifficultyMode
): GrabEvaluation {
  const config = DIFFICULTY_CONFIGS[mode];
  const remaining = prompt.slots.filter((s) => !s.collected);
  const targetSummary = remaining.map(formatSlotLabel).join(' / ');

  const matchIdx = prompt.slots.findIndex(
    (s) => !s.collected && doesItemMatchSlot(item, s)
  );

  if (matchIdx >= 0) {
    const updatedSlots = prompt.slots.map((s, i) =>
      i === matchIdx ? { ...s, collected: true } : s
    );
    const setCompleted = updatedSlots.every((s) => s.collected);
    const pointsDelta = config.correctPoints + (setCompleted ? config.setBonus : 0);

    return {
      outcome: 'correct',
      matchedSlotIndex: matchIdx,
      pointsDelta,
      setCompleted,
      updatedSlots,
      targetSummary,
    };
  }

  // Check if player picked an item they already collected for this outfit
  const alreadyCollectedIdx = prompt.slots.findIndex(
    (s) => s.collected && doesItemMatchSlot(item, s)
  );

  if (alreadyCollectedIdx >= 0) {
    return {
      outcome: 'duplicate',
      matchedSlotIndex: -1,
      pointsDelta: 0,
      setCompleted: false,
      updatedSlots: prompt.slots,
      targetSummary,
    };
  }

  return {
    outcome: 'wrong',
    matchedSlotIndex: -1,
    pointsDelta: -config.wrongPenalty,
    setCompleted: false,
    updatedSlots: prompt.slots,
    targetSummary,
  };
}

export function getMallObstacles(): Obstacle[] {
  return [
    // Central decorative mall fountain (wide aisles all around it)
    {
      id: 'fountain',
      x: 214,
      y: 138,
      w: 52,
      h: 36,
      kind: 'fountain',
    },
    // Corner potted plants
    { id: 'plant-tl', x: 20, y: 54, w: 16, h: 16, kind: 'plant' },
    { id: 'plant-tr', x: 444, y: 54, w: 16, h: 16, kind: 'plant' },
    { id: 'plant-bl', x: 20, y: 270, w: 16, h: 16, kind: 'plant' },
    { id: 'plant-br', x: 444, y: 270, w: 16, h: 16, kind: 'plant' },
    // Two cozy mall benches north & south of central plaza
    { id: 'bench-top', x: 222, y: 92, w: 36, h: 12, kind: 'bench' },
    { id: 'bench-bot', x: 222, y: 212, w: 36, h: 12, kind: 'bench' },
  ];
}

interface RackSpot {
  id: string;
  x: number;
  y: number;
  category: ClothingCategory;
}

export const RACK_SPOTS: RackSpot[] = [
  // Top-left quadrant: Tops (เสื้อ) — 4 racks
  { id: 'r-top-1', x: 64, y: 84, category: 'top' },
  { id: 'r-top-2', x: 118, y: 84, category: 'top' },
  { id: 'r-top-3', x: 64, y: 126, category: 'top' },
  { id: 'r-top-4', x: 118, y: 126, category: 'top' },
  { id: 'r-top-5', x: 170, y: 84, category: 'top' },

  // Top-right quadrant: Bottoms (กางเกง/กระโปรง) — 5 racks
  { id: 'r-bot-1', x: 310, y: 84, category: 'bottom' },
  { id: 'r-bot-2', x: 362, y: 84, category: 'bottom' },
  { id: 'r-bot-3', x: 416, y: 84, category: 'bottom' },
  { id: 'r-bot-4', x: 362, y: 126, category: 'bottom' },
  { id: 'r-bot-5', x: 416, y: 126, category: 'bottom' },

  // Bottom-left quadrant: Shoes (รองเท้า) — 4 racks
  { id: 'r-sho-1', x: 64, y: 204, category: 'shoes' },
  { id: 'r-sho-2', x: 118, y: 204, category: 'shoes' },
  { id: 'r-sho-3', x: 64, y: 252, category: 'shoes' },
  { id: 'r-sho-4', x: 118, y: 252, category: 'shoes' },
  { id: 'r-sho-5', x: 170, y: 252, category: 'shoes' },

  // Bottom-right quadrant: Accessories (หมวก/กระเป๋า) — 5 racks
  { id: 'r-acc-1', x: 310, y: 252, category: 'acc' },
  { id: 'r-acc-2', x: 362, y: 204, category: 'acc' },
  { id: 'r-acc-3', x: 416, y: 204, category: 'acc' },
  { id: 'r-acc-4', x: 362, y: 252, category: 'acc' },
  { id: 'r-acc-5', x: 416, y: 252, category: 'acc' },
];

export function randomItemForCategory(
  category: ClothingCategory,
  rng: RngFn = Math.random
): ClothingItem {
  const kinds = ALL_CLOTHING_KINDS.filter((k) => CLOTHING_CATALOG[k].category === category);
  return {
    kind: pickRandom(kinds, rng),
    color: pickRandom(ALL_COLORS, rng),
  };
}

export function buildInitialRacks(rng: RngFn = Math.random): Rack[] {
  return RACK_SPOTS.map((spot) => ({
    id: spot.id,
    x: spot.x,
    y: spot.y,
    w: 24,
    h: 16,
    category: spot.category,
    item: randomItemForCategory(spot.category, rng),
    respawnTimer: 0,
    shakeTimer: 0,
  }));
}

/**
 * Guarantees every uncollected slot across the provided prompts has at least
 * one active (or soon-respawning) matching rack in its zone so rounds never soft-lock.
 */
export function ensurePromptItemsOnRacks(
  racks: Rack[],
  prompts: ActivePrompt[],
  rng: RngFn = Math.random
): void {
  const neededSlots: PromptSlot[] = [];
  for (const p of prompts) {
    for (const s of p.slots) {
      if (!s.collected) {
        neededSlots.push(s);
      }
    }
  }

  for (const slot of neededSlots) {
    const alreadyExists = racks.some(
      (r) => r.respawnTimer <= 0 && doesItemMatchSlot(r.item, slot)
    );
    if (alreadyExists) continue;

    const category = CLOTHING_CATALOG[slot.kind].category;
    // Prefer a rack in the right category that doesn't currently hold another needed item
    const catRacks = racks.filter((r) => r.category === category);
    const nonEssential = catRacks.filter(
      (r) =>
        !neededSlots.some(
          (other) => other !== slot && r.respawnTimer <= 0 && doesItemMatchSlot(r.item, other)
        )
    );
    const pool = nonEssential.length > 0 ? nonEssential : catRacks;
    if (pool.length === 0) continue;

    const chosen = pickRandom(pool, rng);
    chosen.item = {
      kind: slot.kind,
      color: slot.color ?? pickRandom(ALL_COLORS, rng),
    };
    chosen.respawnTimer = 0;
  }
}

export function resolveCircleRectCollision(
  x: number,
  y: number,
  radius: number,
  rect: { x: number; y: number; w: number; h: number }
): { x: number; y: number; collided: boolean } {
  const closestX = Math.max(rect.x, Math.min(x, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(y, rect.y + rect.h));
  const dx = x - closestX;
  const dy = y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= radius * radius) {
    return { x, y, collided: false };
  }

  const dist = Math.sqrt(distSq);
  if (dist > 0.0001) {
    const overlap = radius - dist;
    return {
      x: x + (dx / dist) * overlap,
      y: y + (dy / dist) * overlap,
      collided: true,
    };
  }

  // Center is inside rect — push out along shallowest axis
  const leftPen = Math.abs(x - rect.x);
  const rightPen = Math.abs(rect.x + rect.w - x);
  const topPen = Math.abs(y - rect.y);
  const botPen = Math.abs(rect.y + rect.h - y);
  const minPen = Math.min(leftPen, rightPen, topPen, botPen);

  if (minPen === leftPen) return { x: rect.x - radius, y, collided: true };
  if (minPen === rightPen) return { x: rect.x + rect.w + radius, y, collided: true };
  if (minPen === topPen) return { x, y: rect.y - radius, collided: true };
  return { x, y: rect.y + rect.h + radius, collided: true };
}

export function clampAndCollideActor(
  x: number,
  y: number,
  radius: number,
  obstacles: Obstacle[],
  racks: Rack[]
): { x: number; y: number } {
  let nx = Math.max(PLAYABLE_BOUNDS.left + radius, Math.min(PLAYABLE_BOUNDS.right - radius, x));
  let ny = Math.max(PLAYABLE_BOUNDS.top + radius, Math.min(PLAYABLE_BOUNDS.bottom - radius, y));

  for (const obs of obstacles) {
    const res = resolveCircleRectCollision(nx, ny, radius, obs);
    nx = res.x;
    ny = res.y;
  }

  for (const r of racks) {
    const rackRect = { x: r.x - r.w / 2, y: r.y - r.h / 2 + 2, w: r.w, h: r.h - 4 };
    const res = resolveCircleRectCollision(nx, ny, radius, rackRect);
    nx = res.x;
    ny = res.y;
  }

  nx = Math.max(PLAYABLE_BOUNDS.left + radius, Math.min(PLAYABLE_BOUNDS.right - radius, nx));
  ny = Math.max(PLAYABLE_BOUNDS.top + radius, Math.min(PLAYABLE_BOUNDS.bottom - radius, ny));

  return { x: nx, y: ny };
}

export function findNearestRack(
  x: number,
  y: number,
  racks: Rack[],
  maxDist: number
): Rack | null {
  let best: Rack | null = null;
  let bestDist = maxDist;
  for (const r of racks) {
    if (r.respawnTimer > 0) continue;
    const dx = r.x - x;
    const dy = r.y - y;
    const d = Math.hypot(dx, dy);
    if (d <= bestDist) {
      bestDist = d;
      best = r;
    }
  }
  return best;
}
