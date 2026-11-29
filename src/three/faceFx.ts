import * as THREE from 'three';
import type {CharacterSpecies, ExpressionStyle, EyeStyle} from '../types/game';

/**
 * Hiệu ứng động trên mặt: bong bóng kẹo cao su (nổ), nước mắt lấp lánh, tim bay.
 * Trả về hàm update(elapsedSeconds) — được gọi mỗi khung hình từ updateAvatarRigAnimation.
 */
export type FaceFx = (elapsed: number) => void;

const easeOut = (t: number): number => 1 - Math.pow(1 - t, 3);
const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

export function createFaceFx(
  expr: ExpressionStyle,
  eye: EyeStyle,
  parent: THREE.Object3D,
  snoutZ: number,
  mouthY: number,
  eyeY: number,
  species: CharacterSpecies,
): FaceFx | undefined {
  const phase = Math.random() * 10;
  const fns: FaceFx[] = [];
  if (expr === 'fox_cool') {
    fns.push(gumBubble(parent, phase, snoutZ, mouthY));
  }
  if (expr === 'bunny_bubble') {
    // Thỏ nữ: bong bóng nằm chính giữa mõm, đẩy nhẹ ra trước
    fns.push(gumBubble(parent, phase, snoutZ + 0.004, mouthY - 0.004, 0));
  }
  if (expr === 'bunny_pout' || expr === 'fox_pout') {
    fns.push(tears(parent, phase, species === 'fox' ? 0.246 : 0.244, eyeY));
  }
  if (expr === 'bunny_love' || expr === 'fox_love' || eye === 'bunny_love' || eye === 'fox_love') {
    fns.push(hearts(parent, phase, snoutZ, mouthY));
  }
  if (!fns.length) return undefined;
  return (e) => fns.forEach((f) => f(e));
}

/** Thổi bong bóng singum ở mõm Cáo Đỏ (fox_cool) và Thỏ Xinh (bunny_bubble). */
function gumBubble(
  parent: THREE.Object3D,
  ph: number,
  z: number,
  y: number,
  x = 0.015,
): FaceFx {
  const g = new THREE.Group();
  g.position.set(x, y + 0.004, z + 0.004);
  parent.add(g);

  const bubble = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 18),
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

  const fragGeo = new THREE.SphereGeometry(0.011, 8, 6);
  const frags = Array.from({length: 10}, (_, i) => {
    const m = new THREE.Mesh(
      fragGeo,
      new THREE.MeshBasicMaterial({color: '#FF8FBF', transparent: true, opacity: 0}),
    );
    m.visible = false;
    g.add(m);
    const a = (i / 10) * Math.PI * 2 + (i % 3) * 0.2;
    return {m, dx: Math.cos(a), dy: Math.sin(a), sp: 0.095 + (i % 4) * 0.02};
  });

  const T = 5.4;
  const R = 0.092;
  return (elapsed) => {
    const t = (elapsed + ph) % T;
    let showFrag = false;
    let fragU = 0;
    if (t < 0.5) {
      bubble.visible = false;
    } else if (t < 3.3) {
      const u = (t - 0.5) / 2.8;
      const r = R * easeOut(u) + 0.004;
      bubble.visible = true;
      bubble.scale.setScalar(r * (1 + 0.025 * u * Math.sin(t * 14)));
      bubble.position.z = r * 0.65;
    } else if (t < 3.65) {
      bubble.visible = true;
      bubble.scale.setScalar(R * (1.05 + 0.045 * Math.sin(t * 80)));
      bubble.position.z = R * 0.7;
    } else if (t < 4.5) {
      bubble.visible = false;
      showFrag = true;
      fragU = (t - 3.65) / 0.85;
    } else {
      bubble.visible = false;
    }
    frags.forEach((f) => {
      f.m.visible = showFrag && fragU < 0.55;
      if (f.m.visible) {
        const d = easeOut(clamp01(fragU * 1.85)) * f.sp * 1.5;
        f.m.position.set(f.dx * d, f.dy * d, 0.03 * (1 - fragU));
        (f.m.material as THREE.MeshBasicMaterial).opacity = 1 - fragU * 1.8;
      }
    });
  };
}

/** Giọt nước mắt long lanh khi dỗi (pout). */
function tears(parent: THREE.Object3D, ph: number, z: number, eyeY: number): FaceFx {
  const geo = new THREE.SphereGeometry(0.014, 10, 8);
  geo.scale(0.8, 1.25, 0.45);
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
      const t = ((e + ph) * 0.52 + k) % 1;
      m.position.set(side * (0.118 + 0.01 * t), eyeY - 0.024 - 0.088 * t * t, z + 0.004);
      (m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, t * 7) * (1 - t * t) * 0.9;
      m.scale.setScalar(0.65 + 0.45 * t);
    });
  };
}

/** Tim hồng bay nhẹ khi thả tim. */
function hearts(parent: THREE.Object3D, ph: number, z: number, mouthY: number): FaceFx {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-1.1, 0.2, -0.5, 0.9, 0, 0.4);
  s.bezierCurveTo(0.5, 0.9, 1.1, 0.2, 0, -0.5);
  const geo = new THREE.ShapeGeometry(s);
  geo.scale(0.044, 0.044, 1);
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
      m.position.set(0.035 + 0.085 * t + 0.018 * Math.sin(t * 9), mouthY + 0.025 + 0.12 * t, z + 0.016);
      m.scale.setScalar(0.55 + 0.75 * Math.sin(Math.min(1, t * 1.2) * Math.PI * 0.5));
      m.rotation.z = -0.3 + 0.3 * Math.sin(t * 6);
      (m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, t * 6) * (1 - t);
    });
  };
}
