import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

export interface InteractiveTargets {
  giftBox: THREE.Group;
  giftLid: THREE.Group;
  stethoscope: THREE.Group;
  cakeSlice: THREE.Group;
  cakeBody: THREE.Group;
}

export interface CandleFlameHandle {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  halo: THREE.Sprite;
  ember: THREE.Mesh;
  wickWorldPos: THREE.Vector3;
  phase: number;
}

export interface CakeSceneController {
  root: THREE.Group;
  targets: InteractiveTargets;
  update: (
    time: number,
    dt: number,
    blowWind: number,
    litAmount: number,
    sliceProgress: number,
    giftOpenProgress: number
  ) => void;
  setLitState: (lit: boolean) => void;
  dispose: () => void;
}

const FLAME_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uWind;
  uniform float uPhase;
  uniform float uLit;
  varying vec2 vUv;
  varying float vHeight;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float h = clamp((pos.y + 0.02) / 0.28, 0.0, 1.0);
    vHeight = h;

    float swayX = sin(uTime * 7.5 + uPhase + h * 3.2) * (0.012 + uWind * 0.055);
    float swayZ = cos(uTime * 6.1 + uPhase * 1.3 + h * 2.7) * (0.009 + uWind * 0.035);
    float windPush = uWind * (0.26 * h * h);

    pos.x += swayX + windPush;
    pos.z += swayZ - windPush * 0.35;

    pos.y *= mix(1.0, 0.72, clamp(uWind, 0.0, 1.0)) * clamp(uLit, 0.0, 1.0);
    pos.xz *= mix(0.25, 1.0, clamp(uLit, 0.0, 1.0));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FLAME_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uLit;
  uniform float uWind;
  varying vec2 vUv;
  varying float vHeight;

  void main() {
    if (uLit <= 0.01) discard;

    float flicker = 0.9 + 0.1 * sin(uTime * 15.0 + uPhase);
    float radial = abs(vUv.x - 0.5) * 2.0;
    float core = smoothstep(0.85, 0.0, radial);

    vec3 blueBase = vec3(0.18, 0.52, 1.0);
    vec3 whiteHot = vec3(1.0, 0.97, 0.84);
    vec3 amberMid = vec3(1.0, 0.65, 0.16);
    vec3 orangeTip = vec3(1.0, 0.28, 0.04);

    vec3 col = mix(blueBase, whiteHot, smoothstep(0.04, 0.28, vHeight));
    col = mix(col, amberMid, smoothstep(0.32, 0.72, vHeight));
    col = mix(col, orangeTip, smoothstep(0.70, 0.98, vHeight));

    col = mix(col, whiteHot * 1.4, core * smoothstep(0.85, 0.15, vHeight) * 0.65);

    float alpha = smoothstep(1.0, 0.08, vHeight) * smoothstep(0.0, 0.12, vHeight);
    alpha *= smoothstep(1.05, 0.15, radial);
    alpha *= uLit * flicker * mix(1.0, 0.65, uWind * 0.5);

    gl_FragColor = vec4(col * 1.55, clamp(alpha, 0.0, 1.0));
  }
`;

function createTeardropFlameGeometry(scale = 1): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = t * 0.26 * scale;
    const r = Math.sin(Math.pow(t, 0.65) * Math.PI) * 0.056 * (1 - t * 0.35) * scale;
    points.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  return new THREE.LatheGeometry(points, 16);
}

function createNumberTwoShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.14, 0.0);
  s.lineTo(0.15, 0.0);
  s.lineTo(0.15, 0.075);
  s.lineTo(-0.045, 0.075);
  s.bezierCurveTo(0.04, 0.16, 0.14, 0.24, 0.14, 0.34);
  s.bezierCurveTo(0.14, 0.44, 0.07, 0.5, -0.01, 0.5);
  s.bezierCurveTo(-0.095, 0.5, -0.145, 0.44, -0.145, 0.36);
  s.lineTo(-0.075, 0.35);
  s.bezierCurveTo(-0.075, 0.4, -0.045, 0.43, -0.005, 0.43);
  s.bezierCurveTo(0.045, 0.43, 0.068, 0.39, 0.068, 0.34);
  s.bezierCurveTo(0.068, 0.25, -0.03, 0.17, -0.14, 0.06);
  s.closePath();
  return s;
}

function createNumberThreeShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.13, 0.11);
  s.lineTo(-0.06, 0.12);
  s.bezierCurveTo(-0.055, 0.075, -0.025, 0.062, 0.01, 0.062);
  s.bezierCurveTo(0.055, 0.062, 0.08, 0.095, 0.08, 0.145);
  s.bezierCurveTo(0.08, 0.195, 0.045, 0.225, -0.025, 0.225);
  s.lineTo(-0.045, 0.225);
  s.lineTo(-0.045, 0.285);
  s.lineTo(-0.02, 0.285);
  s.bezierCurveTo(0.04, 0.285, 0.068, 0.312, 0.068, 0.36);
  s.bezierCurveTo(0.068, 0.405, 0.04, 0.432, -0.005, 0.432);
  s.bezierCurveTo(-0.042, 0.432, -0.065, 0.408, -0.072, 0.368);
  s.lineTo(-0.14, 0.38);
  s.bezierCurveTo(-0.13, 0.455, -0.078, 0.5, 0.0, 0.5);
  s.bezierCurveTo(0.085, 0.5, 0.142, 0.445, 0.142, 0.365);
  s.bezierCurveTo(0.142, 0.305, 0.105, 0.268, 0.062, 0.256);
  s.bezierCurveTo(0.115, 0.24, 0.152, 0.198, 0.152, 0.138);
  s.bezierCurveTo(0.152, 0.052, 0.088, -0.005, 0.005, -0.005);
  s.bezierCurveTo(-0.085, -0.005, -0.135, 0.048, -0.13, 0.11);
  s.closePath();
  return s;
}

function buildGanacheDrip(
  radius: number,
  topY: number,
  material: THREE.Material,
  dripCount: number,
  maxDrop: number,
  seedOffset = 0
): THREE.Group {
  const group = new THREE.Group();

  const capGeo = new THREE.CylinderGeometry(radius + 0.014, radius + 0.016, 0.055, 56);
  const cap = new THREE.Mesh(capGeo, material);
  cap.position.y = topY - 0.012;
  cap.castShadow = true;
  cap.receiveShadow = true;
  group.add(cap);

  const lipGeo = new THREE.TorusGeometry(radius + 0.008, 0.028, 12, 56);
  const lip = new THREE.Mesh(lipGeo, material);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = topY - 0.02;
  group.add(lip);

  for (let i = 0; i < dripCount; i++) {
    const angle = (i / dripCount) * Math.PI * 2 + Math.sin(i * 2.1 + seedOffset) * 0.06;
    const dropLen = maxDrop * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(i * 3.7 + seedOffset)));
    const dropR = 0.024 + (i % 3) * 0.009;

    const cylGeo = new THREE.CylinderGeometry(dropR * 0.85, dropR * 0.68, dropLen, 10);
    const cyl = new THREE.Mesh(cylGeo, material);
    const x = Math.sin(angle) * (radius + 0.015);
    const z = Math.cos(angle) * (radius + 0.015);
    cyl.position.set(x, topY - 0.03 - dropLen * 0.5, z);
    group.add(cyl);

    const beadGeo = new THREE.SphereGeometry(dropR * 1.05, 10, 10);
    const bead = new THREE.Mesh(beadGeo, material);
    bead.position.set(x, topY - 0.03 - dropLen, z);
    group.add(bead);
  }

  return group;
}

function buildPipedPearlRing(
  radius: number,
  y: number,
  count: number,
  pearlSize: number,
  material: THREE.Material,
  skipThetaStart?: number,
  skipThetaEnd?: number
): THREE.InstancedMesh {
  const geo = new THREE.SphereGeometry(pearlSize, 12, 10);
  const mesh = new THREE.InstancedMesh(geo, material, count);
  const dummy = new THREE.Object3D();
  let idx = 0;

  for (let i = 0; i < count; i++) {
    const theta = (i / count) * Math.PI * 2;
    if (
      skipThetaStart !== undefined &&
      skipThetaEnd !== undefined &&
      theta >= skipThetaStart &&
      theta <= skipThetaEnd
    ) {
      dummy.scale.set(0, 0, 0);
    } else {
      dummy.position.set(Math.sin(theta) * radius, y, Math.cos(theta) * radius);
      dummy.scale.set(1.15, 0.88, 1.15);
    }
    dummy.updateMatrix();
    mesh.setMatrixAt(idx++, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildMacaron(colorHex: number, creamHex = 0xfaf0e1): THREE.Group {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.48,
    metalness: 0.02,
  });
  const creamMat = new THREE.MeshStandardMaterial({
    color: creamHex,
    roughness: 0.6,
  });

  const shellGeo = new THREE.SphereGeometry(0.11, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const topShell = new THREE.Mesh(shellGeo, shellMat);
  topShell.scale.set(1, 0.52, 1);
  topShell.position.y = 0.028;

  const botShell = new THREE.Mesh(shellGeo, shellMat);
  botShell.rotation.x = Math.PI;
  botShell.scale.set(1, 0.48, 1);
  botShell.position.y = -0.028;

  const filling = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.042, 16), creamMat);
  g.add(topShell, botShell, filling);
  return g;
}

function buildBerryWithLeaf(berryColor: number): THREE.Group {
  const g = new THREE.Group();
  const berryMat = new THREE.MeshPhysicalMaterial({
    color: berryColor,
    roughness: 0.18,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const berry = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), berryMat);
  berry.scale.set(1, 1.12, 1);
  berry.castShadow = true;
  g.add(berry);

  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x1e4d45,
    roughness: 0.55,
  });
  const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.1, 6), leafMat);
  leaf.position.set(0.04, 0.035, 0);
  leaf.rotation.z = -0.8;
  g.add(leaf);
  return g;
}

export function buildBirthdayCakeScene(textures: ProceduralTextureSet): CakeSceneController {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const champagneGoldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe6c170,
      metalness: 0.9,
      roughness: 0.24,
      roughnessMap: textures.brushedMetalRoughness,
    })
  );

  const polishedGoldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf2d388,
      metalness: 0.95,
      roughness: 0.15,
    })
  );

  const marbleMat = track(
    new THREE.MeshPhysicalMaterial({
      map: textures.marbleColor,
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    })
  );

  const ivoryVanillaMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfaf1e2,
      map: textures.vanillaBeanColor,
      bumpMap: textures.buttercreamBump,
      bumpScale: 0.018,
      roughness: 0.68,
      metalness: 0.01,
    })
  );

  const blushQuiltedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe7c1bf,
      bumpMap: textures.quiltedBump,
      bumpScale: 0.045,
      roughness: 0.56,
      metalness: 0.02,
    })
  );

  const topCreamMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfcf5ea,
      map: textures.buttercreamColor,
      bumpMap: textures.buttercreamBump,
      bumpScale: 0.015,
      roughness: 0.62,
    })
  );

  const pipedCreamMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff8ef,
      roughness: 0.52,
    })
  );

  const rubyGanacheMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x5c1020,
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );

  const darkChocGanacheMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x2c1414,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    })
  );

  const spongeCutMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.spongeCutTexture,
      roughness: 0.85,
      side: THREE.DoubleSide,
    })
  );

  const velvetCrimsonMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x8e1b31,
      bumpMap: textures.velvetBump,
      bumpScale: 0.018,
      roughness: 0.86,
      sheen: 0.9,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(0xd9556c),
    })
  );

  // =========================================================================
  // 1. LUXURY TABLETOP & WARM FAIRY LIGHTS
  // =========================================================================
  const tableGeo = track(new THREE.CylinderGeometry(7.2, 7.2, 0.35, 64));
  const tableMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.woodColor,
      roughnessMap: textures.woodRoughness,
      roughness: 0.42,
      metalness: 0.08,
    })
  );
  const tableMesh = new THREE.Mesh(tableGeo, tableMat);
  tableMesh.position.y = -0.175;
  tableMesh.receiveShadow = true;
  root.add(tableMesh);

  const runnerGeo = track(new THREE.BoxGeometry(3.4, 0.018, 12.2));
  const runnerMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x162426,
      bumpMap: textures.velvetBump,
      bumpScale: 0.012,
      roughness: 0.9,
      sheen: 0.6,
      sheenColor: new THREE.Color(0x2e7a6a),
    })
  );
  const runnerMesh = new THREE.Mesh(runnerGeo, runnerMat);
  runnerMesh.position.set(0, 0.008, 0);
  runnerMesh.receiveShadow = true;
  root.add(runnerMesh);

  const bulbCount = 26;
  const bulbGeo = track(new THREE.SphereGeometry(0.036, 10, 10));
  const bulbMat = track(new THREE.MeshBasicMaterial({ color: 0xffdf99 }));
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbCount);
  const bulbDummy = new THREE.Object3D();
  for (let i = 0; i < bulbCount; i++) {
    const t = i / (bulbCount - 1);
    const angle = -Math.PI * 0.72 + t * Math.PI * 1.44;
    const r = 4.6 + Math.sin(t * Math.PI * 4) * 0.25;
    bulbDummy.position.set(
      Math.sin(angle) * r,
      0.055 + Math.abs(Math.sin(t * 7)) * 0.04,
      -Math.cos(angle) * r * 0.85
    );
    bulbDummy.updateMatrix();
    bulbs.setMatrixAt(i, bulbDummy.matrix);
  }
  bulbs.instanceMatrix.needsUpdate = true;
  root.add(bulbs);

  // =========================================================================
  // 2. TURNED MARBLE & BRUSHED GOLD PEDESTAL CAKE STAND
  // =========================================================================
  const standGroup = new THREE.Group();
  const stemProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.25, 0.0),
    new THREE.Vector2(1.22, 0.07),
    new THREE.Vector2(0.95, 0.14),
    new THREE.Vector2(0.42, 0.28),
    new THREE.Vector2(0.32, 0.45),
    new THREE.Vector2(0.44, 0.62),
    new THREE.Vector2(0.95, 0.74),
    new THREE.Vector2(1.4, 0.78),
    new THREE.Vector2(0.0, 0.78),
  ];
  const stemGeo = track(new THREE.LatheGeometry(stemProfile, 48));
  const stemMesh = new THREE.Mesh(stemGeo, champagneGoldMat);
  stemMesh.castShadow = true;
  stemMesh.receiveShadow = true;
  standGroup.add(stemMesh);

  const platterGeo = track(new THREE.CylinderGeometry(2.58, 2.52, 0.12, 64));
  const platterMesh = new THREE.Mesh(platterGeo, marbleMat);
  platterMesh.position.y = 0.84;
  platterMesh.castShadow = true;
  platterMesh.receiveShadow = true;
  standGroup.add(platterMesh);

  const rimGeo = track(new THREE.TorusGeometry(2.57, 0.032, 14, 64));
  const rimMesh = new THREE.Mesh(rimGeo, polishedGoldMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = 0.885;
  standGroup.add(rimMesh);

  root.add(standGroup);

  // =========================================================================
  // 3. TRIPLE-TIER ARTISAN CAKE (with cuttable 3D slice!)
  // =========================================================================
  const cakeGroup = new THREE.Group();
  const platterTopY = 0.9;

  const t1R = 2.02;
  const t1H = 1.12;
  const t1BaseY = platterTopY;
  const t1MidY = t1BaseY + t1H * 0.5;
  const t1TopY = t1BaseY + t1H;

  const sliceStart = 0.36;
  const sliceSpan = 0.46;
  const sliceEnd = sliceStart + sliceSpan;
  const sliceBisector = sliceStart + sliceSpan * 0.5;

  const cakeBody = new THREE.Group();
  cakeGroup.add(cakeBody);

  const t1FullMesh = new THREE.Mesh(
    track(new THREE.CylinderGeometry(t1R, t1R * 1.015, t1H, 64)),
    ivoryVanillaMat
  );
  t1FullMesh.position.y = t1MidY;
  t1FullMesh.castShadow = true;
  t1FullMesh.receiveShadow = true;
  cakeBody.add(t1FullMesh);

  const goldBandFull = new THREE.Mesh(
    track(new THREE.CylinderGeometry(t1R + 0.015, t1R + 0.018, 0.14, 64, 1, true)),
    polishedGoldMat
  );
  goldBandFull.position.y = t1BaseY + 0.24;
  cakeBody.add(goldBandFull);

  const pearlRingFull = buildPipedPearlRing(t1R + 0.025, t1BaseY + 0.045, 56, 0.055, pipedCreamMat);
  cakeBody.add(pearlRingFull);

  const t1MainGeo = track(
    new THREE.CylinderGeometry(t1R, t1R * 1.015, t1H, 56, 1, false, sliceEnd, Math.PI * 2 - sliceSpan)
  );
  const t1MainMesh = new THREE.Mesh(t1MainGeo, ivoryVanillaMat);
  t1MainMesh.position.y = t1MidY;
  t1MainMesh.castShadow = true;
  t1MainMesh.receiveShadow = true;
  t1MainMesh.visible = false;
  cakeBody.add(t1MainMesh);

  const wallW = t1R - 0.024;
  const wallGeo = track(new THREE.PlaneGeometry(wallW, t1H - 0.014));
  const wallA = new THREE.Mesh(wallGeo, spongeCutMat);
  wallA.position.set(Math.sin(sliceStart) * (wallW * 0.5), t1MidY, Math.cos(sliceStart) * (wallW * 0.5));
  wallA.rotation.y = sliceStart + Math.PI * 0.5;
  wallA.visible = false;
  cakeBody.add(wallA);

  const wallB = new THREE.Mesh(wallGeo, spongeCutMat);
  wallB.position.set(Math.sin(sliceEnd) * (wallW * 0.5), t1MidY, Math.cos(sliceEnd) * (wallW * 0.5));
  wallB.rotation.y = sliceEnd - Math.PI * 0.5;
  wallB.visible = false;
  cakeBody.add(wallB);

  const pearlRingSplit = buildPipedPearlRing(t1R + 0.025, t1BaseY + 0.045, 56, 0.055, pipedCreamMat, sliceStart, sliceEnd);
  pearlRingSplit.visible = false;
  cakeBody.add(pearlRingSplit);

  const goldBandGeo = track(
    new THREE.CylinderGeometry(t1R + 0.015, t1R + 0.018, 0.14, 56, 1, true, sliceEnd, Math.PI * 2 - sliceSpan)
  );
  const goldBand = new THREE.Mesh(goldBandGeo, polishedGoldMat);
  goldBand.position.y = t1BaseY + 0.24;
  goldBand.visible = false;
  cakeBody.add(goldBand);

  // Curved Front Personalized Gold Plaque ("DIVYA • 23")
  const plaqueGeo = track(
    new THREE.CylinderGeometry(t1R + 0.026, t1R + 0.026, 0.42, 24, 1, true, -0.32, 0.64)
  );
  const plaqueMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.plaqueTexture,
      metalness: 0.72,
      roughness: 0.28,
    })
  );
  const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
  plaqueMesh.position.y = t1MidY + 0.05;
  plaqueMesh.rotation.y = -0.14;
  cakeBody.add(plaqueMesh);

  // --- MOVABLE CUTTABLE 3D CAKE SLICE ---
  const cakeSlice = new THREE.Group();
  const sliceOuterGeo = track(
    new THREE.CylinderGeometry(t1R, t1R * 1.015, t1H, 16, 1, false, sliceStart, sliceSpan)
  );
  const sliceOuter = new THREE.Mesh(sliceOuterGeo, ivoryVanillaMat);
  sliceOuter.position.y = t1MidY;
  sliceOuter.castShadow = true;
  sliceOuter.receiveShadow = true;
  cakeSlice.add(sliceOuter);

  const sliceBandGeo = track(
    new THREE.CylinderGeometry(t1R + 0.015, t1R + 0.018, 0.14, 16, 1, true, sliceStart, sliceSpan)
  );
  const sliceBand = new THREE.Mesh(sliceBandGeo, polishedGoldMat);
  sliceBand.position.y = t1BaseY + 0.24;
  cakeSlice.add(sliceBand);

  const sWallA = new THREE.Mesh(wallGeo, spongeCutMat);
  sWallA.position.set(Math.sin(sliceStart) * (wallW * 0.5), t1MidY, Math.cos(sliceStart) * (wallW * 0.5));
  sWallA.rotation.y = sliceStart - Math.PI * 0.5;
  cakeSlice.add(sWallA);

  const sWallB = new THREE.Mesh(wallGeo, spongeCutMat);
  sWallB.position.set(Math.sin(sliceEnd) * (wallW * 0.5), t1MidY, Math.cos(sliceEnd) * (wallW * 0.5));
  sWallB.rotation.y = sliceEnd + Math.PI * 0.5;
  cakeSlice.add(sWallB);

  const slicePearl = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 10, 10)), pipedCreamMat);
  slicePearl.position.set(
    Math.sin(sliceBisector) * (t1R + 0.025),
    t1BaseY + 0.045,
    Math.cos(sliceBisector) * (t1R + 0.025)
  );
  cakeSlice.add(slicePearl);

  const uncutBerry = buildBerryWithLeaf(0x9e1b32);
  uncutBerry.position.set(
    Math.sin(sliceBisector) * (t1R - 0.18),
    t1TopY + 0.05,
    Math.cos(sliceBisector) * (t1R - 0.18)
  );
  cakeBody.add(uncutBerry);

  const sliceBerry = buildBerryWithLeaf(0x9e1b32);
  sliceBerry.position.set(
    Math.sin(sliceBisector) * (t1R - 0.18),
    t1TopY + 0.05,
    Math.cos(sliceBisector) * (t1R - 0.18)
  );
  cakeSlice.add(sliceBerry);

  const serverBlade = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.015, 1.35)), polishedGoldMat);
  serverBlade.position.set(
    Math.sin(sliceBisector) * (t1R * 0.58),
    t1BaseY - 0.01,
    Math.cos(sliceBisector) * (t1R * 0.58)
  );
  serverBlade.rotation.y = sliceBisector;
  cakeSlice.add(serverBlade);

  cakeSlice.visible = false;
  cakeGroup.add(cakeSlice);

  const macaronColors = [0xd69ca6, 0xe8c476, 0xc4344b, 0xead4ba];
  for (let i = 0; i < 8; i++) {
    const theta = (i / 8) * Math.PI * 2 + 0.12;
    if (theta >= sliceStart - 0.12 && theta <= sliceEnd + 0.12) continue;
    const rPos = t1R - 0.22;
    if (i % 2 === 0) {
      const mac = buildMacaron(macaronColors[i % macaronColors.length]);
      mac.position.set(Math.sin(theta) * rPos, t1TopY + 0.055, Math.cos(theta) * rPos);
      mac.rotation.y = theta;
      mac.rotation.z = 0.18;
      cakeBody.add(mac);
    } else {
      const berry = buildBerryWithLeaf(0x9e1b32);
      berry.position.set(Math.sin(theta) * rPos, t1TopY + 0.055, Math.cos(theta) * rPos);
      cakeBody.add(berry);
    }
  }

  // --- TIER 2: MIDDLE BLUSH QUILTED TIER (r = 1.44, h = 1.0) ---
  const t2R = 1.44;
  const t2H = 1.0;
  const t2BaseY = t1TopY;
  const t2MidY = t2BaseY + t2H * 0.5;
  const t2TopY = t2BaseY + t2H;

  const t2Geo = track(new THREE.CylinderGeometry(t2R, t2R * 1.01, t2H, 56));
  const t2Mesh = new THREE.Mesh(t2Geo, blushQuiltedMat);
  t2Mesh.position.y = t2MidY;
  t2Mesh.castShadow = true;
  t2Mesh.receiveShadow = true;
  cakeBody.add(t2Mesh);

  cakeBody.add(buildPipedPearlRing(t2R + 0.018, t2BaseY + 0.04, 42, 0.045, pipedCreamMat));

  const drageeCount = 48;
  const drageeMesh = new THREE.InstancedMesh(
    track(new THREE.SphereGeometry(0.022, 8, 8)),
    polishedGoldMat,
    drageeCount
  );
  const dDummy = new THREE.Object3D();
  for (let i = 0; i < drageeCount; i++) {
    const row = i % 3;
    const col = Math.floor(i / 3);
    const angle = ((col + (row % 2) * 0.5) / 16) * Math.PI * 2;
    const y = t2BaseY + 0.24 + row * 0.25;
    dDummy.position.set(Math.sin(angle) * (t2R + 0.014), y, Math.cos(angle) * (t2R + 0.014));
    dDummy.updateMatrix();
    drageeMesh.setMatrixAt(i, dDummy.matrix);
  }
  drageeMesh.instanceMatrix.needsUpdate = true;
  cakeBody.add(drageeMesh);

  cakeBody.add(buildGanacheDrip(t2R, t2TopY, darkChocGanacheMat, 22, 0.42, 1.2));

  // --- TIER 3: TOP CROWN VELVET TIER (r = 0.96, h = 0.88) ---
  const t3R = 0.96;
  const t3H = 0.88;
  const t3BaseY = t2TopY;
  const t3MidY = t3BaseY + t3H * 0.5;
  const t3TopY = t3BaseY + t3H;

  const t3Geo = track(new THREE.CylinderGeometry(t3R, t3R * 1.01, t3H, 48));
  const t3Mesh = new THREE.Mesh(t3Geo, topCreamMat);
  t3Mesh.position.y = t3MidY;
  t3Mesh.castShadow = true;
  t3Mesh.receiveShadow = true;
  cakeBody.add(t3Mesh);

  cakeBody.add(buildPipedPearlRing(t3R + 0.016, t3BaseY + 0.036, 32, 0.038, pipedCreamMat));
  cakeBody.add(buildGanacheDrip(t3R, t3TopY, rubyGanacheMat, 18, 0.36, 4.4));

  for (let i = 0; i < 12; i++) {
    const theta = (i / 12) * Math.PI * 2;
    const rPos = t3R - 0.14;
    const rosette = new THREE.Mesh(
      track(new THREE.TorusKnotGeometry(0.055, 0.025, 24, 8, 2, 3)),
      pipedCreamMat
    );
    rosette.position.set(Math.sin(theta) * rPos, t3TopY + 0.045, Math.cos(theta) * rPos);
    rosette.rotation.x = Math.PI / 2;
    rosette.castShadow = true;
    cakeBody.add(rosette);

    if (i % 2 === 0) {
      const berry = buildBerryWithLeaf(0xa81d34);
      berry.scale.setScalar(0.82);
      berry.position.set(
        Math.sin(theta + 0.25) * (rPos - 0.04),
        t3TopY + 0.05,
        Math.cos(theta + 0.25) * (rPos - 0.04)
      );
      cakeBody.add(berry);
    }
  }

  root.add(cakeGroup);

  // =========================================================================
  // 4. "23" GOLD NUMBER CANDLES + 6 TAPER CANDLES + 2 SPARKLER FIRE STICKS
  // =========================================================================
  const candlesGroup = new THREE.Group();
  const flameHandles: CandleFlameHandle[] = [];
  const flameGeo = track(createTeardropFlameGeometry(1.0));
  const smallFlameGeo = track(createTeardropFlameGeometry(0.82));
  const wickMat = track(new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.9 }));
  const emberMat = track(new THREE.MeshBasicMaterial({ color: 0xff6b21, transparent: true, opacity: 0 }));

  const addFlameAt = (parent: THREE.Object3D, x: number, y: number, z: number, big = true, phase = 0) => {
    const wick = new THREE.Mesh(track(new THREE.CylinderGeometry(0.009, 0.011, 0.08, 8)), wickMat);
    wick.position.set(x, y + 0.04, z);
    parent.add(wick);

    const fMat = track(
      new THREE.ShaderMaterial({
        vertexShader: FLAME_VERTEX_SHADER,
        fragmentShader: FLAME_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uWind: { value: 0 },
          uPhase: { value: phase },
          uLit: { value: 1.0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );

    const fMesh = new THREE.Mesh(big ? flameGeo : smallFlameGeo, fMat);
    fMesh.position.set(x, y + 0.075, z);
    parent.add(fMesh);

    const haloMat = track(
      new THREE.SpriteMaterial({
        map: textures.glowSprite,
        color: 0xffbe66,
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(x, y + 0.19, z);
    halo.scale.set(big ? 0.55 : 0.42, big ? 0.65 : 0.5, 1);
    parent.add(halo);

    const ember = new THREE.Mesh(track(new THREE.SphereGeometry(0.016, 8, 8)), emberMat.clone());
    ember.position.set(x, y + 0.082, z);
    parent.add(ember);

    flameHandles.push({
      mesh: fMesh,
      material: fMat,
      halo,
      ember,
      wickWorldPos: new THREE.Vector3(x, y + 0.09, z),
      phase,
    });
  };

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: 0.065,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 5,
    curveSegments: 20,
  };

  const candle2Geo = track(new THREE.ExtrudeGeometry(createNumberTwoShape(), extrudeSettings));
  candle2Geo.center();
  const candle2Mesh = new THREE.Mesh(candle2Geo, polishedGoldMat);
  candle2Mesh.scale.setScalar(1.38);
  candle2Mesh.position.set(-0.22, t3TopY + 0.44, 0.02);
  candle2Mesh.castShadow = true;
  candlesGroup.add(candle2Mesh);

  const pin2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.012, 0.16, 8)), champagneGoldMat);
  pin2.position.set(-0.22, t3TopY + 0.06, 0.02);
  candlesGroup.add(pin2);
  addFlameAt(candlesGroup, -0.22, t3TopY + 0.78, 0.02, true, 0.4);

  const candle3Geo = track(new THREE.ExtrudeGeometry(createNumberThreeShape(), extrudeSettings));
  candle3Geo.center();
  const candle3Mesh = new THREE.Mesh(candle3Geo, polishedGoldMat);
  candle3Mesh.scale.setScalar(1.38);
  candle3Mesh.position.set(0.22, t3TopY + 0.44, 0.02);
  candle3Mesh.castShadow = true;
  candlesGroup.add(candle3Mesh);

  const pin3 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.012, 0.16, 8)), champagneGoldMat);
  pin3.position.set(0.22, t3TopY + 0.06, 0.02);
  candlesGroup.add(pin3);
  addFlameAt(candlesGroup, 0.22, t3TopY + 0.78, 0.02, true, 1.8);

  const waxMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfff3de,
      roughness: 0.35,
      clearcoat: 0.35,
      sheen: 0.5,
      sheenColor: new THREE.Color(0xffdfa8),
    })
  );
  const candleAngles = [0.65, 1.45, 2.35, 3.9, 4.85, 5.65];
  candleAngles.forEach((ang, idx) => {
    const r = 0.62;
    const cx = Math.sin(ang) * r;
    const cz = Math.cos(ang) * r;
    const h = 0.46 + (idx % 2) * 0.12;

    const cBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.036, h, 14)), waxMat);
    cBody.position.set(cx, t3TopY + h * 0.5, cz);
    cBody.castShadow = true;
    candlesGroup.add(cBody);

    const collar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.044, 0.048, 0.045, 12)), champagneGoldMat);
    collar.position.set(cx, t3TopY + 0.02, cz);
    candlesGroup.add(collar);

    addFlameAt(candlesGroup, cx, t3TopY + h, cz, false, idx * 1.15);
  });

  // 2 Tall Golden Sparkler Sticks ("Fire Sticks") flanking "23"
  const sparklerOrigins: THREE.Vector3[] = [];
  const sparklerPositions = [
    new THREE.Vector3(-0.76, t3TopY, -0.04),
    new THREE.Vector3(0.76, t3TopY, -0.04),
  ];
  const pyrotechMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x453930,
      roughness: 0.88,
      metalness: 0.25,
    })
  );
  sparklerPositions.forEach((spPos, idx) => {
    const stickTilt = idx === 0 ? 0.18 : -0.18;
    const spHolder = new THREE.Group();
    spHolder.position.copy(spPos);
    spHolder.rotation.z = stickTilt;

    const wire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.01, 0.58, 8)), champagneGoldMat);
    wire.position.y = 0.29;
    spHolder.add(wire);

    const coat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.022, 0.48, 10)), pyrotechMat);
    coat.position.y = 0.72;
    spHolder.add(coat);

    candlesGroup.add(spHolder);

    const tipLocal = new THREE.Vector3(0, 0.96, 0);
    tipLocal.applyAxisAngle(new THREE.Vector3(0, 0, 1), stickTilt);
    tipLocal.add(spPos);
    sparklerOrigins.push(tipLocal);
  });

  const sparkCount = 340;
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkVel = new Float32Array(sparkCount * 3);
  const sparkLife = new Float32Array(sparkCount);
  const sparkMaxLife = new Float32Array(sparkCount);

  const resetSpark = (i: number) => {
    const origin = sparklerOrigins[i % sparklerOrigins.length];
    sparkPositions[i * 3] = origin.x;
    sparkPositions[i * 3 + 1] = origin.y - Math.random() * 0.12;
    sparkPositions[i * 3 + 2] = origin.z;

    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 0.55 + Math.random() * 1.45;
    sparkVel[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
    sparkVel[i * 3 + 1] = Math.cos(phi) * speed * 0.85 + 0.55;
    sparkVel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;

    sparkMaxLife[i] = 0.25 + Math.random() * 0.42;
    sparkLife[i] = Math.random() * sparkMaxLife[i];
  };
  for (let i = 0; i < sparkCount; i++) resetSpark(i);

  const sparkGeo = track(new THREE.BufferGeometry());
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  const sparkMat = track(
    new THREE.PointsMaterial({
      map: textures.sparkSprite,
      color: 0xffdf88,
      size: 0.24,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  candlesGroup.add(sparkPoints);

  const sparkCoreSprites = sparklerOrigins.map((org) => {
    const sm = track(
      new THREE.SpriteMaterial({
        map: textures.sparkSprite,
        color: 0xfff5d4,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const sp = new THREE.Sprite(sm);
    sp.position.copy(org);
    sp.scale.set(0.45, 0.45, 1);
    candlesGroup.add(sp);
    return sp;
  });

  // Extinguish Curling Smoke Particle System
  const smokeCount = 96;
  const smokePos = new Float32Array(smokeCount * 3);
  const smokeVel = new Float32Array(smokeCount * 3);
  const smokeAge = new Float32Array(smokeCount);
  const smokeGeo = track(new THREE.BufferGeometry());
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
  const smokeMat = track(
    new THREE.PointsMaterial({
      map: textures.smokeSprite,
      color: 0xe2e8f2,
      size: 0.28,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  const smokePoints = new THREE.Points(smokeGeo, smokeMat);
  candlesGroup.add(smokePoints);

  const resetSmokeParticle = (i: number) => {
    const h = flameHandles[i % flameHandles.length];
    smokePos[i * 3] = h.wickWorldPos.x + (Math.random() - 0.5) * 0.03;
    smokePos[i * 3 + 1] = h.wickWorldPos.y;
    smokePos[i * 3 + 2] = h.wickWorldPos.z + (Math.random() - 0.5) * 0.03;
    smokeVel[i * 3] = (Math.random() - 0.5) * 0.09;
    smokeVel[i * 3 + 1] = 0.35 + Math.random() * 0.28;
    smokeVel[i * 3 + 2] = (Math.random() - 0.5) * 0.09;
    smokeAge[i] = Math.random() * 2.2;
  };
  for (let i = 0; i < smokeCount; i++) resetSmokeParticle(i);

  const candleLight = new THREE.PointLight(0xffb55a, 3.2, 8.5, 1.5);
  candleLight.position.set(0, t3TopY + 1.0, 0.15);
  candleLight.castShadow = true;
  candleLight.shadow.bias = -0.002;
  candlesGroup.add(candleLight);

  root.add(candlesGroup);

  // =========================================================================
  // 5. SANTA'S CRIMSON VELVET GIFT BOX (Left Table Prop - Clickable!)
  // =========================================================================
  const giftBox = new THREE.Group();
  giftBox.position.set(-3.35, 0.02, 1.2);
  giftBox.rotation.y = 0.38;

  const boxBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.72, 0.95)), velvetCrimsonMat);
  boxBase.position.y = 0.36;
  boxBase.castShadow = true;
  boxBase.receiveShadow = true;
  giftBox.add(boxBase);

  const ribA = new THREE.Mesh(track(new THREE.BoxGeometry(0.98, 0.73, 0.14)), polishedGoldMat);
  ribA.position.y = 0.365;
  const ribB = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.73, 0.98)), polishedGoldMat);
  ribB.position.y = 0.365;
  giftBox.add(ribA, ribB);

  const giftLid = new THREE.Group();
  giftLid.position.set(0, 0.72, -0.49);

  const lidTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.03, 0.18, 1.03)), velvetCrimsonMat);
  lidTop.position.set(0, 0.08, 0.49);
  lidTop.castShadow = true;
  giftLid.add(lidTop);

  const lidRibA = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 0.195, 0.15)), polishedGoldMat);
  lidRibA.position.set(0, 0.085, 0.49);
  const lidRibB = new THREE.Mesh(track(new THREE.BoxGeometry(0.15, 0.195, 1.05)), polishedGoldMat);
  lidRibB.position.set(0, 0.085, 0.49);
  giftLid.add(lidRibA, lidRibB);

  for (let b = 0; b < 4; b++) {
    const bowLoop = new THREE.Mesh(track(new THREE.TorusGeometry(0.14, 0.032, 10, 20)), polishedGoldMat);
    bowLoop.position.set(0, 0.22, 0.49);
    bowLoop.rotation.y = (b * Math.PI) / 2 + Math.PI / 4;
    bowLoop.rotation.x = 0.55;
    giftLid.add(bowLoop);
  }
  giftBox.add(giftLid);

  const giftGlow = new THREE.PointLight(0xffd27a, 0, 3.0);
  giftGlow.position.set(0, 0.55, 0);
  giftBox.add(giftGlow);

  root.add(giftBox);

  // =========================================================================
  // 6. MINIATURE GOLDEN STETHOSCOPE & GRADUATION SCROLL (Right Table Prop!)
  // =========================================================================
  const stethoscope = new THREE.Group();
  stethoscope.position.set(3.2, 0.02, 1.25);
  stethoscope.rotation.y = -0.35;

  const trayMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfbf7f0,
      roughness: 0.14,
      clearcoat: 0.9,
    })
  );
  const tray = new THREE.Mesh(track(new THREE.CylinderGeometry(0.88, 0.82, 0.055, 36)), trayMat);
  tray.position.y = 0.03;
  tray.receiveShadow = true;
  tray.castShadow = true;
  stethoscope.add(tray);

  const trayRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.87, 0.018, 10, 48)), polishedGoldMat);
  trayRim.rotation.x = Math.PI / 2;
  trayRim.position.y = 0.055;
  stethoscope.add(trayRim);

  const tubeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.085, 0.36),
    new THREE.Vector3(-0.48, 0.085, -0.05),
    new THREE.Vector3(-0.18, 0.09, -0.45),
    new THREE.Vector3(0.24, 0.088, -0.32),
    new THREE.Vector3(0.32, 0.085, 0.15),
  ]);
  const tubingMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e4d45,
      roughness: 0.34,
      clearcoat: 0.45,
    })
  );
  const tubingMesh = new THREE.Mesh(track(new THREE.TubeGeometry(tubeCurve, 40, 0.028, 12, false)), tubingMat);
  tubingMesh.castShadow = true;
  stethoscope.add(tubingMesh);

  const chestpiece = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 24)), polishedGoldMat);
  chestpiece.position.set(0.34, 0.085, 0.2);
  chestpiece.castShadow = true;
  stethoscope.add(chestpiece);

  const earCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.085, 0.36),
    new THREE.Vector3(-0.22, 0.1, 0.54),
    new THREE.Vector3(-0.08, 0.11, 0.52),
  ]);
  const earCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.085, 0.36),
    new THREE.Vector3(-0.44, 0.1, 0.52),
    new THREE.Vector3(-0.38, 0.11, 0.62),
  ]);
  stethoscope.add(
    new THREE.Mesh(track(new THREE.TubeGeometry(earCurveL, 14, 0.018, 8, false)), polishedGoldMat),
    new THREE.Mesh(track(new THREE.TubeGeometry(earCurveR, 14, 0.018, 8, false)), polishedGoldMat)
  );

  const scrollPaper = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.085, 0.085, 0.92, 20)),
    track(new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.7 }))
  );
  scrollPaper.rotation.z = Math.PI / 2;
  scrollPaper.rotation.y = 0.25;
  scrollPaper.position.set(-0.06, 0.125, -0.02);
  scrollPaper.castShadow = true;
  stethoscope.add(scrollPaper);

  const scrollRibbon = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 20)),
    velvetCrimsonMat
  );
  scrollRibbon.rotation.z = Math.PI / 2;
  scrollRibbon.rotation.y = 0.25;
  scrollRibbon.position.copy(scrollPaper.position);
  stethoscope.add(scrollRibbon);

  root.add(stethoscope);

  // =========================================================================
  // ANIMATION & STATE CONTROLLER
  // =========================================================================
  let smokeFade = 0;

  const setLitState = (lit: boolean) => {
    if (!lit) {
      smokeFade = 1.0;
      for (let i = 0; i < smokeCount; i++) resetSmokeParticle(i);
    }
  };

  const update = (
    time: number,
    dt: number,
    blowWind: number,
    litAmount: number,
    sliceProgress: number,
    giftOpenProgress: number
  ) => {
    const flickerGlobal =
      0.88 +
      0.08 * Math.sin(time * 13.7) +
      0.05 * Math.cos(time * 23.1) -
      blowWind * 0.35 * Math.abs(Math.sin(time * 29.0));

    candleLight.intensity = Math.max(0, litAmount * 3.3 * flickerGlobal);

    for (const fh of flameHandles) {
      fh.material.uniforms.uTime.value = time;
      fh.material.uniforms.uWind.value = blowWind;
      fh.material.uniforms.uLit.value = litAmount;

      const haloMat = fh.halo.material as THREE.SpriteMaterial;
      haloMat.opacity = litAmount * (0.48 + 0.12 * Math.sin(time * 9.0 + fh.phase));
      fh.halo.position.x = fh.wickWorldPos.x + blowWind * 0.14;

      const eMat = fh.ember.material as THREE.MeshBasicMaterial;
      eMat.opacity = litAmount < 0.2 && smokeFade > 0.2 ? (smokeFade - 0.2) * 1.1 : 0;
    }

    sparkMat.opacity = Math.max(0, litAmount * (0.9 + blowWind * 0.2));
    sparkCoreSprites.forEach((sp, i) => {
      const m = sp.material as THREE.SpriteMaterial;
      m.opacity = litAmount * (0.75 + 0.25 * Math.sin(time * 32 + i));
      const sc = litAmount * (0.38 + 0.16 * Math.sin(time * 41 + i * 2) + blowWind * 0.25);
      sp.scale.set(sc, sc, 1);
    });

    if (litAmount > 0.05) {
      const posAttr = sparkGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < sparkCount; i++) {
        sparkLife[i] += dt * (1.0 + blowWind * 1.3);
        if (sparkLife[i] >= sparkMaxLife[i]) {
          resetSpark(i);
        } else {
          sparkVel[i * 3 + 1] -= 3.8 * dt;
          sparkVel[i * 3] += blowWind * 2.8 * dt;
          sparkPositions[i * 3] += sparkVel[i * 3] * dt;
          sparkPositions[i * 3 + 1] += sparkVel[i * 3 + 1] * dt;
          sparkPositions[i * 3 + 2] += sparkVel[i * 3 + 2] * dt;
        }
      }
      posAttr.needsUpdate = true;
    }

    if (litAmount < 0.15 && smokeFade > 0.005) {
      smokeFade = Math.max(0, smokeFade - dt * 0.14);
      smokeMat.opacity = smokeFade * 0.42;
      const smAttr = smokeGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < smokeCount; i++) {
        smokeAge[i] += dt;
        if (smokeAge[i] > 2.3) {
          resetSmokeParticle(i);
        } else {
          const curl = Math.sin(time * 2.8 + i * 0.5) * 0.14 * dt;
          smokePos[i * 3] += smokeVel[i * 3] * dt + curl;
          smokePos[i * 3 + 1] += smokeVel[i * 3 + 1] * dt;
          smokePos[i * 3 + 2] += smokeVel[i * 3 + 2] * dt;
        }
      }
      smAttr.needsUpdate = true;
    } else if (litAmount >= 0.15) {
      smokeFade = 0;
      smokeMat.opacity = 0;
    }

    const isCut = sliceProgress > 0.006;
    t1FullMesh.visible = !isCut;
    goldBandFull.visible = !isCut;
    pearlRingFull.visible = !isCut;
    uncutBerry.visible = !isCut;

    t1MainMesh.visible = isCut;
    goldBand.visible = isCut;
    pearlRingSplit.visible = isCut;
    wallA.visible = isCut;
    wallB.visible = isCut;
    cakeSlice.visible = isCut;

    const easedSlice = sliceProgress * sliceProgress * (3 - 2 * sliceProgress);
    const radialSlide = easedSlice * 1.15;
    cakeSlice.position.set(
      Math.sin(sliceBisector) * radialSlide,
      easedSlice * 0.14,
      Math.cos(sliceBisector) * radialSlide
    );
    cakeSlice.rotation.y = easedSlice * 0.08;

    const easedGift = giftOpenProgress * giftOpenProgress * (3 - 2 * giftOpenProgress);
    giftLid.rotation.x = -easedGift * 1.85;
    giftGlow.intensity = easedGift * 2.6;
  };

  return {
    root,
    targets: {
      giftBox,
      giftLid,
      stethoscope,
      cakeSlice,
      cakeBody,
    },
    update,
    setLitState,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
