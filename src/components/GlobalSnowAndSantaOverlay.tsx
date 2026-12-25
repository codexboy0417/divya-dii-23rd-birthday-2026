import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface GlobalSnowAndSantaOverlayProps {
  unlockedStep: number;
}

const STEP_SECTION_IDS: Record<number, string> = {
  1: 'memories',
  2: 'letter',
  3: 'doctor',
  4: 'gift',
  5: 'wishes',
  6: 'campus',
};

function createRedGift(
  size: number,
  boxMat: THREE.Material,
  ribbonMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.84, size), boxMat);
  body.position.y = size * 0.42;
  g.add(body);

  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(size * 1.07, size * 0.2, size * 1.07),
    boxMat
  );
  lid.position.y = size * 0.86;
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

  const bowGeo = new THREE.TorusGeometry(size * 0.13, size * 0.036, 8, 14);
  const bowL = new THREE.Mesh(bowGeo, ribbonMat);
  bowL.position.set(-size * 0.11, size * 1.02, 0);
  bowL.rotation.set(0.35, 0.2, 0.55);
  g.add(bowL);

  const bowR = new THREE.Mesh(bowGeo, ribbonMat);
  bowR.position.set(size * 0.11, size * 1.02, 0);
  bowR.rotation.set(0.35, -0.2, -0.55);
  g.add(bowR);

  return g;
}

export const GlobalSnowAndSantaOverlay: React.FC<GlobalSnowAndSantaOverlayProps> = ({
  unlockedStep,
}) => {
  const snowCanvasRef = useRef<HTMLCanvasElement>(null);
  const santaStageRef = useRef<HTMLDivElement>(null);
  const unlockedStepRef = useRef(unlockedStep);
  unlockedStepRef.current = unlockedStep;

  // 1. Global Continuous 2D Snowfall across the entire viewport (every section)
  useEffect(() => {
    const canvas = snowCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const count = w < 640 ? 70 : 115;
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.5 + Math.random() * 3.0,
      vy: 26 + Math.random() * 44,
      vx: (Math.random() - 0.5) * 18,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.5,
    }));

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let last = performance.now();

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(t * 1.2 + f.phase) * 16) * dt;

        if (f.y > h + 8) {
          f.y = -8;
          f.x = Math.random() * w;
        }
        if (f.x > w + 8) f.x = -8;
        else if (f.x < -8) f.x = w + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
        ctx.shadowColor = 'rgba(224, 197, 143, 0.45)';
        ctx.shadowBlur = 4;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // 2. Document-space Walking 3D Santa — walks down the page on his own feet
  //    through unlocked chapters only (never enters locked chapters)
  const showLowerSanta = unlockedStep >= 1;

  useEffect(() => {
    if (!showLowerSanta) return;
    const el = santaStageRef.current;
    if (!el) return;

    let disposed = false;
    let w = el.clientWidth || window.innerWidth;
    let h = el.clientHeight || 320;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, w / Math.max(1, h), 0.1, 40);
    camera.position.set(0, 1.45, 7.2);
    camera.lookAt(0, 0.88, 0);

    scene.add(new THREE.HemisphereLight(0xfffaf2, 0x3c507d, 1.4));
    const key = new THREE.DirectionalLight(0xfff4e0, 2.0);
    key.position.set(4, 8, 6);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xe0c58f, 0.9);
    fill.position.set(-4, 3, 4);
    scene.add(fill);

    const redBoxMat = new THREE.MeshStandardMaterial({
      color: 0xc81e2b,
      roughness: 0.34,
      metalness: 0.08,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c373,
      roughness: 0.24,
      metalness: 0.78,
    });
    const sackMat = new THREE.MeshStandardMaterial({
      color: 0x6b3a24,
      roughness: 0.85,
    });

    const santaRig = new THREE.Group();
    scene.add(santaRig);

    const santaPivot = new THREE.Group();
    santaRig.add(santaPivot);

    // Santa's jhola (sack)
    const sackGroup = new THREE.Group();
    const pouch = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), sackMat);
    pouch.scale.set(1.05, 1.25, 0.92);
    pouch.position.y = 0.36;
    sackGroup.add(pouch);
    const cord = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 16), goldMat);
    cord.rotation.x = Math.PI / 2;
    cord.position.y = 0.68;
    sackGroup.add(cord);
    sackGroup.position.set(0.44, 0, -0.12);
    santaRig.add(sackGroup);

    const loader = new GLTFLoader();
    loader.load(
      `${import.meta.env.BASE_URL}models/santa_claus.glb`,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const rawBox = new THREE.Box3().setFromObject(model);
        const rawSize = rawBox.getSize(new THREE.Vector3());
        const mh = Math.max(rawSize.y, 0.001);
        model.scale.setScalar(1.65 / mh);
        model.updateMatrixWorld(true);
        const sb = new THREE.Box3().setFromObject(model);
        const c = sb.getCenter(new THREE.Vector3());
        model.position.x -= c.x;
        model.position.z -= c.z;
        model.position.y -= sb.min.y;
        santaPivot.add(model);
      },
      undefined,
      (err) => {
        if (!disposed) console.error('Walking Santa GLB error', err);
      }
    );

    // 4 tossed red gift boxes from Santa's jhola
    const tossed = Array.from({ length: 4 }, (_, i) => {
      const mesh = createRedGift(0.28, redBoxMat, goldMat);
      scene.add(mesh);
      return {
        mesh,
        phase: i / 4,
        startX: 0,
        startY: 0.7,
        targetX: (i - 1.5) * 1.2,
      };
    });

    const onResize = () => {
      if (!el) return;
      w = el.clientWidth || window.innerWidth;
      h = el.clientHeight || 320;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let last = performance.now();
    let docY = window.innerHeight * 0.92;
    let walkDirY = 1; // +1 walking down, -1 patrolling back up when at bottom
    const jholaWorld = new THREE.Vector3();

    const getUnlockedBounds = () => {
      const minY = window.innerHeight * 0.92;
      const step = unlockedStepRef.current;
      const lastId = STEP_SECTION_IDS[step];
      const secEl = lastId ? document.getElementById(lastId) : null;
      const maxY = secEl
        ? Math.max(minY + 120, secEl.offsetTop + secEl.offsetHeight - h - 24)
        : minY + 400;
      return { minY, maxY };
    };

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;

      // Move Santa smoothly down/up the document on his own feet within unlocked bounds
      const { minY, maxY } = getUnlockedBounds();
      const verticalSpeed = 68; // px per second independent of user scroll
      docY += walkDirY * verticalSpeed * dt;
      if (docY >= maxY) {
        docY = maxY;
        walkDirY = -1;
      } else if (docY <= minY) {
        docY = minY;
        walkDirY = 1;
      }
      el.style.transform = `translate3d(0, ${docY}px, 0)`;

      // Horizontal roaming across the screen width while walking down
      const aspect = w / Math.max(1, h);
      const halfSpan = Math.min(4.6, Math.max(1.3, aspect * 1.45));
      const walkAngle = t * 0.52;
      const sx = Math.sin(walkAngle) * halfSpan;
      const vx = Math.cos(walkAngle) * halfSpan;
      const facing = vx >= 0 ? Math.PI * 0.42 : -Math.PI * 0.42;

      santaRig.position.set(sx, 0, 0);
      santaRig.rotation.y += (facing - santaRig.rotation.y) * Math.min(1, dt * 8);

      const step = t * 7.8;
      santaPivot.position.y = Math.abs(Math.sin(step)) * 0.08;
      santaPivot.rotation.z = Math.sin(step * 0.5) * 0.06;
      sackGroup.position.y = Math.abs(Math.sin(step)) * 0.05;

      santaRig.updateMatrixWorld(true);
      jholaWorld.set(0.44, 0.72, -0.12).applyMatrix4(santaRig.matrixWorld);

      for (const fg of tossed) {
        const u = (t / 4.4 + fg.phase) % 1;
        if (u < 0.15) {
          const p = u / 0.15;
          fg.startX = jholaWorld.x;
          fg.startY = jholaWorld.y;
          fg.targetX = Math.max(
            -halfSpan,
            Math.min(halfSpan, fg.startX + (fg.phase > 0.5 ? 1.5 : -1.5))
          );
          fg.mesh.position.set(fg.startX, fg.startY + p * 0.3, 0.1);
          fg.mesh.scale.setScalar(0.35 + p * 0.65);
        } else if (u < 0.62) {
          const p = (u - 0.15) / 0.47;
          const x = fg.startX + (fg.targetX - fg.startX) * p;
          const y = (1 - p) * (fg.startY + 0.3) + Math.sin(p * Math.PI) * 1.55;
          fg.mesh.position.set(x, Math.max(0, y), 0.15);
          fg.mesh.rotation.x += 2.6 * dt;
          fg.mesh.rotation.y += 3.1 * dt;
          fg.mesh.scale.setScalar(1);
        } else if (u < 0.9) {
          const p = (u - 0.62) / 0.28;
          const bounce = p < 0.2 ? Math.sin((p / 0.2) * Math.PI) * 0.12 : 0;
          fg.mesh.position.set(fg.targetX, bounce, 0.15);
          fg.mesh.rotation.set(0, fg.phase * Math.PI * 2, 0);
          fg.mesh.scale.setScalar(1);
        } else {
          const p = (u - 0.9) / 0.1;
          fg.mesh.position.set(fg.targetX, 0, 0.15);
          fg.mesh.scale.setScalar(Math.max(0.01, 1 - p));
        }
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      redBoxMat.dispose();
      goldMat.dispose();
      sackMat.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m?.dispose());
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [showLowerSanta]);

  return (
    <>
      {/* Snowfall in background across all sections (behind z-10 cards & text) */}
      <canvas
        ref={snowCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[6]"
      />

      {/* Document-space Walking 3D Santa moving smoothly down unlocked levels */}
      {showLowerSanta && (
        <div
          ref={santaStageRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 z-[5] h-[280px] sm:h-[320px] will-change-transform"
        />
      )}
    </>
  );
};
