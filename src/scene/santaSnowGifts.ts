import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface SantaSnowController {
  update: (dt: number, t: number, isMobile: boolean) => void;
  dispose: () => void;
}

function createSnowflakeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.45, 'rgba(240, 246, 255, 0.85)');
  g.addColorStop(1, 'rgba(220, 235, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function createRedGiftBox(
  size: number,
  boxMat: THREE.Material,
  ribbonMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.84, size), boxMat);
  body.position.y = size * 0.42;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(size * 1.07, size * 0.2, size * 1.07),
    boxMat
  );
  lid.position.y = size * 0.86;
  lid.castShadow = true;
  g.add(lid);

  const ribX = new THREE.Mesh(
    new THREE.BoxGeometry(size * 1.09, size * 0.99, size * 0.18),
    ribbonMat
  );
  ribX.position.y = size * 0.49;
  g.add(ribX);

  const ribZ = new THREE.Mesh(
    new THREE.BoxGeometry(size * 0.18, size * 0.99, size * 1.09),
    ribbonMat
  );
  ribZ.position.y = size * 0.49;
  g.add(ribZ);

  const bowLoopGeo = new THREE.TorusGeometry(size * 0.13, size * 0.036, 8, 16);
  const bowL = new THREE.Mesh(bowLoopGeo, ribbonMat);
  bowL.position.set(-size * 0.11, size * 1.02, 0);
  bowL.rotation.set(0.35, 0.2, 0.55);
  g.add(bowL);

  const bowR = new THREE.Mesh(bowLoopGeo, ribbonMat);
  bowR.position.set(size * 0.11, size * 1.02, 0);
  bowR.rotation.set(0.35, -0.2, -0.55);
  g.add(bowR);

  return g;
}

function createSantaSack(sackMat: THREE.Material, cordMat: THREE.Material): THREE.Group {
  const sack = new THREE.Group();

  const pouch = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), sackMat);
  pouch.scale.set(1.05, 1.28, 0.92);
  pouch.position.y = 0.46;
  pouch.castShadow = true;
  pouch.receiveShadow = true;
  sack.add(pouch);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 0.22, 14),
    sackMat
  );
  neck.position.y = 0.96;
  sack.add(neck);

  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 8, 18), cordMat);
  cord.rotation.x = Math.PI / 2;
  cord.position.y = 0.88;
  sack.add(cord);

  return sack;
}

interface FlyingGift {
  mesh: THREE.Group;
  phase: number;
  startX: number;
  startY: number;
  startZ: number;
  targetX: number;
  targetZ: number;
  spinSpeed: THREE.Vector3;
}

export function createSantaSnowGifts(
  scene: THREE.Scene,
  modelUrl: string,
  isDisposed: () => boolean
): SantaSnowController {
  const root = new THREE.Group();
  scene.add(root);

  // Shared materials for red gift boxes & Santa's jhola
  const redBoxMat = new THREE.MeshStandardMaterial({
    color: 0xc81e2b,
    roughness: 0.34,
    metalness: 0.08,
  });
  const deepRedMat = new THREE.MeshStandardMaterial({
    color: 0xa61522,
    roughness: 0.38,
    metalness: 0.06,
  });
  const goldRibbonMat = new THREE.MeshStandardMaterial({
    color: 0xe6c373,
    roughness: 0.24,
    metalness: 0.78,
  });
  const sackMat = new THREE.MeshStandardMaterial({
    color: 0x6b3a24,
    roughness: 0.85,
    metalness: 0.02,
  });

  // 1. Scattered Red Gift Boxes around the background floor (clear of cake pedestal r < 2.5)
  const scatteredPositions: Array<[number, number, number, number]> = [
    [-3.1, -1.3, 0.44, 0.4],
    [-2.5, -2.2, 0.36, -0.5],
    [-4.1, -2.4, 0.50, 0.9],
    [-1.4, -3.4, 0.38, 0.2],
    [1.6, -3.2, 0.42, -0.35],
    [2.7, -2.0, 0.48, 0.65],
    [3.4, -1.1, 0.36, -0.8],
    [3.9, -2.6, 0.44, 0.25],
    [-2.9, 1.3, 0.34, 0.7],
    [2.8, 1.4, 0.35, -0.45],
  ];
  scatteredPositions.forEach(([x, z, size, rot], idx) => {
    const gift = createRedGiftBox(
      size,
      idx % 2 === 0 ? redBoxMat : deepRedMat,
      goldRibbonMat
    );
    gift.position.set(x, 0, z);
    gift.rotation.y = rot;
    root.add(gift);
  });

  // 2. Santa Rig (GLB model + Sack / Jhola beside his hand)
  const santaRig = new THREE.Group();
  santaRig.position.set(-3.15, 0, -2.85);
  santaRig.rotation.y = 0.52;
  root.add(santaRig);

  const santaModelPivot = new THREE.Group();
  santaRig.add(santaModelPivot);

  const sack = createSantaSack(sackMat, goldRibbonMat);
  sack.position.set(0.68, 0, 0.28);
  santaRig.add(sack);

  const loader = new GLTFLoader();
  loader.load(
    modelUrl,
    (gltf) => {
      if (isDisposed()) return;
      const model = gltf.scene;
      model.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        obj.castShadow = true;
        obj.receiveShadow = true;
      });

      const rawBox = new THREE.Box3().setFromObject(model);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      const h = Math.max(rawSize.y, 0.001);
      const targetHeight = 2.35;
      model.scale.setScalar(targetHeight / h);

      model.updateMatrixWorld(true);
      const scaledBox = new THREE.Box3().setFromObject(model);
      const center = scaledBox.getCenter(new THREE.Vector3());
      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= scaledBox.min.y;

      santaModelPivot.add(model);
    },
    undefined,
    (err) => {
      if (!isDisposed()) console.error('Failed to load santa_claus.glb', err);
    }
  );

  // 3. Continuously Tossed Red Gift Boxes emerging from Santa's Jhola
  const flyingGifts: FlyingGift[] = [];
  const landingTargets: Array<[number, number]> = [
    [-1.2, -2.6],
    [1.8, -2.5],
    [3.0, -1.6],
    [-2.4, -1.4],
    [2.4, 0.8],
    [0.5, -3.5],
  ];

  landingTargets.forEach(([tx, tz], i) => {
    const mesh = createRedGiftBox(0.36, i % 2 === 0 ? redBoxMat : deepRedMat, goldRibbonMat);
    root.add(mesh);
    flyingGifts.push({
      mesh,
      phase: i / landingTargets.length,
      startX: -2.4,
      startY: 0.95,
      startZ: -2.4,
      targetX: tx,
      targetZ: tz,
      spinSpeed: new THREE.Vector3(2.8 + i * 0.3, 3.4 - i * 0.25, 2.2),
    });
  });

  // 4. Natural Continuous Snowfall (320 glowing snowflakes)
  const snowCount = 320;
  const snowPos = new Float32Array(snowCount * 3);
  const snowSpeed = new Float32Array(snowCount);
  const snowPhase = new Float32Array(snowCount);

  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 18;
    snowPos[i * 3 + 1] = Math.random() * 11;
    snowPos[i * 3 + 2] = -8.5 + Math.random() * 12.5;
    snowSpeed[i] = 0.65 + Math.random() * 0.85;
    snowPhase[i] = Math.random() * Math.PI * 2;
  }

  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowTex = createSnowflakeTexture();
  const snowMat = new THREE.PointsMaterial({
    map: snowTex,
    color: 0xf8fbff,
    size: 0.22,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  root.add(snowPoints);

  const cycleDuration = 6.4; // Seconds per full throw-and-rest cycle per gift
  const walkSpeed = 0.42; // Radians per second along the roaming loop
  const jholaWorld = new THREE.Vector3();

  return {
    update(dt: number, t: number, isMobile: boolean) {
      // Wide elliptical roaming path well outside the cake & pedestal (r_pedestal = 2.15)
      const rx = isMobile ? 2.85 : 5.0;
      const rz = isMobile ? 3.15 : 3.25;
      const zCenter = -0.35;
      const angle = t * walkSpeed;

      let sx = Math.cos(angle) * rx;
      let sz = zCenter + Math.sin(angle) * rz;

      // Guarantee Santa never steps inside the cake or pedestal on any screen
      const minClearR = isMobile ? 2.95 : 3.15;
      const curR = Math.hypot(sx, sz);
      if (curR < minClearR && curR > 0.001) {
        sx = (sx / curR) * minClearR;
        sz = (sz / curR) * minClearR;
      }

      // Tangent velocity so Santa faces the exact direction he walks
      const vx = -Math.sin(angle) * rx;
      const vz = Math.cos(angle) * rz;
      santaRig.position.set(sx, 0, sz);
      santaRig.rotation.y = Math.atan2(vx, vz);

      // Natural walking gait (footstep bounce + gentle waddle + forward lean)
      const stepPhase = t * 7.2;
      const tossPulse = Math.sin(t * ((Math.PI * 2) / 1.1));
      santaModelPivot.position.y = Math.abs(Math.sin(stepPhase)) * 0.085;
      santaModelPivot.rotation.z = Math.sin(stepPhase * 0.5) * 0.065;
      santaModelPivot.rotation.x = 0.05 + Math.max(0, tossPulse) * 0.05;

      sack.position.set(0.58, Math.abs(Math.sin(stepPhase)) * 0.05, -0.18);
      sack.scale.set(
        1 + Math.max(0, tossPulse) * 0.06,
        1 - Math.max(0, tossPulse) * 0.05,
        1 + Math.max(0, tossPulse) * 0.06
      );

      // Live world position of Santa's jhola mouth
      santaRig.updateMatrixWorld(true);
      jholaWorld.set(0.58, 0.98, -0.18).applyMatrix4(santaRig.matrixWorld);

      // Animate each flying red gift box emerging from Santa's moving jhola -> arcing -> landing
      for (const fg of flyingGifts) {
        const u = ((t / cycleDuration) + fg.phase) % 1;
        if (u < 0.14) {
          const p = u / 0.14;
          fg.startX = jholaWorld.x;
          fg.startY = jholaWorld.y;
          fg.startZ = jholaWorld.z;
          fg.mesh.position.set(
            fg.startX,
            fg.startY + p * 0.45,
            fg.startZ
          );
          fg.mesh.scale.setScalar(0.35 + p * 0.65);
          fg.mesh.rotation.set(p * 0.4, p * 0.8, 0);
        } else if (u < 0.56) {
          const p = (u - 0.14) / 0.42;
          const easeX = fg.startX + (fg.targetX - fg.startX) * p;
          const easeZ = fg.startZ + (fg.targetZ - fg.startZ) * p;
          const peak = 2.65;
          const yStart = fg.startY + 0.45;
          const arcY = (1 - p) * yStart + Math.sin(p * Math.PI) * peak;
          fg.mesh.position.set(easeX, Math.max(0, arcY), easeZ);
          fg.mesh.scale.setScalar(1);
          fg.mesh.rotation.x += fg.spinSpeed.x * dt;
          fg.mesh.rotation.y += fg.spinSpeed.y * dt;
          fg.mesh.rotation.z += fg.spinSpeed.z * dt;
        } else if (u < 0.92) {
          const p = (u - 0.56) / 0.36;
          const bounce = p < 0.18 ? Math.sin((p / 0.18) * Math.PI) * 0.16 : 0;
          fg.mesh.position.set(fg.targetX, bounce, fg.targetZ);
          fg.mesh.rotation.set(0, fg.phase * Math.PI * 2, 0);
          fg.mesh.scale.setScalar(1);
        } else {
          const p = (u - 0.92) / 0.08;
          fg.mesh.position.set(fg.targetX, 0, fg.targetZ);
          fg.mesh.scale.setScalar(Math.max(0.01, 1 - p));
        }
      }

      // Update continuous snowfall
      for (let i = 0; i < snowCount; i++) {
        snowPos[i * 3 + 1] -= snowSpeed[i] * dt;
        snowPos[i * 3] += Math.sin(t * 1.1 + snowPhase[i]) * 0.28 * dt;
        if (snowPos[i * 3 + 1] < 0) {
          snowPos[i * 3 + 1] = 10.5 + Math.random() * 0.8;
          snowPos[i * 3] = (Math.random() - 0.5) * 18;
        }
      }
      (snowGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    },

    dispose() {
      snowTex.dispose();
      snowGeo.dispose();
      snowMat.dispose();
      redBoxMat.dispose();
      deepRedMat.dispose();
      goldRibbonMat.dispose();
      sackMat.dispose();
    },
  };
}
