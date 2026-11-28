import * as THREE from 'three';
import {BOX_CY, BOX_D, BOX_H, BOX_W} from './boxHeadSystem';

/**
 * Bộ tóc mới (id bắt đầu bằng "newhair_").
 * Mỗi kiểu là MỘT khối vỏ liền, to hơn đầu hộp một chút, phủ kín đỉnh đầu, hai bên và gáy
 * -> không còn khe hở lộ da đầu. Mái, búi, kẹp hoa được thêm bằng các khối riêng.
 * Toạ độ: tâm đầu hộp = (0,0,0); cả nhóm được đẩy lên BOX_CY khi trả về.
 */

export const NEW_HAIR_PREFIX = 'newhair_';

interface HairShape {
  b: number; // đáy tóc (so với tâm đầu)
  fy: number; // đường mái trước trán
  fw: number; // độ lượn của mái
  fk: number; // tần số lượn
  amp: number; // độ nhấp nhô của lọn tóc
  sp?: boolean; // tóc xù gai
  sl?: number; // mái xéo
  curl?: number; // quặp vào / xoè ra ở ngọn
}

const SHAPES: Record<string, HairShape> = {
  xu: {b: -0.02, fy: 0.2, fw: 0.03, fk: 26, amp: 0.038, sp: true},
  ngoi: {b: -0.04, fy: 0.19, fw: 0.015, fk: 12, amp: 0.012, sl: 0.2},
  bob: {b: -0.22, fy: 0.12, fw: 0.02, fk: 34, amp: 0.012, curl: -0.2},
  dai: {b: -0.42, fy: 0.13, fw: 0.02, fk: 30, amp: 0.02, curl: -0.3},
  bui: {b: -0.06, fy: 0.12, fw: 0.02, fk: 34, amp: 0.012},
};

type Accessory = 'flower' | 'buns' | undefined;

const STYLE_BY_ID: Record<string, {shape: keyof typeof SHAPES; acc?: Accessory}> = {
  newhair_boy_spiky: {shape: 'xu'},
  newhair_boy_sidepart: {shape: 'ngoi'},
  newhair_girl_bob: {shape: 'bob'},
  newhair_girl_long_flower: {shape: 'dai', acc: 'flower'},
  newhair_girl_buns: {shape: 'bui', acc: 'buns'},
};

/** id đầy đủ có thể kèm đuôi màu: newhair_girl_bob_pink -> newhair_girl_bob */
function baseId(id: string): string {
  return id.replace(/_(black|pink|purple|yellow)$/, '');
}

export function isNewHair(id: string | undefined): boolean {
  return !!id && id.startsWith(NEW_HAIR_PREFIX);
}

function rbox(w: number, h: number, d: number, r: number, n: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(1, 1, 1, n, n, n);
  const p = g.attributes.position as THREE.BufferAttribute;
  const nr = g.attributes.normal as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const q = new THREE.Vector3();
  const hx = w / 2 - r;
  const hy = h / 2 - r;
  const hz = d / 2 - r;
  const cl = THREE.MathUtils.clamp;
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i) * w, p.getY(i) * h, p.getZ(i) * d);
    q.set(cl(v.x, -hx, hx), cl(v.y, -hy, hy), cl(v.z, -hz, hz));
    const dr = v.clone().sub(q);
    if (dr.lengthSq() > 1e-8) {
      dr.normalize();
      nr.setXYZ(i, dr.x, dr.y, dr.z);
      v.copy(q).addScaledVector(dr, r);
    }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

function lump(x: number, y: number, z: number, o: HairShape): number {
  if (o.sp) return Math.sin(x * 20 + z * 12) * Math.sin(z * 18 - x * 10) * (y > 0.1 ? 1 : 0.3);
  const a = Math.atan2(x, z);
  return Math.sin(a * 10 + y * 6) * 0.5 + 0.5 * Math.sin(a * 4 - y * 8);
}

const sstep = (a: number, b: number, x: number): number => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function buildShell(o: HairShape, col: string): THREE.Mesh {
  const e = 0.05;
  const top = BOX_H / 2 + e;
  const bot = o.b;
  const lo = bot - 0.16;
  const g = rbox(BOX_W + 2 * e, top - lo, BOX_D + 2 * e, 0.12, 44);
  g.translate(0, (top + lo) / 2, 0);
  const p = g.attributes.position as THREE.BufferAttribute;
  const nr = g.attributes.normal as THREE.BufferAttribute;
  const N = p.count;

  // 1) Bỏ phần đáy (tính theo vị trí gốc, trước khi biến dạng)
  const ix = g.index!.array;
  const keep: number[] = [];
  for (let i = 0; i < ix.length; i += 3) {
    const cy = (p.getY(ix[i]) + p.getY(ix[i + 1]) + p.getY(ix[i + 2])) / 3;
    if (cy < bot) continue;
    keep.push(ix[i], ix[i + 1], ix[i + 2]);
  }
  g.setIndex(keep);

  // 2) Biến dạng + cắt mái MƯỢT: kéo đỉnh lên đường mái thay vì xoá tam giác -> mép không răng cưa
  const cs = new Float32Array(N * 3);
  const c = new THREE.Color(col);
  const lum = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
  if (lum < 0.03) c.lerp(new THREE.Color('#5A5266'), 0.35); // tóc đen vẫn có khối
  const tm = new THREE.Color();
  const v = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i));
    const l = lump(v.x, v.y, v.z, o);
    v.x += nr.getX(i) * o.amp * l;
    v.y += nr.getY(i) * o.amp * l;
    v.z += nr.getZ(i) * o.amp * l;
    const t = Math.max(0, (-0.2 - v.y) / Math.max(0.01, -0.2 - bot));
    const k = 1 + (o.curl || 0) * t * t;
    v.x *= k;
    v.z *= k;
    if (v.y < bot) v.y = bot;
    const fr = o.fy + o.fw * Math.sin(v.x * o.fk) + (o.sl || 0) * v.x;
    const w = sstep(0.32, 0.27, Math.abs(v.x)) * sstep(0.04, 0.16, v.z);
    if (v.y < fr) v.y += (fr - v.y) * w;
    p.setXYZ(i, v.x, v.y, v.z);
    const sh = 0.6 + 0.75 * THREE.MathUtils.clamp((v.y + 0.3) / 0.6, 0, 1) + l * 0.12;
    tm.copy(c).multiplyScalar(sh);
    cs[i * 3] = tm.r;
    cs[i * 3 + 1] = tm.g;
    cs[i * 3 + 2] = tm.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cs, 3));
  g.computeBoundingSphere();
  return new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.4, side: THREE.DoubleSide}),
  );
}

function ball(
  r: number,
  sx: number,
  sy: number,
  sz: number,
  pos: [number, number, number],
  col: string,
): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(r, 20, 14),
    new THREE.MeshStandardMaterial({color: col, roughness: 0.45}),
  );
  m.scale.set(sx, sy, sz);
  m.position.set(...pos);
  return m;
}

function bow(pos: [number, number, number], col: string): THREE.Group {
  const g = new THREE.Group();
  ([-1, 1] as const).forEach((s) => {
    const m = ball(0.07, 1.5, 0.9, 0.55, [s * 0.075, 0, 0], col);
    m.rotation.z = s * 0.3;
    g.add(m);
  });
  g.add(ball(0.04, 1, 1, 1, [0, 0, 0.01], col));
  g.position.set(...pos);
  return g;
}

function flower(pos: [number, number, number], petal: string): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    g.add(ball(0.04, 1, 1, 0.6, [Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0], petal));
  }
  g.add(ball(0.03, 1, 1, 0.8, [0, 0, 0.02], '#F08A3C'));
  g.position.set(...pos);
  g.rotation.y = 1.1;
  return g;
}

export function buildNewHair(headItem: string, color: string): THREE.Group | null {
  const def = STYLE_BY_ID[baseId(headItem)];
  if (!def) return null;
  const col = color || '#2A252E';
  // Tóc vàng thì kẹp hoa màu hồng; tóc hồng thì nơ màu trắng cho khỏi chìm vào tóc
  const accent = headItem.endsWith('_pink') ? '#FFFFFF' : '#FF8FB3';
  const petal = headItem.endsWith('_yellow') ? '#FF8FB3' : '#FFD34E';
  const root = new THREE.Group();
  root.add(buildShell(SHAPES[def.shape], col));

  if (def.acc === 'flower') {
    root.add(flower([0.375, 0.12, 0.15], petal));
  }
  if (def.acc === 'buns') {
    ([-1, 1] as const).forEach((s) => {
      root.add(ball(0.13, 1, 1, 1, [s * 0.2, 0.36, -0.06], col));
      root.add(bow([s * 0.375, 0.17, 0.12], accent));
    });
  }
  root.position.y = BOX_CY;
  return root;
}
