import * as THREE from 'three';
import type { MemoryItem } from '../data/memories';

export interface MemoryArcRefs {
  root: THREE.Group;
  setMemories: (items: MemoryItem[]) => void;
  update: (elapsed: number) => void;
}

/**
 * Renders a photo into a luxury gold-bordered gallery card canvas with zero face-cropping:
 * blurred darkened cover-fill backdrop + sharp centered uncropped foreground photo.
 */
function createFramedCanvasTexture(
  src: string,
  caption: string
): Promise<THREE.CanvasTexture> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#0F1629';
    ctx.fillRect(0, 0, 512, 640);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.fillStyle = '#101627';
      ctx.fillRect(0, 0, 512, 640);

      // Subtle gold inner border
      ctx.strokeStyle = 'rgba(232, 196, 118, 0.52)';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, 492, 620);

      const boxX = 24;
      const boxY = 24;
      const boxW = 464;
      const boxH = 518;

      const imgRatio = img.width / Math.max(1, img.height);
      const boxRatio = boxW / boxH;

      // 1. Blurred ambient photo mat backdrop inside the window
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 10);
      ctx.clip();

      let covW = boxW;
      let covH = boxH;
      let covX = boxX;
      let covY = boxY;
      if (imgRatio > boxRatio) {
        covW = boxH * imgRatio;
        covX = boxX - (covW - boxW) / 2;
      } else {
        covH = boxW / imgRatio;
        covY = boxY - (covH - boxH) / 2;
      }
      ctx.filter = 'blur(16px) brightness(0.45)';
      ctx.drawImage(img, covX - 10, covY - 10, covW + 20, covH + 20);
      ctx.filter = 'none';

      // 2. Crisp uncropped (contain) or gentle upper-centered fit
      let drawW = boxW;
      let drawH = boxH;
      let drawX = boxX;
      let drawY = boxY;
      if (imgRatio > boxRatio) {
        drawW = boxW;
        drawH = boxW / imgRatio;
        drawY = boxY + (boxH - drawH) / 2;
      } else {
        drawH = boxH;
        drawW = boxH * imgRatio;
        drawX = boxX + (boxW - drawW) / 2;
      }
      ctx.drawImage(img, drawX, drawY, drawW, drawH);

      // Subtle warm bottom vignette
      const vig = ctx.createLinearGradient(0, boxY + boxH - 70, 0, boxY + boxH);
      vig.addColorStop(0, 'rgba(10, 14, 26, 0)');
      vig.addColorStop(1, 'rgba(10, 14, 26, 0.5)');
      ctx.fillStyle = vig;
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.restore();

      // Caption strip at bottom
      ctx.fillStyle = '#F3E7D8';
      ctx.font = '600 21px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const trimmed = caption.length > 32 ? `${caption.slice(0, 30)}…` : caption;
      ctx.fillText(trimmed, 256, 585);

      tex.needsUpdate = true;
      resolve(tex);
    };
    img.onerror = () => {
      resolve(tex);
    };
    img.src = src;
  });
}

interface FrameNode {
  group: THREE.Group;
  baseAngle: number;
  radius: number;
  baseY: number;
  phase: number;
  material: THREE.MeshBasicMaterial;
  bezelMaterial: THREE.MeshStandardMaterial;
  swapFade: number; // 1 = visible, fades down/up during photo swap
}

export function buildMemoryArc3D(): MemoryArcRefs {
  const root = new THREE.Group();
  const frameNodes: FrameNode[] = [];

  const backMat = new THREE.MeshStandardMaterial({
    color: 0x0b1020,
    roughness: 0.8,
  });

  const slotCount = 8;
  for (let i = 0; i < slotCount; i++) {
    const group = new THREE.Group();

    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0xdcb463,
      metalness: 0.85,
      roughness: 0.28,
      emissive: 0x2b1d07,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 1,
    });

    const frameBacking = new THREE.Mesh(
      new THREE.BoxGeometry(1.88, 2.34, 0.05),
      bezelMat
    );
    const backPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 2.26),
      backMat
    );
    backPlate.position.z = -0.028;
    backPlate.rotation.y = Math.PI;

    const photoMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
    });
    const photoPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.78, 2.24),
      photoMat
    );
    photoPlane.position.z = 0.028;

    group.add(frameBacking, backPlate, photoPlane);
    root.add(group);

    // Distribute across wide left & right wings so center behind "23" candles remains clean
    const side = i % 2 === 0 ? -1 : 1;
    const laneIdx = Math.floor(i / 2); // 0..3 per side
    const baseAngle = side * (0.48 + laneIdx * 0.24);
    const radius = 10.6 + (laneIdx % 2) * 1.35;
    const baseY = laneIdx % 2 === 0 ? 3.55 : 2.15;

    frameNodes.push({
      group,
      baseAngle,
      radius,
      baseY,
      phase: i * 1.15,
      material: photoMat,
      bezelMaterial: bezelMat,
      swapFade: 1,
    });
  }

  let allMemories: MemoryItem[] = [];
  let nextPhotoCursor = 0;
  let generationId = 0;
  let nextSwapAt = 4.2;
  let swapSlotCursor = 0;
  let swappingSlot: number | null = null;
  let swapPhase: 'out' | 'in' = 'out';

  const loadSlotMemory = (slotIdx: number, mem: MemoryItem, gen: number) => {
    const node = frameNodes[slotIdx];
    void createFramedCanvasTexture(mem.src, mem.caption).then((tex) => {
      if (gen !== generationId) {
        tex.dispose();
        return;
      }
      if (node.material.map) node.material.map.dispose();
      node.material.map = tex;
      node.material.needsUpdate = true;
    });
  };

  const setMemories = (items: MemoryItem[]) => {
    allMemories = items;
    if (items.length === 0) return;
    const currentGen = ++generationId;

    frameNodes.forEach((_, idx) => {
      loadSlotMemory(idx, items[idx % items.length], currentGen);
    });
    nextPhotoCursor = slotCount % items.length;
  };

  const update = (elapsed: number) => {
    // Staggered continuous background cycling through ALL 40+ memories!
    if (allMemories.length > slotCount) {
      if (swappingSlot === null && elapsed >= nextSwapAt) {
        swappingSlot = swapSlotCursor;
        swapPhase = 'out';
      }

      if (swappingSlot !== null) {
        const node = frameNodes[swappingSlot];
        if (swapPhase === 'out') {
          node.swapFade = Math.max(0, node.swapFade - 0.045);
          if (node.swapFade <= 0.02) {
            const nextMem = allMemories[nextPhotoCursor % allMemories.length];
            nextPhotoCursor = (nextPhotoCursor + 1) % allMemories.length;
            loadSlotMemory(swappingSlot, nextMem, generationId);
            swapPhase = 'in';
          }
        } else {
          node.swapFade = Math.min(1, node.swapFade + 0.045);
          if (node.swapFade >= 0.99) {
            node.swapFade = 1;
            swapSlotCursor = (swapSlotCursor + 1) % slotCount;
            swappingSlot = null;
            nextSwapAt = elapsed + 2.6;
          }
        }
      }
    }

    frameNodes.forEach((node, idx) => {
      const angle =
        node.baseAngle + Math.sin(elapsed * 0.14 + node.phase) * 0.08;

      const x = Math.sin(angle) * node.radius;
      const z = -Math.cos(angle) * node.radius + 0.8;
      const y = node.baseY + Math.sin(elapsed * 0.7 + idx) * 0.22;

      node.group.position.set(x, y, z);
      node.group.lookAt(0, 2.5, 4.0);

      const edgeDist = Math.abs(angle) / 1.45;
      const baseFade = THREE.MathUtils.clamp(1.0 - Math.pow(edgeDist, 4.0), 0.35, 0.92);
      const finalOpacity = baseFade * node.swapFade;
      node.material.opacity = finalOpacity;
      node.bezelMaterial.opacity = Math.max(0.15, node.swapFade);
    });
  };

  return {
    root,
    setMemories,
    update,
  };
}
