import * as THREE from 'three';
import {clayMat, glossyClayMat} from './materials';

/**
 * Phao hình chú sóc nhí (bán kính thân = 0.16, cùng cỡ phao tròn mặc định).
 * Dùng cho phao trên mặt nước (fishingVisuals3d) và phao nhỏ trên dây câu (avatar3d, thu nhỏ bằng scale).
 * Mặt quay về +Z; đuôi xù cuộn lên sau lưng nên nhìn từ phía nào cũng dễ thương.
 */
export function buildSquirrelBobber(): THREE.Group {
  const g = new THREE.Group();
  const fur = glossyClayMat('#A8693A', 0.34);
  const furDark = glossyClayMat('#8A5229', 0.4);
  const cream = glossyClayMat('#F6E4C6', 0.4);
  const pink = clayMat('#F5A9A0', 0.6);
  const ink = clayMat('#2A1A14', 0.35);
  const white = clayMat('#FFFFFF', 0.3);
  const nut = glossyClayMat('#D9A15E', 0.36);
  const cap = glossyClayMat('#7A4A25', 0.45);

  const ball = (
    r: number,
    mat: THREE.Material,
    pos: [number, number, number],
    scale: [number, number, number] = [1, 1, 1],
  ): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat);
    m.position.set(...pos);
    m.scale.set(...scale);
    g.add(m);
    return m;
  };

  // Thân tròn nâu + bụng kem
  ball(0.16, fur, [0, 0, 0]);
  ball(0.12, cream, [0, -0.03, 0.095], [0.82, 0.9, 0.5]);

  // Mặt: mắt, mũi, má hồng
  ([-1, 1] as const).forEach((s) => {
    ball(0.022, ink, [s * 0.058, 0.04, 0.142]);
    ball(0.008, white, [s * 0.052, 0.05, 0.158]);
    ball(0.027, pink, [s * 0.098, -0.02, 0.128], [1, 0.7, 0.4]);
    // Tai + lòng tai hồng
    const ear = ball(0.05, fur, [s * 0.088, 0.148, 0], [0.9, 1.1, 0.6]);
    ear.rotation.z = -s * 0.25;
    ball(0.027, pink, [s * 0.088, 0.145, 0.022], [0.8, 1, 0.5]).rotation.z = -s * 0.25;
  });
  ball(0.016, clayMat('#C9707A', 0.5), [0, -0.002, 0.158]);

  // Đuôi xù cuộn lên + chóp kem
  ball(0.1, furDark, [0, 0.08, -0.15], [0.7, 1.25, 0.75]);
  ball(0.06, cream, [0, 0.19, -0.17], [1, 0.8, 0.9]);

  // Quả sồi ở đỉnh đầu (chỗ buộc dây câu)
  ball(0.05, nut, [0, 0.168, 0.02], [0.8, 1, 0.8]);
  const capMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    cap,
  );
  capMesh.position.set(0, 0.182, 0.02);
  capMesh.scale.set(0.85, 0.9, 0.85);
  g.add(capMesh);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.01, 0.03, 6), cap);
  stem.position.set(0, 0.238, 0.02);
  g.add(stem);

  return g;
}

export interface PhoenixBobberRig {
  group: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  tailGroup: THREE.Group;
}

/**
 * Phao hình chim Phượng Hoàng (Cần Bậc S):
 * Thân đỏ son điểm vàng lửa, mào 3 tia lửa, sải cánh dài uốn lượn trên mặt nước và đuôi lửa 3 dải.
 */
export function buildPhoenixBobber(): PhoenixBobberRig {
  const group = new THREE.Group();

  const crimson = glossyClayMat('#C91D2A', 0.22);
  const brightRed = glossyClayMat('#E8332A', 0.24);
  const flameOrange = glossyClayMat('#FF7D24', 0.22);
  const flameGold = new THREE.MeshStandardMaterial({
    color: '#FFD147',
    emissive: '#FF8A1E',
    emissiveIntensity: 0.42,
    roughness: 0.25,
    metalness: 0.25,
  });
  const flameTip = new THREE.MeshStandardMaterial({
    color: '#FFE97A',
    emissive: '#FFAE2B',
    emissiveIntensity: 0.55,
    roughness: 0.22,
    metalness: 0.15,
  });
  const ink = clayMat('#2B0D0E', 0.35);

  const part = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos: [number, number, number],
    rot: [number, number, number] = [0, 0, 0],
    scale: [number, number, number] = [1, 1, 1],
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    parent.add(m);
    return m;
  };

  // Thân chim thuôn dài nổi trên mặt nước (+Z hướng về phía trước)
  part(group, new THREE.SphereGeometry(0.145, 16, 12), crimson, [0, 0.01, 0], [0, 0, 0], [0.85, 0.78, 1.38]);
  // Ngực vàng lửa nổi bật phía trước
  part(group, new THREE.SphereGeometry(0.11, 14, 10), flameGold, [0, -0.015, 0.088], [-0.2, 0, 0], [0.76, 0.72, 0.85]);

  // Cổ vươn cao & đầu phượng hoàng thanh thoát
  part(group, new THREE.CylinderGeometry(0.044, 0.068, 0.15, 12), crimson, [0, 0.105, 0.13], [0.32, 0, 0]);
  part(group, new THREE.SphereGeometry(0.072, 14, 12), brightRed, [0, 0.185, 0.165], [0, 0, 0], [0.9, 0.95, 1.08]);

  // Mỏ vàng nhọn
  part(group, new THREE.ConeGeometry(0.025, 0.082, 8), flameTip, [0, 0.175, 0.258], [Math.PI / 2 + 0.14, 0, 0]);

  // Mắt sắc nét ánh vàng lửa
  ([-1, 1] as const).forEach((s) => {
    part(group, new THREE.SphereGeometry(0.016, 8, 8), flameTip, [s * 0.048, 0.195, 0.205]);
    part(group, new THREE.SphereGeometry(0.008, 6, 6), ink, [s * 0.056, 0.196, 0.214]);
  });

  // Mào 3 lông vũ lửa uốn ngược ra sau
  const crestConfigs: Array<{pos: [number, number, number]; rot: [number, number, number]; h: number; mat: THREE.Material}> = [
    {pos: [0, 0.268, 0.125], rot: [-0.88, 0, 0], h: 0.15, mat: flameTip},
    {pos: [-0.026, 0.252, 0.11], rot: [-0.95, 0, 0.28], h: 0.12, mat: flameOrange},
    {pos: [0.026, 0.252, 0.11], rot: [-0.95, 0, -0.28], h: 0.12, mat: flameOrange},
  ];
  crestConfigs.forEach((c) => {
    part(group, new THREE.ConeGeometry(0.018, c.h, 8), c.mat, c.pos, c.rot);
  });

  // Khoen vàng gắn dây câu trên lưng
  part(group, new THREE.TorusGeometry(0.028, 0.007, 8, 14), flameTip, [0, 0.128, 0.015], [0, Math.PI / 2, 0]);

  // Cánh Phượng Hoàng sải dài tuyệt đẹp trên mặt nước
  const buildWing = (side: -1 | 1): THREE.Group => {
    const wg = new THREE.Group();
    wg.position.set(side * 0.092, 0.055, 0.03);

    // Vai cánh đỏ thẫm viền vàng
    part(
      wg,
      new THREE.SphereGeometry(0.095, 12, 10),
      crimson,
      [side * 0.09, 0.012, -0.02],
      [0.08, -side * 0.28, side * 0.06],
      [1.75, 0.28, 0.72],
    );
    part(
      wg,
      new THREE.BoxGeometry(0.24, 0.02, 0.052),
      flameGold,
      [side * 0.14, 0.018, 0.032],
      [0.1, -side * 0.26, side * 0.05],
    );

    // 5 lông cánh dài xếp tầng xòe rộng trên mặt nước (đỏ -> cam -> đầu lông vàng rực)
    const feathers = [
      {len: 0.52, w: 0.072, dx: 0.31, dy: 0.028, dz: -0.04, yaw: -0.28, mat: brightRed, tipMat: flameGold},
      {len: 0.48, w: 0.066, dx: 0.28, dy: 0.02, dz: -0.105, yaw: -0.45, mat: crimson, tipMat: flameOrange},
      {len: 0.41, w: 0.058, dx: 0.23, dy: 0.014, dz: -0.165, yaw: -0.62, mat: brightRed, tipMat: flameTip},
      {len: 0.32, w: 0.052, dx: 0.175, dy: 0.008, dz: -0.21, yaw: -0.78, mat: flameOrange, tipMat: flameTip},
    ];
    feathers.forEach((f) => {
      part(
        wg,
        new THREE.SphereGeometry(0.5, 10, 8),
        f.mat,
        [side * f.dx, f.dy, f.dz],
        [0.05, side * f.yaw, side * 0.04],
        [f.len, 0.018, f.w],
      );
      part(
        wg,
        new THREE.ConeGeometry(f.w * 0.44, f.len * 0.36, 7),
        f.tipMat,
        [side * (f.dx + Math.cos(f.yaw) * f.len * 0.36), f.dy + 0.006, f.dz - Math.sin(f.yaw) * f.len * 0.36],
        [0.05, side * f.yaw, -side * (Math.PI / 2 - 0.05)],
      );
    });
    return wg;
  };

  const leftWing = buildWing(-1);
  const rightWing = buildWing(1);
  group.add(leftWing, rightWing);

  // Đuôi Phượng Hoàng 3 dải uốn lượn về phía sau (-Z)
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.025, -0.17);
  const tailSpecs: Array<{x: number; y: number; len: number; yaw: number; pitch: number; mat: THREE.Material}> = [
    {x: 0, y: 0.032, len: 0.42, yaw: 0, pitch: 0.22, mat: flameGold},
    {x: -0.052, y: 0.016, len: 0.34, yaw: -0.26, pitch: 0.14, mat: crimson},
    {x: 0.052, y: 0.016, len: 0.34, yaw: 0.26, pitch: 0.14, mat: crimson},
  ];
  tailSpecs.forEach((t) => {
    const plume = new THREE.Group();
    plume.position.set(t.x, t.y, 0);
    plume.rotation.set(t.pitch, t.yaw, 0);
    part(plume, new THREE.SphereGeometry(0.5, 10, 8), t.mat, [0, 0, -t.len * 0.46], [0, 0, 0], [0.068, 0.018, t.len]);
    part(plume, new THREE.SphereGeometry(0.034, 8, 8), flameTip, [0, 0.004, -t.len * 0.92], [0, 0, 0], [1.15, 0.45, 1.75]);
    tailGroup.add(plume);
  });
  group.add(tailGroup);

  return {group, leftWing, rightWing, tailGroup};
}

