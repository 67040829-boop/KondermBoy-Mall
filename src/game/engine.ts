import { soundEngine } from './audio';
import {
  buildInitialRacks,
  clampAndCollideActor,
  determineWinner,
  doesItemMatchSlot,
  ensurePromptItemsOnRacks,
  evaluateGrab,
  findNearestRack,
  formatItemLabel,
  generatePrompt,
  getMallObstacles,
  randomItemForCategory,
} from './rules';
import {
  drawCharacter,
  drawCoolChubbyStatue,
  drawHighDpiActorTag,
  drawHighDpiMallLabels,
  drawHighDpiRackItem,
  drawMallBackground,
  drawRack,
  RenderActor,
} from './sprites';
import {
  ActivePrompt,
  ActorStats,
  CHARACTERS,
  CharacterId,
  DIFFICULTY_CONFIGS,
  DifficultyMode,
  GamePhase,
  GrabLogEntry,
  HudSnapshot,
  LastFeedback,
  Obstacle,
  Rack,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './types';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  text: string;
  color: string;
}

interface ActorState {
  charId: CharacterId;
  x: number;
  y: number;
  facingX: number;
  facingY: number;
  speed: number;
  walkPhase: number;
  stepDistAccum: number;
  squashX: number;
  squashY: number;
  flashTimer: number;
  grabCooldown: number;
  isPlayer: boolean;
  stats: ActorStats;
  prompt: ActivePrompt;
  grabLog: GrabLogEntry[];
}

const MAX_PARTICLES = 64;
const MAX_FLOATING_TEXTS = 16;
const ACTOR_RADIUS = 7;
const GRAB_REACH = 30;
const BEST_SCORE_PREFIX = 'shopdash_best_';

function loadBestScore(mode: DifficultyMode): number {
  try {
    const raw = window.localStorage.getItem(`${BEST_SCORE_PREFIX}${mode}`);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(mode: DifficultyMode, score: number) {
  try {
    const prev = loadBestScore(mode);
    if (score > prev) {
      window.localStorage.setItem(`${BEST_SCORE_PREFIX}${mode}`, String(Math.round(score)));
    }
  } catch {
    // ignore storage quota errors
  }
}

export class ShopDashEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudUpdate: (snap: HudSnapshot) => void;

  private rafId: number | null = null;
  private lastTs = 0;
  private worldTime = 0;
  private hitstopTimer = 0;
  private shakeTrauma = 0;
  private lastWholeSecond = -1;
  private feedbackCounter = 0;
  private logCounter = 0;

  private phase: GamePhase = 'title';
  private mode: DifficultyMode = 'normal';
  private playerChar: CharacterId = 'mint';
  private botChar: CharacterId = 'peach';
  private timeRemainingSec = DIFFICULTY_CONFIGS.normal.durationSec;
  private shuffleTimer = 0;
  private bestScore = 0;
  private winner: 'player' | 'bot' | 'draw' | null = null;

  private obstacles: Obstacle[] = getMallObstacles();
  private racks: Rack[] = [];

  private player: ActorState;
  private bot: ActorState;
  private lastPlayerFeedback: LastFeedback | null = null;

  // Input state
  private keys = new Set<string>();
  private virtualDir = { x: 0, y: 0 };
  private grabBufferTimer = 0;
  private pointerTarget: { x: number; y: number; rackId: string | null } | null = null;

  // Bot AI state
  private botTargetRackId: string | null = null;
  private botThinkTimer = 0.4;
  private botStuckTimer = 0;
  private botPrevPos = { x: 0, y: 0 };

  // Title idle tour waypoints
  private titleWaypointA = 0;
  private titleWaypointB = 3;
  private readonly titleWaypoints = [
    { x: 185, y: 120 },
    { x: 295, y: 120 },
    { x: 340, y: 165 },
    { x: 295, y: 192 },
    { x: 185, y: 192 },
    { x: 140, y: 165 },
  ];

  // Pooled particles & floating texts
  private particles: Particle[] = Array.from({ length: MAX_PARTICLES }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 1,
    size: 2,
    color: '#ffffff',
  }));
  private particleCursor = 0;

  private floatingTexts: FloatingText[] = Array.from({ length: MAX_FLOATING_TEXTS }, () => ({
    active: false,
    x: 0,
    y: 0,
    vy: 0,
    life: 0,
    maxLife: 1,
    text: '',
    color: '#ffffff',
  }));
  private floatCursor = 0;

  // View transform cache for accurate pointer-to-world conversion
  private viewScale = 1;
  private viewOffsetX = 0;
  private viewOffsetY = 0;
  private camWorldX = WORLD_WIDTH / 2;
  private camWorldY = WORLD_HEIGHT / 2;
  private isPortraitZoom = false;
  private canvasCssWidth = WORLD_WIDTH;
  private canvasCssHeight = WORLD_HEIGHT;

  // Offscreen logical pixel canvas for crisp nearest-neighbor scaling
  private bufferCanvas: HTMLCanvasElement;
  private bufferCtx: CanvasRenderingContext2D;

  private resizeObserver: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement, onHudUpdate: (snap: HudSnapshot) => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D canvas context');
    this.ctx = ctx;
    this.onHudUpdate = onHudUpdate;

    this.bufferCanvas = document.createElement('canvas');
    this.bufferCanvas.width = WORLD_WIDTH;
    this.bufferCanvas.height = WORLD_HEIGHT;
    const bCtx = this.bufferCanvas.getContext('2d');
    if (!bCtx) throw new Error('Could not initialize offscreen buffer');
    this.bufferCtx = bCtx;
    this.bufferCtx.imageSmoothingEnabled = false;

    this.player = this.createActor('mint', true, 168, 160);
    this.bot = this.createActor('peach', false, 312, 160);
    this.racks = buildInitialRacks();
    this.bestScore = loadBestScore(this.mode);
    this.resetActorsAndRacks(false);

    this.syncBodyState();
    this.attachEvents();
    this.handleResize();
    this.emitHud();
  }

  private createActor(charId: CharacterId, isPlayer: boolean, x: number, y: number): ActorState {
    return {
      charId,
      x,
      y,
      facingX: isPlayer ? 1 : -1,
      facingY: 1,
      speed: 0,
      walkPhase: 0,
      stepDistAccum: 0,
      squashX: 1,
      squashY: 1,
      flashTimer: 0,
      grabCooldown: 0,
      isPlayer,
      stats: { score: 0, correct: 0, wrong: 0, setsCompleted: 0 },
      prompt: generatePrompt(this.mode, 1),
      grabLog: [],
    };
  }

  private syncBodyState() {
    if (typeof document !== 'undefined') {
      document.body.dataset.state = this.phase;
    }
  }

  public startLoop() {
    if (this.rafId !== null) return;
    this.lastTs = performance.now();
    const tick = (ts: number) => {
      const rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.detachEvents();
  }

  public setConfig(mode: DifficultyMode, playerChar: CharacterId) {
    this.mode = mode;
    this.playerChar = playerChar;
    this.botChar = playerChar === 'mint' ? 'peach' : 'mint';
    this.bestScore = loadBestScore(mode);
    this.player.charId = this.playerChar;
    this.bot.charId = this.botChar;
    this.emitHud();
  }

  public startGame(mode?: DifficultyMode, playerChar?: CharacterId, fromAutostart = false) {
    if (mode) this.mode = mode;
    if (playerChar) {
      this.playerChar = playerChar;
      this.botChar = playerChar === 'mint' ? 'peach' : 'mint';
    }
    if (!fromAutostart) {
      soundEngine.unlock();
      soundEngine.playStart();
    }

    this.keys.clear();
    this.virtualDir = { x: 0, y: 0 };
    this.pointerTarget = null;
    this.grabBufferTimer = 0;

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    this.resetActorsAndRacks(true);
    this.phase = 'playing';
    this.winner = null;
    this.lastPlayerFeedback = null;
    this.syncBodyState();
    this.emitHud();
  }

  private resetActorsAndRacks(forPlay: boolean) {
    const config = DIFFICULTY_CONFIGS[this.mode];
    this.timeRemainingSec = config.durationSec;
    this.lastWholeSecond = Math.ceil(config.durationSec);
    this.shuffleTimer = config.shuffleIntervalSec;
    this.bestScore = loadBestScore(this.mode);
    this.hitstopTimer = 0;
    this.shakeTrauma = 0;

    this.player = this.createActor(this.playerChar, true, 168, 160);
    this.bot = this.createActor(this.botChar, false, 312, 160);
    this.bot.facingX = -1;
    this.botTargetRackId = null;
    this.botThinkTimer = forPlay ? 1.0 : 0;
    this.botStuckTimer = 0;
    this.botPrevPos = { x: this.bot.x, y: this.bot.y };
    this.camWorldX = WORLD_WIDTH / 2;
    this.camWorldY = WORLD_HEIGHT / 2;

    this.racks = buildInitialRacks();
    ensurePromptItemsOnRacks(this.racks, [this.player.prompt, this.bot.prompt]);

    for (const p of this.particles) p.active = false;
    for (const f of this.floatingTexts) f.active = false;
  }

  public togglePause() {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.keys.clear();
      this.virtualDir = { x: 0, y: 0 };
      this.pointerTarget = null;
      this.syncBodyState();
      this.emitHud();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.lastTs = performance.now();
      this.syncBodyState();
      this.emitHud();
    }
  }

  public returnToTitle() {
    this.phase = 'title';
    this.keys.clear();
    this.virtualDir = { x: 0, y: 0 };
    this.pointerTarget = null;
    this.resetActorsAndRacks(false);
    this.syncBodyState();
    this.emitHud();
  }

  public toggleMute() {
    soundEngine.unlock();
    soundEngine.setMuted(!soundEngine.isMuted());
    this.emitHud();
  }

  public setVirtualDir(dx: number, dy: number) {
    this.virtualDir.x = dx;
    this.virtualDir.y = dy;
    if (dx !== 0 || dy !== 0) {
      this.pointerTarget = null;
    }
  }

  public triggerGrab() {
    if (this.phase !== 'playing') return;
    soundEngine.unlock();
    this.grabBufferTimer = 0.14;
  }

  // Event listeners
  private onKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }

    if (this.phase === 'title') {
      if (code === 'Enter' || code === 'Space') {
        this.startGame();
      }
      return;
    }

    if (code === 'Escape' || code === 'KeyP') {
      if (this.phase === 'playing' || this.phase === 'paused') {
        this.togglePause();
      }
      return;
    }

    if (code === 'KeyM') {
      this.toggleMute();
      return;
    }

    if (this.phase === 'playing') {
      if ((code === 'Space' || code === 'KeyE' || code === 'Enter') && !e.repeat) {
        this.triggerGrab();
      }
      if (code === 'KeyR' && !e.repeat) {
        this.startGame();
        return;
      }
      this.keys.add(code);
      if (
        ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
          code
        )
      ) {
        this.pointerTarget = null;
      }
    } else if (this.phase === 'gameover') {
      if (code === 'Enter' || code === 'Space') {
        this.startGame();
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onWindowBlur = () => {
    this.keys.clear();
    this.virtualDir = { x: 0, y: 0 };
  };

  private onVisibilityChange = () => {
    if (document.hidden) {
      this.keys.clear();
      this.virtualDir = { x: 0, y: 0 };
    }
  };

  private onPointerDown = (e: PointerEvent) => {
    if (this.phase !== 'playing') return;
    soundEngine.unlock();
    const rect = this.canvas.getBoundingClientRect();
    const cssX = e.clientX - rect.left;
    const cssY = e.clientY - rect.top;
    const wx = (cssX - this.viewOffsetX) / this.viewScale;
    const wy = (cssY - this.viewOffsetY) / this.viewScale;

    if (wx < 0 || wx > WORLD_WIDTH || wy < 0 || wy > WORLD_HEIGHT) return;

    // Check if player tapped near a clothing rack
    const tappedRack = findNearestRack(wx, wy, this.racks, 24);
    if (tappedRack) {
      const distToPlayer = Math.hypot(tappedRack.x - this.player.x, tappedRack.y - this.player.y);
      if (distToPlayer <= GRAB_REACH + 4) {
        this.executeGrab(this.player, tappedRack);
        this.pointerTarget = null;
        return;
      }
      this.pointerTarget = { x: tappedRack.x, y: tappedRack.y + 12, rackId: tappedRack.id };
    } else {
      this.pointerTarget = { x: wx, y: wy, rackId: null };
    }
  };

  private handleResize = () => {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvasCssWidth = Math.max(1, w);
    this.canvasCssHeight = Math.max(1, h);
    this.canvas.width = Math.round(this.canvasCssWidth * dpr);
    this.canvas.height = Math.round(this.canvasCssHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;

    const scaleX = this.canvasCssWidth / WORLD_WIDTH;
    const scaleY = this.canvasCssHeight / WORLD_HEIGHT;
    const fitScale = Math.min(scaleX, scaleY);

    // On tall portrait mobile screens, zoom in modestly so characters & racks stay big and tappable
    const aspect = this.canvasCssWidth / Math.max(1, this.canvasCssHeight);
    if (aspect < 0.92 && this.canvasCssHeight > 320) {
      this.isPortraitZoom = true;
      this.viewScale = Math.min(
        Math.max(fitScale * 1.45, this.canvasCssWidth / 320),
        this.canvasCssHeight / 270
      );
    } else {
      this.isPortraitZoom = false;
      this.viewScale = fitScale;
      this.viewOffsetX = (this.canvasCssWidth - WORLD_WIDTH * this.viewScale) / 2;
      this.viewOffsetY = (this.canvasCssHeight - WORLD_HEIGHT * this.viewScale) / 2;
    }
  };

  private attachEvents() {
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);

    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(this.handleResize);
      this.resizeObserver.observe(this.canvas.parentElement);
    } else {
      window.addEventListener('resize', this.handleResize);
    }
  }

  private detachEvents() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    } else {
      window.removeEventListener('resize', this.handleResize);
    }
  }

  private spawnParticles(x: number, y: number, color: string, count: number, speed = 55) {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = speed * (0.45 + Math.random() * 0.85);
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * spd;
      p.vy = Math.sin(angle) * spd - 16;
      p.life = 0.42 + Math.random() * 0.25;
      p.maxLife = p.life;
      p.size = Math.random() > 0.5 ? 3 : 2;
      p.color = color;
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string) {
    const f = this.floatingTexts[this.floatCursor];
    this.floatCursor = (this.floatCursor + 1) % MAX_FLOATING_TEXTS;
    f.active = true;
    f.x = x;
    f.y = y;
    f.vy = -24;
    f.life = 1.05;
    f.maxLife = 1.05;
    f.text = text;
    f.color = color;
  }

  private update(dt: number) {
    this.worldTime += dt;
    this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.8);
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);

    if (this.phase === 'title') {
      this.updateTitleTour(dt);
      return;
    }

    if (this.phase !== 'playing') {
      return;
    }

    // Brief sim-level hitstop freeze on outfit complete
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    // Update countdown timer
    this.timeRemainingSec = Math.max(0, this.timeRemainingSec - dt);
    const wholeSec = Math.ceil(this.timeRemainingSec);
    if (wholeSec !== this.lastWholeSecond) {
      this.lastWholeSecond = wholeSec;
      if (wholeSec <= 10 && wholeSec > 0) {
        soundEngine.playTick();
      }
      this.emitHud();
    }

    if (this.timeRemainingSec <= 0) {
      this.finishMatch();
      return;
    }

    // Rack restock timers & optional periodic shuffle (normal/hard modes)
    let rackRestocked = false;
    for (const r of this.racks) {
      if (r.shakeTimer > 0) r.shakeTimer = Math.max(0, r.shakeTimer - dt);
      if (r.respawnTimer > 0) {
        r.respawnTimer -= dt;
        if (r.respawnTimer <= 0) {
          r.respawnTimer = 0;
          r.item = randomItemForCategory(r.category);
          rackRestocked = true;
        }
      }
    }

    const config = DIFFICULTY_CONFIGS[this.mode];
    if (config.shuffleIntervalSec > 0) {
      this.shuffleTimer -= dt;
      if (this.shuffleTimer <= 0) {
        this.shuffleTimer = config.shuffleIntervalSec;
        for (const r of this.racks) {
          if (r.respawnTimer <= 0) {
            r.item = randomItemForCategory(r.category);
            r.shakeTimer = 0.2;
          }
        }
        rackRestocked = true;
        this.spawnFloatingText(WORLD_WIDTH / 2, 128, 'สลับของใหม่!', '#d9971e');
      }
    }

    if (rackRestocked) {
      ensurePromptItemsOnRacks(this.racks, [this.player.prompt, this.bot.prompt]);
    }

    // Update both runners
    this.updatePlayer(dt);
    this.updateBot(dt);

    // Gentle soft separation between the two runners so they never overlap flatly
    const dx = this.bot.x - this.player.x;
    const dy = this.bot.y - this.player.y;
    const dist = Math.hypot(dx, dy);
    const minSep = ACTOR_RADIUS * 2.1;
    if (dist > 0.01 && dist < minSep) {
      const push = (minSep - dist) * 0.5;
      const nx = dx / dist;
      const ny = dy / dist;
      const pRes = clampAndCollideActor(
        this.player.x - nx * push,
        this.player.y - ny * push,
        ACTOR_RADIUS,
        this.obstacles,
        this.racks
      );
      const bRes = clampAndCollideActor(
        this.bot.x + nx * push,
        this.bot.y + ny * push,
        ACTOR_RADIUS,
        this.obstacles,
        this.racks
      );
      this.player.x = pRes.x;
      this.player.y = pRes.y;
      this.bot.x = bRes.x;
      this.bot.y = bRes.y;
    }
  }

  private updateTitleTour(dt: number) {
    const moveTour = (actor: ActorState, wpIdx: number, speed: number): number => {
      const wp = this.titleWaypoints[wpIdx];
      const dx = wp.x - actor.x;
      const dy = wp.y - actor.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 6) {
        return (wpIdx + 1) % this.titleWaypoints.length;
      }
      const vx = (dx / dist) * speed;
      const vy = (dy / dist) * speed;
      actor.x += vx * dt;
      actor.y += vy * dt;
      actor.speed = speed;
      actor.facingX = dx / dist;
      actor.facingY = dy / dist;
      actor.walkPhase += dt * 11;
      return wpIdx;
    };

    this.titleWaypointA = moveTour(this.player, this.titleWaypointA, 48);
    this.titleWaypointB = moveTour(this.bot, this.titleWaypointB, 52);
  }

  private updateActorJuice(actor: ActorState, dt: number) {
    actor.squashX += (1 - actor.squashX) * Math.min(1, dt * 14);
    actor.squashY += (1 - actor.squashY) * Math.min(1, dt * 14);
    if (actor.flashTimer > 0) actor.flashTimer = Math.max(0, actor.flashTimer - dt);
    if (actor.grabCooldown > 0) actor.grabCooldown = Math.max(0, actor.grabCooldown - dt);
  }

  private updatePlayer(dt: number) {
    const config = DIFFICULTY_CONFIGS[this.mode];
    this.updateActorJuice(this.player, dt);

    let ix = this.virtualDir.x;
    let iy = this.virtualDir.y;

    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iy += 1;

    // Tap-to-walk target when no directional keys are held
    if (ix === 0 && iy === 0 && this.pointerTarget) {
      const pdx = this.pointerTarget.x - this.player.x;
      const pdy = this.pointerTarget.y - this.player.y;
      const pdist = Math.hypot(pdx, pdy);

      if (this.pointerTarget.rackId) {
        const rack = this.racks.find((r) => r.id === this.pointerTarget!.rackId);
        if (!rack || rack.respawnTimer > 0) {
          this.pointerTarget = null;
        } else if (Math.hypot(rack.x - this.player.x, rack.y - this.player.y) <= GRAB_REACH) {
          this.executeGrab(this.player, rack);
          this.pointerTarget = null;
        } else {
          ix = pdx / Math.max(1, pdist);
          iy = pdy / Math.max(1, pdist);
        }
      } else if (pdist < 6) {
        this.pointerTarget = null;
      } else {
        ix = pdx / pdist;
        iy = pdy / pdist;
      }
    }

    const len = Math.hypot(ix, iy);
    if (len > 0.01) {
      ix /= Math.max(1, len);
      iy /= Math.max(1, len);
      const speed = config.playerSpeed;
      const nextX = this.player.x + ix * speed * dt;
      const nextY = this.player.y + iy * speed * dt;
      const res = clampAndCollideActor(nextX, nextY, ACTOR_RADIUS, this.obstacles, this.racks);

      const moved = Math.hypot(res.x - this.player.x, res.y - this.player.y);
      this.player.x = res.x;
      this.player.y = res.y;
      this.player.facingX = ix;
      this.player.facingY = iy;
      this.player.speed = moved / Math.max(0.001, dt);
      this.player.walkPhase += moved * 0.42;
      this.player.stepDistAccum += moved;
      if (this.player.stepDistAccum > 24) {
        this.player.stepDistAccum = 0;
        soundEngine.playStep();
      }
    } else {
      this.player.speed = 0;
    }

    // Edge-triggered grab with input buffering
    if (this.grabBufferTimer > 0) {
      this.grabBufferTimer = Math.max(0, this.grabBufferTimer - dt);
      const nearest = findNearestRack(this.player.x, this.player.y, this.racks, GRAB_REACH);
      if (nearest && this.player.grabCooldown <= 0) {
        this.grabBufferTimer = 0;
        this.executeGrab(this.player, nearest);
      }
    }
  }

  private pickBotTarget(): Rack | null {
    const config = DIFFICULTY_CONFIGS[this.mode];
    const activeRacks = this.racks.filter((r) => r.respawnTimer <= 0);
    if (activeRacks.length === 0) return null;

    // Occasionally make a playful mistake (lower chance on Hard)
    const shouldMistake = Math.random() < config.botMistakeChance;
    if (shouldMistake) {
      const wrongRacks = activeRacks.filter(
        (r) => !this.bot.prompt.slots.some((s) => !s.collected && doesItemMatchSlot(r.item, s))
      );
      if (wrongRacks.length > 0) {
        return wrongRacks[Math.floor(Math.random() * wrongRacks.length)];
      }
    }

    const neededRacks = activeRacks.filter((r) =>
      this.bot.prompt.slots.some((s) => !s.collected && doesItemMatchSlot(r.item, s))
    );
    if (neededRacks.length === 0) return null;

    // Pick closest needed rack to bot
    let best = neededRacks[0];
    let bestDist = Infinity;
    for (const r of neededRacks) {
      const d = Math.hypot(r.x - this.bot.x, r.y - this.bot.y);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return best;
  }

  private updateBot(dt: number) {
    const config = DIFFICULTY_CONFIGS[this.mode];
    this.updateActorJuice(this.bot, dt);

    if (this.botThinkTimer > 0) {
      this.botThinkTimer -= dt;
      this.bot.speed = 0;
      return;
    }

    let targetRack = this.botTargetRackId
      ? this.racks.find((r) => r.id === this.botTargetRackId && r.respawnTimer <= 0) ?? null
      : null;

    if (!targetRack) {
      targetRack = this.pickBotTarget();
      this.botTargetRackId = targetRack ? targetRack.id : null;
    }

    if (!targetRack) {
      this.bot.speed = 0;
      return;
    }

    // Approach point right below or beside the rack
    const dx = targetRack.x - this.bot.x;
    const dy = targetRack.y + 12 - this.bot.y;
    const distToRackCenter = Math.hypot(targetRack.x - this.bot.x, targetRack.y - this.bot.y);

    if (distToRackCenter <= GRAB_REACH - 2 && this.bot.grabCooldown <= 0) {
      this.executeGrab(this.bot, targetRack);
      this.botTargetRackId = null;
      this.botThinkTimer = config.botThinkDelaySec + Math.random() * 0.35;
      this.bot.speed = 0;
      return;
    }

    let dirX = dx / Math.max(1, Math.hypot(dx, dy));
    let dirY = dy / Math.max(1, Math.hypot(dx, dy));

    // Simple obstacle avoidance nudge around central fountain
    const fountain = this.obstacles[0];
    if (fountain) {
      const fcx = fountain.x + fountain.w / 2;
      const fcy = fountain.y + fountain.h / 2;
      const fdx = this.bot.x - fcx;
      const fdy = this.bot.y - fcy;
      const fDist = Math.hypot(fdx, fdy);
      if (fDist < 42) {
        const perpX = -fdy / Math.max(1, fDist);
        const perpY = fdx / Math.max(1, fDist);
        dirX += perpX * 0.85;
        dirY += perpY * 0.85;
      }
    }

    // If stuck against a rack, slide tangentially
    const movedSinceCheck = Math.hypot(
      this.bot.x - this.botPrevPos.x,
      this.bot.y - this.botPrevPos.y
    );
    if (movedSinceCheck < 0.35) {
      this.botStuckTimer += dt;
      if (this.botStuckTimer > 0.25) {
        const tmp = dirX;
        dirX = -dirY;
        dirY = tmp;
      }
    } else {
      this.botStuckTimer = Math.max(0, this.botStuckTimer - dt);
    }
    this.botPrevPos.x = this.bot.x;
    this.botPrevPos.y = this.bot.y;

    const dLen = Math.hypot(dirX, dirY);
    if (dLen > 0.01) {
      dirX /= dLen;
      dirY /= dLen;
    }

    const res = clampAndCollideActor(
      this.bot.x + dirX * config.botSpeed * dt,
      this.bot.y + dirY * config.botSpeed * dt,
      ACTOR_RADIUS,
      this.obstacles,
      this.racks
    );
    const moved = Math.hypot(res.x - this.bot.x, res.y - this.bot.y);
    this.bot.x = res.x;
    this.bot.y = res.y;
    this.bot.facingX = dirX;
    this.bot.facingY = dirY;
    this.bot.speed = moved / Math.max(0.001, dt);
    this.bot.walkPhase += moved * 0.42;
  }

  private executeGrab(actor: ActorState, rack: Rack) {
    const pickedItem = { ...rack.item };
    const evalRes = evaluateGrab(actor.prompt, pickedItem, this.mode);
    actor.grabCooldown = 0.22;
    rack.shakeTimer = 0.22;

    if (evalRes.outcome === 'duplicate') {
      if (actor.isPlayer) {
        soundEngine.playGrabWrong();
        this.spawnFloatingText(actor.x, actor.y - 26, 'หยิบไปแล้ว!', '#d9971e');
      }
      return;
    }

    // Remove item from rack temporarily (fast restock)
    rack.respawnTimer = 2.2;

    const entry: GrabLogEntry = {
      id: `log-${++this.logCounter}`,
      actor: actor.isPlayer ? 'player' : 'bot',
      item: pickedItem,
      result: evalRes.outcome,
      targetSummary: evalRes.targetSummary,
      pointsDelta: evalRes.pointsDelta,
      timeRemainingSec: Math.ceil(this.timeRemainingSec),
      setNumber: actor.prompt.setNumber,
    };
    actor.grabLog.unshift(entry);
    if (actor.grabLog.length > 60) actor.grabLog.pop();

    actor.stats.score = Math.max(0, actor.stats.score + evalRes.pointsDelta);

    if (evalRes.outcome === 'correct') {
      actor.stats.correct += 1;
      actor.squashX = 0.8;
      actor.squashY = 1.25;
      this.spawnParticles(rack.x, rack.y - 6, '#22c55e', 10, 58);

      if (evalRes.setCompleted) {
        actor.stats.setsCompleted += 1;
        this.spawnParticles(actor.x, actor.y - 10, '#facc15', 18, 78);
        this.spawnFloatingText(
          actor.x,
          actor.y - 32,
          `ครบชุด! +${evalRes.pointsDelta}`,
          '#15803d'
        );
        if (actor.isPlayer) {
          this.hitstopTimer = 0.05;
          soundEngine.playSetComplete();
        }
        actor.prompt = generatePrompt(this.mode, actor.prompt.setNumber + 1);
      } else {
        this.spawnFloatingText(
          actor.x,
          actor.y - 28,
          `✓ +${evalRes.pointsDelta}`,
          '#15803d'
        );
        if (actor.isPlayer) {
          soundEngine.playGrabCorrect();
        }
        actor.prompt = {
          ...actor.prompt,
          slots: evalRes.updatedSlots,
        };
      }

      if (actor.isPlayer) {
        this.lastPlayerFeedback = {
          id: ++this.feedbackCounter,
          actor: 'player',
          result: 'correct',
          item: pickedItem,
          pointsDelta: evalRes.pointsDelta,
          setCompleted: evalRes.setCompleted,
          detailTh: evalRes.setCompleted
            ? `ครบชุดแล้ว! ได้โจทย์ใหม่`
            : `ตรงโจทย์ ${formatItemLabel(pickedItem)}`,
        };
      }
    } else {
      actor.stats.wrong += 1;
      actor.flashTimer = 0.16;
      actor.squashX = 1.24;
      actor.squashY = 0.78;
      this.spawnParticles(rack.x, rack.y - 6, '#ef4444', 8, 48);
      this.spawnFloatingText(actor.x, actor.y - 28, `✗ ${evalRes.pointsDelta}`, '#b91c1c');

      if (actor.isPlayer) {
        this.shakeTrauma = 0.45;
        soundEngine.playGrabWrong();
        this.lastPlayerFeedback = {
          id: ++this.feedbackCounter,
          actor: 'player',
          result: 'wrong',
          item: pickedItem,
          pointsDelta: evalRes.pointsDelta,
          setCompleted: false,
          detailTh: `ไม่ตรงโจทย์ (ต้องหา: ${evalRes.targetSummary})`,
        };
      }
    }

    ensurePromptItemsOnRacks(this.racks, [this.player.prompt, this.bot.prompt]);
    this.emitHud();
  }

  private finishMatch() {
    this.phase = 'gameover';
    this.keys.clear();
    this.virtualDir = { x: 0, y: 0 };
    this.pointerTarget = null;

    this.winner = determineWinner(
      this.player.stats.score,
      this.bot.stats.score,
      this.player.stats.correct,
      this.bot.stats.correct
    );

    saveBestScore(this.mode, this.player.stats.score);
    this.bestScore = loadBestScore(this.mode);

    if (this.winner === 'player') {
      soundEngine.playWin();
    } else {
      soundEngine.playLose();
    }

    this.syncBodyState();
    this.emitHud();
  }

  private updateParticles(dt: number) {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
    }
  }

  private updateFloatingTexts(dt: number) {
    for (const f of this.floatingTexts) {
      if (!f.active) continue;
      f.life -= dt;
      if (f.life <= 0) {
        f.active = false;
        continue;
      }
      f.y += f.vy * dt;
      f.vy *= 0.94;
    }
  }

  private render() {
    const b = this.bufferCtx;
    b.imageSmoothingEnabled = false;

    // 1. Background mall floor, storefronts, fountain, plants, benches
    drawMallBackground(b, this.worldTime, this.obstacles);

    // 2. Depth-sorted draw list of racks & both running characters
    const nearestRack =
      this.phase === 'playing'
        ? findNearestRack(this.player.x, this.player.y, this.racks, GRAB_REACH)
        : null;

    const showEasyHints = this.phase === 'playing' && this.mode === 'easy';

    type DrawItem = { sortY: number; draw: () => void };
    const drawList: DrawItem[] = [];

    for (const rack of this.racks) {
      const isNearest = nearestRack?.id === rack.id;
      const isEasyMatch =
        showEasyHints &&
        rack.respawnTimer <= 0 &&
        this.player.prompt.slots.some((s) => !s.collected && doesItemMatchSlot(rack.item, s));
      drawList.push({
        sortY: rack.y + 4,
        draw: () => drawRack(b, rack, isNearest, isEasyMatch, this.worldTime),
      });
    }

    const toRenderActor = (a: ActorState): RenderActor => ({
      charId: a.charId,
      x: a.x,
      y: a.y,
      facingX: a.facingX,
      facingY: a.facingY,
      speed: a.speed,
      walkPhase: a.walkPhase,
      squashX: a.squashX,
      squashY: a.squashY,
      flashTimer: a.flashTimer,
      isPlayer: a.isPlayer,
      labelTh: a.isPlayer ? 'คุณ' : `บอท`,
      bagCount: a.stats.correct,
    });

    drawList.push({
      sortY: this.player.y + 6,
      draw: () => drawCharacter(b, toRenderActor(this.player)),
    });

    drawList.push({
      sortY: this.bot.y + 6,
      draw: () => drawCharacter(b, toRenderActor(this.bot)),
    });

    drawList.sort((a, c) => a.sortY - c.sortY);
    for (const item of drawList) {
      item.draw();
    }

    // Subtle tap-to-walk ground marker
    if (this.phase === 'playing' && this.pointerTarget && !this.pointerTarget.rackId) {
      const pulse = Math.sin(this.worldTime * 12) * 1.5;
      b.strokeStyle = '#248a7e';
      b.lineWidth = 1.5;
      b.beginPath();
      b.arc(this.pointerTarget.x, this.pointerTarget.y, 4 + pulse, 0, Math.PI * 2);
      b.stroke();
    }

    // 3. Particles
    for (const p of this.particles) {
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      b.globalAlpha = alpha;
      b.fillStyle = p.color;
      b.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    b.globalAlpha = 1;

    // 4. Compute camera view transform (full panorama on desktop, smooth follow zoom on portrait phones)
    if (this.isPortraitZoom && this.phase !== 'title') {
      const targetX = this.player.x;
      const targetY = this.player.y;
      this.camWorldX += (targetX - this.camWorldX) * 0.14;
      this.camWorldY += (targetY - this.camWorldY) * 0.14;

      const visibleW = this.canvasCssWidth / this.viewScale;
      const visibleH = this.canvasCssHeight / this.viewScale;
      const halfW = visibleW / 2;
      const halfH = visibleH / 2;

      const clampedX =
        visibleW >= WORLD_WIDTH
          ? WORLD_WIDTH / 2
          : Math.max(halfW, Math.min(WORLD_WIDTH - halfW, this.camWorldX));
      const clampedY =
        visibleH >= WORLD_HEIGHT
          ? WORLD_HEIGHT / 2
          : Math.max(halfH, Math.min(WORLD_HEIGHT - halfH, this.camWorldY));

      this.viewOffsetX = this.canvasCssWidth / 2 - clampedX * this.viewScale;
      this.viewOffsetY = this.canvasCssHeight / 2 - clampedY * this.viewScale;
    } else if (this.isPortraitZoom) {
      const fitScale = Math.min(
        this.canvasCssWidth / WORLD_WIDTH,
        this.canvasCssHeight / WORLD_HEIGHT
      );
      const scale = fitScale;
      this.viewOffsetX = (this.canvasCssWidth - WORLD_WIDTH * scale) / 2;
      this.viewOffsetY = (this.canvasCssHeight - WORLD_HEIGHT * scale) / 2;
    }

    const activeScale =
      this.isPortraitZoom && this.phase === 'title'
        ? Math.min(this.canvasCssWidth / WORLD_WIDTH, this.canvasCssHeight / WORLD_HEIGHT)
        : this.viewScale;

    // 5. Blit crisp pixel buffer to display canvas with subtle shake
    const ctx = this.ctx;
    ctx.fillStyle = '#2f262e';
    ctx.fillRect(0, 0, this.canvasCssWidth, this.canvasCssHeight);

    const shakeAmt = this.shakeTrauma * this.shakeTrauma * 6;
    const sx = (Math.random() * 2 - 1) * shakeAmt;
    const sy = (Math.random() * 2 - 1) * shakeAmt;
    const ox = Math.round(this.viewOffsetX + sx);
    const oy = Math.round(this.viewOffsetY + sy);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      this.bufferCanvas,
      ox,
      oy,
      Math.round(WORLD_WIDTH * activeScale),
      Math.round(WORLD_HEIGHT * activeScale)
    );

    // 6. High-DPI razor-sharp overlays (storefront signs, enlarged clothing placards, cool chubby statue, character tags, popups)
    const toSX = (wx: number) => ox + wx * activeScale;
    const toSY = (wy: number) => oy + wy * activeScale;

    drawHighDpiMallLabels(ctx, toSX, toSY, activeScale);

    // Enlarged ultra-sharp clothing placards + cool chubby central statue
    for (const rack of this.racks) {
      const isNearest = nearestRack?.id === rack.id;
      const isEasyMatch =
        showEasyHints &&
        rack.respawnTimer <= 0 &&
        this.player.prompt.slots.some((s) => !s.collected && doesItemMatchSlot(rack.item, s));
      drawHighDpiRackItem(
        ctx,
        rack,
        toSX,
        toSY,
        activeScale,
        isNearest,
        isEasyMatch,
        this.worldTime
      );
    }

    // Cool chubby central mall statue standing proudly on the pedestal
    drawCoolChubbyStatue(ctx, toSX(240), toSY(157), activeScale, this.worldTime);

    // Floating character marker tags
    const pBob = this.player.speed > 4 ? Math.abs(Math.sin(this.player.walkPhase)) * 1.8 : 0;
    const bBob = this.bot.speed > 4 ? Math.abs(Math.sin(this.bot.walkPhase)) * 1.8 : 0;
    drawHighDpiActorTag(ctx, toSX(this.bot.x), toSY(this.bot.y - 25 - bBob), activeScale, 'บอท', false);
    drawHighDpiActorTag(ctx, toSX(this.player.x), toSY(this.player.y - 25 - pBob), activeScale, 'คุณ', true);

    // Crisp floating popups (+100 / -20 / ครบชุด!)
    const popFont = Math.max(12, Math.round(9.5 * activeScale));
    ctx.font = `700 ${popFont}px "IBM Plex Sans Thai", "Silkscreen", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const f of this.floatingTexts) {
      if (!f.active) continue;
      const alpha = Math.min(1, (f.life / f.maxLife) * 1.5);
      ctx.globalAlpha = alpha;
      const fx = Math.round(toSX(f.x));
      const fy = Math.round(toSY(f.y));
      ctx.lineWidth = Math.max(3, Math.round(2.4 * activeScale));
      ctx.strokeStyle = '#fffaf0';
      ctx.strokeText(f.text, fx, fy);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, fx, fy);
    }
    ctx.globalAlpha = 1;
  }

  private emitHud() {
    this.onHudUpdate({
      phase: this.phase,
      mode: this.mode,
      playerChar: this.playerChar,
      botChar: this.botChar,
      timeRemainingSec: this.timeRemainingSec,
      durationSec: DIFFICULTY_CONFIGS[this.mode].durationSec,
      playerStats: { ...this.player.stats },
      botStats: { ...this.bot.stats },
      playerPrompt: {
        ...this.player.prompt,
        slots: this.player.prompt.slots.map((s) => ({ ...s })),
      },
      botPrompt: {
        ...this.bot.prompt,
        slots: this.bot.prompt.slots.map((s) => ({ ...s })),
      },
      lastPlayerFeedback: this.lastPlayerFeedback ? { ...this.lastPlayerFeedback } : null,
      playerGrabLog: this.player.grabLog.slice(0, 30),
      botGrabLog: this.bot.grabLog.slice(0, 30),
      bestScore: this.bestScore,
      winner: this.winner,
      muted: soundEngine.isMuted(),
    });
  }

  public getCharName(id: CharacterId): string {
    return CHARACTERS[id].nameTh;
  }
}
