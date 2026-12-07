import React from 'react';
import {
  Heart,
  Zap,
  Shield,
  Volume2,
  VolumeX,
  RotateCcw,
  Play,
  Trophy,
  Skull,
  Pause,
  Music,
  Map,
} from 'lucide-react';
import { GameHudState } from '../types/game';
import { POWER_UP_CATALOG } from '../data/bioBlockStakes';

interface GameHudProps {
  hud: GameHudState;
  muted: boolean;
  musicEnabled: boolean;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onTogglePause: () => void;
  onStartGame: () => void;
  onReturnToOverworld: () => void;
  onRestartLevel: () => void;
  onPlayAgain: () => void;
  onVirtualInput: (
    key: 'left' | 'right' | 'jump' | 'down' | 'action',
    pressed: boolean,
  ) => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  musicEnabled,
  onToggleMute,
  onToggleMusic,
  onTogglePause,
  onStartGame,
  onReturnToOverworld,
  onRestartLevel,
  onPlayAgain,
  onVirtualInput,
}) => {
  const powerInfo = POWER_UP_CATALOG[hud.powerUp];
  const quizAccuracy =
    hud.quizTotal > 0 ? Math.round((hud.quizCorrect / hud.quizTotal) * 100) : 100;

  const hasTimerBar = hud.powerUpMaxTimer > 0 && hud.powerUpTimer > 0;
  const hasDurabilityBar = hud.powerUpMaxDurability > 0 && hud.powerUpDurability > 0;
  const meterRatio = hasTimerBar
    ? Math.max(0, Math.min(1, hud.powerUpTimer / hud.powerUpMaxTimer))
    : hasDurabilityBar
      ? Math.max(0, Math.min(1, hud.powerUpDurability / hud.powerUpMaxDurability))
      : 0;

  return (
    <>
      {/* Top-Left Clean HUD */}
      {hud.status !== 'overworld' && (
        <div className="fixed top-4 left-4 z-20 flex flex-wrap items-center gap-2.5 pointer-events-auto">
          <div className="rounded-xl bg-slate-950/90 border border-slate-700/90 px-4 py-2 shadow-lg flex items-center gap-3.5 text-xs sm:text-sm">
            {/* Lives */}
            <div className="flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500 shrink-0" />
              <span className="text-slate-400 font-medium hidden sm:inline">Lives</span>
              <span className="font-mono-tabular font-bold text-white">
                {hud.lives}
              </span>
            </div>

            <span className="text-slate-700" aria-hidden="true">|</span>

            {/* ATP Score */}
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
              <span className="text-slate-400 font-medium hidden sm:inline">ATP</span>
              <span className="font-mono-tabular font-bold text-amber-300">
                {hud.atpScore}
              </span>
            </div>

            <span className="text-slate-700" aria-hidden="true">|</span>

            {/* Current Level */}
            <div className="flex items-center gap-1.5">
              <span className="font-mono-tabular font-bold text-teal-400">
                {hud.levelCode}
              </span>
              <span className="text-slate-200 font-medium hidden lg:inline">
                {hud.levelName}
              </span>
              {hud.inDetour && (
                <span className="text-amber-300 font-semibold">· GI Detour</span>
              )}
            </div>

            <span className="text-slate-700" aria-hidden="true">|</span>

            {/* Active Power-Up + Timer / Durability Bar */}
            <div className="flex flex-col gap-1 min-w-[110px]">
              <div className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-teal-400 shrink-0" />
                <span className={`font-semibold ${powerInfo.colorClass}`}>
                  {powerInfo.shortLabel}
                </span>
                {hasTimerBar && (
                  <span className="font-mono-tabular text-[11px] text-slate-300">
                    {Math.ceil(hud.powerUpTimer)}s
                  </span>
                )}
                {!hasTimerBar && hasDurabilityBar && (
                  <span className="font-mono-tabular text-[11px] text-slate-300">
                    {hud.powerUpDurability}/{hud.powerUpMaxDurability}
                  </span>
                )}
              </div>
              {(hasTimerBar || hasDurabilityBar) && (
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${powerInfo.barColor}`}
                    style={{ width: `${meterRatio * 100}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Pause Button */}
          {(hud.status === 'playing' || hud.status === 'paused') && (
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={hud.status === 'paused' ? 'Resume game' : 'Pause game'}
              className="p-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700/90 text-slate-200 shadow-lg transition-colors cursor-pointer"
            >
              {hud.status === 'paused' ? (
                <Play className="w-4 h-4 text-emerald-400 fill-emerald-400" />
              ) : (
                <Pause className="w-4 h-4 text-slate-200" />
              )}
            </button>
          )}

          {/* Music Toggle */}
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicEnabled ? 'Disable background music' : 'Enable background music'}
            className="p-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700/90 text-slate-200 shadow-lg transition-colors cursor-pointer"
          >
            <Music className={`w-4 h-4 ${musicEnabled ? 'text-emerald-400' : 'text-slate-500'}`} />
          </button>

          {/* Sound Mute Toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="p-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700/90 text-slate-200 shadow-lg transition-colors cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-slate-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-teal-400" />
            )}
          </button>
        </div>
      )}

      {/* Boss Health Bar (Level 6: Carcinoma Prime) */}
      {hud.bossName && hud.status === 'playing' && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 w-[min(460px,88vw)] pointer-events-none">
          <div className="rounded-xl bg-slate-950/92 border border-rose-500/60 px-4 py-2.5 shadow-xl">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <div className="flex items-center gap-1.5 font-display font-bold text-rose-200">
                <Skull className="w-4 h-4 text-rose-400" />
                <span>{hud.bossName}</span>
              </div>
              <span className="font-mono-tabular text-rose-300 font-semibold">
                {Math.max(0, Math.round(hud.bossHp))} / {hud.bossMaxHp} HP
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 transition-all duration-200"
                style={{
                  width: `${Math.max(0, Math.min(100, (hud.bossHp / hud.bossMaxHp) * 100))}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Nearby Pneumatic Tube Prompt & Transient Event Banner */}
      {hud.status === 'playing' && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 pointer-events-none">
          {hud.nearbyTubeLabel && (
            <div className="rounded-lg bg-slate-950/92 border border-teal-400/70 px-3.5 py-1.5 text-xs font-semibold text-teal-200 shadow-lg">
              Press <span className="font-mono-tabular text-white">↓ / S</span> to enter {hud.nearbyTubeLabel}
            </div>
          )}
          {hud.bannerMessage && (
            <div className="rounded-lg bg-slate-950/92 border border-slate-700 px-4 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-lg">
              {hud.bannerMessage}
            </div>
          )}
        </div>
      )}

      {/* Subtle Bottom Controls Bar */}
      {hud.status === 'playing' && (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none hidden md:flex items-center gap-3 text-[11px] font-medium text-slate-200 bg-slate-950/88 border border-slate-800 px-3.5 py-1 rounded-lg">
          <span>Move: A / D or ← / →</span>
          <span aria-hidden="true">·</span>
          <span>Jump: Space / W / ↑</span>
          <span aria-hidden="true">·</span>
          <span>Crouch / Tube / Pound: ↓ / S</span>
          <span aria-hidden="true">·</span>
          <span>Fire Power-Up: F / Shift</span>
          <span aria-hidden="true">·</span>
          <span>Pause: P / Esc</span>
        </div>
      )}

      {/* Mobile / Touch Controls */}
      {hud.status === 'playing' && (
        <div className="fixed bottom-3 inset-x-3 z-20 flex md:hidden items-center justify-between pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto">
            <TouchBtn
              label="◀"
              onPress={() => onVirtualInput('left', true)}
              onRelease={() => onVirtualInput('left', false)}
            />
            <TouchBtn
              label="▼"
              onPress={() => onVirtualInput('down', true)}
              onRelease={() => onVirtualInput('down', false)}
            />
            <TouchBtn
              label="▶"
              onPress={() => onVirtualInput('right', true)}
              onRelease={() => onVirtualInput('right', false)}
            />
          </div>
          <div className="flex items-center gap-2 pointer-events-auto">
            <TouchBtn
              label="Use"
              onPress={() => onVirtualInput('action', true)}
              onRelease={() => onVirtualInput('action', false)}
            />
            <TouchBtn
              label="Jump"
              primary
              onPress={() => onVirtualInput('jump', true)}
              onRelease={() => onVirtualInput('jump', false)}
            />
          </div>
        </div>
      )}

      {/* Paused Overlay */}
      {hud.status === 'paused' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/70">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 text-center space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-white">
              Shift Paused
            </h2>
            <p className="text-xs text-slate-300">
              {hud.levelCode} · {hud.levelName}
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onTogglePause}
                className="w-full py-2.5 px-4 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Resume Shift</span>
              </button>
              <button
                type="button"
                onClick={onRestartLevel}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart Wing</span>
              </button>
              <button
                type="button"
                onClick={onReturnToOverworld}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Map className="w-4 h-4" />
                <span>Campus Overworld Map</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Title Screen Overlay */}
      {hud.status === 'title' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/65">
          <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 sm:p-8 text-center space-y-5">
            <p className="text-xs font-semibold tracking-wider text-teal-400">
              6-WING MEDICAL CAMPUS · ANATOMY &amp; PHYSIOLOGY PLATFORMER
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight text-balance">
              Dr. Medico’s Medical Complex Run
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Explore the 3D Hospital Campus Overworld and conquer 6 distinct Mario-style clinical wings
              from the ER Atrium to the Oncology Reactor. Answer{' '}
              <span className="text-amber-300 font-semibold">? Bio-Blocks</span> &amp;{' '}
              <span className="text-teal-300 font-semibold">Pneumatic Tubes</span> to unlock 6 specialty
              power-ups and secret campus skybridges.
            </p>
            <div className="grid grid-cols-2 gap-2.5 text-left text-xs bg-slate-950/85 border border-slate-800 rounded-xl p-3.5 text-slate-300">
              <div><span className="text-white font-semibold">Move:</span> A / D or ← / →</div>
              <div><span className="text-white font-semibold">Jump:</span> Space / W / ↑</div>
              <div><span className="text-white font-semibold">Crouch / Tube / Pound:</span> S / ↓</div>
              <div><span className="text-white font-semibold">Fire Power-Up:</span> F / Shift</div>
            </div>
            <button
              type="button"
              onClick={onStartGame}
              className="w-full py-3 px-6 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>Enter Campus Map</span>
            </button>
          </div>
        </div>
      )}

      {/* Level Clear Overlay */}
      {hud.status === 'level_clear' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/70">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-emerald-500/70 shadow-2xl p-6 text-center space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-emerald-300">
              {hud.levelCode} Wing Cleared!
            </h2>
            <p className="text-sm text-slate-300">
              You completed <span className="text-white font-semibold">{hud.levelName}</span> with{' '}
              <span className="font-mono-tabular font-bold text-amber-300">{hud.atpScore} ATP</span>.
            </p>
            <button
              type="button"
              onClick={onReturnToOverworld}
              className="w-full py-3 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Map className="w-4 h-4" />
              <span>Return to Campus Overworld</span>
            </button>
          </div>
        </div>
      )}

      {/* Game Over Overlay */}
      {hud.status === 'game_over' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/80">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-rose-600/70 shadow-2xl p-6 text-center space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-rose-400">
              Code Blue — Out of Lives
            </h2>
            <p className="text-sm text-slate-300">
              Dr. Medico collapsed in <span className="text-white font-semibold">{hud.levelName}</span>.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onRestartLevel}
                className="flex-1 py-2.5 px-4 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry Wing</span>
              </button>
              <button
                type="button"
                onClick={onPlayAgain}
                className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm cursor-pointer"
              >
                Restart Run
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory Screen (Carcinoma Prime Defeated!) */}
      {hud.status === 'victory' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/75">
          <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-teal-500/70 shadow-2xl p-6 sm:p-8 text-center space-y-5">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center">
              <Trophy className="w-7 h-7 text-amber-400" />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-emerald-400 tracking-wide">
                CARCINOMA PRIME ERADICATED · HOSPITAL ESCAPE COMPLETE
              </p>
              <h2 className="font-display text-3xl font-extrabold text-white">
                Clean Bill of Health!
              </h2>
              <p className="text-sm text-slate-300">
                Dr. Medico neutralized the Oncology Core threat using targeted immunotherapy and escaped the medical complex.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-left bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div>
                <p className="text-xs text-slate-400">Final ATP Score</p>
                <p className="font-mono-tabular text-2xl font-bold text-amber-300">
                  {hud.atpScore}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Quiz Accuracy</p>
                <p className="font-mono-tabular text-2xl font-bold text-teal-300">
                  {quizAccuracy}%
                </p>
                <p className="text-[11px] text-slate-400 font-mono-tabular">
                  {hud.quizCorrect} / {hud.quizTotal} correct
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onPlayAgain}
              className="w-full py-3 px-6 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

interface TouchBtnProps {
  label: string;
  primary?: boolean;
  onPress: () => void;
  onRelease: () => void;
}

const TouchBtn: React.FC<TouchBtnProps> = ({
  label,
  primary,
  onPress,
  onRelease,
}) => (
  <button
    type="button"
    onPointerDown={(e) => {
      e.preventDefault();
      onPress();
    }}
    onPointerUp={onRelease}
    onPointerLeave={onRelease}
    onPointerCancel={onRelease}
    className={`min-w-[46px] h-11 px-3 rounded-xl font-bold text-xs select-none border shadow-lg active:scale-95 transition-transform ${
      primary
        ? 'bg-teal-500 border-teal-300 text-slate-950'
        : 'bg-slate-950/90 border-slate-700 text-white'
    }`}
  >
    {label}
  </button>
);
