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

export const ANIMAL_HEAD_SCALE = 0.86;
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

/**
 * Tạo khối đầu đất nặn chibi mượt mà (không mấu lồi rời rạc):
 * dáng bầu tròn phần má dưới, thuôn gọn lên đỉnh trán.
 */
function createSmoothChibiHeadGeometry(): THREE.LatheGeometry {
  // Đầu hình trứng thanh thoát: rộng ở tầm mắt, cằm thon nhỏ (không béo má / hàm bạnh)
  const pts = [
    new THREE.Vector2(0.0, -0.176),
    new THREE.Vector2(0.07, -0.172),
    new THREE.Vector2(0.128, -0.152),
    new THREE.Vector2(0.18, -0.112),
    new THREE.Vector2(0.222, -0.052),
    new THREE.Vector2(0.25, 0.015),
    new THREE.Vector2(0.258, 0.085),
    new THREE.Vector2(0.238, 0.148),
    new THREE.Vector2(0.188, 0.2),
    new THREE.Vector2(0.11, 0.232),
    new THREE.Vector2(0.04, 0.242),
    new THREE.Vector2(0.0, 0.244),
  ];
  return new THREE.LatheGeometry(pts, 40);
}

/** Miệng cười mở "D" dễ thương: viền tối + khoang miệng + lưỡi hồng (luôn rõ là đang cười) */
function addOpenSmileMouth(
  root: THREE.Group,
  y: number,
  z: number,
  w: number,
  h: number,
  tongueMat: THREE.Material,
): void {
  const makeShape = (ww: number, hh: number) => {
    const sh = new THREE.Shape();
    sh.moveTo(-ww, 0);
    sh.quadraticCurveTo(0, -0.3 * hh, ww, 0);
    sh.bezierCurveTo(ww * 0.78, -hh * 1.15, -ww * 0.78, -hh * 1.15, -ww, 0);
    return sh;
  };
  const outline = new THREE.Mesh(
    new THREE.ShapeGeometry(makeShape(w * 1.14, h * 1.16), 14),
    new THREE.MeshBasicMaterial({color: '#3A1A24', side: THREE.DoubleSide}),
  );
  outline.position.set(0, y + h * 0.04, z);
  const cavity = new THREE.Mesh(
    new THREE.ShapeGeometry(makeShape(w, h), 14),
    new THREE.MeshBasicMaterial({color: '#8E2A44', side: THREE.DoubleSide}),
  );
  cavity.position.set(0, y, z + 0.0012);
  const tongue = new THREE.Mesh(new THREE.CircleGeometry(w * 0.52, 16), tongueMat);
  tongue.scale.set(1.0, 0.62, 1);
  tongue.position.set(0, y - h * 0.74, z + 0.0024);
  root.add(outline, cavity, tongue);
}

/** Tạo tai thỏ thuôn mượt từ gốc đến chóp bo tròn */
function createSmoothBunnyEarGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.044, 0.01),
    new THREE.Vector2(0.054, 0.075),
    new THREE.Vector2(0.059, 0.165),
    new THREE.Vector2(0.054, 0.255),
    new THREE.Vector2(0.039, 0.308),
    new THREE.Vector2(0.018, 0.332),
    new THREE.Vector2(0.0, 0.338),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

/** Tạo chóp tai đen của Thỏ Xinh khớp khít đầu tai */
function createBunnyEarTipGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0565, 0.25),
    new THREE.Vector2(0.0555, 0.265),
    new THREE.Vector2(0.041, 0.31),
    new THREE.Vector2(0.019, 0.334),
    new THREE.Vector2(0.0, 0.34),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

/** Tạo tai cáo tam giác đất nặn bo tròn mềm mại */
function createSmoothFoxEarGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.088, 0.008),
    new THREE.Vector2(0.082, 0.055),
    new THREE.Vector2(0.064, 0.125),
    new THREE.Vector2(0.042, 0.185),
    new THREE.Vector2(0.02, 0.224),
    new THREE.Vector2(0.0, 0.236),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

function createFoxEarTipGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.045, 0.18),
    new THREE.Vector2(0.043, 0.188),
    new THREE.Vector2(0.021, 0.226),
    new THREE.Vector2(0.0, 0.238),
  ];
  return new THREE.LatheGeometry(pts, 22);
}

/** Tạo vành khoét lỗ tai trên mũ để tai thỏ / tai cáo xuyên qua chân thật */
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

  const cavity = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.012, 18), cavityMat);
  cavity.scale.set(rx, 1, rz);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.2, 8, 22), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(rx * 1.05, rz * 1.05, 0.65);
  rim.position.y = 0.004;

  holeGrp.add(cavity, rim);
  grp.add(holeGrp);
}

function getEarCutoutParams(species: CharacterSpecies) {
  if (species === 'bunny') {
    return {
      spots: [
        {x: -0.098, y: 0.495, z: -0.022, rx: 0.05, rz: 0.032, rotX: 0.03, rotZ: 0.14},
        {x: 0.098, y: 0.495, z: -0.022, rx: 0.05, rz: 0.032, rotX: 0.03, rotZ: -0.14},
      ],
    };
  }
  return {
    spots: [
      {x: -0.168, y: 0.478, z: -0.022, rx: 0.056, rz: 0.036, rotX: 0.03, rotZ: 0.28},
      {x: 0.168, y: 0.478, z: -0.022, rx: 0.056, rz: 0.036, rotX: 0.03, rotZ: -0.28},
    ],
  };
}

function addEarCutoutsToCrown(
  grp: THREE.Group,
  species: CharacterSpecies,
  rimColor: string,
  yOffset = 0,
): void {
  // Không còn khoét lỗ tối trên mũ: tai thò thẳng qua mũ (mũ ôm sát, không có khoảng trống)
  if (grp || species || rimColor || yOffset) return;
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

// ==================== THỎ XINH · NỮ (CARTOON CHIBI CLAY) ====================

function buildBunnyHead(
  config: AvatarConfig,
  isPeppaMascot: boolean,
): AnimalHeadAssembly {
  const root = new THREE.Group();
  const accessoriesAnchor = new THREE.Group();
  root.add(accessoriesAnchor);

  const furCol = config.furColor || config.skinTone || '#D7DCE6';
  const furMat = clayMat(isPeppaMascot ? '#FFB8D2' : furCol, 0.9, 0.0);
  const creamMat = clayMat(isPeppaMascot ? '#FFE8F2' : '#FFFFFF', 0.9, 0.0);
  const earTipMat = clayMat(isPeppaMascot ? '#F06A98' : '#6C7180', 0.88, 0.0);
  const earPinkMat = clayMat(isPeppaMascot ? '#F78EB4' : '#FFA8C4', 0.62, 0.02);
  const noseMat = glossyClayMat('#F482A2', 0.28);
  const lineMat = clayMat('#221B24', 0.44, 0.02);
  const scleraMat = glossyClayMat('#FFFFFF', 0.14);
  const irisCol = config.eyeColor || '#7E49B3';
  const irisMat = glossyClayMat(irisCol, 0.14);
  const irisGlowMat = glossyClayMat(shadeColorHex(irisCol, 0.18), 0.14);
  const pupilMat = glossyClayMat('#16111B', 0.1);
  const highlightMat = new THREE.MeshBasicMaterial({color: '#FFFFFF'});
  const browMat = clayMat('#454954', 0.54, 0.02);

  // 1. Đầu thỏ chibi bo tròn mượt mà (không gồ ghề)
  const headMesh = new THREE.Mesh(createSmoothChibiHeadGeometry(), furMat);
  headMesh.scale.set(1.0, 1.0, 0.94);
  headMesh.position.set(0, ANIMAL_HEAD_CY, -0.01);
  root.add(headMesh);

  // Mảng mõm trắng kem ôm gọn mặt trước (nhẹ nhàng, không nhô quá dài)
  const muzzlePad = new THREE.Mesh(new THREE.SphereGeometry(0.09, 22, 16), creamMat);
  muzzlePad.scale.set(1.26, 0.78, 0.46);
  muzzlePad.position.set(0, ANIMAL_HEAD_CY - 0.054, 0.22);
  root.add(muzzlePad);

  const chinPad = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12), creamMat);
  chinPad.scale.set(1.12, 0.65, 0.44);
  chinPad.position.set(0, ANIMAL_HEAD_CY - 0.104, 0.208);
  root.add(chinPad);

  // Mũi thỏ hồng nhỏ xinh + rãnh miệng
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), noseMat);
  nose.scale.set(1.28, 0.86, 0.62);
  nose.position.set(0, ANIMAL_HEAD_CY - 0.022, 0.262);
  root.add(nose);

  const philtrum = new THREE.Mesh(new THREE.CapsuleGeometry(0.0042, 0.016, 4, 8), lineMat);
  philtrum.position.set(0, ANIMAL_HEAD_CY - 0.042, 0.26);
  root.add(philtrum);

  // 2. Đôi tai thỏ cao mượt (giữ nguyên pivot để chạy/đứng rung lắc tai)
  const bunnyEarGeo = createSmoothBunnyEarGeometry();
  const bunnyTipGeo = createBunnyEarTipGeometry();
  const makeBunnyEar = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.095, ANIMAL_HEAD_CY + 0.188, -0.022);
    pivot.rotation.z = -side * 0.14;
    pivot.rotation.x = 0.04;
    pivot.userData.baseRotZ = -side * 0.14;
    pivot.userData.baseRotX = 0.04;

    if (!isPeppaMascot) {
      // Tai thỏ dài thanh thoát (kéo dài 1.5x), ruột tai hồng mềm
      const earShape = new THREE.Group();
      earShape.scale.set(1.08, 1.5, 1.0);
      pivot.add(earShape);

      const earBody = new THREE.Mesh(bunnyEarGeo, furMat);
      earBody.scale.set(1.0, 1.0, 0.44);
      earShape.add(earBody);

      const earTip = new THREE.Mesh(bunnyTipGeo, earTipMat);
      earTip.scale.set(1.0, 1.0, 0.45);
      earShape.add(earTip);

      const innerPink = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.03, 0.18, 8, 12),
        earPinkMat,
      );
      innerPink.scale.set(1.04, 1.0, 0.24);
      innerPink.position.set(0, 0.158, 0.018);
      earShape.add(innerPink);
    }
    root.add(pivot);
    return pivot;
  };

  const leftEarPivot = makeBunnyEar(-1);
  const rightEarPivot = makeBunnyEar(1);

  // 3. Mắt cartoon to tròn long lanh + 7 biểu cảm đáng yêu
  const eyeStyle: EyeStyle = config.eyeStyle || 'bunny_default';
  const expr: ExpressionStyle = config.expression || 'bunny_sweet';

  const eyeY = ANIMAL_HEAD_CY + 0.024;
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
    eyeCenter.position.set(side * 0.095, eyeY, 0.214);
    eyeCenter.rotation.y = side * 0.22;
    eyeCenter.rotation.z = side * 0.04;

    // Nhắm mắt tự nhiên khi chớp hoặc ngủ
    const closedArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.0085, 8, 16, Math.PI * 0.82),
      lineMat,
    );
    closedArc.position.set(side * 0.095, eyeY - 0.006, 0.252);
    closedArc.rotation.y = side * 0.22;
    closedArc.rotation.z = Math.PI + 0.26;
    closedEyeGroup.add(closedArc);

    if ((isWink && side === 1) || isSleepy) {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.042, 0.0085, 8, 16, Math.PI * 0.82),
        lineMat,
      );
      arc.position.set(0, isSleepy ? -0.006 : -0.01, 0.036);
      arc.rotation.z = isSleepy ? Math.PI + 0.26 : 0.26;
      eyeCenter.add(arc);
      if (isWink) {
        const lashWing = new THREE.Mesh(new THREE.CapsuleGeometry(0.0048, 0.02, 4, 6), lineMat);
        lashWing.position.set(0.044, 0.006, 0.036);
        lashWing.rotation.z = -0.82;
        eyeCenter.add(lashWing);
      }
    } else {
      // Mắt to long lanh kiểu hoạt hoạt: ít lòng trắng, ánh nhìn dịu (không trừng)
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 16), scleraMat);
      sclera.scale.set(0.96, 1.1, 0.3);
      eyeCenter.add(sclera);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.047, 20, 16), irisMat);
      iris.scale.set(0.97, 1.08, 0.3);
      iris.position.set(0, -0.002, 0.008);
      eyeCenter.add(iris);

      const irisGlow = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 10), irisGlowMat);
      irisGlow.scale.set(1.02, 0.7, 0.3);
      irisGlow.position.set(0, -0.015, 0.012);
      eyeCenter.add(irisGlow);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 10), pupilMat);
      pupil.scale.set(0.96, 1.08, 0.3);
      pupil.position.set(0, 0.0, 0.016);
      eyeCenter.add(pupil);

      const hi1 = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 10, 8), highlightMat);
      hi1.position.set(-0.016, 0.02, 0.022);
      const hi2 = new THREE.Mesh(new THREE.SphereGeometry(0.0068, 8, 6), highlightMat);
      hi2.position.set(0.014, -0.016, 0.022);
      eyeCenter.add(hi1, hi2);

      if (isSparkle) {
        const star = new THREE.Mesh(
          new THREE.ShapeGeometry(createFivePointStarShape(0.016, 0.007)),
          highlightMat,
        );
        star.position.set(0.008, 0.014, 0.031);
        eyeCenter.add(star);
      } else if (isLove) {
        const hs = new THREE.Shape();
        hs.moveTo(0, -0.014);
        hs.bezierCurveTo(-0.022, 0.004, -0.012, 0.022, 0, 0.009);
        hs.bezierCurveTo(0.012, 0.022, 0.022, 0.004, 0, -0.014);
        const hMesh = new THREE.Mesh(
          new THREE.ShapeGeometry(hs),
          new THREE.MeshBasicMaterial({color: '#FF5D9E'}),
        );
        hMesh.position.set(0, -0.002, 0.032);
        eyeCenter.add(hMesh);
      }

      // Viền mi trên sắc nét + 2 sợi mi cong xinh xắn
      const lashRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.053, 0.008, 8, 20, Math.PI * 0.9),
        lineMat,
      );
      lashRim.scale.set(0.96, 1.12, 0.44);
      lashRim.position.set(0, 0.005, 0.016);
      lashRim.rotation.z = 0.16;
      eyeCenter.add(lashRim);

      const wingLash1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0048, 0.02, 4, 6), lineMat);
      wingLash1.position.set(side * 0.054, 0.03, 0.013);
      wingLash1.rotation.z = -side * 0.94;
      const wingLash2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.004, 0.015, 4, 6), lineMat);
      wingLash2.position.set(side * 0.055, 0.013, 0.012);
      wingLash2.rotation.z = -side * 1.18;
      eyeCenter.add(wingLash1, wingLash2);

      // Mí mắt gọn gàng (chỉ hạ nhẹ khi ngủ hoặc biểu cảm tự tin)
      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.056, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        furMat,
      );
      lid.scale.set(0.98, 1.12, 0.44);
      lid.userData.baseScaleY = isConfident ? 0.42 : 0.04;
      lid.userData.baseY = isConfident ? 0.02 : 0.054;
      lid.scale.y = lid.userData.baseScaleY as number;
      lid.position.set(0, lid.userData.baseY as number, 0.004);
      eyelids.push(lid);
      eyeCenter.add(lid);
    }

    openEyeGroup.add(eyeCenter);

    // Lông mày cong mềm mại (Torus arc)
    const brow = new THREE.Mesh(
      new THREE.TorusGeometry(0.04, 0.0072, 8, 14, Math.PI * 0.58),
      browMat,
    );
    const browY = isPout
      ? eyeY + 0.064
      : isConfident
        ? side === -1
          ? eyeY + 0.078
          : eyeY + 0.066
        : eyeY + 0.072;
    const browRotZ = isPout
      ? Math.PI * 0.21 - side * 0.24
      : isConfident
        ? side === -1
          ? Math.PI * 0.21 - 0.14
          : Math.PI * 0.21 + 0.14
        : Math.PI * 0.21 + side * 0.06;
    brow.position.set(side * 0.095, browY, 0.215);
    brow.rotation.y = side * 0.24;
    brow.rotation.z = browRotZ;
    root.add(brow);
  });

  root.add(openEyeGroup, closedEyeGroup);

  // 4. Miệng đất nặn theo từng biểu cảm
  const mouthY = ANIMAL_HEAD_CY - 0.072;
  const mouthZ = 0.248;
  if (expr === 'bunny_sparkle' || expr === 'bunny_wink') {
    const mouthCavity = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 14, 10),
      clayMat('#7D2337', 0.45),
    );
    mouthCavity.scale.set(1.26, 0.92, 0.4);
    mouthCavity.position.set(0, mouthY - 0.004, mouthZ + 0.002);
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), noseMat);
    tongue.scale.set(1.15, 0.65, 0.4);
    tongue.position.set(0, mouthY - 0.014, mouthZ + 0.01);
    root.add(mouthCavity, tongue);
  } else if (expr === 'bunny_pout') {
    const poutArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.024, 0.0072, 8, 14, Math.PI * 0.85),
      lineMat,
    );
    poutArc.position.set(0, mouthY - 0.008, mouthZ + 0.012);
    poutArc.rotation.z = 0.22;
    root.add(poutArc);
  } else if (expr === 'bunny_sleepy' || expr === 'bunny_bubble') {
    // bunny_bubble: miệng chúm nhỏ để thổi bong bóng (bong bóng do faceFx vẽ)
    const oMouth = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 12, 10),
      clayMat('#C6657A', 0.5),
    );
    oMouth.scale.set(1, 1.15, 0.45);
    oMouth.position.set(0, mouthY - 0.004, mouthZ + 0.006);
    root.add(oMouth);
  } else if (expr === 'bunny_love') {
    [-1, 1].forEach((s) => {
      const curl = new THREE.Mesh(
        new THREE.TorusGeometry(0.015, 0.005, 8, 12, Math.PI),
        lineMat,
      );
      curl.position.set(s * 0.014, mouthY - 0.002, mouthZ + 0.006);
      curl.rotation.z = Math.PI;
      root.add(curl);
    });
  } else if (expr === 'bunny_confident') {
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.028, 0.0055, 8, 14, Math.PI * 0.72),
      lineMat,
    );
    smile.position.set(0.006, mouthY + 0.004, mouthZ + 0.004);
    smile.rotation.z = Math.PI + 0.52;
    root.add(smile);
  } else {
    // 'bunny_sweet': miệng cười mở nhỏ xinh, nhìn là biết vui
    addOpenSmileMouth(root, mouthY + 0.006, mouthZ + 0.022, 0.022, 0.02, noseMat);
  }

  // Má hồng tròn xinh
  if (config.blush) {
    const blushMat = clayMat('#FF8AA8', 0.68, 0.01);
    ([-1, 1] as const).forEach((s) => {
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), blushMat);
      blush.scale.set(1.26, 0.72, 0.28);
      blush.position.set(s * 0.145, ANIMAL_HEAD_CY - 0.032, 0.205);
      blush.rotation.y = s * 0.44;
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
    snoutZ: 0.262,
    mouthY,
    eyeY,
  };
}

// ==================== CÁO ĐỎ · NAM (CARTOON CHIBI CLAY TƯƠI VUI) ====================

function buildFoxHead(
  config: AvatarConfig,
  isPeppaMascot: boolean,
): AnimalHeadAssembly {
  const root = new THREE.Group();
  const accessoriesAnchor = new THREE.Group();
  root.add(accessoriesAnchor);

  const furCol = config.furColor || config.skinTone || '#E06B28';
  const furMat = clayMat(isPeppaMascot ? '#FFB8D2' : furCol, 0.9, 0.0);
  const furDarkMat = clayMat(shadeColorHex(isPeppaMascot ? '#FFB8D2' : furCol, -0.09), 0.64, 0.02);
  const creamMat = clayMat(isPeppaMascot ? '#FFE8F2' : '#FFF4E2', 0.9, 0.0);
  const earTipMat = clayMat(isPeppaMascot ? '#E86A98' : '#462618', 0.66, 0.02);
  const noseMat = glossyClayMat('#2A1D19', 0.14);
  const tongueMat = glossyClayMat('#F482A2', 0.3);
  const lineMat = clayMat('#221714', 0.44, 0.02);
  const scleraMat = glossyClayMat('#FFFFFF', 0.14);
  const irisCol = config.eyeColor || '#3E8C4F';
  const irisMat = glossyClayMat(irisCol, 0.14);
  const irisGlowMat = glossyClayMat(shadeColorHex(irisCol, 0.18), 0.14);
  const pupilMat = glossyClayMat('#161312', 0.1);
  const highlightMat = new THREE.MeshBasicMaterial({color: '#FFFFFF'});
  const browMat = clayMat(shadeColorHex(furCol, -0.28), 0.54, 0.02);

  // 1. Đầu cáo cartoon chibi mượt mà (dáng tròn bầu đáng yêu, không thô góc cạnh)
  const headMesh = new THREE.Mesh(createSmoothChibiHeadGeometry(), furMat);
  headMesh.scale.set(1.1, 0.98, 0.95);
  headMesh.position.set(0, ANIMAL_HEAD_CY, -0.01);
  root.add(headMesh);

  // Mảng lông má kem mềm mại ôm phần dưới má & chùm lông má nhỏ bo tròn (không nhọn thô)
  ([-1, 1] as const).forEach((s) => {
    const creamCheek = new THREE.Mesh(new THREE.SphereGeometry(0.118, 20, 16), creamMat);
    creamCheek.scale.set(1.18, 0.68, 0.58);
    creamCheek.position.set(s * 0.088, ANIMAL_HEAD_CY - 0.062, 0.156);
    creamCheek.rotation.y = s * 0.32;
    root.add(creamCheek);

    const softTuft = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), creamMat);
    softTuft.scale.set(1.18, 0.62, 0.42);
    softTuft.position.set(s * 0.276, ANIMAL_HEAD_CY - 0.048, 0.024);
    softTuft.rotation.z = -s * 0.24;
    root.add(softTuft);
  });

  // 2. Mõm cáo cartoon ngắn gọn dễ thương (KHÔNG nhô dài)
  const muzzleBridge = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 12), furMat);
  muzzleBridge.scale.set(1.16, 0.66, 0.66);
  muzzleBridge.position.set(0, ANIMAL_HEAD_CY - 0.026, 0.236);
  root.add(muzzleBridge);

  const muzzlePad = new THREE.Mesh(new THREE.SphereGeometry(0.086, 22, 16), creamMat);
  muzzlePad.scale.set(1.24, 0.76, 0.64);
  muzzlePad.position.set(0, ANIMAL_HEAD_CY - 0.058, 0.228);
  root.add(muzzlePad);

  const chinPad = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12), creamMat);
  chinPad.scale.set(1.12, 0.62, 0.5);
  chinPad.position.set(0, ANIMAL_HEAD_CY - 0.105, 0.214);
  root.add(chinPad);

  // Mũi cáo tròn bóng nhỏ xinh ở đầu mõm gọn gàng
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), noseMat);
  nose.scale.set(1.25, 0.85, 0.68);
  nose.position.set(0, ANIMAL_HEAD_CY - 0.022, 0.278);
  root.add(nose);

  const philtrum = new THREE.Mesh(new THREE.CapsuleGeometry(0.0042, 0.015, 4, 8), lineMat);
  philtrum.position.set(0, ANIMAL_HEAD_CY - 0.042, 0.276);
  root.add(philtrum);

  // 3. Tai cáo nhọn bo tròn mượt mà (giữ nguyên pivot để rung lắc theo chuyển động)
  const foxEarGeo = createSmoothFoxEarGeometry();
  const foxTipGeo = createFoxEarTipGeometry();
  const makeFoxEar = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.162, ANIMAL_HEAD_CY + 0.162, -0.02);
    pivot.rotation.z = -side * 0.3;
    pivot.rotation.x = 0.04;
    pivot.userData.baseRotZ = -side * 0.3;
    pivot.userData.baseRotX = 0.04;

    if (!isPeppaMascot) {
      const foxEarShape = new THREE.Group();
      foxEarShape.scale.set(1.0, 1.22, 1.0);
      pivot.add(foxEarShape);

      const earOuter = new THREE.Mesh(foxEarGeo, furMat);
      earOuter.scale.set(1.02, 1.0, 0.48);
      foxEarShape.add(earOuter);

      const earTip = new THREE.Mesh(foxTipGeo, earTipMat);
      earTip.scale.set(1.02, 1.0, 0.49);
      foxEarShape.add(earTip);

      const earInner = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.145, 16), creamMat);
      earInner.scale.set(1.0, 1.0, 0.22);
      earInner.position.set(0, 0.095, 0.02);
      foxEarShape.add(earInner);
    }
    root.add(pivot);
    return pivot;
  };

  const leftEarPivot = makeFoxEar(-1);
  const rightEarPivot = makeFoxEar(1);

  // 4. Đôi mắt cáo tươi tắn, sáng khỏe (KHÔNG còn vẻ mặt buồn bã!)
  const eyeStyle: EyeStyle = config.eyeStyle || 'fox_default';
  const expr: ExpressionStyle = config.expression || 'fox_smirk';

  const eyeY = ANIMAL_HEAD_CY + 0.024;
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
    eyeCenter.position.set(side * 0.098, eyeY, 0.218);
    eyeCenter.rotation.y = side * 0.22;
    eyeCenter.rotation.z = side * 0.09;

    const closedArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.0085, 8, 16, Math.PI * 0.82),
      lineMat,
    );
    closedArc.position.set(side * 0.098, eyeY - 0.006, 0.256);
    closedArc.rotation.y = side * 0.22;
    closedArc.rotation.z = Math.PI + 0.26;
    closedEyeGroup.add(closedArc);

    if ((isWink && side === 1) || isSleepy) {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.042, 0.0085, 8, 16, Math.PI * 0.82),
        lineMat,
      );
      arc.position.set(0, isSleepy ? -0.006 : -0.01, 0.036);
      arc.rotation.z = isSleepy ? Math.PI + 0.26 : 0.26;
      eyeCenter.add(arc);
    } else {
      // Mắt cáo sáng, tỉnh táo, long lanh (hết vẻ lờ đờ)
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 16), scleraMat);
      sclera.scale.set(1.0, 1.08, 0.3);
      eyeCenter.add(sclera);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.046, 20, 16), irisMat);
      iris.scale.set(1.0, 1.08, 0.3);
      iris.position.set(0, 0.0, 0.008);
      eyeCenter.add(iris);

      const irisGlow = new THREE.Mesh(new THREE.SphereGeometry(0.033, 14, 10), irisGlowMat);
      irisGlow.scale.set(1.02, 0.66, 0.3);
      irisGlow.position.set(0, -0.015, 0.012);
      eyeCenter.add(irisGlow);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 14, 10), pupilMat);
      pupil.scale.set(0.98, 1.1, 0.3);
      pupil.position.set(0, 0.002, 0.016);
      eyeCenter.add(pupil);

      const hi1 = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 10, 8), highlightMat);
      hi1.position.set(-0.015, 0.02, 0.022);
      const hi2 = new THREE.Mesh(new THREE.SphereGeometry(0.0068, 8, 6), highlightMat);
      hi2.position.set(0.013, -0.015, 0.022);
      eyeCenter.add(hi1, hi2);

      if (isSparkle) {
        const star = new THREE.Mesh(
          new THREE.ShapeGeometry(createFivePointStarShape(0.015, 0.0065)),
          highlightMat,
        );
        star.position.set(0.008, 0.012, 0.032);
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
        hMesh.position.set(0, -0.002, 0.033);
        eyeCenter.add(hMesh);
      }

      // Viền mắt trên tươi sáng, chỉ hạ mí ngầu khi chọn fox_cool (bình thường mắt mở to vui vẻ)
      const lashRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.053, 0.0075, 8, 20, Math.PI * 0.88),
        lineMat,
      );
      lashRim.scale.set(1.02, 1.04, 0.44);
      lashRim.position.set(0, 0.004, 0.017);
      lashRim.rotation.z = 0.1;
      eyeCenter.add(lashRim);

      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.056, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
        furDarkMat,
      );
      lid.scale.set(1.04, 1.04, 0.46);
      lid.userData.baseScaleY = isCool ? 0.52 : 0.04;
      lid.userData.baseY = isCool ? 0.022 : 0.054;
      lid.scale.y = lid.userData.baseScaleY as number;
      lid.position.set(0, lid.userData.baseY as number, 0.005);
      eyelids.push(lid);
      eyeCenter.add(lid);
    }

    openEyeGroup.add(eyeCenter);

    // Lông mày cong tươi tắn (CHỈ nghiêng buồn khi là fox_pout!)
    const brow = new THREE.Mesh(
      new THREE.TorusGeometry(0.041, 0.0078, 8, 14, Math.PI * 0.58),
      browMat,
    );
    const browY = isPout
      ? eyeY + 0.062
      : isCool
        ? side === -1
          ? eyeY + 0.076
          : eyeY + 0.064
        : eyeY + 0.07;
    const browRotZ = isPout
      ? Math.PI * 0.21 - side * 0.24
      : isCool
        ? side === -1
          ? Math.PI * 0.21 - 0.14
          : Math.PI * 0.21 + 0.14
        : Math.PI * 0.21 + side * 0.06;
    brow.position.set(side * 0.098, browY, 0.22);
    brow.rotation.y = side * 0.22;
    brow.rotation.z = browRotZ;
    root.add(brow);
  });

  root.add(openEyeGroup, closedEyeGroup);

  // 5. Miệng Cáo Đỏ vui tươi (không còn nét buồn)
  const mouthY = ANIMAL_HEAD_CY - 0.072;
  const mouthZ = 0.264;
  if (expr === 'fox_sparkle' || expr === 'fox_wink') {
    const mouthCavity = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 14, 10),
      clayMat('#7D2337', 0.45),
    );
    mouthCavity.scale.set(1.28, 0.88, 0.4);
    mouthCavity.position.set(0, mouthY - 0.004, mouthZ + 0.002);
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), tongueMat);
    tongue.scale.set(1.15, 0.62, 0.4);
    tongue.position.set(0, mouthY - 0.014, mouthZ + 0.009);
    root.add(mouthCavity, tongue);
  } else if (expr === 'fox_pout') {
    const pout = new THREE.Mesh(
      new THREE.TorusGeometry(0.026, 0.0075, 8, 14, Math.PI * 0.82),
      lineMat,
    );
    pout.position.set(0, mouthY - 0.008, mouthZ + 0.012);
    pout.rotation.z = 0.26;
    root.add(pout);
  } else if (expr === 'fox_sleepy') {
    const oMouth = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 10, 8),
      clayMat('#8F4C46', 0.52),
    );
    oMouth.scale.set(1.0, 1.15, 0.45);
    oMouth.position.set(0, mouthY - 0.004, mouthZ + 0.005);
    root.add(oMouth);
  } else if (expr === 'fox_love') {
    [-1, 1].forEach((s) => {
      const curl = new THREE.Mesh(
        new THREE.TorusGeometry(0.016, 0.005, 8, 12, Math.PI),
        lineMat,
      );
      curl.position.set(s * 0.015, mouthY - 0.002, mouthZ + 0.005);
      curl.rotation.z = Math.PI;
      root.add(curl);
    });
  } else if (expr === 'fox_cool') {
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.032, 0.0055, 8, 16, Math.PI * 0.68),
      lineMat,
    );
    smile.position.set(0.008, mouthY + 0.005, mouthZ + 0.003);
    smile.rotation.z = Math.PI + 0.56;
    root.add(smile);
  } else {
    // Default 'fox_smirk': miệng cười toe tươi, lúm đồng tiền hai bên -> rõ ràng đang vui
    addOpenSmileMouth(root, mouthY + 0.01, mouthZ + 0.02, 0.03, 0.026, tongueMat);
    [-1, 1].forEach((s) => {
      const dimple = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), lineMat);
      dimple.scale.set(1.15, 0.7, 0.4);
      dimple.position.set(s * 0.043, mouthY + 0.012, mouthZ + 0.02);
      root.add(dimple);
    });
  }

  if (config.blush) {
    const blushMat = clayMat('#FF7D8C', 0.68, 0.01);
    ([-1, 1] as const).forEach((s) => {
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), blushMat);
      blush.scale.set(1.26, 0.68, 0.28);
      blush.position.set(s * 0.148, ANIMAL_HEAD_CY - 0.032, 0.208);
      blush.rotation.y = s * 0.44;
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
    snoutZ: 0.272,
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

// ==================== MŨ ĐỘI ĐỈNH ĐẦU (KHÔNG CHE MẮT · CÓ LỖ TAI ĐẸP) ====================

function getHatBaseKind(headItem: HeadItemStyle): string {
  if (headItem === 'khan_ran_boy') return 'khan_ran';
  return headItem.replace(/_(girl|boy)$/, '');
}

// ==================== MŨ ÔM SÁT ĐẦU (không còn lơ lửng trên đầu trọc) ====================

// Đường viền đầu (khớp createSmoothChibiHeadGeometry) dùng để mũ ôm đúng dáng đầu
const HEAD_PROFILE: [number, number][] = [
  [-0.176, 0.0],
  [-0.172, 0.07],
  [-0.152, 0.128],
  [-0.112, 0.18],
  [-0.052, 0.222],
  [0.015, 0.25],
  [0.085, 0.258],
  [0.148, 0.238],
  [0.2, 0.188],
  [0.232, 0.11],
  [0.242, 0.04],
  [0.244, 0.0],
];

function headFitScale(species: CharacterSpecies): {sx: number; sy: number; sz: number} {
  return species === 'fox' ? {sx: 1.1, sy: 0.98, sz: 0.95} : {sx: 1.0, sy: 1.0, sz: 0.94};
}

/** Bán kính mặt đầu tại độ cao yL (toạ độ cục bộ của đầu, chưa nhân scale). */
function headRadiusAt(yL: number): number {
  for (let i = 0; i < HEAD_PROFILE.length - 1; i++) {
    const [y0, r0] = HEAD_PROFILE[i];
    const [y1, r1] = HEAD_PROFILE[i + 1];
    if (yL >= y0 && yL <= y1) {
      const t = (yL - y0) / (y1 - y0 || 1);
      return r0 + (r1 - r0) * t;
    }
  }
  return 0;
}

/** Chỏm mũ ôm sát đầu từ độ cao yFrom trở lên, dày thêm `offset`. */
function buildFitDome(
  species: CharacterSpecies,
  mat: THREE.Material,
  yFrom: number,
  offset: number,
): THREE.Mesh {
  const pts: THREE.Vector2[] = [new THREE.Vector2(headRadiusAt(yFrom) + offset, yFrom)];
  HEAD_PROFILE.forEach(([y, r]) => {
    if (y > yFrom + 0.004) {
      pts.push(new THREE.Vector2(r < 0.001 ? 0 : r + offset, y + (r < 0.001 ? offset : offset * 0.35)));
    }
  });
  const geo = new THREE.LatheGeometry(pts, 40);
  const mesh = new THREE.Mesh(geo, mat);
  const sc = headFitScale(species);
  mesh.scale.set(sc.sx, sc.sy, sc.sz);
  mesh.position.set(0, ANIMAL_HEAD_CY, -0.01);
  return mesh;
}

/** Vòng viền (mép mũ / băng) ôm sát đầu tại độ cao yL. */
function buildFitBand(
  species: CharacterSpecies,
  mat: THREE.Material,
  yL: number,
  tube: number,
  offset: number,
): THREE.Mesh {
  const R = headRadiusAt(yL) + offset;
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 10, 40), mat);
  const sc = headFitScale(species);
  mesh.rotation.x = Math.PI / 2;
  mesh.scale.set(sc.sx, sc.sz, 1);
  mesh.position.set(0, ANIMAL_HEAD_CY + yL * sc.sy, -0.01);
  return mesh;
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
  const crownScaleX = isFox ? 1.07 : 1.03;
  // Đặt mũ cao ráo trên đỉnh trán, hoàn toàn phía trên chân mày (eyeY + 0.072 ~ 0.351)
  const crownY = ANIMAL_HEAD_CY + 0.184;
  // Mũ đội ôm sát đầu (tóc đã bỏ nên không cần nâng cao như trước)
  const hatY = crownY - 0.04;
  const crownZ = -0.012;

  const grp = new THREE.Group();

  switch (baseKind) {
    case 'cap':
    case 'rainbow_cap': {
      const capCol = col || (baseKind === 'rainbow_cap' ? '#F2B44D' : '#4B86B4');
      const capMat = clayMat(capCol, 0.62);
      const darkCapMat = clayMat(shadeColorHex(capCol, -0.14), 0.66);
      const trimMat = clayMat('#F7F3EA', 0.64);

      // Chỏm mũ + viền mũ ôm đúng dáng đầu
      const dome = buildFitDome(species, capMat, 0.124, 0.013);
      const sweatband = buildFitBand(species, darkCapMat, 0.126, 0.016, 0.012);

      // Lưỡi trai hơi hếch nhẹ lên để lộ trọn mắt & chân mày
      const visorShape = new THREE.Shape();
      visorShape.moveTo(-0.2, 0);
      visorShape.bezierCurveTo(-0.19, 0.18, -0.1, 0.255, 0, 0.265);
      visorShape.bezierCurveTo(0.1, 0.255, 0.19, 0.18, 0.2, 0);
      visorShape.quadraticCurveTo(0, 0.04, -0.2, 0);

      const visorGeo = new THREE.ExtrudeGeometry(visorShape, {
        depth: 0.014,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.006,
        bevelSegments: 2,
        curveSegments: 16,
      });
      visorGeo.rotateX(Math.PI / 2 - 0.07);
      const visor = new THREE.Mesh(visorGeo, capMat);
      visor.position.set(0, ANIMAL_HEAD_CY + 0.112, 0.15);

      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), darkCapMat);
      btn.scale.set(1, 0.55, 1);
      btn.position.set(0, ANIMAL_HEAD_CY + 0.26, -0.01);
      grp.add(dome, sweatband, visor, btn);

      if (baseKind === 'cap') {
        const emblem = new THREE.Mesh(
          new RoundedBoxGeometry(0.08, 0.042, 0.014, 2, 0.006),
          trimMat,
        );
        emblem.position.set(0, ANIMAL_HEAD_CY + 0.17, 0.214);
        emblem.rotation.x = -0.55;
        grp.add(emblem);
      } else {
        const rbColors = ['#F2646D', '#F6C145', '#68C27C', '#5EA8E8'];
        rbColors.forEach((rc, idx) => {
          const arc = new THREE.Mesh(
            new THREE.TorusGeometry(0.05 - idx * 0.01, 0.007, 8, 16, Math.PI),
            clayMat(rc, 0.55),
          );
          arc.position.set(0, ANIMAL_HEAD_CY + 0.165, 0.212);
          arc.rotation.x = -0.55;
          grp.add(arc);
        });
      }

      addEarCutoutsToCrown(grp, species, capCol, 0.012);
      return grp;
    }

    case 'beret': {
      const beretMat = clayMat(col, 0.66);
      const rimMat = clayMat(shadeColorHex(col, -0.14), 0.72);
      const pts = [
        new THREE.Vector2(0.22, -0.006),
        new THREE.Vector2(0.244, 0.0),
        new THREE.Vector2(0.292, 0.026),
        new THREE.Vector2(0.3, 0.072),
        new THREE.Vector2(0.215, 0.106),
        new THREE.Vector2(0.088, 0.114),
        new THREE.Vector2(0.0, 0.108),
      ];
      const beretGeo = new THREE.LatheGeometry(pts, 28);
      beretGeo.scale(crownScaleX, 0.94, 0.98);

      const beretGrp = new THREE.Group();
      beretGrp.position.set(0, hatY - 0.004, crownZ - 0.008);
      beretGrp.rotation.x = -0.12;

      const beretBody = new THREE.Mesh(beretGeo, beretMat);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.226, 0.017, 10, 28), rimMat);
      band.rotation.x = Math.PI / 2;
      band.scale.set(crownScaleX, 0.98, 1.0);
      const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.022, 6, 8), rimMat);
      stem.position.set(0.01, 0.114, 0);
      beretGrp.add(beretBody, band, stem);
      grp.add(beretGrp);

      addEarCutoutsToCrown(grp, species, col, 0.018);
      return grp;
    }

    case 'beanie':
    case 'cc_beanie': {
      const knitCol = col || (baseKind === 'cc_beanie' ? '#6E4730' : '#D89A48');
      const knitMat = clayMat(knitCol, 0.78);
      const cuffMat = clayMat(shadeColorHex(knitCol, -0.1), 0.8);

      const dome = buildFitDome(species, knitMat, 0.11, 0.016);
      const cuff = buildFitBand(species, cuffMat, 0.122, 0.032, 0.02);
      grp.add(dome, cuff);

      if (baseKind === 'beanie') {
        const pom = new THREE.Mesh(
          new THREE.SphereGeometry(0.054, 14, 12),
          clayMat('#F8F4EC', 0.82),
        );
        pom.position.set(0, ANIMAL_HEAD_CY + 0.29, -0.01);
        grp.add(pom);
      } else {
        const ccTex = getCCBeanieBadgeTexture();
        const ccBadge = new THREE.Mesh(
          new RoundedBoxGeometry(0.1, 0.052, 0.016, 2, 0.007),
          new THREE.MeshStandardMaterial({color: '#FFFFFF', map: ccTex, roughness: 0.72}),
        );
        ccBadge.position.set(0, ANIMAL_HEAD_CY + 0.125, 0.262);
        grp.add(ccBadge);
      }

      addEarCutoutsToCrown(grp, species, knitCol, 0.016);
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
        new THREE.CylinderGeometry(0.226, 0.25, 0.132, 28),
        hatMat,
      );
      bucketCrown.scale.set(crownScaleX, 1, 0.98);
      bucketCrown.position.set(0, hatY + 0.036, crownZ);

      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.226, 0.226, 0.02, 28), hatMat);
      topCap.scale.set(crownScaleX, 1, 0.98);
      topCap.position.set(0, hatY + 0.102, crownZ);

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.249, 0.255, 0.03, 28), bandMat);
      band.scale.set(crownScaleX, 1, 0.98);
      band.position.set(0, hatY - 0.022, crownZ);

      // Vành mũ bucket xòe ngang thanh thoát (chỉ hạ -0.028 nên không bao giờ che mắt)
      const brimPts = [
        new THREE.Vector2(0.25, -0.008),
        new THREE.Vector2(0.325, -0.018),
        new THREE.Vector2(0.388, -0.028),
        new THREE.Vector2(0.384, -0.014),
        new THREE.Vector2(0.32, -0.005),
        new THREE.Vector2(0.25, 0.004),
      ];
      const brimGeo = new THREE.LatheGeometry(brimPts, 32);
      brimGeo.scale(crownScaleX, 1, 0.98);
      const brim = new THREE.Mesh(brimGeo, hatMat);
      brim.position.set(0, hatY - 0.02, crownZ);
      grp.add(bucketCrown, topCap, band, brim);

      if (baseKind === 'frog_bucket') {
        const scleraMat = glossyClayMat('#FFFFFF', 0.18);
        const pupilMat = glossyClayMat('#1B1D24', 0.12);
        [-1, 1].forEach((side) => {
          const bump = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), hatMat);
          bump.position.set(side * 0.095, hatY + 0.122, 0.125);
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), scleraMat);
          eye.position.set(side * 0.095, hatY + 0.126, 0.158);
          const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), pupilMat);
          pupil.position.set(side * 0.095, hatY + 0.128, 0.19);
          grp.add(bump, eye, pupil);
        });
      } else if (baseKind === 'chick_hat') {
        const beakMat = glossyClayMat('#F27E24', 0.36);
        const pupilMat = glossyClayMat('#1B1D24', 0.14);
        const beak = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), beakMat);
        beak.scale.set(1.26, 0.56, 1.0);
        beak.position.set(0, hatY + 0.024, 0.244);
        const tuft = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.04, 6, 8), hatMat);
        tuft.position.set(0, hatY + 0.138, 0.026);
        grp.add(beak, tuft);
        [-1, 1].forEach((side) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), pupilMat);
          eye.position.set(side * 0.082, hatY + 0.054, 0.232);
          const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.021, 8, 8), clayMat('#F58E9A', 0.65));
          cheek.scale.set(1.1, 0.72, 0.4);
          cheek.position.set(side * 0.122, hatY + 0.022, 0.22);
          grp.add(eye, cheek);
        });
      } else if (baseKind === 'cloud_bucket') {
        const cloudMat = clayMat('#FFFFFF', 0.64);
        [
          [0, hatY + 0.038, 0.238, 0.033],
          [-0.032, hatY + 0.028, 0.232, 0.026],
          [0.032, hatY + 0.028, 0.232, 0.026],
        ].forEach(([cx, cy, cz, r]) => {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cloudMat);
          puff.scale.set(1.1, 0.9, 0.6);
          puff.position.set(cx, cy, cz);
          grp.add(puff);
        });
      } else {
        const tagPatch = new THREE.Mesh(
          new RoundedBoxGeometry(0.074, 0.036, 0.013, 2, 0.008),
          clayMat('#FAF5EE', 0.65),
        );
        tagPatch.position.set(0, hatY + 0.036, 0.232);
        const tagInner = new THREE.Mesh(
          new RoundedBoxGeometry(0.042, 0.014, 0.015, 1, 0.004),
          clayMat('#D99B72', 0.62),
        );
        tagInner.position.set(0, hatY + 0.036, 0.234);
        grp.add(tagPatch, tagInner);
      }

      addEarCutoutsToCrown(grp, species, hatCol, 0.045);
      return grp;
    }

    case 'sunhat':
    case 'sunflower_hat': {
      const isSunflower = baseKind === 'sunflower_hat';
      const hatMat = clayMat(col || (isSunflower ? '#F39A27' : '#EBD08E'), 0.72);
      const ribbonMat = clayMat(isSunflower ? '#8C522E' : '#E57A6B', 0.65);

      const pts = [
        new THREE.Vector2(0.258, 0.004),
        new THREE.Vector2(0.356, -0.01),
        new THREE.Vector2(0.455, -0.024),
        new THREE.Vector2(0.451, -0.01),
        new THREE.Vector2(0.358, 0.004),
        new THREE.Vector2(0.262, 0.016),
        new THREE.Vector2(0.23, 0.112),
        new THREE.Vector2(0.14, 0.132),
        new THREE.Vector2(0.0, 0.136),
      ];
      const hatGeo = new THREE.LatheGeometry(pts, 32);
      hatGeo.scale(crownScaleX, 1.0, 0.98);
      const sunhat = new THREE.Mesh(hatGeo, hatMat);
      sunhat.position.set(0, hatY - 0.014, crownZ);

      const ribbon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.266, 0.03, 28),
        ribbonMat,
      );
      ribbon.scale.set(crownScaleX, 1, 0.98);
      ribbon.position.set(0, hatY + 0.012, crownZ);
      grp.add(sunhat, ribbon);

      if (isSunflower) {
        const crownMat = clayMat('#FFD646', 0.68);
        const flwGrp = new THREE.Group();
        flwGrp.position.set(0.125, hatY + 0.056, 0.222);
        flwGrp.rotation.x = -0.34;
        const core = new THREE.Mesh(
          new THREE.SphereGeometry(0.03, 10, 8),
          clayMat('#6D3E1C', 0.72),
        );
        core.scale.set(1, 1, 0.45);
        flwGrp.add(core);
        for (let p = 0; p < 10; p++) {
          const a = (p / 10) * Math.PI * 2;
          const petal = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), crownMat);
          petal.scale.set(0.65, 1.35, 0.35);
          petal.position.set(Math.cos(a) * 0.038, Math.sin(a) * 0.038, -0.004);
          petal.rotation.z = a - Math.PI / 2;
          flwGrp.add(petal);
        }
        grp.add(flwGrp);
      }

      addEarCutoutsToCrown(grp, species, col || '#EBD08E', 0.045);
      return grp;
    }

    case 'non_la': {
      const strawMat = clayMat(col || '#EBD39D', 0.72);
      const rimMat = clayMat('#C49752', 0.74);
      const strapMat = clayMat('#E0566B', 0.55);

      const nonGroup = new THREE.Group();
      nonGroup.position.set(0, hatY + 0.03, crownZ);
      nonGroup.rotation.x = -0.06;

      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.26, 32, 1, true), strawMat);
      cone.material.side = THREE.DoubleSide;
      cone.position.y = 0.11;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.011, 8, 32), rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.02;
      const ribRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.007, 6, 28), rimMat);
      ribRing.rotation.x = Math.PI / 2;
      ribRing.position.y = 0.095;
      const chinStrap = new THREE.Mesh(
        new THREE.TorusGeometry(0.268, 0.0085, 8, 24, Math.PI),
        strapMat,
      );
      chinStrap.rotation.x = Math.PI;
      chinStrap.position.set(0, -0.14, 0.035);
      nonGroup.add(cone, rim, ribRing, chinStrap);
      grp.add(nonGroup);

      addEarCutoutsToCrown(grp, species, col || '#EBD39D', 0.055);
      return grp;
    }

    case 'khan_dong': {
      const silkMat = clayMat(col || '#C93030', 0.52);
      const goldMat = clayMat('#F2C64E', 0.32, 0.28);

      const khanGroup = new THREE.Group();
      khanGroup.position.set(0, crownY - 0.048, crownZ);
      khanGroup.rotation.x = -0.08;

      for (let t = 0; t < 3; t++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.268 - t * 0.008, 0.026, 12, 32),
          silkMat,
        );
        ring.rotation.x = Math.PI / 2;
        ring.scale.set(crownScaleX, 0.96, 1.0);
        ring.position.y = t * 0.036;
        khanGroup.add(ring);
      }
      const frontPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, 0.018, 16),
        goldMat,
      );
      frontPlate.rotation.x = Math.PI / 2;
      frontPlate.position.set(0, 0.04, 0.278);
      const innerPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 0.022, 12),
        silkMat,
      );
      innerPlate.rotation.x = Math.PI / 2;
      innerPlate.position.set(0, 0.04, 0.281);
      khanGroup.add(frontPlate, innerPlate);
      grp.add(khanGroup);
      return grp;
    }

    case 'khan_ran': {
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
      bandGrp.position.set(0, crownY - 0.054, crownZ);
      bandGrp.rotation.x = -0.1;

      const wrapBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.244, 0.248, 0.06, 28, 1, true),
        khanMat,
      );
      wrapBand.material.side = THREE.DoubleSide;
      wrapBand.scale.set(crownScaleX, 1, 0.98);
      bandGrp.add(wrapBand);

      const knotX = 0.252 * crownScaleX;
      const knotMesh = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), knotMat);
      knotMesh.scale.set(0.92, 1.05, 1.08);
      knotMesh.position.set(knotX, 0.004, 0.045);
      bandGrp.add(knotMesh);

      const outerTail = new THREE.Mesh(
        new RoundedBoxGeometry(0.06, 0.112, 0.02, 3, 0.008),
        knotMat,
      );
      outerTail.position.set(knotX + 0.044, 0.024, 0.042);
      outerTail.rotation.z = -0.82;
      outerTail.rotation.y = -0.24;

      const dropTail = new THREE.Mesh(
        new RoundedBoxGeometry(0.06, 0.156, 0.02, 3, 0.008),
        knotMat,
      );
      dropTail.position.set(knotX + 0.026, -0.084, 0.056);
      dropTail.rotation.z = 0.14;

      const tailFringe = new THREE.Mesh(
        new RoundedBoxGeometry(0.062, 0.022, 0.02, 2, 0.007),
        fringeMat,
      );
      tailFringe.position.set(knotX + 0.036, -0.165, 0.062);
      tailFringe.rotation.z = 0.14;
      bandGrp.add(outerTail, dropTail, tailFringe);

      grp.add(bandGrp);
      return grp;
    }

    case 'picnic_bonnet': {
      // Mũ TAI BÈO caro (bucket hat vành rộng mềm rủ, viền nhấp nhô) cho học sinh
      const checkCol = col || '#DE3F3F';
      const mkCheckMat = (repX: number, repY: number) => {
        const tex = getGinghamTexture(checkCol, repX, repY);
        return tex
          ? new THREE.MeshStandardMaterial({
              color: '#FFFFFF',
              map: tex,
              roughness: 0.7,
              side: THREE.DoubleSide,
            })
          : clayMat(checkCol, 0.7);
      };
      const sideMat = mkCheckMat(12, 1); // thân mũ: ô vuông ~0.06
      const planarMat = mkCheckMat(6, 6); // vành & nắp mũ: UV phẳng
      const topMat = mkCheckMat(4, 4);
      const trimMat = clayMat(checkCol, 0.6);
      const trimDarkMat = clayMat(shadeColorHex(checkCol, -0.1), 0.6);

      // Thân mũ hơi loe xuống (giống bucket hat) + nắp đỉnh phẳng bo nhẹ
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.218, 0.25, 0.13, 32, 1, true), sideMat);
      crown.scale.set(crownScaleX, 1, 0.98);
      crown.position.set(0, hatY + 0.036, crownZ);

      const topDisc = new THREE.Mesh(new THREE.CircleGeometry(0.218, 32), topMat);
      topDisc.rotation.x = -Math.PI / 2;
      topDisc.scale.set(crownScaleX, 0.98, 1);
      topDisc.position.set(0, hatY + 0.101, crownZ);
      const topPiping = new THREE.Mesh(new THREE.TorusGeometry(0.218, 0.0075, 8, 36), trimMat);
      topPiping.rotation.x = Math.PI / 2;
      topPiping.scale.set(crownScaleX, 0.98, 1);
      topPiping.position.set(0, hatY + 0.101, crownZ);

      // Vành mũ rộng, rủ mềm xuống hai bên & phía sau, phía trước nâng nhẹ để không che mắt
      const innerR = 0.248;
      const outerR = 0.43;
      const droopSide = 0.052;
      const droopFront = 0.022;
      const waves = 9;
      const segU = 72;
      const segV = 6;
      const brimPos: number[] = [];
      const brimUv: number[] = [];
      const brimIdx: number[] = [];
      const brimPt = (u: number, v: number): [number, number, number] => {
        const th = u * Math.PI * 2;
        const r = innerR + (outerR - innerR) * v;
        const front = Math.pow(Math.max(0, Math.cos(th)), 1.4);
        const droop = droopSide + (droopFront - droopSide) * front;
        const y = -droop * Math.pow(v, 1.6) + Math.sin(th * waves) * 0.009 * v * v;
        return [Math.sin(th) * r * crownScaleX, y, Math.cos(th) * r * 0.98];
      };
      for (let iv = 0; iv <= segV; iv++) {
        for (let iu = 0; iu <= segU; iu++) {
          const [x, y, z] = brimPt(iu / segU, iv / segV);
          brimPos.push(x, y, z);
          brimUv.push(x / (outerR * 2 * crownScaleX) + 0.5, z / (outerR * 2 * 0.98) + 0.5);
        }
      }
      const strideU = segU + 1;
      for (let iv = 0; iv < segV; iv++) {
        for (let iu = 0; iu < segU; iu++) {
          const a = iv * strideU + iu;
          const b = a + strideU;
          brimIdx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
      const brimGeo = new THREE.BufferGeometry();
      brimGeo.setAttribute('position', new THREE.Float32BufferAttribute(brimPos, 3));
      brimGeo.setAttribute('uv', new THREE.Float32BufferAttribute(brimUv, 2));
      brimGeo.setIndex(brimIdx);
      brimGeo.computeVertexNormals();
      const brim = new THREE.Mesh(brimGeo, planarMat);
      brim.position.set(0, hatY - 0.02, crownZ);

      // Viền bo mép vành (ống nhỏ màu đỏ chạy theo mép nhấp nhô)
      const edgePts: THREE.Vector3[] = [];
      for (let i = 0; i < 96; i++) {
        const [x, y, z] = brimPt(i / 96, 1);
        edgePts.push(new THREE.Vector3(x, y, z));
      }
      const edgeTube = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edgePts, true), 128, 0.0065, 6, true),
        trimMat,
      );
      edgeTube.position.copy(brim.position);

      // Dải ruy băng đỏ quanh chân thân mũ + nơ nhỏ lệch bên phải phía trước
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.2535, 0.2575, 0.034, 32), trimMat);
      band.scale.set(crownScaleX, 1, 0.98);
      band.position.set(0, hatY - 0.006, crownZ);

      const bow = new THREE.Group();
      const bowAng = 0.62;
      bow.position.set(
        Math.sin(bowAng) * 0.262 * crownScaleX,
        hatY - 0.004,
        crownZ + Math.cos(bowAng) * 0.262 * 0.98,
      );
      bow.rotation.y = bowAng;
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), trimDarkMat);
      knot.scale.set(1, 1, 0.8);
      knot.position.z = 0.004;
      bow.add(knot);
      [-1, 1].forEach((sd) => {
        const wing = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), trimMat);
        wing.scale.set(1.3, 0.8, 0.4);
        wing.position.set(sd * 0.03, 0.002, 0.002);
        wing.rotation.z = sd * 0.25;
        const tail = new THREE.Mesh(new RoundedBoxGeometry(0.016, 0.052, 0.006, 2, 0.003), trimMat);
        tail.position.set(sd * 0.016, -0.036, 0.0);
        tail.rotation.z = sd * 0.22;
        bow.add(wing, tail);
      });

      grp.add(crown, topDisc, topPiping, brim, edgeTube, band, bow);

      addEarCutoutsToCrown(grp, species, checkCol, 0.014);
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
      const haloY = ANIMAL_HEAD_CY + 0.35;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.018, 12, 34), haloMat);
      halo.rotation.x = Math.PI / 2 + 0.08;
      halo.position.set(0, haloY, -0.02);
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
      crownGrp.position.set(0, isFox ? crownY + 0.066 : crownY + 0.078, isFox ? 0.018 : 0.046);
      crownGrp.scale.setScalar(isFox ? 0.8 : 0.58);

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
        new THREE.TorusGeometry(0.272 * crownScaleX, 0.02, 10, 28, Math.PI),
        hpMat,
      );
      band.position.set(0, ANIMAL_HEAD_CY + 0.032, 0.032);
      band.rotation.x = 0.22;
      grp.add(band);

      [-1, 1].forEach((side) => {
        const cup = new THREE.Mesh(
          new RoundedBoxGeometry(0.064, 0.152, 0.144, 3, 0.028),
          hpMat,
        );
        cup.position.set(side * (0.272 * crownScaleX), ANIMAL_HEAD_CY + 0.008, 0.032);
        const pad = new THREE.Mesh(
          new RoundedBoxGeometry(0.026, 0.128, 0.12, 3, 0.012),
          cushionMat,
        );
        pad.position.set(side * (0.25 * crownScaleX), ANIMAL_HEAD_CY + 0.008, 0.032);
        grp.add(cup, pad);
      });
      return grp;
    }

    case 'flower_crown': {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.236, 0.013, 8, 26),
        clayMat('#5E9E69', 0.72),
      );
      band.rotation.x = Math.PI / 2 - 0.18;
      band.scale.set(crownScaleX, 0.98, 1);
      band.position.set(0, (crownY - 0.024) - 0.016, 0.01);
      grp.add(band);

      const petalGeo = new THREE.SphereGeometry(0.016, 10, 8);
      petalGeo.scale(0.85, 1.15, 0.45);
      const coreMat = clayMat('#F7C844', 0.58);
      for (let i = -2; i <= 2; i++) {
        const ang = i * 0.42;
        const flowerGrp = new THREE.Group();
        flowerGrp.position.set(
          Math.sin(ang) * 0.228 * crownScaleX,
          (crownY - 0.024) - 0.018 + Math.cos(ang) * 0.028,
          Math.cos(ang) * 0.228,
        );
        flowerGrp.rotation.y = ang;
        flowerGrp.rotation.x = -0.3;
        const pMat = clayMat(i % 2 === 0 ? col || '#F7A8B8' : '#FFF3B8', 0.62);
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2;
          const petal = new THREE.Mesh(petalGeo, pMat);
          petal.position.set(Math.cos(pa) * 0.018, Math.sin(pa) * 0.018, 0);
          petal.rotation.z = pa - Math.PI / 2;
          flowerGrp.add(petal);
        }
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), coreMat);
        bud.scale.set(1, 1, 0.65);
        bud.position.z = 0.005;
        flowerGrp.add(bud);
        grp.add(flowerGrp);
      }
      return grp;
    }

    case 'ribbon_bow': {
      // Nơ cài tóc: nơ nhỏ xinh kẹp nghiêng ở phía trên bên phải đầu + 2 kẹp tóc nhỏ.
      // (Đã bỏ vành cài hình vòng cung bay lơ lửng gây lỗi.)
      const bowMat = clayMat(col || '#6BAEE6', 0.5);
      const bowLightMat = clayMat(shadeColorHex(col || '#6BAEE6', 0.14), 0.5);
      const knotMat = clayMat(shadeColorHex(col || '#6BAEE6', -0.12), 0.54);
      const clipMat = new THREE.MeshStandardMaterial({
        color: '#F2D58A',
        roughness: 0.26,
        metalness: 0.55,
      });

      // Điểm trên mặt đầu (phía trên-phải, hơi lệch trước) + pháp tuyến hướng ra ngoài
      const surfPos = new THREE.Vector3(0.18 * crownScaleX, ANIMAL_HEAD_CY + 0.172, 0.112);
      const surfNormal = new THREE.Vector3(0.6, 0.68, 0.42).normalize();

      const bowGrp = new THREE.Group();
      bowGrp.position.copy(surfPos).addScaledVector(surfNormal, 0.024);
      bowGrp.lookAt(bowGrp.position.clone().add(surfNormal));
      bowGrp.rotateZ(0.42);

      [-1, 1].forEach((side) => {
        const loop = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), bowMat);
        loop.scale.set(1.2, 0.78, 0.46);
        loop.position.set(side * 0.052, 0, 0);
        loop.rotation.z = side * 0.18;
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), bowLightMat);
        inner.scale.set(1.15, 0.7, 0.4);
        inner.position.set(side * 0.056, 0, 0.012);
        inner.rotation.z = side * 0.18;
        const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.04, 6, 8), bowMat);
        tail.position.set(side * 0.026, -0.046, -0.004);
        tail.rotation.z = side * 0.42;
        bowGrp.add(loop, inner, tail);
      });
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.023, 12, 10), knotMat);
      knot.scale.set(1, 1, 0.8);
      knot.position.set(0, 0, 0.008);
      bowGrp.add(knot);
      grp.add(bowGrp);

      // Hai kẹp tóc nhỏ màu vàng nằm sát mặt đầu, cạnh nơ
      const clipSpots: [number, number, number][] = [
        [0.12, 0.2, 0.066],
        [0.136, 0.18, 0.052],
      ];
      clipSpots.forEach(([cx, cy, cz], idx) => {
        const clipPos = new THREE.Vector3(cx * crownScaleX, ANIMAL_HEAD_CY + cy, cz);
        const n = new THREE.Vector3(cx, 0.78, cz + 0.1).normalize();
        const clip = new THREE.Mesh(new RoundedBoxGeometry(0.056, 0.011, 0.012, 2, 0.005), clipMat);
        clip.position.copy(clipPos).addScaledVector(n, 0.01);
        clip.lookAt(clip.position.clone().add(n));
        clip.rotateZ(idx === 0 ? 0.9 : 0.55);
        grp.add(clip);
      });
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
  const eyeX = isFox ? 0.098 : 0.095;
  const eyeY = ANIMAL_HEAD_CY + 0.024;
  const glassZ = isFox ? 0.272 : 0.268;
  const templeX = isFox ? 0.27 : 0.258;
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
    const starShape = createFivePointStarShape(0.068, 0.036);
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
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.044, 12), lensMat);
      lens.position.set(side * eyeX, eyeY + 0.002, glassZ + 0.005);
      lens.rotation.y = side * 0.16;
      grp.add(starFrame, lens);
    });
  } else {
    const isSun = base === 'sunglasses';
    const lensMat = glossyClayMat('#1A1D24', 0.1);
    ([-1, 1] as const).forEach((side) => {
      const gx = side * eyeX;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.059, 0.008, 8, 22), frameMat);
      rim.position.set(gx, eyeY, glassZ);
      rim.rotation.y = side * 0.16;
      grp.add(rim);
      if (isSun) {
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.053, 0.009, 18), lensMat);
        lens.rotation.x = Math.PI / 2;
        lens.rotation.z = -side * 0.16;
        lens.position.set(gx, eyeY, glassZ - 0.003);
        grp.add(lens);
      }
      const pStart = new THREE.Vector3(side * (eyeX + 0.056), eyeY + 0.004, glassZ - 0.008);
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

  const bridge = new THREE.Mesh(new RoundedBoxGeometry(0.054, 0.011, 0.011, 2, 0.004), frameMat);
  bridge.position.set(0, eyeY + 0.008, glassZ + 0.006);
  grp.add(bridge);

  return grp;
}
