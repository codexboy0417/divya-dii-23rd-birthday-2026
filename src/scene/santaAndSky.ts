import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

export interface SkyController {
  root: THREE.Group;
  triggerVictoryFlyby: () => void;
  launchFireworkBurst: (x?: number, y?: number, z?: number) => void;
  addWishStar: () => void;
  update: (time: number, dt: number, celebrating: boolean) => void;
  dispose: () => void;
}

interface FireworkBurst {
  points: THREE.Points;
  velocities: Float32Array;
  age: number;
  maxAge: number;
  active: boolean;
}

export function buildSantaAndSky(textures: ProceduralTextureSet): SkyController {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // =========================================================================
  // 1. TWINKLING STARFIELD BACKDROP
  // =========================================================================
  const starCount = 520;
  const starPos = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.55;
    const dist = 26 + Math.random() * 18;
    starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * dist;
    starPos[i * 3 + 1] = 2 + Math.cos(phi) * dist * 0.72;
    starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * dist - 6;

    const warm = Math.random() > 0.35;
    starColors[i * 3] = warm ? 1.0 : 0.85;
    starColors[i * 3 + 1] = warm ? 0.9 : 0.92;
    starColors[i * 3 + 2] = warm ? 0.72 : 1.0;
  }

  const starGeo = track(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = track(
    new THREE.PointsMaterial({
      map: textures.sparkSprite,
      size: 0.34,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const starField = new THREE.Points(starGeo, starMat);
  root.add(starField);

  // Crescent Moon Halo high in the winter sky
  const moonDisc = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.55, 48)),
    track(new THREE.MeshBasicMaterial({ color: 0xfff3d8, transparent: true, opacity: 0.22 }))
  );
  moonDisc.position.set(-10.5, 11.2, -24);
  root.add(moonDisc);

  const moonGlow = new THREE.Sprite(
    track(
      new THREE.SpriteMaterial({
        map: textures.glowSprite,
        color: 0xe8c476,
        transparent: true,
        opacity: 0.26,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );
  moonGlow.position.copy(moonDisc.position);
  moonGlow.scale.set(9, 9, 1);
  root.add(moonGlow);

  // =========================================================================
  // 2. GENTLE 3D FALLING WINTER SNOWFLAKES
  // =========================================================================
  const snowCount = 280;
  const snowPos = new Float32Array(snowCount * 3);
  const snowSpeed = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 24;
    snowPos[i * 3 + 1] = Math.random() * 14;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 22 - 2;
    snowSpeed[i] = 0.35 + Math.random() * 0.55;
  }
  const snowGeo = track(new THREE.BufferGeometry());
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowMat = track(
    new THREE.PointsMaterial({
      map: textures.smokeSprite,
      color: 0xf4f7ff,
      size: 0.14,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    })
  );
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  root.add(snowPoints);

  // =========================================================================
  // 3. 3D SANTA SLEIGH, REINDEER & GOLDEN STARDUST TRAIL
  // =========================================================================
  const sleighRig = new THREE.Group();
  const goldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe8c476,
      metalness: 0.88,
      roughness: 0.22,
    })
  );
  const crimsonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x9e243b,
      roughness: 0.5,
      metalness: 0.15,
    })
  );
  const furWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xfaf5ee, roughness: 0.85 }));
  const deerMat = track(new THREE.MeshStandardMaterial({ color: 0xb88b58, roughness: 0.6 }));

  // Sleigh body + curled runners
  const sleighGroup = new THREE.Group();
  const hull = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.45, 0.64)), crimsonMat);
  hull.position.y = 0.32;
  sleighGroup.add(hull);

  const backRest = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.52, 0.64)), crimsonMat);
  backRest.position.set(-0.52, 0.58, 0);
  backRest.rotation.z = 0.24;
  sleighGroup.add(backRest);

  const goldTrim = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 0.06, 0.68)), goldMat);
  goldTrim.position.y = 0.54;
  sleighGroup.add(goldTrim);

  // Twin curved gold sleigh runners
  for (const zOff of [-0.28, 0.28]) {
    const runnerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.7, 0.08, zOff),
      new THREE.Vector3(0.0, 0.04, zOff),
      new THREE.Vector3(0.68, 0.08, zOff),
      new THREE.Vector3(0.86, 0.28, zOff),
    ]);
    const runner = new THREE.Mesh(track(new THREE.TubeGeometry(runnerCurve, 18, 0.028, 8, false)), goldMat);
    sleighGroup.add(runner);
  }

  // Stylized Santa inside Sleigh
  const santaTorso = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.52, 14)), crimsonMat);
  santaTorso.position.set(-0.08, 0.72, 0);
  sleighGroup.add(santaTorso);

  const santaHead = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.14, 14, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0xf4ccb4, roughness: 0.65 }))
  );
  santaHead.position.set(-0.05, 1.04, 0);
  sleighGroup.add(santaHead);

  const santaHat = new THREE.Mesh(track(new THREE.ConeGeometry(0.14, 0.34, 12)), crimsonMat);
  santaHat.position.set(-0.1, 1.23, 0);
  santaHat.rotation.z = 0.32;
  sleighGroup.add(santaHat);

  const hatPom = new THREE.Mesh(track(new THREE.SphereGeometry(0.05, 10, 10)), furWhiteMat);
  hatPom.position.set(-0.2, 1.38, 0);
  sleighGroup.add(hatPom);

  // Sleigh Gift Sack in back
  const giftSack = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 12, 12)), goldMat);
  giftSack.scale.set(1.1, 0.9, 0.95);
  giftSack.position.set(-0.34, 0.72, 0);
  sleighGroup.add(giftSack);

  // Sleigh Front Lantern Glow
  const lanternGlow = new THREE.Sprite(
    track(
      new THREE.SpriteMaterial({
        map: textures.glowSprite,
        color: 0xffd27a,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );
  lanternGlow.position.set(0.66, 0.62, 0);
  lanternGlow.scale.set(0.85, 0.85, 1);
  sleighGroup.add(lanternGlow);

  sleighRig.add(sleighGroup);

  // 3 Stylized Reindeer pulling the sleigh (along +X)
  const reindeerMeshes: THREE.Group[] = [];
  for (let d = 0; d < 3; d++) {
    const deer = new THREE.Group();
    const xBase = 1.45 + d * 0.95;
    deer.position.set(xBase, 0.16, d === 1 ? -0.18 : d === 2 ? 0.18 : 0);

    const body = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.24, 0.2)), deerMat);
    body.position.y = 0.24;
    deer.add(body);

    const neck = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.28, 0.14)), deerMat);
    neck.position.set(0.22, 0.42, 0);
    neck.rotation.z = -0.35;
    deer.add(neck);

    const head = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.14, 0.14)), deerMat);
    head.position.set(0.32, 0.56, 0);
    deer.add(head);

    // Golden Antlers
    for (const zA of [-0.07, 0.07]) {
      const antler = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.018, 0.22, 6)), goldMat);
      antler.position.set(0.28, 0.72, zA);
      antler.rotation.z = 0.25;
      antler.rotation.x = zA * 2.5;
      deer.add(antler);
    }

    // Lead Rudolph glowing crimson nose!
    if (d === 2) {
      const nose = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.04, 10, 10)),
        track(new THREE.MeshBasicMaterial({ color: 0xff3c58 }))
      );
      nose.position.set(0.44, 0.56, 0);
      deer.add(nose);
    }

    sleighRig.add(deer);
    reindeerMeshes.push(deer);

    // Golden harness trace
    const harnessCurve = new THREE.LineCurve3(
      new THREE.Vector3(0.55, 0.42, 0),
      new THREE.Vector3(xBase - 0.1, 0.36, deer.position.z)
    );
    const harness = new THREE.Mesh(track(new THREE.TubeGeometry(harnessCurve, 6, 0.012, 6, false)), goldMat);
    sleighRig.add(harness);
  }

  sleighRig.scale.setScalar(0.76);
  root.add(sleighRig);

  // Sleigh Stardust Trail
  const trailCount = 70;
  const trailPos = new Float32Array(trailCount * 3);
  const trailGeo = track(new THREE.BufferGeometry());
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
  const trailMat = track(
    new THREE.PointsMaterial({
      map: textures.sparkSprite,
      color: 0xf7d788,
      size: 0.28,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const trailPoints = new THREE.Points(trailGeo, trailMat);
  root.add(trailPoints);
  let trailHead = 0;

  // =========================================================================
  // 4. USER WISH STARS (Added dynamically in sky)
  // =========================================================================
  const wishStarsGroup = new THREE.Group();
  root.add(wishStarsGroup);

  const addWishStar = () => {
    const sprite = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: textures.sparkSprite,
          color: 0xffe49e,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    const angle = (Math.random() - 0.5) * 1.8;
    sprite.position.set(
      Math.sin(angle) * (10 + Math.random() * 6),
      5.2 + Math.random() * 5.2,
      -13 - Math.random() * 5
    );
    const sc = 0.75 + Math.random() * 0.55;
    sprite.scale.set(sc, sc, 1);
    wishStarsGroup.add(sprite);
  };

  // =========================================================================
  // 5. 3D CELEBRATION FIREWORKS POOL
  // =========================================================================
  const fireworkBursts: FireworkBurst[] = [];
  const palette = [0xe8c476, 0xd69ca6, 0xffd89b, 0xc4344b, 0x8ae3cf];

  const launchFireworkBurst = (x?: number, y?: number, z?: number) => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    const cx = x ?? (Math.random() - 0.5) * 14;
    const cy = y ?? 4.8 + Math.random() * 3.8;
    const cz = z ?? -9.5 - Math.random() * 5;

    for (let i = 0; i < count; i++) {
      positions[i * 3] = cx;
      positions[i * 3 + 1] = cy;
      positions[i * 3 + 2] = cz;

      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const spd = 2.6 + Math.random() * 2.8;
      velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * spd;
      velocities[i * 3 + 1] = Math.cos(phi) * spd;
      velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * spd;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      map: textures.sparkSprite,
      color: palette[Math.floor(Math.random() * palette.length)],
      size: 0.34,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const pts = new THREE.Points(geo, mat);
    root.add(pts);
    fireworkBursts.push({
      points: pts,
      velocities,
      age: 0,
      maxAge: 1.65,
      active: true,
    });
  };

  let sleighCycle = 0.18;
  let celebrationTimer = 0;
  let victoryBoost = 0;

  const triggerVictoryFlyby = () => {
    sleighCycle = 0.08;
    victoryBoost = 1.0;
    launchFireworkBurst(-4.2, 5.2, -10.5);
    launchFireworkBurst(4.5, 5.4, -11.2);
    launchFireworkBurst(0.0, 6.0, -12.0);
  };

  const update = (time: number, dt: number, celebrating: boolean) => {
    // 1. Twinkle Stars
    starMat.opacity = 0.72 + 0.18 * Math.sin(time * 1.4);
    wishStarsGroup.children.forEach((c, idx) => {
      const sp = c as THREE.Sprite;
      const base = 0.8 + 0.25 * Math.sin(time * 3.1 + idx * 1.7);
      sp.scale.set(base, base, 1);
    });

    // 2. Gentle Falling Snow
    const sAttr = snowGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3 + 1] -= snowSpeed[i] * dt;
      snowPos[i * 3] += Math.sin(time * 0.8 + i) * 0.18 * dt;
      if (snowPos[i * 3 + 1] < 0) {
        snowPos[i * 3 + 1] = 13.5;
        snowPos[i * 3] = (Math.random() - 0.5) * 24;
      }
    }
    sAttr.needsUpdate = true;

    // 3. Santa Sleigh Arc across the night sky
    victoryBoost = Math.max(0, victoryBoost - dt * 0.25);
    sleighCycle = (sleighCycle + dt * (0.042 + victoryBoost * 0.055)) % 1.0;
    const arcT = sleighCycle;
    const sx = -9.5 + arcT * 19.0;
    const sy = 4.95 + Math.sin(arcT * Math.PI) * 0.85;
    const sz = -9.8 - Math.sin(arcT * Math.PI) * 1.2;
    sleighRig.position.set(sx, sy, sz);
    sleighRig.rotation.z = Math.cos(arcT * Math.PI) * 0.16;
    sleighRig.rotation.y = -0.14;

    // Galloping reindeer bounce
    reindeerMeshes.forEach((d, idx) => {
      d.position.y = 0.16 + Math.sin(time * 8 + idx * 1.1) * 0.065;
      d.rotation.z = Math.cos(time * 8 + idx * 1.1) * 0.08;
    });

    // Record Santa stardust trail
    trailHead = (trailHead + 1) % trailCount;
    trailPos[trailHead * 3] = sx - 0.45 + (Math.random() - 0.5) * 0.25;
    trailPos[trailHead * 3 + 1] = sy + 0.12 + (Math.random() - 0.5) * 0.22;
    trailPos[trailHead * 3 + 2] = sz + (Math.random() - 0.5) * 0.25;
    (trailGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;

    // 4. Fireworks Burst Simulation
    if (celebrating) {
      celebrationTimer += dt;
      if (celebrationTimer > 2.4 && fireworkBursts.length < 5) {
        celebrationTimer = 0;
        launchFireworkBurst();
      }
    }

    for (let b = fireworkBursts.length - 1; b >= 0; b--) {
      const fw = fireworkBursts[b];
      fw.age += dt;
      const lifeRatio = fw.age / fw.maxAge;
      if (lifeRatio >= 1) {
        root.remove(fw.points);
        fw.points.geometry.dispose();
        (fw.points.material as THREE.Material).dispose();
        fireworkBursts.splice(b, 1);
        continue;
      }

      const posAttr = fw.points.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const count = arr.length / 3;
      for (let i = 0; i < count; i++) {
        fw.velocities[i * 3 + 1] -= 2.4 * dt;
        fw.velocities[i * 3] *= 0.985;
        fw.velocities[i * 3 + 2] *= 0.985;
        arr[i * 3] += fw.velocities[i * 3] * dt;
        arr[i * 3 + 1] += fw.velocities[i * 3 + 1] * dt;
        arr[i * 3 + 2] += fw.velocities[i * 3 + 2] * dt;
      }
      posAttr.needsUpdate = true;
      (fw.points.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - Math.pow(lifeRatio, 1.4));
    }
  };

  return {
    root,
    triggerVictoryFlyby,
    launchFireworkBurst,
    addWishStar,
    update,
    dispose: () => {
      fireworkBursts.forEach((fw) => {
        root.remove(fw.points);
        fw.points.geometry.dispose();
        (fw.points.material as THREE.Material).dispose();
      });
      disposables.forEach((d) => d.dispose());
    },
  };
}
