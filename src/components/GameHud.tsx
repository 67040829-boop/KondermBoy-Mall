import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Hand,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatItemLabel, formatTime } from '../game/rules';
import {
  CHARACTERS,
  CLOTHING_CATALOG,
  COLORS,
  DIFFICULTY_CONFIGS,
  HudSnapshot,
} from '../game/types';
import { ItemIcon } from './ItemIcon';
import { PixelAvatar } from './PixelAvatar';

interface GameHudHeaderProps {
  hud: HudSnapshot;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
}

export function GameHudHeader({
  hud,
  onToggleMute,
  onTogglePause,
  onRestart,
}: GameHudHeaderProps) {
  const isUrgent = hud.timeRemainingSec <= 10 && hud.timeRemainingSec > 0;
  const playerMeta = CHARACTERS[hud.playerChar];
  const botMeta = CHARACTERS[hud.botChar];
  const modeCfg = DIFFICULTY_CONFIGS[hud.mode];

  return (
    <div className="w-full shrink-0 bg-[#fffaf0] border-b-[3px] border-[#2a2129] z-10">
      {/* Row 1: Scoreboard + Timer + Utility Controls */}
      <div className="max-w-6xl mx-auto px-2.5 sm:px-4 h-[52px] sm:h-[58px] flex items-center justify-between gap-2">
        {/* Player Score */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="shrink-0 w-9 h-9 rounded-lg border-2 border-[#2a2129] bg-[#e6f5f2] flex items-center justify-center">
            <PixelAvatar charId={hud.playerChar} size={28} />
          </div>
          <div className="leading-tight min-w-0">
            <div className="text-[11px] font-bold text-[#248a7e] truncate">
              คุณ ({playerMeta.shortTh})
            </div>
            <div
              data-testid="player-score"
              className="font-pixel-num text-base sm:text-lg font-bold text-[#2a2129] leading-none"
            >
              {Math.round(hud.playerStats.score)}
            </div>
          </div>
        </div>

        {/* Center Countdown Timer */}
        <div
          className={`flex flex-col items-center justify-center px-3 py-1 rounded-lg border-2 border-[#2a2129] shrink-0 ${
            isUrgent
              ? 'bg-[#fde8ea] text-[#b91c1c] animate-urgency'
              : 'bg-[#f6efe2] text-[#2a2129]'
          }`}
          aria-live="polite"
        >
          <span className="text-[10px] font-bold leading-none text-[#5c4b51]">
            เวลา · {modeCfg.labelTh}
          </span>
          <span
            data-testid="game-timer"
            className="font-pixel-num text-base sm:text-xl font-bold leading-tight"
          >
            {formatTime(hud.timeRemainingSec)}
          </span>
        </div>

        {/* Bot Score + Utility Buttons */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center gap-2 min-w-0 text-right">
            <div className="leading-tight min-w-0 hidden xs:block sm:block">
              <div className="text-[11px] font-bold text-[#dc5b48] truncate">
                บอท ({botMeta.shortTh})
              </div>
              <div
                data-testid="bot-score"
                className="font-pixel-num text-base sm:text-lg font-bold text-[#2a2129] leading-none"
              >
                {Math.round(hud.botStats.score)}
              </div>
            </div>
            <div className="shrink-0 w-9 h-9 rounded-lg border-2 border-[#2a2129] bg-[#fbeee9] flex items-center justify-center relative">
              <PixelAvatar charId={hud.botChar} size={28} />
              <span className="sm:hidden absolute -bottom-1.5 -right-1 bg-[#dc5b48] text-white font-pixel-num text-[9px] px-1 rounded border border-[#2a2129] leading-tight">
                {Math.round(hud.botStats.score)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={hud.muted ? 'เปิดเสียง' : 'ปิดเสียง'}
              className="pixel-btn-sm w-9 h-9 rounded-lg bg-white hover:bg-[#f6efe2] flex items-center justify-center text-[#2a2129] cursor-pointer"
            >
              {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onTogglePause();
              }}
              aria-label="พักเกม"
              className="pixel-btn-sm w-9 h-9 rounded-lg bg-white hover:bg-[#f6efe2] flex items-center justify-center text-[#2a2129] cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              aria-label="เริ่มใหม่"
              className="pixel-btn-sm hidden sm:flex w-9 h-9 rounded-lg bg-white hover:bg-[#f6efe2] items-center justify-center text-[#2a2129] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Active Outfit Prompt Checklist (โจทย์ที่ต้องวิ่งฟาม) */}
      <div className="border-t-2 border-[#e5dac6] bg-[#f6efe2]">
        <div className="max-w-6xl mx-auto px-2.5 sm:px-4 py-1.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="shrink-0 text-[11px] sm:text-xs font-bold text-[#2a2129] pr-0.5 whitespace-nowrap">
            โจทย์ #{hud.playerPrompt.setNumber}
            {!hud.playerPrompt.matchColor && (
              <span className="hidden sm:inline font-normal text-[#5c4b51]"> · สีใดก็ได้</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1 sm:gap-2 flex-1 min-w-0">
            {hud.playerPrompt.slots.map((slot) => {
              const kindLabel = CLOTHING_CATALOG[slot.kind].labelTh;
              const colorLabel = slot.color ? COLORS[slot.color].labelTh : 'สีใดก็ได้';
              return (
                <div
                  key={slot.id}
                  data-testid="prompt-slot"
                  data-collected={slot.collected ? 'true' : 'false'}
                  className={`flex items-center gap-1 rounded-lg border-2 px-1.5 sm:px-2 py-0.5 sm:py-1 shrink-0 transition-colors ${
                    slot.collected
                      ? 'bg-[#e3f7ee] border-[#1d9a66] text-[#146b42]'
                      : 'bg-white border-[#2a2129] text-[#2a2129]'
                  }`}
                >
                  <ItemIcon kind={slot.kind} color={slot.color} size={24} className="shrink-0" />
                  <div className="leading-none whitespace-nowrap">
                    <span className="text-[11px] sm:text-xs font-bold">{kindLabel}</span>
                    <span className="text-[10px] sm:text-[11px] text-[#5c4b51] ml-0.5 sm:ml-1">
                      {slot.collected ? 'ได้แล้ว' : colorLabel}
                    </span>
                  </div>
                  {slot.collected && (
                    <Check className="w-3 h-3 stroke-[3] text-[#1d9a66] shrink-0" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Mini inline tallies (ถูก / ผิด) */}
          <div className="hidden md:flex items-center gap-3 text-xs font-bold shrink-0 pl-2 border-l border-[#d7ccb8]">
            <span className="text-[#1d9a66] tabular-nums">
              ถูก {hud.playerStats.correct}
            </span>
            <span className="text-[#d63d4f] tabular-nums">
              ผิด {hud.playerStats.wrong}
            </span>
            <span className="text-[#5c4b51] tabular-nums">
              ครบ {hud.playerStats.setsCompleted} ชุด
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface FeedbackToastProps {
  hud: HudSnapshot;
}

export function GrabFeedbackToast({ hud }: FeedbackToastProps) {
  const fb = hud.lastPlayerFeedback;
  if (!fb) return null;

  const isCorrect = fb.result === 'correct';
  return (
    <div
      key={fb.id}
      data-testid="grab-feedback"
      data-result={fb.result}
      className={`animate-pop-in pointer-events-none flex items-center gap-2 rounded-xl border-[2.5px] border-[#2a2129] px-3 py-1.5 shadow-[0_3px_0_#2a2129] max-w-[92vw] sm:max-w-md ${
        isCorrect ? 'bg-[#e3f7ee] text-[#135c3b]' : 'bg-[#fde8ea] text-[#9b1c2c]'
      }`}
    >
      <div
        className={`w-6 h-6 rounded-md border-2 border-[#2a2129] flex items-center justify-center shrink-0 ${
          isCorrect ? 'bg-[#1d9a66] text-white' : 'bg-[#d63d4f] text-white'
        }`}
      >
        {isCorrect ? <Check className="w-4 h-4 stroke-[3]" /> : <X className="w-4 h-4 stroke-[3]" />}
      </div>
      <ItemIcon kind={fb.item.kind} color={fb.item.color} size={26} className="shrink-0" />
      <div className="min-w-0 leading-tight">
        <div className="text-xs font-bold truncate">
          {isCorrect ? 'ถูกต้อง!' : 'หยิบผิด!'} {formatItemLabel(fb.item)}{' '}
          <span className="font-pixel-num">
            ({fb.pointsDelta >= 0 ? `+${fb.pointsDelta}` : fb.pointsDelta})
          </span>
        </div>
        <div className="text-[11px] opacity-90 truncate">{fb.detailTh}</div>
      </div>
    </div>
  );
}

interface MobileControlsProps {
  onDirChange: (dx: number, dy: number) => void;
  onGrab: () => void;
}

export function MobileTouchControls({ onDirChange, onGrab }: MobileControlsProps) {
  const startMove = (dx: number, dy: number) => (e: React.PointerEvent) => {
    e.preventDefault();
    onDirChange(dx, dy);
  };
  const stopMove = (e: React.PointerEvent) => {
    e.preventDefault();
    onDirChange(0, 0);
  };

  return (
    <div className="md:hidden w-full shrink-0 bg-[#3a2f39] border-t-[3px] border-[#2a2129] px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] flex items-center justify-between select-none">
      {/* Compact D-Pad */}
      <div className="grid grid-cols-3 grid-rows-3 gap-1 w-[132px] h-[132px]">
        <div />
        <button
          type="button"
          aria-label="วิ่งขึ้น"
          onPointerDown={startMove(0, -1)}
          onPointerUp={stopMove}
          onPointerLeave={stopMove}
          onPointerCancel={stopMove}
          className="pixel-btn-sm rounded-lg bg-[#fffaf0] active:bg-[#e6f5f2] flex items-center justify-center text-[#2a2129] touch-none"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />

        <button
          type="button"
          aria-label="วิ่งซ้าย"
          onPointerDown={startMove(-1, 0)}
          onPointerUp={stopMove}
          onPointerLeave={stopMove}
          onPointerCancel={stopMove}
          className="pixel-btn-sm rounded-lg bg-[#fffaf0] active:bg-[#e6f5f2] flex items-center justify-center text-[#2a2129] touch-none"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="rounded-lg bg-[#2f262e]/60 border border-[#5a4a57]" />
        <button
          type="button"
          aria-label="วิ่งขวา"
          onPointerDown={startMove(1, 0)}
          onPointerUp={stopMove}
          onPointerLeave={stopMove}
          onPointerCancel={stopMove}
          className="pixel-btn-sm rounded-lg bg-[#fffaf0] active:bg-[#e6f5f2] flex items-center justify-center text-[#2a2129] touch-none"
        >
          <ArrowRight className="w-5 h-5" />
        </button>

        <div />
        <button
          type="button"
          aria-label="วิ่งลง"
          onPointerDown={startMove(0, 1)}
          onPointerUp={stopMove}
          onPointerLeave={stopMove}
          onPointerCancel={stopMove}
          className="pixel-btn-sm rounded-lg bg-[#fffaf0] active:bg-[#e6f5f2] flex items-center justify-center text-[#2a2129] touch-none"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <div />
      </div>

      {/* Right Thumb Grab CTA */}
      <div className="flex flex-col items-end gap-2">
        <span className="text-[11px] text-[#e5dac6]">แตะชั้นวางบนจอได้</span>
        <button
          type="button"
          aria-label="หยิบเสื้อผ้า"
          onPointerDown={(e) => {
            e.preventDefault();
            onGrab();
          }}
          className="pixel-btn w-[104px] h-[72px] rounded-2xl bg-[#dc5b48] active:bg-[#b84231] text-white font-bold text-base flex flex-col items-center justify-center gap-0.5 touch-none"
        >
          <Hand className="w-6 h-6" />
          <span>หยิบ</span>
        </button>
      </div>
    </div>
  );
}
