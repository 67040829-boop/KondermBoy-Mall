import { Check, Home, RotateCcw, Trophy, X } from 'lucide-react';
import { computeAccuracy, formatItemLabel } from '../game/rules';
import { CHARACTERS, DIFFICULTY_CONFIGS, HudSnapshot } from '../game/types';
import { ItemIcon } from './ItemIcon';
import { PixelAvatar } from './PixelAvatar';

interface ResultsModalProps {
  hud: HudSnapshot;
  onPlayAgain: () => void;
  onHome: () => void;
}

export function ResultsModal({ hud, onPlayAgain, onHome }: ResultsModalProps) {
  const playerMeta = CHARACTERS[hud.playerChar];
  const botMeta = CHARACTERS[hud.botChar];
  const modeCfg = DIFFICULTY_CONFIGS[hud.mode];
  const playerAcc = computeAccuracy(hud.playerStats.correct, hud.playerStats.wrong);
  const botAcc = computeAccuracy(hud.botStats.correct, hud.botStats.wrong);

  const headline =
    hud.winner === 'player'
      ? 'คุณชนะแล้ว!'
      : hud.winner === 'bot'
      ? 'บอทชนะรอบนี้!'
      : 'เสมอกันสุดมันส์!';

  const bannerTone =
    hud.winner === 'player'
      ? 'bg-[#e3f7ee] text-[#135c3b] border-[#1d9a66]'
      : hud.winner === 'bot'
      ? 'bg-[#fbeee9] text-[#9b3222] border-[#dc5b48]'
      : 'bg-[#fcf4e3] text-[#8a5d0c] border-[#d4921c]';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#2a2129]/65 p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="results-title"
    >
      <div className="pixel-panel w-full max-w-[520px] max-h-[92vh] rounded-xl p-4 sm:p-6 flex flex-col animate-pop-in">
        {/* Outcome Banner */}
        <div
          className={`rounded-xl border-2 px-4 py-3 text-center mb-4 shrink-0 ${bannerTone}`}
        >
          <div className="flex items-center justify-center gap-2 mb-0.5">
            {hud.winner === 'player' && <Trophy className="w-6 h-6 shrink-0" />}
            <h2 id="results-title" className="text-2xl font-bold leading-tight">
              {headline}
            </h2>
          </div>
          <p className="text-xs opacity-90">
            โหมด{modeCfg.labelTh} · สถิติสูงสุด{' '}
            <span className="font-pixel-num font-bold">{hud.bestScore}</span>
          </p>
        </div>

        {/* Side-by-Side Comparison */}
        <div className="grid grid-cols-2 gap-2.5 mb-4 shrink-0">
          <div className="rounded-xl border-2 border-[#2a2129] bg-[#e6f5f2] p-3">
            <div className="flex items-center gap-2 mb-2">
              <PixelAvatar charId={hud.playerChar} size={32} />
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#175e56] truncate">
                  คุณ ({playerMeta.shortTh})
                </div>
                <div className="font-pixel-num text-xl font-bold text-[#2a2129] leading-none">
                  {hud.playerStats.score}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-[#2a2129]">
              <span className="text-[#146b42] font-bold">ถูก {hud.playerStats.correct}</span>
              <span className="text-[#b91c1c] font-bold">ผิด {hud.playerStats.wrong}</span>
              <span className="text-[#5c4b51]">ครบ {hud.playerStats.setsCompleted} ชุด</span>
              <span className="text-[#5c4b51] tabular-nums">แม่น {playerAcc}%</span>
            </div>
          </div>

          <div className="rounded-xl border-2 border-[#2a2129] bg-[#fbeee9] p-3">
            <div className="flex items-center gap-2 mb-2">
              <PixelAvatar charId={hud.botChar} size={32} />
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#9b3222] truncate">
                  บอท ({botMeta.shortTh})
                </div>
                <div className="font-pixel-num text-xl font-bold text-[#2a2129] leading-none">
                  {hud.botStats.score}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-[#2a2129]">
              <span className="text-[#146b42] font-bold">ถูก {hud.botStats.correct}</span>
              <span className="text-[#b91c1c] font-bold">ผิด {hud.botStats.wrong}</span>
              <span className="text-[#5c4b51]">ครบ {hud.botStats.setsCompleted} ชุด</span>
              <span className="text-[#5c4b51] tabular-nums">แม่น {botAcc}%</span>
            </div>
          </div>
        </div>

        {/* Item-by-Item Grab Verification Log (ถูก / ผิด) */}
        <div className="flex-1 min-h-0 flex flex-col mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <h3 className="text-xs font-bold text-[#5c4b51]">
              รายการเสื้อผ้าที่คุณฟามมา ({hud.playerGrabLog.length} ชิ้น)
            </h3>
            <span className="text-[11px] text-[#5c4b51]">ถูก / ผิด ตามโจทย์</span>
          </div>

          <div className="flex-1 overflow-y-auto rounded-lg border-2 border-[#d7ccb8] bg-white divide-y divide-[#eee5d4] max-h-[190px]">
            {hud.playerGrabLog.length === 0 ? (
              <p className="p-4 text-center text-sm text-[#5c4b51]">
                รอบนี้ยังไม่ได้หยิบเสื้อผ้า ลองวิ่งแตะชั้นวางหรือกด Space ดูนะ
              </p>
            ) : (
              hud.playerGrabLog.map((entry) => {
                const ok = entry.result === 'correct';
                return (
                  <div
                    key={entry.id}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs"
                  >
                    <span
                      className={`w-5 h-5 rounded border border-[#2a2129] flex items-center justify-center shrink-0 ${
                        ok ? 'bg-[#1d9a66] text-white' : 'bg-[#d63d4f] text-white'
                      }`}
                      aria-label={ok ? 'ถูกต้อง' : 'ผิด'}
                    >
                      {ok ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <X className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                    <ItemIcon kind={entry.item.kind} color={entry.item.color} size={26} className="shrink-0" />
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="font-bold text-[#2a2129] truncate">
                        {formatItemLabel(entry.item)}{' '}
                        <span className={ok ? 'text-[#1d9a66]' : 'text-[#d63d4f]'}>
                          · {ok ? 'ถูก' : 'ผิด'}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5c4b51] truncate">
                        ชุด {entry.setNumber} · โจทย์: {entry.targetSummary}
                      </div>
                    </div>
                    <span
                      className={`font-pixel-num font-bold shrink-0 ${
                        ok ? 'text-[#146b42]' : 'text-[#b91c1c]'
                      }`}
                    >
                      {entry.pointsDelta >= 0 ? `+${entry.pointsDelta}` : entry.pointsDelta}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onHome}
            className="pixel-btn-sm min-h-[48px] rounded-xl bg-white hover:bg-[#f6efe2] text-[#2a2129] font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>หน้าหลัก</span>
          </button>
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="pixel-btn min-h-[48px] rounded-xl bg-[#dc5b48] hover:bg-[#cc4c39] text-white font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>เล่นอีกครั้ง</span>
          </button>
        </div>
      </div>
    </div>
  );
}
