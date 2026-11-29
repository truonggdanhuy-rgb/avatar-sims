import * as THREE from 'three';

/**
 * Thông số dùng chung giữa chổi phù thủy (mounts3d.ts) và tư thế ngồi chổi của nhân vật (avatar3d.ts).
 * Hai bên cùng đọc 1 nguồn nên tay nhân vật luôn bám đúng cán chổi khi chổi nhấp nhô / nghiêng.
 */

/** Độ cao trục cán chổi (không gian gốc của mount, tính từ mặt đất). */
export const BROOM_STICK_Y = 0.94;
/** Bán kính cán chổi. */
export const BROOM_STICK_R = 0.034;
/** Vị trí ngồi (tâm hông) dọc theo cán chổi (trục +Z hướng về phía trước). */
export const BROOM_SEAT_Z = -0.08;
/** Hông nằm cao hơn trục cán bao nhiêu. */
export const BROOM_SEAT_LIFT = 0.03;
/** Điểm hai bàn tay nắm trên cán chổi (+Z = phía trước người ngồi). */
export const BROOM_GRIP_Z = 0.42;
export const BROOM_GRIP_X = 0.085;
/** Khoảng cách vai -> bàn tay mong muốn (tay dài tối đa ~0.31 nên 0.27 = tay hơi gập, đưa ra trước bụng). */
export const BROOM_ARM_REACH = 0.23;
/** Khi ngồi chổi, tay được kéo dài ra ×1.3 để vươn hẳn ra trước bụng nắm cán (tay gốc quá ngắn so với thân). */
export const BROOM_ARM_SCALE = 1.3;
/** Độ khom người (rad) khi bay / khi lơ lửng. */
export const BROOM_LEAN_MOVING = 0.82;
export const BROOM_LEAN_IDLE = 0.62;

export interface BroomRideState {
  /** nhấp nhô lên xuống */
  bob: number;
  /** góc ngóc đầu chổi quanh trục X (âm = mũi chổi hếch lên) */
  tilt: number;
  /** nghiêng ngang quanh trục Z */
  roll: number;
}

export function getBroomRideState(elapsed: number, isMoving: boolean): BroomRideState {
  return {
    bob: Math.sin(elapsed * 2.5) * 0.06,
    // cả chổi hếch mũi lên khi bay (như ảnh mẫu), lơ lửng thì ngóc nhẹ
    tilt: (isMoving ? -0.44 : -0.2) + Math.sin(elapsed * 2.0) * 0.02,
    roll: Math.sin(elapsed * 1.9) * 0.03,
  };
}

const _q = new THREE.Quaternion();
const _e = new THREE.Euler();

/** Chuyển 1 điểm trong hệ toạ độ cán chổi sang hệ gốc mount. */
export function broomLocalToRoot(
  state: BroomRideState,
  x: number,
  y: number,
  z: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  _e.set(state.tilt, 0, state.roll, 'XYZ');
  _q.setFromEuler(_e);
  out.set(x, y, z).applyQuaternion(_q);
  out.y += BROOM_STICK_Y + state.bob;
  return out;
}
