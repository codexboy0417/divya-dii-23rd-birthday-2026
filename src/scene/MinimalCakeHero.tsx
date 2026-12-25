import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface MinimalCakeHeroProps {
  candlesLit: boolean;
  blowIntensityRef: React.MutableRefObject<number>;
}

const FLAME_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uWind;
  uniform float uPhase;
  uniform float uLit;
  varying float vHeight;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float h = clamp(pos.y / 0.25, 0.0, 1.0);
    vHeight = h;

    float sway = sin(uTime * 6.8 + uPhase + h * 3.1) * (0.008 + uWind * 0.04);
    float tilt = uWind * 0.24 * h * h;
    pos.x += sway + tilt;
    pos.z += cos(uTime * 5.2 + uPhase) * 0.006 - tilt * 0.25;
    pos.y *= mix(1.0, 0.72, uWind) * clamp(uLit, 0.0, 1.0);
    pos.xz *= mix(0.2, 1.0, clamp(uLit, 0.0, 1.0));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FLAME_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uLit;
  varying float vHeight;
  varying vec2 vUv;

  void main() {
    if (uLit <= 0.01) discard;
    float core = smoothstep(0.9, 0.0, abs(vUv.x - 0.5) * 2.0);
    vec3 blueBase = vec3(0.16, 0.42, 0.92);
    vec3 creamHot = vec3(1.0, 0.96, 0.85);
    vec3 amber = vec3(0.98, 0.62, 0.16);
    vec3 tip = vec3(0.85, 0.26, 0.05);

    vec3 col = mix(blueBase, creamHot, smoothstep(0.05, 0.28, vHeight));
    col = mix(col, amber, smoothstep(0.32, 0.74, vHeight));
    col = mix(col, tip, smoothstep(0.75, 0.99, vHeight));
    col = mix(col, creamHot * 1.35, core * smoothstep(0.85, 0.18, vHeight) * 0.55);

    float flicker = 0.92 + 0.08 * sin(uTime * 13.0 + uPhase);
    float alpha = smoothstep(1.0, 0.08, vHeight) * smoothstep(0.0, 0.12, vHeight) * uLit * flicker;
    gl_FragColor = vec4(col * 1.4, clamp(alpha, 0.0, 1.0));
  }
`;

function createCombedCreamMaps(): { color: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const cCan = document.createElement('canvas');
  cCan.width = 512;
  cCan.height = 256;
  const cCtx = cCan.getContext('2d')!;
  const bCan = document.createElement('canvas');
  bCan.width = 512;
  bCan.height = 256;
  const bCtx = bCan.getContext('2d')!;

  cCtx.fillStyle = '#EFE6D7';
  cCtx.fillRect(0, 0, 512, 256);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 256);

  for (let y = 0; y < 256; y += 2) {
    const wave = Math.sin(y * 0.22) * 14 + Math.sin(y * 0.65) * 6;
    const bv = Math.max(40, Math.min(220, Math.round(128 + wave)));
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, 512, 2);

    const tint = Math.round(236 + wave * 0.25);
    cCtx.fillStyle = `rgb(${Math.min(255, tint + 3)},${Math.min(255, tint - 4)},${Math.max(195, tint - 16)})`;
    cCtx.fillRect(0, y, 512, 2);
  }
  const color = new THREE.CanvasTexture(cCan);
  color.colorSpace = THREE.SRGBColorSpace;
  color.wrapS = THREE.RepeatWrapping;
  color.repeat.set(2, 1);

  const bump = new THREE.CanvasTexture(bCan);
  bump.wrapS = THREE.RepeatWrapping;
  bump.repeat.set(2, 1);
  return { color, bump };
}

function createCocoaVelvetBump(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 90 + Math.floor(Math.random() * 100);
    img.data[i] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 2);
  return t;
}

function createSoftRadialSprite(rgbaInner: string, rgbaOuter: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, rgbaInner);
  g.addColorStop(1, rgbaOuter);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function createTeardropGeo(scale = 1): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const y = t * 0.25 * scale;
    const r = Math.sin(Math.pow(t, 0.65) * Math.PI) * 0.044 * (1 - t * 0.35) * scale;
    pts.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  return new THREE.LatheGeometry(pts, 14);
}

function createNum2(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.14, 0);
  s.lineTo(0.14, 0);
  s.lineTo(0.14, 0.068);
  s.lineTo(-0.04, 0.068);
  s.bezierCurveTo(0.045, 0.16, 0.135, 0.24, 0.135, 0.34);
  s.bezierCurveTo(0.135, 0.44, 0.065, 0.5, -0.01, 0.5);
  s.bezierCurveTo(-0.09, 0.5, -0.14, 0.44, -0.14, 0.36);
  s.lineTo(-0.072, 0.35);
  s.bezierCurveTo(-0.07, 0.4, -0.042, 0.43, -0.005, 0.43);
  s.bezierCurveTo(0.042, 0.43, 0.064, 0.39, 0.064, 0.34);
  s.bezierCurveTo(0.064, 0.25, -0.03, 0.17, -0.14, 0.06);
  s.closePath();
  return s;
}

function createNum3(): THREE.Shape {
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
  s.bezierCurveTo(-0.13, 0.455, -0.078, 0.5, 0, 0.5);
  s.bezierCurveTo(0.085, 0.5, 0.14, 0.445, 0.14, 0.365);
  s.bezierCurveTo(0.14, 0.305, 0.105, 0.268, 0.062, 0.256);
  s.bezierCurveTo(0.115, 0.24, 0.15, 0.198, 0.15, 0.138);
  s.bezierCurveTo(0.15, 0.052, 0.085, -0.005, 0.005, -0.005);
  s.bezierCurveTo(-0.085, -0.005, -0.135, 0.048, -0.13, 0.11);
  s.closePath();
  return s;
}

export const MinimalCakeHero: React.FC<MinimalCakeHeroProps> = ({
  candlesLit,
  blowIntensityRef,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const litRef = useRef(candlesLit);
  litRef.current = candlesLit;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const w = el.clientWidth || window.innerWidth;
    const h = el.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.42;

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 60);
    camera.position.set(0.0, 3.9, 10.9);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 2.68, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.35;
    controls.minPolarAngle = 0.65;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.update();

    // Moody Chiaroscuro Studio Lighting
    scene.add(new THREE.HemisphereLight(0xf3e6d3, 0x1a1411, 0.45));

    const key = new THREE.SpotLight(0xfff0d8, 46, 26, Math.PI * 0.28, 0.55, 1.35);
    key.position.set(4.8, 7.6, 5.2);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0005;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xc9b08e, 0.9);
    rim.position.set(-5.0, 4.5, -5.0);
    scene.add(rim);

    // Subtle Studio Floor Surface
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(8, 8, 0.2, 64),
      new THREE.MeshStandardMaterial({ color: 0x14110f, roughness: 0.85, metalness: 0.06 })
    );
    floor.position.y = -0.1;
    floor.receiveShadow = true;
    scene.add(floor);

    // Procedural Textures
    const creamMaps = createCombedCreamMaps();
    const cocoaBump = createCocoaVelvetBump();
    const glowTex = createSoftRadialSprite('rgba(255,216,140,0.75)', 'rgba(255,150,40,0)');
    const smokeTex = createSoftRadialSprite('rgba(235,230,224,0.38)', 'rgba(200,195,188,0)');
    const sparkTex = createSoftRadialSprite('rgba(255,246,214,0.95)', 'rgba(218,166,78,0)');

    // Shared Editorial Materials
    const antiqueBrass = new THREE.MeshStandardMaterial({
      color: 0xc8a45a,
      metalness: 0.88,
      roughness: 0.26,
    });
    const darkSlate = new THREE.MeshStandardMaterial({
      color: 0x1f1b19,
      roughness: 0.42,
      metalness: 0.14,
    });
    const mascarpone = new THREE.MeshStandardMaterial({
      map: creamMaps.color,
      bumpMap: creamMaps.bump,
      bumpScale: 0.018,
      roughness: 0.68,
    });
    const darkCocoa = new THREE.MeshStandardMaterial({
      color: 0x35241c,
      bumpMap: cocoaBump,
      bumpScale: 0.025,
      roughness: 0.86,
    });
    const espressoGlaze = new THREE.MeshPhysicalMaterial({
      color: 0x201511,
      roughness: 0.14,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });
    const ivoryWax = new THREE.MeshStandardMaterial({
      color: 0xf4eadb,
      roughness: 0.42,
    });

    // Dark Slate & Antique Brass Pedestal Stand
    const standPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(1.15, 0),
      new THREE.Vector2(1.08, 0.08),
      new THREE.Vector2(0.32, 0.26),
      new THREE.Vector2(0.28, 0.56),
      new THREE.Vector2(0.92, 0.72),
      new THREE.Vector2(2.38, 0.76),
      new THREE.Vector2(2.38, 0.86),
      new THREE.Vector2(0, 0.86),
    ];
    const stand = new THREE.Mesh(new THREE.LatheGeometry(standPts, 64), darkSlate);
    stand.castShadow = true;
    stand.receiveShadow = true;
    scene.add(stand);

    const standBrassRim = new THREE.Mesh(new THREE.TorusGeometry(2.37, 0.02, 12, 64), antiqueBrass);
    standBrassRim.rotation.x = Math.PI / 2;
    standBrassRim.position.y = 0.855;
    scene.add(standBrassRim);

    // TIER 1: Warm Mascarpone Cream (y = 0.86 .. 1.98)
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.94, 1.12, 64), mascarpone);
    t1.position.y = 1.42;
    t1.castShadow = true;
    t1.receiveShadow = true;
    scene.add(t1);

    const t1Band = new THREE.Mesh(new THREE.CylinderGeometry(1.93, 1.93, 0.09, 64, 1, true), antiqueBrass);
    t1Band.position.y = 0.94;
    scene.add(t1Band);

    // TIER 2: Dark Valrhona Cocoa Velvet (y = 1.98 .. 2.94)
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.4, 0.96, 64), darkCocoa);
    t2.position.y = 2.46;
    t2.castShadow = true;
    t2.receiveShadow = true;
    scene.add(t2);

    const t2Band = new THREE.Mesh(new THREE.CylinderGeometry(1.39, 1.39, 0.06, 64, 1, true), antiqueBrass);
    t2Band.position.y = 2.02;
    scene.add(t2Band);

    // Minimalist scattered gold-leaf foil flecks on dark cocoa tier
    const fleckGeo = new THREE.CircleGeometry(0.032, 5);
    const flecks = new THREE.InstancedMesh(fleckGeo, antiqueBrass, 28);
    const fd = new THREE.Object3D();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + Math.sin(i * 4.1) * 0.14;
      const y = 2.15 + ((i * 0.19) % 0.66);
      fd.position.set(Math.sin(a) * 1.402, y, Math.cos(a) * 1.402);
      fd.lookAt(Math.sin(a) * 3, y, Math.cos(a) * 3);
      fd.rotateZ(i * 1.3);
      fd.scale.setScalar(0.65 + (i % 3) * 0.35);
      fd.updateMatrix();
      flecks.setMatrixAt(i, fd.matrix);
    }
    scene.add(flecks);

    // TIER 3: Champagne Cream + Dark Espresso Glaze Top (y = 2.94 .. 3.76)
    const t3 = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.93, 0.82, 56), mascarpone);
    t3.position.y = 3.35;
    t3.castShadow = true;
    t3.receiveShadow = true;
    scene.add(t3);

    const glazeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.935, 0.935, 0.045, 56), espressoGlaze);
    glazeCap.position.y = 3.76;
    scene.add(glazeCap);

    // Sculpted minimal drips on top tier
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const len = 0.14 + (0.5 + 0.5 * Math.sin(i * 2.9)) * 0.24;
      const r = 0.02 + (i % 2) * 0.008;
      const drip = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.72, len, 10), espressoGlaze);
      drip.position.set(Math.sin(a) * 0.932, 3.75 - len * 0.5, Math.cos(a) * 0.932);
      scene.add(drip);
      const bead = new THREE.Mesh(new THREE.SphereGeometry(r * 1.05, 10, 10), espressoGlaze);
      bead.position.set(Math.sin(a) * 0.932, 3.75 - len, Math.cos(a) * 0.932);
      scene.add(bead);
    }

    // Subtle Brass "23" Candles + 6 Slim Ivory Tapers
    const flameMatList: THREE.ShaderMaterial[] = [];
    const halos: THREE.Sprite[] = [];
    const wickPositions: THREE.Vector3[] = [];
    const flameGeo = createTeardropGeo(1.0);
    const wickMat = new THREE.MeshStandardMaterial({ color: 0x16110e });

    const addCandleFlame = (x: number, y: number, z: number, big: boolean, phase: number) => {
      const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.065, 8), wickMat);
      wick.position.set(x, y + 0.032, z);
      scene.add(wick);

      const fm = new THREE.ShaderMaterial({
        vertexShader: FLAME_VERT,
        fragmentShader: FLAME_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uWind: { value: 0 },
          uPhase: { value: phase },
          uLit: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(flameGeo, fm);
      mesh.position.set(x, y + 0.06, z);
      if (!big) mesh.scale.setScalar(0.8);
      scene.add(mesh);
      flameMatList.push(fm);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: 0xffc978,
          transparent: true,
          opacity: 0.48,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.position.set(x, y + 0.16, z);
      halo.scale.set(big ? 0.56 : 0.42, big ? 0.62 : 0.48, 1);
      scene.add(halo);
      halos.push(halo);
      wickPositions.push(new THREE.Vector3(x, y + 0.08, z));
    };

    const ext: THREE.ExtrudeGeometryOptions = {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 4,
    };
    const g2 = new THREE.ExtrudeGeometry(createNum2(), ext);
    g2.center();
    const m2 = new THREE.Mesh(g2, antiqueBrass);
    m2.scale.setScalar(1.3);
    m2.position.set(-0.21, 4.18, 0);
    m2.castShadow = true;
    scene.add(m2);
    addCandleFlame(-0.21, 4.5, 0, true, 0.4);

    const g3 = new THREE.ExtrudeGeometry(createNum3(), ext);
    g3.center();
    const m3 = new THREE.Mesh(g3, antiqueBrass);
    m3.scale.setScalar(1.3);
    m3.position.set(0.21, 4.18, 0);
    m3.castShadow = true;
    scene.add(m3);
    addCandleFlame(0.21, 4.5, 0, true, 1.9);

    [0.62, 1.55, 2.45, 3.85, 4.72, 5.6].forEach((ang, idx) => {
      const cx = Math.sin(ang) * 0.62;
      const cz = Math.cos(ang) * 0.62;
      const ch = 0.44 + (idx % 2) * 0.1;
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, ch, 14), ivoryWax);
      candle.position.set(cx, 3.78 + ch * 0.5, cz);
      candle.castShadow = true;
      scene.add(candle);
      addCandleFlame(cx, 3.78 + ch, cz, false, idx * 1.1);
    });

    // Warm Dynamic Candlelight
    const candleLight = new THREE.PointLight(0xffb85f, 3.0, 9.0, 1.5);
    candleLight.position.set(0, 4.75, 0.2);
    scene.add(candleLight);

    // Subtle Golden Sparklers flanking "23"
    const spOrigins = [new THREE.Vector3(-0.74, 4.62, -0.05), new THREE.Vector3(0.74, 4.62, -0.05)];
    spOrigins.forEach((p, idx) => {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.88, 8), antiqueBrass);
      stick.position.set(p.x, 4.2, p.z);
      stick.rotation.z = idx === 0 ? 0.12 : -0.12;
      scene.add(stick);
    });
    const spCount = 140;
    const spPos = new Float32Array(spCount * 3);
    const spVel = new Float32Array(spCount * 3);
    const spLife = new Float32Array(spCount);
    const resetSp = (i: number) => {
      const o = spOrigins[i % 2];
      spPos[i * 3] = o.x;
      spPos[i * 3 + 1] = o.y;
      spPos[i * 3 + 2] = o.z;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const spd = 0.4 + Math.random() * 1.1;
      spVel[i * 3] = Math.sin(ph) * Math.cos(th) * spd;
      spVel[i * 3 + 1] = Math.cos(ph) * spd * 0.8 + 0.35;
      spVel[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * spd;
      spLife[i] = Math.random() * 0.48;
    };
    for (let i = 0; i < spCount; i++) resetSp(i);
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const spMat = new THREE.PointsMaterial({
      map: sparkTex,
      color: 0xf4cf82,
      size: 0.14,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(spGeo, spMat));

    // Curling Extinguish Smoke
    const smCount = 64;
    const smPos = new Float32Array(smCount * 3);
    const smAge = new Float32Array(smCount);
    const resetSm = (i: number) => {
      const wp = wickPositions[i % wickPositions.length];
      smPos[i * 3] = wp.x + (Math.random() - 0.5) * 0.025;
      smPos[i * 3 + 1] = wp.y;
      smPos[i * 3 + 2] = wp.z + (Math.random() - 0.5) * 0.025;
      smAge[i] = Math.random() * 2.2;
    };
    for (let i = 0; i < smCount; i++) resetSm(i);
    const smGeo = new THREE.BufferGeometry();
    smGeo.setAttribute('position', new THREE.BufferAttribute(smPos, 3));
    const smMat = new THREE.PointsMaterial({
      map: smokeTex,
      color: 0xe6e0d6,
      size: 0.28,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    scene.add(new THREE.Points(smGeo, smMat));

    // Soft floating ambient golden dust motes
    const dustCount = 90;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 14;
      dustPos[i * 3 + 1] = 0.5 + Math.random() * 7;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    scene.add(
      new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({
          map: glowTex,
          color: 0xd9b87a,
          size: 0.09,
          transparent: true,
          opacity: 0.35,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || window.innerWidth;
      const nh = el.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let last = performance.now();
    let litAmt = litRef.current ? 1 : 0;
    let smokeFade = 0;
    let prevLit = litRef.current;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;

      const isLit = litRef.current;
      if (prevLit && !isLit) {
        smokeFade = 1.0;
        for (let i = 0; i < smCount; i++) resetSm(i);
      }
      prevLit = isLit;

      litAmt += ((isLit ? 1 : 0) - litAmt) * Math.min(1, dt * (isLit ? 6 : 10));
      const wind = blowIntensityRef.current;

      candleLight.intensity = litAmt * 3.1 * (0.9 + 0.1 * Math.sin(t * 11));
      flameMatList.forEach((fm) => {
        fm.uniforms.uTime.value = t;
        fm.uniforms.uWind.value = wind;
        fm.uniforms.uLit.value = litAmt;
      });
      halos.forEach((hl, i) => {
        (hl.material as THREE.SpriteMaterial).opacity = litAmt * (0.4 + 0.08 * Math.sin(t * 8 + i));
      });

      spMat.opacity = litAmt * 0.9;
      if (litAmt > 0.05) {
        for (let i = 0; i < spCount; i++) {
          spLife[i] += dt;
          if (spLife[i] > 0.48) resetSp(i);
          else {
            spVel[i * 3 + 1] -= 3.2 * dt;
            spPos[i * 3] += (spVel[i * 3] + wind * 2.1) * dt;
            spPos[i * 3 + 1] += spVel[i * 3 + 1] * dt;
            spPos[i * 3 + 2] += spVel[i * 3 + 2] * dt;
          }
        }
        (spGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      }

      if (!isLit && smokeFade > 0.01) {
        smokeFade = Math.max(0, smokeFade - dt * 0.16);
        smMat.opacity = smokeFade * 0.4;
        for (let i = 0; i < smCount; i++) {
          smAge[i] += dt;
          if (smAge[i] > 2.2) resetSm(i);
          else {
            smPos[i * 3] += Math.sin(t * 2.5 + i) * 0.1 * dt;
            smPos[i * 3 + 1] += 0.34 * dt;
          }
        }
        (smGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      } else {
        smMat.opacity = 0;
      }

      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [blowIntensityRef]);

  return <div ref={containerRef} className="w-full h-full touch-pan-y select-none" />;
};
