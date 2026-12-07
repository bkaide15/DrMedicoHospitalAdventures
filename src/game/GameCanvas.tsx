import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  BioBlockDef,
  EnemyKind,
  GameHudState,
  LevelDef,
  PhysicsConfig,
  PowerUpType,
  QuizTrigger,
} from '../types/game';
import { POWER_UP_CATALOG } from '../data/bioBlockStakes';
import {
  createBackgroundScenery,
  createBioBlockMesh,
  createBiopsyNodeMesh,
  createCarcinomaBossModel,
  createCheckpointMesh,
  createCollectibleMesh,
  createDoctorModel,
  createEnemyModel,
  createFireBarMesh,
  createGoalFlagpole,
  createHazardMesh,
  createIcicleMesh,
  createLaserBeamMesh,
  createPlatformMesh,
  createPneumaticTubeMesh,
  createScorePopupSprite,
  createSkyGradientTexture,
  createSpringMesh,
  createSwingingPlasmaBagMesh,
  createSynapseSwitchMesh,
  createUpdraftZoneMesh,
  DoctorRig,
} from './models';
import { soundEngine } from '../audio/soundEngine';

export interface LevelClearPayload {
  levelIndex: number;
  usedSecretShortcut: boolean;
  activePowerUp: PowerUpType;
  lives: number;
  atpScore: number;
}

export interface GameControllerHandle {
  applyQuizResult: (trigger: QuizTrigger, correct: boolean) => void;
  setVirtualInput: (
    key: 'left' | 'right' | 'jump' | 'down' | 'action',
    pressed: boolean,
  ) => void;
  restartCurrentLevel: (resetRun?: boolean) => void;
  grantPowerUp: (powerUp: PowerUpType) => void;
}

interface GameCanvasProps {
  levels: LevelDef[];
  levelIndex: number;
  status: GameHudState['status'];
  physics: PhysicsConfig;
  initialLives: number;
  initialAtp: number;
  equippedPowerUp: PowerUpType;
  controllerRef: React.MutableRefObject<GameControllerHandle | null>;
  onHudUpdate: (patch: Partial<GameHudState>) => void;
  onTriggerQuiz: (trigger: QuizTrigger) => void;
  onLevelCleared: (payload: LevelClearPayload) => void;
  onBioBlockRewardEarned: (powerUp: PowerUpType) => void;
}

interface RuntimePlatform {
  def: LevelDef['platforms'][number];
  mesh: THREE.Group;
  x: number;
  y: number;
  dx: number;
  dy: number;
  broken: boolean;
  solid: boolean;
}

interface RuntimeSynapseSwitch {
  def: LevelDef['synapseSwitches'][number];
  group: THREE.Group;
  cap: THREE.Mesh;
  timer: number;
}

interface RuntimeBioBlock {
  def: BioBlockDef;
  mesh: THREE.Group;
  used: boolean;
  bumpAnim: number;
}

interface RuntimeBiopsyNode {
  id: string;
  x: number;
  y: number;
  mesh: THREE.Group;
  cooldown: number;
}

interface RuntimeCheckpoint {
  id: string;
  x: number;
  y: number;
  group: THREE.Group;
  flag: THREE.Mesh;
  activated: boolean;
}

interface RuntimeEnemy {
  id: string;
  kind: EnemyKind;
  mesh: THREE.Group;
  stunStar: THREE.Mesh;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  patrolMinX: number;
  patrolMaxX: number;
  speed: number;
  alive: boolean;
  hp: number;
  shellState?: 'walk' | 'shell_idle' | 'shell_sliding';
  hopTimer?: number;
  stunTimer: number;
  deathAnim: null | {
    mode: 'squish' | 'flip';
    timer: number;
    vx: number;
    vy: number;
  };
  baseY: number;
  phase: number;
  wingL?: THREE.Object3D | null;
  wingR?: THREE.Object3D | null;
}

interface RuntimeHazard {
  id: string;
  kind: LevelDef['hazards'][number]['kind'];
  mesh: THREE.Group;
  x: number;
  y: number;
  baseY: number;
  w: number;
  h: number;
  vx: number;
  patrolMinX: number;
  patrolMaxX: number;
  surgeRange: number;
  surgeSpeed: number;
  bubbles: THREE.Mesh[];
}

interface RuntimeSwing {
  def: LevelDef['swingingHazards'][number];
  pivot: THREE.Group;
  bagX: number;
  bagY: number;
}

interface RuntimeIcicle {
  def: LevelDef['icicles'][number];
  mesh: THREE.Mesh;
  x: number;
  y: number;
  vy: number;
  state: 'hanging' | 'falling' | 'broken';
}

interface RuntimeFireBar {
  def: LevelDef['fireBars'][number];
  group: THREE.Group;
  orbs: THREE.Mesh[];
  angle: number;
}

interface RuntimeLaserBeam {
  def: LevelDef['laserBeams'][number];
  pivot: THREE.Group;
  angle: number;
}

interface RuntimeUpdraft {
  def: LevelDef['updraftZones'][number];
  streaks: THREE.Mesh[];
}

interface RuntimeCollectible {
  id: string;
  kind: 'atp' | 'medkit';
  mesh: THREE.Group;
  x: number;
  y: number;
  collected: boolean;
  phase: number;
}

interface RuntimeProjectile {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  bouncesLeft?: number;
  chainLeft?: number;
  kind:
    | 'defib'
    | 'static_spark'
    | 'antibiotic'
    | 'saline'
    | 'beam';
}

interface RuntimeParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface RuntimePopup {
  sprite: THREE.Sprite;
  vy: number;
  life: number;
  maxLife: number;
}

interface RuntimeMagneticZone {
  def: LevelDef['magneticZones'][number];
  mesh: THREE.Group;
  ring: THREE.Mesh;
  active: boolean;
}

const VIEW_HEIGHT = 15;
const PLAYER_W = 0.72;
const PLAYER_H = 1.62;
const PLAYER_CROUCH_H = 1.02;

const _boxColorPlayer = new THREE.Color(0x22d3ee);
const _boxColorPlat = new THREE.Color(0x4ade80);
const _boxColorEnemy = new THREE.Color(0xf43f5e);
const _boxColorBlock = new THREE.Color(0xfbbf24);

export const GameCanvas: React.FC<GameCanvasProps> = ({
  levels,
  levelIndex,
  status,
  physics,
  initialLives,
  initialAtp,
  equippedPowerUp,
  controllerRef,
  onHudUpdate,
  onTriggerQuiz,
  onLevelCleared,
  onBioBlockRewardEarned,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const physicsRef = useRef<PhysicsConfig>(physics);
  const statusRef = useRef<GameHudState['status']>(status);
  const levelIndexRef = useRef<number>(levelIndex);
  const initialLivesRef = useRef<number>(initialLives);
  const initialAtpRef = useRef<number>(initialAtp);
  const equippedPowerUpRef = useRef<PowerUpType>(equippedPowerUp);

  const onHudUpdateRef = useRef(onHudUpdate);
  const onTriggerQuizRef = useRef(onTriggerQuiz);
  const onLevelClearedRef = useRef(onLevelCleared);
  const onBioBlockRewardEarnedRef = useRef(onBioBlockRewardEarned);

  physicsRef.current = physics;
  statusRef.current = status;
  initialLivesRef.current = initialLives;
  initialAtpRef.current = initialAtp;
  equippedPowerUpRef.current = equippedPowerUp;
  onHudUpdateRef.current = onHudUpdate;
  onTriggerQuizRef.current = onTriggerQuiz;
  onLevelClearedRef.current = onLevelCleared;
  onBioBlockRewardEarnedRef.current = onBioBlockRewardEarned;

  const rebuildLevelFnRef = useRef<((idx: number) => void) | null>(null);

  useEffect(() => {
    if (levelIndexRef.current !== levelIndex) {
      levelIndexRef.current = levelIndex;
      rebuildLevelFnRef.current?.(levelIndex);
    }
  }, [levelIndex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const aspect =
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight);
    const camera = new THREE.OrthographicCamera(
      (-VIEW_HEIGHT * aspect) / 2,
      (VIEW_HEIGHT * aspect) / 2,
      VIEW_HEIGHT / 2,
      -VIEW_HEIGHT / 2,
      0.1,
      120,
    );
    camera.position.set(0, 2.5, 24);
    camera.lookAt(0, 2.0, 0);

    const skyPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 60),
      new THREE.MeshBasicMaterial({ depthWrite: false, fog: false }),
    );
    skyPlane.position.set(0, 2, -26);
    scene.add(skyPlane);

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.65);
    keyLight.position.set(12, 22, 16);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -22;
    keyLight.shadow.camera.right = 22;
    keyLight.shadow.camera.top = 18;
    keyLight.shadow.camera.bottom = -18;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    scene.add(keyLight.target);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.65);
    rimLight.position.set(-10, 8, -14);
    scene.add(rimLight);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Ambient floating dust/spore THREE.Points system
    const dustCount = 120;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.2) * 120;
      dustPositions[i * 3 + 1] = -3 + Math.random() * 14;
      dustPositions[i * 3 + 2] = -6 + Math.random() * 8;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustPoints = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.14,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    );
    scene.add(dustPoints);

    const doctor: DoctorRig = createDoctorModel();
    scene.add(doctor.group);

    // Hitbox Debug Wireframes
    const maxDebugVerts = 4096;
    const debugPositions = new Float32Array(maxDebugVerts * 3);
    const debugColors = new Float32Array(maxDebugVerts * 3);
    const debugGeom = new THREE.BufferGeometry();
    debugGeom.setAttribute('position', new THREE.BufferAttribute(debugPositions, 3));
    debugGeom.setAttribute('color', new THREE.BufferAttribute(debugColors, 3));
    const debugLines = new THREE.LineSegments(
      debugGeom,
      new THREE.LineBasicMaterial({ vertexColors: true, depthTest: false }),
    );
    debugLines.renderOrder = 999;
    debugLines.frustumCulled = false;
    debugLines.visible = false;
    scene.add(debugLines);

    const keys = {
      left: false,
      right: false,
      jump: false,
      jumpJustPressed: false,
      down: false,
      downJustPressed: false,
      action: false,
      actionJustPressed: false,
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (statusRef.current !== 'playing') return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!keys.jump) keys.jumpJustPressed = true;
        keys.jump = true;
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        if (!keys.down) keys.downJustPressed = true;
        keys.down = true;
      }
      if (e.code === 'KeyF' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        if (!keys.action) keys.actionJustPressed = true;
        keys.action = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') keys.jump = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
      if (e.code === 'KeyF' || e.code === 'ShiftLeft' || e.code === 'ShiftRight')
        keys.action = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let localAtp = initialAtpRef.current;
    let localLives = initialLivesRef.current;

    // Runtime Player State
    const player = {
      x: 0,
      y: 2,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: false,
      standingOnIce: false,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      airJumpsLeft: 0,
      groundPounding: false,
      crouching: false,
      crouchBlend: 0,
      invulnTimer: 0,
      powerUp: 'none' as PowerUpType,
      powerUpTimer: 0,
      powerUpMaxTimer: 0,
      powerUpDurability: 0,
      powerUpMaxDurability: 0,
      beamAmmo: 0,
      shootCooldown: 0,
      walkCycle: 0,
      squashX: 1,
      squashY: 1,
      throwAnimTimer: 0,
      inDetour: false,
      usedSecretShortcut: false,
      deathState: null as null | {
        freezeTimer: number;
        totalTimer: number;
        vy: number;
        wasPit: boolean;
      },
    };

    let respawnPoint = { x: 0, y: 1.5 };
    let camX = 0;
    let camY = 2.2;
    let lookAhead = 1.8;
    let bannerTimer = 0;
    let elapsedTime = 0;
    let hitStopTimer = 0;
    let shakeTimer = 0;
    let shakeIntensity = 0;
    let activeEcgTexture: THREE.CanvasTexture | null = null;

    let platforms: RuntimePlatform[] = [];
    let synapseSwitches: RuntimeSynapseSwitch[] = [];
    let bioBlocks: RuntimeBioBlock[] = [];
    let biopsyNodes: RuntimeBiopsyNode[] = [];
    let checkpoints: RuntimeCheckpoint[] = [];
    let enemies: RuntimeEnemy[] = [];
    let hazards: RuntimeHazard[] = [];
    let swingingHazards: RuntimeSwing[] = [];
    let icicles: RuntimeIcicle[] = [];
    let fireBars: RuntimeFireBar[] = [];
    let laserBeams: RuntimeLaserBeam[] = [];
    let updrafts: RuntimeUpdraft[] = [];
    let collectibles: RuntimeCollectible[] = [];
    let magneticZones: RuntimeMagneticZone[] = [];
    let projectiles: RuntimeProjectile[] = [];
    let particles: RuntimeParticle[] = [];
    let popups: RuntimePopup[] = [];
    let currentLevel: LevelDef = levels[levelIndexRef.current];

    let bossObj: {
      rig: ReturnType<typeof createCarcinomaBossModel>;
      x: number;
      y: number;
      vx: number;
      hp: number;
      maxHp: number;
      alive: boolean;
      phaseSplitsTriggered: number;
      tendrilCycleTimer: number;
      tendrilSide: 'left' | 'right';
      tendrilState: 'idle' | 'telegraph' | 'active';
      tendrilFloorMesh: THREE.Mesh;
      tendrilSpikesGroup: THREE.Group;
    } | null = null;

    const showBanner = (msg: string, duration = 2.8) => {
      bannerTimer = duration;
      onHudUpdateRef.current({ bannerMessage: msg });
    };

    const triggerCameraShake = (intensity = 0.35, duration = 0.22) => {
      shakeIntensity = Math.max(shakeIntensity, intensity);
      shakeTimer = Math.max(shakeTimer, duration);
    };

    const syncPowerUpHud = () => {
      onHudUpdateRef.current({
        powerUp: player.powerUp,
        powerUpTimer: player.powerUpTimer,
        powerUpMaxTimer: player.powerUpMaxTimer,
        powerUpDurability: player.powerUpDurability,
        powerUpMaxDurability: player.powerUpMaxDurability,
        beamAmmo: player.beamAmmo,
      });
    };

    const applyPowerUpState = (type: PowerUpType) => {
      const meta = POWER_UP_CATALOG[type];
      player.powerUp = type;
      player.powerUpTimer = meta.maxDuration ?? 0;
      player.powerUpMaxTimer = meta.maxDuration ?? 0;
      player.powerUpDurability = meta.maxDurability ?? 0;
      player.powerUpMaxDurability = meta.maxDurability ?? 0;
      player.beamAmmo = type === 'immunotherapy_beam' ? 2 : 0;
      player.airJumpsLeft =
        type === 'hemoglobin_tank' || type === 'paper_bag' ? 1 : 0;
      player.groundPounding = false;
      syncPowerUpHud();
    };

    const spawnPopup = (x: number, y: number, text: string, colorHex = '#fde047') => {
      const sprite = createScorePopupSprite(text, colorHex);
      sprite.position.set(x, y + 0.6, 1.2);
      worldGroup.add(sprite);
      popups.push({ sprite, vy: 2.2, life: 0.9, maxLife: 0.9 });
    };

    const spawnParticles = (x: number, y: number, colorHex: number, count = 10) => {
      const geo = new THREE.SphereGeometry(0.11, 6, 6);
      const mat = new THREE.MeshBasicMaterial({ color: colorHex });
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, 0.3);
        worldGroup.add(m);
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 2.5 + Math.random() * 5.0;
        particles.push({
          mesh: m,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd + 2.0,
          life: 0.55 + Math.random() * 0.25,
          maxLife: 0.8,
        });
      }
    };

    const spawnEnemyRuntime = (
      id: string,
      kind: EnemyKind,
      x: number,
      y: number,
      minX: number,
      maxX: number,
      speed: number,
    ) => {
      const mesh = createEnemyModel(kind);
      mesh.position.set(x, y, 0);
      worldGroup.add(mesh);

      const stunStar = new THREE.Mesh(
        new THREE.TorusGeometry(0.45, 0.06, 6, 16),
        new THREE.MeshBasicMaterial({ color: 0xfde047 }),
      );
      stunStar.rotation.x = Math.PI / 2;
      stunStar.position.y = kind === 'aero_dart' ? 0.78 : 1.15;
      stunStar.visible = false;
      mesh.add(stunStar);

      enemies.push({
        id,
        kind,
        mesh,
        stunStar,
        x,
        y,
        baseY: y,
        vx: -speed,
        vy: 0,
        w: kind === 'aero_dart' ? 0.92 : kind === 'phage_hopper' ? 0.72 : 0.84,
        h: kind === 'aero_dart' ? 0.54 : kind === 'phage_hopper' ? 1.05 : 0.88,
        patrolMinX: minX,
        patrolMaxX: maxX,
        speed,
        alive: true,
        hp: 1,
        shellState: kind === 'spore_shell' ? 'walk' : undefined,
        hopTimer: kind === 'phage_hopper' ? 0.6 + Math.random() * 0.7 : undefined,
        stunTimer: 0,
        deathAnim: null,
        phase: Math.random() * Math.PI * 2,
        wingL: kind === 'aero_dart' ? (mesh.getObjectByName('wingL') ?? null) : null,
        wingR: kind === 'aero_dart' ? (mesh.getObjectByName('wingR') ?? null) : null,
      });
    };

    const clearWorld = () => {
      while (worldGroup.children.length > 0) {
        worldGroup.remove(worldGroup.children[0]);
      }
      if (activeEcgTexture) {
        activeEcgTexture.dispose();
        activeEcgTexture = null;
      }
      platforms = [];
      synapseSwitches = [];
      bioBlocks = [];
      biopsyNodes = [];
      checkpoints = [];
      enemies = [];
      hazards = [];
      swingingHazards = [];
      icicles = [];
      fireBars = [];
      laserBeams = [];
      updrafts = [];
      collectibles = [];
      magneticZones = [];
      projectiles = [];
      particles = [];
      popups = [];
      bossObj = null;
    };

    const buildLevel = (idx: number) => {
      clearWorld();
      currentLevel = levels[idx] ?? levels[0];

      const skyTex = createSkyGradientTexture(currentLevel.skyTop, currentLevel.skyBottom);
      const skyMat = skyPlane.material as THREE.MeshBasicMaterial;
      if (skyMat.map) skyMat.map.dispose();
      skyMat.map = skyTex;
      skyMat.needsUpdate = true;
      scene.background = new THREE.Color(currentLevel.skyBottom);
      scene.fog = new THREE.FogExp2(currentLevel.fogColor, 0.0085);

      const dustMat = dustPoints.material as THREE.PointsMaterial;
      if (currentLevel.theme === 'emergency') {
        hemiLight.color.setHex(0xe0f2fe);
        hemiLight.groundColor.setHex(0x10b981);
        keyLight.color.setHex(0xfffbeb);
        rimLight.color.setHex(0x38bdf8);
        dustMat.color.setHex(0xffffff);
      } else if (currentLevel.theme === 'gi_dungeon') {
        hemiLight.color.setHex(0xf3e8ff);
        hemiLight.groundColor.setHex(0x701a75);
        keyLight.color.setHex(0xfef08a);
        rimLight.color.setHex(0x4ade80);
        dustMat.color.setHex(0xd9f99d);
      } else if (currentLevel.theme === 'respiratory') {
        hemiLight.color.setHex(0xecfeff);
        hemiLight.groundColor.setHex(0xf472b6);
        keyLight.color.setHex(0xfff7ed);
        rimLight.color.setHex(0x67e8f9);
        dustMat.color.setHex(0xfef08a);
      } else if (currentLevel.theme === 'cryo') {
        hemiLight.color.setHex(0xe0f2fe);
        hemiLight.groundColor.setHex(0x0284c7);
        keyLight.color.setHex(0xf0f9ff);
        rimLight.color.setHex(0x22d3ee);
        dustMat.color.setHex(0xe0f2fe);
      } else if (currentLevel.theme === 'neurology') {
        hemiLight.color.setHex(0xe0e7ff);
        hemiLight.groundColor.setHex(0x4338ca);
        keyLight.color.setHex(0xc7d2fe);
        rimLight.color.setHex(0xe879f9);
        dustMat.color.setHex(0x67e8f9);
      } else {
        hemiLight.color.setHex(0xffe4e6);
        hemiLight.groundColor.setHex(0x881337);
        keyLight.color.setHex(0xfef3c7);
        rimLight.color.setHex(0xfb7185);
        dustMat.color.setHex(0xfda4af);
      }

      const { group: bgGroup, ecgTexture } = createBackgroundScenery(currentLevel);
      activeEcgTexture = ecgTexture;
      worldGroup.add(bgGroup);

      for (const p of currentLevel.platforms) {
        const mesh = createPlatformMesh(p);
        worldGroup.add(mesh);
        platforms.push({
          def: p,
          mesh,
          x: p.x,
          y: p.y,
          dx: 0,
          dy: 0,
          broken: false,
          solid: !p.startsGhosted,
        });
      }

      for (const sw of currentLevel.synapseSwitches) {
        const { group, cap } = createSynapseSwitchMesh();
        group.position.set(sw.x, sw.y, 0);
        worldGroup.add(group);
        synapseSwitches.push({ def: sw, group, cap, timer: 0 });
      }

      for (const cp of currentLevel.checkpoints) {
        const { group, flag } = createCheckpointMesh(cp.x, cp.y);
        worldGroup.add(group);
        checkpoints.push({
          id: cp.id,
          x: cp.x,
          y: cp.y,
          group,
          flag,
          activated: false,
        });
      }

      for (const b of currentLevel.bioBlocks) {
        const mesh = createBioBlockMesh();
        mesh.position.set(b.x, b.y, 0);
        worldGroup.add(mesh);
        bioBlocks.push({ def: b, mesh, used: false, bumpAnim: 0 });
      }

      for (const node of currentLevel.biopsyNodes) {
        const mesh = createBiopsyNodeMesh();
        mesh.position.set(node.x, node.y, 0);
        worldGroup.add(mesh);
        biopsyNodes.push({ id: node.id, x: node.x, y: node.y, mesh, cooldown: 0 });
      }

      for (const t of currentLevel.tubes) {
        worldGroup.add(createPneumaticTubeMesh(t));
      }

      for (const e of currentLevel.enemies) {
        spawnEnemyRuntime(e.id, e.kind, e.x, e.y, e.patrolMinX, e.patrolMaxX, e.speed);
      }

      for (const h of currentLevel.hazards) {
        const mesh = createHazardMesh(h);
        worldGroup.add(mesh);
        const bubbles: THREE.Mesh[] = [];
        if (h.kind === 'acid_agar' || h.kind === 'bio_sludge') {
          const bGeo = new THREE.SphereGeometry(0.16, 8, 8);
          const bMat = new THREE.MeshStandardMaterial({
            color: h.kind === 'bio_sludge' ? 0xfda4af : 0xd9f99d,
            emissive: h.kind === 'bio_sludge' ? 0xf43f5e : 0xa3e635,
            emissiveIntensity: 0.9,
          });
          const count = Math.min(12, Math.max(4, Math.floor(h.w / 2.2)));
          for (let i = 0; i < count; i++) {
            const b = new THREE.Mesh(bGeo, bMat);
            b.position.set((Math.random() - 0.5) * (h.w - 1), 0.25, (Math.random() - 0.5) * 0.8);
            mesh.add(b);
            bubbles.push(b);
          }
        }
        hazards.push({
          id: h.id,
          kind: h.kind,
          mesh,
          x: h.x,
          y: h.y,
          baseY: h.y,
          w: h.w,
          h: h.h,
          vx: h.speed ?? 0,
          patrolMinX: h.patrolMinX ?? h.x,
          patrolMaxX: h.patrolMaxX ?? h.x,
          surgeRange: h.surgeRange ?? 0,
          surgeSpeed: h.surgeSpeed ?? 0,
          bubbles,
        });
      }

      for (const sw of currentLevel.swingingHazards) {
        const { pivot } = createSwingingPlasmaBagMesh(sw.length);
        pivot.position.set(sw.pivotX, sw.pivotY, 0);
        worldGroup.add(pivot);
        swingingHazards.push({
          def: sw,
          pivot,
          bagX: sw.pivotX,
          bagY: sw.pivotY - sw.length,
        });
      }

      for (const ic of currentLevel.icicles) {
        const mesh = createIcicleMesh();
        mesh.position.set(ic.x, ic.y, 0);
        worldGroup.add(mesh);
        icicles.push({ def: ic, mesh, x: ic.x, y: ic.y, vy: 0, state: 'hanging' });
      }

      for (const fb of currentLevel.fireBars) {
        const { group, orbs } = createFireBarMesh(fb.orbCount, fb.radius);
        group.position.set(fb.x, fb.y, 0);
        worldGroup.add(group);
        fireBars.push({ def: fb, group, orbs, angle: fb.initialAngle ?? 0 });
      }

      for (const lb of currentLevel.laserBeams) {
        const { pivot } = createLaserBeamMesh(lb.length);
        pivot.position.set(lb.x, lb.y, 0);
        worldGroup.add(pivot);
        laserBeams.push({ def: lb, pivot, angle: 0 });
      }

      for (const up of currentLevel.updraftZones) {
        const { group, streaks } = createUpdraftZoneMesh(up.w, up.h);
        group.position.set(up.x, up.y + up.h / 2 - 2, -0.4);
        worldGroup.add(group);
        updrafts.push({ def: up, streaks });
      }

      for (const mz of currentLevel.magneticZones) {
        const mzGroup = new THREE.Group();
        mzGroup.position.set(mz.x, mz.y, -0.5);
        const fieldMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(mz.w, mz.h),
          new THREE.MeshBasicMaterial({
            color: mz.forceX > 0 ? 0x22d3ee : 0xe879f9,
            transparent: true,
            opacity: 0.16,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(Math.min(mz.w, mz.h) * 0.34, 0.06, 8, 28),
          new THREE.MeshBasicMaterial({
            color: mz.forceX > 0 ? 0x38bdf8 : 0xf472b6,
            transparent: true,
            opacity: 0.65,
          }),
        );
        mzGroup.add(fieldMesh, ring);
        worldGroup.add(mzGroup);
        magneticZones.push({ def: mz, mesh: mzGroup, ring, active: false });
      }

      for (const s of currentLevel.springs) {
        worldGroup.add(createSpringMesh(s.x, s.y));
      }

      for (const c of currentLevel.collectibles) {
        const cm = createCollectibleMesh(c.kind);
        cm.position.set(c.x, c.y, 0);
        worldGroup.add(cm);
        collectibles.push({
          id: c.id,
          kind: c.kind,
          mesh: cm,
          x: c.x,
          y: c.y,
          collected: false,
          phase: Math.random() * Math.PI * 2,
        });
      }

      if (currentLevel.goal) {
        worldGroup.add(createGoalFlagpole(currentLevel.goal.x, currentLevel.goal.y));
      }

      if (currentLevel.boss) {
        const bDef = currentLevel.boss;
        const rig = createCarcinomaBossModel();
        rig.group.position.set(bDef.x, bDef.y, 0);
        worldGroup.add(rig.group);

        const tendrilFloorMesh = new THREE.Mesh(
          new THREE.BoxGeometry(17, 0.16, 2.2),
          new THREE.MeshBasicMaterial({
            color: 0xf43f5e,
            transparent: true,
            opacity: 0.0,
          }),
        );
        tendrilFloorMesh.position.set(68, 0.05, 0);
        worldGroup.add(tendrilFloorMesh);

        const tendrilSpikesGroup = new THREE.Group();
        const tMat = new THREE.MeshStandardMaterial({
          color: 0xe11d48,
          emissive: 0xbe123c,
          emissiveIntensity: 0.9,
          roughness: 0.25,
        });
        for (let sx = -7.5; sx <= 7.5; sx += 1.5) {
          const tSpike = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.5, 8), tMat);
          tSpike.position.set(sx, 0.75, 0);
          tendrilSpikesGroup.add(tSpike);
        }
        tendrilSpikesGroup.visible = false;
        worldGroup.add(tendrilSpikesGroup);

        bossObj = {
          rig,
          x: bDef.x,
          y: bDef.y,
          vx: -2.4,
          hp: bDef.maxHp,
          maxHp: bDef.maxHp,
          alive: true,
          phaseSplitsTriggered: 0,
          tendrilCycleTimer: 3.5,
          tendrilSide: 'left',
          tendrilState: 'idle',
          tendrilFloorMesh,
          tendrilSpikesGroup,
        };

        onHudUpdateRef.current({
          bossName: bDef.name,
          bossHp: bDef.maxHp,
          bossMaxHp: bDef.maxHp,
        });
      } else {
        onHudUpdateRef.current({
          bossName: null,
          bossHp: 0,
          bossMaxHp: 100,
        });
      }

      respawnPoint = { ...currentLevel.spawn };
      player.x = respawnPoint.x;
      player.y = respawnPoint.y;
      player.vx = 0;
      player.vy = 0;
      player.facing = 1;
      player.grounded = false;
      player.standingOnIce = false;
      player.coyoteTimer = 0;
      player.jumpBufferTimer = 0;
      player.invulnTimer = 0.8;
      player.inDetour = false;
      player.usedSecretShortcut = false;
      player.groundPounding = false;
      player.crouching = false;
      player.crouchBlend = 0;
      player.squashX = 1;
      player.squashY = 1;
      player.deathState = null;
      doctor.bodyPivot.rotation.z = 0;
      camX = player.x + 1.8;
      camY = Math.max(2.2, player.y + 1.2);

      localLives = initialLivesRef.current;
      localAtp = initialAtpRef.current;
      applyPowerUpState(equippedPowerUpRef.current);

      onHudUpdateRef.current({
        lives: localLives,
        atpScore: localAtp,
        levelIndex: idx,
        levelCode: currentLevel.code,
        levelName: currentLevel.name,
        inDetour: false,
        nearbyTubeLabel: null,
      });
      showBanner(`${currentLevel.code}: ${currentLevel.name}`, 2.5);
    };

    rebuildLevelFnRef.current = buildLevel;
    buildLevel(levelIndexRef.current);

    controllerRef.current = {
      restartCurrentLevel: (resetRun = false) => {
        if (resetRun) {
          localLives = 3;
          localAtp = 0;
          initialLivesRef.current = 3;
          initialAtpRef.current = 0;
          equippedPowerUpRef.current = 'none';
        } else if (initialLivesRef.current <= 0) {
          initialLivesRef.current = 3;
        }
        buildLevel(levelIndexRef.current);
      },
      grantPowerUp: (type: PowerUpType) => {
        applyPowerUpState(type);
        if (type !== 'none') {
          soundEngine.medkit();
          showBanner(`Dev Equipped: ${POWER_UP_CATALOG[type].label}`, 2.4);
        }
      },
      setVirtualInput: (key, pressed) => {
        if (key === 'jump' && pressed && !keys.jump) keys.jumpJustPressed = true;
        if (key === 'down' && pressed && !keys.down) keys.downJustPressed = true;
        if (key === 'action' && pressed && !keys.action) keys.actionJustPressed = true;
        keys[key] = pressed;
      },
      applyQuizResult: (trigger, correct) => {
        if (trigger.type === 'bio_block') {
          const blk = bioBlocks.find((b) => b.def.id === trigger.blockId);
          if (blk) {
            blk.used = true;
            blk.mesh.traverse((c) => {
              if ((c as THREE.Mesh).isMesh) {
                const mat = (c as THREE.Mesh).material as THREE.MeshStandardMaterial;
                mat.color.setHex(0x64748b);
                mat.map = null;
                mat.needsUpdate = true;
              }
            });
          }

          const chosen = correct
            ? trigger.stakes.rewardPowerUp
            : trigger.stakes.consolationPowerUp;
          applyPowerUpState(chosen);
          if (correct) {
            onBioBlockRewardEarnedRef.current(chosen);
            soundEngine.medkit();
          }
          spawnPopup(
            player.x,
            player.y + 1.5,
            correct ? trigger.stakes.rewardLabel : trigger.stakes.consolationLabel,
            correct ? '#34d399' : '#fbbf24',
          );
          showBanner(
            correct
              ? `Equipped ${trigger.stakes.rewardLabel}!`
              : `Received ${trigger.stakes.consolationLabel}.`,
          );
        } else if (trigger.type === 'pneumatic_tube') {
          const tube = currentLevel.tubes.find((t) => t.id === trigger.tubeId);
          if (tube) {
            soundEngine.warp();
            if (correct) {
              player.x = tube.shortcutTarget.x;
              player.y = tube.shortcutTarget.y;
              player.vx = 0;
              player.vy = 2;
              player.inDetour = false;
              player.usedSecretShortcut = true;
              localAtp += tube.shortcutTarget.bonusAtp;
              spawnParticles(player.x, player.y + 0.8, 0x22d3ee, 16);
              spawnPopup(
                player.x,
                player.y + 1.2,
                `+${tube.shortcutTarget.bonusAtp} ATP`,
                '#22d3ee',
              );
              onHudUpdateRef.current({ atpScore: localAtp, inDetour: false });
              showBanner(
                `Portal Vein Shortcut! +${tube.shortcutTarget.bonusAtp} ATP (Map Branch Unlocked!)`,
                3.6,
              );
            } else {
              player.x = tube.detourTarget.x;
              player.y = tube.detourTarget.y;
              player.vx = 0;
              player.vy = 0;
              player.inDetour = true;
              camY = player.y + 2.0;
              spawnParticles(player.x, player.y + 0.8, 0xf59e0b, 16);
              onHudUpdateRef.current({ inDetour: true });
              showBanner('GI Tract Detour! Navigate the maze to the exit tube!', 4.0);
            }
          }
        } else if (trigger.type === 'biopsy_node') {
          const node = biopsyNodes.find((n) => n.id === trigger.nodeId);
          if (node) {
            node.cooldown = 9.0;
            node.mesh.visible = false;
          }
          if (correct) {
            applyPowerUpState('immunotherapy_beam');
            soundEngine.medkit();
            spawnPopup(player.x, player.y + 1.5, 'IMMUNO BEAM!', '#e879f9');
            showBanner('Immunotherapy Beam Ready! Press [F] to pierce Carcinoma Prime!', 4.0);
          } else {
            const baseX = bossObj ? bossObj.x : 78;
            spawnEnemyRuntime(
              `minion-${Date.now()}-a`,
              'metastasis_minion',
              baseX - 2,
              1.0,
              60,
              93,
              4.2,
            );
            spawnEnemyRuntime(
              `minion-${Date.now()}-b`,
              'metastasis_minion',
              baseX + 2,
              1.0,
              60,
              93,
              4.2,
            );
            showBanner('Mitotic Surge! Metastasis Minions spawned!', 3.2);
          }
        }
      },
    };

    const overlaps = (
      ax: number,
      ay: number,
      aw: number,
      ah: number,
      bx: number,
      by: number,
      bw: number,
      bh: number,
    ) => Math.abs(ax - bx) * 2 < aw + bw && Math.abs(ay - by) * 2 < ah + bh;

    const killEnemyMarioStyle = (
      e: RuntimeEnemy,
      mode: 'squish' | 'flip',
      atpReward: number,
      dir = 1,
    ) => {
      if (e.deathAnim) return;
      e.alive = false;
      e.stunStar.visible = false;
      localAtp += atpReward;
      onHudUpdateRef.current({ atpScore: localAtp });
      spawnPopup(e.x, e.y + 0.8, `+${atpReward}`, '#fde047');

      if (mode === 'squish') {
        e.mesh.scale.set(1.35, 0.22, 1.15);
        e.deathAnim = { mode: 'squish', timer: 0.34, vx: 0, vy: 0 };
      } else {
        e.mesh.rotation.z = Math.PI;
        e.deathAnim = { mode: 'flip', timer: 1.4, vx: dir * 3.5, vy: 9.0 };
      }
    };

    const triggerMarioDeath = (wasPit = false) => {
      if (player.deathState) return;
      soundEngine.marioDeath();
      triggerCameraShake(0.45, 0.3);
      applyPowerUpState('none');
      player.vx = 0;
      player.vy = 0;
      player.deathState = {
        freezeTimer: 0.28,
        totalTimer: 1.55,
        vy: wasPit ? 12.0 : 14.5,
        wasPit,
      };
      onHudUpdateRef.current({ bannerMessage: null });
    };

    const damagePlayer = () => {
      if (physicsRef.current.godMode || player.invulnTimer > 0 || player.deathState) {
        return;
      }

      if (player.powerUp === 'platelet_shield') {
        player.powerUpDurability -= 1;
        player.invulnTimer = 1.6;
        soundEngine.powerDown();
        triggerCameraShake(0.28, 0.18);
        spawnParticles(player.x, player.y + 0.9, 0xfb7185, 14);
        if (player.powerUpDurability <= 0) {
          applyPowerUpState('none');
          showBanner('Platelet Clot Shield depleted!');
        } else {
          syncPowerUpHud();
          showBanner(`Platelet Shield absorbed hit! (${player.powerUpDurability} left)`);
        }
        return;
      }

      if (player.powerUp === 'loose_bandaid' && player.powerUpTimer > 0) {
        applyPowerUpState('none');
        player.invulnTimer = 1.4;
        soundEngine.powerDown();
        triggerCameraShake(0.25, 0.16);
        spawnParticles(player.x, player.y + 0.9, 0xfdba74, 10);
        showBanner('Loose Band-Aid peeled off after 1 hit!');
        return;
      }

      if (player.powerUp === 'osteoblast_armor') {
        applyPowerUpState('none');
        player.invulnTimer = 1.6;
        soundEngine.powerDown();
        triggerCameraShake(0.28, 0.18);
        spawnParticles(player.x, player.y + 0.9, 0x818cf8, 12);
        showBanner('Calcium Armor shattered absorbing impact!');
        return;
      }

      triggerMarioDeath(false);
    };

    let debugVertIndex = 0;
    const pushDebugBox = (
      cx: number,
      cy: number,
      w: number,
      h: number,
      color: THREE.Color,
    ) => {
      if (debugVertIndex + 8 > maxDebugVerts) return;
      const hx = w / 2;
      const hy = h / 2;
      const z = 1.4;
      const segs: [number, number, number, number][] = [
        [cx - hx, cy - hy, cx + hx, cy - hy],
        [cx + hx, cy - hy, cx + hx, cy + hy],
        [cx + hx, cy + hy, cx - hx, cy + hy],
        [cx - hx, cy + hy, cx - hx, cy - hy],
      ];
      for (const [x1, y1, x2, y2] of segs) {
        const i3 = debugVertIndex * 3;
        debugPositions[i3] = x1;
        debugPositions[i3 + 1] = y1;
        debugPositions[i3 + 2] = z;
        debugPositions[i3 + 3] = x2;
        debugPositions[i3 + 4] = y2;
        debugPositions[i3 + 5] = z;
        debugColors[i3] = color.r;
        debugColors[i3 + 1] = color.g;
        debugColors[i3 + 2] = color.b;
        debugColors[i3 + 3] = color.r;
        debugColors[i3 + 4] = color.g;
        debugColors[i3 + 5] = color.b;
        debugVertIndex += 2;
      }
    };

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const asp = w / h;
      camera.left = (-VIEW_HEIGHT * asp) / 2;
      camera.right = (VIEW_HEIGHT * asp) / 2;
      camera.top = VIEW_HEIGHT / 2;
      camera.bottom = -VIEW_HEIGHT / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let lastTime = performance.now();
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function stepSimulation(dt: number) {
      const phys = physicsRef.current;
      elapsedTime += dt;

      if (activeEcgTexture) {
        activeEcgTexture.offset.x += dt * 0.28;
      }

      // Gentle ambient dust drift
      const dAttr = dustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        let dy = dAttr.getY(i) + Math.sin(elapsedTime + i) * dt * 0.22;
        if (dy > 11) dy = -3;
        dAttr.setY(i, dy);
      }
      dAttr.needsUpdate = true;

      if (hitStopTimer > 0) {
        hitStopTimer -= dt;
        return;
      }

      if (shakeTimer > 0) {
        shakeTimer = Math.max(0, shakeTimer - dt);
      }

      if (bannerTimer > 0) {
        bannerTimer -= dt;
        if (bannerTimer <= 0) {
          onHudUpdateRef.current({ bannerMessage: null });
        }
      }

      for (let i = popups.length - 1; i >= 0; i--) {
        const pop = popups[i];
        pop.sprite.position.y += pop.vy * dt;
        pop.life -= dt;
        (pop.sprite.material as THREE.SpriteMaterial).opacity = Math.max(
          0,
          pop.life / pop.maxLife,
        );
        if (pop.life <= 0) {
          worldGroup.remove(pop.sprite);
          popups.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.vy -= 18 * dt;
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.life -= dt;
        pt.mesh.scale.setScalar(Math.max(0.01, pt.life / pt.maxLife));
        if (pt.life <= 0) {
          worldGroup.remove(pt.mesh);
          particles.splice(i, 1);
        }
      }

      // MARIO-STYLE DEATH ANIMATION
      if (player.deathState) {
        const ds = player.deathState;
        ds.totalTimer -= dt;
        if (ds.freezeTimer > 0) {
          ds.freezeTimer -= dt;
          doctor.leftArm.rotation.z = 2.4;
          doctor.rightArm.rotation.z = -2.4;
        } else {
          ds.vy -= 32 * dt;
          player.y += ds.vy * dt;
          doctor.bodyPivot.rotation.z += dt * 7.5;
        }
        doctor.group.position.set(player.x, player.y, 0.8);

        if (ds.totalTimer <= 0) {
          player.deathState = null;
          doctor.bodyPivot.rotation.z = 0;
          localLives -= 1;
          if (localLives <= 0) {
            localLives = 0;
            onHudUpdateRef.current({ lives: 0, status: 'game_over' });
          } else {
            player.x = respawnPoint.x;
            player.y = respawnPoint.y + 0.8;
            player.vx = 0;
            player.vy = 0;
            player.crouching = false;
            player.crouchBlend = 0;
            player.inDetour = false;
            player.invulnTimer = 1.8;
            camX = player.x + 1.8;
            camY = Math.max(2.4, player.y + 1.2);
            onHudUpdateRef.current({ lives: localLives, inDetour: false });
            showBanner('Back at last Ward Checkpoint!', 2.2);
          }
        }
        return;
      }

      // 1. Update Synapse Switches & Moving / Contracting / Phantom / Synapse Platforms
      const activeSwitchIds = new Set<string>();
      for (const sw of synapseSwitches) {
        if (sw.timer > 0) {
          sw.timer = Math.max(0, sw.timer - dt);
          activeSwitchIds.add(sw.def.id);
          sw.cap.position.y = 0.16;
          (sw.cap.material as THREE.MeshStandardMaterial).emissive.setHex(0x10b981);
        } else {
          sw.cap.position.y = 0.26;
          (sw.cap.material as THREE.MeshStandardMaterial).emissive.setHex(0x06b6d4);
        }
      }

      for (const p of platforms) {
        if (p.broken) continue;
        const prevX = p.x;
        const prevY = p.y;

        if (p.def.moving) {
          const offset =
            Math.sin(elapsedTime * p.def.moving.speed + (p.def.moving.phaseOffset ?? 0)) *
            p.def.moving.range;
          if (p.def.moving.axis === 'x') p.x = p.def.x + offset;
          else p.y = p.def.y + offset;
          p.mesh.position.set(p.x, p.y, 0);
        } else if (p.def.contracting) {
          const pulse =
            Math.sin(elapsedTime * p.def.contracting.speed + (p.def.contracting.phaseOffset ?? 0)) *
            p.def.contracting.amplitude;
          if (p.def.contracting.axis === 'y') p.y = p.def.y + pulse;
          else p.x = p.def.x + pulse;
          p.mesh.position.set(p.x, p.y, 0);
        }

        if (p.def.kind === 'phantom_wall') {
          const dist = Math.hypot(player.x - p.x, player.y + 0.8 - p.y);
          const faded = dist < 3.4;
          p.solid = !faded;
          p.mesh.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mat = (c as THREE.Mesh).material as THREE.MeshStandardMaterial;
              mat.opacity = THREE.MathUtils.damp(mat.opacity, faded ? 0.14 : 0.92, 10, dt);
            }
          });
        } else if (p.def.kind === 'synapse_platform' && p.def.synapseSwitchId) {
          const isLit = activeSwitchIds.has(p.def.synapseSwitchId);
          p.solid = isLit;
          p.mesh.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mat = (c as THREE.Mesh).material as THREE.MeshStandardMaterial;
              mat.opacity = THREE.MathUtils.damp(mat.opacity, isLit ? 0.95 : 0.18, 12, dt);
              mat.emissiveIntensity = isLit ? 0.95 : 0.15;
            }
          });
        }

        p.dx = p.x - prevX;
        p.dy = p.y - prevY;
      }

      // 2. Bio-Block bounce animation
      for (const b of bioBlocks) {
        if (b.bumpAnim > 0) {
          b.bumpAnim = Math.max(0, b.bumpAnim - dt * 5);
          b.mesh.position.y = b.def.y + Math.sin(b.bumpAnim * Math.PI) * 0.35;
        }
      }

      // 3. Biopsy Nodes
      for (const node of biopsyNodes) {
        if (node.cooldown > 0) {
          node.cooldown -= dt;
          if (node.cooldown <= 0) {
            node.cooldown = 0;
            node.mesh.visible = true;
          }
        } else {
          node.mesh.rotation.y += dt * 1.8;
          node.mesh.position.y = node.y + Math.sin(elapsedTime * 3.0) * 0.16;
        }
      }

      // 4. Power-Up Timers
      if (player.powerUpTimer > 0) {
        player.powerUpTimer -= dt;
        if (player.powerUpTimer <= 0) {
          applyPowerUpState('none');
        } else if (Math.floor((player.powerUpTimer + dt) * 4) !== Math.floor(player.powerUpTimer * 4)) {
          onHudUpdateRef.current({ powerUpTimer: player.powerUpTimer });
        }
      }
      if (player.invulnTimer > 0) player.invulnTimer -= dt;
      if (player.shootCooldown > 0) player.shootCooldown -= dt;
      if (player.throwAnimTimer > 0) player.throwAnimTimer = Math.max(0, player.throwAnimTimer - dt);

      const canStandUpAt = (px: number, py: number): boolean => {
        const extraH = PLAYER_H - PLAYER_CROUCH_H;
        const headCenterY = py + PLAYER_CROUCH_H + extraH / 2;
        const checkW = PLAYER_W - 0.1;
        const checkH = extraH - 0.04;
        for (const plat of platforms) {
          if (plat.broken || !plat.solid) continue;
          if (overlaps(px, headCenterY, checkW, checkH, plat.x, plat.y, plat.def.w, plat.def.h)) {
            return false;
          }
        }
        for (const blk of bioBlocks) {
          if (overlaps(px, headCenterY, checkW, checkH, blk.def.x, blk.def.y, 1.0, 1.0)) {
            return false;
          }
        }
        return true;
      };

      const wantsCrouch = keys.down && !player.groundPounding;
      if (wantsCrouch) {
        player.crouching = true;
      } else if (player.crouching) {
        player.crouching = !canStandUpAt(player.x, player.y);
      }

      const effW = PLAYER_W;
      const effH = player.crouching ? PLAYER_CROUCH_H : PLAYER_H;

      // 5. Horizontal Movement + Crouch-Walk / Slide + Ice Low-Friction Modifier
      const speedMult =
        player.powerUp === 'epinephrine'
          ? 1.45
          : player.powerUp === 'decaf_drip'
            ? 1.1
            : 1.0;
      const crouchSpeedMult = player.crouching && player.grounded ? 0.42 : 1.0;
      const maxSpd = phys.moveSpeed * speedMult * crouchSpeedMult;
      const moveDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      const frictionMult = player.standingOnIce ? (currentLevel.floorFrictionMult ?? 0.2) : 1.0;

      if (moveDir !== 0) {
        player.facing = moveDir;
        if (Math.abs(player.vx) > maxSpd && Math.sign(player.vx) === moveDir) {
          // Smoothly decelerate into crouch-walk speed when ducking mid-sprint
          const drop = phys.friction * frictionMult * dt;
          player.vx = Math.sign(player.vx) * Math.max(maxSpd, Math.abs(player.vx) - drop);
        } else {
          player.vx += moveDir * phys.acceleration * (player.standingOnIce ? 0.55 : 1.0) * dt;
          if (Math.abs(player.vx) > maxSpd) {
            player.vx = Math.sign(player.vx) * maxSpd;
          }
        }
      } else {
        const drop = phys.friction * frictionMult * dt;
        if (Math.abs(player.vx) <= drop) player.vx = 0;
        else player.vx -= Math.sign(player.vx) * drop;
      }

      // 6. Magnetic Pulse Zones & Respiratory Updrafts
      for (const mz of magneticZones) {
        const cyclePos =
          ((elapsedTime + (mz.def.phaseOffset ?? 0)) % mz.def.period) / mz.def.period;
        mz.active = cyclePos < mz.def.activeRatio;
        mz.ring.scale.setScalar(mz.active ? 1.0 + Math.sin(elapsedTime * 16) * 0.14 : 0.72);
        (mz.ring.material as THREE.MeshBasicMaterial).opacity = mz.active ? 0.88 : 0.22;

        if (
          mz.active &&
          overlaps(player.x, player.y + effH / 2, effW, effH, mz.def.x, mz.def.y, mz.def.w, mz.def.h)
        ) {
          player.vx += mz.def.forceX * dt;
          player.vy += mz.def.forceY * dt;
        }
      }

      for (const up of updrafts) {
        for (let si = 0; si < up.streaks.length; si++) {
          const st = up.streaks[si];
          st.position.y += dt * 7.5;
          if (st.position.y > up.def.h / 2) st.position.y = -up.def.h / 2;
        }
        if (
          overlaps(
            player.x,
            player.y + effH / 2,
            effW,
            effH,
            up.def.x,
            up.def.y + up.def.h / 2 - 2,
            up.def.w,
            up.def.h,
          )
        ) {
          player.vy = Math.min(10.5, player.vy + up.def.liftForce * dt);
        }
      }

      // 7. Coyote Time, Jump Buffer, Double Jump, Glide & Osteoblast Ground-Pound
      if (player.grounded) {
        player.coyoteTimer = 0.11;
        player.airJumpsLeft =
          player.powerUp === 'hemoglobin_tank' || player.powerUp === 'paper_bag' ? 1 : 0;
      } else {
        player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
      }

      if (keys.jumpJustPressed) {
        player.jumpBufferTimer = 0.11;
        keys.jumpJustPressed = false;
      } else {
        player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
      }

      const jumpBoost = player.powerUp === 'epinephrine' ? 1.18 : 1.0;

      if (player.jumpBufferTimer > 0) {
        if (player.coyoteTimer > 0) {
          player.vy = phys.jumpForce * jumpBoost;
          player.grounded = false;
          player.coyoteTimer = 0;
          player.jumpBufferTimer = 0;
          player.squashX = 0.82;
          player.squashY = 1.22;
          soundEngine.jump();
        } else if (player.airJumpsLeft > 0) {
          if (player.powerUp === 'hemoglobin_tank') {
            player.vy = phys.jumpForce * 0.96;
            player.airJumpsLeft -= 1;
            player.jumpBufferTimer = 0;
            player.squashX = 0.84;
            player.squashY = 1.2;
            soundEngine.doubleJump();
            spawnParticles(player.x, player.y, 0x2dd4bf, 10);
          } else if (player.powerUp === 'paper_bag') {
            player.vy = 6.2; // Weak half-block puff
            player.airJumpsLeft = 0;
            player.jumpBufferTimer = 0;
            soundEngine.slap();
            spawnParticles(player.x, player.y, 0xd97706, 4);
            applyPowerUpState('none');
          }
        }
      }

      // Hemoglobin Oxygen Tank slow-fall glide (like Raccoon Leaf)
      if (
        !player.grounded &&
        keys.jump &&
        player.powerUp === 'hemoglobin_tank' &&
        player.vy < -2.4
      ) {
        player.vy = -2.4;
      } else if (!keys.jump && player.vy > 3.5 && !player.groundPounding) {
        player.vy *= Math.pow(0.06, dt * 10);
      }

      // Osteoblast Calcium Armor Ground-Pound (Down in mid-air)
      if (!player.grounded && keys.downJustPressed && player.powerUp === 'osteoblast_armor' && !player.groundPounding) {
        player.groundPounding = true;
        player.vy = -28;
        player.vx *= 0.2;
        soundEngine.blockBump();
      }

      const gravMult =
        player.powerUp === 'chalk_tablet'
          ? 1.18
          : player.groundPounding
            ? 1.6
            : 1.0;
      player.vy -= phys.gravity * gravMult * dt;
      if (player.vy < -32) player.vy = -32;

      // 8. Move X & Solid Collisions
      player.x += player.vx * dt;
      const pCenterY = player.y + effH / 2;

      for (const plat of platforms) {
        if (plat.broken || !plat.solid) continue;
        if (overlaps(player.x, pCenterY, effW, effH - 0.08, plat.x, plat.y, plat.def.w, plat.def.h)) {
          if (player.vx > 0) player.x = plat.x - plat.def.w / 2 - effW / 2 - 0.001;
          else if (player.vx < 0) player.x = plat.x + plat.def.w / 2 + effW / 2 + 0.001;
          player.vx = 0;
        }
      }

      for (const blk of bioBlocks) {
        if (overlaps(player.x, pCenterY, effW, effH - 0.08, blk.def.x, blk.def.y, 1.0, 1.0)) {
          if (player.vx > 0) player.x = blk.def.x - 0.5 - effW / 2 - 0.001;
          else if (player.vx < 0) player.x = blk.def.x + 0.5 + effW / 2 + 0.001;
          player.vx = 0;
        }
      }

      // 9. Move Y & Ground/Ceiling Collisions
      const prevY = player.y;
      const prevVy = player.vy;
      const wasGrounded = player.grounded;
      player.y += player.vy * dt;
      player.grounded = false;
      player.standingOnIce = false;

      for (const plat of platforms) {
        if (plat.broken || !plat.solid) continue;
        if (overlaps(player.x, player.y + effH / 2, effW - 0.06, effH, plat.x, plat.y, plat.def.w, plat.def.h)) {
          const platTop = plat.y + plat.def.h / 2;
          const platBot = plat.y - plat.def.h / 2;
          if (player.vy <= 0 && prevY >= platTop - 0.42) {
            player.y = platTop;
            player.vy = 0;
            player.grounded = true;
            player.x += plat.dx;
            if (plat.def.kind === 'ice_floor') player.standingOnIce = true;

            // Ground-Pound Shockwave Landing!
            if (player.groundPounding) {
              player.groundPounding = false;
              soundEngine.stomp();
              triggerCameraShake(0.38, 0.25);
              hitStopTimer = 0.045;
              spawnParticles(player.x, player.y, 0x818cf8, 16);
              if (plat.def.kind === 'plaque_block') {
                plat.broken = true;
                plat.mesh.visible = false;
                spawnPopup(plat.x, plat.y + 0.5, 'SMASH!', '#fde047');
              }
              // Stun all nearby grounded enemies!
              for (const e of enemies) {
                if (e.alive && e.kind !== 'spike_floater' && Math.abs(e.x - player.x) < 12) {
                  e.stunTimer = 4.5;
                  e.stunStar.visible = true;
                }
              }
              if (player.powerUp === 'osteoblast_armor') {
                player.powerUpDurability -= 1;
                if (player.powerUpDurability <= 0) applyPowerUpState('none');
                else syncPowerUpHud();
              }
              showBanner('Calcium Ground-Pound! Grounded pathogens stunned!');
            }
          } else if (player.vy > 0 && prevY + effH <= platBot + 0.42) {
            player.y = platBot - effH;
            player.vy = -1.5;
            if (plat.def.kind === 'plaque_block') {
              plat.broken = true;
              plat.mesh.visible = false;
              soundEngine.blockBump();
              spawnParticles(plat.x, plat.y, 0xfde047, 12);
              spawnPopup(plat.x, plat.y + 0.5, '+30', '#fde047');
              localAtp += 30;
              onHudUpdateRef.current({ atpScore: localAtp });
            }
          }
        }
      }

      if (!wasGrounded && player.grounded && prevVy < -4.5) {
        player.squashX = 1.26;
        player.squashY = 0.76;
      }

      for (const blk of bioBlocks) {
        if (overlaps(player.x, player.y + effH / 2, effW - 0.06, effH, blk.def.x, blk.def.y, 1.0, 1.0)) {
          const top = blk.def.y + 0.5;
          const bot = blk.def.y - 0.5;
          if (player.vy <= 0 && prevY >= top - 0.35) {
            player.y = top;
            player.vy = 0;
            player.grounded = true;
          } else if (player.vy > 0 && prevY + effH <= bot + 0.45) {
            player.y = bot - effH;
            player.vy = -2.0;
            blk.bumpAnim = 1.0;
            soundEngine.blockBump();
            if (!blk.used) {
              soundEngine.quizOpen();
              onTriggerQuizRef.current({
                type: 'bio_block',
                blockId: blk.def.id,
                stakes: blk.def.stakes,
              });
              return;
            }
          }
        }
      }

      // Synapse Switches
      for (const sw of synapseSwitches) {
        if (
          overlaps(player.x, player.y + effH / 2, effW, effH, sw.def.x, sw.def.y + 0.25, 0.9, 0.5)
        ) {
          if (sw.timer <= 0.1) {
            soundEngine.checkpoint();
            spawnPopup(sw.def.x, sw.def.y + 1.0, 'SYNAPSE LIT!', '#22d3ee');
            showBanner('Synapse Bridge energized! Cross quickly!', 2.6);
          }
          sw.timer = sw.def.duration;
        }
      }

      // Checkpoints
      for (const cp of checkpoints) {
        if (!cp.activated && Math.abs(player.x - cp.x) < 1.1 && Math.abs(player.y - cp.y) < 2.2) {
          cp.activated = true;
          respawnPoint = { x: cp.x, y: cp.y + 1.2 };
          cp.flag.position.y = 2.2;
          (cp.flag.material as THREE.MeshStandardMaterial).color.setHex(0x10b981);
          (cp.flag.material as THREE.MeshStandardMaterial).emissive.setHex(0x059669);
          soundEngine.checkpoint();
          spawnPopup(cp.x, cp.y + 2.4, 'CHECKPOINT!', '#34d399');
          showBanner('Ward Checkpoint Reached!', 2.5);
        }
      }

      // 10. Pneumatic Tubes
      let nearbyTube: LevelDef['tubes'][number] | null = null;
      for (const tube of currentLevel.tubes) {
        if (
          overlaps(
            player.x,
            player.y + effH / 2,
            effW,
            effH,
            tube.x,
            tube.y - tube.height / 2,
            1.35,
            tube.height,
          )
        ) {
          if (player.vy <= 0 && prevY >= tube.y - 0.4) {
            player.y = tube.y;
            player.vy = 0;
            player.grounded = true;
          }
        }
        if (Math.abs(player.x - tube.x) < 0.85 && Math.abs(player.y - tube.y) < 0.35) {
          nearbyTube = tube;
        }
      }

      onHudUpdateRef.current({
        nearbyTubeLabel: nearbyTube ? nearbyTube.label : null,
      });

      if (nearbyTube && keys.downJustPressed) {
        keys.downJustPressed = false;
        if (nearbyTube.isExitOnly && nearbyTube.exitTarget) {
          soundEngine.warp();
          player.x = nearbyTube.exitTarget.x;
          player.y = nearbyTube.exitTarget.y;
          player.vx = 0;
          player.vy = 4;
          player.inDetour = false;
          camY = Math.max(2.2, player.y + 1.2);
          onHudUpdateRef.current({ inDetour: false });
          showBanner('Returned to main wing!');
        } else {
          soundEngine.quizOpen();
          onTriggerQuizRef.current({
            type: 'pneumatic_tube',
            tubeId: nearbyTube.id,
            tubeLabel: nearbyTube.label,
            bonusAtp: nearbyTube.shortcutTarget.bonusAtp,
            unlocksBranchId: nearbyTube.unlocksOverworldBranch,
          });
          return;
        }
      }
      keys.downJustPressed = false;

      // 11. Biopsy Quiz Nodes (Level 6)
      for (const node of biopsyNodes) {
        if (
          node.cooldown <= 0 &&
          overlaps(player.x, player.y + effH / 2, effW, effH, node.x, node.y, 1.2, 1.2)
        ) {
          soundEngine.quizOpen();
          onTriggerQuizRef.current({ type: 'biopsy_node', nodeId: node.id });
          return;
        }
      }

      // 12. Springs (Hospital Mattresses)
      for (const sp of currentLevel.springs) {
        if (
          player.vy <= 0 &&
          overlaps(player.x, player.y + effH / 2, effW, effH, sp.x, sp.y + 0.15, 1.1, 0.5)
        ) {
          player.vy = sp.boost;
          player.grounded = false;
          player.squashX = 0.78;
          player.squashY = 1.28;
          soundEngine.spring();
          spawnParticles(sp.x, sp.y + 0.3, 0xf97316, 8);
        }
      }

      // 13. Power-up Projectiles [F]
      if (keys.actionJustPressed) {
        keys.actionJustPressed = false;
        if (player.shootCooldown <= 0) {
          const fireY = player.y + effH * 0.56;
          const consumeCharge = () => {
            if (player.powerUpDurability > 0) {
              player.powerUpDurability -= 1;
              if (player.powerUpDurability <= 0) applyPowerUpState('none');
              else syncPowerUpHud();
            }
          };

          if (player.powerUp === 'defibrillator') {
            player.shootCooldown = 0.3;
            player.throwAnimTimer = 0.18;
            soundEngine.zap();
            const bolt = new THREE.Mesh(
              new THREE.SphereGeometry(0.22, 8, 8),
              new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
            );
            bolt.scale.set(2.0, 0.75, 0.75);
            bolt.position.set(player.x + player.facing * 0.65, fireY, 0);
            worldGroup.add(bolt);
            projectiles.push({
              mesh: bolt,
              x: bolt.position.x,
              y: bolt.position.y,
              vx: player.facing * 19,
              vy: 0,
              life: 1.2,
              chainLeft: 2,
              kind: 'defib',
            });
            consumeCharge();
          } else if (player.powerUp === 'static_socks') {
            player.shootCooldown = 0.32;
            player.throwAnimTimer = 0.15;
            soundEngine.slap();
            const spark = new THREE.Mesh(
              new THREE.OctahedronGeometry(0.16, 0),
              new THREE.MeshBasicMaterial({ color: 0x7dd3fc }),
            );
            spark.position.set(player.x + player.facing * 0.55, fireY, 0);
            worldGroup.add(spark);
            projectiles.push({
              mesh: spark,
              x: spark.position.x,
              y: spark.position.y,
              vx: player.facing * 6,
              vy: 0,
              life: 0.17, // Fizzles ~1 tile ahead!
              kind: 'static_spark',
            });
            consumeCharge();
          } else if (player.powerUp === 'antibiotic_cannon') {
            player.shootCooldown = 0.2;
            player.throwAnimTimer = 0.16;
            soundEngine.laser();
            const cap = new THREE.Mesh(
              new THREE.CapsuleGeometry(0.14, 0.22, 4, 8),
              new THREE.MeshBasicMaterial({ color: 0x10b981 }),
            );
            cap.rotation.z = Math.PI / 2;
            cap.position.set(player.x + player.facing * 0.65, fireY, 0);
            worldGroup.add(cap);
            projectiles.push({
              mesh: cap,
              x: cap.position.x,
              y: cap.position.y,
              vx: player.facing * 14,
              vy: 2.5,
              life: 2.0,
              bouncesLeft: 4,
              kind: 'antibiotic',
            });
            consumeCharge();
          } else if (player.powerUp === 'saline_spray') {
            player.shootCooldown = 0.36;
            player.throwAnimTimer = 0.16;
            soundEngine.slap();
            const drop = new THREE.Mesh(
              new THREE.SphereGeometry(0.18, 8, 8),
              new THREE.MeshBasicMaterial({ color: 0x60a5fa }),
            );
            drop.position.set(player.x + player.facing * 0.6, fireY, 0);
            worldGroup.add(drop);
            projectiles.push({
              mesh: drop,
              x: drop.position.x,
              y: drop.position.y,
              vx: player.facing * 7.5,
              vy: 3.5,
              life: 0.65,
              kind: 'saline',
            });
            consumeCharge();
          } else if (player.powerUp === 'immunotherapy_beam' && player.beamAmmo > 0) {
            player.shootCooldown = 0.4;
            player.throwAnimTimer = 0.22;
            player.beamAmmo -= 1;
            player.powerUpDurability = player.beamAmmo;
            soundEngine.zap();
            const beam = new THREE.Mesh(
              new THREE.CylinderGeometry(0.22, 0.22, 1.3, 10),
              new THREE.MeshBasicMaterial({ color: 0xe879f9 }),
            );
            beam.rotation.z = Math.PI / 2;
            beam.position.set(player.x + player.facing * 0.7, fireY, 0);
            worldGroup.add(beam);
            projectiles.push({
              mesh: beam,
              x: beam.position.x,
              y: beam.position.y,
              vx: player.facing * 24,
              vy: 0,
              life: 1.4,
              kind: 'beam',
            });
            if (player.beamAmmo <= 0) {
              applyPowerUpState('none');
            } else {
              syncPowerUpHud();
            }
          }
        }
      }
      keys.actionJustPressed = false;

      // Update Projectiles
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const proj = projectiles[i];
        proj.x += proj.vx * dt;
        if (proj.kind === 'antibiotic' || proj.kind === 'saline') {
          proj.vy -= 26 * dt;
        }
        proj.y += proj.vy * dt;
        proj.life -= dt;
        proj.mesh.position.set(proj.x, proj.y, 0);

        let consumed = proj.life <= 0;

        // Antibiotic bouncing off floors + breaking plaque blocks
        if (proj.kind === 'antibiotic') {
          for (const plat of platforms) {
            if (plat.broken || !plat.solid) continue;
            if (overlaps(proj.x, proj.y, 0.35, 0.35, plat.x, plat.y, plat.def.w, plat.def.h)) {
              if (plat.def.kind === 'plaque_block') {
                plat.broken = true;
                plat.mesh.visible = false;
                spawnParticles(plat.x, plat.y, 0xfde047, 10);
                consumed = true;
                break;
              } else if (proj.vy < 0 && (proj.bouncesLeft ?? 0) > 0) {
                proj.y = plat.y + plat.def.h / 2 + 0.2;
                proj.vy = 7.8;
                proj.bouncesLeft = (proj.bouncesLeft ?? 1) - 1;
              } else {
                consumed = true;
              }
            }
          }
        }

        for (const e of enemies) {
          if (!e.alive) continue;
          if (overlaps(proj.x, proj.y, 0.75, 0.55, e.x, e.y + e.h / 2, e.w, e.h)) {
            if (proj.kind === 'saline') {
              // Slow arcing water droplet only nudges enemy back slightly without damaging
              e.x += Math.sign(proj.vx) * 0.9;
              spawnParticles(e.x, e.y + 0.5, 0x60a5fa, 5);
              consumed = true;
            } else if (proj.kind === 'static_spark') {
              // Tiny spark barely stuns for 0.8s
              e.stunTimer = 0.8;
              e.stunStar.visible = true;
              consumed = true;
            } else if (proj.kind === 'defib') {
              killEnemyMarioStyle(e, 'flip', 35, Math.sign(proj.vx));
              spawnParticles(e.x, e.y + 0.5, 0x22d3ee, 10);
              hitStopTimer = 0.03;
              // Chain electric arc to nearby pathogen!
              if ((proj.chainLeft ?? 0) > 0) {
                const nextTarget = enemies.find(
                  (other) => other.alive && other !== e && Math.hypot(other.x - e.x, other.y - e.y) < 5.5,
                );
                if (nextTarget) {
                  proj.chainLeft = (proj.chainLeft ?? 1) - 1;
                  proj.x = e.x;
                  proj.y = e.y + 0.5;
                  proj.vx = Math.sign(nextTarget.x - e.x || 1) * 19;
                  proj.vy = ((nextTarget.y - e.y) / 0.3);
                } else {
                  consumed = true;
                }
              } else {
                consumed = true;
              }
            } else {
              killEnemyMarioStyle(e, 'flip', 35, Math.sign(proj.vx));
              spawnParticles(e.x, e.y + 0.4, 0x10b981, 10);
              hitStopTimer = 0.03;
              if (proj.kind !== 'beam') consumed = true;
            }
            break;
          }
        }

        if (
          bossObj &&
          bossObj.alive &&
          overlaps(proj.x, proj.y, 0.9, 0.6, bossObj.x, bossObj.y + 1.8, 3.2, 3.2)
        ) {
          if (proj.kind === 'beam') {
            bossObj.hp = Math.max(0, bossObj.hp - 34);
            soundEngine.stomp();
            hitStopTimer = 0.05;
            triggerCameraShake(0.32, 0.22);
            spawnParticles(bossObj.x, bossObj.y + 1.8, 0xe879f9, 20);
            spawnPopup(bossObj.x, bossObj.y + 3.2, '-34 HP!', '#e879f9');
            onHudUpdateRef.current({ bossHp: bossObj.hp });
            consumed = true;

            if (bossObj.hp <= 66 && bossObj.phaseSplitsTriggered < 1) {
              bossObj.phaseSplitsTriggered = 1;
              spawnEnemyRuntime(`m1a-${Date.now()}`, 'metastasis_minion', bossObj.x - 2.2, 1, 60, 93, 4.4);
              spawnEnemyRuntime(`m1b-${Date.now()}`, 'metastasis_minion', bossObj.x + 2.2, 1, 60, 93, 4.4);
              showBanner('Mitosis Split! Carcinoma Prime divided!', 3.2);
            } else if (bossObj.hp <= 33 && bossObj.phaseSplitsTriggered < 2) {
              bossObj.phaseSplitsTriggered = 2;
              spawnEnemyRuntime(`m2a-${Date.now()}`, 'metastasis_minion', bossObj.x - 2.5, 1, 60, 93, 5.0);
              spawnEnemyRuntime(`m2b-${Date.now()}`, 'metastasis_minion', bossObj.x + 2.5, 1, 60, 93, 5.0);
              showBanner('Critical Mitosis Split! Finish Carcinoma Prime!', 3.2);
            }

            if (bossObj.hp <= 0) {
              bossObj.alive = false;
              bossObj.rig.group.visible = false;
              bossObj.tendrilFloorMesh.visible = false;
              bossObj.tendrilSpikesGroup.visible = false;
              localAtp += 500;
              soundEngine.levelClear();
              spawnParticles(bossObj.x, bossObj.y + 2, 0xfbbf24, 30);
              onHudUpdateRef.current({
                atpScore: localAtp,
                bossHp: 0,
                status: 'victory',
              });
            }
          } else {
            consumed = true;
            spawnParticles(proj.x, proj.y, 0xf472b6, 6);
            showBanner('Shield Deflected! Hit a Biopsy Quiz Node for Immunotherapy Beam!', 2.5);
          }
        }

        if (consumed) {
          worldGroup.remove(proj.mesh);
          projectiles.splice(i, 1);
        }
      }

      // 14. Collectibles
      for (const c of collectibles) {
        if (c.collected) continue;
        c.mesh.rotation.y += dt * 2.4;
        c.mesh.position.y = c.y + Math.sin(elapsedTime * 3.2 + c.phase) * 0.14;
        if (overlaps(player.x, player.y + effH / 2, effW, effH, c.x, c.y, 0.8, 0.8)) {
          c.collected = true;
          c.mesh.visible = false;
          if (c.kind === 'atp') {
            localAtp += 25;
            soundEngine.atp();
            spawnParticles(c.x, c.y, 0xfbbf24, 6);
            spawnPopup(c.x, c.y + 0.3, '+25', '#fde047');
            onHudUpdateRef.current({ atpScore: localAtp });
          } else {
            localLives += 1;
            localAtp += 50;
            soundEngine.medkit();
            spawnParticles(c.x, c.y, 0x10b981, 10);
            spawnPopup(c.x, c.y + 0.4, '1-UP!', '#34d399');
            onHudUpdateRef.current({ lives: localLives, atpScore: localAtp });
            showBanner('+1 Life Medkit!');
          }
        }
      }

      // 15. Hazards + Swinging Plasma Bags + Icicles + Fire Bars + Laser Beams
      for (const h of hazards) {
        if (h.kind === 'iv_stand') {
          h.x += h.vx * dt;
          if (h.x < h.patrolMinX) {
            h.x = h.patrolMinX;
            h.vx = Math.abs(h.vx);
          } else if (h.x > h.patrolMaxX) {
            h.x = h.patrolMaxX;
            h.vx = -Math.abs(h.vx);
          }
          h.mesh.position.x = h.x;
        } else if (h.kind === 'acid_agar' || h.kind === 'bio_sludge') {
          if (h.surgeRange > 0) {
            h.y = h.baseY + Math.sin(elapsedTime * h.surgeSpeed) * h.surgeRange;
            h.mesh.position.y = h.y;
          }
          for (let bi = 0; bi < h.bubbles.length; bi++) {
            const bub = h.bubbles[bi];
            bub.position.y = 0.25 + ((elapsedTime * 0.9 + bi * 0.37) % 0.65);
          }
        }

        if (
          overlaps(
            player.x,
            player.y + effH / 2,
            effW * 0.8,
            effH * 0.85,
            h.x,
            h.y,
            h.w * 0.85,
            h.h * 0.85,
          )
        ) {
          if ((h.kind === 'acid_agar' || h.kind === 'bio_sludge') && !physicsRef.current.godMode) {
            triggerMarioDeath(true);
            return;
          } else {
            damagePlayer();
          }
        }
      }

      for (const sw of swingingHazards) {
        const ang =
          Math.sin(elapsedTime * sw.def.speed + (sw.def.phaseOffset ?? 0)) * sw.def.maxAngle;
        sw.pivot.rotation.z = ang;
        sw.bagX = sw.def.pivotX + Math.sin(ang) * sw.def.length;
        sw.bagY = sw.def.pivotY - Math.cos(ang) * sw.def.length;
        if (overlaps(player.x, player.y + effH / 2, effW * 0.8, effH * 0.85, sw.bagX, sw.bagY, 0.85, 1.1)) {
          damagePlayer();
        }
      }

      for (const ic of icicles) {
        if (ic.state === 'hanging') {
          if (Math.abs(player.x - ic.x) < ic.def.triggerRadius && player.y < ic.y) {
            ic.state = 'falling';
            ic.vy = -2.0;
          }
        } else if (ic.state === 'falling') {
          ic.vy -= 28 * dt;
          ic.y += ic.vy * dt;
          ic.mesh.position.y = ic.y;
          if (overlaps(player.x, player.y + effH / 2, effW * 0.8, effH * 0.85, ic.x, ic.y, 0.7, 1.3)) {
            damagePlayer();
            ic.state = 'broken';
            ic.mesh.visible = false;
            spawnParticles(ic.x, ic.y, 0xbae6fd, 8);
          } else if (ic.y < -1) {
            ic.state = 'broken';
            ic.mesh.visible = false;
            spawnParticles(ic.x, 0, 0xbae6fd, 8);
          }
        }
      }

      for (const fb of fireBars) {
        fb.angle += fb.def.angularSpeed * dt;
        fb.group.rotation.z = fb.angle;
        for (let oi = 0; oi < fb.orbs.length; oi++) {
          const r = ((oi + 1) / fb.def.orbCount) * fb.def.radius;
          const ox = fb.def.x + Math.cos(fb.angle) * r;
          const oy = fb.def.y + Math.sin(fb.angle) * r;
          if (overlaps(player.x, player.y + effH / 2, effW * 0.75, effH * 0.8, ox, oy, 0.42, 0.42)) {
            damagePlayer();
          }
        }
      }

      for (const lb of laserBeams) {
        const t = (Math.sin(elapsedTime * lb.def.sweepSpeed) + 1) * 0.5;
        lb.angle = THREE.MathUtils.lerp(lb.def.angleMin, lb.def.angleMax, t);
        lb.pivot.rotation.z = lb.angle;
        // Sample 5 points along laser beam for crisp collision
        const sinA = Math.sin(lb.angle);
        const cosA = Math.cos(lb.angle);
        for (let s = 0.2; s <= 1.0; s += 0.2) {
          const lx = lb.def.x + sinA * lb.def.length * s;
          const ly = lb.def.y - cosA * lb.def.length * s;
          if (overlaps(player.x, player.y + effH / 2, effW * 0.75, effH * 0.8, lx, ly, 0.28, 0.28)) {
            damagePlayer();
            break;
          }
        }
      }

      // 16. Pathogen Mobs AI & Mario Enemy Deaths
      for (const e of enemies) {
        if (e.deathAnim) {
          e.deathAnim.timer -= dt;
          if (e.deathAnim.mode === 'flip') {
            e.deathAnim.vy -= 28 * dt;
            e.x += e.deathAnim.vx * dt;
            e.y += e.deathAnim.vy * dt;
            e.mesh.position.set(e.x, e.y, 0);
          }
          if (e.deathAnim.timer <= 0) {
            e.mesh.visible = false;
            e.deathAnim = null;
          }
          continue;
        }

        if (!e.alive) continue;

        if (e.stunTimer > 0) {
          e.stunTimer -= dt;
          e.stunStar.rotation.z += dt * 6;
          if (e.stunTimer <= 0) {
            e.stunStar.visible = false;
          }
          // Player can stomp stunned enemy freely
          if (overlaps(player.x, player.y + effH / 2, effW, effH, e.x, e.y + e.h / 2, e.w, e.h)) {
            soundEngine.stomp();
            killEnemyMarioStyle(e, 'flip', 35, player.facing);
          }
          continue;
        }

        if (e.kind === 'prion_boo') {
          // Prion Boo pauses when Doctor faces toward it, creeps when Doctor looks away!
          const dirToEnemy = Math.sign(e.x - player.x) || 1;
          const doctorLookingAtBoo = dirToEnemy === player.facing;
          if (doctorLookingAtBoo) {
            e.mesh.scale.setScalar(0.92);
          } else {
            e.mesh.scale.setScalar(1.04);
            const dx = player.x - e.x;
            const dy = player.y + 0.7 - e.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d < 18) {
              e.x = THREE.MathUtils.clamp(
                e.x + (dx / d) * e.speed * dt,
                e.patrolMinX,
                e.patrolMaxX,
              );
              e.y += (dy / d) * e.speed * 0.65 * dt;
            }
          }
          e.mesh.position.set(e.x, e.y + Math.sin(elapsedTime * 3.5 + e.phase) * 0.16, 0);
          e.mesh.rotation.y = player.x > e.x ? 0 : Math.PI;
        } else if (e.kind === 'spike_floater') {
          e.x += e.vx * dt;
          if (e.x < e.patrolMinX) {
            e.x = e.patrolMinX;
            e.vx = Math.abs(e.speed);
          } else if (e.x > e.patrolMaxX) {
            e.x = e.patrolMaxX;
            e.vx = -Math.abs(e.speed);
          }
          e.y = e.baseY + Math.sin(elapsedTime * 2.8 + e.phase) * 0.85;
          e.mesh.position.set(e.x, e.y, 0);
          e.mesh.rotation.y += dt * 1.4;
        } else if (e.kind === 'phage_hopper') {
          e.x += e.vx * dt;
          if (e.x < e.patrolMinX) {
            e.x = e.patrolMinX;
            e.vx = Math.abs(e.speed);
          } else if (e.x > e.patrolMaxX) {
            e.x = e.patrolMaxX;
            e.vx = -Math.abs(e.speed);
          }
          e.vy -= phys.gravity * 0.75 * dt;
          e.y += e.vy * dt;
          if (e.y <= e.baseY) {
            e.y = e.baseY;
            e.vy = 0;
            e.hopTimer = (e.hopTimer ?? 0.8) - dt;
            if (e.hopTimer <= 0) {
              e.vy = 11.5;
              e.hopTimer = 1.1;
            }
          }
          e.mesh.position.set(e.x, e.y, 0);
        } else if (e.kind === 'spore_shell') {
          if (e.shellState === 'shell_idle') {
            e.vx = 0;
          } else if (e.shellState === 'shell_sliding') {
            e.x += e.vx * dt;
            if (e.x < e.patrolMinX) {
              e.x = e.patrolMinX;
              e.vx = Math.abs(e.vx);
            } else if (e.x > e.patrolMaxX) {
              e.x = e.patrolMaxX;
              e.vx = -Math.abs(e.vx);
            }
            e.mesh.rotation.y += dt * 14;
            for (const other of enemies) {
              if (!other.alive || other === e) continue;
              if (overlaps(e.x, e.y + e.h / 2, e.w, e.h, other.x, other.y + other.h / 2, other.w, other.h)) {
                soundEngine.stomp();
                killEnemyMarioStyle(other, 'flip', 40, Math.sign(e.vx));
              }
            }
          } else {
            e.x += e.vx * dt;
            if (e.x < e.patrolMinX) {
              e.x = e.patrolMinX;
              e.vx = Math.abs(e.speed);
            } else if (e.x > e.patrolMaxX) {
              e.x = e.patrolMaxX;
              e.vx = -Math.abs(e.speed);
            }
            e.mesh.rotation.y = e.vx > 0 ? 0 : Math.PI;
          }
          e.mesh.position.set(e.x, e.y, 0);
        } else if (e.kind === 'aero_dart') {
          e.x += e.vx * dt;
          if (e.x < e.patrolMinX) {
            e.x = e.patrolMinX;
            e.vx = Math.abs(e.speed);
          } else if (e.x > e.patrolMaxX) {
            e.x = e.patrolMaxX;
            e.vx = -Math.abs(e.speed);
          }
          e.y = e.baseY + Math.sin(elapsedTime * 5.2 + e.phase) * 0.055;
          e.mesh.position.set(e.x, e.y, 0);
          e.mesh.rotation.y = e.vx > 0 ? 0 : Math.PI;
          const flap = Math.sin(elapsedTime * 22 + e.phase) * 0.55;
          if (e.wingL) e.wingL.rotation.x = 0.25 + flap;
          if (e.wingR) e.wingR.rotation.x = -0.25 - flap;
        } else if (e.kind === 'metastasis_minion') {
          const dir = player.x > e.x ? 1 : -1;
          e.vx = dir * e.speed;
          e.x = THREE.MathUtils.clamp(e.x + e.vx * dt, e.patrolMinX, e.patrolMaxX);
          e.mesh.position.set(e.x, e.y + Math.abs(Math.sin(elapsedTime * 8)) * 0.25, 0);
        } else {
          e.x += e.vx * dt;
          if (e.x < e.patrolMinX) {
            e.x = e.patrolMinX;
            e.vx = Math.abs(e.speed);
          } else if (e.x > e.patrolMaxX) {
            e.x = e.patrolMaxX;
            e.vx = -Math.abs(e.speed);
          }
          e.mesh.position.set(e.x, e.y, 0);
          e.mesh.rotation.y = e.vx > 0 ? Math.PI / 2 : -Math.PI / 2;
        }

        // Player vs Pathogen
        if (
          overlaps(
            player.x,
            player.y + effH / 2,
            effW * 0.85,
            effH * 0.9,
            e.x,
            e.y + e.h / 2,
            e.w,
            e.h,
          )
        ) {
          const isStomp = player.vy < -1.0 && prevY >= e.y + e.h * 0.45;

          if (player.powerUp === 'epinephrine' && e.kind !== 'spike_floater') {
            soundEngine.stomp();
            hitStopTimer = 0.035;
            killEnemyMarioStyle(e, 'flip', 35, player.facing);
          } else if (e.kind === 'spike_floater' || e.kind === 'prion_boo') {
            damagePlayer();
          } else if (e.kind === 'spore_shell') {
            if (e.shellState === 'shell_idle') {
              e.shellState = 'shell_sliding';
              e.vx = (player.x <= e.x ? 1 : -1) * 13.5;
              player.vy = 7.5;
              soundEngine.stomp();
              showBanner('Spore Shell kicked!');
            } else if (isStomp) {
              soundEngine.stomp();
              hitStopTimer = 0.03;
              player.vy = 11.5;
              if (e.shellState === 'walk') {
                e.shellState = 'shell_idle';
                e.mesh.scale.set(1.0, 0.72, 1.0);
                localAtp += 20;
                spawnPopup(e.x, e.y + 0.8, '+20', '#fde047');
                onHudUpdateRef.current({ atpScore: localAtp });
              } else {
                e.shellState = 'shell_idle';
              }
            } else {
              damagePlayer();
            }
          } else if (isStomp) {
            soundEngine.stomp();
            hitStopTimer = 0.04;
            if (e.kind === 'phage_hopper') {
              player.vy = phys.jumpForce * 1.35;
              showBanner('Bacteriophage Rebound Boost!');
              killEnemyMarioStyle(e, 'flip', 30, player.facing);
            } else {
              player.vy = 11.0;
              killEnemyMarioStyle(e, 'squish', 25, player.facing);
            }
          } else {
            damagePlayer();
          }
        }
      }

      // 17. Carcinoma Prime Boss AI (Level 6 Finale)
      if (bossObj && bossObj.alive && currentLevel.boss) {
        const bDef = currentLevel.boss;
        bossObj.x += bossObj.vx * dt;
        if (bossObj.x < bDef.arenaMinX + 2.5) {
          bossObj.x = bDef.arenaMinX + 2.5;
          bossObj.vx = Math.abs(bossObj.vx);
        } else if (bossObj.x > bDef.arenaMaxX - 2.5) {
          bossObj.x = bDef.arenaMaxX - 2.5;
          bossObj.vx = -Math.abs(bossObj.vx);
        }
        const bobY = bDef.y + Math.sin(elapsedTime * 2.1) * 0.45;
        bossObj.y = bobY;
        bossObj.rig.group.position.set(bossObj.x, bossObj.y, 0);
        bossObj.rig.spindle1.rotation.z += dt * 1.8;
        bossObj.rig.spindle2.rotation.y += dt * 2.2;
        bossObj.rig.core.rotation.x += dt * 1.1;

        if (player.x > bDef.arenaMinX - 2) {
          bossObj.tendrilCycleTimer -= dt;
          if (bossObj.tendrilState === 'idle' && bossObj.tendrilCycleTimer <= 0) {
            bossObj.tendrilState = 'telegraph';
            bossObj.tendrilCycleTimer = 1.25;
            bossObj.tendrilSide = player.x < 76.5 ? 'left' : 'right';
            const centerX = bossObj.tendrilSide === 'left' ? 68 : 85;
            bossObj.tendrilFloorMesh.position.x = centerX;
            bossObj.tendrilSpikesGroup.position.x = centerX;
            showBanner('Warning: Angiogenesis Tendrils erupting!', 1.5);
          } else if (bossObj.tendrilState === 'telegraph') {
            (bossObj.tendrilFloorMesh.material as THREE.MeshBasicMaterial).opacity =
              0.35 + Math.abs(Math.sin(elapsedTime * 14)) * 0.45;
            if (bossObj.tendrilCycleTimer <= 0) {
              bossObj.tendrilState = 'active';
              bossObj.tendrilCycleTimer = 2.2;
              bossObj.tendrilSpikesGroup.visible = true;
            }
          } else if (bossObj.tendrilState === 'active') {
            const centerX = bossObj.tendrilSide === 'left' ? 68 : 85;
            if (overlaps(player.x, player.y + effH / 2, effW * 0.8, effH * 0.85, centerX, 0.7, 16.5, 1.4)) {
              damagePlayer();
            }
            if (bossObj.tendrilCycleTimer <= 0) {
              bossObj.tendrilState = 'idle';
              bossObj.tendrilCycleTimer = 4.2;
              bossObj.tendrilSpikesGroup.visible = false;
              (bossObj.tendrilFloorMesh.material as THREE.MeshBasicMaterial).opacity = 0;
            }
          }
        }

        if (overlaps(player.x, player.y + effH / 2, effW, effH, bossObj.x, bossObj.y + 1.85, 3.3, 3.3)) {
          if (player.vy < -1.0 && prevY >= bossObj.y + 2.3) {
            player.vy = 13;
            player.vx = player.x < bossObj.x ? -9 : 9;
            soundEngine.blockBump();
            showBanner('Outer Membrane Deflected! Hit a Biopsy Quiz Node!', 2.6);
          } else {
            damagePlayer();
          }
        }
      }

      // 18. Pit Fall Check
      const pitFloor = player.inDetour ? currentLevel.giPitY : currentLevel.pitY;
      if (player.y < pitFloor) {
        if (physicsRef.current.godMode) {
          player.y = currentLevel.spawn.y + 4;
          player.vy = 0;
        } else {
          triggerMarioDeath(true);
          return;
        }
      }

      // 19. Goal Flagpole Check
      if (currentLevel.goal) {
        const g = currentLevel.goal;
        if (overlaps(player.x, player.y + effH / 2, effW, effH, g.x, g.y + 2.0, 1.4, 5.5)) {
          soundEngine.levelClear();
          localAtp += 150;
          spawnPopup(g.x, g.y + 3.5, '+150 CLEAR!', '#34d399');
          onLevelClearedRef.current({
            levelIndex: levelIndexRef.current,
            usedSecretShortcut: player.usedSecretShortcut,
            activePowerUp: player.powerUp,
            lives: localLives,
            atpScore: localAtp,
          });
          return;
        }
      }

      // 20. Doctor Animation Rig & Squash-and-Stretch + Crouch + Coat Tail + Power-Up Visuals
      doctor.group.position.set(player.x, player.y, 0);
      doctor.group.visible =
        player.invulnTimer <= 0 || Math.floor(player.invulnTimer * 14) % 2 === 0;

      player.squashX = THREE.MathUtils.damp(player.squashX, 1.0, 14, dt);
      player.squashY = THREE.MathUtils.damp(player.squashY, 1.0, 14, dt);
      player.crouchBlend = THREE.MathUtils.damp(
        player.crouchBlend,
        player.crouching ? 1.0 : 0.0,
        18,
        dt,
      );
      const cb = player.crouchBlend;

      doctor.bodyPivot.scale.set(
        player.squashX * (1 + cb * 0.14),
        player.squashY * (1 - cb * 0.14),
        player.squashX * (1 + cb * 0.1),
      );
      doctor.torsoGroup.position.y =
        Math.sin(elapsedTime * 3.2) * 0.025 * (1 - cb) - cb * 0.42;
      doctor.torsoGroup.rotation.z = -cb * 0.24;
      doctor.leftLeg.position.y = 0.56 - cb * 0.22;
      doctor.rightLeg.position.y = 0.56 - cb * 0.22;
      doctor.coatTail.rotation.z = THREE.MathUtils.damp(
        doctor.coatTail.rotation.z,
        Math.min(0.6, Math.abs(player.vx) * 0.045 + Math.max(0, -player.vy) * 0.025) + cb * 0.26,
        12,
        dt,
      );

      const targetYaw = player.facing > 0 ? 0 : Math.PI;
      doctor.bodyPivot.rotation.y = THREE.MathUtils.damp(
        doctor.bodyPivot.rotation.y,
        targetYaw,
        16,
        dt,
      );

      if (!player.grounded) {
        doctor.leftLeg.rotation.z = 0.45 + cb * 0.35;
        doctor.rightLeg.rotation.z = -0.35 - cb * 0.35;
        doctor.leftArm.rotation.z = 0.9 * (1 - cb) - 0.35 * cb;
        doctor.rightArm.rotation.z =
          player.throwAnimTimer > 0 ? 1.25 : -0.7 * (1 - cb) - 0.35 * cb;
      } else if (Math.abs(player.vx) > 0.4) {
        player.walkCycle += dt * Math.abs(player.vx) * 2.1;
        const swing = Math.sin(player.walkCycle) * (0.65 - cb * 0.25);
        doctor.leftLeg.rotation.z = swing + cb * 0.45;
        doctor.rightLeg.rotation.z = -swing - cb * 0.45;
        doctor.leftArm.rotation.z = -swing * 0.7 - cb * 0.3;
        doctor.rightArm.rotation.z =
          player.throwAnimTimer > 0 ? 1.25 : swing * 0.7 - cb * 0.3;
      } else {
        doctor.leftLeg.rotation.z = THREE.MathUtils.damp(doctor.leftLeg.rotation.z, cb * 0.52, 12, dt);
        doctor.rightLeg.rotation.z = THREE.MathUtils.damp(doctor.rightLeg.rotation.z, -cb * 0.52, 12, dt);
        doctor.leftArm.rotation.z = THREE.MathUtils.damp(doctor.leftArm.rotation.z, -cb * 0.35, 12, dt);
        doctor.rightArm.rotation.z =
          player.throwAnimTimer > 0
            ? 1.25
            : THREE.MathUtils.damp(doctor.rightArm.rotation.z, -cb * 0.35, 12, dt);
      }

      doctor.plateletGroup.visible =
        player.powerUp === 'platelet_shield' || physicsRef.current.godMode;
      doctor.plateletGroup.rotation.y += dt * 3.8;
      doctor.bandaidMesh.visible = player.powerUp === 'loose_bandaid';
      doctor.epinephrineAura.visible = player.powerUp === 'epinephrine';
      doctor.epinephrineAura.rotation.y += dt * 4.0;
      doctor.beamAura.visible = player.powerUp === 'immunotherapy_beam';
      doctor.beamAura.rotation.y += dt * 3.0;
      doctor.osteoblastArmor.visible = player.powerUp === 'osteoblast_armor';
      doctor.weaponDefib.visible = player.powerUp === 'defibrillator';
      doctor.weaponStatic.visible = player.powerUp === 'static_socks';
      doctor.weaponAntibiotic.visible = player.powerUp === 'antibiotic_cannon';
      doctor.weaponSaline.visible = player.powerUp === 'saline_spray';
      doctor.oxygenPack.visible = player.powerUp === 'hemoglobin_tank';
      doctor.paperBagMesh.visible = player.powerUp === 'paper_bag';

      // 21. Smooth Horizontal Camera Follow + Shake + Sky tracking
      const desiredLookAhead = player.facing * 2.4 + player.vx * 0.14;
      lookAhead = THREE.MathUtils.damp(lookAhead, desiredLookAhead, 4.2, dt);
      const targetCamX = player.x + lookAhead;
      camX = THREE.MathUtils.damp(camX, targetCamX, 6.0, dt);

      const targetCamY = player.inDetour ? -18.2 : Math.max(2.4, player.y + 1.4);
      camY = THREE.MathUtils.damp(camY, targetCamY, 5.5, dt);

      const shakeX =
        shakeTimer > 0 ? (Math.random() - 0.5) * shakeIntensity * 2 : 0;
      const shakeY =
        shakeTimer > 0 ? (Math.random() - 0.5) * shakeIntensity * 2 : 0;

      camera.position.set(camX + shakeX, camY + 0.4 + shakeY, 24);
      camera.lookAt(camX, camY, 0);
      skyPlane.position.set(camX, camY, -26);

      keyLight.position.set(camX + 10, camY + 18, 16);
      keyLight.target.position.set(camX, camY, 0);
      keyLight.target.updateMatrixWorld();

      // 22. Hitbox Debug Outlines
      if (phys.hitboxDebug) {
        debugVertIndex = 0;
        pushDebugBox(player.x, player.y + effH / 2, effW, effH, _boxColorPlayer);
        for (const p of platforms) {
          if (!p.broken && p.solid) pushDebugBox(p.x, p.y, p.def.w, p.def.h, _boxColorPlat);
        }
        for (const b of bioBlocks) {
          pushDebugBox(b.def.x, b.def.y, 1.0, 1.0, _boxColorBlock);
        }
        for (const e of enemies) {
          if (e.alive) pushDebugBox(e.x, e.y + e.h / 2, e.w, e.h, _boxColorEnemy);
        }
        for (const h of hazards) {
          pushDebugBox(h.x, h.y, h.w, h.h, _boxColorEnemy);
        }
        if (bossObj && bossObj.alive) {
          pushDebugBox(bossObj.x, bossObj.y + 1.85, 3.3, 3.3, _boxColorEnemy);
        }
        debugGeom.setDrawRange(0, debugVertIndex);
        debugGeom.attributes.position.needsUpdate = true;
        debugGeom.attributes.color.needsUpdate = true;
        debugLines.visible = true;
      } else {
        debugLines.visible = false;
      }
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (statusRef.current === 'playing') {
        stepSimulation(dt);
      } else {
        doctor.group.position.set(player.x, player.y, 0);
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      if (activeEcgTexture) activeEcgTexture.dispose();
      dustGeo.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [levels, controllerRef]);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 w-full h-full z-0"
      aria-label="3D Platformer Game Viewport"
    />
  );
};
