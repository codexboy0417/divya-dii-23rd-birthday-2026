import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createSantaSnowGifts } from './santaSnowGifts';

interface GlbCakeHeroProps {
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
    float h = clamp(pos.y / 0.30, 0.0, 1.0);
    vHeight = h;

    float sway = sin(uTime * 7.2 + uPhase + h * 3.0) * (0.01 + uWind * 0.05);
    float tilt = uWind * 0.28 * h * h;
    pos.x += sway + tilt;
    pos.z += cos(uTime * 5.6 + uPhase) * 0.008 - tilt * 0.25;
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
    float core = smoothstep(0.92, 0.0, abs(vUv.x - 0.5) * 2.0);
    vec3 blueBase = vec3(0.18, 0.48, 0.98);
    vec3 hotCore = vec3(1.0, 0.97, 0.86);
    vec3 amber = vec3(1.0, 0.60, 0.12);
    vec3 tip = vec3(0.92, 0.28, 0.04);

    vec3 col = mix(blueBase, hotCore, smoothstep(0.04, 0.26, vHeight));
    col = mix(col, amber, smoothstep(0.30, 0.72, vHeight));
    col = mix(col, tip, smoothstep(0.75, 0.99, vHeight));
    col = mix(col, hotCore * 1.35, core * smoothstep(0.85, 0.15, vHeight) * 0.5);

    float flicker = 0.92 + 0.08 * sin(uTime * 14.0 + uPhase);
    float alpha = smoothstep(1.0, 0.08, vHeight) * smoothstep(0.0, 0.12, vHeight) * uLit * flicker;
    gl_FragColor = vec4(col * 1.35, clamp(alpha, 0.0, 1.0));
  }
`;

function createSoftSprite(inner: string, outer: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function createTeardropGeo(scale = 1): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const y = t * 0.30 * scale;
    const r = Math.sin(Math.pow(t, 0.65) * Math.PI) * 0.052 * (1 - t * 0.35) * scale;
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

export const GlbCakeHero: React.FC<GlbCakeHeroProps> = ({
  candlesLit,
  blowIntensityRef,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const litRef = useRef(candlesLit);
  litRef.current = candlesLit;
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let disposed = false;

    const w = el.clientWidth || window.innerWidth;
    const h = el.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.65;

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 80);
    camera.position.set(0, 3.85, 9.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.8, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.45;
    controls.minPolarAngle = 0.45;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.update();
    // OrbitControls sets touchAction = 'none'; allow vertical page scroll on mobile
    renderer.domElement.style.touchAction = 'pan-y';

    // Bright Sunlit Studio Lighting (Warm Daylight + Soft Shadow Fill)
    scene.add(new THREE.HemisphereLight(0xfffaf2, 0xe8d9c8, 1.15));

    const sunKey = new THREE.DirectionalLight(0xfff4e0, 2.2);
    sunKey.position.set(5.5, 9.5, 6.2);
    sunKey.castShadow = true;
    sunKey.shadow.mapSize.set(1024, 1024);
    sunKey.shadow.camera.near = 1;
    sunKey.shadow.camera.far = 26;
    sunKey.shadow.camera.left = -5;
    sunKey.shadow.camera.right = 5;
    sunKey.shadow.camera.top = 5;
    sunKey.shadow.camera.bottom = -5;
    sunKey.shadow.bias = -0.0005;
    sunKey.shadow.radius = 4;
    scene.add(sunKey);

    const softFill = new THREE.DirectionalLight(0xf6e6e2, 0.9);
    softFill.position.set(-5.0, 4.0, 4.5);
    scene.add(softFill);

    const rimLight = new THREE.DirectionalLight(0xfff7eb, 1.1);
    rimLight.position.set(0, 6.0, -6.5);
    scene.add(rimLight);

    // Subtle Soft Studio Ground Plane receiving crisp sunlight shadow
    const shadowCatcher = new THREE.Mesh(
      new THREE.CircleGeometry(7.5, 64),
      new THREE.ShadowMaterial({ opacity: 0.32, color: 0x060c1c })
    );
    shadowCatcher.rotation.x = -Math.PI / 2;
    shadowCatcher.position.y = 0.0;
    shadowCatcher.receiveShadow = true;
    scene.add(shadowCatcher);

    const santaSnow = createSantaSnowGifts(
      scene,
      `${import.meta.env.BASE_URL}models/santa_claus.glb`,
      () => disposed
    );

    // Subtle minimalist brushed-gold & cream cake pedestal disc
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xcfa44e,
      metalness: 0.9,
      roughness: 0.22,
    });
    const creamPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.08, 0.12, 64),
      new THREE.MeshPhysicalMaterial({
        color: 0xfbf7f2,
        roughness: 0.18,
        clearcoat: 0.65,
      })
    );
    creamPedestal.position.y = 0.06;
    creamPedestal.receiveShadow = true;
    creamPedestal.castShadow = true;
    scene.add(creamPedestal);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.14, 0.02, 12, 64), goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.115;
    scene.add(rim);

    // Flame & particle state arrays
    const flameMats: THREE.ShaderMaterial[] = [];
    const halos: THREE.Sprite[] = [];
    const wickPositions: THREE.Vector3[] = [];
    const glowTex = createSoftSprite('rgba(255,210,120,0.68)', 'rgba(255,150,40,0)');
    const smokeTex = createSoftSprite('rgba(160,152,146,0.42)', 'rgba(220,215,210,0)');
    const sparkTex = createSoftSprite('rgba(255,244,196,0.95)', 'rgba(218,164,66,0)');

    const candleLight = new THREE.PointLight(0xffb554, 1.4, 7.0, 1.5);
    candleLight.position.set(0, 3.6, 0.2);
    scene.add(candleLight);

    const spCount = 180;
    const spPos = new Float32Array(spCount * 3);
    const spVel = new Float32Array(spCount * 3);
    const spLife = new Float32Array(spCount);
    const spOrigins: THREE.Vector3[] = [];
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const spMat = new THREE.PointsMaterial({
      map: sparkTex,
      color: 0xe6ac3c,
      size: 0.18,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sparkPoints = new THREE.Points(spGeo, spMat);
    scene.add(sparkPoints);

    const smCount = 72;
    const smPos = new Float32Array(smCount * 3);
    const smAge = new Float32Array(smCount);
    const smGeo = new THREE.BufferGeometry();
    smGeo.setAttribute('position', new THREE.BufferAttribute(smPos, 3));
    const smMat = new THREE.PointsMaterial({
      map: smokeTex,
      color: 0x9b928b,
      size: 0.34,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const smokePoints = new THREE.Points(smGeo, smMat);
    scene.add(smokePoints);

    const resetSpark = (i: number) => {
      if (spOrigins.length === 0) return;
      const o = spOrigins[i % spOrigins.length];
      spPos[i * 3] = o.x;
      spPos[i * 3 + 1] = o.y;
      spPos[i * 3 + 2] = o.z;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const spd = 0.45 + Math.random() * 1.15;
      spVel[i * 3] = Math.sin(ph) * Math.cos(th) * spd;
      spVel[i * 3 + 1] = Math.cos(ph) * spd * 0.8 + 0.42;
      spVel[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * spd;
      spLife[i] = Math.random() * 0.5;
    };

    const resetSmoke = (i: number) => {
      if (wickPositions.length === 0) return;
      const wp = wickPositions[i % wickPositions.length];
      smPos[i * 3] = wp.x + (Math.random() - 0.5) * 0.03;
      smPos[i * 3 + 1] = wp.y;
      smPos[i * 3 + 2] = wp.z + (Math.random() - 0.5) * 0.03;
      smAge[i] = Math.random() * 2.1;
    };

    // Mount candles & sparklers onto exact detected GLB top surface
    const mountCandlesAtTop = (topY: number) => {
      const candlesGroup = new THREE.Group();
      const flameGeo = createTeardropGeo(1.0);
      const wickMat = new THREE.MeshStandardMaterial({ color: 0x1a1412 });
      const waxMat = new THREE.MeshStandardMaterial({ color: 0xfff8ef, roughness: 0.4 });

      const addFlame = (x: number, y: number, z: number, big: boolean, phase: number) => {
        const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.075, 8), wickMat);
        wick.position.set(x, y + 0.036, z);
        candlesGroup.add(wick);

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
        mesh.position.set(x, y + 0.068, z);
        mesh.scale.setScalar(big ? 1.12 : 0.94);
        candlesGroup.add(mesh);
        flameMats.push(fm);

        const halo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: 0xffc86b,
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        halo.position.set(x, y + 0.18, z);
        halo.scale.set(big ? 0.58 : 0.44, big ? 0.68 : 0.52, 1);
        candlesGroup.add(halo);
        halos.push(halo);

        wickPositions.push(new THREE.Vector3(x, y + 0.09, z));
      };

      // Sculpted Gold "2" and "3" Centerpiece Candles
      const ext: THREE.ExtrudeGeometryOptions = {
        depth: 0.065,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.015,
        bevelSegments: 4,
      };
      const baseH = topY + 0.18;

      const pin2 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.011, 0.35, 8), goldMat);
      pin2.position.set(-0.22, topY + 0.06, 0);
      candlesGroup.add(pin2);

      const g2 = new THREE.ExtrudeGeometry(createNum2(), ext);
      g2.center();
      const m2 = new THREE.Mesh(g2, goldMat);
      m2.scale.setScalar(1.38);
      m2.position.set(-0.22, baseH + 0.35, 0);
      m2.castShadow = true;
      candlesGroup.add(m2);
      addFlame(-0.22, baseH + 0.72, 0, true, 0.5);

      const pin3 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.011, 0.35, 8), goldMat);
      pin3.position.set(0.22, topY + 0.06, 0);
      candlesGroup.add(pin3);

      const g3 = new THREE.ExtrudeGeometry(createNum3(), ext);
      g3.center();
      const m3 = new THREE.Mesh(g3, goldMat);
      m3.scale.setScalar(1.38);
      m3.position.set(0.22, baseH + 0.35, 0);
      m3.castShadow = true;
      candlesGroup.add(m3);
      addFlame(0.22, baseH + 0.72, 0, true, 1.9);

      // 4 Slender Ivory & Brass Candlesticks flanking "23"
      const stickAngles = [0.65, 2.35, 3.85, 5.55];
      stickAngles.forEach((ang, idx) => {
        const cx = Math.sin(ang) * 0.68;
        const cz = Math.cos(ang) * 0.68;
        const ch = 0.62 + (idx % 2) * 0.14;
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, ch, 14), waxMat);
        stick.position.set(cx, topY - 0.1 + ch * 0.5, cz);
        stick.castShadow = true;
        candlesGroup.add(stick);

        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.05, 12), goldMat);
        collar.position.set(cx, topY - 0.05, cz);
        candlesGroup.add(collar);

        addFlame(cx, topY - 0.1 + ch, cz, false, idx * 1.25);
      });

      // 2 Golden Sparkler Sticks
      spOrigins.length = 0;
      [-0.86, 0.86].forEach((sx, idx) => {
        const tilt = idx === 0 ? 0.14 : -0.14;
        const spStick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.05, 8), goldMat);
        spStick.position.set(sx, topY + 0.36, -0.08);
        spStick.rotation.z = tilt;
        candlesGroup.add(spStick);
        spOrigins.push(new THREE.Vector3(sx + (idx === 0 ? -0.07 : 0.07), topY + 0.88, -0.08));
      });
      for (let i = 0; i < spCount; i++) resetSpark(i);
      for (let i = 0; i < smCount; i++) resetSmoke(i);

      candleLight.position.set(0, baseH + 0.9, 0.25);
      scene.add(candlesGroup);
    };

    // Load User's Real GLB Cake Model!
    const loader = new GLTFLoader();
    const modelUrl = `${import.meta.env.BASE_URL}models/cake.glb`;
    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;

        // Upgrade GLB PBR materials for sunlit photorealistic polish
        model.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          obj.castShadow = true;
          obj.receiveShadow = true;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!(m instanceof THREE.MeshStandardMaterial)) return;
            const n = (m.name || '').toLowerCase();
            if (n.includes('gold')) {
              m.metalness = 0.92;
              m.roughness = 0.22;
            } else if (n.includes('choco')) {
              m.roughness = 0.18;
              m.metalness = 0.04;
            } else if (n.includes('sugar') || n.includes('white')) {
              m.roughness = 0.55;
            } else if (n.includes('pink')) {
              m.roughness = 0.48;
            }
          });
        });

        // Normalize scale & ground exact bottom onto pedestal surface (y = 0.12)
        const rawBox = new THREE.Box3().setFromObject(model);
        const rawSize = rawBox.getSize(new THREE.Vector3());
        const horiz = Math.max(rawSize.x, rawSize.z, 0.001);
        const targetWidth = 3.75;
        const scale = targetWidth / horiz;
        model.scale.setScalar(scale);

        model.updateMatrixWorld(true);
        const scaledBox = new THREE.Box3().setFromObject(model);
        const center = scaledBox.getCenter(new THREE.Vector3());
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= scaledBox.min.y - 0.12;
        scene.add(model);

        model.updateMatrixWorld(true);
        const finalBox = new THREE.Box3().setFromObject(model);

        // Raycast downward near center to seat candlesticks onto actual frosting height
        const raycaster = new THREE.Raycaster();
        let bestTopY = finalBox.max.y * 0.72;
        const hitsCenter: number[] = [];
        const offsets = [
          [0, 0],
          [0.25, 0],
          [-0.25, 0],
          [0, 0.25],
          [0, -0.25],
        ];
        for (const [ox, oz] of offsets) {
          raycaster.set(new THREE.Vector3(ox, finalBox.max.y + 1.0, oz), new THREE.Vector3(0, -1, 0));
          const hits = raycaster.intersectObject(model, true);
          if (hits.length > 0) hitsCenter.push(hits[0].point.y);
        }
        if (hitsCenter.length > 0) {
          hitsCenter.sort((a, b) => a - b);
          bestTopY = hitsCenter[Math.floor(hitsCenter.length * 0.5)];
        }

        mountCandlesAtTop(bestTopY);
        const totalMaxY = Math.max(finalBox.max.y, bestTopY + 1.55);
        const midY = totalMaxY * 0.46;
        const halfFovRad = THREE.MathUtils.degToRad(camera.fov * 0.5);
        const tanHalf = Math.tan(halfFovRad);

        const fitCamera = () => {
          const cw = el.clientWidth || window.innerWidth;
          const ch = el.clientHeight || window.innerHeight;
          const aspect = cw / Math.max(1, ch);
          const safeTan = tanHalf * 0.80;
          const distUp = (totalMaxY - midY) / safeTan;
          const distDown = (midY + 3.05 * 0.24) / safeTan + 3.05;
          const distX = (aspect < 0.85 ? 3.35 : 2.75) / (safeTan * Math.max(0.42, aspect));
          const dist = Math.max(distUp, distDown, distX, 12.6);
          controls.target.set(0, midY, 0);
          camera.position.set(0, midY + dist * 0.20, dist);
          controls.update();
        };

        fitCameraRef = fitCamera;
        fitCamera();
        setLoading(false);
      },
      undefined,
      (err) => {
        if (disposed) return;
        console.error('Failed to load cake.glb', err);
        setLoadError(true);
        setLoading(false);
      }
    );

    let fitCameraRef: (() => void) | null = null;
    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || window.innerWidth;
      const nh = el.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      fitCameraRef?.();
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
        for (let i = 0; i < smCount; i++) resetSmoke(i);
      }
      prevLit = isLit;

      litAmt += ((isLit ? 1 : 0) - litAmt) * Math.min(1, dt * (isLit ? 6 : 10));
      const wind = blowIntensityRef.current;

      candleLight.intensity = litAmt * 1.65 * (0.9 + 0.1 * Math.sin(t * 11));
      flameMats.forEach((fm) => {
        fm.uniforms.uTime.value = t;
        fm.uniforms.uWind.value = wind;
        fm.uniforms.uLit.value = litAmt;
      });
      halos.forEach((hl, i) => {
        (hl.material as THREE.SpriteMaterial).opacity = litAmt * (0.45 + 0.08 * Math.sin(t * 8 + i));
      });

      spMat.opacity = spOrigins.length > 0 ? litAmt * 0.92 : 0;
      if (litAmt > 0.05 && spOrigins.length > 0) {
        for (let i = 0; i < spCount; i++) {
          spLife[i] += dt;
          if (spLife[i] > 0.5) resetSpark(i);
          else {
            spVel[i * 3 + 1] -= 3.3 * dt;
            spPos[i * 3] += (spVel[i * 3] + wind * 2.2) * dt;
            spPos[i * 3 + 1] += spVel[i * 3 + 1] * dt;
            spPos[i * 3 + 2] += spVel[i * 3 + 2] * dt;
          }
        }
        (spGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      }

      if (!isLit && smokeFade > 0.01 && wickPositions.length > 0) {
        smokeFade = Math.max(0, smokeFade - dt * 0.16);
        smMat.opacity = smokeFade * 0.45;
        for (let i = 0; i < smCount; i++) {
          smAge[i] += dt;
          if (smAge[i] > 2.1) resetSmoke(i);
          else {
            smPos[i * 3] += Math.sin(t * 2.4 + i) * 0.1 * dt;
            smPos[i * 3 + 1] += 0.36 * dt;
          }
        }
        (smGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      } else {
        smMat.opacity = 0;
      }

      const isMobile = (el.clientWidth || window.innerWidth) < 640;
      santaSnow.update(dt, t, isMobile);

      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      santaSnow.dispose();
      glowTex.dispose();
      smokeTex.dispose();
      sparkTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Sprite) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            if ('map' in m && m.map instanceof THREE.Texture) m.map.dispose();
            m.dispose();
          });
        }
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [blowIntensityRef]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full touch-pan-y select-none" />
      {loading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="rounded-full border border-[#C49A48]/35 bg-[#FCF8F2]/90 px-5 py-2 text-xs uppercase tracking-[0.2em] text-[#6F6157] shadow-sm">
            Loading 3D Cake…
          </div>
        </div>
      )}
      {loadError && !loading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6">
          <div className="rounded-2xl border border-[#E0C58F] bg-[#F5F0E9]/95 px-5 py-3 text-center text-xs text-[#112250] shadow-md">
            3D cake model could not be loaded. You can still blow out the birthday wish below!
          </div>
        </div>
      )}
    </div>
  );
};
