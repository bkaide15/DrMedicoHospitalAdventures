export type PowerUpType =
  | 'none'
  | 'epinephrine'
  | 'decaf_drip'
  | 'defibrillator'
  | 'static_socks'
  | 'antibiotic_cannon'
  | 'saline_spray'
  | 'hemoglobin_tank'
  | 'paper_bag'
  | 'platelet_shield'
  | 'loose_bandaid'
  | 'osteoblast_armor'
  | 'chalk_tablet'
  | 'immunotherapy_beam';

export interface PowerUpMeta {
  id: PowerUpType;
  label: string;
  shortLabel: string;
  isReward: boolean;
  hint: string;
  colorClass: string;
  barColor: string;
  maxDuration?: number; // seconds if timed
  maxDurability?: number; // hits or ammo if durability-based
}

export interface PhysicsConfig {
  gravity: number;
  jumpForce: number;
  moveSpeed: number;
  acceleration: number;
  friction: number;
  hitboxDebug: boolean;
  godMode: boolean;
}

export const DEFAULT_PHYSICS_CONFIG: PhysicsConfig = {
  gravity: 38,
  jumpForce: 15.8,
  moveSpeed: 9.2,
  acceleration: 68,
  friction: 52,
  hitboxDebug: false,
  godMode: false,
};

export type OrganSystem =
  | 'Cardiovascular'
  | 'Respiratory'
  | 'Musculoskeletal'
  | 'Neurology'
  | 'Renal'
  | 'Cellular & Oncology';

export type DiagramId =
  | 'heart-chambers'
  | 'action-potential'
  | 'nephron-loop'
  | 'alveoli-gas'
  | 'sarcomere'
  | 'myelinated-neuron'
  | 'spirometry'
  | 'brain-lobes'
  | 'ecg-wave'
  | 'cell-cycle';

export interface QuizQuestion {
  id: string;
  system: OrganSystem;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  diagramId?: DiagramId;
}

export interface BioBlockStakes {
  rewardPowerUp: PowerUpType;
  rewardLabel: string;
  rewardDetail: string;
  consolationPowerUp: PowerUpType;
  consolationLabel: string;
  consolationDetail: string;
}

export type PlatformKind =
  | 'hospital_tile'
  | 'gurney'
  | 'petri_dish'
  | 'bronchial'
  | 'ice_floor'
  | 'neuro_floor'
  | 'xray_neon'
  | 'oncology_floor'
  | 'gi_wall'
  | 'plaque_block'
  | 'phantom_wall'
  | 'synapse_platform';

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PlatformKind;
  moving?: {
    axis: 'x' | 'y';
    range: number;
    speed: number;
    phaseOffset?: number;
  };
  /** For GI contracting peristaltic walls */
  contracting?: {
    axis: 'x' | 'y';
    amplitude: number;
    speed: number;
    phaseOffset?: number;
  };
  /** For Neurology synapse platforms linked to a switch ID */
  synapseSwitchId?: string;
  /** True if platform starts solid only when switch active */
  startsGhosted?: boolean;
}

export interface SynapseSwitchDef {
  id: string;
  x: number;
  y: number;
  duration: number;
}

export interface BioBlockDef {
  id: string;
  x: number;
  y: number;
  stakes: BioBlockStakes;
}

export interface BiopsyNodeDef {
  id: string;
  x: number;
  y: number;
}

export interface CheckpointDef {
  id: string;
  x: number;
  y: number;
}

export interface PneumaticTubeDef {
  id: string;
  x: number;
  y: number;
  height: number;
  label: string;
  shortcutTarget: { x: number; y: number; bonusAtp: number };
  detourTarget: { x: number; y: number };
  isExitOnly?: boolean;
  exitTarget?: { x: number; y: number };
  /** Unlocks a branching shortcut on the Overworld Map when solved correctly */
  unlocksOverworldBranch?: string;
}

export type EnemyKind =
  | 'coccus'
  | 'spore_shell'
  | 'phage_hopper'
  | 'spike_floater'
  | 'aero_dart'
  | 'prion_boo'
  | 'metastasis_minion';

export interface EnemyDef {
  id: string;
  x: number;
  y: number;
  kind: EnemyKind;
  patrolMinX: number;
  patrolMaxX: number;
  speed: number;
}

export interface CollectibleDef {
  id: string;
  x: number;
  y: number;
  kind: 'atp' | 'medkit';
}

export interface HazardDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'iv_stand' | 'acid_agar' | 'spikes' | 'bio_sludge';
  patrolMinX?: number;
  patrolMaxX?: number;
  speed?: number;
  /** Rising bio-sludge oscillation */
  surgeRange?: number;
  surgeSpeed?: number;
}

export interface SwingingHazardDef {
  id: string;
  pivotX: number;
  pivotY: number;
  length: number;
  maxAngle: number;
  speed: number;
  phaseOffset?: number;
}

export interface IcicleDef {
  id: string;
  x: number;
  y: number;
  triggerRadius: number;
}

export interface FireBarDef {
  id: string;
  x: number;
  y: number;
  radius: number;
  orbCount: number;
  angularSpeed: number;
  initialAngle?: number;
}

export interface LaserBeamDef {
  id: string;
  x: number;
  y: number;
  length: number;
  angleMin: number;
  angleMax: number;
  sweepSpeed: number;
}

export interface UpdraftZoneDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  liftForce: number;
}

export interface MagneticZoneDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  forceX: number;
  forceY: number;
  period: number;
  activeRatio: number;
  phaseOffset?: number;
}

export interface SpringDef {
  id: string;
  x: number;
  y: number;
  boost: number;
}

export interface BossDef {
  name: string;
  x: number;
  y: number;
  maxHp: number;
  arenaMinX: number;
  arenaMaxX: number;
}

export interface LevelDef {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  archetypeLabel: string;
  theme:
    | 'emergency'
    | 'gi_dungeon'
    | 'respiratory'
    | 'cryo'
    | 'neurology'
    | 'oncology';
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  ambientLightColor?: string;
  /** Friction multiplier (e.g., 0.22 for icy Cryogenic Wing) */
  floorFrictionMult?: number;
  spawn: { x: number; y: number };
  checkpoints: CheckpointDef[];
  goal?: { x: number; y: number };
  boss?: BossDef;
  pitY: number;
  giPitY: number;
  platforms: PlatformDef[];
  bioBlocks: BioBlockDef[];
  biopsyNodes: BiopsyNodeDef[];
  synapseSwitches: SynapseSwitchDef[];
  tubes: PneumaticTubeDef[];
  enemies: EnemyDef[];
  collectibles: CollectibleDef[];
  hazards: HazardDef[];
  swingingHazards: SwingingHazardDef[];
  icicles: IcicleDef[];
  fireBars: FireBarDef[];
  laserBeams: LaserBeamDef[];
  updraftZones: UpdraftZoneDef[];
  magneticZones: MagneticZoneDef[];
  springs: SpringDef[];
}

export type QuizTrigger =
  | {
      type: 'bio_block';
      blockId: string;
      stakes: BioBlockStakes;
    }
  | {
      type: 'pneumatic_tube';
      tubeId: string;
      tubeLabel: string;
      bonusAtp: number;
      unlocksBranchId?: string;
    }
  | {
      type: 'biopsy_node';
      nodeId: string;
    };

export interface ActiveQuizState {
  trigger: QuizTrigger;
  question: QuizQuestion;
}

export interface OverworldNodeDef {
  id: string;
  code: string;
  name: string;
  archetype: string;
  description: string;
  x: number;
  z: number;
  y: number;
  levelIndex: number | null; // null for Secret Supply Hub nodes
  isSecret?: boolean;
  secretBonus?: {
    atp: number;
    rewardPowerUp: PowerUpType;
    rewardLabel: string;
  };
  /** Visual hub structure type */
  hubType: 'er_plaza' | 'sub_elevator' | 'skybridge' | 'cryo_vault' | 'neuro_tower' | 'oncology_fortress' | 'secret_cache';
}

export interface OverworldEdgeDef {
  id: string;
  from: string;
  to: string;
  kind: 'walkway' | 'skybridge' | 'elevator' | 'secret_branch';
  /** Branch ID unlocked by taking a Secret Passage inside a level */
  requiredSecretBranchId?: string;
  waypoints?: [number, number, number][];
}

export interface GameHudState {
  lives: number;
  atpScore: number;
  levelIndex: number;
  levelCode: string;
  levelName: string;
  powerUp: PowerUpType;
  powerUpTimer: number;
  powerUpMaxTimer: number;
  powerUpDurability: number;
  powerUpMaxDurability: number;
  beamAmmo: number;
  inDetour: boolean;
  nearbyTubeLabel: string | null;
  bannerMessage: string | null;
  bossName: string | null;
  bossHp: number;
  bossMaxHp: number;
  quizCorrect: number;
  quizTotal: number;
  status:
    | 'title'
    | 'overworld'
    | 'playing'
    | 'paused'
    | 'paused_quiz'
    | 'level_clear'
    | 'game_over'
    | 'victory';
}
