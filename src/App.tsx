import { useEffect, useRef, useState } from 'react';
import {
  GameHudHeader,
  GrabFeedbackToast,
  MobileTouchControls,
} from './components/GameHud';
import { PauseModal } from './components/PauseModal';
import { ResultsModal } from './components/ResultsModal';
import { TitleScreen } from './components/TitleScreen';
import { ShopDashEngine } from './game/engine';
import {
  CharacterId,
  DIFFICULTY_CONFIGS,
  DifficultyMode,
  HudSnapshot,
} from './game/types';

function createInitialHud(mode: DifficultyMode, playerChar: CharacterId): HudSnapshot {
  return {
    phase: 'title',
    mode,
    playerChar,
    botChar: playerChar === 'mint' ? 'peach' : 'mint',
    timeRemainingSec: DIFFICULTY_CONFIGS[mode].durationSec,
    durationSec: DIFFICULTY_CONFIGS[mode].durationSec,
    playerStats: { score: 0, correct: 0, wrong: 0, setsCompleted: 0 },
    botStats: { score: 0, correct: 0, wrong: 0, setsCompleted: 0 },
    playerPrompt: { setNumber: 1, slots: [], matchColor: true },
    botPrompt: { setNumber: 1, slots: [], matchColor: true },
    lastPlayerFeedback: null,
    playerGrabLog: [],
    botGrabLog: [],
    bestScore: 0,
    winner: null,
    muted: false,
  };
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ShopDashEngine | null>(null);

  const [selectedChar, setSelectedChar] = useState<CharacterId>('mint');
  const [selectedMode, setSelectedMode] = useState<DifficultyMode>('normal');
  const [hud, setHud] = useState<HudSnapshot>(() => createInitialHud('normal', 'mint'));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new ShopDashEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    engine.startLoop();

    // Support ?autostart=1 for instant jump into gameplay
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startGame('normal', 'mint', true);
    }

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleSelectChar = (char: CharacterId) => {
    setSelectedChar(char);
    engineRef.current?.setConfig(selectedMode, char);
  };

  const handleSelectMode = (mode: DifficultyMode) => {
    setSelectedMode(mode);
    engineRef.current?.setConfig(mode, selectedChar);
  };

  const handleStart = () => {
    engineRef.current?.startGame(selectedMode, selectedChar);
  };

  const handleTogglePause = () => {
    engineRef.current?.togglePause();
  };

  const handleToggleMute = () => {
    engineRef.current?.toggleMute();
  };

  const handleReturnHome = () => {
    engineRef.current?.returnToTitle();
  };

  const isActiveGame = hud.phase === 'playing' || hud.phase === 'paused' || hud.phase === 'gameover';

  return (
    <div className="h-full w-full flex flex-col bg-[#2f262e] overflow-hidden select-none">
      {/* Top Scoreboard + Timer + Prompt Checklist (docked cleanly outside canvas) */}
      {isActiveGame && (
        <GameHudHeader
          hud={hud}
          onToggleMute={handleToggleMute}
          onTogglePause={handleTogglePause}
          onRestart={handleStart}
        />
      )}

      {/* Main Canvas Stage */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          data-testid="game-canvas"
          className="pixel-canvas block w-full h-full cursor-pointer touch-none"
          aria-label="สนามช้อปปิ้งห้างสรรพสินค้าพิกเซล"
        />

        {/* Last Grab Correct/Wrong Toast at bottom center of canvas */}
        {hud.phase === 'playing' && hud.lastPlayerFeedback && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center px-3 pointer-events-none">
            <GrabFeedbackToast hud={hud} />
          </div>
        )}
      </div>

      {/* Mobile Touch Thumb Controls */}
      {hud.phase === 'playing' && (
        <MobileTouchControls
          onDirChange={(dx, dy) => engineRef.current?.setVirtualDir(dx, dy)}
          onGrab={() => engineRef.current?.triggerGrab()}
        />
      )}

      {/* Overlays */}
      {hud.phase === 'title' && (
        <TitleScreen
          selectedChar={selectedChar}
          selectedMode={selectedMode}
          bestScore={hud.bestScore}
          onSelectChar={handleSelectChar}
          onSelectMode={handleSelectMode}
          onStart={handleStart}
        />
      )}

      {hud.phase === 'paused' && (
        <PauseModal
          onResume={handleTogglePause}
          onRestart={handleStart}
          onHome={handleReturnHome}
        />
      )}

      {hud.phase === 'gameover' && (
        <ResultsModal
          hud={hud}
          onPlayAgain={handleStart}
          onHome={handleReturnHome}
        />
      )}
    </div>
  );
}
