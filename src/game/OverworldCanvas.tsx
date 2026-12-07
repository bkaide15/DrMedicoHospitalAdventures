import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { OVERWORLD_EDGES, OVERWORLD_NODES } from '../data/overworld';
import { OverworldNodeDef } from '../types/game';
import { createDoctorModel, createSkyGradientTexture } from './models';
import { soundEngine } from '../audio/soundEngine';

interface OverworldCanvasProps {
  interactive: boolean;
  currentNodeId: string;
  clearedNodeIds: string[];
  unlockedNodeIds: string[];
  unlockedBranches: string[];
  onSelectNode: (nodeId: string) => void;
  onEnterNode: (node: OverworldNodeDef) => void;
}

interface NodeVisual {
  def: OverworldNodeDef;
  group: THREE.Group;
  lockedDoorGroup: THREE.Group;
  unlockedBeacon: THREE.Mesh;
  clearedFlagGroup: THREE.Group;
  ringMesh: THREE.Mesh;
  hitMesh: THREE.Mesh;
}

interface EdgeVisual {
  id: string;
  requiredSecretBranchId?: string;
  meshes: THREE.Mesh[];
}

export const OverworldCanvas: React.FC<OverworldCanvasProps> = ({
  interactive,
  currentNodeId,
  clearedNodeIds,
  unlockedNodeIds,
  unlockedBranches,
  onSelectNode,
  onEnterNode,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const interactiveRef = useRef(interactive);
  const currentNodeRef = useRef(currentNodeId);
  const clearedRef = useRef(clearedNodeIds);
  const unlockedRef = useRef(unlockedNodeIds);
  const branchesRef = useRef(unlockedBranches);
  const onSelectRef = useRef(onSelectNode);
  const onEnterRef = useRef(onEnterNode);

  interactiveRef.current = interactive;
  currentNodeRef.current = currentNodeId;
  clearedRef.current = clearedNodeIds;
  unlockedRef.current = unlockedNodeIds;
  branchesRef.current = unlockedBranches;
  onSelectRef.current = onSelectNode;
  onEnterRef.current = onEnterNode;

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
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    const skyTex = createSkyGradientTexture('#38bdf8', '#e0f2fe');
    scene.background = skyTex;
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.012);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const aspect = Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(42, aspect, 0.5, 160);
    camera.position.set(0, 22, 24);
    camera.lookAt(0, 0, 0);

    // Warm/Cool Studio Diorama Lighting
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 1.0);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff7ed, 1.7);
    sun.position.set(18, 30, 22);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.left = -28;
    sun.shadow.camera.right = 28;
    sun.shadow.camera.top = 20;
    sun.shadow.camera.bottom = -20;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x7dd3fc, 0.65);
    rim.position.set(-16, 12, -18);
    scene.add(rim);

    // Sprawling Medical Campus Terrain (extended beyond playable diorama for natural perimeter)
    const lawnMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.88 });
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(110, 1.2, 80), lawnMat);
    lawn.position.set(0, -1.6, 0);
    lawn.receiveShadow = true;
    scene.add(lawn);

    const plazaMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.48 });
    const campusPad = new THREE.Mesh(new THREE.BoxGeometry(44, 0.4, 24), plazaMat);
    campusPad.position.set(1, -0.82, 0);
    campusPad.receiveShadow = true;
    scene.add(campusPad);

    // Decorative Medical Campus Buildings & Trees around perimeter
    const bldgMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.5 });
    const roofCrossMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 });
    const treeLeafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 });

    const decoBuildings: [number, number, number, number, number][] = [
      [-21, 0.2, -9, 5.5, 4.5],
      [-2, 0.2, 12, 6.2, 3.8],
      [13, 0.2, -11, 5.8, 4.8],
      [23, 0.2, -8, 6.5, 5.5],
    ];
    for (const [bx, by, bz, bw, bh] of decoBuildings) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 4.2), bldgMat);
      b.position.set(bx, by + bh / 2 - 0.8, bz);
      b.castShadow = true;
      b.receiveShadow = true;
      const win = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.78, bh * 0.55, 4.26), glassMat);
      win.position.copy(b.position);
      scene.add(b, win);
    }

    // Helipad "H" on ER Courtyard
    const heliPad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.3, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 }),
    );
    heliPad.position.set(-16, -0.58, 11.5);
    const hL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 1.8), roofCrossMat);
    hL.position.set(-16.5, -0.56, 11.5);
    const hR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 1.8), roofCrossMat);
    hR.position.set(-15.5, -0.56, 11.5);
    const hMid = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 0.28), roofCrossMat);
    hMid.position.set(-16, -0.56, 11.5);
    scene.add(heliPad, hL, hR, hMid);

    // Campus Trees
    const treeSpots: [number, number][] = [
      [-22, 4], [-19, 10], [-11, 11], [-3, -11], [2, 10], [11, 10], [20, 11], [-15, -12],
    ];
    for (const [tx, tz] of treeSpots) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.3, 8), treeTrunkMat);
      trunk.position.set(tx, -0.2, tz);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 10), treeLeafMat);
      crown.position.set(tx, 0.85, tz);
      crown.castShadow = true;
      scene.add(trunk, crown);
    }

    // Build Connected Edge Walkways / Skybridges / Elevator Hubs / Secret Branches
    const edgeVisuals: EdgeVisual[] = [];
    for (const edge of OVERWORLD_EDGES) {
      const fromNode = OVERWORLD_NODES.find((n) => n.id === edge.from);
      const toNode = OVERWORLD_NODES.find((n) => n.id === edge.to);
      if (!fromNode || !toNode) continue;

      const pts: THREE.Vector3[] = [
        new THREE.Vector3(fromNode.x, fromNode.y, fromNode.z),
        ...(edge.waypoints ?? []).map((w) => new THREE.Vector3(w[0], w[1], w[2])),
        new THREE.Vector3(toNode.x, toNode.y, toNode.z),
      ];
      const curve = new THREE.CatmullRomCurve3(pts);
      const segments = 14;
      const edgeMeshes: THREE.Mesh[] = [];

      const isSecret = edge.kind === 'secret_branch';
      const baseColor =
        edge.kind === 'skybridge'
          ? 0x38bdf8
          : edge.kind === 'elevator'
            ? 0xa855f7
            : isSecret
              ? 0x22d3ee
              : 0xfbbf24;

      for (let i = 0; i < segments; i++) {
        const t1 = i / segments;
        const t2 = (i + 1) / segments;
        const p1 = curve.getPoint(t1);
        const p2 = curve.getPoint(t2);
        const mid = p1.clone().add(p2).multiplyScalar(0.5);
        const len = p1.distanceTo(p2);

        const segMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.9, 0.22, len + 0.14),
          new THREE.MeshStandardMaterial({
            color: baseColor,
            emissive: isSecret ? 0x06b6d4 : 0x000000,
            emissiveIntensity: isSecret ? 0.45 : 0,
            roughness: 0.4,
            metalness: edge.kind === 'skybridge' ? 0.5 : 0.15,
          }),
        );
        segMesh.position.copy(mid);
        segMesh.position.y -= 0.15;
        segMesh.lookAt(p2.x, p2.y - 0.15, p2.z);
        segMesh.receiveShadow = true;
        scene.add(segMesh);
        edgeMeshes.push(segMesh);
      }

      edgeVisuals.push({
        id: edge.id,
        requiredSecretBranchId: edge.requiredSecretBranchId,
        meshes: edgeMeshes,
      });
    }

    // Build Level Nodes (Composite Diorama Hubs + Locked/Unlocked/Cleared State Meshes)
    const nodeVisuals: NodeVisual[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    for (const node of OVERWORLD_NODES) {
      const grp = new THREE.Group();
      grp.position.set(node.x, node.y, node.z);

      // Node Pedestal Platform
      const baseColor =
        node.hubType === 'oncology_fortress'
          ? 0x9f1239
          : node.hubType === 'cryo_vault'
            ? 0x0284c7
            : node.hubType === 'neuro_tower'
              ? 0x4338ca
              : node.hubType === 'skybridge'
                ? 0x0ea5e9
                : node.hubType === 'sub_elevator'
                  ? 0x7e22ce
                  : node.isSecret
                    ? 0x0d9488
                    : 0xf8fafc;

      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(1.55, 1.75, 0.42, 20),
        new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.35, metalness: 0.25 }),
      );
      pad.position.y = -0.21;
      pad.receiveShadow = true;
      pad.castShadow = true;
      grp.add(pad);

      // Support pillar down to ground for elevated hubs
      if (node.y > 0.35) {
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.7, node.y + 1.0, 12),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.5 }),
        );
        pillar.position.y = -(node.y + 1.0) / 2 - 0.2;
        grp.add(pillar);
      }

      // Highlight Ring
      const ringMesh = new THREE.Mesh(
        new THREE.TorusGeometry(1.85, 0.09, 10, 32),
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.9,
        }),
      );
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.y = 0.05;
      grp.add(ringMesh);

      // 1. LOCKED STATE: Red Security Doors
      const lockedDoorGroup = new THREE.Group();
      const doorMat = new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        emissive: 0x991b1b,
        emissiveIntensity: 0.45,
        roughness: 0.35,
        metalness: 0.5,
      });
      const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.35, 0.22), doorMat);
      doorL.position.set(-0.34, 0.72, 0.4);
      const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.35, 0.22), doorMat);
      doorR.position.set(0.34, 0.72, 0.4);
      const lockBeacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 12, 12),
        new THREE.MeshStandardMaterial({
          color: 0xf87171,
          emissive: 0xef4444,
          emissiveIntensity: 1.0,
        }),
      );
      lockBeacon.position.set(0, 1.65, 0.4);
      lockedDoorGroup.add(doorL, doorR, lockBeacon);
      grp.add(lockedDoorGroup);

      // 2. UNLOCKED STATE: Pulsing Green Beacon
      const unlockedBeacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 1),
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          emissive: 0x10b981,
          emissiveIntensity: 1.1,
          roughness: 0.2,
        }),
      );
      unlockedBeacon.position.set(0, 1.65, -0.75);
      grp.add(unlockedBeacon);

      // 3. CLEARED STATE: Blue Medical Cross Flag
      const clearedFlagGroup = new THREE.Group();
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 2.3, 10),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.85, roughness: 0.2 }),
      );
      pole.position.set(-1.1, 1.15, -0.5);
      const flagBg = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.7, 0.08),
        new THREE.MeshStandardMaterial({
          color: 0x2563eb,
          emissive: 0x1d4ed8,
          emissiveIntensity: 0.55,
        }),
      );
      flagBg.position.set(-0.62, 1.85, -0.5);
      const crossMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe0f2fe, emissiveIntensity: 0.4 });
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.12), crossMat);
      crossV.position.set(-0.62, 1.85, -0.5);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.12), crossMat);
      crossH.position.set(-0.62, 1.85, -0.5);
      clearedFlagGroup.add(pole, flagBg, crossV, crossH);
      grp.add(clearedFlagGroup);

      // Invisible click hit cylinder
      const hitMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.9, 1.9, 2.4, 12),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hitMesh.position.y = 1.0;
      hitMesh.userData = { nodeId: node.id };
      grp.add(hitMesh);
      hitMeshes.push(hitMesh);

      scene.add(grp);
      nodeVisuals.push({
        def: node,
        group: grp,
        lockedDoorGroup,
        unlockedBeacon,
        clearedFlagGroup,
        ringMesh,
        hitMesh,
      });
    }

    // Doctor Avatar walking on Overworld Map
    const doctor = createDoctorModel();
    doctor.group.scale.setScalar(1.05);
    scene.add(doctor.group);

    const startNode =
      OVERWORLD_NODES.find((n) => n.id === currentNodeRef.current) ?? OVERWORLD_NODES[0];
    const walker = {
      x: startNode.x,
      y: startNode.y,
      z: startNode.z,
      yaw: 0,
      walkCycle: 0,
      moving: false,
      targetNodeId: startNode.id,
      waypoints: [] as THREE.Vector3[],
      wpIndex: 0,
    };

    const getConnectedNeighbors = (fromId: string) => {
      const unlockedSet = new Set(unlockedRef.current);
      const branchSet = new Set(branchesRef.current);
      const results: {
        neighbor: OverworldNodeDef;
        waypoints: THREE.Vector3[];
      }[] = [];

      for (const edge of OVERWORLD_EDGES) {
        if (edge.requiredSecretBranchId && !branchSet.has(edge.requiredSecretBranchId)) {
          continue;
        }
        if (edge.from === fromId && unlockedSet.has(edge.to)) {
          const nb = OVERWORLD_NODES.find((n) => n.id === edge.to);
          if (nb) {
            results.push({
              neighbor: nb,
              waypoints: [
                ...(edge.waypoints ?? []).map((w) => new THREE.Vector3(w[0], w[1], w[2])),
                new THREE.Vector3(nb.x, nb.y, nb.z),
              ],
            });
          }
        } else if (edge.to === fromId && unlockedSet.has(edge.from)) {
          const nb = OVERWORLD_NODES.find((n) => n.id === edge.from);
          if (nb) {
            results.push({
              neighbor: nb,
              waypoints: [
                ...[...(edge.waypoints ?? [])].reverse().map((w) => new THREE.Vector3(w[0], w[1], w[2])),
                new THREE.Vector3(nb.x, nb.y, nb.z),
              ],
            });
          }
        }
      }
      return results;
    };

    const startWalkTo = (targetId: string) => {
      if (walker.moving || targetId === currentNodeRef.current) return;
      const neighbors = getConnectedNeighbors(currentNodeRef.current);
      const match = neighbors.find((n) => n.neighbor.id === targetId);
      if (!match) return;
      walker.moving = true;
      walker.targetNodeId = match.neighbor.id;
      walker.waypoints = match.waypoints;
      walker.wpIndex = 0;
      soundEngine.jump();
    };

    const tryMoveInDirection = (dirX: number, dirZ: number) => {
      if (walker.moving) return;
      const fromNode = OVERWORLD_NODES.find((n) => n.id === currentNodeRef.current);
      if (!fromNode) return;
      const neighbors = getConnectedNeighbors(fromNode.id);
      let bestScore = 0.2;
      let bestTarget: string | null = null;

      for (const { neighbor } of neighbors) {
        const dx = neighbor.x - fromNode.x;
        const dz = neighbor.z - fromNode.z;
        const len = Math.hypot(dx, dz) || 1;
        const dot = (dx / len) * dirX + (dz / len) * dirZ;
        if (dot > bestScore) {
          bestScore = dot;
          bestTarget = neighbor.id;
        }
      }
      if (bestTarget) {
        startWalkTo(bestTarget);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!interactiveRef.current) return;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        tryMoveInDirection(1, 0);
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        tryMoveInDirection(-1, 0);
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        tryMoveInDirection(0, -1);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        tryMoveInDirection(0, 1);
      } else if ((e.code === 'Enter' || e.code === 'Space') && !walker.moving) {
        e.preventDefault();
        const node = OVERWORLD_NODES.find((n) => n.id === currentNodeRef.current);
        if (node) onEnterRef.current(node);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      if (!interactiveRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const nodeId = hits[0].object.userData?.nodeId as string | undefined;
        if (!nodeId) return;
        if (nodeId === currentNodeRef.current && !walker.moving) {
          const node = OVERWORLD_NODES.find((n) => n.id === nodeId);
          if (node) onEnterRef.current(node);
        } else {
          startWalkTo(nodeId);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let camX = walker.x;
    let camZ = walker.z;
    let elapsed = 0;
    let lastTime = performance.now();
    let frameId = 0;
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

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      // Sync node lock/unlock/cleared visuals & secret branch visibility
      const unlockedSet = new Set(unlockedRef.current);
      const clearedSet = new Set(clearedRef.current);
      const branchSet = new Set(branchesRef.current);

      for (const ev of edgeVisuals) {
        const active =
          !ev.requiredSecretBranchId || branchSet.has(ev.requiredSecretBranchId);
        for (const m of ev.meshes) {
          m.visible = active;
        }
      }

      for (const nv of nodeVisuals) {
        const isUnlocked = unlockedSet.has(nv.def.id);
        const isCleared = clearedSet.has(nv.def.id);
        const isSelected = nv.def.id === currentNodeRef.current;

        nv.lockedDoorGroup.visible = !isUnlocked;
        nv.unlockedBeacon.visible = isUnlocked && !isCleared;
        nv.clearedFlagGroup.visible = isCleared;
        nv.ringMesh.visible = isSelected;

        if (nv.unlockedBeacon.visible) {
          const pulse = 1.0 + Math.sin(elapsed * 5.2) * 0.22;
          nv.unlockedBeacon.scale.setScalar(pulse);
          nv.unlockedBeacon.rotation.y += dt * 2.2;
        }
        if (isSelected) {
          nv.ringMesh.scale.setScalar(1.0 + Math.sin(elapsed * 6) * 0.08);
        }
      }

      // Cancel walk if target node became locked (e.g., on progress reset)
      if (walker.moving && !unlockedSet.has(walker.targetNodeId)) {
        walker.moving = false;
        walker.waypoints = [];
        walker.wpIndex = 0;
      }

      // Walk along edge waypoints
      if (walker.moving && walker.wpIndex < walker.waypoints.length) {
        const wp = walker.waypoints[walker.wpIndex];
        const dx = wp.x - walker.x;
        const dy = wp.y - walker.y;
        const dz = wp.z - walker.z;
        const dist = Math.hypot(dx, dy, dz);
        const speed = 11.5;

        if (dist <= speed * dt) {
          walker.x = wp.x;
          walker.y = wp.y;
          walker.z = wp.z;
          walker.wpIndex += 1;
          if (walker.wpIndex >= walker.waypoints.length) {
            walker.moving = false;
            onSelectRef.current(walker.targetNodeId);
          }
        } else {
          walker.x += (dx / dist) * speed * dt;
          walker.y += (dy / dist) * speed * dt;
          walker.z += (dz / dist) * speed * dt;
          walker.yaw = Math.atan2(-dz, dx);
        }

        walker.walkCycle += dt * 16;
        const swing = Math.sin(walker.walkCycle) * 0.65;
        doctor.leftLeg.rotation.z = swing;
        doctor.rightLeg.rotation.z = -swing;
        doctor.leftArm.rotation.z = -swing * 0.7;
        doctor.rightArm.rotation.z = swing * 0.7;
        doctor.coatTail.rotation.z = 0.25 + Math.abs(Math.sin(walker.walkCycle)) * 0.15;
      } else {
        // Snap smoothly if currentNodeId changed externally (e.g. via Unlock All or Level Clear)
        const targetNode = OVERWORLD_NODES.find((n) => n.id === currentNodeRef.current);
        if (targetNode && !walker.moving) {
          walker.x = THREE.MathUtils.damp(walker.x, targetNode.x, 14, dt);
          walker.y = THREE.MathUtils.damp(walker.y, targetNode.y, 14, dt);
          walker.z = THREE.MathUtils.damp(walker.z, targetNode.z, 14, dt);
        }
        doctor.leftLeg.rotation.z = THREE.MathUtils.damp(doctor.leftLeg.rotation.z, 0, 12, dt);
        doctor.rightLeg.rotation.z = THREE.MathUtils.damp(doctor.rightLeg.rotation.z, 0, 12, dt);
        doctor.leftArm.rotation.z = THREE.MathUtils.damp(doctor.leftArm.rotation.z, 0, 12, dt);
        doctor.rightArm.rotation.z = THREE.MathUtils.damp(doctor.rightArm.rotation.z, 0, 12, dt);
        doctor.coatTail.rotation.z = THREE.MathUtils.damp(doctor.coatTail.rotation.z, 0.05, 12, dt);
        doctor.torsoGroup.position.y = Math.sin(elapsed * 3.2) * 0.025;
      }

      doctor.group.position.set(walker.x, walker.y, walker.z);
      doctor.bodyPivot.rotation.y = THREE.MathUtils.damp(
        doctor.bodyPivot.rotation.y,
        walker.yaw,
        14,
        dt,
      );

      // Angled Top-Down Diorama Camera Tracking
      camX = THREE.MathUtils.damp(camX, walker.x * 0.75, 4.5, dt);
      camZ = THREE.MathUtils.damp(camZ, walker.z * 0.55, 4.5, dt);
      camera.position.set(camX, 18.5, camZ + 20.5);
      camera.lookAt(camX, 0.2, camZ);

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
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      skyTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 w-full h-full z-0 cursor-pointer"
      aria-label="3D Medical Campus Overworld Map"
    />
  );
};
