import React, { useState } from 'react';
import { SlidersHorizontal, ChevronUp, RotateCcw, Unlock } from 'lucide-react';
import {
  DEFAULT_PHYSICS_CONFIG,
  LevelDef,
  PhysicsConfig,
  PowerUpType,
} from '../types/game';
import { POWER_UP_CATALOG } from '../data/bioBlockStakes';

interface DevTweaksPanelProps {
  physics: PhysicsConfig;
  onUpdatePhysics: (next: PhysicsConfig) => void;
  levels: LevelDef[];
  currentLevelIndex: number;
  onSelectLevel: (index: number) => void;
  musicEnabled: boolean;
  onToggleMusic: (enabled: boolean) => void;
  onUnlockAllMapNodes: () => void;
  onResetMapProgress: () => void;
  onGrantPowerUp: (powerUp: PowerUpType) => void;
}

const TESTABLE_POWERUPS: PowerUpType[] = [
  'epinephrine',
  'decaf_drip',
  'defibrillator',
  'static_socks',
  'antibiotic_cannon',
  'saline_spray',
  'hemoglobin_tank',
  'paper_bag',
  'platelet_shield',
  'loose_bandaid',
  'osteoblast_armor',
  'chalk_tablet',
  'immunotherapy_beam',
  'none',
];

export const DevTweaksPanel: React.FC<DevTweaksPanelProps> = ({
  physics,
  onUpdatePhysics,
  levels,
  currentLevelIndex,
  onSelectLevel,
  musicEnabled,
  onToggleMusic,
  onUnlockAllMapNodes,
  onResetMapProgress,
  onGrantPowerUp,
}) => {
  const [open, setOpen] = useState(false);

  const setField = <K extends keyof PhysicsConfig>(
    key: K,
    val: PhysicsConfig[K],
  ) => {
    onUpdatePhysics({ ...physics, [key]: val });
  };

  return (
    <div className="fixed top-4 right-4 z-30 flex flex-col items-end pointer-events-auto">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="px-3.5 py-2 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700/90 text-slate-100 text-xs font-semibold flex items-center gap-2 shadow-lg transition-colors cursor-pointer whitespace-nowrap"
        aria-expanded={open}
      >
        <SlidersHorizontal className="w-3.5 h-3.5 text-teal-400" />
        <span>Dev Tweaks</span>
        {open && <ChevronUp className="w-3.5 h-3.5 text-slate-400" />}
      </button>

      {open && (
        <div className="mt-2 w-72 sm:w-80 rounded-2xl bg-slate-950/95 border border-slate-700/90 shadow-2xl p-4 text-xs text-slate-200 space-y-3.5 max-h-[82vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-display text-sm font-bold text-white">
              Live Physics &amp; Debug
            </span>
            <button
              type="button"
              onClick={() => onUpdatePhysics({ ...DEFAULT_PHYSICS_CONFIG })}
              className="flex items-center gap-1 text-[11px] font-medium text-teal-400 hover:text-teal-300 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          <SliderRow
            label="Gravity"
            value={physics.gravity}
            min={15}
            max={75}
            step={1}
            unit="m/s²"
            onChange={(v) => setField('gravity', v)}
          />

          <SliderRow
            label="Jump Force"
            value={physics.jumpForce}
            min={8}
            max={26}
            step={0.2}
            unit="m/s"
            onChange={(v) => setField('jumpForce', v)}
          />

          <SliderRow
            label="Move Speed"
            value={physics.moveSpeed}
            min={4}
            max={18}
            step={0.2}
            unit="m/s"
            onChange={(v) => setField('moveSpeed', v)}
          />

          <SliderRow
            label="Acceleration"
            value={physics.acceleration}
            min={20}
            max={130}
            step={2}
            unit=""
            onChange={(v) => setField('acceleration', v)}
          />

          <SliderRow
            label="Friction"
            value={physics.friction}
            min={10}
            max={110}
            step={2}
            unit=""
            onChange={(v) => setField('friction', v)}
          />

          {/* Toggles */}
          <div className="pt-1 border-t border-slate-800 space-y-2.5">
            <label className="flex items-center justify-between cursor-pointer select-none">
              <span className="font-medium text-slate-200">
                Hitbox Debug Outlines
              </span>
              <input
                type="checkbox"
                checked={physics.hitboxDebug}
                onChange={(e) => setField('hitboxDebug', e.target.checked)}
                className="w-4 h-4 accent-teal-500 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer select-none">
              <span className="font-medium text-slate-200">God Mode</span>
              <input
                type="checkbox"
                checked={physics.godMode}
                onChange={(e) => setField('godMode', e.target.checked)}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer select-none">
              <span className="font-medium text-slate-200">
                Background Synth Music
              </span>
              <input
                type="checkbox"
                checked={musicEnabled}
                onChange={(e) => onToggleMusic(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
              />
            </label>
          </div>

          {/* Overworld Bypass */}
          <div className="pt-2 border-t border-slate-800 space-y-2">
            <button
              type="button"
              onClick={onUnlockAllMapNodes}
              className="w-full py-2 px-3 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>Unlock All Map Nodes</span>
            </button>
            <button
              type="button"
              onClick={onResetMapProgress}
              className="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-rose-950/70 border border-slate-700 hover:border-rose-500/70 text-rose-300 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Levels &amp; Paths</span>
            </button>
          </div>

          {/* Test Any Power-Up */}
          <div className="pt-2 border-t border-slate-800 space-y-1.5">
            <label
              htmlFor="dev-powerup-selector"
              className="block font-medium text-slate-300"
            >
              Test Power-Up (Live)
            </label>
            <select
              id="dev-powerup-selector"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  onGrantPowerUp(e.target.value as PowerUpType);
                  e.target.value = '';
                }
              }}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-400 cursor-pointer"
            >
              <option value="" disabled>
                Choose a power-up to equip...
              </option>
              {TESTABLE_POWERUPS.map((pu) => (
                <option key={pu} value={pu}>
                  {POWER_UP_CATALOG[pu].label}
                </option>
              ))}
            </select>
          </div>

          {/* Level Selector */}
          <div className="pt-2 border-t border-slate-800 space-y-1.5">
            <label
              htmlFor="dev-level-selector"
              className="block font-medium text-slate-300"
            >
              Level Selector
            </label>
            <select
              id="dev-level-selector"
              value={currentLevelIndex}
              onChange={(e) => onSelectLevel(Number(e.target.value))}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-400 cursor-pointer"
            >
              {levels.map((lvl, idx) => (
                <option key={lvl.id} value={idx}>
                  {lvl.code} · {lvl.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
};

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (val: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between">
      <span className="font-medium text-slate-300">{label}</span>
      <span className="font-mono-tabular text-[11px] text-teal-300 font-semibold">
        {value.toFixed(step < 1 ? 1 : 0)}
        {unit ? ` ${unit}` : ''}
      </span>
    </div>
    <input
      type="range"
      className="w-full tweak-slider"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
    />
  </div>
);
