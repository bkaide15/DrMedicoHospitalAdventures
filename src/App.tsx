/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LEVELS } from './data/levels';
import { OVERWORLD_EDGES, OVERWORLD_NODES } from './data/overworld';
import { POWER_UP_CATALOG } from './data/bioBlockStakes';
import { QUESTION_BANK } from './data/questionBank';
import {
  ActiveQuizState,
  DEFAULT_PHYSICS_CONFIG,
  GameHudState,
  OverworldNodeDef,
  PhysicsConfig,
  PowerUpType,
  QuizQuestion,
  QuizTrigger,
} from './types/game';
import { GameCanvas, GameControllerHandle, LevelClearPayload } from './game/GameCanvas';
import { OverworldCanvas } from './game/OverworldCanvas';
import { GameHud } from './components/GameHud';
import { OverworldHud } from './components/OverworldHud';
import { DevTweaksPanel } from './components/DevTweaksPanel';
import { QuizModal } from './components/QuizModal';
import { soundEngine } from './audio/soundEngine';

const ALL_BRANCH_IDS = [
  'branch-portal-skybridge',
  'branch-sub-express',
  'branch-cryo-bypass',
];

export default function App() {
  const [physics, setPhysics] = useState<PhysicsConfig>({
    ...DEFAULT_PHYSICS_CONFIG,
  });
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizState | null>(null);

  // Overworld Progression & Power-Up Inventory
  const [currentNodeId, setCurrentNodeId] = useState<string>('node-1');
  const [clearedNodeIds, setClearedNodeIds] = useState<string[]>([]);
  const [unlockedNodeIds, setUnlockedNodeIds] = useState<string[]>(['node-1']);
  const [unlockedBranches, setUnlockedBranches] = useState<string[]>([]);
  const [inventory, setInventory] = useState<PowerUpType[]>([]);
  const [equippedPowerUp, setEquippedPowerUp] = useState<PowerUpType>('none');
  const [runEquippedPowerUp, setRunEquippedPowerUp] = useState<PowerUpType>('none');
  const [overworldBanner, setOverworldBanner] = useState<string | null>(null);

  const [hud, setHud] = useState<GameHudState>({
    lives: 3,
    atpScore: 0,
    levelIndex: 0,
    levelCode: LEVELS[0].code,
    levelName: LEVELS[0].name,
    powerUp: 'none',
    powerUpTimer: 0,
    powerUpMaxTimer: 0,
    powerUpDurability: 0,
    powerUpMaxDurability: 0,
    beamAmmo: 0,
    inDetour: false,
    nearbyTubeLabel: null,
    bannerMessage: null,
    bossName: null,
    bossHp: 0,
    bossMaxHp: 100,
    quizCorrect: 0,
    quizTotal: 0,
    status: 'title',
  });

  const controllerRef = useRef<GameControllerHandle | null>(null);
  const usedQuestionIdsRef = useRef<Set<string>>(new Set());
  const bannerTimerRef = useRef<number | null>(null);

  const currentNode = useMemo(
    () => OVERWORLD_NODES.find((n) => n.id === currentNodeId) ?? OVERWORLD_NODES[0],
    [currentNodeId],
  );

  const showOverworldBanner = useCallback((msg: string) => {
    setOverworldBanner(msg);
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setOverworldBanner(null);
      bannerTimerRef.current = null;
    }, 3400);
  }, []);

  useEffect(() => {
    return () => {
      soundEngine.stopMusic();
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
    };
  }, []);

  const pickQuestion = useCallback((trigger: QuizTrigger): QuizQuestion => {
    const preferOncology = trigger.type === 'biopsy_node';
    let pool = QUESTION_BANK.filter(
      (q) =>
        !usedQuestionIdsRef.current.has(q.id) &&
        (!preferOncology || q.system === 'Cellular & Oncology'),
    );

    if (pool.length === 0) {
      pool = QUESTION_BANK.filter((q) => !usedQuestionIdsRef.current.has(q.id));
    }
    if (pool.length === 0) {
      usedQuestionIdsRef.current.clear();
      pool = preferOncology
        ? QUESTION_BANK.filter((q) => q.system === 'Cellular & Oncology')
        : QUESTION_BANK;
    }

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    usedQuestionIdsRef.current.add(chosen.id);
    return chosen;
  }, []);

  const handleHudUpdate = useCallback((patch: Partial<GameHudState>) => {
    setHud((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleTriggerQuiz = useCallback(
    (trigger: QuizTrigger) => {
      const question = pickQuestion(trigger);
      setActiveQuiz({ trigger, question });
      setHud((prev) => ({ ...prev, status: 'paused_quiz' }));
    },
    [pickQuestion],
  );

  const handleQuizComplete = useCallback(
    (correct: boolean) => {
      if (!activeQuiz) return;
      if (correct) soundEngine.quizCorrect();
      else soundEngine.quizWrong();

      const trigger = activeQuiz.trigger;
      setActiveQuiz(null);
      setHud((prev) => ({
        ...prev,
        quizTotal: prev.quizTotal + 1,
        quizCorrect: prev.quizCorrect + (correct ? 1 : 0),
        status: 'playing',
      }));
      controllerRef.current?.applyQuizResult(trigger, correct);
    },
    [activeQuiz],
  );

  const handleBioBlockRewardEarned = useCallback((powerUp: PowerUpType) => {
    if (powerUp === 'none') return;
    if (!POWER_UP_CATALOG[powerUp]?.isReward) return;
    setInventory((prev) => (prev.length >= 10 ? [...prev.slice(1), powerUp] : [...prev, powerUp]));
  }, []);

  const handleStartGame = useCallback(() => {
    soundEngine.setMusicEnabled(musicEnabled);
    setHud((prev) => ({ ...prev, status: 'overworld' }));
  }, [musicEnabled]);

  const handleEnterNode = useCallback(
    (node: OverworldNodeDef) => {
      if (!unlockedNodeIds.includes(node.id)) {
        showOverworldBanner('Locked wing! Clear previous wings or unlock a secret shortcut.');
        return;
      }

      if (node.isSecret && node.secretBonus) {
        if (!clearedNodeIds.includes(node.id)) {
          soundEngine.medkit();
          setClearedNodeIds((prev) => [...prev, node.id]);
          setHud((prev) => ({
            ...prev,
            atpScore: prev.atpScore + node.secretBonus!.atp,
          }));
          setInventory((prev) => [...prev, node.secretBonus!.rewardPowerUp]);

          // Unlock any nodes connected downstream from this secret hub
          const downstream = OVERWORLD_EDGES.filter(
            (e) =>
              e.from === node.id &&
              (!e.requiredSecretBranchId ||
                unlockedBranches.includes(e.requiredSecretBranchId)),
          ).map((e) => e.to);
          if (downstream.length > 0) {
            setUnlockedNodeIds((prev) => Array.from(new Set([...prev, ...downstream])));
          }

          showOverworldBanner(
            `Claimed ${node.secretBonus.rewardLabel} (+${node.secretBonus.atp} ATP)!`,
          );
        } else {
          showOverworldBanner(`${node.name} cache already collected.`);
        }
        return;
      }

      if (node.levelIndex !== null) {
        soundEngine.setMusicEnabled(musicEnabled);
        const levelDef = LEVELS[node.levelIndex];
        let launchPowerUp: PowerUpType = 'none';
        if (equippedPowerUp !== 'none') {
          launchPowerUp = equippedPowerUp;
          setInventory((prev) => {
            const idx = prev.indexOf(equippedPowerUp);
            if (idx === -1) return prev;
            const copy = [...prev];
            copy.splice(idx, 1);
            return copy;
          });
          setEquippedPowerUp('none');
        }
        setRunEquippedPowerUp(launchPowerUp);
        setActiveQuiz(null);
        setHud((prev) => ({
          ...prev,
          levelIndex: node.levelIndex!,
          levelCode: levelDef.code,
          levelName: levelDef.name,
          powerUp: launchPowerUp,
          inDetour: false,
          nearbyTubeLabel: null,
          bannerMessage: null,
          bossName: null,
          bossHp: 0,
          status: 'playing',
        }));
      }
    },
    [
      clearedNodeIds,
      equippedPowerUp,
      musicEnabled,
      showOverworldBanner,
      unlockedBranches,
      unlockedNodeIds,
    ],
  );

  const handleLevelCleared = useCallback((payload: LevelClearPayload) => {
    const clearedNode = OVERWORLD_NODES.find((n) => n.levelIndex === payload.levelIndex);
    const levelDef = LEVELS[payload.levelIndex];

    const newBranchIds: string[] = [];
    if (payload.usedSecretShortcut && levelDef) {
      for (const tube of levelDef.tubes) {
        if (tube.unlocksOverworldBranch) {
          newBranchIds.push(tube.unlocksOverworldBranch);
        }
      }
    }

    const combinedBranches = Array.from(new Set([...unlockedBranches, ...newBranchIds]));
    if (newBranchIds.length > 0) {
      setUnlockedBranches(combinedBranches);
      showOverworldBanner('Secret Overworld Skybridge Unlocked!');
    }

    if (clearedNode) {
      setClearedNodeIds((prev) =>
        prev.includes(clearedNode.id) ? prev : [...prev, clearedNode.id],
      );

      const newlyUnlocked = OVERWORLD_EDGES.filter(
        (e) =>
          e.from === clearedNode.id &&
          (!e.requiredSecretBranchId ||
            combinedBranches.includes(e.requiredSecretBranchId)),
      ).map((e) => e.to);

      // Also ensure any secret node connected via newly unlocked branch opens downstream links
      const branchExtras = OVERWORLD_EDGES.filter(
        (e) =>
          e.requiredSecretBranchId &&
          newBranchIds.includes(e.requiredSecretBranchId),
      ).flatMap((e) => [e.from, e.to]);

      setUnlockedNodeIds((prev) =>
        Array.from(new Set([...prev, ...newlyUnlocked, ...branchExtras])),
      );
      setCurrentNodeId(clearedNode.id);
    }

    setHud((prev) => ({
      ...prev,
      lives: payload.lives,
      atpScore: payload.atpScore,
      bossName: null,
      status: 'level_clear',
    }));
  }, [showOverworldBanner, unlockedBranches]);

  const handleReturnToOverworld = useCallback(() => {
    setActiveQuiz(null);
    setRunEquippedPowerUp('none');
    const matchingNode = OVERWORLD_NODES.find((n) => n.levelIndex === hud.levelIndex);
    if (matchingNode && unlockedNodeIds.includes(matchingNode.id)) {
      setCurrentNodeId(matchingNode.id);
    }
    setHud((prev) => ({
      ...prev,
      bossName: null,
      inDetour: false,
      nearbyTubeLabel: null,
      bannerMessage: null,
      status: 'overworld',
    }));
  }, [hud.levelIndex, unlockedNodeIds]);

  const handleSelectLevel = useCallback((index: number) => {
    const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, index));
    const node = OVERWORLD_NODES.find((n) => n.levelIndex === safeIdx);
    if (node) {
      setUnlockedNodeIds((prev) =>
        prev.includes(node.id) ? prev : [...prev, node.id],
      );
      setCurrentNodeId(node.id);
    }
    setActiveQuiz(null);
    setRunEquippedPowerUp('none');
    setHud((prev) => ({
      ...prev,
      levelIndex: safeIdx,
      levelCode: LEVELS[safeIdx].code,
      levelName: LEVELS[safeIdx].name,
      bossName: null,
      inDetour: false,
      nearbyTubeLabel: null,
      status: 'playing',
    }));
  }, []);

  const handleRestartLevel = useCallback(() => {
    setHud((prev) => ({
      ...prev,
      lives: 3,
      bossName: null,
      status: 'playing',
    }));
    setTimeout(() => {
      controllerRef.current?.restartCurrentLevel(false);
    }, 0);
  }, []);

  const handlePlayAgain = useCallback(() => {
    usedQuestionIdsRef.current.clear();
    setActiveQuiz(null);
    setCurrentNodeId('node-1');
    setClearedNodeIds([]);
    setUnlockedNodeIds(['node-1']);
    setUnlockedBranches([]);
    setInventory([]);
    setEquippedPowerUp('none');
    setRunEquippedPowerUp('none');
    setOverworldBanner(null);
    setHud({
      lives: 3,
      atpScore: 0,
      levelIndex: 0,
      levelCode: LEVELS[0].code,
      levelName: LEVELS[0].name,
      powerUp: 'none',
      powerUpTimer: 0,
      powerUpMaxTimer: 0,
      powerUpDurability: 0,
      powerUpMaxDurability: 0,
      beamAmmo: 0,
      inDetour: false,
      nearbyTubeLabel: null,
      bannerMessage: null,
      bossName: null,
      bossHp: 0,
      bossMaxHp: 100,
      quizCorrect: 0,
      quizTotal: 0,
      status: 'overworld',
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.muted = next;
      return next;
    });
  }, []);

  const handleToggleMusic = useCallback((nextVal?: boolean) => {
    setMusicEnabled((prev) => {
      const next = typeof nextVal === 'boolean' ? nextVal : !prev;
      soundEngine.setMusicEnabled(next);
      return next;
    });
  }, []);

  const handleTogglePause = useCallback(() => {
    setHud((prev) => {
      if (prev.status === 'playing') return { ...prev, status: 'paused' };
      if (prev.status === 'paused') return { ...prev, status: 'playing' };
      return prev;
    });
  }, []);

  const handleUnlockAllMapNodes = useCallback(() => {
    setUnlockedNodeIds(OVERWORLD_NODES.map((n) => n.id));
    setUnlockedBranches(ALL_BRANCH_IDS);
    showOverworldBanner('All 6 Wings & Secret Bridges Unlocked!');
  }, [showOverworldBanner]);

  const handleResetMapProgress = useCallback(() => {
    handlePlayAgain();
    showOverworldBanner('All wings, cleared flags & secret paths reset.');
  }, [handlePlayAgain, showOverworldBanner]);

  const handleGrantPowerUp = useCallback(
    (powerUp: PowerUpType) => {
      if (hud.status === 'overworld' || hud.status === 'title') {
        if (powerUp !== 'none') {
          setInventory((prev) => (prev.includes(powerUp) ? prev : [...prev, powerUp]));
          setEquippedPowerUp(powerUp);
          showOverworldBanner(`Equipped ${POWER_UP_CATALOG[powerUp].label} for next wing`);
        } else {
          setEquippedPowerUp('none');
        }
      } else {
        controllerRef.current?.grantPowerUp(powerUp);
      }
    },
    [hud.status, showOverworldBanner],
  );

  // Title Screen Enter / Space shortcut
  useEffect(() => {
    if (hud.status !== 'title') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleStartGame();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hud.status, handleStartGame]);

  // Pause shortcut (P or Escape) during active level play
  useEffect(() => {
    if (hud.status !== 'playing' && hud.status !== 'paused') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault();
        handleTogglePause();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hud.status, handleTogglePause]);

  const inOverworldOrTitle = hud.status === 'title' || hud.status === 'overworld';

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none">
      {inOverworldOrTitle ? (
        <OverworldCanvas
          interactive={hud.status === 'overworld'}
          currentNodeId={currentNodeId}
          clearedNodeIds={clearedNodeIds}
          unlockedNodeIds={unlockedNodeIds}
          unlockedBranches={unlockedBranches}
          onSelectNode={setCurrentNodeId}
          onEnterNode={handleEnterNode}
        />
      ) : (
        <GameCanvas
          levels={LEVELS}
          levelIndex={hud.levelIndex}
          status={hud.status}
          physics={physics}
          initialLives={hud.lives}
          initialAtp={hud.atpScore}
          equippedPowerUp={runEquippedPowerUp}
          controllerRef={controllerRef}
          onHudUpdate={handleHudUpdate}
          onTriggerQuiz={handleTriggerQuiz}
          onLevelCleared={handleLevelCleared}
          onBioBlockRewardEarned={handleBioBlockRewardEarned}
        />
      )}

      {hud.status === 'overworld' ? (
        <OverworldHud
          lives={hud.lives}
          atpScore={hud.atpScore}
          currentNode={currentNode}
          clearedNodeIds={clearedNodeIds}
          unlockedNodeIds={unlockedNodeIds}
          inventory={inventory}
          equippedPowerUp={equippedPowerUp}
          muted={muted}
          musicEnabled={musicEnabled}
          bannerMessage={overworldBanner}
          onToggleMute={handleToggleMute}
          onToggleMusic={() => handleToggleMusic()}
          onEquipPowerUp={setEquippedPowerUp}
          onEnterNode={handleEnterNode}
          onResetProgress={handleResetMapProgress}
        />
      ) : (
        <GameHud
          hud={hud}
          muted={muted}
          musicEnabled={musicEnabled}
          onToggleMute={handleToggleMute}
          onToggleMusic={() => handleToggleMusic()}
          onTogglePause={handleTogglePause}
          onStartGame={handleStartGame}
          onReturnToOverworld={handleReturnToOverworld}
          onRestartLevel={handleRestartLevel}
          onPlayAgain={handlePlayAgain}
          onVirtualInput={(k, p) => controllerRef.current?.setVirtualInput(k, p)}
        />
      )}

      <DevTweaksPanel
        physics={physics}
        onUpdatePhysics={setPhysics}
        levels={LEVELS}
        currentLevelIndex={hud.levelIndex}
        onSelectLevel={handleSelectLevel}
        musicEnabled={musicEnabled}
        onToggleMusic={(enabled) => handleToggleMusic(enabled)}
        onUnlockAllMapNodes={handleUnlockAllMapNodes}
        onResetMapProgress={handleResetMapProgress}
        onGrantPowerUp={handleGrantPowerUp}
      />

      {activeQuiz && hud.status === 'paused_quiz' && (
        <QuizModal quiz={activeQuiz} onComplete={handleQuizComplete} />
      )}
    </main>
  );
}
