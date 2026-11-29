import * as THREE from 'three';
import {BOX_FACE_DECAL_Z} from './boxHeadSystem';
import type {ExpressionStyle, EyeStyle} from '../types/game';

/**
 * Hiệu ứng động trên mặt: bong bóng kẹo cao su (nổ), nước mắt rơi, dấu giận, tim bay.
 * Trả về hàm update(elapsedSeconds) — được gọi mỗi khung hình từ updateAvatarRigAnimation.
 */
export type FaceFx = (elapsed: number) => void;

const easeOut = (t: number): number => 1 - Math.pow(1 - t, 3);
const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

export function createFaceFx(
  expr: ExpressionStyle,
  eye: EyeStyle,
  parent: THREE.Object3D,
  isDarkFace: boolean,
): FaceFx | undefined {
  void isDarkFace;
  const phase = Math.random() * 10; // mỗi nhân vật lệch nhịp nhau
  if (expr === 'bubblegum') return gumBubble(parent, phase);
  const fns: FaceFx[] = [];
  if (expr === 'cry_wail' || eye === 'teary') fns.push(tears(parent, phase, expr === 'cry_wail'));
  if (expr === 'angry_grr') fns.push(angerMark(parent));
  if (expr === 'kiss') fns.push(hearts(parent, phase));
  if (!fns.length) return undefined;
  return (e) => fns.forEach((f) => f(e));
}

/** Thổi bong bóng: chờ -> phồng to dần -> rung -> NỔ (mảnh văng + kẹo dính quanh miệng) -> lặp. */
function gumBubble(parent: THREE.Object3D, ph: number): FaceFx {
  const Z = BOX_FACE_DECAL_Z;
  const g = new THREE.Group();
  g.position.set(0, 0.2, Z + 0.004);
  parent.add(g);

  const bubble = new THREE.Mesh(
    new THREE.SphereGeometry(1, 28, 20),
    new THREE.MeshStandardMaterial({
      color: '#FF9DC6',
      roughness: 0.22,
      transparent: true,
      opacity: 0.84,
      emissive: '#FF5FA2',
      emissiveIntensity: 0.12,
      depthWrite: false,
    }),
  );
  bubble.visible = false;
  const shine = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 8),
    new THREE.MeshBasicMaterial({color: '#FFFFFF', transparent: true, opacity: 0.8}),
  );
  shine.position.set(-0.38, 0.42, 0.62);
  shine.scale.set(1.3, 0.8, 0.5);
  bubble.add(shine);
  g.add(bubble);

  // Mảnh kẹo văng ra khi nổ
  const fragGeo = new THREE.SphereGeometry(0.011, 8, 6);
  const frags = Array.from({length: 10}, (_, i) => {
    const m = new THREE.Mesh(
      fragGeo,
      new THREE.MeshBasicMaterial({color: '#FF8FBF', transparent: true, opacity: 0}),
    );
    m.visible = false;
    g.add(m);
    const a = (i / 10) * Math.PI * 2 + (i % 3) * 0.2;
    return {m, dx: Math.cos(a), dy: Math.sin(a), sp: 0.1 + (i % 4) * 0.025};
  });

  // Kẹo dính trên mặt sau khi nổ
  const splatDefs: [number, number, number][] = [
    [-0.085, 0.03, 0.03],
    [0.09, 0.025, 0.036],
    [0.0, 0.085, 0.032],
    [0.05, -0.05, 0.026],
    [-0.05, -0.045, 0.024],
  ];
  const splats = splatDefs.map(([x, y, r]) => {
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(1, 16),
      new THREE.MeshBasicMaterial({color: '#FF86BA', transparent: true, opacity: 0, depthWrite: false}),
    );
    m.position.set(x, y, 0.001);
    m.scale.set(r * 1.2, r * 0.8, 1);
    m.visible = false;
    g.add(m);
    return {m, r};
  });

  const T = 5.4;
  const R = 0.11;
  return (elapsed) => {
    const t = (elapsed + ph) % T;
    let showFrag = false;
    let showSplat = false;
    let fragU = 0;
    if (t < 0.5) {
      bubble.visible = false;
    } else if (t < 3.3) {
      const u = (t - 0.5) / 2.8;
      const r = R * easeOut(u) + 0.004;
      bubble.visible = true;
      bubble.scale.setScalar(r * (1 + 0.025 * u * Math.sin(t * 14)));
      bubble.position.z = r * 0.55;
    } else if (t < 3.65) {
      bubble.visible = true;
      bubble.scale.setScalar(R * (1.05 + 0.045 * Math.sin(t * 80)));
      bubble.position.z = R * 0.6;
    } else if (t < 4.7) {
      bubble.visible = false;
      showFrag = true;
      showSplat = true;
      fragU = (t - 3.65) / 1.05;
    } else {
      bubble.visible = false;
    }
    frags.forEach((f) => {
      f.m.visible = showFrag && fragU < 0.5;
      if (f.m.visible) {
        const d = easeOut(clamp01(fragU * 2)) * f.sp * 1.6;
        f.m.position.set(f.dx * d, f.dy * d, 0.03 * (1 - fragU));
        (f.m.material as THREE.MeshBasicMaterial).opacity = 1 - fragU * 2;
      }
    });
    splats.forEach((s) => {
      s.m.visible = showSplat;
      if (showSplat) {
        (s.m.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - clamp01((fragU - 0.35) / 0.65));
        s.m.scale.set(s.r * (1.2 + fragU * 0.25), s.r * (0.8 + fragU * 0.2), 1);
      }
    });
  };
}

/** Nước mắt chảy dọc má. */
function tears(parent: THREE.Object3D, ph: number, heavy: boolean): FaceFx {
  const Z = BOX_FACE_DECAL_Z;
  const geo = new THREE.SphereGeometry(0.018, 10, 8);
  geo.scale(0.8, 1.3, 0.4);
  const drops = ([-1, 1] as const).flatMap((side) =>
    [0, 0.5].map((k) => {
      const m = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({color: '#8FD3FF', transparent: true, opacity: 0, depthWrite: false}),
      );
      parent.add(m);
      return {m, side, k};
    }),
  );
  return (e) => {
    drops.forEach(({m, side, k}) => {
      const t = ((e + ph) * (heavy ? 0.9 : 0.55) + k) % 1;
      m.position.set(side * (0.148 + 0.008 * t), 0.3 - 0.14 * t * t, Z + 0.004);
      (m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, t * 8) * (1 - t * t) * 0.92;
      m.scale.setScalar(0.7 + 0.5 * t);
    });
  };
}

/** Dấu "gân giận" đỏ nhấp nháy ở góc trán. */
function angerMark(parent: THREE.Object3D): FaceFx {
  const g = new THREE.Group();
  g.position.set(0.2, 0.5, BOX_FACE_DECAL_Z + 0.008);
  const mat = new THREE.MeshBasicMaterial({color: '#E5484D'});
  [-1, 1].forEach((s) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.011, 0.004), mat);
    bar.rotation.z = (s * Math.PI) / 4;
    g.add(bar);
  });
  parent.add(g);
  return (e) => {
    g.scale.setScalar(1 + 0.2 * Math.abs(Math.sin(e * 8)));
    g.rotation.z = 0.12 * Math.sin(e * 5);
  };
}

/** Tim bay ra từ môi khi chu môi. */
function hearts(parent: THREE.Object3D, ph: number): FaceFx {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-1.1, 0.2, -0.5, 0.9, 0, 0.4);
  s.bezierCurveTo(0.5, 0.9, 1.1, 0.2, 0, -0.5);
  const geo = new THREE.ShapeGeometry(s);
  geo.scale(0.05, 0.05, 1);
  const list = [0, 0.5].map((k) => {
    const m = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({color: '#FF5C8A', transparent: true, opacity: 0, depthWrite: false}),
    );
    parent.add(m);
    return {m, k};
  });
  return (e) => {
    list.forEach(({m, k}) => {
      const t = ((e + ph) / 2.4 + k) % 1;
      m.position.set(0.04 + 0.1 * t + 0.02 * Math.sin(t * 9), 0.23 + 0.13 * t, BOX_FACE_DECAL_Z + 0.015);
      m.scale.setScalar(0.6 + 0.8 * Math.sin(Math.min(1, t * 1.2) * Math.PI * 0.5));
      m.rotation.z = -0.3 + 0.3 * Math.sin(t * 6);
      (m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, t * 6) * (1 - t);
    });
  };
}
