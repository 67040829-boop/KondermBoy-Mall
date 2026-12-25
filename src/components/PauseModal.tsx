import { Home, Play, RotateCcw } from 'lucide-react';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export function PauseModal({ onResume, onRestart, onHome }: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#2a2129]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="pixel-panel w-full max-w-[320px] rounded-xl p-6 text-center animate-pop-in">
        <h2 id="pause-title" className="text-2xl font-bold text-[#2a2129] mb-1">
          พักเกมชั่วคราว
        </h2>
        <p className="text-sm text-[#5c4b51] mb-5">
          พร้อมเมื่อไหร่กดเล่นต่อได้เลย
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="pixel-btn w-full min-h-[48px] rounded-xl bg-[#248a7e] hover:bg-[#1e7469] text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>เล่นต่อ</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="pixel-btn-sm w-full min-h-[44px] rounded-xl bg-white hover:bg-[#f6efe2] text-[#2a2129] font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>เริ่มรอบใหม่</span>
          </button>
          <button
            type="button"
            onClick={onHome}
            className="pixel-btn-sm w-full min-h-[44px] rounded-xl bg-white hover:bg-[#f6efe2] text-[#5c4b51] font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>กลับหน้าหลัก</span>
          </button>
        </div>
      </div>
    </div>
  );
}
