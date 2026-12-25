import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createProceduralTextures } from './textures';
import { buildBirthdayCakeScene, CakeSceneController } from './cakeBuilder';
import { buildSantaAndSky, SkyController } from './santaAndSky';
import { buildMemoryArc3D, MemoryArcRefs } from './memoryArc3D';
import type { MemoryItem } from '../data/memories';

export type CameraPreset = 'hero' | 'candles' | 'keepsakes' | 'slice';

interface BirthdayStageProps {
  plaqueText: string;
  memories: MemoryItem[];
  candlesLit: boolean;
  celebrating: boolean;
  blowIntensityRef: React.MutableRefObject<number>;
  cakeCut: boolean;
  giftOpened: boolean;
  cameraPreset: CameraPreset;
  santaTriggerCounter: number;
  fireworkTriggerCounter: number;
  wishStarCounter: number;
  onSelectProp: (propId: 'santa-gift' | 'medical' | 'cake') => void;
}

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [0.0, 3.85, 10.35], target: [0.0, 1.48, 0.0] },
  candles: { pos: [0.35, 4.75, 4.15], target: [0.0, 4.05, 0.0] },
  keepsakes: { pos: [0.2, 2.4, 6.2], target: [0.0, 0.85, 0.9] },
  slice: { pos: [3.1, 2.7, 5.9], target: [0.85, 1.35, 0.75] },
};

export const BirthdayStage: React.FC<BirthdayStageProps> = ({
  plaqueText,
  memories,
  candlesLit,
  celebrating,
  blowIntensityRef,
  cakeCut,
  giftOpened,
  cameraPreset,
  santaTriggerCounter,
  fireworkTriggerCounter,
  wishStarCounter,
  onSelectProp,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    candlesLit,
    celebrating,
    cakeCut,
    giftOpened,
  });
  stateRef.current = { candlesLit, celebrating, cakeCut, giftOpened };

  const onSelectPropRef = useRef(onSelectProp);
  onSelectPropRef.current = onSelectProp;

  const controllersRef = useRef<{
    cake?: CakeSceneController;
    sky?: SkyController;
    memoryArc?: MemoryArcRefs;
    desiredCamPos: THREE.Vector3;
    desiredTarget: THREE.Vector3;
    isAnimatingCam: boolean;
  }>({
    desiredCamPos: new THREE.Vector3(...CAMERA_PRESETS.hero.pos),
    desiredTarget: new THREE.Vector3(...CAMERA_PRESETS.hero.target),
    isAnimatingCam: false,
  });

  // Update 3D Memory Arc whenever photos change
  useEffect(() => {
    controllersRef.current.memoryArc?.setMemories(memories);
  }, [memories]);

  // Smooth camera preset transition
  useEffect(() => {
    const p = CAMERA_PRESETS[cameraPreset];
    controllersRef.current.desiredCamPos.set(...p.pos);
    controllersRef.current.desiredTarget.set(...p.target);
    controllersRef.current.isAnimatingCam = true;
  }, [cameraPreset]);

  // React to candle state transitions for smoke & victory flyby
  const prevLitRef = useRef(candlesLit);
  useEffect(() => {
    if (prevLitRef.current && !candlesLit) {
      controllersRef.current.cake?.setLitState(false);
      controllersRef.current.sky?.triggerVictoryFlyby();
    } else if (!prevLitRef.current && candlesLit) {
      controllersRef.current.cake?.setLitState(true);
    }
    prevLitRef.current = candlesLit;
  }, [candlesLit]);

  // React to wish stars
  useEffect(() => {
    if (wishStarCounter > 0) {
      controllersRef.current.sky?.addWishStar();
      controllersRef.current.sky?.launchFireworkBurst(
        (Math.random() - 0.5) * 8,
        6.5,
        -11
      );
    }
  }, [wishStarCounter]);

  // React to Santa flyby & Firework triggers
  useEffect(() => {
    if (santaTriggerCounter > 0) {
      controllersRef.current.sky?.triggerVictoryFlyby();
    }
  }, [santaTriggerCounter]);

  useEffect(() => {
    if (fireworkTriggerCounter > 0) {
      controllersRef.current.sky?.launchFireworkBurst(-3.8, 6.6, -10.5);
      controllersRef.current.sky?.launchFireworkBurst(3.8, 7.0, -11.0);
    }
  }, [fireworkTriggerCounter]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Luxury Studio PMREM Environment Reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.58;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 13.5;
    controls.minPolarAngle = 0.28;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    const onControlStart = () => {
      controllersRef.current.isAnimatingCam = false;
    };
    controls.addEventListener('start', onControlStart);

    // Three-Point Editorial Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xcddaff, 0x3b271c, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.SpotLight(0xfff1dc, 55, 28, Math.PI * 0.28, 0.45, 1.3);
    keyLight.position.set(5.2, 8.8, 6.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88b4ff, 1.15);
    rimLight.position.set(-6.0, 5.5, -5.5);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight(0xe8c476, 1.8, 16);
    warmFill.position.set(-4.5, 2.5, 4.5);
    scene.add(warmFill);

    // Build Procedural PBR Textures + 3D Cake + Sky/Santa + 3D Panoramic Memory Arc
    const textures = createProceduralTextures(plaqueText);
    const cakeCtrl = buildBirthdayCakeScene(textures);
    const skyCtrl = buildSantaAndSky(textures);
    const memoryArcCtrl = buildMemoryArc3D();
    memoryArcCtrl.setMemories(memories);

    scene.add(cakeCtrl.root);
    scene.add(skyCtrl.root);
    scene.add(memoryArcCtrl.root);

    controllersRef.current.cake = cakeCtrl;
    controllersRef.current.sky = skyCtrl;
    controllersRef.current.memoryArc = memoryArcCtrl;

    // Raycasting for Interactive Props
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const getHitCategory = (
      clientX: number,
      clientY: number
    ): 'santa-gift' | 'medical' | 'cake' | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const { giftBox, stethoscope, cakeBody, cakeSlice } = cakeCtrl.targets;
      const hits = raycaster.intersectObjects(
        [giftBox, stethoscope, cakeBody, cakeSlice],
        true
      );
      if (hits.length === 0) return null;

      let obj: THREE.Object3D | null = hits[0].object;
      while (obj) {
        if (obj === giftBox) return 'santa-gift';
        if (obj === stethoscope) return 'medical';
        if (obj === cakeSlice || obj === cakeBody) return 'cake';
        obj = obj.parent;
      }
      return null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      const hit = getHitCategory(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 6) return;

      const hit = getHitCategory(e.clientX, e.clientY);
      if (hit) onSelectPropRef.current(hit);
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 60fps Animation Loop
    let rafId = 0;
    let lastTime = performance.now();
    let litAmount = stateRef.current.candlesLit ? 1 : 0;
    let sliceProgress = stateRef.current.cakeCut ? 1 : 0;
    let giftProgress = stateRef.current.giftOpened ? 1 : 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = now / 1000;

      const s = stateRef.current;
      const targetLit = s.candlesLit ? 1 : 0;
      litAmount += (targetLit - litAmount) * Math.min(1, dt * (s.candlesLit ? 6 : 11));

      const targetSlice = s.cakeCut ? 1 : 0;
      sliceProgress += (targetSlice - sliceProgress) * Math.min(1, dt * 3.8);

      const targetGift = s.giftOpened ? 1 : 0;
      giftProgress += (targetGift - giftProgress) * Math.min(1, dt * 4.5);

      if (controllersRef.current.isAnimatingCam) {
        camera.position.lerp(controllersRef.current.desiredCamPos, Math.min(1, dt * 3.5));
        controls.target.lerp(controllersRef.current.desiredTarget, Math.min(1, dt * 3.5));
        if (
          camera.position.distanceTo(controllersRef.current.desiredCamPos) < 0.04 &&
          controls.target.distanceTo(controllersRef.current.desiredTarget) < 0.04
        ) {
          controllersRef.current.isAnimatingCam = false;
        }
      }

      controls.update();
      cakeCtrl.update(
        elapsed,
        dt,
        blowIntensityRef.current,
        litAmount,
        sliceProgress,
        giftProgress
      );
      skyCtrl.update(elapsed, dt, s.celebrating);
      memoryArcCtrl.update(elapsed);

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      cakeCtrl.dispose();
      skyCtrl.dispose();
      textures.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [plaqueText]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-10 w-full h-full touch-none select-none"
      aria-label="Interactive 3D Birthday Cake Stage for Divya Dii"
    />
  );
};
