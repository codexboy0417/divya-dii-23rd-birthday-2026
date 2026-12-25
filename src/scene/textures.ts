import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export interface ProceduralTextureSet {
  buttercreamColor: THREE.CanvasTexture;
  buttercreamBump: THREE.CanvasTexture;
  vanillaBeanColor: THREE.CanvasTexture;
  quiltedBump: THREE.CanvasTexture;
  marbleColor: THREE.CanvasTexture;
  brushedMetalRoughness: THREE.CanvasTexture;
  velvetBump: THREE.CanvasTexture;
  woodColor: THREE.CanvasTexture;
  woodRoughness: THREE.CanvasTexture;
  plaqueTexture: THREE.CanvasTexture;
  spongeCutTexture: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  sparkSprite: THREE.CanvasTexture;
  smokeSprite: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(plaqueTitle = 'DIVYA • 23'): ProceduralTextureSet {
  const created: THREE.Texture[] = [];
  const register = (tex: THREE.CanvasTexture, srgb = false, repeatX = 1, repeatY = 1) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    created.push(tex);
    return tex;
  };

  // 1. Combed Buttercream Bump + Subtle Cream Variation
  const [bcColCanvas, bcColCtx] = createCanvas(512, 256);
  bcColCtx.fillStyle = '#FAF2E6';
  bcColCtx.fillRect(0, 0, 512, 256);

  const [bcBumpCanvas, bcBumpCtx] = createCanvas(512, 256);
  bcBumpCtx.fillStyle = '#808080';
  bcBumpCtx.fillRect(0, 0, 512, 256);

  // Horizontal palette knife strokes
  for (let y = 0; y < 256; y += 2) {
    const wave = Math.sin(y * 0.24) * 18 + Math.sin(y * 0.62) * 8;
    const val = Math.max(20, Math.min(235, Math.round(128 + wave)));
    bcBumpCtx.fillStyle = `rgb(${val},${val},${val})`;
    bcBumpCtx.fillRect(0, y, 512, 2);

    const tint = Math.round(244 + wave * 0.22);
    bcColCtx.fillStyle = `rgb(${Math.min(255, tint + 6)}, ${Math.min(255, tint)}, ${Math.max(215, tint - 12)})`;
    bcColCtx.fillRect(0, y, 512, 2);
  }
  // Tiny artisan micro-bubbles in buttercream
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 256;
    const r = 0.5 + Math.random() * 1.4;
    bcBumpCtx.fillStyle = Math.random() > 0.5 ? 'rgba(40,40,40,0.35)' : 'rgba(220,220,220,0.22)';
    bcBumpCtx.beginPath();
    bcBumpCtx.arc(x, y, r, 0, Math.PI * 2);
    bcBumpCtx.fill();
  }

  // Vanilla bean speck texture (inherits combed base)
  const [vbCanvas, vbCtx] = createCanvas(512, 256);
  vbCtx.drawImage(bcColCanvas, 0, 0);
  for (let i = 0; i < 520; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 256;
    const r = 0.45 + Math.random() * 0.9;
    vbCtx.fillStyle = `rgba(62, 42, 28, ${0.22 + Math.random() * 0.38})`;
    vbCtx.beginPath();
    vbCtx.arc(x, y, r, 0, Math.PI * 2);
    vbCtx.fill();
  }

  const buttercreamColor = register(new THREE.CanvasTexture(bcColCanvas), true, 2, 1);
  const buttercreamBump = register(new THREE.CanvasTexture(bcBumpCanvas), false, 2, 1);
  const vanillaBeanColor = register(new THREE.CanvasTexture(vbCanvas), true, 2, 1);

  // 2. Quilted Diamond Fondant Bump Map
  const [qCanvas, qCtx] = createCanvas(256, 256);
  qCtx.fillStyle = '#E8E8E8';
  qCtx.fillRect(0, 0, 256, 256);
  const step = 64;
  for (let y = -step; y < 256 + step; y += step) {
    for (let x = -step; x < 256 + step; x += step) {
      const grad = qCtx.createRadialGradient(x, y, 2, x, y, step * 0.65);
      grad.addColorStop(0, 'rgba(255,255,255,0.95)');
      grad.addColorStop(0.75, 'rgba(205,205,205,0.85)');
      grad.addColorStop(1, 'rgba(130,130,130,0.4)');
      qCtx.fillStyle = grad;
      qCtx.beginPath();
      qCtx.arc(x, y, step * 0.62, 0, Math.PI * 2);
      qCtx.fill();
    }
  }
  qCtx.strokeStyle = '#383838';
  qCtx.lineWidth = 4;
  for (let offset = -256; offset <= 512; offset += step) {
    qCtx.beginPath();
    qCtx.moveTo(offset, 0);
    qCtx.lineTo(offset + 256, 256);
    qCtx.stroke();

    qCtx.beginPath();
    qCtx.moveTo(offset, 256);
    qCtx.lineTo(offset + 256, 0);
    qCtx.stroke();
  }
  const quiltedBump = register(new THREE.CanvasTexture(qCanvas), false, 3.5, 1.5);

  // 3. Carrara Marble Platter Texture
  const [mCanvas, mCtx] = createCanvas(512, 512);
  mCtx.fillStyle = '#F6F2EB';
  mCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 40 + Math.random() * 110;
    const g = mCtx.createRadialGradient(x, y, 5, x, y, r);
    g.addColorStop(0, 'rgba(210, 200, 185, 0.14)');
    g.addColorStop(1, 'rgba(246, 242, 235, 0)');
    mCtx.fillStyle = g;
    mCtx.fillRect(0, 0, 512, 512);
  }
  for (let v = 0; v < 18; v++) {
    mCtx.strokeStyle = v % 3 === 0 ? 'rgba(182, 165, 138, 0.34)' : 'rgba(145, 140, 134, 0.22)';
    mCtx.lineWidth = 0.8 + Math.random() * 2.2;
    mCtx.beginPath();
    let cx = Math.random() * 512;
    let cy = Math.random() * 512;
    mCtx.moveTo(cx, cy);
    for (let s = 0; s < 14; s++) {
      cx += 22 + (Math.random() - 0.35) * 44;
      cy += (Math.random() - 0.45) * 52;
      mCtx.lineTo(cx, cy);
    }
    mCtx.stroke();
  }
  const marbleColor = register(new THREE.CanvasTexture(mCanvas), true, 1, 1);

  // 4. Brushed Champagne Metal Roughness
  const [bmCanvas, bmCtx] = createCanvas(256, 256);
  bmCtx.fillStyle = '#484848';
  bmCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const lum = 46 + Math.floor(Math.random() * 44);
    bmCtx.fillStyle = `rgb(${lum},${lum},${lum})`;
    bmCtx.fillRect(0, y, 256, 1);
  }
  const brushedMetalRoughness = register(new THREE.CanvasTexture(bmCanvas), false, 2, 2);

  // 5. Crushed Velvet Micro-Bump
  const [vCanvas, vCtx] = createCanvas(256, 256);
  const vImg = vCtx.createImageData(256, 256);
  for (let i = 0; i < vImg.data.length; i += 4) {
    const n = 95 + Math.floor(Math.random() * 110);
    vImg.data[i] = n;
    vImg.data[i + 1] = n;
    vImg.data[i + 2] = n;
    vImg.data[i + 3] = 255;
  }
  vCtx.putImageData(vImg, 0, 0);
  const velvetBump = register(new THREE.CanvasTexture(vCanvas), false, 4, 4);

  // 6. Dark Luxury Walnut Table Surface
  const [wCanvas, wCtx] = createCanvas(512, 512);
  wCtx.fillStyle = '#181312';
  wCtx.fillRect(0, 0, 512, 512);
  const [wrCanvas, wrCtx] = createCanvas(512, 512);
  wrCtx.fillStyle = '#6A6A6A';
  wrCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const streak = Math.sin(y * 0.05) * 8 + Math.random() * 9;
    wCtx.fillStyle = `rgb(${Math.round(24 + streak)}, ${Math.round(18 + streak * 0.7)}, ${Math.round(17 + streak * 0.6)})`;
    wCtx.fillRect(0, y, 512, 2);
    const rv = Math.round(92 + streak * 3.5);
    wrCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    wrCtx.fillRect(0, y, 512, 2);
  }
  const woodColor = register(new THREE.CanvasTexture(wCanvas), true, 3, 3);
  const woodRoughness = register(new THREE.CanvasTexture(wrCanvas), false, 3, 3);

  // 7. Gold Cake Plaque Texture
  const [pCanvas, pCtx] = createCanvas(512, 200);
  const pg = pCtx.createLinearGradient(0, 0, 512, 200);
  pg.addColorStop(0, '#D4AF61');
  pg.addColorStop(0.35, '#F5DF9E');
  pg.addColorStop(0.7, '#C29443');
  pg.addColorStop(1, '#EAD08B');
  pCtx.fillStyle = pg;
  pCtx.fillRect(0, 0, 512, 200);

  pCtx.strokeStyle = '#6D4E16';
  pCtx.lineWidth = 5;
  pCtx.strokeRect(14, 14, 484, 172);
  pCtx.strokeStyle = 'rgba(255,250,235,0.6)';
  pCtx.lineWidth = 1.5;
  pCtx.strokeRect(22, 22, 468, 156);

  pCtx.fillStyle = '#3B2809';
  pCtx.font = '600 56px Georgia, serif';
  pCtx.textAlign = 'center';
  pCtx.textBaseline = 'middle';
  pCtx.fillText(plaqueTitle, 256, 86);

  pCtx.fillStyle = '#5B3F12';
  pCtx.font = '600 18px sans-serif';
  pCtx.fillText('FUTURE DR. TIWARI  •  DEC 26, 2026', 256, 138);

  const plaqueTexture = register(new THREE.CanvasTexture(pCanvas), true, 1, 1);
  plaqueTexture.wrapS = THREE.ClampToEdgeWrapping;
  plaqueTexture.wrapT = THREE.ClampToEdgeWrapping;

  // 8. Red Velvet & Cream Cheese Interior Cake Cut Cross-Section Texture
  const [sCanvas, sCtx] = createCanvas(256, 256);
  const bands = [
    { h: 52, col: '#7A1628', crumb: true },
    { h: 24, col: '#F8EFE3', crumb: false },
    { h: 52, col: '#84192D', crumb: true },
    { h: 24, col: '#F8EFE3', crumb: false },
    { h: 52, col: '#7A1628', crumb: true },
    { h: 52, col: '#F7EFE2', crumb: false },
  ];
  let cy = 0;
  for (const b of bands) {
    sCtx.fillStyle = b.col;
    sCtx.fillRect(0, cy, 256, b.h);
    if (b.crumb) {
      for (let i = 0; i < 480; i++) {
        const cx = Math.random() * 256;
        const py = cy + Math.random() * b.h;
        sCtx.fillStyle = Math.random() > 0.5 ? 'rgba(42,4,12,0.38)' : 'rgba(176,42,64,0.34)';
        sCtx.beginPath();
        sCtx.arc(cx, py, 0.8 + Math.random() * 1.8, 0, Math.PI * 2);
        sCtx.fill();
      }
    }
    cy += b.h;
  }
  const spongeCutTexture = register(new THREE.CanvasTexture(sCanvas), true, 1, 1);
  spongeCutTexture.wrapS = THREE.ClampToEdgeWrapping;
  spongeCutTexture.wrapT = THREE.ClampToEdgeWrapping;

  // 9. Soft Radial Glow Sprite
  const [gCanvas, gCtx] = createCanvas(128, 128);
  const gg = gCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gg.addColorStop(0, 'rgba(255, 244, 214, 1)');
  gg.addColorStop(0.25, 'rgba(255, 198, 102, 0.65)');
  gg.addColorStop(0.65, 'rgba(255, 140, 50, 0.16)');
  gg.addColorStop(1, 'rgba(255, 120, 40, 0)');
  gCtx.fillStyle = gg;
  gCtx.fillRect(0, 0, 128, 128);
  const glowSprite = register(new THREE.CanvasTexture(gCanvas), true, 1, 1);

  // 10. 4-Point Sparkle Star Sprite (for sparklers & stardust)
  const [spCanvas, spCtx] = createCanvas(128, 128);
  const sg = spCtx.createRadialGradient(64, 64, 0, 64, 64, 48);
  sg.addColorStop(0, 'rgba(255, 255, 245, 1)');
  sg.addColorStop(0.35, 'rgba(255, 215, 125, 0.75)');
  sg.addColorStop(1, 'rgba(255, 180, 70, 0)');
  spCtx.fillStyle = sg;
  spCtx.fillRect(0, 0, 128, 128);
  spCtx.fillStyle = 'rgba(255,250,235,0.9)';
  spCtx.beginPath();
  spCtx.moveTo(64, 8);
  spCtx.lineTo(70, 58);
  spCtx.lineTo(120, 64);
  spCtx.lineTo(70, 70);
  spCtx.lineTo(64, 120);
  spCtx.lineTo(58, 70);
  spCtx.lineTo(8, 64);
  spCtx.lineTo(58, 58);
  spCtx.closePath();
  spCtx.fill();
  const sparkSprite = register(new THREE.CanvasTexture(spCanvas), true, 1, 1);

  // 11. Soft Curling Smoke Puff Sprite
  const [smCanvas, smCtx] = createCanvas(128, 128);
  const smg = smCtx.createRadialGradient(64, 64, 4, 64, 64, 60);
  smg.addColorStop(0, 'rgba(235, 240, 250, 0.55)');
  smg.addColorStop(0.5, 'rgba(205, 212, 228, 0.24)');
  smg.addColorStop(1, 'rgba(180, 190, 210, 0)');
  smCtx.fillStyle = smg;
  smCtx.fillRect(0, 0, 128, 128);
  const smokeSprite = register(new THREE.CanvasTexture(smCanvas), true, 1, 1);

  return {
    buttercreamColor,
    buttercreamBump,
    vanillaBeanColor,
    quiltedBump,
    marbleColor,
    brushedMetalRoughness,
    velvetBump,
    woodColor,
    woodRoughness,
    plaqueTexture,
    spongeCutTexture,
    glowSprite,
    sparkSprite,
    smokeSprite,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
