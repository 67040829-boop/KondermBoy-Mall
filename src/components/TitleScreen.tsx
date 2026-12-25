import { Play } from 'lucide-react';
import {
  CHARACTERS,
  CharacterId,
  DIFFICULTY_CONFIGS,
  DIFFICULTY_ORDER,
  DifficultyMode,
} from '../game/types';
import { PixelAvatar } from './PixelAvatar';

interface TitleScreenProps {
  selectedChar: CharacterId;
  selectedMode: DifficultyMode;
  bestScore: number;
  onSelectChar: (char: CharacterId) => void;
  onSelectMode: (mode: DifficultyMode) => void;
  onStart: () => void;
}

export function TitleScreen({
  selectedChar,
  selectedMode,
  bestScore,
  onSelectChar,
  onSelectMode,
  onStart,
}: TitleScreenProps) {
  const activeConfig = DIFFICULTY_CONFIGS[selectedMode];

  return (
    <div className="fixed inset-0 z-20 flex flex-col items-center justify-between p-4 sm:p-6 pointer-events-none">
      {/* Top negative-space spacer so animated mall awning shows */}
      <div className="h-2 sm:h-4" />

      {/* Center Compact Title & Setup Card */}
      <main className="pixel-panel pointer-events-auto w-full max-w-[430px] rounded-xl p-5 sm:p-6 animate-pop-in">
        {/* Custom SVG Title Emblem */}
        <div className="flex flex-col items-center text-center mb-4">
          <div className="flex items-center gap-2.5 mb-1">
            <svg
              width="38"
              height="38"
              viewBox="0 0 24 24"
              shapeRendering="crispEdges"
              aria-hidden="true"
            >
              <rect x="7" y="2" width="10" height="6" fill="#2a2129" />
              <rect x="9" y="4" width="6" height="4" fill="#fffaf0" />
              <rect x="3" y="7" width="18" height="15" fill="#2a2129" />
              <rect x="5" y="9" width="14" height="11" fill="#dc5b48" />
              <rect x="5" y="9" width="14" height="3" fill="#f3a093" />
              <rect x="9" y="13" width="6" height="4" fill="#ffd166" />
              <rect x="11" y="14" width="2" height="2" fill="#2a2129" />
            </svg>
            <h1 className="text-3xl sm:text-[32px] font-bold tracking-tight text-[#2a2129] leading-none">
              Kondermboy
            </h1>
          </div>
          <p className="text-sm text-[#5c4b51] mt-1">
            แข่งวิ่งฟามเสื้อผ้าตามโจทย์ในห้างก่อนหมดเวลา
          </p>
        </div>

        {/* Character Selector */}
        <div className="mb-4">
          <p className="text-xs font-bold text-[#5c4b51] mb-2">เลือกตัวละคร</p>
          <div className="grid grid-cols-2 gap-2.5">
            {(['mint', 'peach'] as CharacterId[]).map((charId) => {
              const char = CHARACTERS[charId];
              const isSelected = selectedChar === charId;
              return (
                <button
                  key={charId}
                  type="button"
                  onClick={() => onSelectChar(charId)}
                  aria-pressed={isSelected}
                  className={`pixel-btn-sm flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left min-h-[60px] cursor-pointer ${
                    isSelected
                      ? 'bg-[#e6f5f2] text-[#175e56] ring-2 ring-[#248a7e] ring-offset-1'
                      : 'bg-white text-[#2a2129] hover:bg-[#f6efe2]'
                  }`}
                >
                  <PixelAvatar charId={charId} size={38} className="shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-sm leading-tight truncate">
                      {char.nameTh}
                    </div>
                    <div className="text-[11px] text-[#5c4b51] truncate mt-0.5">
                      {char.taglineTh}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty Selector */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold text-[#5c4b51]">ระดับความยาก</p>
            {bestScore > 0 && (
              <span className="text-xs text-[#5c4b51] tabular-nums">
                สถิติสูงสุด <strong className="font-pixel-num text-[#2a2129]">{bestScore}</strong>
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTY_ORDER.map((modeId) => {
              const cfg = DIFFICULTY_CONFIGS[modeId];
              const active = selectedMode === modeId;
              return (
                <button
                  key={modeId}
                  type="button"
                  onClick={() => onSelectMode(modeId)}
                  aria-pressed={active}
                  className={`pixel-btn-sm rounded-lg px-2 py-2.5 text-sm font-bold min-h-[44px] whitespace-nowrap cursor-pointer ${
                    active
                      ? modeId === 'easy'
                        ? 'bg-[#1d9a66] text-white'
                        : modeId === 'normal'
                        ? 'bg-[#248a7e] text-white'
                        : 'bg-[#dc5b48] text-white'
                      : 'bg-white text-[#2a2129] hover:bg-[#f6efe2]'
                  }`}
                >
                  {cfg.labelTh}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#5c4b51] mt-2 text-center">
            {activeConfig.descTh}
          </p>
        </div>

        {/* Primary Start CTA */}
        <button
          type="button"
          data-start="true"
          onClick={onStart}
          className="pixel-btn w-full min-h-[52px] rounded-xl bg-[#dc5b48] hover:bg-[#cc4c39] text-white font-bold text-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" aria-hidden="true" />
          <span>เริ่มเกม</span>
        </button>
      </main>

      {/* Single flat control hint at bottom safe margin */}
      <p className="text-xs sm:text-sm font-semibold text-[#fffaf0] bg-[#2a2129]/85 px-3 py-1 rounded text-center pointer-events-none">
        WASD / ลูกศร วิ่ง · Space หยิบของ · แตะหน้าจอเพื่อวิ่งได้ · Esc พักเกม
      </p>
    </div>
  );
}
