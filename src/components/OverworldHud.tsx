import React from 'react';
import {
  Heart,
  Zap,
  Shield,
  Volume2,
  VolumeX,
  Music,
  Play,
  Sparkles,
  CheckCircle2,
  Lock,
  RotateCcw,
} from 'lucide-react';
import { OverworldNodeDef, PowerUpType } from '../types/game';
import { POWER_UP_CATALOG } from '../data/bioBlockStakes';

interface OverworldHudProps {
  lives: number;
  atpScore: number;
  currentNode: OverworldNodeDef;
  clearedNodeIds: string[];
  unlockedNodeIds: string[];
  inventory: PowerUpType[];
  equippedPowerUp: PowerUpType;
  muted: boolean;
  musicEnabled: boolean;
  bannerMessage: string | null;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onEquipPowerUp: (powerUp: PowerUpType) => void;
  onEnterNode: (node: OverworldNodeDef) => void;
  onResetProgress: () => void;
}

export const OverworldHud: React.FC<OverworldHudProps> = ({
  lives,
  atpScore,
  currentNode,
  clearedNodeIds,
  unlockedNodeIds,
  inventory,
  equippedPowerUp,
  muted,
  musicEnabled,
  bannerMessage,
  onToggleMute,
  onToggleMusic,
  onEquipPowerUp,
  onEnterNode,
  onResetProgress,
}) => {
  const isCleared = clearedNodeIds.includes(currentNode.id);
  const isUnlocked = unlockedNodeIds.includes(currentNode.id);

  return (
    <>
      {/* Top-Left Overworld Status Bar */}
      <div className="fixed top-4 left-4 z-20 flex flex-wrap items-center gap-2.5 pointer-events-auto">
        <div className="rounded-xl bg-slate-950/90 border border-slate-700/90 px-4 py-2.5 shadow-lg flex items-center gap-3.5 text-xs sm:text-sm">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500 shrink-0" />
            <span className="text-slate-400 font-medium hidden sm:inline">Lives</span>
            <span className="font-mono-tabular font-bold text-white">{lives}</span>
          </div>

          <span className="text-slate-700" aria-hidden="true">|</span>

          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
            <span className="text-slate-400 font-medium hidden sm:inline">Total ATP</span>
            <span className="font-mono-tabular font-bold text-amber-300">{atpScore}</span>
          </div>

          <span className="text-slate-700" aria-hidden="true">|</span>

          <div className="flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-teal-400 shrink-0" />
            <span className="text-slate-400 font-medium hidden md:inline">Equipped:</span>
            <span className={`font-semibold ${POWER_UP_CATALOG[equippedPowerUp].colorClass}`}>
              {POWER_UP_CATALOG[equippedPowerUp].shortLabel}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={musicEnabled ? 'Disable background music' : 'Enable background music'}
          className="p-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700/90 text-slate-200 shadow-lg transition-colors cursor-pointer"
        >
          <Music className={`w-4 h-4 ${musicEnabled ? 'text-emerald-400' : 'text-slate-500'}`} />
        </button>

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

        <button
          type="button"
          onClick={onResetProgress}
          title="Restart all levels and secret paths (clears completed flags)"
          className="px-3 py-2 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700/90 hover:border-rose-500/70 text-slate-200 hover:text-rose-300 text-xs font-semibold flex items-center gap-1.5 shadow-lg transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
          <span>Reset Map</span>
        </button>
      </div>

      {/* Top-Left Second Row: Collected Power-Up Inventory Drawer */}
      <div className="fixed top-18 left-4 z-20 max-w-[min(430px,90vw)] pointer-events-auto">
        <div className="rounded-xl bg-slate-950/90 border border-slate-700/90 px-3.5 py-2.5 shadow-lg space-y-2">
          <div className="flex items-center justify-between gap-4 text-[11px]">
            <span className="font-semibold text-slate-200">
              Power-Up Inventory (Equip 1 before entering)
            </span>
            {equippedPowerUp !== 'none' && (
              <button
                type="button"
                onClick={() => onEquipPowerUp('none')}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                Unequip
              </button>
            )}
          </div>
          {inventory.length === 0 ? (
            <p className="text-[11px] text-slate-400">
              Answer ? Bio-Blocks correctly inside wings to stock saved power-ups here.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {inventory.map((item, idx) => {
                const meta = POWER_UP_CATALOG[item];
                const active = equippedPowerUp === item;
                return (
                  <button
                    key={`${item}-${idx}`}
                    type="button"
                    onClick={() => onEquipPowerUp(active ? 'none' : item)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-500/20 border-teal-400 text-white'
                        : 'bg-slate-900 border-slate-700 hover:border-slate-500 text-slate-300'
                    }`}
                    title={meta.hint}
                  >
                    <span className={meta.colorClass}>{meta.shortLabel}</span>
                    {active && <span className="ml-1 text-teal-300">✓</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Transient Overworld Banner */}
      {bannerMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="rounded-xl bg-slate-950/92 border border-teal-500/60 px-4 py-2 text-xs sm:text-sm font-semibold text-teal-200 shadow-xl">
            {bannerMessage}
          </div>
        </div>
      )}

      {/* Bottom Dock: Selected Medical Wing Node Card (Leaves 3D Diorama Clear!) */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(680px,94vw)] pointer-events-auto">
        <div className="rounded-2xl bg-slate-950/92 border border-slate-700/90 shadow-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono-tabular font-bold text-teal-400">
                {currentNode.code}
              </span>
              <span className="text-slate-400">·</span>
              <span className="font-semibold text-amber-300">
                {currentNode.archetype}
              </span>
              {isCleared && (
                <span className="inline-flex items-center gap-1 text-sky-300 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Cleared
                </span>
              )}
              {!isUnlocked && (
                <span className="inline-flex items-center gap-1 text-rose-400 font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  Locked
                </span>
              )}
            </div>
            <h2 className="font-display text-lg font-extrabold text-white truncate">
              {currentNode.name}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {currentNode.description}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-400">
              <span>Walk: WASD / Arrows or Click Node</span>
              <span>·</span>
              <span className="text-rose-400">Red Door: Locked</span>
              <span className="text-emerald-400">Green Beacon: Open</span>
              <span className="text-sky-400">Blue Cross: Cleared</span>
            </div>
          </div>

          <button
            type="button"
            disabled={!isUnlocked}
            onClick={() => onEnterNode(currentNode)}
            className={`px-5 py-3 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
              isUnlocked
                ? 'bg-teal-500 hover:bg-teal-400 text-slate-950 cursor-pointer'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            {currentNode.isSecret ? (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{isCleared ? 'Cache Collected' : 'Claim Cache [Enter]'}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Enter Wing [Enter]</span>
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
};
