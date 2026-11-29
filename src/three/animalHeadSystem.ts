import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  AccessoryStyle,
  AvatarConfig,
  CharacterSpecies,
  ExpressionStyle,
  EyeStyle,
  HeadItemStyle,
} from '../types/game';
import {clayMat, createKhanRanTexture, glossyClayMat} from './materials';

export const ANIMAL_HEAD_SCALE = 0.92;
export const ANIMAL_HEAD_CY = 0.255;

export interface AnimalHeadAssembly {
  root: THREE.Group;
  accessoriesAnchor: THREE.Group;
  leftEarPivot: THREE.Group;
  rightEarPivot: THREE.Group;
  openEyeGroup: THREE.Group;
  closedEyeGroup: THREE.Group;
  eyelids: THREE.Mesh[];
  species: CharacterSpecies;
  snoutZ: number;
  mouthY: number;
  eyeY: number;
}

const _ginghamTexCache = new Map<string, THREE.CanvasTexture>();
const _ccTexCache = {tex: null as THREE.CanvasTexture | null};

function shadeColorHex(hex: string, delta: number): string {
  const c = new THREE.Color(hex);
  const hsl = {h: 0, s: 0, l: 0};
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.min(0.95, Math.max(0.08, hsl.l + delta)));
  return `#${c.getHexString()}`;
}

function getGinghamTexture(hex: string, repX = 4, repY = 2): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const key = `animal_gingham_${hex}_${repX}_${repY}`;
  const cached = _ginghamTexCache.get(key);
  if (cached) return cached;

  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = hex;
  ctx.globalAlpha = 0.46;
  ctx.fillRect(0, 0, size / 2, size);
  ctx.fillRect(0, 0, size, size / 2);
  ctx.globalAlpha = 0.85;
  ctx.fillRect(0, 0, size / 2, size / 2);
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, repY);
  tex.userData = {sharedCache: true};
  _ginghamTexCache.set(key, tex);
  return tex;
}

function getCCBeanieBadgeTexture(): THREE.CanvasTexture | null {
  if (_ccTexCache.tex) return _ccTexCache.tex;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 72;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#E6D6C1';
  ctx.fillRect(0, 0, 128, 72);
  ctx.strokeStyle = '#6E4730';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 120, 64);
  ctx.fillStyle = '#4B2F20';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CC', 64, 38);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData = {sharedCache: true};
  _ccTexCache.tex = tex;
  return tex;
}

function createFivePointStarShape(outerR: number, innerR: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 5 + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

/** Tạo vành khoét lỗ tai trên mũ để tai thỏ / tai cáo xuyên qua chân thật, không xuyên thủng thô */
function addEarCutoutRing(
  grp: THREE.Group,
  pos: [number, number, number],
  rotX: number,
  rotZ: number,
  rx: number,
  rz: number,
  rimColor: string,
): void {
  const holeGrp = new THREE.Group();
  holeGrp.position.set(...pos);
  holeGrp.rotation.set(rotX, 0, rotZ);

  const cavityMat = clayMat('#1E1A22', 0.88);
  const rimMat = clayMat(shadeColorHex(rimColor, -0.14), 0.72);

  const cavity = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.014, 18), cavityMat);
  cavity.scale.set(rx, 1, rz);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.19, 8, 22), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(rx * 1.05, rz * 1.05, 0.7);
  rim.position.y = 0.005;

  holeGrp.add(cavity, rim);
  grp.add(holeGrp);
}

function getEarCutoutParams(species: CharacterSpecies) {
  if (species === 'bunny') {
    return {
      spots: [
        {x: -0.095, y: 0.445, z: -0.028, rx: 0.056, rz: 0.044, rotX: 0.04, rotZ: 0.14},
        {x: 0.095, y: 0.445, z: -0.028, rx: 0.056, rz: 0.044, rotX: 0.04, rotZ: -0.14},
      ],
    };
  }
  return {
    spots: [
      {x: -0.175, y: 0.415, z: -0.028, rx: 0.068, rz: 0.05, rotX: 0.04, rotZ: 0.34},
      {x: 0.175, y: 0.415, z: -0.028, rx: 0.068, rz: 0.05, rotX: 0.04, rotZ: -0.34},
    ],
  };
}

function addEarCutoutsToCrown(
  grp: THREE.Group,
  species: CharacterSpecies,
  rimColor: string,
  yOffset = 0,
): void {
  const {spots} = getEarCutoutParams(species);
  spots.forEach((sp) => {
    addEarCutoutRing(
      grp,
      [sp.x, sp.y + yOffset, sp.z],
      sp.rotX,
      sp.rotZ,
      sp.rx,
      sp.rz,
      rimColor,
    );
  });
}

// ==================== JUDY HOPPS (THỎ XINH · NỮ) CLAY SCULPT ====================

function buildBunnyHead(
  config: AvatarConfig,
  isPeppaMascot: boolean,
): AnimalHeadAssembly {
  const root = new THREE.Group();
  const accessoriesAnchor = new THREE.Group();
  root.add(accessoriesAnchor);

  const furCol = config.furColor || config.skinTone || '#A3AAB5';
  const furMat = clayMat(isPeppaMascot ? '#FFB8D2' : furCol, 0.64, 0.02);
  const furShadeMat = clayMat(shadeColorHex(isPeppaMascot ? '#FFB8D2' : furCol, -0.07), 0.66, 0.02);
  const creamMat = clayMat(isPeppaMascot ? '#FFE8F2' : '#F4F5F7', 0.66, 0.02);
  const earTipMat = clayMat(isPeppaMascot ? '#F06A98' : '#4B4F59', 0.68, 0.02);
  const earPinkMat = clayMat(isPeppaMascot ? '#F78EB4' : '#FFA8C4', 0.64, 0.02);
  const noseMat = glossyClayMat('#F48CA7', 0.32);
  const lineMat = clayMat('#221B24', 0.45, 0.02);
  const scleraMat = glossyClayMat('#FFFFFF', 0.16);
  const irisMat = glossyClayMat(config.eyeColor || '#7E49B3', 0.14);
  const pupilMat = glossyClayMat('#16111B', 0.1);
  const highlightMat = new THREE.MeshBasicMaterial({color: '#FFFFFF'});
  const browMat = clayMat('#4B4F59', 0.56, 0.02);

  // 1. Cranium & Soft Pear-Shaped Bunny Cheeks (no hard boxy corners)
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.258, 28, 22), furMat);
  cranium.scale.set(1.06, 0.94, 0.98);
  cranium.position.set(0, ANIMAL_HEAD_CY + 0.025, -0.012);
  root.add(cranium);

  // Plush lower cheek breadth (signature round bunny cheeks)
  ([-1, 1] as const).forEach((s) => {
    const cheekVol = new THREE.Mesh(new THREE.SphereGeometry(0.146, 20, 16), furMat);
    cheekVol.scale.set(1.16, 0.92, 0.98);
    cheekVol.position.set(s * 0.132, ANIMAL_HEAD_CY - 0.048, 0.055);
    root.add(cheekVol);

    // Sculpted fluffy cheek tuft flaring gently outward like clay Judy photo
    const cheekTuft = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.095, 12), furShadeMat);
    cheekTuft.scale.set(0.9, 1, 0.68);
    cheekTuft.position.set(s * 0.255, ANIMAL_HEAD_CY - 0.056, 0.032);
    cheekTuft.rotation.z = -s * 1.18;
    cheekTuft.rotation.y = -s * 0.22;
    root.add(cheekTuft);
  });

  // Soft Cream-Gray Muzzle Puffs & Rounded Chin
  const muzzleBase = new THREE.Mesh(new THREE.SphereGeometry(0.118, 20, 16), creamMat);
  muzzleBase.scale.set(1.25, 0.86, 0.82);
  muzzleBase.position.set(0, ANIMAL_HEAD_CY - 0.068, 0.206);
  root.add(muzzleBase);

  ([-1, 1] as const).forEach((s) => {
    const lipPuff = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 12), creamMat);
    lipPuff.scale.set(1.12, 0.86, 0.82);
    lipPuff.position.set(s * 0.046, ANIMAL_HEAD_CY - 0.064, 0.238);
    root.add(lipPuff);
  });

  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), creamMat);
  chin.scale.set(1.18, 0.72, 0.78);
  chin.position.set(0, ANIMAL_HEAD_CY - 0.125, 0.194);
  root.add(chin);

  // Cute Sculpted Pink Triangle Bunny Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.029, 14, 10), noseMat);
  nose.scale.set(1.24, 0.88, 0.78);
  nose.position.set(0, ANIMAL_HEAD_CY - 0.028, 0.285);
  root.add(nose);

  const philtrum = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, 0.022, 4, 8), lineMat);
  philtrum.position.set(0, ANIMAL_HEAD_CY - 0.05, 0.286);
  root.add(philtrum);

  // 2. Long Upright Sculpted Rabbit Ears (Independent Left & Right Pivots for Ear Animation!)
  const makeBunnyEar = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.095, ANIMAL_HEAD_CY + 0.19, -0.028);
    pivot.rotation.z = -side * 0.14;
    pivot.rotation.x = 0.04;
    pivot.userData.baseRotZ = -side * 0.14;
    pivot.userData.baseRotX = 0.04;

    if (!isPeppaMascot) {
      // Lower & middle gray clay ear shaft
      const lowerEar = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.23, 10, 16), furMat);
      lowerEar.scale.set(1.06, 1, 0.44);
      lowerEar.position.set(0, 0.155, 0);
      pivot.add(lowerEar);

      // Dark charcoal ear tip (Judy's iconic ear tips!)
      const tipCap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), earTipMat);
      tipCap.scale.set(0.96, 1.48, 0.44);
      tipCap.position.set(0, 0.305, -0.002);
      pivot.add(tipCap);

      // Smooth recessed baby-pink inner ear groove
      const innerPink = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.19, 8, 12), earPinkMat);
      innerPink.scale.set(1.0, 1, 0.26);
      innerPink.position.set(0, 0.158, 0.017);
      pivot.add(innerPink);
    }
    root.add(pivot);
    return pivot;
  };

  const leftEarPivot = makeBunnyEar(-1);
  const rightEarPivot = makeBunnyEar(1);

  // 3. Big Expressive Clay Eyes + 7 Distinct Bunny Expressions
  const eyeStyle: EyeStyle = config.eyeStyle || 'bunny_default';
  const expr: ExpressionStyle = config.expression || 'bunny_sweet';

  const eyeY = ANIMAL_HEAD_CY + 0.046;
  const openEyeGroup = new THREE.Group();
  const closedEyeGroup = new THREE.Group();
  closedEyeGroup.visible = false;
  const eyelids: THREE.Mesh[] = [];

  const isPout = expr === 'bunny_pout';
  const isSleepy = expr === 'bunny_sleepy' || eyeStyle === 'bunny_sleepy';
  const isSparkle = expr === 'bunny_sparkle' || eyeStyle === 'bunny_sparkle';
  const isLove = expr === 'bunny_love' || eyeStyle === 'bunny_love';
  const isWink = expr === 'bunny_wink' || eyeStyle === 'bunny_wink';
  const isConfident = expr === 'bunny_confident' || eyeStyle === 'bunny_confident';

  ([-1, 1] as const).forEach((side) => {
    const eyeCenter = new THREE.Group();
    eyeCenter.position.set(side * 0.098, eyeY, 0.214);
    eyeCenter.rotation.y = side * 0.24;
    eyeCenter.rotation.z = side * 0.06;

    // Closed eye arc (used for natural blinking)
    const closedArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.044, 0.0085, 8, 16, Math.PI * 0.85),
      lineMat,
    );
    closedArc.position.set(side * 0.098, eyeY - 0.008, 0.258);
    closedArc.rotation.y = side * 0.24;
    closedArc.rotation.z = Math.PI + 0.22;
    closedEyeGroup.add(closedArc);

    if ((isWink && side === 1) || isSleepy) {
      // Cute happy/sleepy curved eye
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.045, 0.009, 8, 16, Math.PI * 0.85),
        lineMat,
      );
      arc.position.set(0, isSleepy ? -0.006 : -0.012, 0.044);
      arc.rotation.z = isSleepy ? Math.PI + 0.22 : 0.24;
      eyeCenter.add(arc);
      if (isWink) {
        const lashWing = new THREE.Mesh(new THREE.CapsuleGeometry(0.005, 0.022, 4, 6), lineMat);
        lashWing.position.set(0.046, 0.008, 0.045);
        lashWing.rotation.z = -0.8;
        eyeCenter.add(lashWing);
      }
    } else {
      // Full almond Judy eye with crisp sclera + violet iris + highlights + upper lash
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.058, 18, 14), scleraMat);
      sclera.scale.set(0.95, 1.12, 0.45);
      eyeCenter.add(sclera);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.041, 16, 12), irisMat);
      iris.scale.set(0.94, 1.08, 0.38);
      iris.position.set(-side * 0.004, -0.002, 0.017);
      eyeCenter.add(iris);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 10), pupilMat);
      pupil.scale.set(0.94, 1.08, 0.36);
      pupil.position.set(-side * 0.004, -0.002, 0.025);
      eyeCenter.add(pupil);

      const hi1 = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), highlightMat);
      hi1.position.set(-0.014, 0.018, 0.032);
      const hi2 = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 6), highlightMat);
      hi2.position.set(0.013, -0.014, 0.032);
      eyeCenter.add(hi1, hi2);

      if (isSparkle) {
        const starShape = createFivePointStarShape(0.016, 0.007);
        const star = new THREE.Mesh(new THREE.ShapeGeometry(starShape), highlightMat);
        star.position.set(0.008, 0.014, 0.035);
        eyeCenter.add(star);
      } else if (isLove) {
        const heartMat = new THREE.MeshBasicMaterial({color: '#FF5D9E'});
        const hs = new THREE.Shape();
        hs.moveTo(0, -0.014);
        hs.bezierCurveTo(-0.022, 0.004, -0.012, 0.022, 0, 0.009);
        hs.bezierCurveTo(0.012, 0.022, 0.022, 0.004, 0, -0.014);
        const hMesh = new THREE.Mesh(new THREE.ShapeGeometry(hs), heartMat);
        hMesh.position.set(0, -0.002, 0.036);
        eyeCenter.add(hMesh);
      }

      // Sculpted dark upper eyelash rim & feminine wing
      const lashRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.056, 0.0085, 8, 18, Math.PI * 0.92),
        lineMat,
      );
      lashRim.scale.set(0.96, 1.12, 0.48);
      lashRim.position.set(0, 0.005, 0.018);
      lashRim.rotation.z = 0.12;
      eyeCenter.add(lashRim);

      const wingLash = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.022, 4, 6), lineMat);
      wingLash.position.set(side * 0.056, 0.034, 0.015);
      wingLash.rotation.z = -side * 0.92;
      eyeCenter.add(wingLash);

      // Upper clay eyelid (used when sleep/confident/pout)
      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        furMat,
      );
      lid.scale.set(0.98, 1.12, 0.48);
      lid.position.set(0, 0.015, 0.004);
      lid.userData.baseScaleY = isConfident ? 0.52 : 0.08;
      lid.userData.baseY = isConfident ? 0.018 : 0.048;
      lid.scale.y = lid.userData.baseScaleY as number;
      lid.position.y = lid.userData.baseY as number;
      eyelids.push(lid);
      eyeCenter.add(lid);
    }

    openEyeGroup.add(eyeCenter);

    // Sculpted Expressive Eyebrow
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0075, 0.052, 4, 8), browMat);
    brow.scale.set(1, 1, 0.68);
    const browY = isPout
      ? ANIMAL_HEAD_CY + 0.106
      : isConfident
        ? side === -1
          ? ANIMAL_HEAD_CY + 0.124
          : ANIMAL_HEAD_CY + 0.112
        : ANIMAL_HEAD_CY + 0.118;
    const browRotZ = isPout
      ? -side * 0.34
      : isConfident
        ? side === -1
          ? 0.18
          : -0.08
        : Math.PI / 2 - side * 0.22;
    brow.position.set(side * 0.098, browY, 0.222);
    brow.rotation.y = side * 0.26;
    brow.rotation.z = isPout ? Math.PI / 2 - side * 0.28 : isConfident ? Math.PI / 2 + side * 0.18 : browRotZ;
    root.add(brow);
  });

  root.add(openEyeGroup, closedEyeGroup);

  // 4. Sculpted Mouth matching each Bunny Expression
  const mouthY = ANIMAL_HEAD_CY - 0.088;
  const mouthZ = 0.268;
  if (expr === 'bunny_sparkle' || expr === 'bunny_wink') {
    // Joyful open bunny smile with cute pink tongue peek
    const mouthCavity = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 12, 10),
      clayMat('#7D2337', 0.45),
    );
    mouthCavity.scale.set(1.25, 0.9, 0.4);
    mouthCavity.position.set(0, mouthY - 0.004, mouthZ + 0.004);
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), noseMat);
    tongue.scale.set(1.15, 0.65, 0.4);
    tongue.position.set(0, mouthY - 0.015, mouthZ + 0.012);
    root.add(mouthCavity, tongue);
  } else if (expr === 'bunny_pout') {
    // Cute pouty inverted curve
    const poutArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.024, 0.006, 8, 14, Math.PI * 0.85),
      lineMat,
    );
    poutArc.position.set(0, mouthY - 0.01, mouthZ + 0.008);
    poutArc.rotation.z = 0.22;
    root.add(poutArc);
  } else if (expr === 'bunny_sleepy') {
    const oMouth = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), clayMat('#C6657A', 0.5));
    oMouth.scale.set(1, 1.15, 0.45);
    oMouth.position.set(0, mouthY - 0.005, mouthZ + 0.008);
    root.add(oMouth);
  } else if (expr === 'bunny_love') {
    // Cute ":3" kissy bunny mouth
    [-1, 1].forEach((s) => {
      const curl = new THREE.Mesh(
        new THREE.TorusGeometry(0.017, 0.0055, 8, 12, Math.PI),
        lineMat,
      );
      curl.position.set(s * 0.016, mouthY - 0.002, mouthZ + 0.008);
      curl.rotation.z = Math.PI;
      root.add(curl);
    });
  } else if (expr === 'bunny_confident') {
    // Confident asymmetric smirk
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.032, 0.0055, 8, 14, Math.PI * 0.72),
      lineMat,
    );
    smile.position.set(0.008, mouthY + 0.005, mouthZ + 0.006);
    smile.rotation.z = Math.PI + 0.55;
    root.add(smile);
  } else {
    // Default 'bunny_sweet': warm Judy smile curve
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.03, 0.0055, 8, 14, Math.PI * 0.78),
      lineMat,
    );
    smile.position.set(0, mouthY + 0.004, mouthZ + 0.007);
    smile.rotation.z = Math.PI + 0.34;
    root.add(smile);
  }

  // Soft Rosy Cheeks
  if (config.blush) {
    const blushMat = clayMat('#FF89AE', 0.68, 0.01);
    ([-1, 1] as const).forEach((s) => {
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), blushMat);
      blush.scale.set(1.3, 0.68, 0.32);
      blush.position.set(s * 0.148, ANIMAL_HEAD_CY - 0.025, 0.214);
      blush.rotation.y = s * 0.45;
      root.add(blush);
    });
  }

  return {
    root,
    accessoriesAnchor,
    leftEarPivot,
    rightEarPivot,
    openEyeGroup,
    closedEyeGroup,
    eyelids,
    species: 'bunny',
    snoutZ: 0.285,
    mouthY,
    eyeY,
  };
}

// ==================== NICK WILDE (CÁO ĐỎ · NAM) CLAY SCULPT ====================

function buildFoxHead(
  config: AvatarConfig,
  isPeppaMascot: boolean,
): AnimalHeadAssembly {
  const root = new THREE.Group();
  const accessoriesAnchor = new THREE.Group();
  root.add(accessoriesAnchor);

  const furCol = config.furColor || config.skinTone || '#E06B28';
  const furMat = clayMat(isPeppaMascot ? '#FFB8D2' : furCol, 0.64, 0.02);
  const furDarkMat = clayMat(shadeColorHex(isPeppaMascot ? '#FFB8D2' : furCol, -0.1), 0.66, 0.02);
  const creamMat = clayMat(isPeppaMascot ? '#FFE8F2' : '#FFF2DC', 0.66, 0.02);
  const earTipMat = clayMat(isPeppaMascot ? '#E86A98' : '#462618', 0.68, 0.02);
  const noseMat = glossyClayMat('#261B18', 0.14);
  const lineMat = clayMat('#221714', 0.46, 0.02);
  const scleraMat = glossyClayMat('#FFFFFF', 0.16);
  const irisMat = glossyClayMat(config.eyeColor || '#3E8C4F', 0.14);
  const pupilMat = glossyClayMat('#161312', 0.1);
  const highlightMat = new THREE.MeshBasicMaterial({color: '#FFFFFF'});
  const browMat = clayMat(shadeColorHex(furCol, -0.26), 0.56, 0.02);

  // 1. Wide Diamond/Heart Clay Fox Cranium
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.258, 28, 22), furMat);
  cranium.scale.set(1.12, 0.92, 0.98);
  cranium.position.set(0, ANIMAL_HEAD_CY + 0.024, -0.014);
  root.add(cranium);

  // Signature Flared Pointed Fox Cheek Tufts (Orange upper crest + Cream lower cheek fur)
  ([-1, 1] as const).forEach((s) => {
    const upperCheek = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.165, 14), furMat);
    upperCheek.scale.set(0.95, 1, 0.68);
    upperCheek.position.set(s * 0.255, ANIMAL_HEAD_CY - 0.024, 0.042);
    upperCheek.rotation.z = -s * 1.24;
    upperCheek.rotation.y = -s * 0.18;
    root.add(upperCheek);

    const lowerCreamCheek = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.15, 14), creamMat);
    lowerCreamCheek.scale.set(0.95, 1, 0.66);
    lowerCreamCheek.position.set(s * 0.238, ANIMAL_HEAD_CY - 0.064, 0.056);
    lowerCreamCheek.rotation.z = -s * 1.12;
    lowerCreamCheek.rotation.y = -s * 0.22;
    root.add(lowerCreamCheek);

    const cheekBase = new THREE.Mesh(new THREE.SphereGeometry(0.128, 18, 14), creamMat);
    cheekBase.scale.set(1.15, 0.78, 0.92);
    cheekBase.position.set(s * 0.12, ANIMAL_HEAD_CY - 0.068, 0.088);
    root.add(cheekBase);
  });

  // 2. Signature Tapered Forward Fox Snout (Orange dorsal ridge + Cream lower jaw/muzzle)
  const snoutUpper = new THREE.Mesh(new THREE.ConeGeometry(0.098, 0.24, 18), furMat);
  snoutUpper.scale.set(1.08, 1, 0.68);
  snoutUpper.rotation.x = Math.PI / 2 + 0.1;
  snoutUpper.position.set(0, ANIMAL_HEAD_CY - 0.032, 0.256);
  root.add(snoutUpper);

  const snoutCream = new THREE.Mesh(new THREE.SphereGeometry(0.106, 20, 16), creamMat);
  snoutCream.scale.set(1.22, 0.72, 1.38);
  snoutCream.position.set(0, ANIMAL_HEAD_CY - 0.078, 0.242);
  root.add(snoutCream);

  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 10), creamMat);
  chin.scale.set(1.15, 0.68, 1.0);
  chin.position.set(0, ANIMAL_HEAD_CY - 0.118, 0.215);
  root.add(chin);

  // Glossy Dark Brown Fox Nose perched right on snout tip
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), noseMat);
  nose.scale.set(1.22, 0.85, 0.92);
  nose.position.set(0, ANIMAL_HEAD_CY - 0.032, 0.378);
  root.add(nose);

  // 3. Pointed Fox Ears (Wider-set, Dark Brown tips/rim, Cream inner fur)
  const makeFoxEar = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.175, ANIMAL_HEAD_CY + 0.16, -0.028);
    pivot.rotation.z = -side * 0.32;
    pivot.rotation.x = 0.04;
    pivot.userData.baseRotZ = -side * 0.32;
    pivot.userData.baseRotX = 0.04;

    if (!isPeppaMascot) {
      const earOuter = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.23, 14), furMat);
      earOuter.scale.set(1.06, 1, 0.48);
      earOuter.position.set(0, 0.11, 0);
      pivot.add(earOuter);

      const earTip = new THREE.Mesh(new THREE.ConeGeometry(0.046, 0.105, 14), earTipMat);
      earTip.scale.set(1.06, 1, 0.5);
      earTip.position.set(0, 0.176, 0);
      pivot.add(earTip);

      // Dark brown outer rim trim matching Nick Wilde photos
      const outerRim = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.15, 6, 8), earTipMat);
      outerRim.position.set(side * 0.046, 0.092, 0.012);
      outerRim.rotation.z = side * 0.35;
      pivot.add(outerRim);

      const earInner = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.145, 12), creamMat);
      earInner.scale.set(1.0, 1, 0.24);
      earInner.position.set(0, 0.095, 0.022);
      pivot.add(earInner);
    }
    root.add(pivot);
    return pivot;
  };

  const leftEarPivot = makeFoxEar(-1);
  const rightEarPivot = makeFoxEar(1);

  // 4. Signature Nick Wilde Half-Lidded Emerald Eyes + 7 Distinct Fox Expressions
  const eyeStyle: EyeStyle = config.eyeStyle || 'fox_default';
  const expr: ExpressionStyle = config.expression || 'fox_smirk';

  const eyeY = ANIMAL_HEAD_CY + 0.038;
  const openEyeGroup = new THREE.Group();
  const closedEyeGroup = new THREE.Group();
  closedEyeGroup.visible = false;
  const eyelids: THREE.Mesh[] = [];

  const isPout = expr === 'fox_pout';
  const isSleepy = expr === 'fox_sleepy' || eyeStyle === 'fox_sleepy';
  const isSparkle = expr === 'fox_sparkle' || eyeStyle === 'fox_sparkle';
  const isLove = expr === 'fox_love' || eyeStyle === 'fox_love';
  const isWink = expr === 'fox_wink' || eyeStyle === 'fox_wink';
  const isCool = expr === 'fox_cool' || eyeStyle === 'fox_cool';

  ([-1, 1] as const).forEach((side) => {
    const eyeCenter = new THREE.Group();
    eyeCenter.position.set(side * 0.104, eyeY, 0.214);
    eyeCenter.rotation.y = side * 0.22;
    eyeCenter.rotation.z = -side * 0.04;

    // Closed eye arc for natural blink
    const closedArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.0085, 8, 16, Math.PI * 0.85),
      lineMat,
    );
    closedArc.position.set(side * 0.104, eyeY - 0.008, 0.258);
    closedArc.rotation.y = side * 0.22;
    closedArc.rotation.z = Math.PI + 0.22;
    closedEyeGroup.add(closedArc);

    if ((isWink && side === 1) || isSleepy) {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.042, 0.0085, 8, 16, Math.PI * 0.85),
        lineMat,
      );
      arc.position.set(0, isSleepy ? -0.006 : -0.008, 0.044);
      arc.rotation.z = isSleepy ? Math.PI + 0.22 : 0.22;
      eyeCenter.add(arc);
    } else {
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.054, 18, 14), scleraMat);
      sclera.scale.set(1.06, 0.94, 0.45);
      eyeCenter.add(sclera);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), irisMat);
      iris.scale.set(0.98, 0.98, 0.36);
      iris.position.set(-side * 0.003, -0.004, 0.017);
      eyeCenter.add(iris);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.019, 14, 10), pupilMat);
      pupil.scale.set(0.96, 1.0, 0.34);
      pupil.position.set(-side * 0.003, -0.004, 0.025);
      eyeCenter.add(pupil);

      const hi = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 8, 6), highlightMat);
      hi.position.set(-0.011, 0.012, 0.032);
      eyeCenter.add(hi);

      if (isSparkle) {
        const star = new THREE.Mesh(
          new THREE.ShapeGeometry(createFivePointStarShape(0.015, 0.0065)),
          highlightMat,
        );
        star.position.set(0.008, 0.01, 0.034);
        eyeCenter.add(star);
      } else if (isLove) {
        const hs = new THREE.Shape();
        hs.moveTo(0, -0.013);
        hs.bezierCurveTo(-0.02, 0.004, -0.011, 0.02, 0, 0.008);
        hs.bezierCurveTo(0.011, 0.02, 0.02, 0.004, 0, -0.013);
        const hMesh = new THREE.Mesh(
          new THREE.ShapeGeometry(hs),
          new THREE.MeshBasicMaterial({color: '#FF5D9E'}),
        );
        hMesh.position.set(0, -0.003, 0.035);
        eyeCenter.add(hMesh);
      }

      // Nick's iconic sculpted half-lidded orange clay upper eyelid!
      const hoodScale = isSparkle || isPout ? 0.36 : isCool ? 0.78 : 0.66;
      const hoodY = isSparkle || isPout ? 0.026 : isCool ? 0.012 : 0.016;
      const eyelid = new THREE.Mesh(
        new THREE.SphereGeometry(0.056, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
        furDarkMat,
      );
      eyelid.scale.set(1.1, hoodScale, 0.52);
      eyelid.position.set(0, hoodY, 0.005);
      eyelid.rotation.z = -side * 0.1;
      eyelid.userData.baseScaleY = hoodScale;
      eyelid.userData.baseY = hoodY;
      eyelids.push(eyelid);
      eyeCenter.add(eyelid);

      // Subtle dark lash edge along bottom of half-lid
      const lidEdge = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.0048, 0.072, 4, 8),
        lineMat,
      );
      lidEdge.position.set(0, isSparkle || isPout ? 0.024 : 0.008, 0.03);
      lidEdge.rotation.z = Math.PI / 2 - side * 0.1;
      eyeCenter.add(lidEdge);
    }

    openEyeGroup.add(eyeCenter);

    // Expressive Nick Eyebrow
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.056, 4, 8), browMat);
    brow.scale.set(1, 1, 0.72);
    const browY = isPout
      ? ANIMAL_HEAD_CY + 0.095
      : isCool
        ? side === -1
          ? ANIMAL_HEAD_CY + 0.114
          : ANIMAL_HEAD_CY + 0.102
        : ANIMAL_HEAD_CY + 0.108;
    const browTilt = isPout
      ? -side * 0.34
      : isCool
        ? side === -1
          ? 0.24
          : -0.14
        : -side * 0.14;
    brow.position.set(side * 0.104, browY, 0.224);
    brow.rotation.y = side * 0.22;
    brow.rotation.z = Math.PI / 2 + browTilt;
    root.add(brow);
  });

  root.add(openEyeGroup, closedEyeGroup);

  // 5. Fox Mouths along cream muzzle curve
  const mouthY = ANIMAL_HEAD_CY - 0.092;
  const mouthZ = 0.332;
  if (expr === 'fox_sparkle' || expr === 'fox_wink') {
    const mouthCavity = new THREE.Mesh(
      new THREE.SphereGeometry(0.034, 12, 10),
      clayMat('#6E1F2E', 0.45),
    );
    mouthCavity.scale.set(1.32, 0.78, 0.45);
    mouthCavity.position.set(0, mouthY - 0.002, mouthZ - 0.005);
    root.add(mouthCavity);
  } else if (expr === 'fox_pout') {
    const pout = new THREE.Mesh(
      new THREE.TorusGeometry(0.026, 0.006, 8, 14, Math.PI * 0.8),
      lineMat,
    );
    pout.position.set(0, mouthY - 0.01, mouthZ);
    pout.rotation.z = 0.3;
    root.add(pout);
  } else if (expr === 'fox_sleepy') {
    const oMouth = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), clayMat('#8F4C46', 0.52));
    oMouth.scale.set(1.0, 1.15, 0.45);
    oMouth.position.set(0, mouthY - 0.004, mouthZ);
    root.add(oMouth);
  } else if (expr === 'fox_love') {
    [-1, 1].forEach((s) => {
      const curl = new THREE.Mesh(
        new THREE.TorusGeometry(0.018, 0.0055, 8, 12, Math.PI),
        lineMat,
      );
      curl.position.set(s * 0.017, mouthY - 0.002, mouthZ);
      curl.rotation.z = Math.PI;
      root.add(curl);
    });
  } else if (expr === 'fox_cool') {
    // Smirk with pink gum peg (bubblegum fx spawns at snout tip)
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.0055, 8, 16, Math.PI * 0.65),
      lineMat,
    );
    smile.position.set(0.012, mouthY + 0.006, mouthZ - 0.012);
    smile.rotation.z = Math.PI + 0.62;
    root.add(smile);
  } else {
    // Default 'fox_smirk': Nick's wide confident sly smile + cute dimples
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.046, 0.0055, 8, 16, Math.PI * 0.72),
      lineMat,
    );
    smile.position.set(0.008, mouthY + 0.008, mouthZ - 0.012);
    smile.rotation.z = Math.PI + 0.48;
    root.add(smile);

    [-1, 1].forEach((s) => {
      const dimple = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), lineMat);
      dimple.scale.set(1.2, 0.7, 0.4);
      dimple.position.set(s * 0.056, mouthY + 0.018, mouthZ - 0.018);
      root.add(dimple);
    });
  }

  // Optional Subtle Blush on Fox
  if (config.blush) {
    const blushMat = clayMat('#FF7D8C', 0.68, 0.01);
    ([-1, 1] as const).forEach((s) => {
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), blushMat);
      blush.scale.set(1.3, 0.64, 0.32);
      blush.position.set(s * 0.148, ANIMAL_HEAD_CY - 0.032, 0.214);
      blush.rotation.y = s * 0.45;
      root.add(blush);
    });
  }

  return {
    root,
    accessoriesAnchor,
    leftEarPivot,
    rightEarPivot,
    openEyeGroup,
    closedEyeGroup,
    eyelids,
    species: 'fox',
    snoutZ: 0.352,
    mouthY,
    eyeY,
  };
}

export function buildAnimalHeadAssembly(
  config: AvatarConfig,
  options?: {isPeppaMascot?: boolean},
): AnimalHeadAssembly {
  const isPeppaMascot = Boolean(options?.isPeppaMascot);
  const species: CharacterSpecies = config.species === 'fox' ? 'fox' : 'bunny';
  if (species === 'fox') return buildFoxHead(config, isPeppaMascot);
  return buildBunnyHead(config, isPeppaMascot);
}

// ==================== HATS WITH EAR CUTOUTS & SPECIES FITTING ====================

/** Chuẩn hóa base style của mũ (bỏ hậu tố _girl / _boy để tái sử dụng hình khối có khoét tai theo loài) */
function getHatBaseKind(headItem: HeadItemStyle): string {
  if (headItem === 'khan_ran_boy') return 'khan_ran';
  return headItem.replace(/_(girl|boy)$/, '');
}

export function buildAnimalHeadItem3D(
  species: CharacterSpecies,
  headItem: HeadItemStyle,
  headItemColor: string,
): THREE.Group | null {
  if (!headItem || headItem === 'none') return null;

  const baseKind = getHatBaseKind(headItem);
  const col = headItemColor || '#E57A6B';
  const isFox = species === 'fox';
  const crownScaleX = isFox ? 1.12 : 1.06;
  const crownY = ANIMAL_HEAD_CY + 0.14;
  const crownZ = -0.015;

  const grp = new THREE.Group();

  switch (baseKind) {
    case 'cap':
    case 'rainbow_cap': {
      const capCol = col || (baseKind === 'rainbow_cap' ? '#F2B44D' : '#4B86B4');
      const capMat = clayMat(capCol, 0.62);
      const darkCapMat = clayMat(shadeColorHex(capCol, -0.14), 0.66);
      const trimMat = clayMat('#F7F3EA', 0.64);

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.275, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
        capMat,
      );
      dome.scale.set(crownScaleX, 0.9, 1.02);
      dome.position.set(0, crownY - 0.04, crownZ);

      const sweatband = new THREE.Mesh(
        new THREE.TorusGeometry(0.274, 0.018, 8, 28),
        darkCapMat,
      );
      sweatband.rotation.x = Math.PI / 2;
      sweatband.scale.set(crownScaleX, 1.02, 1);
      sweatband.position.set(0, crownY - 0.036, crownZ);

      // Visor sweeping gracefully over eyes without obscuring Bunny/Fox snouts
      const visorShape = new THREE.Shape();
      visorShape.moveTo(-0.22, 0);
      visorShape.bezierCurveTo(-0.21, 0.21, -0.11, 0.3, 0, 0.31);
      visorShape.bezierCurveTo(0.11, 0.3, 0.21, 0.21, 0.22, 0);
      visorShape.quadraticCurveTo(0, 0.045, -0.22, 0);

      const visorGeo = new THREE.ExtrudeGeometry(visorShape, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.007,
        bevelSize: 0.007,
        bevelSegments: 2,
        curveSegments: 16,
      });
      visorGeo.rotateX(Math.PI / 2 + 0.14);
      const visor = new THREE.Mesh(visorGeo, capMat);
      visor.position.set(0, crownY - 0.034, 0.165);

      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), darkCapMat);
      btn.scale.set(1, 0.55, 1);
      btn.position.set(0, crownY + 0.215, crownZ);
      grp.add(dome, sweatband, visor, btn);

      if (baseKind === 'cap') {
        const emblem = new THREE.Mesh(
          new RoundedBoxGeometry(0.088, 0.046, 0.016, 2, 0.006),
          trimMat,
        );
        emblem.position.set(0, crownY + 0.048, 0.258);
        emblem.rotation.x = -0.35;
        grp.add(emblem);
      } else {
        const rbColors = ['#F2646D', '#F6C145', '#68C27C', '#5EA8E8'];
        rbColors.forEach((rc, idx) => {
          const arc = new THREE.Mesh(
            new THREE.TorusGeometry(0.056 - idx * 0.011, 0.008, 8, 16, Math.PI),
            clayMat(rc, 0.55),
          );
          arc.position.set(0, crownY + 0.036, 0.264);
          arc.rotation.x = -0.35;
          grp.add(arc);
        });
      }
      addEarCutoutsToCrown(grp, species, capCol, 0.01);
      return grp;
    }

    case 'beret': {
      const beretMat = clayMat(col, 0.66);
      const rimMat = clayMat(shadeColorHex(col, -0.14), 0.72);
      const pts = [
        new THREE.Vector2(0.24, -0.008),
        new THREE.Vector2(0.265, 0.0),
        new THREE.Vector2(0.32, 0.028),
        new THREE.Vector2(0.33, 0.078),
        new THREE.Vector2(0.235, 0.116),
        new THREE.Vector2(0.095, 0.124),
        new THREE.Vector2(0.0, 0.118),
      ];
      const beretGeo = new THREE.LatheGeometry(pts, 28);
      beretGeo.scale(crownScaleX, 0.96, 1.0);

      const beretGrp = new THREE.Group();
      beretGrp.position.set(0, crownY - 0.01, crownZ - 0.01);
      beretGrp.rotation.x = -0.1;

      const beretBody = new THREE.Mesh(beretGeo, beretMat);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.248, 0.019, 10, 28), rimMat);
      band.rotation.x = Math.PI / 2;
      band.scale.set(crownScaleX, 1.0, 1.0);
      const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.024, 6, 8), rimMat);
      stem.position.set(0.01, 0.124, 0);
      beretGrp.add(beretBody, band, stem);
      grp.add(beretGrp);

      addEarCutoutsToCrown(grp, species, col, 0.025);
      return grp;
    }

    case 'beanie':
    case 'cc_beanie': {
      const knitCol = col || (baseKind === 'cc_beanie' ? '#6E4730' : '#D89A48');
      const knitMat = clayMat(knitCol, 0.78);
      const cuffMat = clayMat(shadeColorHex(knitCol, -0.1), 0.8);

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.278, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
        knitMat,
      );
      dome.scale.set(crownScaleX, 0.98, 1.02);
      dome.position.set(0, crownY - 0.036, crownZ);

      const cuff = new THREE.Mesh(
        new THREE.TorusGeometry(0.278, 0.044, 10, 28),
        cuffMat,
      );
      cuff.rotation.x = Math.PI / 2;
      cuff.scale.set(crownScaleX, 1.02, 0.9);
      cuff.position.set(0, crownY - 0.032, crownZ);
      grp.add(dome, cuff);

      if (baseKind === 'beanie') {
        const pom = new THREE.Mesh(
          new THREE.SphereGeometry(0.062, 14, 12),
          clayMat('#F8F4EC', 0.82),
        );
        pom.position.set(0, crownY + 0.258, crownZ);
        grp.add(pom);
      } else {
        const ccTex = getCCBeanieBadgeTexture();
        const ccBadge = new THREE.Mesh(
          new RoundedBoxGeometry(0.112, 0.062, 0.018, 2, 0.008),
          new THREE.MeshStandardMaterial({color: '#FFFFFF', map: ccTex, roughness: 0.72}),
        );
        ccBadge.position.set(0, crownY - 0.028, 0.295);
        grp.add(ccBadge);
      }

      addEarCutoutsToCrown(grp, species, knitCol, 0.025);
      return grp;
    }

    case 'bucket_hat':
    case 'cloud_bucket':
    case 'frog_bucket':
    case 'chick_hat': {
      const hatCol =
        col ||
        (baseKind === 'frog_bucket'
          ? '#61A648'
          : baseKind === 'chick_hat'
            ? '#F6CB45'
            : baseKind === 'cloud_bucket'
              ? '#37BCE8'
              : '#DFBA87');
      const hatMat = clayMat(hatCol, 0.7);
      const bandMat = clayMat(shadeColorHex(hatCol, -0.14), 0.74);

      const bucketCrown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.258, 0.285, 0.175, 28),
        hatMat,
      );
      bucketCrown.scale.set(crownScaleX, 1, 1.0);
      bucketCrown.position.set(0, crownY + 0.04, crownZ);

      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.258, 0.258, 0.022, 28), hatMat);
      topCap.scale.set(crownScaleX, 1, 1.0);
      topCap.position.set(0, crownY + 0.125, crownZ);

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.284, 0.29, 0.036, 28), bandMat);
      band.scale.set(crownScaleX, 1, 1.0);
      band.position.set(0, crownY - 0.032, crownZ);

      const brimPts = [
        new THREE.Vector2(0.285, -0.02),
        new THREE.Vector2(0.39, -0.068),
        new THREE.Vector2(0.46, -0.105),
        new THREE.Vector2(0.452, -0.088),
        new THREE.Vector2(0.382, -0.05),
        new THREE.Vector2(0.285, -0.004),
      ];
      const brimGeo = new THREE.LatheGeometry(brimPts, 32);
      brimGeo.scale(crownScaleX, 1, 1.0);
      const brim = new THREE.Mesh(brimGeo, hatMat);
      brim.position.set(0, crownY - 0.03, crownZ);
      grp.add(bucketCrown, topCap, band, brim);

      if (baseKind === 'frog_bucket') {
        const scleraMat = glossyClayMat('#FFFFFF', 0.18);
        const pupilMat = glossyClayMat('#1B1D24', 0.12);
        [-1, 1].forEach((side) => {
          const bump = new THREE.Mesh(new THREE.SphereGeometry(0.066, 12, 10), hatMat);
          bump.position.set(side * 0.11, crownY + 0.145, 0.145);
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), scleraMat);
          eye.position.set(side * 0.11, crownY + 0.15, 0.182);
          const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), pupilMat);
          pupil.position.set(side * 0.11, crownY + 0.152, 0.22);
          grp.add(bump, eye, pupil);
        });
      } else if (baseKind === 'chick_hat') {
        const beakMat = glossyClayMat('#F27E24', 0.36);
        const pupilMat = glossyClayMat('#1B1D24', 0.14);
        const beak = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), beakMat);
        beak.scale.set(1.28, 0.56, 1.0);
        beak.position.set(0, crownY + 0.026, 0.282);
        const tuft = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.048, 6, 8), hatMat);
        tuft.position.set(0, crownY + 0.165, 0.03);
        grp.add(beak, tuft);
        [-1, 1].forEach((side) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), pupilMat);
          eye.position.set(side * 0.092, crownY + 0.062, 0.268);
          const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), clayMat('#F58E9A', 0.65));
          cheek.scale.set(1.1, 0.72, 0.4);
          cheek.position.set(side * 0.138, crownY + 0.024, 0.255);
          grp.add(eye, cheek);
        });
      } else if (baseKind === 'cloud_bucket') {
        const cloudMat = clayMat('#FFFFFF', 0.64);
        [
          [0, crownY + 0.045, 0.275, 0.038],
          [-0.036, crownY + 0.034, 0.268, 0.03],
          [0.036, crownY + 0.034, 0.268, 0.03],
        ].forEach(([cx, cy, cz, r]) => {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cloudMat);
          puff.scale.set(1.1, 0.9, 0.6);
          puff.position.set(cx, cy, cz);
          grp.add(puff);
        });
      } else {
        const tagPatch = new THREE.Mesh(
          new RoundedBoxGeometry(0.082, 0.04, 0.014, 2, 0.008),
          clayMat('#FAF5EE', 0.65),
        );
        tagPatch.position.set(0, crownY + 0.042, 0.268);
        const tagInner = new THREE.Mesh(
          new RoundedBoxGeometry(0.048, 0.016, 0.016, 1, 0.004),
          clayMat('#D99B72', 0.62),
        );
        tagInner.position.set(0, crownY + 0.042, 0.27);
        grp.add(tagPatch, tagInner);
      }

      addEarCutoutsToCrown(grp, species, hatCol, 0.06);
      return grp;
    }

    case 'sunhat':
    case 'sunflower_hat': {
      const isSunflower = baseKind === 'sunflower_hat';
      const hatMat = clayMat(col || (isSunflower ? '#F39A27' : '#EBD08E'), 0.72);
      const ribbonMat = clayMat(isSunflower ? '#8C522E' : '#E57A6B', 0.65);

      const pts = [
        new THREE.Vector2(0.295, 0.004),
        new THREE.Vector2(0.41, -0.02),
        new THREE.Vector2(0.51, -0.044),
        new THREE.Vector2(0.506, -0.026),
        new THREE.Vector2(0.412, -0.004),
        new THREE.Vector2(0.3, 0.018),
        new THREE.Vector2(0.265, 0.135),
        new THREE.Vector2(0.16, 0.156),
        new THREE.Vector2(0.0, 0.162),
      ];
      const hatGeo = new THREE.LatheGeometry(pts, 32);
      hatGeo.scale(crownScaleX, 1.0, 1.0);
      const sunhat = new THREE.Mesh(hatGeo, hatMat);
      sunhat.position.set(0, crownY - 0.02, crownZ);

      const ribbon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.298, 0.306, 0.036, 28),
        ribbonMat,
      );
      ribbon.scale.set(crownScaleX, 1, 1.0);
      ribbon.position.set(0, crownY + 0.012, crownZ);
      grp.add(sunhat, ribbon);

      if (isSunflower) {
        const crownMat = clayMat('#FFD646', 0.68);
        const flwGrp = new THREE.Group();
        flwGrp.position.set(0.145, crownY + 0.068, 0.255);
        flwGrp.rotation.x = -0.34;
        const core = new THREE.Mesh(
          new THREE.SphereGeometry(0.034, 10, 8),
          clayMat('#6D3E1C', 0.72),
        );
        core.scale.set(1, 1, 0.45);
        flwGrp.add(core);
        for (let p = 0; p < 10; p++) {
          const a = (p / 10) * Math.PI * 2;
          const petal = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), crownMat);
          petal.scale.set(0.65, 1.35, 0.35);
          petal.position.set(Math.cos(a) * 0.044, Math.sin(a) * 0.044, -0.004);
          petal.rotation.z = a - Math.PI / 2;
          flwGrp.add(petal);
        }
        grp.add(flwGrp);
      }

      addEarCutoutsToCrown(grp, species, col || '#EBD08E', 0.06);
      return grp;
    }

    case 'non_la': {
      const strawMat = clayMat(col || '#EBD39D', 0.72);
      const rimMat = clayMat('#C49752', 0.74);
      const strapMat = clayMat('#E0566B', 0.55);

      const nonGroup = new THREE.Group();
      nonGroup.position.set(0, crownY + 0.015, crownZ);
      nonGroup.rotation.x = -0.04;

      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.3, 32, 1, true), strawMat);
      cone.material.side = THREE.DoubleSide;
      cone.position.y = 0.12;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 8, 32), rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.03;
      const ribRing = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.008, 6, 28), rimMat);
      ribRing.rotation.x = Math.PI / 2;
      ribRing.position.y = 0.1;
      const chinStrap = new THREE.Mesh(
        new THREE.TorusGeometry(0.285, 0.009, 8, 24, Math.PI),
        strapMat,
      );
      chinStrap.rotation.x = Math.PI;
      chinStrap.position.set(0, -0.1, 0.04);
      nonGroup.add(cone, rim, ribRing, chinStrap);
      grp.add(nonGroup);

      addEarCutoutsToCrown(grp, species, col || '#EBD39D', 0.075);
      return grp;
    }

    case 'khan_dong': {
      const silkMat = clayMat(col || '#C93030', 0.52);
      const goldMat = clayMat('#F2C64E', 0.32, 0.28);

      const khanGroup = new THREE.Group();
      khanGroup.position.set(0, crownY - 0.035, crownZ);
      khanGroup.rotation.x = -0.06;

      for (let t = 0; t < 3; t++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.32 - t * 0.01, 0.032, 12, 32),
          silkMat,
        );
        ring.rotation.x = Math.PI / 2;
        ring.scale.set(crownScaleX, 0.98, 1.0);
        ring.position.y = t * 0.042;
        khanGroup.add(ring);
      }
      const frontPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 0.02, 16),
        goldMat,
      );
      frontPlate.rotation.x = Math.PI / 2;
      frontPlate.position.set(0, 0.048, 0.328);
      const innerPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.024, 12),
        silkMat,
      );
      innerPlate.rotation.x = Math.PI / 2;
      innerPlate.position.set(0, 0.048, 0.332);
      khanGroup.add(frontPlate, innerPlate);
      grp.add(khanGroup);
      // Khăn đóng quấn quanh vòng ngoài hộp sọ -> tai lộ tự nhiên ở chính giữa vòng khăn
      return grp;
    }

    case 'khan_ran': {
      // Khăn Rằn Nam Bộ quấn trán dưới tai Cáo Đỏ (Cậu Ba Miền Tây)
      const khanMat = new THREE.MeshStandardMaterial({
        color: '#FFFFFF',
        map: createKhanRanTexture(6, 1.5),
        roughness: 0.78,
      });
      const fringeMat = clayMat('#F4F1E8', 0.82);
      const knotMat = new THREE.MeshStandardMaterial({
        color: '#FFFFFF',
        map: createKhanRanTexture(2.5, 2.5),
        roughness: 0.76,
      });

      const bandGrp = new THREE.Group();
      bandGrp.position.set(0, crownY - 0.048, crownZ);
      bandGrp.rotation.x = -0.08;

      const wrapBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.278, 0.282, 0.072, 28, 1, true),
        khanMat,
      );
      wrapBand.material.side = THREE.DoubleSide;
      wrapBand.scale.set(crownScaleX, 1, 1.02);
      bandGrp.add(wrapBand);

      const knotX = 0.285 * crownScaleX;
      const knotMesh = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), knotMat);
      knotMesh.scale.set(0.92, 1.05, 1.08);
      knotMesh.position.set(knotX, 0.005, 0.055);
      bandGrp.add(knotMesh);

      const outerTail = new THREE.Mesh(
        new RoundedBoxGeometry(0.068, 0.128, 0.022, 3, 0.01),
        knotMat,
      );
      outerTail.position.set(knotX + 0.052, 0.028, 0.048);
      outerTail.rotation.z = -0.82;
      outerTail.rotation.y = -0.24;

      const dropTail = new THREE.Mesh(
        new RoundedBoxGeometry(0.068, 0.18, 0.022, 3, 0.01),
        knotMat,
      );
      dropTail.position.set(knotX + 0.032, -0.095, 0.066);
      dropTail.rotation.z = 0.14;

      const tailFringe = new THREE.Mesh(
        new RoundedBoxGeometry(0.07, 0.024, 0.022, 2, 0.008),
        fringeMat,
      );
      tailFringe.position.set(knotX + 0.044, -0.188, 0.072);
      tailFringe.rotation.z = 0.14;
      bandGrp.add(outerTail, dropTail, tailFringe);

      grp.add(bandGrp);
      return grp;
    }

    case 'picnic_bonnet': {
      const ginghamTex = getGinghamTexture(col || '#DE3F3F', 4, 2);
      const bonnetMat = ginghamTex
        ? new THREE.MeshStandardMaterial({
            color: '#FFFFFF',
            map: ginghamTex,
            roughness: 0.66,
            side: THREE.DoubleSide,
          })
        : clayMat(col || '#DE3F3F', 0.66);
      const tieMat = clayMat(col || '#DE3F3F', 0.62);

      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 24, 16, -Math.PI * 0.15, Math.PI * 1.3, 0, Math.PI * 0.64),
        bonnetMat,
      );
      shell.scale.set(crownScaleX, 0.96, 1.04);
      shell.rotation.y = -Math.PI * 0.5;
      shell.position.set(0, crownY - 0.02, -0.04);

      const frontRuffle = new THREE.Mesh(
        new THREE.TorusGeometry(0.268, 0.026, 8, 24, Math.PI),
        bonnetMat,
      );
      frontRuffle.scale.set(crownScaleX, 0.95, 1);
      frontRuffle.position.set(0, crownY - 0.025, 0.085);
      grp.add(shell, frontRuffle);

      [-1, 1].forEach((s) => {
        const tie = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.11, 6, 8), tieMat);
        tie.position.set(s * 0.255, ANIMAL_HEAD_CY - 0.05, 0.085);
        tie.rotation.z = s * 0.14;
        grp.add(tie);
      });

      addEarCutoutsToCrown(grp, species, col || '#DE3F3F', 0.02);
      return grp;
    }

    case 'angel_halo': {
      const haloMat = new THREE.MeshStandardMaterial({
        color: col || '#FFF3A8',
        emissive: '#FFE885',
        emissiveIntensity: 0.45,
        roughness: 0.2,
        metalness: 0.25,
      });
      const haloY = isFox ? ANIMAL_HEAD_CY + 0.46 : ANIMAL_HEAD_CY + 0.6;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 12, 34), haloMat);
      halo.rotation.x = Math.PI / 2 + 0.08;
      halo.position.set(0, haloY, -0.025);
      grp.add(halo);
      return grp;
    }

    case 'royal_crown': {
      const goldMat = new THREE.MeshStandardMaterial({
        color: col || '#F5C94C',
        roughness: 0.2,
        metalness: 0.68,
      });
      const rubyMat = glossyClayMat('#E63956', 0.14);
      const crownGrp = new THREE.Group();
      // Đặt vương miện gọn gàng giữa 2 tai (Thỏ) hoặc chính giữa trán đỉnh (Cáo)
      crownGrp.position.set(0, isFox ? crownY + 0.145 : crownY + 0.155, isFox ? 0.02 : 0.055);
      crownGrp.scale.setScalar(isFox ? 0.85 : 0.62);

      const baseBand = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.135, 0.055, 22), goldMat);
      crownGrp.add(baseBand);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.082, 6), goldMat);
        spike.position.set(Math.sin(ang) * 0.138, 0.06, Math.cos(ang) * 0.138);
        const gem = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), rubyMat);
        gem.position.set(Math.sin(ang) * 0.142, 0.098, Math.cos(ang) * 0.142);
        crownGrp.add(spike, gem);
      }
      grp.add(crownGrp);
      return grp;
    }

    case 'headphone': {
      const hpMat = glossyClayMat(col || '#87CEEB', 0.28);
      const cushionMat = clayMat('#FFF8FA', 0.68);
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.285 * crownScaleX, 0.022, 10, 28, Math.PI),
        hpMat,
      );
      band.position.set(0, ANIMAL_HEAD_CY + 0.035, 0.038);
      band.rotation.x = 0.22;
      grp.add(band);

      [-1, 1].forEach((side) => {
        const cup = new THREE.Mesh(
          new RoundedBoxGeometry(0.068, 0.165, 0.155, 3, 0.03),
          hpMat,
        );
        cup.position.set(side * (0.285 * crownScaleX), ANIMAL_HEAD_CY + 0.01, 0.038);
        const pad = new THREE.Mesh(
          new RoundedBoxGeometry(0.028, 0.138, 0.13, 3, 0.014),
          cushionMat,
        );
        pad.position.set(side * (0.262 * crownScaleX), ANIMAL_HEAD_CY + 0.01, 0.038);
        grp.add(cup, pad);
      });
      return grp;
    }

    case 'flower_crown': {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.262, 0.015, 8, 26),
        clayMat('#5E9E69', 0.72),
      );
      band.rotation.x = Math.PI / 2 - 0.18;
      band.scale.set(crownScaleX, 1.0, 1);
      band.position.set(0, crownY - 0.01, 0.012);
      grp.add(band);

      const petalGeo = new THREE.SphereGeometry(0.018, 10, 8);
      petalGeo.scale(0.85, 1.15, 0.45);
      const coreMat = clayMat('#F7C844', 0.58);
      for (let i = -2; i <= 2; i++) {
        const ang = i * 0.42;
        const flowerGrp = new THREE.Group();
        flowerGrp.position.set(
          Math.sin(ang) * 0.255 * crownScaleX,
          crownY - 0.012 + Math.cos(ang) * 0.032,
          Math.cos(ang) * 0.255,
        );
        flowerGrp.rotation.y = ang;
        flowerGrp.rotation.x = -0.3;
        const pMat = clayMat(i % 2 === 0 ? col || '#F7A8B8' : '#FFF3B8', 0.62);
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2;
          const petal = new THREE.Mesh(petalGeo, pMat);
          petal.position.set(Math.cos(pa) * 0.02, Math.sin(pa) * 0.02, 0);
          petal.rotation.z = pa - Math.PI / 2;
          flowerGrp.add(petal);
        }
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), coreMat);
        bud.scale.set(1, 1, 0.65);
        bud.position.z = 0.005;
        flowerGrp.add(bud);
        grp.add(flowerGrp);
      }
      return grp;
    }

    case 'ribbon_bow': {
      const bowMat = clayMat(col || '#6BAEE6', 0.56);
      const knotMat = clayMat(shadeColorHex(col || '#6BAEE6', -0.1), 0.58);
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.262 * crownScaleX, 0.014, 8, 24, Math.PI),
        bowMat,
      );
      band.position.set(0, crownY - 0.02, 0.032);
      band.rotation.x = 0.16;
      grp.add(band);

      const bowGrp = new THREE.Group();
      bowGrp.position.set(0.155, crownY + 0.045, 0.125);
      bowGrp.rotation.set(-0.1, -0.25, -0.28);
      [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), bowMat);
        wing.scale.set(1.22, 0.74, 0.52);
        wing.position.set(side * 0.052, 0.006, 0);
        wing.rotation.z = side * 0.24;
        const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.048, 6, 8), bowMat);
        tail.position.set(side * 0.03, -0.042, -0.004);
        tail.rotation.z = side * 0.4;
        bowGrp.add(wing, tail);
      });
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), knotMat);
      knot.position.set(0, 0.004, 0.014);
      bowGrp.add(knot);
      grp.add(bowGrp);
      return grp;
    }

    default:
      return null;
  }
}

export function buildAnimalGlasses3D(
  species: CharacterSpecies,
  accessory: AccessoryStyle,
  accessoryColor: string,
): THREE.Group | null {
  const base = accessory.replace(/_(girl|boy)$/, '');
  if (base !== 'glasses' && base !== 'sunglasses' && base !== 'star_glasses') return null;

  const isFox = species === 'fox';
  const eyeX = isFox ? 0.104 : 0.098;
  const eyeY = isFox ? ANIMAL_HEAD_CY + 0.038 : ANIMAL_HEAD_CY + 0.046;
  const glassZ = isFox ? 0.286 : 0.282;
  const templeX = isFox ? 0.278 : 0.262;
  const accCol = accessoryColor || '#4A3628';

  const grp = new THREE.Group();
  const frameMat = glossyClayMat(accCol, 0.24);

  if (base === 'star_glasses') {
    const lensMat = new THREE.MeshStandardMaterial({
      color: '#FFE787',
      roughness: 0.16,
      transparent: true,
      opacity: 0.55,
    });
    const starShape = createFivePointStarShape(0.072, 0.039);
    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.01,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 1,
    });
    ([-1, 1] as const).forEach((side) => {
      const starFrame = new THREE.Mesh(starGeo, frameMat);
      starFrame.position.set(side * eyeX, eyeY, glassZ);
      starFrame.rotation.y = side * 0.16;
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.046, 12), lensMat);
      lens.position.set(side * eyeX, eyeY + 0.002, glassZ + 0.005);
      lens.rotation.y = side * 0.16;
      grp.add(starFrame, lens);
    });
  } else {
    const isSun = base === 'sunglasses';
    const lensMat = glossyClayMat('#1A1D24', 0.1);
    ([-1, 1] as const).forEach((side) => {
      const gx = side * eyeX;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.0085, 8, 22), frameMat);
      rim.position.set(gx, eyeY, glassZ);
      rim.rotation.y = side * 0.16;
      grp.add(rim);
      if (isSun) {
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.009, 18), lensMat);
        lens.rotation.x = Math.PI / 2;
        lens.rotation.z = -side * 0.16;
        lens.position.set(gx, eyeY, glassZ - 0.003);
        grp.add(lens);
      }
      const pStart = new THREE.Vector3(side * (eyeX + 0.06), eyeY + 0.004, glassZ - 0.008);
      const pEnd = new THREE.Vector3(side * templeX, eyeY + 0.004, 0.01);
      const mid = pStart.clone().add(pEnd).multiplyScalar(0.5);
      const len = pStart.distanceTo(pEnd);
      const arm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005, 0.005, len, 6),
        frameMat,
      );
      arm.position.copy(mid);
      arm.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        pEnd.clone().sub(pStart).normalize(),
      );
      grp.add(arm);
    });
  }

  const bridge = new THREE.Mesh(new RoundedBoxGeometry(0.056, 0.011, 0.011, 2, 0.004), frameMat);
  bridge.position.set(0, eyeY + 0.008, glassZ + 0.006);
  grp.add(bridge);

  return grp;
}
