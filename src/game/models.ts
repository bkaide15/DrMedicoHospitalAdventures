import * as THREE from 'three';
import { EnemyKind, HazardDef, LevelDef, PlatformDef, PneumaticTubeDef } from '../types/game';

export interface DoctorRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  torsoGroup: THREE.Group;
  coatTail: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  headGroup: THREE.Group;
  plateletGroup: THREE.Group;
  bandaidMesh: THREE.Mesh;
  epinephrineAura: THREE.Mesh;
  beamAura: THREE.Mesh;
  osteoblastArmor: THREE.Group;
  weaponDefib: THREE.Group;
  weaponStatic: THREE.Group;
  weaponAntibiotic: THREE.Group;
  weaponSaline: THREE.Group;
  oxygenPack: THREE.Group;
  paperBagMesh: THREE.Group;
}

// ============================================================================
// PROCEDURAL CANVAS TEXTURES (Glossy Ceramic, Brushed Steel, Hazard Stripes, Frosted Glass, ECG)
// ============================================================================

function makeCeramicTileTexture(bg: string, grout: string, squares = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  const step = 256 / squares;
  // Subtle ceramic highlight bevel per tile
  for (let x = 0; x < squares; x++) {
    for (let y = 0; y < squares; y++) {
      const grad = ctx.createLinearGradient(x * step, y * step, (x + 1) * step, (y + 1) * step);
      grad.addColorStop(0, 'rgba(255,255,255,0.45)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0.0)');
      grad.addColorStop(1, 'rgba(15,23,42,0.08)');
      ctx.fillStyle = grad;
      ctx.fillRect(x * step + 2, y * step + 2, step - 4, step - 4);
    }
  }

  ctx.strokeStyle = grout;
  ctx.lineWidth = 4;
  for (let i = 0; i <= squares; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(256, i * step);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeBrushedSteelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 2) {
    const v = 185 + Math.floor(Math.random() * 52);
    ctx.fillStyle = `rgb(${v},${v + 6},${v + 14})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeHazardStripeTexture(c1 = '#f59e0b', c2 = '#1e293b'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = c2;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = c1;
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 16, 0);
    ctx.lineTo(i - 48, 128);
    ctx.lineTo(i - 64, 128);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeFrostedGlassTexture(tint = '#d1fae5'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.1 + Math.random() * 0.18})`;
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 3, 3);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 124);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeBronchialTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#fbcfe8');
  grad.addColorStop(0.5, '#f472b6');
  grad.addColorStop(1, '#db2777');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  for (let x = 24; x < 256; x += 48) {
    for (let y = 24; y < 128; y += 48) {
      ctx.fillStyle = 'rgba(255, 241, 242, 0.35)';
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(190, 24, 93, 0.3)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeOncologyMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#27272a';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#52525b';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 120, 120);
  ctx.strokeRect(132, 4, 120, 120);
  ctx.fillStyle = '#fb7185';
  for (const [rx, ry] of [
    [16, 16], [112, 16], [16, 112], [112, 112],
    [144, 16], [240, 16], [144, 112], [240, 112],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeNeuroSynapseTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#312e81';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#818cf8';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(64, 32);
  ctx.lineTo(128, 96);
  ctx.lineTo(192, 32);
  ctx.lineTo(256, 64);
  ctx.stroke();
  for (const [nx, ny] of [[64, 32], [128, 96], [192, 32]]) {
    ctx.fillStyle = '#67e8f9';
    ctx.beginPath();
    ctx.arc(nx, ny, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeEcgMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#071a26';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = 'rgba(20, 184, 166, 0.2)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 192);
    ctx.stroke();
  }
  for (let y = 0; y <= 192; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let rep = 0; rep < 2; rep++) {
    const ox = rep * 256;
    ctx.moveTo(ox, 112);
    ctx.lineTo(ox + 50, 112);
    ctx.quadraticCurveTo(ox + 64, 92, ox + 78, 112);
    ctx.lineTo(ox + 104, 112);
    ctx.lineTo(ox + 114, 128);
    ctx.lineTo(ox + 128, 30);
    ctx.lineTo(ox + 142, 148);
    ctx.lineTo(ox + 152, 112);
    ctx.lineTo(ox + 186, 112);
    ctx.quadraticCurveTo(ox + 210, 82, ox + 232, 112);
    ctx.lineTo(ox + 256, 112);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function makeBioBlockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, '#fcd34d');
  grad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 118, 118);

  ctx.fillStyle = '#fef3c7';
  for (const [bx, by] of [[18, 18], [110, 18], [18, 110], [110, 110]]) {
    ctx.beginPath();
    ctx.arc(bx, by, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 76px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeXrayTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0c2d48';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 120);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 2;
  for (let y = 16; y < 120; y += 16) {
    ctx.beginPath();
    ctx.moveTo(8, y);
    ctx.lineTo(248, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.78)';
  ctx.lineWidth = 4;
  for (let x = 44; x <= 212; x += 42) {
    ctx.beginPath();
    ctx.arc(x, 64, 14, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createSkyGradientTexture(topHex: string, bottomHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, topHex);
  grad.addColorStop(1, bottomHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createScorePopupSprite(text: string, colorHex: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.font = '800 44px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#0f172a';
  ctx.strokeText(text, 128, 48);
  ctx.fillStyle = colorHex;
  ctx.fillText(text, 128, 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.4, 0.9, 1);
  return sprite;
}

let cachedBioBlockTex: THREE.CanvasTexture | null = null;
let cachedXrayTex: THREE.CanvasTexture | null = null;
let cachedHospitalTex: THREE.CanvasTexture | null = null;
let cachedGiTex: THREE.CanvasTexture | null = null;
let cachedSteelTex: THREE.CanvasTexture | null = null;
let cachedHazardTex: THREE.CanvasTexture | null = null;
let cachedFrostedTex: THREE.CanvasTexture | null = null;
let cachedIceTex: THREE.CanvasTexture | null = null;
let cachedPlaqueTex: THREE.CanvasTexture | null = null;
let cachedNeuroTex: THREE.CanvasTexture | null = null;
let cachedBronchialTex: THREE.CanvasTexture | null = null;
let cachedOncologyTex: THREE.CanvasTexture | null = null;

// ============================================================================
// PROTAGONIST: DR. MEDICO (Articulated Limbs + Coat Tails + Head Mirror)
// ============================================================================

export function createDoctorModel(): DoctorRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const torsoGroup = new THREE.Group();
  bodyPivot.add(torsoGroup);

  const coatMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.7,
    metalness: 0.04,
  });
  const scrubMat = new THREE.MeshStandardMaterial({
    color: 0x0d9488,
    roughness: 0.85,
    metalness: 0.02,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.2,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf6cbb0,
    roughness: 0.65,
    metalness: 0.02,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x3b2618,
    roughness: 0.88,
    metalness: 0.0,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.08,
    metalness: 0.95,
  });
  const strapMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.72,
    metalness: 0.08,
  });
  const redCrossMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    roughness: 0.35,
    metalness: 0.1,
  });

  const makeLeg = (zOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(0, 0.56, zOffset);
    const pant = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 6, 10), scrubMat);
    pant.position.y = -0.2;
    pant.castShadow = true;
    legPivot.add(pant);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.18), shoeMat);
    shoe.position.set(0.05, -0.49, 0);
    shoe.castShadow = true;
    legPivot.add(shoe);
    return legPivot;
  };
  const leftLeg = makeLeg(0.13);
  const rightLeg = makeLeg(-0.13);
  bodyPivot.add(leftLeg, rightLeg);

  const scrubTorso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.58, 0.44), scrubMat);
  scrubTorso.position.set(0.02, 0.86, 0);
  scrubTorso.castShadow = true;
  torsoGroup.add(scrubTorso);

  const coatBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.56, 0.52), coatMat);
  coatBack.position.set(-0.04, 0.9, 0);
  coatBack.castShadow = true;
  torsoGroup.add(coatBack);

  // Articulated Coat Tail flap at waist (swings backward when running/jumping!)
  const coatTail = new THREE.Group();
  coatTail.position.set(-0.22, 0.68, 0);
  const tailMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.32, 0.5), coatMat);
  tailMesh.position.set(-0.02, -0.14, 0);
  tailMesh.castShadow = true;
  coatTail.add(tailMesh);
  torsoGroup.add(coatTail);

  const coatLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.66, 0.16), coatMat);
  coatLeft.position.set(0.14, 0.83, 0.18);
  coatLeft.castShadow = true;
  const coatRight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.66, 0.16), coatMat);
  coatRight.position.set(0.14, 0.83, -0.18);
  coatRight.castShadow = true;
  torsoGroup.add(coatLeft, coatRight);

  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.12), redCrossMat);
  badge.position.set(0.25, 1.0, 0.18);
  torsoGroup.add(badge);

  const stethCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.22, 0.92, 0.16),
    new THREE.Vector3(0.04, 1.18, 0.22),
    new THREE.Vector3(-0.12, 1.19, 0),
    new THREE.Vector3(0.04, 1.18, -0.22),
    new THREE.Vector3(0.24, 0.86, -0.15),
  ]);
  const stethMesh = new THREE.Mesh(
    new THREE.TubeGeometry(stethCurve, 20, 0.025, 8, false),
    strapMat,
  );
  torsoGroup.add(stethMesh);

  const chestPiece = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.04, 16),
    chromeMat,
  );
  chestPiece.rotation.z = Math.PI / 2;
  chestPiece.position.set(0.26, 0.84, -0.15);
  torsoGroup.add(chestPiece);

  const oxygenPack = new THREE.Group();
  const tankMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    roughness: 0.25,
    metalness: 0.65,
  });
  const tankL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.48, 12), tankMat);
  tankL.position.set(-0.34, 0.9, 0.12);
  const tankR = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.48, 12), tankMat);
  tankR.position.set(-0.34, 0.9, -0.12);
  const valve = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.3), chromeMat);
  valve.position.set(-0.34, 1.16, 0);
  oxygenPack.add(tankL, tankR, valve);
  oxygenPack.visible = false;
  torsoGroup.add(oxygenPack);

  const makeArm = (zOffset: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(0, 1.08, zOffset);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 6, 10), coatMat);
    sleeve.position.y = -0.18;
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), skinMat);
    hand.position.y = -0.37;
    armPivot.add(hand);
    return armPivot;
  };
  const leftArm = makeArm(0.3);
  const rightArm = makeArm(-0.3);
  torsoGroup.add(leftArm, rightArm);

  const weaponDefib = new THREE.Group();
  const paddleBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.16, 0.14),
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.7,
      roughness: 0.25,
    }),
  );
  const paddlePlate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.16), chromeMat);
  paddlePlate.position.y = -0.09;
  weaponDefib.add(paddleBody, paddlePlate);
  weaponDefib.position.set(0.14, -0.4, 0);
  weaponDefib.visible = false;
  rightArm.add(weaponDefib);

  const weaponStatic = new THREE.Group();
  const sockOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.12, 0),
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.85,
    }),
  );
  sockOrb.position.set(0.14, -0.38, 0);
  weaponStatic.add(sockOrb);
  weaponStatic.visible = false;
  rightArm.add(weaponStatic);

  const weaponAntibiotic = new THREE.Group();
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.1, 0.36, 12),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.55,
      roughness: 0.22,
    }),
  );
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(0.18, -0.38, 0);
  const nozzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.6 }),
  );
  nozzle.position.set(0.36, -0.38, 0);
  weaponAntibiotic.add(barrel, nozzle);
  weaponAntibiotic.visible = false;
  rightArm.add(weaponAntibiotic);

  const weaponSaline = new THREE.Group();
  const bottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 0.26, 10),
    new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.3 }),
  );
  bottle.position.set(0.14, -0.36, 0);
  weaponSaline.add(bottle);
  weaponSaline.visible = false;
  rightArm.add(weaponSaline);

  const paperBagMesh = new THREE.Group();
  const bagBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.24, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 }),
  );
  bagBox.position.set(0.16, -0.34, 0);
  paperBagMesh.add(bagBox);
  paperBagMesh.visible = false;
  rightArm.add(paperBagMesh);

  // Osteoblast Calcium Exo-Armor plates
  const osteoblastArmor = new THREE.Group();
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xe0e7ff,
    emissive: 0x4f46e5,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.45,
  });
  const chestArmor = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.58), boneMat);
  chestArmor.position.set(0.02, 0.92, 0);
  const shoulderL = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), boneMat);
  shoulderL.position.set(0, 1.15, 0.31);
  const shoulderR = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), boneMat);
  shoulderR.position.set(0, 1.15, -0.31);
  osteoblastArmor.add(chestArmor, shoulderL, shoulderR);
  osteoblastArmor.visible = false;
  torsoGroup.add(osteoblastArmor);

  const headGroup = new THREE.Group();
  headGroup.position.set(0.02, 1.44, 0);
  torsoGroup.add(headGroup);

  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 18), skinMat);
  headSphere.castShadow = true;
  headGroup.add(headSphere);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat,
  );
  hairCap.rotation.z = 0.22;
  hairCap.position.set(-0.02, 0.02, 0);
  headGroup.add(hairCap);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
  eyeL.position.set(0.24, 0.02, 0.09);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
  eyeR.position.set(0.24, 0.02, -0.09);
  headGroup.add(eyeL, eyeR);

  const headband = new THREE.Mesh(
    new THREE.TorusGeometry(0.275, 0.026, 10, 28),
    strapMat,
  );
  headband.rotation.x = Math.PI / 2;
  headband.position.y = 0.12;
  headGroup.add(headband);

  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.04), chromeMat);
  bracket.position.set(0.27, 0.13, 0);
  headGroup.add(bracket);

  const mirrorDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.028, 24),
    chromeMat,
  );
  mirrorDisc.rotation.z = Math.PI / 2;
  mirrorDisc.position.set(0.32, 0.15, 0);
  headGroup.add(mirrorDisc);

  const mirrorAperture = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.034, 12),
    strapMat,
  );
  mirrorAperture.rotation.z = Math.PI / 2;
  mirrorAperture.position.set(0.322, 0.15, 0);
  headGroup.add(mirrorAperture);

  // Platelet Clot Shield (2 orbiting protective platelet discs)
  const plateletGroup = new THREE.Group();
  plateletGroup.position.y = 0.92;
  const platMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    emissive: 0xe11d48,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  const orb1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 12), platMat);
  orb1.rotation.x = Math.PI / 2;
  orb1.position.set(0.88, 0.18, 0.2);
  const orb2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 12), platMat);
  orb2.rotation.x = Math.PI / 2;
  orb2.position.set(-0.88, -0.18, -0.2);
  plateletGroup.add(orb1, orb2);
  plateletGroup.visible = false;
  group.add(plateletGroup);

  const bandaidMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.14, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.7 }),
  );
  bandaidMesh.position.set(0, 0.92, 0);
  bandaidMesh.visible = false;
  group.add(bandaidMesh);

  const epinephrineAura = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.05, 10, 32),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.1,
      transparent: true,
      opacity: 0.78,
    }),
  );
  epinephrineAura.position.y = 0.9;
  epinephrineAura.visible = false;
  group.add(epinephrineAura);

  const beamAura = new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.04, 10, 32),
    new THREE.MeshStandardMaterial({
      color: 0xe879f9,
      emissive: 0xd946ef,
      emissiveIntensity: 1.0,
      transparent: true,
      opacity: 0.75,
    }),
  );
  beamAura.position.y = 0.9;
  beamAura.rotation.y = Math.PI / 4;
  beamAura.visible = false;
  group.add(beamAura);

  return {
    group,
    bodyPivot,
    torsoGroup,
    coatTail,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    headGroup,
    plateletGroup,
    bandaidMesh,
    epinephrineAura,
    beamAura,
    osteoblastArmor,
    weaponDefib,
    weaponStatic,
    weaponAntibiotic,
    weaponSaline,
    oxygenPack,
    paperBagMesh,
  };
}

// ============================================================================
// PLATFORMS WITH PROCEDURAL PBR TEXTURES
// ============================================================================

export function createPlatformMesh(plat: PlatformDef): THREE.Group {
  const grp = new THREE.Group();
  grp.position.set(plat.x, plat.y, 0);

  if (plat.kind === 'hospital_tile') {
    if (!cachedHospitalTex) {
      cachedHospitalTex = makeCeramicTileTexture('#ecfeff', '#38bdf8', 4);
    }
    const tex = cachedHospitalTex.clone();
    tex.repeat.set(Math.max(1, Math.round(plat.w / 2)), Math.max(1, Math.round(plat.h)));
    tex.needsUpdate = true;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w, plat.h, 2.2),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.24, metalness: 0.08 }),
    );
    body.receiveShadow = true;
    body.castShadow = true;
    grp.add(body);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w + 0.06, 0.18, 2.28),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.22,
        roughness: 0.3,
        metalness: 0.15,
      }),
    );
    trim.position.y = plat.h / 2 - 0.08;
    grp.add(trim);

    const baseAccent = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w + 0.04, 0.12, 2.24),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 }),
    );
    baseAccent.position.y = -plat.h / 2 + 0.06;
    grp.add(baseAccent);
  } else if (plat.kind === 'gurney') {
    if (!cachedSteelTex) {
      cachedSteelTex = makeBrushedSteelTexture();
    }
    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w, plat.h * 0.56, 1.85),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.45, metalness: 0.05 }),
    );
    mattress.position.y = plat.h * 0.22;
    mattress.castShadow = true;
    mattress.receiveShadow = true;
    grp.add(mattress);

    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.16, 1.45),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.72 }),
    );
    pillow.position.set(-plat.w / 2 + 0.48, plat.h * 0.56, 0);
    grp.add(pillow);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w + 0.12, plat.h * 0.28, 1.94),
      new THREE.MeshStandardMaterial({ map: cachedSteelTex, roughness: 0.2, metalness: 0.9 }),
    );
    frame.position.y = -plat.h * 0.2;
    grp.add(frame);

    const railMat = new THREE.MeshStandardMaterial({ map: cachedSteelTex, roughness: 0.15, metalness: 0.92 });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(plat.w * 0.78, 0.09, 0.09), railMat);
    rail.position.set(0, plat.h * 0.44, 0.96);
    grp.add(rail);
  } else if (plat.kind === 'petri_dish') {
    if (!cachedFrostedTex) {
      cachedFrostedTex = makeFrostedGlassTexture('#d1fae5');
    }
    const agar = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w - 0.16, plat.h * 0.74, 1.84),
      new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x10b981,
        emissiveIntensity: 0.55,
        roughness: 0.2,
        metalness: 0.05,
      }),
    );
    agar.receiveShadow = true;
    grp.add(agar);

    const glassRim = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w, plat.h, 2.08),
      new THREE.MeshStandardMaterial({
        map: cachedFrostedTex,
        roughness: 0.14,
        metalness: 0.12,
        transparent: true,
        opacity: 0.55,
      }),
    );
    grp.add(glassRim);
  } else if (plat.kind === 'xray_neon') {
    if (!cachedXrayTex) {
      cachedXrayTex = makeXrayTexture();
    }
    const tex = cachedXrayTex.clone();
    tex.repeat.set(Math.max(1, Math.round(plat.w / 3)), 1);
    tex.needsUpdate = true;

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w, plat.h, 2.05),
      new THREE.MeshStandardMaterial({
        map: tex,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.65,
        roughness: 0.2,
        metalness: 0.42,
      }),
    );
    slab.receiveShadow = true;
    grp.add(slab);

    const neonEdge = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w + 0.06, 0.12, 2.12),
      new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x22d3ee,
        emissiveIntensity: 1.35,
      }),
    );
    neonEdge.position.y = plat.h / 2 - 0.05;
    grp.add(neonEdge);
  } else if (plat.kind === 'oncology_floor') {
    if (!cachedHazardTex) {
      cachedHazardTex = makeHazardStripeTexture('#f43f5e', '#1e293b');
    }
    if (!cachedOncologyTex) {
      cachedOncologyTex = makeOncologyMetalTexture();
    }
    const panelTex = cachedOncologyTex.clone();
    panelTex.repeat.set(Math.max(1, Math.round(plat.w / 2.5)), 1);
    panelTex.needsUpdate = true;
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w, plat.h, 2.6),
      new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.36, metalness: 0.65 }),
    );
    slab.receiveShadow = true;
    grp.add(slab);

    const hazTex = cachedHazardTex.clone();
    hazTex.repeat.set(Math.max(2, Math.round(plat.w / 2)), 1);
    hazTex.needsUpdate = true;

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w + 0.04, 0.19, 2.66),
      new THREE.MeshStandardMaterial({
        map: hazTex,
        emissive: 0xf43f5e,
        emissiveIntensity: 0.55,
      }),
    );
    trim.position.y = plat.h / 2 - 0.08;
    grp.add(trim);
  } else if (plat.kind === 'bronchial') {
    if (!cachedFrostedTex) cachedFrostedTex = makeFrostedGlassTexture('#e0f2fe');
    if (!cachedBronchialTex) cachedBronchialTex = makeBronchialTexture();
    const bTex = cachedBronchialTex.clone();
    bTex.repeat.set(Math.max(1, Math.round(plat.w / 2.5)), 1);
    bTex.needsUpdate = true;
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w, plat.h, 2.05),
      new THREE.MeshStandardMaterial({
        map: bTex,
        roughness: 0.36,
        metalness: 0.08,
      }),
    );
    deck.receiveShadow = true;
    deck.castShadow = true;
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w + 0.08, 0.17, 2.14),
      new THREE.MeshStandardMaterial({
        map: cachedFrostedTex,
        color: 0xfef08a,
        emissive: 0xf472b6,
        emissiveIntensity: 0.25,
        roughness: 0.2,
      }),
    );
    rim.position.y = plat.h / 2 - 0.07;
    grp.add(deck, rim);
  } else if (plat.kind === 'ice_floor') {
    if (!cachedIceTex) cachedIceTex = makeFrostedGlassTexture('#cffafe');
    const ice = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w, plat.h, 2.18),
      new THREE.MeshStandardMaterial({
        map: cachedIceTex,
        color: 0x7dd3fc,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.35,
        roughness: 0.06,
        metalness: 0.28,
      }),
    );
    ice.receiveShadow = true;
    const gleam = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w + 0.06, 0.14, 2.24),
      new THREE.MeshStandardMaterial({
        color: 0xf0f9ff,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.3,
        roughness: 0.05,
        metalness: 0.4,
      }),
    );
    gleam.position.y = plat.h / 2 - 0.06;
    grp.add(ice, gleam);
  } else if (plat.kind === 'neuro_floor') {
    if (!cachedNeuroTex) cachedNeuroTex = makeNeuroSynapseTexture();
    const tex = cachedNeuroTex.clone();
    tex.repeat.set(Math.max(1, Math.round(plat.w / 2.5)), 1);
    tex.needsUpdate = true;
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w, plat.h, 2.22),
      new THREE.MeshStandardMaterial({
        map: tex,
        emissive: 0x4338ca,
        emissiveIntensity: 0.28,
        roughness: 0.32,
        metalness: 0.25,
      }),
    );
    slab.receiveShadow = true;
    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w + 0.05, 0.14, 2.28),
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.75,
      }),
    );
    edge.position.y = plat.h / 2 - 0.06;
    grp.add(slab, edge);
  } else if (plat.kind === 'plaque_block') {
    if (!cachedPlaqueTex) cachedPlaqueTex = makeCeramicTileTexture('#facc15', '#b45309', 2);
    const blk = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w, plat.h, 1.05),
      new THREE.MeshStandardMaterial({
        map: cachedPlaqueTex,
        color: 0xfde047,
        emissive: 0xd97706,
        emissiveIntensity: 0.22,
        roughness: 0.5,
        metalness: 0.08,
      }),
    );
    blk.castShadow = true;
    grp.add(blk);
  } else if (plat.kind === 'phantom_wall') {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w, plat.h, 2.1),
      new THREE.MeshStandardMaterial({
        color: 0xa5b4fc,
        emissive: 0x6366f1,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.92,
        roughness: 0.25,
      }),
    );
    grp.add(wall);
  } else if (plat.kind === 'synapse_platform') {
    const syn = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w, plat.h, 1.95),
      new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.0,
        transparent: true,
        opacity: 0.95,
        roughness: 0.18,
      }),
    );
    grp.add(syn);
  } else {
    if (!cachedGiTex) {
      cachedGiTex = makeCeramicTileTexture('#9d174d', '#f472b6', 3);
    }
    const tex = cachedGiTex.clone();
    tex.repeat.set(Math.max(1, Math.round(plat.w / 2)), Math.max(1, Math.round(plat.h / 2)));
    tex.needsUpdate = true;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(plat.w, plat.h, 2.4),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.08 }),
    );
    mesh.receiveShadow = true;
    grp.add(mesh);

    if (plat.h <= 1.2) {
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(plat.w + 0.04, 0.15, 2.46),
        new THREE.MeshStandardMaterial({
          color: 0xfb7185,
          emissive: 0xdb2777,
          emissiveIntensity: 0.25,
          roughness: 0.35,
        }),
      );
      cap.position.y = plat.h / 2 - 0.07;
      grp.add(cap);
    }
  }

  return grp;
}

export function createCheckpointMesh(x: number, y: number): {
  group: THREE.Group;
  flag: THREE.Mesh;
} {
  const group = new THREE.Group();
  group.position.set(x, y, 0);

  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.07, 2.6, 10),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.18 }),
  );
  post.position.y = 1.3;
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.22, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4 }),
  );
  plinth.position.y = 0.11;

  const flag = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.55, 0.06),
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xbe123c,
      emissiveIntensity: 0.45,
    }),
  );
  flag.position.set(0.42, 1.4, 0);
  group.add(plinth, post, flag);
  return { group, flag };
}

export function createBioBlockMesh(): THREE.Group {
  if (!cachedBioBlockTex) {
    cachedBioBlockTex = makeBioBlockTexture();
  }
  const grp = new THREE.Group();
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 1.0, 1.0),
    new THREE.MeshStandardMaterial({
      map: cachedBioBlockTex,
      roughness: 0.35,
      metalness: 0.22,
    }),
  );
  cube.castShadow = true;
  grp.add(cube);
  return grp;
}

export function createBiopsyNodeMesh(): THREE.Group {
  const grp = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.0,
      roughness: 0.15,
      metalness: 0.4,
    }),
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.65, 0.05, 10, 28),
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0xec4899,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    }),
  );
  grp.add(core, ring);
  return grp;
}

export function createPneumaticTubeMesh(tube: PneumaticTubeDef): THREE.Group {
  if (!cachedFrostedTex) {
    cachedFrostedTex = makeFrostedGlassTexture('#e0f2fe');
  }
  if (!cachedSteelTex) {
    cachedSteelTex = makeBrushedSteelTexture();
  }
  const grp = new THREE.Group();
  grp.position.set(tube.x, tube.y, 0);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, tube.height, 20),
    new THREE.MeshStandardMaterial({
      color: tube.isExitOnly ? 0x10b981 : 0x38bdf8,
      map: cachedFrostedTex,
      roughness: 0.15,
      metalness: 0.2,
      transparent: true,
      opacity: 0.68,
    }),
  );
  shaft.position.y = -tube.height / 2;
  grp.add(shaft);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.78, 0.28, 20),
    new THREE.MeshStandardMaterial({
      map: cachedSteelTex,
      roughness: 0.16,
      metalness: 0.92,
    }),
  );
  collar.position.y = -0.14;
  grp.add(collar);

  const glowRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.055, 10, 24),
    new THREE.MeshStandardMaterial({
      color: tube.isExitOnly ? 0x34d399 : 0x22d3ee,
      emissive: tube.isExitOnly ? 0x10b981 : 0x06b6d4,
      emissiveIntensity: 1.15,
    }),
  );
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = 0.02;
  grp.add(glowRing);

  return grp;
}

// ============================================================================
// PATHOGEN MOBS
// ============================================================================

export function createEnemyModel(kind: EnemyKind): THREE.Group {
  const grp = new THREE.Group();

  if (kind === 'coccus') {
    const coccusMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.36,
      metalness: 0.08,
    });
    const offsets: [number, number, number, number][] = [
      [0, 0.45, 0, 0.34],
      [-0.25, 0.34, 0.12, 0.24],
      [0.25, 0.34, -0.1, 0.24],
      [0.14, 0.68, 0.08, 0.22],
      [-0.16, 0.66, -0.06, 0.22],
    ];
    for (const [ox, oy, oz, r] of offsets) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 14), coccusMat);
      m.position.set(ox, oy, oz);
      m.castShadow = true;
      grp.add(m);
    }
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
    const eL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
    eL.position.set(-0.1, 0.48, 0.32);
    const eR = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
    eR.position.set(0.1, 0.48, 0.32);
    grp.add(eL, eR);
  } else if (kind === 'spore_shell') {
    const shellMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.22,
      metalness: 0.35,
    });
    const ridgeMat = new THREE.MeshStandardMaterial({
      color: 0xd1fae5,
      roughness: 0.4,
      metalness: 0.2,
    });
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.44, 18, 14), shellMat);
    shell.scale.set(1.18, 0.85, 0.92);
    shell.position.y = 0.42;
    shell.castShadow = true;
    grp.add(shell);

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 22), ridgeMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.38;
    grp.add(band);

    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xeab308,
      emissiveIntensity: 0.8,
    });
    const eL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
    eL.position.set(0.28, 0.42, 0.26);
    const eR = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
    eR.position.set(0.28, 0.42, -0.26);
    grp.add(eL, eR);
  } else if (kind === 'phage_hopper') {
    const capsidMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.45,
    });
    const legMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.32,
      metalness: 0.72,
    });
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), capsidMat);
    head.position.y = 0.92;
    head.castShadow = true;
    grp.add(head);

    const sheath = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.42, 10), legMat);
    sheath.position.y = 0.48;
    grp.add(sheath);

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.46, 6), legMat);
      leg.position.set(Math.cos(angle) * 0.22, 0.2, Math.sin(angle) * 0.22);
      leg.rotation.z = -Math.cos(angle) * 0.7;
      leg.rotation.x = Math.sin(angle) * 0.7;
      grp.add(leg);
    }
  } else if (kind === 'spike_floater') {
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x9f1239,
      roughness: 0.45,
      metalness: 0.15,
    });
    const spikeMat = new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      emissive: 0xf43f5e,
      emissiveIntensity: 0.65,
      roughness: 0.28,
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), coreMat);
    body.position.y = 0.52;
    body.castShadow = true;
    grp.add(body);

    const dirs = [
      [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0],
      [0, 0, 1], [0, 0, -1], [0.7, 0.7, 0], [-0.7, 0.7, 0],
      [0.7, -0.7, 0], [-0.7, -0.7, 0],
    ];
    for (const [dx, dy, dz] of dirs) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 8), spikeMat);
      spike.position.set(dx * 0.48, 0.52 + dy * 0.48, dz * 0.48);
      spike.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(dx, dy, dz).normalize(),
      );
      grp.add(spike);
    }
  } else if (kind === 'prion_boo') {
    const ghostMat = new THREE.MeshStandardMaterial({
      color: 0xe0e7ff,
      emissive: 0x6366f1,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.9,
      roughness: 0.25,
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 16), ghostMat);
    body.position.y = 0.52;
    grp.add(body);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 10), ghostMat);
    tail.rotation.z = Math.PI / 2;
    tail.position.set(-0.35, 0.4, 0);
    grp.add(tail);
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.9,
    });
    const eL = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), eyeMat);
    eL.position.set(0.36, 0.58, 0.14);
    const eR = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), eyeMat);
    eR.position.set(0.36, 0.58, -0.14);
    grp.add(eL, eR);
  } else if (kind === 'aero_dart') {
    // Sleek flying airborne pathogen (vertical span [0, 0.54], flies at crouch-dodge altitude!)
    const hullMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.45,
      roughness: 0.26,
      metalness: 0.22,
    });
    const noseMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xeab308,
      emissiveIntensity: 0.7,
      roughness: 0.22,
    });
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.85,
      roughness: 0.18,
    });

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.42, 6, 12), hullMat);
    body.rotation.z = Math.PI / 2;
    body.position.set(0, 0.27, 0);
    body.castShadow = true;
    grp.add(body);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 10), noseMat);
    nose.rotation.z = -Math.PI / 2;
    nose.position.set(0.38, 0.27, 0);
    grp.add(nose);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 8), noseMat);
    tail.rotation.z = Math.PI / 2;
    tail.position.set(-0.38, 0.27, 0);
    grp.add(tail);

    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.05), wingMat);
    fin.position.set(-0.08, 0.44, 0);
    grp.add(fin);

    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 1.0,
    });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
    eyeL.position.set(0.2, 0.31, 0.12);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
    eyeR.position.set(0.2, 0.31, -0.12);
    grp.add(eyeL, eyeR);

    const wingL = new THREE.Group();
    wingL.name = 'wingL';
    wingL.position.set(0.02, 0.31, 0.16);
    const bladeL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.56), wingMat);
    bladeL.position.set(-0.04, 0, 0.28);
    wingL.add(bladeL);

    const wingR = new THREE.Group();
    wingR.name = 'wingR';
    wingR.position.set(0.02, 0.31, -0.16);
    const bladeR = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.56), wingMat);
    bladeR.position.set(-0.04, 0, -0.28);
    wingR.add(bladeR);

    grp.add(wingL, wingR);
  } else {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xe879f9,
      emissive: 0xc026d3,
      emissiveIntensity: 0.5,
      roughness: 0.35,
    });
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), mat);
    b1.position.set(-0.1, 0.36, 0);
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), mat);
    b2.position.set(0.18, 0.38, 0.08);
    grp.add(b1, b2);
  }

  return grp;
}

// ============================================================================
// BOSS: CARCINOMA PRIME
// ============================================================================

export function createCarcinomaBossModel(): {
  group: THREE.Group;
  shield: THREE.Mesh;
  spindle1: THREE.Mesh;
  spindle2: THREE.Mesh;
  core: THREE.Mesh;
} {
  const group = new THREE.Group();

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, 1),
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xbe123c,
      emissiveIntensity: 0.8,
      roughness: 0.32,
      metalness: 0.2,
    }),
  );
  core.position.y = 1.8;
  group.add(core);

  const lobeMat = new THREE.MeshStandardMaterial({
    color: 0xdb2777,
    roughness: 0.45,
    metalness: 0.15,
  });
  const lobeOffsets: [number, number, number, number][] = [
    [-0.95, 2.2, 0.25, 0.65],
    [0.95, 2.1, -0.25, 0.68],
    [0.0, 2.95, 0.15, 0.6],
    [-0.7, 1.15, -0.2, 0.55],
    [0.75, 1.15, 0.25, 0.55],
  ];
  for (const [lx, ly, lz, r] of lobeOffsets) {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 14), lobeMat);
    lobe.position.set(lx, ly, lz);
    group.add(lobe);
  }

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  const spindle1 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.06, 10, 36), ringMat);
  spindle1.position.y = 1.85;
  const spindle2 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.05, 10, 36), ringMat);
  spindle2.position.y = 1.85;
  spindle2.rotation.x = Math.PI / 3;
  group.add(spindle1, spindle2);

  const shield = new THREE.Mesh(
    new THREE.SphereGeometry(1.95, 22, 18),
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0xdb2777,
      emissiveIntensity: 0.38,
      transparent: true,
      opacity: 0.34,
      roughness: 0.15,
      depthWrite: false,
    }),
  );
  shield.position.y = 1.85;
  group.add(shield);

  return { group, shield, spindle1, spindle2, core };
}

// ============================================================================
// HAZARDS, COLLECTIBLES, SPRINGS, GOAL FLAGPOLE
// ============================================================================

export function createHazardMesh(h: HazardDef): THREE.Group {
  const grp = new THREE.Group();
  grp.position.set(h.x, h.y, 0);

  if (h.kind === 'iv_stand') {
    if (!cachedSteelTex) cachedSteelTex = makeBrushedSteelTexture();
    const chrome = new THREE.MeshStandardMaterial({ map: cachedSteelTex, roughness: 0.16, metalness: 0.92 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 12), chrome);
    base.position.y = -0.82;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 10), chrome);
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.45, 0.18),
      new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.9,
      }),
    );
    bag.position.set(0.22, 0.52, 0);
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.06), chrome);
    crossBar.position.y = 0.82;
    grp.add(base, pole, crossBar, bag);
  } else if (h.kind === 'acid_agar' || h.kind === 'bio_sludge') {
    if (!cachedHazardTex) cachedHazardTex = makeHazardStripeTexture('#facc15', '#1e293b');
    const isSludge = h.kind === 'bio_sludge';
    const pool = new THREE.Mesh(
      new THREE.BoxGeometry(h.w, h.h, 2.0),
      new THREE.MeshStandardMaterial({
        color: isSludge ? 0xe11d48 : 0xa3e635,
        emissive: isSludge ? 0x9f1239 : 0x65a30d,
        emissiveIntensity: 0.85,
        roughness: 0.18,
        transparent: true,
        opacity: 0.9,
      }),
    );
    const stripeTex = cachedHazardTex.clone();
    stripeTex.repeat.set(Math.max(2, Math.round(h.w / 2)), 1);
    stripeTex.needsUpdate = true;
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(h.w + 0.1, 0.14, 2.06),
      new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.4 }),
    );
    rim.position.y = -h.h / 2 + 0.08;
    grp.add(pool, rim);
  } else {
    const spikeMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3, metalness: 0.6 });
    const count = Math.max(2, Math.floor(h.w / 0.55));
    for (let i = 0; i < count; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, h.h, 8), spikeMat);
      cone.position.x = -h.w / 2 + (i + 0.5) * (h.w / count);
      grp.add(cone);
    }
  }
  return grp;
}

export function createSynapseSwitchMesh(): { group: THREE.Group; cap: THREE.Mesh } {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.18, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 }),
  );
  base.position.y = 0.09;
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.38, 0.24, 14),
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.95,
    }),
  );
  cap.position.y = 0.26;
  group.add(base, cap);
  return { group, cap };
}

export function createSwingingPlasmaBagMesh(length: number): {
  pivot: THREE.Group;
  bagPosOffset: number;
} {
  const pivot = new THREE.Group();
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, length, 8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 }),
  );
  rod.position.y = -length / 2;
  const bag = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 1.15, 0.5),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.55,
      roughness: 0.15,
      transparent: true,
      opacity: 0.88,
    }),
  );
  bag.position.y = -length;
  pivot.add(rod, bag);
  return { pivot, bagPosOffset: length };
}

export function createIcicleMesh(): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.38, 1.45, 7),
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.1,
      metalness: 0.25,
    }),
  );
  mesh.rotation.x = Math.PI;
  return mesh;
}

export function createFireBarMesh(orbCount: number, radius: number): {
  group: THREE.Group;
  orbs: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.4, 12),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.2 }),
  );
  hub.rotation.x = Math.PI / 2;
  group.add(hub);

  const orbMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    emissive: 0xe11d48,
    emissiveIntensity: 1.0,
    roughness: 0.2,
  });
  const orbs: THREE.Mesh[] = [];
  for (let i = 1; i <= orbCount; i++) {
    const r = (i / orbCount) * radius;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), orbMat);
    orb.position.set(r, 0, 0.15);
    group.add(orb);
    orbs.push(orb);
  }
  return { group, orbs };
}

export function createLaserBeamMesh(length: number): {
  pivot: THREE.Group;
  beam: THREE.Mesh;
} {
  const pivot = new THREE.Group();
  const turret = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.2 }),
  );
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, length, 8),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf43f5e,
      emissiveIntensity: 1.3,
    }),
  );
  beam.position.y = -length / 2;
  pivot.add(turret, beam);
  return { pivot, beam };
}

export function createUpdraftZoneMesh(w: number, h: number): {
  group: THREE.Group;
  streaks: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const col = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  group.add(col);
  const streaks: THREE.Mesh[] = [];
  const streakMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.65,
  });
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.08), streakMat);
    s.position.set(((i % 3) - 1) * (w * 0.28), (i - 2.5) * (h / 6), 0.1);
    group.add(s);
    streaks.push(s);
  }
  return { group, streaks };
}

export function createCollectibleMesh(kind: 'atp' | 'medkit'): THREE.Group {
  const grp = new THREE.Group();
  if (kind === 'atp') {
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.1, 6),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.5,
        roughness: 0.2,
        metalness: 0.86,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfacc15,
        emissiveIntensity: 0.95,
      }),
    );
    grp.add(ring, core);
  } else {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.5, 0.35),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }),
    );
    const crossMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.45,
    });
    const cH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.38), crossMat);
    const cV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.38), crossMat);
    grp.add(box, cH, cV);
  }
  return grp;
}

export function createSpringMesh(x: number, y: number): THREE.Group {
  const grp = new THREE.Group();
  grp.position.set(x, y, 0);
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.22, 1.1),
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    }),
  );
  pad.position.y = 0.15;
  const coil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.36, 0.25, 12),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 }),
  );
  grp.add(coil, pad);
  return grp;
}

export function createGoalFlagpole(x: number, y: number): THREE.Group {
  const grp = new THREE.Group();
  grp.position.set(x, y, 0);
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.4, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4 }),
  );
  base.position.y = -1.3;
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 6.2, 12),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.9, roughness: 0.15 }),
  );
  pole.position.y = 1.7;
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.95, 0.08),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.65,
    }),
  );
  banner.position.set(0.75, 4.1, 0);
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 14),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 1.0,
    }),
  );
  beacon.position.y = 4.9;
  grp.add(base, pole, banner, beacon);
  return grp;
}

// ============================================================================
// MULTI-LAYERED PARALLAX BACKGROUND SCENERY + SCROLLING ECG MONITORS
// ============================================================================

export function createBackgroundScenery(level: LevelDef): {
  group: THREE.Group;
  ecgTexture: THREE.CanvasTexture;
} {
  const bg = new THREE.Group();
  const ecgTexture = makeEcgMonitorTexture();
  const ecgMat = new THREE.MeshStandardMaterial({
    map: ecgTexture,
    emissive: 0x14b8a6,
    emissiveMap: ecgTexture,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });

  if (level.theme === 'emergency') {
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
    const bldgMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    const roofTrimMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 });
    const crossMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });
    const glassTex = makeFrostedGlassTexture('#bae6fd');
    const winMat = new THREE.MeshStandardMaterial({
      map: glassTex,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.45,
      roughness: 0.15,
    });
    const hillMat1 = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.85 });
    const hillMat2 = new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.85 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.72 });
    const flowerColors = [0xf472b6, 0xfacc15, 0x38bdf8, 0xfb7185];

    // Distant Rolling Emerald Hills (z = -15..-17)
    for (let x = -12; x < 112; x += 18) {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(8.5, 16, 12), (x / 18) % 2 === 0 ? hillMat1 : hillMat2);
      hill.scale.set(1.9, 0.68, 0.6);
      hill.position.set(x, -4.4, -16);
      bg.add(hill);
    }

    // Mid-Layer Sunlit Hospital Wings + Illuminated Red Crosses + Potted Trees + ECG Monitors
    for (let x = -8; x < 108; x += 14) {
      const h = 7.2 + ((Math.abs(x) * 7) % 5);
      const tower = new THREE.Mesh(new THREE.BoxGeometry(5.8, h, 3), bldgMat);
      tower.position.set(x, h / 2 - 4, -10.8);
      bg.add(tower);

      const roofCap = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.45, 3.2), roofTrimMat);
      roofCap.position.set(x, h - 4 + 0.2, -10.8);
      bg.add(roofCap);

      const win = new THREE.Mesh(new THREE.BoxGeometry(4.0, h * 0.56, 0.2), winMat);
      win.position.set(x, h / 2 - 3.6, -9.2);
      bg.add(win);

      // Medical Cross emblem on alternating hospital towers
      if (Math.abs(x) % 28 === 6 || Math.abs(x) % 28 === 8) {
        const cH = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.36, 0.18), crossMat);
        cH.position.set(x, h - 2.6, -9.05);
        const cV = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.15, 0.18), crossMat);
        cV.position.set(x, h - 2.6, -9.05);
        bg.add(cH, cV);
      }

      // Scrolling ECG monitor mounted on corridor archway
      const monFrame = new THREE.Mesh(
        new THREE.BoxGeometry(3.3, 1.4, 0.25),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.65 }),
      );
      monFrame.position.set(x + 7, 3.8, -7.2);
      const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.12), ecgMat);
      monScreen.position.set(x + 7, 3.8, -7.05);
      bg.add(monFrame, monScreen);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.9, 8), trunkMat);
      trunk.position.set(x + 5.5, -0.5, -5.6);
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.22, 12, 10), leafMat);
      canopy.position.set(x + 5.5, 0.9, -5.6);
      const blossom = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 8, 8),
        new THREE.MeshStandardMaterial({ color: flowerColors[Math.abs(x) % flowerColors.length], roughness: 0.4 }),
      );
      blossom.position.set(x + 5.9, 1.4, -5.0);
      bg.add(trunk, canopy, blossom);

      const cloud = new THREE.Mesh(new THREE.SphereGeometry(1.75, 12, 12), cloudMat);
      cloud.scale.set(2.2, 0.85, 0.8);
      cloud.position.set(x + 4, 9.8 + (Math.abs(x) % 3), -14.5);
      bg.add(cloud);
    }
  } else if (level.theme === 'gi_dungeon') {
    const archMat = new THREE.MeshStandardMaterial({ color: 0x581c87, roughness: 0.55, metalness: 0.2 });
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.38, metalness: 0.35 });
    const valveMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.72,
    });
    const vatGlassMat = new THREE.MeshStandardMaterial({
      color: 0xd9f99d,
      transparent: true,
      opacity: 0.36,
      roughness: 0.12,
    });
    const vatCoreMat = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 0.95,
    });
    for (let x = -4; x < 108; x += 12) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 13, 1.4), archMat);
      pillar.position.set(x, 4, -9.2);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 13, 12), pipeMat);
      pipe.position.set(x, 4, -7.5);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.16, 8, 18), valveMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(x, 3.2, -7.5);

      const vat = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 4.6, 16), vatGlassMat);
      vat.position.set(x + 6, 2.5, -8.2);
      const vatCore = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 3.8, 12), vatCoreMat);
      vatCore.position.set(x + 6, 2.4, -8.2);

      const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.15), ecgMat);
      monScreen.position.set(x + 6, 6.0, -7.2);
      bg.add(pillar, pipe, collar, vat, vatCore, monScreen);
    }
  } else if (level.theme === 'respiratory') {
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
    const sacMat = new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0xdb2777,
      emissiveIntensity: 0.18,
      roughness: 0.42,
      transparent: true,
      opacity: 0.9,
    });
    const ductMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      metalness: 0.4,
      roughness: 0.25,
    });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.35, metalness: 0.4 });
    for (let x = -6; x < 108; x += 14) {
      const cluster = new THREE.Mesh(new THREE.SphereGeometry(2.5, 14, 12), sacMat);
      cluster.position.set(x, 1.6 + (Math.abs(x) % 3), -10.5);
      const cluster2 = new THREE.Mesh(new THREE.SphereGeometry(1.75, 12, 10), sacMat);
      cluster2.position.set(x + 2.2, 0.6 + (Math.abs(x) % 2), -11.2);

      // Ventilation turbine housing in mid-ground
      const fanRing = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.2, 10, 24), ductMat);
      fanRing.position.set(x + 7, 4.4, -9.2);
      const fanBlade1 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.3, 0.08), bladeMat);
      fanBlade1.position.set(x + 7, 4.4, -9.25);
      fanBlade1.rotation.z = 0.6;
      const fanBlade2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.5, 0.08), bladeMat);
      fanBlade2.position.set(x + 7, 4.4, -9.25);
      fanBlade2.rotation.z = 0.6;

      const cloud = new THREE.Mesh(new THREE.SphereGeometry(1.9, 12, 12), cloudMat);
      cloud.scale.set(2.3, 0.9, 0.8);
      cloud.position.set(x + 4, 9.2, -14.5);
      const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.15), ecgMat);
      monScreen.position.set(x + 7, 7.0, -8.5);
      bg.add(cluster, cluster2, fanRing, fanBlade1, fanBlade2, cloud, monScreen);
    }
  } else if (level.theme === 'cryo') {
    const tankMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.1,
      metalness: 0.55,
      transparent: true,
      opacity: 0.78,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.95,
    });
    const auroraMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.26,
    });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xa5f3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.4,
      roughness: 0.08,
    });
    for (let x = -4; x < 108; x += 14) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 9.2, 16), tankMat);
      tank.position.set(x, 4, -8.6);
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 7.6, 12), coreMat);
      core.position.set(x, 4, -8.6);
      const aurora = new THREE.Mesh(new THREE.PlaneGeometry(11, 4.5), auroraMat);
      aurora.position.set(x + 7, 7.2, -14);
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), crystalMat);
      crystal.scale.set(0.8, 1.9, 0.8);
      crystal.position.set(x + 7, 1.2, -10.5);
      const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.15), ecgMat);
      monScreen.position.set(x + 7, 4.5, -7.8);
      bg.add(tank, core, aurora, crystal, monScreen);
    }
  } else if (level.theme === 'neurology') {
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x4338ca, roughness: 0.4, metalness: 0.35 });
    const axonMat = new THREE.MeshStandardMaterial({
      color: 0xe879f9,
      emissive: 0xc026d3,
      emissiveIntensity: 0.95,
    });
    const synapseGoldMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.9,
    });
    for (let x = -4; x < 108; x += 13) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.78, 13, 10), pillarMat);
      col.position.set(x, 4.5, -8.4);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.11, 8, 24), axonMat);
      ring.position.set(x, 5.2, -8.4);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), synapseGoldMat);
      orb.position.set(x + 6.5, 2.2 + (Math.abs(x) % 3), -9.6);
      const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.15), ecgMat);
      monScreen.position.set(x + 6.5, 5.2, -7.4);
      bg.add(col, ring, orb, monScreen);
    }
  } else {
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.34, metalness: 0.65 });
    const veinMat = new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      emissive: 0xf43f5e,
      emissiveIntensity: 1.0,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.85,
    });
    const bannerMat = new THREE.MeshStandardMaterial({
      color: 0xbe123c,
      emissive: 0x9f1239,
      emissiveIntensity: 0.45,
      roughness: 0.5,
    });
    for (let x = -6; x <= 98; x += 11) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.88, 16, 12), pillarMat);
      col.position.set(x, 6, -7.2);
      const strip = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.5, 12), veinMat);
      strip.position.set(x, 4, -7.2);
      const cap = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.14, 8, 22), goldMat);
      cap.rotation.x = Math.PI / 2;
      cap.position.set(x, 7.6, -7.2);
      const banner = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.8, 0.12), bannerMat);
      banner.position.set(x + 5.5, 5.5, -9.0);
      bg.add(col, strip, cap, banner);
    }
    const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.5), ecgMat);
    monScreen.position.set(76.5, 6.2, -6.5);
    bg.add(monScreen);
  }

  return { group: bg, ecgTexture };
}
