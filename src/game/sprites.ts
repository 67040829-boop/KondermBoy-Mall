import {
  CATEGORY_COLORS,
  CATEGORY_LABELS_TH,
  CHARACTERS,
  CharacterId,
  ClothingItem,
  COLORS,
  Obstacle,
  Rack,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './types';

const INK = '#2a2129';

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

/**
 * Draws a crisp 16x16 pixel clothing icon centered on (cx, cy).
 */
export function drawClothingPixelSprite(
  ctx: CanvasRenderingContext2D,
  item: ClothingItem,
  cx: number,
  cy: number,
  scale = 1
) {
  const c = COLORS[item.color];
  const ox = Math.round(cx - 8 * scale);
  const oy = Math.round(cy - 8 * scale);
  const r = (x: number, y: number, w: number, h: number, color: string) =>
    px(ctx, ox + x * scale, oy + y * scale, w * scale, h * scale, color);

  switch (item.kind) {
    case 'tshirt':
      // Outline
      r(4, 2, 8, 12, INK);
      r(1, 3, 4, 5, INK);
      r(11, 3, 4, 5, INK);
      // Fill
      r(5, 3, 6, 10, c.hex);
      r(2, 4, 3, 3, c.hex);
      r(11, 4, 3, 3, c.hex);
      // Highlight & shade
      r(5, 4, 2, 6, c.light);
      r(9, 4, 2, 9, c.dark);
      // Collar notch
      r(6, 2, 4, 2, INK);
      r(6, 3, 4, 1, '#fffaf0');
      break;

    case 'hoodie':
      // Hood outline
      r(4, 1, 8, 4, INK);
      r(5, 2, 6, 2, c.hex);
      r(6, 2, 4, 2, c.dark);
      // Body & sleeves
      r(3, 4, 10, 11, INK);
      r(1, 5, 3, 7, INK);
      r(12, 5, 3, 7, INK);
      r(4, 5, 8, 9, c.hex);
      r(2, 6, 2, 5, c.hex);
      r(12, 6, 2, 5, c.hex);
      // Front pocket & drawstrings
      r(5, 10, 6, 3, c.dark);
      r(6, 10, 4, 2, c.light);
      r(6, 5, 1, 3, '#fffaf0');
      r(9, 5, 1, 3, '#fffaf0');
      break;

    case 'jacket':
      r(3, 2, 10, 12, INK);
      r(1, 3, 3, 9, INK);
      r(12, 3, 3, 9, INK);
      // Main panels
      r(4, 3, 8, 10, c.hex);
      // Cream varsity sleeves
      r(2, 4, 2, 6, '#f6efe0');
      r(12, 4, 2, 6, '#f6efe0');
      r(2, 10, 2, 1, c.dark);
      r(12, 10, 2, 1, c.dark);
      // Center zip line
      r(7, 3, 2, 10, INK);
      r(8, 3, 1, 10, '#e5e7eb');
      // Collar highlight
      r(5, 3, 2, 2, c.light);
      r(9, 3, 2, 2, c.dark);
      break;

    case 'jeans':
      r(3, 2, 10, 13, INK);
      r(4, 3, 8, 3, c.hex);
      r(4, 6, 3, 8, c.hex);
      r(9, 6, 3, 8, c.hex);
      // Waistband & button
      r(4, 3, 8, 1, c.dark);
      r(7, 3, 2, 1, '#f4cd74');
      // Inner leg gap
      r(7, 7, 2, 8, '#fffaf0');
      // Highlights
      r(4, 6, 1, 6, c.light);
      r(9, 6, 1, 6, c.light);
      break;

    case 'shorts':
      r(2, 4, 12, 8, INK);
      r(3, 5, 10, 3, c.hex);
      r(3, 8, 4, 3, c.hex);
      r(9, 8, 4, 3, c.hex);
      r(3, 5, 10, 1, c.dark);
      r(7, 9, 2, 3, '#fffaf0');
      r(4, 7, 2, 3, c.light);
      r(10, 7, 2, 3, c.dark);
      break;

    case 'skirt':
      r(4, 3, 8, 4, INK);
      r(2, 7, 12, 6, INK);
      r(5, 4, 6, 3, c.hex);
      r(3, 7, 10, 5, c.hex);
      // Pleats
      r(5, 4, 6, 1, c.dark);
      r(5, 7, 1, 5, c.dark);
      r(8, 7, 1, 5, c.dark);
      r(11, 7, 1, 5, c.dark);
      r(4, 7, 1, 4, c.light);
      r(6, 7, 2, 4, c.light);
      break;

    case 'sneakers':
      // Sole & body
      r(1, 7, 14, 6, INK);
      r(4, 4, 7, 4, INK);
      r(2, 8, 12, 3, c.hex);
      r(5, 5, 5, 3, c.hex);
      // White rubber sole & toe cap
      r(2, 11, 12, 1, '#fffaf0');
      r(11, 9, 3, 2, '#fffaf0');
      // Stripe / laces
      r(6, 5, 3, 1, '#fffaf0');
      r(7, 7, 2, 1, '#fffaf0');
      r(4, 9, 5, 1, c.light);
      break;

    case 'boots':
      r(3, 2, 7, 12, INK);
      r(3, 9, 11, 5, INK);
      r(4, 3, 5, 9, c.hex);
      r(4, 10, 9, 2, c.hex);
      // Dark chunky sole
      r(4, 12, 9, 1, '#1d1f2b');
      // Highlight & strap
      r(4, 4, 2, 6, c.light);
      r(4, 8, 5, 1, c.dark);
      r(6, 8, 2, 1, '#f4cd74');
      break;

    case 'cap':
      r(3, 4, 9, 7, INK);
      r(2, 9, 13, 3, INK);
      r(4, 5, 7, 5, c.hex);
      // Brim
      r(3, 10, 11, 1, c.dark);
      r(9, 9, 5, 1, c.hex);
      // Highlight & button
      r(5, 5, 3, 2, c.light);
      r(7, 3, 2, 1, c.dark);
      break;

    case 'glasses':
      r(1, 5, 6, 6, INK);
      r(9, 5, 6, 6, INK);
      r(6, 6, 4, 2, INK);
      // Lenses
      r(2, 6, 4, 4, c.hex);
      r(10, 6, 4, 4, c.hex);
      // Lens shine
      r(2, 6, 2, 2, c.light);
      r(10, 6, 2, 2, c.light);
      break;

    case 'bag':
      // Handle
      r(5, 2, 6, 3, INK);
      r(6, 3, 4, 2, '#fffaf0');
      // Bag body
      r(2, 5, 12, 9, INK);
      r(3, 6, 10, 7, c.hex);
      // Top flap & clasp
      r(3, 6, 10, 3, c.dark);
      r(7, 8, 2, 2, '#f4cd74');
      r(4, 10, 3, 2, c.light);
      break;
  }
}

/**
 * Draw tiled pixel shopping mall background with 4 distinct clothing boutiques.
 */
export function drawMallBackground(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  obstacles: Obstacle[]
) {
  // Base warm cream terrazzo floor
  for (let y = 44; y < WORLD_HEIGHT; y += 16) {
    for (let x = 0; x < WORLD_WIDTH; x += 16) {
      const checker = ((x / 16 + y / 16) & 1) === 0;
      px(ctx, x, y, 16, 16, checker ? '#f6f0e4' : '#ece3d2');
    }
  }

  // Subtle pastel zone carpets marking each boutique clearly
  const drawZoneCarpet = (
    x: number,
    y: number,
    w: number,
    h: number,
    cat: 'top' | 'bottom' | 'shoes' | 'acc'
  ) => {
    const col = CATEGORY_COLORS[cat];
    px(ctx, x - 2, y - 2, w + 4, h + 4, '#d9ceba');
    px(ctx, x, y, w, h, col.floor);
    // Subtle corner stitches
    px(ctx, x + 2, y + 2, 4, 1, col.awningLight);
    px(ctx, x + 2, y + 2, 1, 4, col.awningLight);
    px(ctx, x + w - 6, y + 2, 4, 1, col.awningLight);
    px(ctx, x + w - 3, y + 2, 1, 4, col.awningLight);
    px(ctx, x + 2, y + h - 3, 4, 1, col.awningLight);
    px(ctx, x + w - 6, y + h - 3, 4, 1, col.awningLight);
  };

  drawZoneCarpet(40, 62, 152, 86, 'top');
  drawZoneCarpet(288, 62, 152, 86, 'bottom');
  drawZoneCarpet(40, 182, 152, 92, 'shoes');
  drawZoneCarpet(288, 182, 152, 92, 'acc');

  // Central promenade diamond motif
  px(ctx, 198, 114, 84, 82, '#e3d8c5');
  px(ctx, 202, 118, 76, 74, '#f2eadc');

  // Subtle directional walkway tiles connecting boutiques
  for (let x = 192; x < 288; x += 16) {
    px(ctx, x, 146, 14, 2, '#dfd3be');
    px(ctx, x, 162, 14, 2, '#dfd3be');
  }

  // Top mall wall & shop windows
  px(ctx, 0, 0, WORLD_WIDTH, 46, '#3d313d');
  px(ctx, 0, 0, WORLD_WIDTH, 18, '#4e3e4d');
  px(ctx, 0, 44, WORLD_WIDTH, 4, INK);

  // Boutique pastel glass storefronts along top wall (exact multiple-of-8 awning widths)
  const drawStorefront = (
    x: number,
    w: number,
    cat: 'top' | 'bottom'
  ) => {
    const col = CATEGORY_COLORS[cat];
    // Glass window strictly inside awning width
    px(ctx, x + 4, 24, w - 8, 17, '#c7e3eb');
    px(ctx, x + 8, 26, 6, 13, '#e3f4f8');
    px(ctx, x + 18, 26, 3, 13, '#e3f4f8');
    px(ctx, x + 4, 40, w - 8, 2, '#9bc3cf');
    // Awning stripes (exact fit inside x..x+w)
    for (let sx = x; sx < x + w; sx += 8) {
      const stripeW = Math.min(8, x + w - sx);
      const even = Math.floor((sx - x) / 8) % 2 === 0;
      px(ctx, sx, 20, stripeW, 9, even ? col.awning : col.awningLight);
      px(ctx, sx, 29, stripeW, 2, INK);
    }
    // Clean sign plaque border (text drawn crisp on high-DPI display canvas)
    const plaqueW = 112;
    const plaqueX = x + Math.round((w - plaqueW) / 2);
    px(ctx, plaqueX - 2, 3, plaqueW + 4, 15, INK);
    px(ctx, plaqueX, 5, plaqueW, 11, '#fffaf0');
  };

  drawStorefront(20, 176, 'top');
  drawStorefront(284, 176, 'bottom');

  // Center mall skylight / Kondermboy store plaque (text drawn crisp on high-DPI display canvas)
  px(ctx, 200, 4, 80, 30, INK);
  px(ctx, 202, 6, 76, 26, '#fff3cf');

  // Subtle decorative zone banners painted cleanly in the open corridor above bottom zones
  px(ctx, 64, 160, 104, 12, INK);
  px(ctx, 65, 161, 102, 10, '#edf2fc');
  px(ctx, 312, 160, 104, 12, INK);
  px(ctx, 313, 161, 102, 10, '#fcf4e3');

  // Side & bottom mall trim walls
  px(ctx, 0, 44, 14, WORLD_HEIGHT - 44, '#5a4a57');
  px(ctx, 12, 44, 2, WORLD_HEIGHT - 44, INK);
  px(ctx, WORLD_WIDTH - 14, 44, 14, WORLD_HEIGHT - 44, '#5a4a57');
  px(ctx, WORLD_WIDTH - 14, 44, 2, WORLD_HEIGHT - 44, INK);
  px(ctx, 0, WORLD_HEIGHT - 12, WORLD_WIDTH, 12, '#4a3c48');
  px(ctx, 0, WORLD_HEIGHT - 12, WORLD_WIDTH, 2, INK);

  // Decorative static props (cool chubby statue pedestal, plants, benches)
  for (const obs of obstacles) {
    if (obs.kind === 'fountain') {
      drawStatuePedestal(ctx, obs.x, obs.y, obs.w, obs.h);
    } else if (obs.kind === 'plant') {
      drawPottedPlant(ctx, obs.x, obs.y);
    } else if (obs.kind === 'bench') {
      drawBench(ctx, obs.x, obs.y, obs.w, obs.h);
    }
  }
}

function drawStatuePedestal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  // Ground shadow
  px(ctx, x + 2, y + h, w, 4, 'rgba(42, 33, 41, 0.22)');
  // Outer octagonal-feel stone base
  px(ctx, x, y, w, h, INK);
  px(ctx, x + 2, y + 2, w - 4, h - 4, '#d8d0c4');
  px(ctx, x + 2, y + 2, w - 4, 2, '#f7f2ea');
  px(ctx, x + 2, y + h - 5, w - 4, 3, '#a89d8e');

  // Inner raised dark slate stage + gold trim
  px(ctx, x + 8, y + 6, w - 16, h - 14, INK);
  px(ctx, x + 9, y + 7, w - 18, h - 16, '#574a57');
  px(ctx, x + 10, y + 8, w - 20, h - 19, '#756775');
  px(ctx, x + 10, y + 8, w - 20, 2, '#998999');

  // Gold nameplate plaque at front of pedestal
  px(ctx, x + 17, y + h - 10, w - 34, 5, INK);
  px(ctx, x + 18, y + h - 9, w - 36, 3, '#ebb01f');
  px(ctx, x + 19, y + h - 9, w - 40, 1, '#fae084');

  // Tiny corner brass bollards / decorative tiles
  px(ctx, x + 4, y + 4, 2, 2, '#d9971e');
  px(ctx, x + w - 6, y + 4, 2, 2, '#d9971e');
  px(ctx, x + 4, y + h - 8, 2, 2, '#d9971e');
  px(ctx, x + w - 6, y + h - 8, 2, 2, '#d9971e');
}

/**
 * Draws the cool chubby mall statue standing proudly on the central pedestal!
 * Sculpted warm stone/bronze figure with chunky belly, shades, pompadour hair,
 * gold chain necklace, varsity jacket vest, and confident wide stance.
 */
export function drawCoolChubbyStatue(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  scale: number,
  timeSec: number
) {
  const s = scale;
  const r = (dx: number, dy: number, w: number, h: number, color: string) =>
    px(ctx, cx + dx * s, baseY + dy * s, w * s, h * s, color);

  const STONE = '#c8bfb0';
  const STONE_LIGHT = '#ebe5da';
  const STONE_DARK = '#8c8173';
  const BRONZE = '#9d846c';
  const BRONZE_LIGHT = '#c4a98e';
  const BRONZE_DARK = '#665240';
  const GOLD = '#eab308';
  const GOLD_LIGHT = '#fde047';

  // Soft shadow directly on pedestal top
  ctx.fillStyle = 'rgba(42, 33, 41, 0.3)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 1 * s, 11.5 * s, 3.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chunky cool sneakers planted wide in a power stance
  r(-10, -4, 8, 5, INK);
  r(-9, -3, 6, 3, STONE_LIGHT);
  r(-9, -1, 6, 1, GOLD);
  r(2, -4, 8, 5, INK);
  r(3, -3, 6, 3, STONE_LIGHT);
  r(3, -1, 6, 1, GOLD);

  // Thick sturdy legs
  r(-9, -10, 7, 7, INK);
  r(-8, -9, 5, 6, STONE);
  r(-8, -9, 2, 5, STONE_LIGHT);
  r(2, -10, 7, 7, INK);
  r(3, -9, 5, 6, STONE);
  r(3, -9, 2, 5, STONE_LIGHT);

  // Round glorious chubby belly & torso (wide hero silhouette!)
  r(-12, -26, 24, 17, INK);
  r(-14, -23, 28, 12, INK);
  r(-11, -25, 22, 15, STONE);
  r(-13, -22, 26, 10, STONE);
  // Belly highlight curve & deep bottom shade
  r(-9, -23, 18, 11, STONE_LIGHT);
  r(-7, -14, 14, 4, STONE_DARK);
  r(-10, -12, 20, 2, STONE_DARK);

  // Open cool bronze jacket/vest framing the chubby belly
  r(-12, -25, 5, 13, BRONZE);
  r(-11, -24, 2, 11, BRONZE_LIGHT);
  r(7, -25, 5, 13, BRONZE);
  r(9, -24, 2, 11, BRONZE_DARK);

  // Cool chunky gold chain necklace draped over the chest
  r(-6, -25, 2, 4, INK);
  r(4, -25, 2, 4, INK);
  r(-5, -22, 10, 2, INK);
  r(-5, -24, 1, 3, GOLD);
  r(4, -24, 1, 3, GOLD);
  r(-4, -21, 8, 2, GOLD);
  r(-1, -20, 2, 3, GOLD_LIGHT); // shiny pendant

  // Arms! Left arm resting on hip, right arm flashing a cool thumbs-up / raised fist
  // Left cool hip-pose arm
  r(-16, -24, 5, 11, INK);
  r(-15, -23, 4, 9, BRONZE);
  r(-15, -23, 2, 6, BRONZE_LIGHT);
  r(-14, -15, 4, 3, STONE_LIGHT); // chunky hand on hip

  // Right raised "cool bro" peace/thumbs-up arm
  r(11, -26, 5, 11, INK);
  r(12, -25, 3, 9, BRONZE);
  r(12, -25, 1, 7, BRONZE_LIGHT);
  r(13, -30, 5, 6, INK); // raised hand
  r(14, -29, 3, 4, STONE_LIGHT);
  r(15, -31, 2, 3, STONE_LIGHT); // thumb up!

  // Chunky round head
  r(-8, -37, 16, 12, INK);
  r(-7, -36, 14, 10, STONE);
  r(-6, -35, 12, 8, STONE_LIGHT);
  // Double-chin / cute round cheek shading
  r(-6, -28, 12, 2, STONE_DARK);
  r(-3, -29, 6, 1, STONE);

  // Slick cool pompadour / swept-back hair
  r(-9, -40, 18, 6, INK);
  r(-8, -39, 16, 4, BRONZE_DARK);
  r(-7, -41, 14, 3, INK);
  r(-6, -40, 12, 2, BRONZE);
  r(-4, -40, 6, 1, BRONZE_LIGHT);

  // Iconic dark cool sunglasses with bright white diagonal shine
  r(-8, -34, 7, 4, INK);
  r(1, -34, 7, 4, INK);
  r(-1, -33, 2, 2, INK);
  r(-7, -33, 5, 2, '#1f2230');
  r(2, -33, 5, 2, '#1f2230');
  // Glint stripes on shades
  r(-6, -33, 2, 1, '#e5f4ff');
  r(3, -33, 2, 1, '#e5f4ff');

  // Confident cool smirk
  r(-3, -29, 6, 1, INK);
  r(2, -30, 2, 1, INK);

  // Animated golden sparkle glinting off his shades!
  const glintCycle = (timeSec * 1.4) % 1;
  if (glintCycle < 0.35) {
    const gx = -5;
    const gy = -34;
    const arm = glintCycle < 0.18 ? 3 : 2;
    r(gx - arm, gy, arm * 2 + 1, 1, '#fff8c4');
    r(gx, gy - arm, 1, arm * 2 + 1, '#fff8c4');
  }
}

function drawPottedPlant(ctx: CanvasRenderingContext2D, x: number, y: number) {
  // Shadow
  px(ctx, x + 2, y + 14, 12, 3, 'rgba(42, 33, 41, 0.18)');
  // Terracotta pot
  px(ctx, x + 3, y + 8, 10, 8, INK);
  px(ctx, x + 4, y + 9, 8, 6, '#c46c47');
  px(ctx, x + 2, y + 7, 12, 3, INK);
  px(ctx, x + 3, y + 8, 10, 1, '#df8a64');
  // Lush pixel leaves
  px(ctx, x + 2, y + 1, 12, 7, INK);
  px(ctx, x + 4, y - 1, 8, 3, INK);
  px(ctx, x + 3, y + 2, 10, 5, '#2b9c63');
  px(ctx, x + 5, y, 6, 5, '#46c47d');
  px(ctx, x + 6, y + 1, 2, 2, '#86e3ac');
}

function drawBench(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  px(ctx, x + 2, y + h, w - 2, 3, 'rgba(42, 33, 41, 0.18)');
  px(ctx, x, y, w, h, INK);
  px(ctx, x + 2, y + 2, w - 4, h - 5, '#c48f56');
  px(ctx, x + 2, y + 2, w - 4, 2, '#e2b178');
  px(ctx, x + 2, y + 6, w - 4, 1, '#9e6c38');
  // Bench legs
  px(ctx, x + 4, y + h - 3, 4, 3, '#52444d');
  px(ctx, x + w - 8, y + h - 3, 4, 3, '#52444d');
}

export function drawRack(
  ctx: CanvasRenderingContext2D,
  rack: Rack,
  isNearest: boolean,
  isEasyHintMatch: boolean,
  timeSec: number
) {
  const shakeX = rack.shakeTimer > 0 ? Math.sin(timeSec * 65) * 2 : 0;
  const cx = Math.round(rack.x + shakeX);
  const cy = Math.round(rack.y);

  // Soft shadow on floor
  px(ctx, cx - 14, cy + 5, 28, 4, 'rgba(42, 33, 41, 0.18)');

  // Highlight ring for nearest grabbable rack
  if (isNearest && rack.respawnTimer <= 0) {
    ctx.strokeStyle = '#248a7e';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 16, cy - 11, 32, 20);
  } else if (isEasyHintMatch && rack.respawnTimer <= 0) {
    const pulse = 0.45 + 0.35 * Math.sin(timeSec * 5);
    ctx.strokeStyle = `rgba(29, 154, 102, ${pulse})`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - 15, cy - 10, 30, 18);
  }

  // Wider wooden display table / clothing stand
  px(ctx, cx - 14, cy - 4, 28, 11, INK);
  px(ctx, cx - 13, cy - 3, 26, 6, '#e2cfb4');
  px(ctx, cx - 13, cy + 3, 26, 3, '#b89f7d');
  // Metal stand corners
  px(ctx, cx - 13, cy - 3, 2, 2, '#9ca3af');
  px(ctx, cx + 11, cy - 3, 2, 2, '#9ca3af');

  if (rack.respawnTimer > 0) {
    const progress = 1 - Math.min(1, rack.respawnTimer / 2.2);
    px(ctx, cx - 10, cy - 1, 20, 3, '#5a4a57');
    px(ctx, cx - 9, cy, Math.max(1, Math.round(18 * progress)), 1, '#f4cd74');
    return;
  }

  // Colored stripe at front of rack matching item color for fast scanning
  px(ctx, cx - 9, cy + 1, 18, 2, COLORS[rack.item.color].hex);
}

/**
 * Draws a large, razor-sharp high-DPI clothing placard & sprite on the display canvas.
 */
export function drawHighDpiRackItem(
  ctx: CanvasRenderingContext2D,
  rack: Rack,
  toScreenX: (wx: number) => number,
  toScreenY: (wy: number) => number,
  scale: number,
  isNearest: boolean,
  isEasyHintMatch: boolean,
  timeSec: number
) {
  if (rack.respawnTimer > 0) return;
  const shakeX = rack.shakeTimer > 0 ? Math.sin(timeSec * 65) * 2 : 0;
  const hoverBob = isNearest ? Math.sin(timeSec * 8) * 1.4 - 1 : 0;
  const sx = toScreenX(rack.x + shakeX);
  const sy = toScreenY(rack.y - 11.5 + hoverBob);

  // Larger crisp white placard (26 x 24 world units!)
  const pw = Math.round(26 * scale);
  const ph = Math.round(24 * scale);
  const pxLeft = Math.round(sx - pw / 2);
  const pyTop = Math.round(sy - ph / 2);
  const border = Math.max(2, Math.round(1.6 * scale));

  // Subtle drop shadow behind placard
  ctx.fillStyle = 'rgba(42, 33, 41, 0.22)';
  ctx.fillRect(pxLeft + 1, pyTop + Math.round(1.5 * scale), pw, ph);

  // Crisp outline + cream card background
  ctx.fillStyle = isNearest ? '#248a7e' : isEasyHintMatch ? '#1d9a66' : INK;
  ctx.fillRect(pxLeft - border, pyTop - border, pw + border * 2, ph + border * 2);
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(pxLeft, pyTop, pw, ph);

  // Thin colored accent corner bar inside bottom edge for instant color scanning
  const barH = Math.max(3, Math.round(2.6 * scale));
  ctx.fillStyle = COLORS[rack.item.color].hex;
  ctx.fillRect(pxLeft, pyTop + ph - barH, pw, barH);

  // Enlarged razor-sharp clothing sprite centered neatly above the color strip
  drawClothingPixelSprite(
    ctx,
    rack.item,
    sx,
    sy - barH * 0.35,
    scale * 1.25
  );

  // Bouncing golden grab pointer triangle when player is near
  if (isNearest) {
    const bob = Math.sin(timeSec * 8) * 1.8 * scale;
    const tipY = pyTop - border - Math.round(2 * scale) + bob;
    const triW = Math.round(5.5 * scale);
    const triH = Math.round(4.5 * scale);
    ctx.beginPath();
    ctx.moveTo(sx, tipY);
    ctx.lineTo(sx - triW, tipY - triH);
    ctx.lineTo(sx + triW, tipY - triH);
    ctx.closePath();
    ctx.fillStyle = '#ffd166';
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, scale * 0.7);
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

export interface RenderActor {
  charId: CharacterId;
  x: number;
  y: number;
  facingX: number;
  facingY: number;
  speed: number;
  walkPhase: number;
  squashX: number;
  squashY: number;
  flashTimer: number;
  isPlayer: boolean;
  labelTh: string;
  bagCount: number;
}

export function drawCharacter(ctx: CanvasRenderingContext2D, actor: RenderActor) {
  const meta = CHARACTERS[actor.charId];
  const cx = Math.round(actor.x);
  const cy = Math.round(actor.y);
  const isMoving = actor.speed > 4;
  const stride = isMoving ? Math.sin(actor.walkPhase) : 0;
  const bob = isMoving ? Math.abs(Math.sin(actor.walkPhase)) * 1.8 : 0;

  // Ground shadow
  ctx.fillStyle = 'rgba(42, 33, 41, 0.25)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy + 4);
  ctx.scale(actor.squashX, actor.squashY);
  ctx.translate(0, -4 - bob);

  // Legs / sneakers swinging with walk cycle
  const leftLegY = stride * 2;
  const rightLegY = -stride * 2;
  // Left shoe
  px(ctx, -5, 1 + leftLegY, 4, 4, INK);
  px(ctx, -4, 2 + leftLegY, 2, 2, meta.shoeColor);
  // Right shoe
  px(ctx, 1, 1 + rightLegY, 4, 4, INK);
  px(ctx, 2, 2 + rightLegY, 2, 2, meta.shoeColor);

  // Torso / outfit
  const outfitColor = actor.flashTimer > 0 ? '#ffffff' : meta.outfitMain;
  const outfitShade = actor.flashTimer > 0 ? '#ffe4e6' : meta.outfitDark;
  px(ctx, -6, -6, 12, 9, INK);
  px(ctx, -5, -5, 10, 7, outfitColor);
  px(ctx, -5, -1, 10, 3, outfitShade);
  // Accent stripe on shirt
  px(ctx, -2, -5, 4, 2, meta.accentColor);

  // Shopping bag carried on side when player has collected items
  const bagSide = actor.facingX < -0.2 ? -9 : 5;
  if (actor.bagCount > 0 || actor.isPlayer) {
    px(ctx, bagSide, -3 + Math.abs(stride), 5, 6, INK);
    px(ctx, bagSide + 1, -2 + Math.abs(stride), 3, 4, '#fffaf0');
    px(ctx, bagSide + 1, -2 + Math.abs(stride), 3, 1, meta.outfitMain);
  }

  // Head
  px(ctx, -6, -15, 12, 10, INK);
  px(ctx, -5, -14, 10, 8, '#ffd9be'); // warm skin tone

  // Hair / Cap distinctive per character
  if (actor.charId === 'mint') {
    // Mint's dark bob hair + cute mint hair clip
    px(ctx, -6, -16, 12, 5, INK);
    px(ctx, -5, -15, 10, 4, meta.hairColor);
    px(ctx, -6, -13, 2, 5, meta.hairColor);
    px(ctx, 4, -13, 2, 5, meta.hairColor);
    px(ctx, 2, -14, 3, 2, '#5de0d0'); // mint hairclip
  } else {
    // Peach's sporty cap + brown hair
    px(ctx, -6, -17, 12, 6, INK);
    px(ctx, -5, -16, 10, 4, '#e0634e');
    px(ctx, -4, -16, 6, 2, '#f59e8b');
    // Cap brim
    const brimX = actor.facingX < -0.2 ? -8 : -2;
    px(ctx, brimX, -12, 10, 2, INK);
    px(ctx, brimX + 1, -12, 8, 1, '#ffd166');
    // Side hair
    px(ctx, -5, -11, 2, 3, meta.hairColor);
    px(ctx, 3, -11, 2, 3, meta.hairColor);
  }

  // Eyes (facing direction slight shift)
  if (actor.facingY >= -0.3) {
    const shiftX = actor.facingX > 0.25 ? 1 : actor.facingX < -0.25 ? -1 : 0;
    px(ctx, -3 + shiftX, -10, 2, 2, INK);
    px(ctx, 1 + shiftX, -10, 2, 2, INK);
    // Cute blush cheeks
    px(ctx, -4 + shiftX, -8, 2, 1, '#f4a199');
    px(ctx, 2 + shiftX, -8, 2, 1, '#f4a199');
  }

  ctx.restore();
}

/**
 * Draws razor-sharp high-DPI Thai signs and labels directly on the display canvas.
 */
export function drawHighDpiMallLabels(
  ctx: CanvasRenderingContext2D,
  toScreenX: (wx: number) => number,
  toScreenY: (wy: number) => number,
  scale: number
) {
  const fontSize = Math.max(9, Math.round(7.5 * scale));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top storefront signs
  ctx.font = `700 ${fontSize}px "IBM Plex Sans Thai", sans-serif`;
  ctx.fillStyle = CATEGORY_COLORS.top.awning;
  ctx.fillText('โซนเสื้อ · TOPS', toScreenX(108), toScreenY(11));
  ctx.fillStyle = CATEGORY_COLORS.bottom.awning;
  ctx.fillText('โซนกางเกง · BOTTOMS', toScreenX(372), toScreenY(11));

  // Center Kondermboy store sign
  ctx.font = `700 ${Math.max(10, Math.round(9 * scale))}px "Silkscreen", "IBM Plex Sans Thai", monospace`;
  ctx.fillStyle = '#c83e31';
  ctx.fillText('SALE!', toScreenX(240), toScreenY(15));
  ctx.font = `700 ${Math.max(8, Math.round(6.2 * scale))}px "IBM Plex Sans Thai", sans-serif`;
  ctx.fillStyle = '#2a2129';
  ctx.fillText('Kondermboy', toScreenX(240), toScreenY(25.5));

  // Bottom zone banners in clean open aisle (zero overlap with larger racks!)
  const zoneFontSize = Math.max(8, Math.round(6.6 * scale));
  ctx.font = `700 ${zoneFontSize}px "IBM Plex Sans Thai", sans-serif`;
  ctx.fillStyle = CATEGORY_COLORS.shoes.awning;
  ctx.fillText(CATEGORY_LABELS_TH.shoes, toScreenX(116), toScreenY(166.5));
  ctx.fillStyle = '#a36b0c';
  ctx.fillText(CATEGORY_LABELS_TH.acc, toScreenX(364), toScreenY(166.5));
}

export function drawHighDpiActorTag(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  scale: number,
  label: string,
  isPlayer: boolean
) {
  const h = Math.max(14, Math.round(9.5 * scale));
  const fontSize = Math.max(9, Math.round(6 * scale));
  ctx.font = `700 ${fontSize}px "IBM Plex Sans Thai", sans-serif`;
  const textW = ctx.measureText(label).width;
  const w = Math.max(h + 8, Math.round(textW + 10));
  const x = Math.round(sx - w / 2);
  const y = Math.round(sy - h / 2);

  ctx.fillStyle = INK;
  ctx.fillRect(x - 1.5, y - 1.5, w + 3, h + 3);
  ctx.fillStyle = isPlayer ? '#248a7e' : '#dc5b48';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, sx, sy + 0.5);
}
