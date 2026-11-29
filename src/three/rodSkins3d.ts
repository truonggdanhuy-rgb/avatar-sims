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
