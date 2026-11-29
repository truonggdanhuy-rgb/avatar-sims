import * as THREE from 'three';
import {MOUNT_CATALOG} from '../data/mountCatalog';
import {MountDefinition, MountId, MountKind} from '../types/game';
import {BROOM_STICK_R, BROOM_STICK_Y, getBroomRideState} from './broomRide';

export const BICYCLE_CRANK_Y = 0.28;
export const BICYCLE_CRANK_Z = -0.01;
export const BICYCLE_CRANK_RADIUS = 0.075;
export const BICYCLE_PEDAL_X = 0.155;
export const BICYCLE_SADDLE_Y = 0.70;
export const BICYCLE_SADDLE_Z = -0.21;
export const BICYCLE_GRIP_X = 0.205;
export const BICYCLE_GRIP_Y = 0.87;
export const BICYCLE_GRIP_Z = 0.19;

export interface MountAnimationState {
  pose:
    | 'skate_idle'
    | 'skate_ride'
    | 'skate_push'
    | 'bike_idle'
    | 'bike_ride'
    | 'lotus_idle'
    | 'lotus_ride'
    | 'broom_idle'
    | 'broom_ride';
  elapsed: number;
  speed: number;
  wheelAngle: number;
  crankAngle: number;
  steerAngle: number;
  wheelRadius: number;
  idlePop?: number;
  idleBlend?: number;
  leanAngle?: number;
}

export interface LotusRainDrop {
  mesh: THREE.Mesh;
  baseX: number;
  baseZ: number;
  phase: number;
  speed: number;
  lenScale: number;
  widthScale: number;
  driftX: number;
}

export interface LotusRainSplash {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  speed: number;
  maxScale: number;
}

export interface LotusFallingPetal {
  mesh: THREE.Mesh;
  angle: number;
  radius: number;
  phase: number;
  speed: number;
  spinOffset: number;
}

export interface MountRig {
  mountId: MountId;
  kind: MountKind;
  root: THREE.Group;
  boardCenterPivot?: THREE.Group | null;
  rearPivot: THREE.Group | null;
  crankGroup: THREE.Group | null;
  leftPedalPivot: THREE.Group | null;
  rightPedalPivot: THREE.Group | null;
  steerGroup: THREE.Group | null;
  kickstandPivot?: THREE.Group | null;
  lotusPivot?: THREE.Group | null;
  lotusFrogGroup?: THREE.Group | null;
  lotusCloudGroup?: THREE.Group | null;
  lotusRainDrops?: LotusRainDrop[];
  lotusRainSplashes?: LotusRainSplash[];
  dongThapBlossomGroup?: THREE.Group | null;
  dongThapGlowLight?: THREE.PointLight | null;
  dongThapGlowAura?: THREE.Mesh | null;
  dongThapAuraRings?: THREE.Mesh[];
  dongThapFallingPetals?: LotusFallingPetal[];
  dongThapSparkles?: LotusFallingPetal[];
  broomPivot?: THREE.Group | null;
  broomCatGroup?: THREE.Group | null;
  broomCatTail?: THREE.Group | null;
  broomPouchGroup?: THREE.Group | null;
  broomCatHead?: THREE.Group | null;
  broomTailGroup?: THREE.Group | null;
  broomSparkles?: THREE.Mesh[];
  wheels: THREE.Object3D[];
  dispose: () => void;
}

function makeStandard(
  color: string,
  roughness = 0.42,
  metalness = 0.08,
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
  });
}

function buildSkateboardRig(def: MountDefinition): MountRig {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const pal = def.palette;
  const wheelMat = trackMat(makeStandard(pal.wheelOrTire, 0.34, 0.06));
  const wheelCoreMat = trackMat(makeStandard(pal.primary, 0.28, 0.22));
  const truckMat = trackMat(makeStandard('#D5DFE9', 0.24, 0.72));
  const rubberMat = trackMat(makeStandard('#334155', 0.62, 0.1));
  const gripMat = trackMat(makeStandard(pal.trim, 0.88, 0.04));
  const woodEdgeMat = trackMat(makeStandard('#E8C38E', 0.52, 0.04));
  const deckGraphicMat = trackMat(makeStandard(pal.primary, 0.32, 0.1));
  const deckAccentMat = trackMat(makeStandard(pal.accent, 0.3, 0.1));
  const deckCreamMat = trackMat(makeStandard(pal.secondary, 0.36, 0.06));

  // Center pivot enables smooth flip from flat riding deck to upright graphic-forward idle stand
  const boardCenterPivot = new THREE.Group();
  boardCenterPivot.rotation.order = 'YXZ';
  root.add(boardCenterPivot);

  const REAR_AXLE_Y = 0.05;
  const REAR_AXLE_Z = -0.245;
  const FRONT_AXLE_Z = 0.245;
  const rearPivot = new THREE.Group();
  rearPivot.position.set(0, REAR_AXLE_Y, REAR_AXLE_Z);
  boardCenterPivot.add(rearPivot);

  const boardBody = new THREE.Group();
  boardBody.position.set(0, -REAR_AXLE_Y, -REAR_AXLE_Z);
  rearPivot.add(boardBody);

  const wheels: THREE.Object3D[] = [];
  const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.042, 18));
  wheelGeo.rotateZ(Math.PI / 2);
  const coreGeo = trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.045, 14));
  coreGeo.rotateZ(Math.PI / 2);
  const spokeDotGeo = trackGeo(new THREE.BoxGeometry(0.047, 0.013, 0.076));

  const addAxle = (zPos: number) => {
    const hanger = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.275, 10)),
      truckMat,
    );
    hanger.rotation.z = Math.PI / 2;
    hanger.position.set(0, REAR_AXLE_Y, zPos);
    boardBody.add(hanger);

    const baseplate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.105, 0.018, 0.105)),
      truckMat,
    );
    baseplate.position.set(0, 0.102, zPos);
    boardBody.add(baseplate);

    const kingpin = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.016, 0.02, 0.052, 8)),
      rubberMat,
    );
    kingpin.position.set(0, 0.076, zPos);
    boardBody.add(kingpin);

    for (const side of [-1, 1]) {
      const wheelPivot = new THREE.Group();
      wheelPivot.position.set(side * 0.136, REAR_AXLE_Y, zPos);

      const tire = new THREE.Mesh(wheelGeo, wheelMat);
      const core = new THREE.Mesh(coreGeo, wheelCoreMat);
      const spinBar = new THREE.Mesh(spokeDotGeo, deckCreamMat);
      wheelPivot.add(tire, core, spinBar);

      boardBody.add(wheelPivot);
      wheels.push(wheelPivot);
    }
  };

  addAxle(REAR_AXLE_Z);
  addAxle(FRONT_AXLE_Z);

  // Maple 7-ply wider pro deck (~0.285m x 0.86m) with cleanly separated layers (zero Z-fighting!)
  const deckGroup = new THREE.Group();
  deckGroup.position.set(0, 0.119, 0);
  boardBody.add(deckGroup);

  const centerWood = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.285, 0.02, 0.54)),
    woodEdgeMat,
  );
  deckGroup.add(centerWood);

  // Top grip side (+Y): y = +0.013 (grip) & y = +0.0185 (stripe)
  const centerGrip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.27, 0.006, 0.53)),
    gripMat,
  );
  centerGrip.position.y = 0.013;
  deckGroup.add(centerGrip);

  const gripStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.068, 0.004, 0.46)),
    deckAccentMat,
  );
  gripStripe.position.set(0, 0.018, 0);
  deckGroup.add(gripStripe);

  // Bottom graphic side (-Y, faces forward when standing!): strictly non-overlapping Y heights & XZ zones
  const underBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.262, 0.006, 0.53)),
    deckGraphicMat,
  );
  underBase.position.set(0, -0.013, 0);
  deckGroup.add(underBase);

  const underDiag1 = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.228, 0.004, 0.072)),
    deckCreamMat,
  );
  underDiag1.position.set(0, -0.018, 0.145);
  underDiag1.rotation.y = 0.28;
  deckGroup.add(underDiag1);

  const underDiag2 = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.228, 0.004, 0.062)),
    deckAccentMat,
  );
  underDiag2.position.set(0, -0.018, -0.145);
  underDiag2.rotation.y = 0.28;
  deckGroup.add(underDiag2);

  const underCircle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.004, 22)),
    deckCreamMat,
  );
  underCircle.position.set(0, -0.018, 0);
  deckGroup.add(underCircle);

  const underCore = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.038, 0.038, 0.003, 18)),
    deckAccentMat,
  );
  underCore.position.set(0, -0.0215, 0);
  deckGroup.add(underCore);

  const addKickEnd = (dir: 1 | -1) => {
    const endPivot = new THREE.Group();
    endPivot.position.set(0, 0, dir * 0.272);
    endPivot.rotation.x = dir === 1 ? -0.3 : 0.3;
    deckGroup.add(endPivot);

    const tipWood = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.272, 0.018, 0.076)),
      woodEdgeMat,
    );
    tipWood.position.set(0, 0, dir * 0.042);
    endPivot.add(tipWood);

    const tipRound = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.136, 0.136, 0.018, 20)),
      woodEdgeMat,
    );
    tipRound.position.set(0, 0, dir * 0.082);
    endPivot.add(tipRound);

    const tipGrip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.256, 0.005, 0.074)),
      gripMat,
    );
    tipGrip.position.set(0, 0.0115, dir * 0.042);
    endPivot.add(tipGrip);

    const tipGripRound = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.128, 0.128, 0.005, 20)),
      gripMat,
    );
    tipGripRound.position.set(0, 0.0115, dir * 0.082);
    endPivot.add(tipGripRound);

    // Distinct Y layers between under-band (-0.011) and rounded kick tip (-0.015) prevent z-fighting
    const tipUnderBand = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.246, 0.004, 0.072)),
      deckGraphicMat,
    );
    tipUnderBand.position.set(0, -0.011, dir * 0.042);
    endPivot.add(tipUnderBand);

    const tipUnder = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.124, 0.124, 0.004, 20)),
      deckAccentMat,
    );
    tipUnder.position.set(0, -0.015, dir * 0.082);
    endPivot.add(tipUnder);
  };

  addKickEnd(1);
  addKickEnd(-1);

  return {
    mountId: def.id,
    kind: def.kind,
    root,
    boardCenterPivot,
    rearPivot,
    crankGroup: null,
    leftPedalPivot: null,
    rightPedalPivot: null,
    steerGroup: null,
    kickstandPivot: null,
    wheels,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

function buildBicycleRig(def: MountDefinition): MountRig {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const pal = def.palette;
  const frameMat = trackMat(makeStandard(pal.primary, 0.26, 0.28));
  const secondaryMat = trackMat(makeStandard(pal.secondary, 0.38, 0.12));
  const chromeMat = trackMat(makeStandard(pal.trim, 0.18, 0.84));
  const leatherMat = trackMat(makeStandard(pal.accent, 0.52, 0.06));
  const tireMat = trackMat(makeStandard(pal.wheelOrTire, 0.78, 0.04));
  const whitewallMat = trackMat(makeStandard('#F5EFE3', 0.65, 0.04));
  const rimMat = trackMat(makeStandard('#E8EDF2', 0.2, 0.8));
  const rattanMat = trackMat(makeStandard('#D9AC6F', 0.72, 0.04));
  const rattanDarkMat = trackMat(makeStandard('#B5834B', 0.76, 0.04));
  const headLampMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FFF9D6',
      emissive: '#FFE89A',
      emissiveIntensity: 0.45,
      roughness: 0.2,
    }),
  );

  // Full-size cruiser bicycle matching character proportions nicely
  const WHEEL_R = 0.355;
  const REAR_Z = -0.52;
  const FRONT_Z = 0.54;

  const wheels: THREE.Object3D[] = [];

  const buildWheel = (): THREE.Group => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(WHEEL_R - 0.03, 0.03, 12, 32)),
      tireMat,
    );
    tire.rotation.y = Math.PI / 2;
    wg.add(tire);

    const whitewall = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(WHEEL_R - 0.05, 0.012, 8, 30)),
      whitewallMat,
    );
    whitewall.rotation.y = Math.PI / 2;
    wg.add(whitewall);

    const rim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(WHEEL_R - 0.062, 0.012, 8, 30)),
      rimMat,
    );
    rim.rotation.y = Math.PI / 2;
    wg.add(rim);

    const hub = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.034, 0.034, 0.088, 12)),
      chromeMat,
    );
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);

    const spokeGeo = trackGeo(new THREE.CylinderGeometry(0.0045, 0.0045, (WHEEL_R - 0.066) * 2, 6));
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(spokeGeo, rimMat);
      sp.rotation.x = (i * Math.PI) / 6;
      wg.add(sp);
    }

    const reflector = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.018, 0.044, 0.028)),
      trackMat(makeStandard('#FFB703', 0.28, 0.12)),
    );
    reflector.position.set(0, WHEEL_R - 0.105, 0);
    wg.add(reflector);

    return wg;
  };

  const addTubeBetween = (
    parent: THREE.Object3D,
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    radius: number,
    mat: THREE.Material,
  ) => {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    if (len < 0.001) return;
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(radius, radius, len, 10)),
      mat,
    );
    mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    parent.add(mesh);
  };

  // Rear wheel
  const rearWheel = buildWheel();
  rearWheel.position.set(0, WHEEL_R, REAR_Z);
  root.add(rearWheel);
  wheels.push(rearWheel);

  // Rear curved fender + chrome stays
  const fenderGeo = trackGeo(
    new THREE.TorusGeometry(WHEEL_R + 0.02, 0.022, 7, 24, Math.PI * 0.96),
  );
  const rearFender = new THREE.Mesh(fenderGeo, secondaryMat);
  rearFender.rotation.y = Math.PI / 2;
  rearFender.rotation.z = Math.PI * 0.02;
  rearFender.position.set(0, WHEEL_R, REAR_Z);
  root.add(rearFender);

  for (const s of [-1, 1]) {
    addTubeBetween(
      root,
      new THREE.Vector3(s * 0.05, WHEEL_R, REAR_Z),
      new THREE.Vector3(s * 0.036, WHEEL_R + 0.25, REAR_Z - 0.25),
      0.006,
      chromeMat,
    );
  }

  // Enlarged Cruiser Frame
  const bbPos = new THREE.Vector3(0, BICYCLE_CRANK_Y, BICYCLE_CRANK_Z);
  const seatLugPos = new THREE.Vector3(0, 0.61, -0.175);
  const headTopPos = new THREE.Vector3(0, 0.76, 0.305);
  const headBotPos = new THREE.Vector3(0, 0.52, 0.345);

  addTubeBetween(root, bbPos, seatLugPos, 0.022, frameMat);
  addTubeBetween(root, bbPos, headBotPos, 0.024, frameMat);
  addTubeBetween(root, seatLugPos, headTopPos, 0.019, frameMat);
  addTubeBetween(root, headTopPos, headBotPos, 0.027, frameMat);

  for (const s of [-1, 1]) {
    const axlePt = new THREE.Vector3(s * 0.052, WHEEL_R, REAR_Z);
    const bbSidePt = new THREE.Vector3(s * 0.042, BICYCLE_CRANK_Y, BICYCLE_CRANK_Z);
    const stayTopPt = new THREE.Vector3(s * 0.03, 0.59, -0.17);
    addTubeBetween(root, bbSidePt, axlePt, 0.014, frameMat);
    addTubeBetween(root, stayTopPt, axlePt, 0.013, frameMat);
  }

  // Painted vintage chainguard
  const chainguard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.028, 0.08, 0.49)),
    secondaryMat,
  );
  chainguard.position.set(-0.058, (BICYCLE_CRANK_Y + WHEEL_R) * 0.5 + 0.015, -0.25);
  chainguard.rotation.x = -0.14;
  root.add(chainguard);

  // Folding Chrome Kickstand (stands vertically near rear-center when parked, tucks neatly along chainstay when moving!)
  const kickstandPivot = new THREE.Group();
  kickstandPivot.position.set(-0.046, BICYCLE_CRANK_Y - 0.015, -0.14);
  root.add(kickstandPivot);

  const standShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.009, 0.008, 0.285, 8)),
    chromeMat,
  );
  standShaft.position.set(-0.042, -0.132, -0.01);
  standShaft.rotation.z = -0.28;
  kickstandPivot.add(standShaft);

  const standFoot = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.018, 0.02, 0.018, 10)),
    tireMat,
  );
  standFoot.position.set(-0.085, -0.26, -0.01);
  kickstandPivot.add(standFoot);
  kickstandPivot.rotation.x = -1.42;

  // Rear luggage rack above larger rear fender
  const rackY = 0.745;
  const rackL1 = new THREE.Vector3(-0.082, rackY, -0.71);
  const rackR1 = new THREE.Vector3(0.082, rackY, -0.71);
  const rackL2 = new THREE.Vector3(-0.082, rackY, -0.34);
  const rackR2 = new THREE.Vector3(0.082, rackY, -0.34);
  addTubeBetween(root, rackL1, rackL2, 0.0095, chromeMat);
  addTubeBetween(root, rackR1, rackR2, 0.0095, chromeMat);
  addTubeBetween(root, rackL1, rackR1, 0.0095, chromeMat);
  addTubeBetween(root, rackL2, rackR2, 0.0095, chromeMat);
  addTubeBetween(root, rackL1, new THREE.Vector3(-0.052, WHEEL_R, REAR_Z), 0.0085, chromeMat);
  addTubeBetween(root, rackR1, new THREE.Vector3(0.052, WHEEL_R, REAR_Z), 0.0085, chromeMat);
  for (let sIdx = -1; sIdx <= 1; sIdx++) {
    const slat = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.028, 0.013, 0.35)),
      rattanDarkMat,
    );
    slat.position.set(sIdx * 0.044, rackY + 0.006, -0.525);
    root.add(slat);
  }

  // Seatpost & twin-spring stitched leather cruiser saddle
  const saddleBasePos = new THREE.Vector3(0, BICYCLE_SADDLE_Y - 0.028, BICYCLE_SADDLE_Z);
  addTubeBetween(root, seatLugPos, saddleBasePos, 0.016, chromeMat);

  const saddleGroup = new THREE.Group();
  saddleGroup.position.set(0, BICYCLE_SADDLE_Y, BICYCLE_SADDLE_Z);
  root.add(saddleGroup);

  const saddleRear = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.098, 0.104, 0.048, 16)),
    leatherMat,
  );
  saddleRear.scale.set(1.06, 1, 0.78);
  saddleRear.position.set(0, -0.015, -0.03);
  saddleGroup.add(saddleRear);

  const saddleNose = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.076, 0.04, 0.155)),
    leatherMat,
  );
  saddleNose.position.set(0, -0.014, 0.055);
  saddleGroup.add(saddleNose);

  for (const s of [-1, 1]) {
    const spring = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.036, 8)),
      chromeMat,
    );
    spring.position.set(s * 0.045, -0.045, -0.048);
    saddleGroup.add(spring);
  }

  // Crank housing, chainring & dual pedals
  const crankHousing = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 0.096, 12)),
    chromeMat,
  );
  crankHousing.rotation.z = Math.PI / 2;
  crankHousing.position.set(0, BICYCLE_CRANK_Y, BICYCLE_CRANK_Z);
  root.add(crankHousing);

  const chainring = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.014, 18)),
    chromeMat,
  );
  chainring.rotation.z = Math.PI / 2;
  chainring.position.set(-0.058, BICYCLE_CRANK_Y, BICYCLE_CRANK_Z);
  root.add(chainring);

  const crankGroup = new THREE.Group();
  crankGroup.position.set(0, BICYCLE_CRANK_Y, BICYCLE_CRANK_Z);
  root.add(crankGroup);

  const buildCrankArmAndPedal = (side: 1 | -1, ySign: 1 | -1): THREE.Group => {
    const xArm = side * 0.078;
    const arm = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.018, BICYCLE_CRANK_RADIUS + 0.022, 0.024)),
      chromeMat,
    );
    arm.position.set(xArm, ySign * (BICYCLE_CRANK_RADIUS * 0.5), 0);
    crankGroup.add(arm);

    const pedalPivot = new THREE.Group();
    pedalPivot.position.set(side * BICYCLE_PEDAL_X, ySign * BICYCLE_CRANK_RADIUS, 0);
    crankGroup.add(pedalPivot);

    const pedalPin = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.11, 8)),
      chromeMat,
    );
    pedalPin.rotation.z = Math.PI / 2;
    pedalPin.position.set(-side * 0.038, 0, 0);
    pedalPivot.add(pedalPin);

    const pedalPlatform = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.086, 0.022, 0.096)),
      tireMat,
    );
    pedalPivot.add(pedalPlatform);

    const pedalStripe = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.088, 0.01, 0.02)),
      trackMat(makeStandard('#FFB703', 0.35, 0.1)),
    );
    pedalPivot.add(pedalStripe);

    return pedalPivot;
  };

  const leftPedalPivot = buildCrankArmAndPedal(1, 1);
  const rightPedalPivot = buildCrankArmAndPedal(-1, -1);

  // Steering Fork + Front Wheel + Cruiser Handlebar + Woven Front Basket mounted CLEARLY ABOVE FENDER
  const steerPivotPos = new THREE.Vector3(0, headTopPos.y, headTopPos.z);
  const steerGroup = new THREE.Group();
  steerGroup.position.copy(steerPivotPos);
  root.add(steerGroup);

  const localFrontHubL = new THREE.Vector3(
    0.054,
    WHEEL_R - steerPivotPos.y,
    FRONT_Z - steerPivotPos.z,
  );
  const localFrontHubR = new THREE.Vector3(
    -0.054,
    WHEEL_R - steerPivotPos.y,
    FRONT_Z - steerPivotPos.z,
  );
  const localCrownL = new THREE.Vector3(0.044, -0.22, 0.045);
  const localCrownR = new THREE.Vector3(-0.044, -0.22, 0.045);
  const localStemBot = new THREE.Vector3(0, -0.22, 0.045);
  const localStemTop = new THREE.Vector3(0, BICYCLE_GRIP_Y - steerPivotPos.y + 0.025, 0.0);

  addTubeBetween(steerGroup, localStemBot, localStemTop, 0.017, chromeMat);
  addTubeBetween(steerGroup, localCrownL, localCrownR, 0.018, frameMat);
  addTubeBetween(steerGroup, localCrownL, localFrontHubL, 0.014, frameMat);
  addTubeBetween(steerGroup, localCrownR, localFrontHubR, 0.014, frameMat);

  const frontWheel = buildWheel();
  frontWheel.position.set(0, WHEEL_R - steerPivotPos.y, FRONT_Z - steerPivotPos.z);
  steerGroup.add(frontWheel);
  wheels.push(frontWheel);

  const frontFender = new THREE.Mesh(fenderGeo, secondaryMat);
  frontFender.rotation.y = Math.PI / 2;
  frontFender.rotation.z = Math.PI * 0.05;
  frontFender.position.copy(frontWheel.position);
  steerGroup.add(frontFender);

  for (const s of [-1, 1]) {
    addTubeBetween(
      steerGroup,
      new THREE.Vector3(s * 0.052, frontWheel.position.y, frontWheel.position.z),
      new THREE.Vector3(s * 0.038, frontWheel.position.y + 0.16, frontWheel.position.z + 0.31),
      0.006,
      chromeMat,
    );
  }

  // Swept Cruiser Handlebar aligned to BICYCLE_GRIP_X/Y/Z
  const localBarCenter = new THREE.Vector3(0, BICYCLE_GRIP_Y - steerPivotPos.y + 0.025, 0.01);
  const localShoulderL = new THREE.Vector3(
    -0.138,
    BICYCLE_GRIP_Y - steerPivotPos.y + 0.025,
    -0.01,
  );
  const localShoulderR = new THREE.Vector3(
    0.138,
    BICYCLE_GRIP_Y - steerPivotPos.y + 0.025,
    -0.01,
  );
  const localGripL = new THREE.Vector3(
    -BICYCLE_GRIP_X,
    BICYCLE_GRIP_Y - steerPivotPos.y,
    BICYCLE_GRIP_Z - steerPivotPos.z,
  );
  const localGripR = new THREE.Vector3(
    BICYCLE_GRIP_X,
    BICYCLE_GRIP_Y - steerPivotPos.y,
    BICYCLE_GRIP_Z - steerPivotPos.z,
  );

  addTubeBetween(steerGroup, localShoulderL, localBarCenter, 0.0135, chromeMat);
  addTubeBetween(steerGroup, localShoulderR, localBarCenter, 0.0135, chromeMat);
  addTubeBetween(steerGroup, localShoulderL, localGripL, 0.0135, chromeMat);
  addTubeBetween(steerGroup, localShoulderR, localGripR, 0.0135, chromeMat);

  for (const [shoulder, grip] of [
    [localShoulderL, localGripL],
    [localShoulderR, localGripR],
  ]) {
    const dir = new THREE.Vector3().subVectors(grip, shoulder);
    const gripMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.021, 0.021, 0.09, 12)),
      leatherMat,
    );
    gripMesh.position.copy(grip).addScaledVector(dir.clone().normalize(), -0.018);
    gripMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    steerGroup.add(gripMesh);
  }

  // Silver bike bell
  const bell = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.025, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6)),
    chromeMat,
  );
  bell.position.set(0.095, localBarCenter.y + 0.018, 0.0);
  steerGroup.add(bell);

  // Detailed Open-Top Woven Rattan Front Basket positioned cleanly ABOVE front fender (zero wheel intersection!)
  const basketGroup = new THREE.Group();
  basketGroup.position.set(0, 0.115, 0.155);
  steerGroup.add(basketGroup);

  const BW = 0.25;
  const BH = 0.14;
  const BD = 0.175;
  const basketFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(BW * 0.86, 0.014, BD * 0.84)),
    rattanDarkMat,
  );
  basketFloor.position.set(0, -BH * 0.5 + 0.007, 0);
  basketGroup.add(basketFloor);

  for (let row = 0; row < 5; row++) {
    const t = row / 4;
    const wy = -BH * 0.42 + t * (BH * 0.82);
    const flare = 0.88 + t * 0.16;
    const bandW = BW * flare;
    const bandD = BD * flare;
    const bandMat = row % 2 === 0 ? rattanMat : rattanDarkMat;

    const frontSl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bandW, 0.022, 0.012)), bandMat);
    frontSl.position.set(0, wy, bandD * 0.5);
    const backSl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bandW, 0.022, 0.012)), bandMat);
    backSl.position.set(0, wy, -bandD * 0.5);
    const leftSl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.012, 0.022, bandD)), bandMat);
    leftSl.position.set(-bandW * 0.5, wy, 0);
    const rightSl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.012, 0.022, bandD)), bandMat);
    rightSl.position.set(bandW * 0.5, wy, 0);
    basketGroup.add(frontSl, backSl, leftSl, rightSl);
  }

  for (let rx = -2; rx <= 2; rx++) {
    const rib = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.006, 0.005, BH, 6)),
      rattanDarkMat,
    );
    rib.position.set(rx * 0.05, 0, BD * 0.51);
    rib.rotation.x = 0.09;
    basketGroup.add(rib);
  }
  for (const sx of [-1, 1]) {
    for (let rz = -1; rz <= 1; rz++) {
      const sRib = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.006, 0.005, BH, 6)),
        rattanDarkMat,
      );
      sRib.position.set(sx * BW * 0.51, 0, rz * 0.045);
      sRib.rotation.z = -sx * 0.09;
      basketGroup.add(sRib);
    }
  }

  const rimY = BH * 0.49;
  const rimW = BW * 1.08;
  const rimD = BD * 1.08;
  const rimFront = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.013, 0.013, rimW, 8)), leatherMat);
  rimFront.rotation.z = Math.PI / 2;
  rimFront.position.set(0, rimY, rimD * 0.5);
  const rimBack = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.013, 0.013, rimW, 8)), leatherMat);
  rimBack.rotation.z = Math.PI / 2;
  rimBack.position.set(0, rimY, -rimD * 0.5);
  const rimLeft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.013, 0.013, rimD, 8)), leatherMat);
  rimLeft.rotation.x = Math.PI / 2;
  rimLeft.position.set(-rimW * 0.5, rimY, 0);
  const rimRight = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.013, 0.013, rimD, 8)), leatherMat);
  rimRight.rotation.x = Math.PI / 2;
  rimRight.position.set(rimW * 0.5, rimY, 0);
  basketGroup.add(rimFront, rimBack, rimLeft, rimRight);

  for (const sx of [-0.055, 0.055]) {
    const strap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.018, 0.042, 0.08)),
      leatherMat,
    );
    strap.position.set(sx, rimY - 0.01, -rimD * 0.5 - 0.02);
    strap.rotation.x = -0.35;
    basketGroup.add(strap);
  }

  const pouch = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.125, 0.082, 0.09)),
    secondaryMat,
  );
  pouch.position.set(-0.025, 0.008, 0.0);
  pouch.rotation.z = 0.08;
  basketGroup.add(pouch);

  const flowerStemMat = trackMat(makeStandard('#4D9B5A', 0.6, 0.05));
  const petalPinkMat = trackMat(makeStandard('#FF9BB3', 0.45, 0.05));
  const petalCreamMat = trackMat(makeStandard('#FFF4B8', 0.45, 0.05));
  for (let fi = 0; fi < 2; fi++) {
    const stem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.005, 0.005, 0.075, 6)),
      flowerStemMat,
    );
    stem.position.set(0.055 + fi * 0.028, 0.055, 0.015 - fi * 0.025);
    stem.rotation.z = -0.22 - fi * 0.14;
    basketGroup.add(stem);

    const bloom = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.024, 10, 8)),
      fi === 0 ? petalPinkMat : petalCreamMat,
    );
    bloom.scale.set(1.15, 0.58, 1.15);
    bloom.position.set(0.068 + fi * 0.032, 0.095, 0.015 - fi * 0.025);
    basketGroup.add(bloom);
  }

  // Chrome basket support stays connecting cleanly down to fork crown (not blocking front fender!)
  for (const s of [-1, 1]) {
    addTubeBetween(
      steerGroup,
      new THREE.Vector3(s * 0.068, 0.115 - BH * 0.48, 0.145),
      new THREE.Vector3(s * 0.044, localCrownL.y, localCrownL.z),
      0.006,
      chromeMat,
    );
  }

  // Retro chrome bullet headlamp mounted ahead of fork crown cleanly below basket & clearing tire
  const headlamp = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.028, 0.034, 0.062, 14)),
    chromeMat,
  );
  headlamp.rotation.x = Math.PI / 2;
  headlamp.position.set(0, -0.02, 0.36);
  steerGroup.add(headlamp);

  const lampLens = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.027, 12, 8)),
    headLampMat,
  );
  lampLens.position.set(0, -0.02, 0.39);
  steerGroup.add(lampLens);

  return {
    mountId: def.id,
    kind: def.kind,
    root,
    boardCenterPivot: null,
    rearPivot: null,
    crankGroup,
    leftPedalPivot,
    rightPedalPivot,
    steerGroup,
    kickstandPivot,
    wheels,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

function buildTricycleRig(def: MountDefinition): MountRig {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const pal = def.palette;
  const frameMat = trackMat(makeStandard(pal.primary, 0.24, 0.24));
  const whitePaintMat = trackMat(makeStandard('#F5F9FC', 0.32, 0.14));
  const saddleRedMat = trackMat(makeStandard(pal.accent, 0.42, 0.08));
  const lampBezelMat = trackMat(makeStandard(pal.trim, 0.34, 0.16));
  const lampCreamMat = trackMat(makeStandard('#FFF3D6', 0.36, 0.06));
  const lampRedLensMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#E62E3D',
      emissive: '#B81422',
      emissiveIntensity: 0.25,
      roughness: 0.18,
    }),
  );
  const lampGlintMat = trackMat(makeStandard('#FFFFFF', 0.12, 0.04));
  const gripBrownMat = trackMat(makeStandard('#5A3925', 0.65, 0.04));
  const tireMat = trackMat(makeStandard(pal.wheelOrTire, 0.78, 0.04));
  const whitewallMat = trackMat(makeStandard('#F5EFE3', 0.65, 0.04));
  const rimMat = trackMat(makeStandard('#E8EDF2', 0.2, 0.78));
  const chromeMat = trackMat(makeStandard('#D8E2EC', 0.18, 0.84));
  const rattanMat = trackMat(makeStandard('#D9A56B', 0.74, 0.04));
  const rattanDarkMat = trackMat(makeStandard('#AD7843', 0.78, 0.04));

  const WHEEL_R = 0.355;
  const REAR_Z = -0.52;
  const FRONT_Z = 0.54;
  const REAR_HALF_X = 0.315;

  const wheels: THREE.Object3D[] = [];

  const buildWheel = (): THREE.Group => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(WHEEL_R - 0.03, 0.034, 12, 32)),
      tireMat,
    );
    tire.rotation.y = Math.PI / 2;
    wg.add(tire);

    const whitewall = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(WHEEL_R - 0.056, 0.013, 8, 30)),
      whitewallMat,
    );
    whitewall.rotation.y = Math.PI / 2;
    wg.add(whitewall);

    const rim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(WHEEL_R - 0.068, 0.013, 8, 30)),
      rimMat,
    );
    rim.rotation.y = Math.PI / 2;
    wg.add(rim);

    const hub = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.09, 12)),
      chromeMat,
    );
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);

    const spokeGeo = trackGeo(new THREE.CylinderGeometry(0.005, 0.005, (WHEEL_R - 0.07) * 2, 6));
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(spokeGeo, rimMat);
      sp.rotation.x = (i * Math.PI) / 6;
      wg.add(sp);
    }
    return wg;
  };

  const addTubeBetween = (
    parent: THREE.Object3D,
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    radius: number,
    mat: THREE.Material,
  ) => {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    if (len < 0.001) return;
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(radius, radius, len, 10)),
      mat,
    );
    mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    parent.add(mesh);
  };

  // Left & Right Rear Wheels + Rear Axle + Painted Fenders
  const fenderGeo = trackGeo(
    new THREE.TorusGeometry(WHEEL_R + 0.025, 0.026, 8, 24, Math.PI * 0.94),
  );
  for (const side of [-1, 1] as const) {
    const rw = buildWheel();
    rw.position.set(side * REAR_HALF_X, WHEEL_R, REAR_Z);
    root.add(rw);
    wheels.push(rw);

    const rFender = new THREE.Mesh(fenderGeo, frameMat);
    rFender.rotation.y = Math.PI / 2;
    rFender.rotation.z = Math.PI * 0.03;
    rFender.position.set(side * REAR_HALF_X, WHEEL_R, REAR_Z);
    root.add(rFender);

    // Chrome fender brace
    addTubeBetween(
      root,
      new THREE.Vector3(side * (REAR_HALF_X - 0.04), WHEEL_R, REAR_Z),
      new THREE.Vector3(side * REAR_HALF_X, WHEEL_R + 0.26, REAR_Z - 0.24),
      0.006,
      chromeMat,
    );
  }

  // Rear axle connecting both rear wheels
  addTubeBetween(
    root,
    new THREE.Vector3(-REAR_HALF_X - 0.02, WHEEL_R, REAR_Z),
    new THREE.Vector3(REAR_HALF_X + 0.02, WHEEL_R, REAR_Z),
    0.017,
    whitePaintMat,
  );

  // Frame spine + Y-rear triangle
  const bbPos = new THREE.Vector3(0, BICYCLE_CRANK_Y, BICYCLE_CRANK_Z);
  const seatLugPos = new THREE.Vector3(0, 0.59, -0.175);
  const headTopPos = new THREE.Vector3(0, 0.76, 0.305);
  const headBotPos = new THREE.Vector3(0, 0.52, 0.345);

  addTubeBetween(root, bbPos, seatLugPos, 0.024, frameMat);
  addTubeBetween(root, bbPos, headBotPos, 0.026, frameMat);
  addTubeBetween(root, seatLugPos, headTopPos, 0.021, frameMat);
  addTubeBetween(root, headTopPos, headBotPos, 0.029, frameMat);

  for (const s of [-1, 1] as const) {
    const axleMount = new THREE.Vector3(s * (REAR_HALF_X - 0.055), WHEEL_R, REAR_Z);
    addTubeBetween(root, bbPos, axleMount, 0.016, frameMat);
    addTubeBetween(root, seatLugPos, axleMount, 0.014, frameMat);
  }

  // Rear Basket Platform & Large Woven Rattan Flower Basket packed with Yellow & Pink Flowers
  const basketGroup = new THREE.Group();
  basketGroup.position.set(0, 0.695, -0.54);
  root.add(basketGroup);

  // Support stays under rear basket
  for (const s of [-1, 1] as const) {
    addTubeBetween(
      root,
      new THREE.Vector3(s * 0.14, 0.59, -0.52),
      new THREE.Vector3(s * 0.14, WHEEL_R, REAR_Z),
      0.011,
      whitePaintMat,
    );
  }

  const BW = 0.44;
  const BH = 0.21;
  const BD = 0.29;

  const basketFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(BW * 0.88, 0.018, BD * 0.86)),
    rattanDarkMat,
  );
  basketFloor.position.set(0, -BH * 0.5 + 0.01, 0);
  basketGroup.add(basketFloor);

  for (let row = 0; row < 6; row++) {
    const t = row / 5;
    const wy = -BH * 0.42 + t * (BH * 0.84);
    const flare = 0.88 + t * 0.15;
    const bandW = BW * flare;
    const bandD = BD * flare;
    const bandMat = row % 2 === 0 ? rattanMat : rattanDarkMat;

    const fSl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bandW, 0.028, 0.016)), bandMat);
    fSl.position.set(0, wy, bandD * 0.5);
    const bSl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bandW, 0.028, 0.016)), bandMat);
    bSl.position.set(0, wy, -bandD * 0.5);
    const lSl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.016, 0.028, bandD)), bandMat);
    lSl.position.set(-bandW * 0.5, wy, 0);
    const rSl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.016, 0.028, bandD)), bandMat);
    rSl.position.set(bandW * 0.5, wy, 0);
    basketGroup.add(fSl, bSl, lSl, rSl);
  }

  // Rim around basket top
  const rimY = BH * 0.5;
  const rimW = BW * 1.07;
  const rimD = BD * 1.07;
  for (const sz of [-1, 1]) {
    const rBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, rimW, 8)), rattanDarkMat);
    rBar.rotation.z = Math.PI / 2;
    rBar.position.set(0, rimY, sz * rimD * 0.5);
    basketGroup.add(rBar);
  }
  for (const sx of [-1, 1]) {
    const rSide = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, rimD, 8)), rattanDarkMat);
    rSide.rotation.x = Math.PI / 2;
    rSide.position.set(sx * rimW * 0.5, rimY, 0);
    basketGroup.add(rSide);
  }

  // Lush Green Foliage Base + Overflowing Yellow & Pastel Pink Flowers inside Basket
  const leafMat = trackMat(makeStandard('#4D9E39', 0.62, 0.04));
  const stemMat = trackMat(makeStandard('#63B548', 0.62, 0.04));
  const yellowFlowerMat = trackMat(makeStandard('#FFD43B', 0.38, 0.06));
  const goldFlowerMat = trackMat(makeStandard('#F59F00', 0.36, 0.06));
  const pinkFlowerMat = trackMat(makeStandard('#FFA6C9', 0.4, 0.05));
  const creamCenterMat = trackMat(makeStandard('#FFFDF5', 0.45, 0.04));

  const leafBush = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.17, 12, 10)), leafMat);
  leafBush.scale.set(1.28, 0.48, 0.92);
  leafBush.position.set(0, BH * 0.45, 0);
  basketGroup.add(leafBush);

  const flowerClusters: Array<[number, number, number, number, number, 'yellow' | 'gold' | 'pink']> = [
    [-0.14, 0.18, 0.05, -0.24, 0.14, 'yellow'],
    [-0.05, 0.24, -0.02, -0.08, -0.1, 'yellow'],
    [0.06, 0.23, 0.04, 0.12, 0.12, 'pink'],
    [0.15, 0.19, -0.04, 0.26, -0.12, 'gold'],
    [-0.11, 0.16, -0.07, -0.18, -0.18, 'pink'],
    [0.01, 0.21, -0.08, 0.04, -0.16, 'yellow'],
    [0.12, 0.16, 0.08, 0.22, 0.18, 'yellow'],
    [0.0, 0.17, 0.09, 0.0, 0.2, 'gold'],
    [-0.17, 0.15, -0.01, -0.3, 0.02, 'pink'],
  ];
  flowerClusters.forEach(([fx, fy, fz, rz, rx, kind], idx) => {
    const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.0055, 0.006, 0.14, 6)), stemMat);
    stem.position.set(fx * 0.72, fy - 0.06, fz * 0.72);
    stem.rotation.set(rx, 0, rz);
    basketGroup.add(stem);

    const flMat = kind === 'yellow' ? yellowFlowerMat : kind === 'gold' ? goldFlowerMat : pinkFlowerMat;
    const bloom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.036 + (idx % 2) * 0.008, 10, 8)), flMat);
    bloom.scale.set(1.1, 0.72, 1.1);
    bloom.position.set(fx, fy, fz);
    basketGroup.add(bloom);

    const dot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.014, 8, 6)), creamCenterMat);
    dot.position.set(fx, fy + 0.018, fz);
    basketGroup.add(dot);
  });

  // Red Cruiser Saddle matching reference screenshot
  const saddleBasePos = new THREE.Vector3(0, BICYCLE_SADDLE_Y - 0.028, BICYCLE_SADDLE_Z);
  addTubeBetween(root, seatLugPos, saddleBasePos, 0.017, chromeMat);

  const saddleGroup = new THREE.Group();
  saddleGroup.position.set(0, BICYCLE_SADDLE_Y, BICYCLE_SADDLE_Z);
  root.add(saddleGroup);

  const saddleRear = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.098, 0.104, 0.048, 16)),
    saddleRedMat,
  );
  saddleRear.scale.set(1.06, 1, 0.78);
  saddleRear.position.set(0, -0.015, -0.03);
  saddleGroup.add(saddleRear);

  const saddleNose = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.076, 0.04, 0.155)),
    saddleRedMat,
  );
  saddleNose.position.set(0, -0.014, 0.055);
  saddleGroup.add(saddleNose);

  // Crank housing & Pedals
  const crankHousing = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.098, 12)),
    chromeMat,
  );
  crankHousing.rotation.z = Math.PI / 2;
  crankHousing.position.set(0, BICYCLE_CRANK_Y, BICYCLE_CRANK_Z);
  root.add(crankHousing);

  const crankGroup = new THREE.Group();
  crankGroup.position.set(0, BICYCLE_CRANK_Y, BICYCLE_CRANK_Z);
  root.add(crankGroup);

  const buildCrankArmAndPedal = (side: 1 | -1, ySign: 1 | -1): THREE.Group => {
    const xArm = side * 0.078;
    const arm = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.018, BICYCLE_CRANK_RADIUS + 0.022, 0.024)),
      chromeMat,
    );
    arm.position.set(xArm, ySign * (BICYCLE_CRANK_RADIUS * 0.5), 0);
    crankGroup.add(arm);

    const pedalPivot = new THREE.Group();
    pedalPivot.position.set(side * BICYCLE_PEDAL_X, ySign * BICYCLE_CRANK_RADIUS, 0);
    crankGroup.add(pedalPivot);

    const pedalPin = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.11, 8)),
      chromeMat,
    );
    pedalPin.rotation.z = Math.PI / 2;
    pedalPin.position.set(-side * 0.038, 0, 0);
    pedalPivot.add(pedalPin);

    const pedalPlatform = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.09, 0.024, 0.098)),
      gripBrownMat,
    );
    pedalPivot.add(pedalPlatform);
    return pedalPivot;
  };

  const leftPedalPivot = buildCrankArmAndPedal(1, 1);
  const rightPedalPivot = buildCrankArmAndPedal(-1, -1);

  // Steering Fork + Front Wheel + Painted Fender + Swept White Handlebar + Iconic Large Round Red Headlamp
  const steerPivotPos = new THREE.Vector3(0, headTopPos.y, headTopPos.z);
  const steerGroup = new THREE.Group();
  steerGroup.position.copy(steerPivotPos);
  root.add(steerGroup);

  const localFrontHubL = new THREE.Vector3(0.056, WHEEL_R - steerPivotPos.y, FRONT_Z - steerPivotPos.z);
  const localFrontHubR = new THREE.Vector3(-0.056, WHEEL_R - steerPivotPos.y, FRONT_Z - steerPivotPos.z);
  const localCrownL = new THREE.Vector3(0.046, -0.22, 0.045);
  const localCrownR = new THREE.Vector3(-0.046, -0.22, 0.045);
  const localStemBot = new THREE.Vector3(0, -0.22, 0.045);
  const localStemTop = new THREE.Vector3(0, BICYCLE_GRIP_Y - steerPivotPos.y + 0.025, 0.0);

  addTubeBetween(steerGroup, localStemBot, localStemTop, 0.019, frameMat);
  addTubeBetween(steerGroup, localCrownL, localCrownR, 0.019, frameMat);
  addTubeBetween(steerGroup, localCrownL, localFrontHubL, 0.015, frameMat);
  addTubeBetween(steerGroup, localCrownR, localFrontHubR, 0.015, frameMat);

  const frontWheel = buildWheel();
  frontWheel.position.set(0, WHEEL_R - steerPivotPos.y, FRONT_Z - steerPivotPos.z);
  steerGroup.add(frontWheel);
  wheels.push(frontWheel);

  const frontFender = new THREE.Mesh(fenderGeo, frameMat);
  frontFender.rotation.y = Math.PI / 2;
  frontFender.rotation.z = Math.PI * 0.05;
  frontFender.position.copy(frontWheel.position);
  steerGroup.add(frontFender);

  for (const s of [-1, 1] as const) {
    addTubeBetween(
      steerGroup,
      new THREE.Vector3(s * 0.052, frontWheel.position.y, frontWheel.position.z),
      new THREE.Vector3(s * 0.038, frontWheel.position.y + 0.16, frontWheel.position.z + 0.31),
      0.006,
      chromeMat,
    );
  }

  // Swept White Cruiser Handlebar aligned to BICYCLE_GRIP_X/Y/Z
  const localBarCenter = new THREE.Vector3(0, BICYCLE_GRIP_Y - steerPivotPos.y + 0.025, 0.01);
  const localShoulderL = new THREE.Vector3(-0.138, BICYCLE_GRIP_Y - steerPivotPos.y + 0.025, -0.01);
  const localShoulderR = new THREE.Vector3(0.138, BICYCLE_GRIP_Y - steerPivotPos.y + 0.025, -0.01);
  const localGripL = new THREE.Vector3(-BICYCLE_GRIP_X, BICYCLE_GRIP_Y - steerPivotPos.y, BICYCLE_GRIP_Z - steerPivotPos.z);
  const localGripR = new THREE.Vector3(BICYCLE_GRIP_X, BICYCLE_GRIP_Y - steerPivotPos.y, BICYCLE_GRIP_Z - steerPivotPos.z);

  addTubeBetween(steerGroup, localShoulderL, localBarCenter, 0.015, whitePaintMat);
  addTubeBetween(steerGroup, localShoulderR, localBarCenter, 0.015, whitePaintMat);
  addTubeBetween(steerGroup, localShoulderL, localGripL, 0.015, whitePaintMat);
  addTubeBetween(steerGroup, localShoulderR, localGripR, 0.015, whitePaintMat);

  for (const [shoulder, grip] of [
    [localShoulderL, localGripL],
    [localShoulderR, localGripR],
  ]) {
    const dir = new THREE.Vector3().subVectors(grip, shoulder);
    const gripMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.095, 12)),
      gripBrownMat,
    );
    gripMesh.position.copy(grip).addScaledVector(dir.clone().normalize(), -0.018);
    gripMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    steerGroup.add(gripMesh);
  }

  // Iconic Large Round Front Headlamp with Orange Outer Bezel, Cream Ring, Bright Red Lens & White Specular Dot
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0, -0.055, 0.145);
  steerGroup.add(lampGroup);

  const lampHousing = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.092, 0.072, 0.065, 20)),
    lampBezelMat,
  );
  lampHousing.rotation.x = Math.PI / 2;
  lampGroup.add(lampHousing);

  const lampCreamRing = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.018, 20)),
    lampCreamMat,
  );
  lampCreamRing.rotation.x = Math.PI / 2;
  lampCreamRing.position.z = 0.029;
  lampGroup.add(lampCreamRing);

  const lampRedFace = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.014, 20)),
    lampRedLensMat,
  );
  lampRedFace.rotation.x = Math.PI / 2;
  lampRedFace.position.z = 0.036;
  lampGroup.add(lampRedFace);

  const lampHighlight = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.011, 8, 8)),
    lampGlintMat,
  );
  lampHighlight.position.set(0.016, 0.016, 0.044);
  lampGroup.add(lampHighlight);

  // Stem collar ring
  const stemCollar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.025, 14)),
    whitePaintMat,
  );
  stemCollar.position.set(0, 0.015, 0.006);
  steerGroup.add(stemCollar);

  return {
    mountId: def.id,
    kind: def.kind,
    root,
    boardCenterPivot: null,
    rearPivot: null,
    crankGroup,
    leftPedalPivot,
    rightPedalPivot,
    steerGroup,
    kickstandPivot: null,
    wheels,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

function createSoftRadialGlowTexture(
  innerColor: string,
  midColor: string,
  outerColor: string,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.42, midColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLotusLeafCanopyGeometry(radius: number): THREE.BufferGeometry {
  const rings = 10;
  const segs = 56;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const centerC = new THREE.Color('#6CEB88');
  const midC = new THREE.Color('#2BAE62');
  const rimC = new THREE.Color('#197942');
  const tmpC = new THREE.Color();

  for (let ir = 0; ir <= rings; ir++) {
    const rFrac = ir / rings;
    for (let is = 0; is <= segs; is++) {
      const ang = (is / segs) * Math.PI * 2;
      // Signature lotus-leaf V-notch on the rear edge (~ang = PI * 0.92)
      const notchAngle = Math.abs(Math.atan2(Math.sin(ang - 2.85), Math.cos(ang - 2.85)));
      const notchFactor = notchAngle < 0.28 ? 1 - 0.16 * Math.cos((notchAngle / 0.28) * (Math.PI / 2)) : 1;
      // Organic ruffled scalloped edge
      const ruffleRad = 1 + 0.045 * Math.sin(ang * 13) * Math.pow(rFrac, 1.6);
      const r = rFrac * radius * notchFactor * ruffleRad;

      // Dome curve + gentle lifted wavy outer edge
      const domeY = (1 - Math.pow(rFrac, 1.75)) * 0.19;
      const edgeWaveY = Math.sin(ang * 13) * 0.028 * Math.pow(rFrac, 2.2);
      const rimCurlY = Math.pow(Math.max(0, rFrac - 0.82) / 0.18, 2) * 0.032;
      const y = domeY + edgeWaveY + rimCurlY - 0.08;

      const x = Math.sin(ang) * r;
      const z = Math.cos(ang) * r;
      positions.push(x, y, z);

      if (rFrac < 0.45) {
        tmpC.copy(centerC).lerp(midC, rFrac / 0.45);
      } else {
        tmpC.copy(midC).lerp(rimC, (rFrac - 0.45) / 0.55);
      }
      colors.push(tmpC.r, tmpC.g, tmpC.b);
    }
  }

  for (let ir = 0; ir < rings; ir++) {
    for (let is = 0; is < segs; is++) {
      const a = ir * (segs + 1) + is;
      const b = a + 1;
      const c = a + (segs + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildLotusUmbrellaRig(def: MountDefinition): MountRig {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture | null>(t: T): T => {
    if (t) textures.push(t);
    return t;
  };

  const lotusPivot = new THREE.Group();
  root.add(lotusPivot);

  const stemMat = trackMat(makeStandard('#1F7A47', 0.44, 0.05));
  const stemHookMat = trackMat(makeStandard('#8A5A32', 0.4, 0.08));
  const leafMat = trackMat(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.44,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
  );
  const leafVeinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#B8F7D4',
      emissive: '#34D399',
      emissiveIntensity: 0.14,
      roughness: 0.36,
    }),
  );
  const dewGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FDE68A',
      emissive: '#F59E0B',
      emissiveIntensity: 0.32,
      roughness: 0.2,
      metalness: 0.2,
    }),
  );
  const dewWaterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#E0F9FF',
      emissive: '#7DD3FC',
      emissiveIntensity: 0.28,
      roughness: 0.08,
      metalness: 0.18,
      transparent: true,
      opacity: 0.86,
    }),
  );

  // Gracefully curved emerald stem held at origin (0,0,0) rising to larger canopy at y = 1.16
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.02, 0),
    new THREE.Vector3(0.018, 0.36, -0.015),
    new THREE.Vector3(0.012, 0.78, -0.02),
    new THREE.Vector3(0, 1.17, 0),
  ]);
  const shaft = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(stemCurve, 22, 0.022, 10, false)),
    stemMat,
  );
  lotusPivot.add(shaft);

  const handleGrip = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 0.15, 12)),
    stemHookMat,
  );
  handleGrip.position.set(0, -0.03, 0);
  const handleCurve = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.058, 0.023, 8, 16, Math.PI)),
    stemHookMat,
  );
  handleCurve.rotation.z = Math.PI;
  handleCurve.position.set(0.058, -0.105, 0);
  lotusPivot.add(handleGrip, handleCurve);

  // Larger sculpted ruffled lotus leaf umbrella (~1.84m diameter)
  const canopy = new THREE.Group();
  canopy.position.set(0, 1.16, 0);
  lotusPivot.add(canopy);

  const leafMesh = new THREE.Mesh(trackGeo(createLotusLeafCanopyGeometry(0.92)), leafMat);
  canopy.add(leafMesh);

  // Organic curved radial surface veins following the dome contour
  const veinCount = 10;
  for (let i = 0; i < veinCount; i++) {
    const ang = (i / veinCount) * Math.PI * 2;
    if (Math.abs(Math.atan2(Math.sin(ang - 2.85), Math.cos(ang - 2.85))) < 0.25) continue;
    const vx = Math.sin(ang);
    const vz = Math.cos(ang);
    const veinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(vx * 0.07, 0.115, vz * 0.07),
      new THREE.Vector3(vx * 0.34, 0.088, vz * 0.34),
      new THREE.Vector3(vx * 0.62, 0.028, vz * 0.62),
      new THREE.Vector3(vx * 0.84, -0.048, vz * 0.84),
    ]);
    const veinMesh = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(veinCurve, 10, 0.0085, 6, false)),
      leafVeinMat,
    );
    canopy.add(veinMesh);
  }

  // Golden center umbo bud + glistening morning dewdrop pearls on leaf
  const centerBud = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.082, 14, 12)),
    dewGoldMat,
  );
  centerBud.scale.set(1.22, 0.72, 1.22);
  centerBud.position.y = 0.125;
  canopy.add(centerBud);

  const dewCoords: [number, number, number, number][] = [
    [-0.38, 0.095, 0.28, 0.032],
    [0.44, 0.085, -0.22, 0.028],
    [-0.22, 0.065, -0.52, 0.026],
    [0.18, 0.055, 0.56, 0.024],
    [-0.62, 0.025, -0.14, 0.025],
  ];
  for (const [dx, dy, dz, dr] of dewCoords) {
    const drop = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(dr, 10, 8)), dewWaterMat);
    drop.scale.set(1.15, 0.72, 1.15);
    drop.position.set(dx, dy, dz);
    canopy.add(drop);
  }

  // Cute Frog perched cheerfully on top of the lotus leaf
  const frogGroup = new THREE.Group();
  frogGroup.position.set(0.26, 0.1, 0.22);
  frogGroup.rotation.y = -0.35;
  const frogGreenMat = trackMat(makeStandard('#65DF4A', 0.42, 0.04));
  const frogBellyMat = trackMat(makeStandard('#E9FCD1', 0.52, 0.02));
  const frogWhiteMat = trackMat(makeStandard('#FFFFFF', 0.22, 0.02));
  const frogDarkMat = trackMat(makeStandard('#111827', 0.18, 0.1));
  const frogBlushMat = trackMat(makeStandard('#FDA4AF', 0.48, 0.02));

  const fBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.122, 14, 12)), frogGreenMat);
  fBody.scale.set(1.08, 0.84, 1.0);
  fBody.position.y = 0.088;
  const fBelly = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.092, 12, 10)), frogBellyMat);
  fBelly.scale.set(1.0, 0.72, 0.75);
  fBelly.position.set(0, 0.072, 0.044);

  for (const s of [-1, 1]) {
    const eyeBump = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 12, 10)), frogGreenMat);
    eyeBump.position.set(s * 0.065, 0.174, 0.05);
    const sclera = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.038, 10, 10)), frogWhiteMat);
    sclera.position.set(s * 0.067, 0.178, 0.066);
    const pupil = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.021, 8, 8)), frogDarkMat);
    pupil.position.set(s * 0.068, 0.18, 0.092);
    const blush = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.023, 8, 8)), frogBlushMat);
    blush.scale.set(1.2, 0.75, 0.6);
    blush.position.set(s * 0.085, 0.12, 0.078);
    const paw = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 8, 8)), frogGreenMat);
    paw.scale.set(0.95, 0.6, 1.3);
    paw.position.set(s * 0.07, 0.024, 0.1);
    const thigh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.05, 10, 8)), frogGreenMat);
    thigh.scale.set(0.8, 0.85, 1.25);
    thigh.position.set(s * 0.11, 0.048, -0.026);
    frogGroup.add(eyeBump, sclera, pupil, blush, paw, thigh);
  }
  frogGroup.add(fBody, fBelly);
  canopy.add(frogGroup);

  // Rich Layered Fluffy Raincloud floating above the giant lotus umbrella
  const cloudGroup = new THREE.Group();
  cloudGroup.position.set(0.02, 0.68, 0.02);
  const cloudMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ECF7FF',
      emissive: '#7DD3FC',
      emissiveIntensity: 0.18,
      roughness: 0.7,
    }),
  );
  const cloudShadeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#A5CBE8',
      emissive: '#38BDF8',
      emissiveIntensity: 0.2,
      roughness: 0.74,
    }),
  );
  const cloudSpecs: [number, number, number, number, boolean][] = [
    [0, 0.09, 0, 0.24, false],
    [-0.22, 0.02, 0.04, 0.18, true],
    [0.23, 0.03, -0.03, 0.175, false],
    [-0.1, 0.0, 0.16, 0.165, true],
    [0.12, 0.0, -0.15, 0.16, true],
    [-0.36, -0.02, -0.05, 0.13, true],
    [0.37, -0.02, 0.05, 0.13, false],
    [-0.08, 0.12, -0.07, 0.155, false],
  ];
  for (const [cx, cy, cz, cr, shade] of cloudSpecs) {
    const puff = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(cr, 12, 10)),
      shade ? cloudShadeMat : cloudMat,
    );
    puff.scale.set(1.18, 0.84, 1.08);
    puff.position.set(cx, cy, cz);
    cloudGroup.add(puff);
  }

  // Soft translucent cyan rain-mist halo glowing gently beneath the raincloud
  const rainGlowTex = trackTex(
    createSoftRadialGlowTexture(
      'rgba(186, 230, 253, 0.55)',
      'rgba(56, 189, 248, 0.22)',
      'rgba(56, 189, 248, 0)',
    ),
  );
  const mistHaloMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#BAE6FD',
      map: rainGlowTex,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const mistHalo = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.18, 1.18)), mistHaloMat);
  mistHalo.rotation.x = -Math.PI / 2;
  mistHalo.position.y = -0.08;
  cloudGroup.add(mistHalo);
  canopy.add(cloudGroup);

  // High-Craft Diagonal Shimmering Rain Streaks (tapered droplets with smooth fade-in/out!)
  const rainMatBright = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#E0F4FF',
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const rainMatSoft = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#7DD3FC',
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    }),
  );
  const rainGeo = trackGeo(new THREE.CylinderGeometry(0.0022, 0.0088, 0.22, 6));
  const rainDrops: LotusRainDrop[] = [];
  const dropCount = 34;
  for (let i = 0; i < dropCount; i++) {
    const ang = (i / dropCount) * Math.PI * 2 + (i % 3) * 0.27;
    const rad = 0.36 + (i % 4) * 0.22;
    const mesh = new THREE.Mesh(rainGeo, i % 2 === 0 ? rainMatBright : rainMatSoft);
    mesh.renderOrder = 6;
    const bx = Math.sin(ang) * rad;
    const bz = Math.cos(ang) * rad;
    mesh.position.set(bx, 0.25, bz);
    canopy.add(mesh);
    rainDrops.push({
      mesh,
      baseX: bx,
      baseZ: bz,
      phase: (i * 0.137) % 1,
      speed: 1.05 + (i % 5) * 0.2,
      lenScale: 0.78 + (i % 4) * 0.24,
      widthScale: 0.75 + (i % 3) * 0.18,
      driftX: 0.08 + (i % 3) * 0.03,
    });
  }

  // Delicate expanding Rain Splash Ripples around the leaf rim & below the character
  const splashGeo = trackGeo(new THREE.RingGeometry(0.032, 0.056, 18));
  const rainSplashes: LotusRainSplash[] = [];
  const splashCount = 12;
  for (let i = 0; i < splashCount; i++) {
    const ang = (i / splashCount) * Math.PI * 2 + 0.18;
    const isCanopySplash = i % 3 === 0;
    const rad = isCanopySplash ? 0.56 + (i % 2) * 0.16 : 0.78 + (i % 3) * 0.18;
    const mat = trackMat(
      new THREE.MeshBasicMaterial({
        color: isCanopySplash ? '#E0F7FF' : '#93C5FD',
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const mesh = new THREE.Mesh(splashGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.renderOrder = 6;
    const bx = Math.sin(ang) * rad;
    const bz = Math.cos(ang) * rad;
    const by = isCanopySplash ? 0.06 : -1.28;
    mesh.position.set(bx, by, bz);
    canopy.add(mesh);
    rainSplashes.push({
      mesh,
      mat,
      baseX: bx,
      baseY: by,
      baseZ: bz,
      phase: (i * 0.21) % 1,
      speed: 1.2 + (i % 4) * 0.18,
      maxScale: isCanopySplash ? 1.55 : 2.35,
    });
  }

  return {
    mountId: def.id,
    kind: def.kind,
    root,
    boardCenterPivot: null,
    rearPivot: null,
    crankGroup: null,
    leftPedalPivot: null,
    rightPedalPivot: null,
    steerGroup: null,
    kickstandPivot: null,
    lotusPivot,
    lotusFrogGroup: frogGroup,
    lotusCloudGroup: cloudGroup,
    lotusRainDrops: rainDrops,
    lotusRainSplashes: rainSplashes,
    wheels: [],
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function createDongThapPetalGeometry(
  length: number,
  maxWidth: number,
  cupDepth: number,
  outwardCurl: number,
  centerColorHex: string,
  edgePinkHex: string,
  tipPinkHex = edgePinkHex,
): THREE.BufferGeometry {
  const segU = 12;
  const segV = 16;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const centerC = new THREE.Color(centerColorHex);
  const edgeC = new THREE.Color(edgePinkHex);
  const tipC = new THREE.Color(tipPinkHex);
  const rowC = new THREE.Color();
  const tmpC = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = base at receptacle, 1 = pointed lotus tip
    // Plump lotus petal silhouette: broad rounded belly tapering gracefully to a soft pointed tip
    const widthProfile =
      Math.sin(Math.pow(v, 0.58) * Math.PI) * (1.04 - 0.08 * v);
    const halfW = maxWidth * 0.5 * Math.max(0.06, widthProfile);
    const y = v * length;
    // Open outward arch with delicate upturned rim near the tip (not curling closed)
    const zCurve =
      Math.sin(v * Math.PI * 0.72) * outwardCurl - Math.pow(v, 2.4) * outwardCurl * 0.25;

    // Gentle pink warmth toward the tip
    const tipBlend = Math.pow(Math.max(0, (v - 0.25) / 0.75), 1.45) * 0.55;
    rowC.copy(centerC).lerp(tipC, tipBlend);

    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1; // -1..1 across petal width
      const x = u * halfW;
      const bowlZ = (1 - u * u) * cupDepth * Math.sin(v * Math.PI);
      // Pearly-white glowing belly transitioning to soft sakura-pink edges & pointed tip
      const edgeFactor = Math.pow(Math.abs(u), 1.45) * (0.35 + 0.65 * Math.sin(v * Math.PI * 0.92));
      const tipEdgeBoost = Math.pow(v, 2.2) * 0.42;
      const pinkAmt = Math.min(1, edgeFactor * 0.88 + tipEdgeBoost);
      tmpC.copy(rowC).lerp(edgeC, pinkAmt);
      positions.push(x, y, zCurve + bowlZ);
      colors.push(tmpC.r, tmpC.g, tmpC.b);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildDongThapLotusRig(def: MountDefinition): MountRig {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture | null>(t: T): T => {
    if (t) textures.push(t);
    return t;
  };

  const lotusPivot = new THREE.Group();
  root.add(lotusPivot);

  const stemMat = trackMat(makeStandard('#68D34A', 0.36, 0.04));
  const stemDarkMat = trackMat(makeStandard('#449B31', 0.44, 0.04));
  const podGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FDE047',
      emissive: '#F59E0B',
      emissiveIntensity: 0.55,
      roughness: 0.24,
      metalness: 0.14,
    }),
  );
  const stamenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FFFBEB',
      emissive: '#FBBF24',
      emissiveIntensity: 0.72,
      roughness: 0.22,
    }),
  );

  // Graceful curved bright-green lotus stem held in hand rising to giant blooming blossom
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.018, -0.34, 0.024),
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.022, 0.58, -0.03),
    new THREE.Vector3(0.03, 1.18, -0.048),
  ]);
  const stemMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(stemCurve, 26, 0.022, 12, false)),
    stemMat,
  );
  const stemTipCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.022, 8, 8)), stemDarkMat);
  stemTipCap.position.set(0.018, -0.34, 0.024);
  const stemCollar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.032, 0.024, 0.08, 12)),
    stemDarkMat,
  );
  stemCollar.position.set(0.008, -0.04, 0.008);
  lotusPivot.add(stemMesh, stemTipCap, stemCollar);

  // Grand Luminous Wide-Blooming Sen Dong Thap Blossom (~2.2m open saucer!)
  const blossomGroup = new THREE.Group();
  blossomGroup.position.set(0.03, 1.19, -0.048);
  lotusPivot.add(blossomGroup);

  // Real Pink PointLight illuminating the lotus petals, character, and nearby world
  const pinkGlowLight = new THREE.PointLight('#FF7EC8', 1.85, 6.2, 1.65);
  pinkGlowLight.position.set(0, 0.34, 0);
  blossomGroup.add(pinkGlowLight);

  // Sculpted green lotus receptacle cup & calyx sepals
  const cupMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.145, 0.032, 0.135, 18)),
    stemMat,
  );
  cupMesh.position.y = 0.04;
  blossomGroup.add(cupMesh);

  const sepalGeo = trackGeo(
    createDongThapPetalGeometry(0.26, 0.12, 0.02, 0.04, '#7BE05B', '#3E9A2F', '#358826'),
  );
  const sepalMat = trackMat(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.4,
      side: THREE.DoubleSide,
    }),
  );
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const sepal = new THREE.Mesh(sepalGeo, sepalMat);
    sepal.position.set(Math.sin(ang) * 0.095, 0.072, Math.cos(ang) * 0.095);
    sepal.rotation.y = ang;
    sepal.rotation.x = 1.38;
    blossomGroup.add(sepal);
  }

  // Luminous pearly-white petals edged with soft sakura pink glow
  const petalOuterMat = trackMat(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      emissive: '#FF86C8',
      emissiveIntensity: 0.28,
      roughness: 0.22,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );
  const petalMidMat = trackMat(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      emissive: '#FFA2D6',
      emissiveIntensity: 0.3,
      roughness: 0.2,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );
  const petalInnerMat = trackMat(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      emissive: '#FFD6EC',
      emissiveIntensity: 0.34,
      roughness: 0.18,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );

  // Tier 1: Wide-Open Sweeping Outer Saucer (10 grand plump petals spanning ~2.25m!)
  const outerGeo = trackGeo(
    createDongThapPetalGeometry(0.98, 0.56, 0.092, 0.155, '#FFF8FC', '#FF66B5', '#FF55AA'),
  );
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const petal = new THREE.Mesh(outerGeo, petalOuterMat);
    petal.position.set(Math.sin(ang) * 0.125, 0.085, Math.cos(ang) * 0.125);
    petal.rotation.y = ang;
    petal.rotation.x = 1.32 + (i % 2) * 0.06;
    blossomGroup.add(petal);
  }

  // Tier 2: Mid-Outer Open Crown (9 wide arched pearly-pink petals)
  const midOuterGeo = trackGeo(
    createDongThapPetalGeometry(0.84, 0.48, 0.086, 0.125, '#FFF9FD', '#FF7CC2', '#FF6CB8'),
  );
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2 + 0.18;
    const petal = new THREE.Mesh(midOuterGeo, petalMidMat);
    petal.position.set(Math.sin(ang) * 0.102, 0.105, Math.cos(ang) * 0.102);
    petal.rotation.y = ang;
    petal.rotation.x = 1.0 + (i % 2) * 0.05;
    blossomGroup.add(petal);
  }

  // Tier 3: Mid-Inner Luminous Cup (8 cupped open petals)
  const midInnerGeo = trackGeo(
    createDongThapPetalGeometry(0.66, 0.38, 0.075, 0.095, '#FFFCFE', '#FF94CE', '#FF82C4'),
  );
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + 0.36;
    const petal = new THREE.Mesh(midInnerGeo, petalMidMat);
    petal.position.set(Math.sin(ang) * 0.082, 0.122, Math.cos(ang) * 0.082);
    petal.rotation.y = ang;
    petal.rotation.x = 0.7 + (i % 2) * 0.04;
    blossomGroup.add(petal);
  }

  // Tier 4: Inner Open Heart Petals (6 upright flared petals framing golden heart)
  const innerGeo = trackGeo(
    createDongThapPetalGeometry(0.47, 0.28, 0.06, 0.06, '#FFFFFF', '#FFB2DD', '#FF9CD3'),
  );
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.52;
    const petal = new THREE.Mesh(innerGeo, petalInnerMat);
    petal.position.set(Math.sin(ang) * 0.058, 0.135, Math.cos(ang) * 0.058);
    petal.rotation.y = ang;
    petal.rotation.x = 0.44;
    blossomGroup.add(petal);
  }

  // Ornate Golden Lotus Seedpod (Gương Sen), Seed Dots & 24 Stamen Filaments
  const seedpod = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.11, 0.062, 0.09, 18)),
    podGoldMat,
  );
  seedpod.position.y = 0.18;
  blossomGroup.add(seedpod);

  const seedDotGeo = trackGeo(new THREE.SphereGeometry(0.012, 6, 6));
  const seedDotMat = trackMat(makeStandard('#B45309', 0.4, 0.1));
  for (let sd = 0; sd < 7; sd++) {
    const r = sd === 0 ? 0 : 0.06;
    const a = sd === 0 ? 0 : ((sd - 1) / 6) * Math.PI * 2;
    const dot = new THREE.Mesh(seedDotGeo, seedDotMat);
    dot.position.set(Math.sin(a) * r, 0.225, Math.cos(a) * r);
    blossomGroup.add(dot);
  }

  const filamentGeo = trackGeo(new THREE.CylinderGeometry(0.003, 0.004, 0.078, 5));
  const pollenGeo = trackGeo(new THREE.SphereGeometry(0.015, 8, 6));
  for (let s = 0; s < 24; s++) {
    const ang = (s / 24) * Math.PI * 2;
    const r = 0.115 + (s % 2) * 0.016;
    const sx = Math.sin(ang) * r;
    const sz = Math.cos(ang) * r;
    const fil = new THREE.Mesh(filamentGeo, stamenMat);
    fil.position.set(sx * 0.92, 0.198, sz * 0.92);
    fil.rotation.y = ang;
    fil.rotation.x = 0.34;
    const dot = new THREE.Mesh(pollenGeo, stamenMat);
    dot.position.set(sx, 0.232 + (s % 2) * 0.022, sz);
    blossomGroup.add(fil, dot);
  }

  // Layered Soft Additive Pink Light Halo (Zero hard polygon edges!)
  const pinkGlowTex = trackTex(
    createSoftRadialGlowTexture(
      'rgba(255, 224, 242, 0.92)',
      'rgba(255, 105, 185, 0.45)',
      'rgba(255, 105, 185, 0)',
    ),
  );
  const auraGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#FF85C8',
      map: pinkGlowTex,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const glowAuraDisc = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.55, 2.55)), auraGlowMat);
  glowAuraDisc.rotation.x = -Math.PI / 2;
  glowAuraDisc.position.y = 0.22;
  glowAuraDisc.renderOrder = 4;

  const innerHeartGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#FFB4DE',
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const innerHeartGlow = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.24, 16, 14)),
    innerHeartGlowMat,
  );
  innerHeartGlow.position.y = 0.24;
  innerHeartGlow.renderOrder = 4;
  blossomGroup.add(glowAuraDisc, innerHeartGlow);

  // Luminous Pink & Rose-Gold Swirling Aura Rings around wide blossom
  const auraRings: THREE.Mesh[] = [];
  const ringMatPink = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#FF94CE',
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const ringMatGold = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#FDE68A',
      transparent: true,
      opacity: 0.46,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const aura1 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.98, 0.015, 8, 48)), ringMatPink);
  aura1.position.y = 0.25;
  aura1.rotation.set(Math.PI / 2 - 0.16, 0.12, 0);
  const aura2 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.76, 0.011, 8, 42)), ringMatGold);
  aura2.position.y = 0.3;
  aura2.rotation.set(Math.PI / 2 + 0.2, -0.14, 0);
  blossomGroup.add(aura1, aura2);
  auraRings.push(aura1, aura2);

  // 18 Drifting Falling Pink Lotus Petals spiraling gracefully around the character
  const miniPetalGeo = trackGeo(
    createDongThapPetalGeometry(0.11, 0.065, 0.018, 0.016, '#FFF2F8', '#FF6CB0'),
  );
  const fallingPetals: LotusFallingPetal[] = [];
  for (let i = 0; i < 18; i++) {
    const mesh = new THREE.Mesh(miniPetalGeo, petalOuterMat);
    mesh.renderOrder = 6;
    blossomGroup.add(mesh);
    fallingPetals.push({
      mesh,
      angle: (i / 18) * Math.PI * 2,
      radius: 0.56 + (i % 4) * 0.2,
      phase: (i * 0.173) % 1,
      speed: 0.3 + (i % 4) * 0.065,
      spinOffset: i * 1.15,
    });
  }

  // 22 Radiant Pink & Golden Starlight Motes rising softly around the lotus
  const sparkleMatGold = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#FEF08A',
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const sparkleMatPink = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#FF9BD4',
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const sparkleGeo = trackGeo(new THREE.OctahedronGeometry(0.026, 0));
  const sparkles: LotusFallingPetal[] = [];
  for (let i = 0; i < 22; i++) {
    const mesh = new THREE.Mesh(sparkleGeo, i % 3 === 0 ? sparkleMatGold : sparkleMatPink);
    mesh.renderOrder = 6;
    blossomGroup.add(mesh);
    sparkles.push({
      mesh,
      angle: (i / 22) * Math.PI * 2 + 0.15,
      radius: 0.45 + (i % 5) * 0.15,
      phase: (i * 0.197) % 1,
      speed: 0.38 + (i % 4) * 0.1,
      spinOffset: i * 0.85,
    });
  }

  return {
    mountId: def.id,
    kind: def.kind,
    root,
    boardCenterPivot: null,
    rearPivot: null,
    crankGroup: null,
    leftPedalPivot: null,
    rightPedalPivot: null,
    steerGroup: null,
    kickstandPivot: null,
    lotusPivot,
    dongThapBlossomGroup: blossomGroup,
    dongThapGlowLight: pinkGlowLight,
    dongThapGlowAura: glowAuraDisc,
    dongThapAuraRings: auraRings,
    dongThapFallingPetals: fallingPetals,
    dongThapSparkles: sparkles,
    wheels: [],
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

/** Ống cong có bán kính thu nhỏ dần từ r0 -> r1 (dùng cho đuôi mèo mượt, không bị đốt). */
function createTaperedTubeGeometry(
  curve: THREE.Curve<THREE.Vector3>,
  tubularSegments: number,
  radialSegments: number,
  r0: number,
  r1: number,
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();
  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, p);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    // thân đuôi hơi phình ở giữa rồi thon dần về đầu tròn
    const r = THREE.MathUtils.lerp(r0, r1, t) * (1 + Math.sin(t * Math.PI) * 0.12);
    const rr = i === tubularSegments ? r * 0.55 : r;
    for (let j = 0; j <= radialSegments; j++) {
      const a = (j / radialSegments) * Math.PI * 2;
      const cx = Math.cos(a);
      const sx = Math.sin(a);
      positions.push(
        p.x + rr * (cx * N.x + sx * B.x),
        p.y + rr * (cx * N.y + sx * B.y),
        p.z + rr * (cx * N.z + sx * B.z),
      );
    }
  }
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = (i + 1) * (radialSegments + 1) + j;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Texture sợi dọc (u = quanh thân, v = dọc thân): dùng cho gỗ cán chổi & chùm lông chổi. */
function createFiberTexture(
  baseTop: string,
  baseBottom: string,
  fiberColors: string[],
  fiberCount: number,
  seed: number,
): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, baseTop);
  grad.addColorStop(1, baseBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  let rnd = seed >>> 0;
  const rand = () => {
    rnd = (rnd * 1664525 + 1013904223) >>> 0;
    return rnd / 4294967296;
  };
  ctx.lineCap = 'round';
  for (let i = 0; i < fiberCount; i++) {
    const x = rand() * W;
    const y0 = rand() * H * 0.35;
    const y1 = H * (0.55 + rand() * 0.45);
    ctx.strokeStyle = fiberColors[Math.floor(rand() * fiberColors.length)];
    ctx.globalAlpha = 0.14 + rand() * 0.3;
    ctx.lineWidth = 0.8 + rand() * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x + (rand() - 0.5) * 3, y1);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildWitchBroomRig(def: MountDefinition): MountRig {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // Gốc broomPivot = trục cán chổi (z hướng về phía trước). Nhân vật & tay vịn bám theo trục này.
  const broomPivot = new THREE.Group();
  broomPivot.position.set(0, BROOM_STICK_Y, 0);
  root.add(broomPivot);

  // ───────── Cán chổi: 1 khối gỗ tiện mượt, hơi phình về phía đầu, có núm tròn ─────────
  const woodTex = trackTex(
    createFiberTexture('#7A4B2A', '#6A3F23', ['#4E2C16', '#8D5B34', '#5E3519', '#A06A3E'], 260, 7),
  );
  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({map: woodTex, roughness: 0.46, metalness: 0.04}),
  );
  const goldMat = trackMat(makeStandard('#F6C945', 0.3, 0.28));
  const R = BROOM_STICK_R;
  const stickProfile = [
    new THREE.Vector2(0.0, -0.84),
    new THREE.Vector2(R * 0.92, -0.84),
    new THREE.Vector2(R * 0.94, -0.6),
    new THREE.Vector2(R * 0.98, -0.1),
    new THREE.Vector2(R * 1.0, 0.3),
    new THREE.Vector2(R * 1.06, 0.6),
    new THREE.Vector2(R * 1.22, 0.69),
    new THREE.Vector2(R * 1.38, 0.735),
    new THREE.Vector2(R * 1.3, 0.775),
    new THREE.Vector2(R * 0.9, 0.8),
    new THREE.Vector2(0.0, 0.81),
  ];
  const stickGeo = trackGeo(
    new THREE.LatheGeometry(
      new THREE.SplineCurve(stickProfile)
        .getPoints(60)
        .map((q) => new THREE.Vector2(Math.max(0, q.x), q.y)),
      28,
    ),
  );
  stickGeo.rotateX(Math.PI / 2);
  const stick = new THREE.Mesh(stickGeo, woodMat);
  broomPivot.add(stick);

  const ferrule = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(R * 1.1, 0.0085, 10, 28)), goldMat);
  ferrule.position.z = 0.625;
  const ferrule2 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(R * 1.04, 0.006, 8, 24)), goldMat);
  ferrule2.position.z = 0.595;
  broomPivot.add(ferrule, ferrule2);

  // ───────── Chùm lông chổi: MỘT khối liền, mềm mượt như 1 búi lông (không tỉa, không rời rạc) ─────────
  const broomTailGroup = new THREE.Group();
  broomTailGroup.position.set(0, 0, -0.66); // điểm buộc, đuôi lắc nhẹ quanh điểm này
  broomPivot.add(broomTailGroup);

  // ── Chùm lông xòe tự nhiên (theo ảnh mẫu): nhiều lọn lông dẹp, đầu nhọn, dài ngắn khác nhau,
  //    bó chặt ở chỗ buộc rồi tản nhẹ ra ngoài. Tất cả gộp thành MỘT mesh nên rất nhẹ. ──
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const bPos: number[] = [];
  const bCol: number[] = [];
  const bIdx: number[] = [];
  const cTmp = new THREE.Color();
  const cA = new THREE.Color();
  const cB = new THREE.Color();
  const addLock = (o: {
    phi: number;
    length: number; // âm = lông chĩa về phía trước (túm nhỏ sát cán)
    splay: number;
    width: number;
    thick: number;
    droop: number;
    root: string;
    tip: string;
    twist: number;
  }) => {
    const N = 14;
    const base = bPos.length / 3;
    const dirSign = o.length < 0 ? -1 : 1;
    const len = Math.abs(o.length);
    cA.set(o.root);
    cB.set(o.tip);
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= N; k++) {
      const t = k / N;
      const rr = 0.02 + o.splay * Math.pow(t, 1.45);
      const ang = o.phi + o.twist * t;
      pts.push(
        new THREE.Vector3(
          Math.cos(ang) * rr,
          Math.sin(ang) * rr - o.droop * t * t,
          -dirSign * len * (t - 0.06 * t * t),
        ),
      );
    }
    for (let k = 0; k <= N; k++) {
      const t = k / N;
      const a = pts[Math.max(0, k - 1)];
      const b = pts[Math.min(N, k + 1)];
      const T = new THREE.Vector3().subVectors(b, a).normalize();
      let S = new THREE.Vector3(-Math.sin(o.phi), Math.cos(o.phi), 0);
      S = S.sub(T.clone().multiplyScalar(S.dot(T))).normalize();
      const Nn = new THREE.Vector3().crossVectors(T, S).normalize();
      // bề rộng: nhỏ ở chỗ buộc -> phình ra -> thu nhọn ở đầu lọn
      const w =
        t < 0.35
          ? o.width * (0.3 + 0.7 * (t / 0.35))
          : o.width * Math.max(0, 1 - Math.pow((t - 0.35) / 0.65, 2.1));
      const th = o.thick * (t < 0.35 ? 0.5 + 0.5 * (t / 0.35) : Math.max(0.05, 1 - (t - 0.35) / 0.8));
      const p = pts[k];
      const corners = [
        [p.x - S.x * w * 0.5, p.y - S.y * w * 0.5, p.z - S.z * w * 0.5],
        [p.x + Nn.x * th, p.y + Nn.y * th, p.z + Nn.z * th],
        [p.x + S.x * w * 0.5, p.y + S.y * w * 0.5, p.z + S.z * w * 0.5],
        [p.x - Nn.x * th, p.y - Nn.y * th, p.z - Nn.z * th],
      ];
      cTmp.copy(cA).lerp(cB, Math.pow(t, 0.8));
      for (let c = 0; c < 4; c++) {
        bPos.push(corners[c][0], corners[c][1], corners[c][2]);
        // mặt dưới tối hơn một chút cho có khối
        const shade = c === 3 ? 0.9 : c === 1 ? 1.04 : 1;
        bCol.push(cTmp.r * shade, cTmp.g * shade, cTmp.b * shade);
      }
    }
    for (let k = 0; k < N; k++) {
      for (let c = 0; c < 4; c++) {
        const a0 = base + k * 4 + c;
        const a1 = base + k * 4 + ((c + 1) % 4);
        const b0 = base + (k + 1) * 4 + c;
        const b1 = base + (k + 1) * 4 + ((c + 1) % 4);
        bIdx.push(a0, b0, a1, a1, b0, b1);
      }
    }
  };

  const goldenAng = 2.399963;
  // lớp ngoài: dài, xòe rộng, đầu nhọn lệch nhau
  for (let k = 0; k < 16; k++) {
    addLock({
      phi: k * goldenAng + rnd() * 0.4,
      length: 0.6 + rnd() * 0.2,
      splay: 0.15 + rnd() * 0.07,
      width: 0.075 + rnd() * 0.03,
      thick: 0.012,
      droop: 0.02 + rnd() * 0.05,
      root: '#D9964C',
      tip: rnd() > 0.5 ? '#FFD680' : '#F8C060',
      twist: (rnd() - 0.5) * 0.35,
    });
  }
  // lớp giữa
  for (let k = 0; k < 13; k++) {
    addLock({
      phi: k * goldenAng + 1.1 + rnd() * 0.4,
      length: 0.5 + rnd() * 0.16,
      splay: 0.08 + rnd() * 0.06,
      width: 0.07 + rnd() * 0.025,
      thick: 0.012,
      droop: 0.01 + rnd() * 0.03,
      root: '#CE8944',
      tip: rnd() > 0.5 ? '#F6BA5E' : '#EFA856',
      twist: (rnd() - 0.5) * 0.25,
    });
  }
  // lớp trong (lấp đầy giữa, màu đậm hơn như phần khuất bóng)
  for (let k = 0; k < 9; k++) {
    addLock({
      phi: k * goldenAng + 2.2 + rnd() * 0.5,
      length: 0.36 + rnd() * 0.16,
      splay: 0.025 + rnd() * 0.035,
      width: 0.06 + rnd() * 0.02,
      thick: 0.012,
      droop: 0,
      root: '#BE7C3C',
      tip: '#E9A257',
      twist: (rnd() - 0.5) * 0.2,
    });
  }
  // túm lông nhỏ chĩa ngược về phía cán, ngay trên chỗ buộc (như ảnh mẫu)
  for (let k = 0; k < 8; k++) {
    addLock({
      phi: k * goldenAng + rnd() * 0.5,
      length: -(0.07 + rnd() * 0.05),
      splay: 0.035 + rnd() * 0.02,
      width: 0.03,
      thick: 0.008,
      droop: 0,
      root: '#D9964C',
      tip: '#FFD680',
      twist: 0,
    });
  }

  const plumeGeo = trackGeo(new THREE.BufferGeometry());
  plumeGeo.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
  plumeGeo.setAttribute('color', new THREE.Float32BufferAttribute(bCol, 3));
  plumeGeo.setIndex(bIdx);
  plumeGeo.computeVertexNormals();
  const strawMat = trackMat(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.82,
      metalness: 0,
      side: THREE.DoubleSide,
    }),
  );
  broomTailGroup.add(new THREE.Mesh(plumeGeo, strawMat));

  // lõi lông đậm màu bên trong để không bị thấy xuyên qua giữa chùm
  const coreGeo = trackGeo(new THREE.ConeGeometry(0.075, 0.42, 18, 1, true));
  coreGeo.rotateX(Math.PI / 2);
  coreGeo.translate(0, 0, -0.21);
  const coreMat = trackMat(
    new THREE.MeshStandardMaterial({color: '#C98B47', roughness: 0.9, side: THREE.DoubleSide}),
  );
  broomTailGroup.add(new THREE.Mesh(coreGeo, coreMat));

  // dây buộc: nhiều vòng dây nâu quấn quanh cổ chùm lông + 1 đoạn dây đỏ, đuôi dây thả lủng lẳng
  const cordMat = trackMat(makeStandard('#7A4326', 0.7, 0.02));
  const bindMat = trackMat(makeStandard('#C8323A', 0.5, 0.04));
  for (let k = 0; k < 6; k++) {
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.043 + k * 0.0012, 0.0085, 8, 26)),
      k === 3 ? bindMat : cordMat,
    );
    ring.position.z = 0.012 - k * 0.0125;
    ring.rotation.x = (k % 2 === 0 ? 0.08 : -0.08);
    broomTailGroup.add(ring);
  }
  const dangle = new THREE.Mesh(
    trackGeo(
      createTaperedTubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -0.043, -0.03),
          new THREE.Vector3(0.012, -0.075, -0.03),
          new THREE.Vector3(0.004, -0.11, -0.036),
        ]),
        10,
        6,
        0.006,
        0.003,
      ),
    ),
    cordMat,
  );
  broomTailGroup.add(dangle);

  // ───────── Mèo đen nhỏ ngồi sau lưng nhân vật ─────────
  const broomCatGroup = new THREE.Group();
  broomCatGroup.position.set(0, R * 0.9, -0.5);
  broomCatGroup.rotation.y = 0.12;
  broomCatGroup.scale.setScalar(0.92);
  broomPivot.add(broomCatGroup);

  const furMat = trackMat(makeStandard('#25202E', 0.74, 0.0));
  const furSoftMat = trackMat(makeStandard('#322B3D', 0.78, 0.0));
  const pinkMat = trackMat(makeStandard('#F0929F', 0.6, 0.0));
  const eyeMat = trackMat(makeStandard('#FFC53D', 0.16, 0.0));
  const pupilMat = trackMat(new THREE.MeshBasicMaterial({color: '#0B0810'}));
  const glintMat = trackMat(new THREE.MeshBasicMaterial({color: '#FFFFFF'}));
  const whiskerMat = trackMat(new THREE.MeshBasicMaterial({color: '#D9D6E2'}));
  const collarMat = trackMat(makeStandard('#D9363E', 0.5, 0.05));

  const sph = (r: number, mat: THREE.Material, w = 22, h = 18) =>
    new THREE.Mesh(trackGeo(new THREE.SphereGeometry(r, w, h)), mat);

  // thân ngồi (hình giọt nước) + hai đùi sau tròn
  const catBody = sph(0.086, furMat, 26, 20);
  catBody.scale.set(0.95, 1.12, 0.98);
  catBody.position.set(0, 0.092, 0);
  const catChest = sph(0.06, furSoftMat);
  catChest.scale.set(0.95, 1.0, 0.8);
  catChest.position.set(0, 0.11, 0.05);
  broomCatGroup.add(catBody, catChest);
  [-1, 1].forEach((s) => {
    const haunch = sph(0.058, furMat);
    haunch.scale.set(0.82, 0.88, 1.15);
    haunch.position.set(s * 0.062, 0.05, -0.02);
    // chân trước thẳng, bàn chân đặt lên cán chổi
    const foreLeg = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.019, 0.07, 6, 12)),
      furMat,
    );
    foreLeg.position.set(s * 0.036, 0.056, 0.062);
    foreLeg.rotation.x = -0.12;
    const paw = sph(0.024, furMat, 14, 12);
    paw.scale.set(0.95, 0.62, 1.35);
    paw.position.set(s * 0.036, 0.008, 0.082);
    broomCatGroup.add(haunch, foreLeg, paw);
  });

  // đầu (có thể xoay) — má phính, tai nhọn viền hồng, mắt hổ phách to, mũi hồng, râu
  const broomCatHead = new THREE.Group();
  broomCatHead.position.set(0, 0.215, 0.03);
  broomCatGroup.add(broomCatHead);
  const head = sph(0.084, furMat, 28, 22);
  head.scale.set(1.18, 0.98, 1.0);
  broomCatHead.add(head);
  [-1, 1].forEach((s) => {
    const cheek = sph(0.042, furMat, 16, 14);
    cheek.scale.set(1, 0.85, 0.9);
    cheek.position.set(s * 0.062, -0.026, 0.026);

    const ear = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.038, 0.082, 16)), furMat);
    ear.scale.set(1, 1, 0.55);
    ear.position.set(s * 0.058, 0.082, -0.004);
    ear.rotation.z = -s * 0.3;
    const earIn = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.022, 0.055, 12)), pinkMat);
    earIn.scale.set(1, 1, 0.4);
    earIn.position.set(s * 0.056, 0.076, 0.01);
    earIn.rotation.z = -s * 0.3;

    const iris = sph(0.024, eyeMat, 18, 16);
    iris.scale.set(0.92, 1.22, 0.5);
    iris.position.set(s * 0.04, 0.012, 0.081);
    const pupil = sph(0.0175, pupilMat, 12, 12);
    pupil.scale.set(0.34, 1.16, 0.5);
    pupil.position.set(s * 0.04, 0.012, 0.0895);
    const glint = sph(0.0068, glintMat, 8, 8);
    glint.position.set(s * 0.034, 0.024, 0.0975);

    // râu (3 sợi mỗi bên)
    for (let k = 0; k < 3; k++) {
      const wh = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.0013, 0.0007, 0.075, 5)),
        whiskerMat,
      );
      wh.rotation.z = Math.PI / 2 + s * (k - 1) * 0.16;
      wh.rotation.y = -s * 0.28;
      wh.position.set(s * 0.082, -0.022 + (k - 1) * -0.008, 0.07);
      broomCatHead.add(wh);
    }
    broomCatHead.add(cheek, ear, earIn, iris, pupil, glint);
  });
  const nose = sph(0.009, pinkMat, 10, 8);
  nose.scale.set(1.25, 0.8, 0.8);
  nose.position.set(0, -0.012, 0.0905);
  broomCatHead.add(nose);
  [-1, 1].forEach((s) => {
    const mouth = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.0095, 0.0017, 6, 14, Math.PI)),
      pupilMat,
    );
    mouth.rotation.z = Math.PI;
    mouth.position.set(s * 0.0095, -0.024, 0.0895);
    broomCatHead.add(mouth);
  });
  // vòng cổ đỏ + chuông vàng
  const collar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.06, 0.0085, 10, 26)), collarMat);
  collar.rotation.x = Math.PI / 2 - 0.2;
  collar.position.set(0, 0.162, 0.026);
  const bell = sph(0.0145, goldMat, 12, 10);
  bell.position.set(0, 0.148, 0.084);
  broomCatGroup.add(collar, bell);

  // đuôi mèo thon dần, cong vút lên (1 mặt liền, mượt)
  const broomCatTail = new THREE.Group();
  broomCatTail.position.set(0, 0.04, -0.07);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.015, -0.07),
    new THREE.Vector3(0, 0.07, -0.125),
    new THREE.Vector3(0, 0.15, -0.135),
    new THREE.Vector3(0, 0.225, -0.105),
    new THREE.Vector3(0, 0.27, -0.055),
  ]);
  broomCatTail.add(
    new THREE.Mesh(trackGeo(createTaperedTubeGeometry(tailCurve, 28, 14, 0.027, 0.012)), furMat),
  );
  broomCatGroup.add(broomCatTail);

  // ───────── Bụi phép lấp lánh quanh đuôi chổi ─────────
  const sparkleMat = trackMat(
    new THREE.MeshBasicMaterial({color: '#FFE9A6', transparent: true, opacity: 0.9, depthWrite: false}),
  );
  const sparkleGeo = trackGeo(new THREE.OctahedronGeometry(0.02, 0));
  const broomSparkles: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(sparkleGeo, sparkleMat);
    m.userData = {phase: i / 7, ang: i * 2.4, rad: 0.08 + (i % 3) * 0.05};
    m.visible = false;
    broomPivot.add(m);
    broomSparkles.push(m);
  }

  return {
    mountId: def.id,
    kind: def.kind,
    root,
    boardCenterPivot: null,
    rearPivot: null,
    crankGroup: null,
    leftPedalPivot: null,
    rightPedalPivot: null,
    steerGroup: null,
    kickstandPivot: null,
    broomPivot,
    broomCatGroup,
    broomCatTail,
    broomCatHead,
    broomTailGroup,
    broomSparkles,
    broomPouchGroup: null,
    wheels: [],
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function buildMountRig(mountId: MountId): MountRig {
  const def = MOUNT_CATALOG[mountId] ?? MOUNT_CATALOG.skateboard_classic;
  if (def.kind === 'bicycle') {
    return buildBicycleRig(def);
  }
  if (def.kind === 'tricycle') {
    return buildTricycleRig(def);
  }
  if (def.kind === 'lotus_umbrella') {
    return buildLotusUmbrellaRig(def);
  }
  if (def.kind === 'dong_thap_lotus') {
    return buildDongThapLotusRig(def);
  }
  if (def.kind === 'witch_broom') {
    return buildWitchBroomRig(def);
  }
  return buildSkateboardRig(def);
}

export function updateMountAnimation(rig: MountRig, state: MountAnimationState): void {
  for (let i = 0; i < rig.wheels.length; i++) {
    rig.wheels[i].rotation.x = state.wheelAngle;
  }

  if (rig.kind === 'witch_broom') {
    rig.root.rotation.z = 0;
    const isMoving = state.pose === 'broom_ride';
    // Cùng công thức với tư thế ngồi của nhân vật => tay & hông luôn bám đúng cán chổi
    const st = getBroomRideState(state.elapsed, isMoving);
    if (rig.broomPivot) {
      rig.broomPivot.position.y = BROOM_STICK_Y + st.bob;
      rig.broomPivot.rotation.set(st.tilt, 0, st.roll);
    }
    if (rig.broomTailGroup) {
      // chùm lông bay lả lướt theo gió: lắc nhẹ + hơi cong về phía sau khi đang bay
      rig.broomTailGroup.rotation.y = Math.sin(state.elapsed * 3.1) * (isMoving ? 0.1 : 0.05);
      rig.broomTailGroup.rotation.x =
        (isMoving ? 0.1 : 0.03) + Math.sin(state.elapsed * 2.3 + 0.8) * 0.035;
    }
    if (rig.broomCatGroup) {
      rig.broomCatGroup.rotation.z = Math.sin(state.elapsed * 2.2) * 0.03;
      rig.broomCatGroup.position.y = BROOM_STICK_R * 0.9 + Math.sin(state.elapsed * 2.6) * 0.004;
    }
    if (rig.broomCatHead) {
      // mèo thỉnh thoảng ngoái đầu nhìn quanh
      rig.broomCatHead.rotation.y = Math.sin(state.elapsed * 0.8) * 0.35;
      rig.broomCatHead.rotation.z = Math.sin(state.elapsed * 1.3) * 0.06;
      rig.broomCatHead.rotation.x = -0.05 + Math.sin(state.elapsed * 1.7) * 0.03;
    }
    if (rig.broomCatTail) {
      rig.broomCatTail.rotation.y = Math.sin(state.elapsed * 3.4) * 0.3;
      rig.broomCatTail.rotation.z = Math.cos(state.elapsed * 2.6) * 0.12;
    }
    if (rig.broomSparkles) {
      for (let i = 0; i < rig.broomSparkles.length; i++) {
        const m = rig.broomSparkles[i];
        const ph = (((m.userData.phase as number) + state.elapsed * (isMoving ? 0.55 : 0.25)) % 1 + 1) % 1;
        const ang = (m.userData.ang as number) + state.elapsed * 1.4;
        const rad = (m.userData.rad as number) * (0.6 + ph);
        m.visible = true;
        m.position.set(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.8, -0.9 - ph * 0.7);
        const sc = Math.sin(ph * Math.PI) * 1.1;
        m.scale.setScalar(Math.max(0.001, sc));
        m.rotation.set(state.elapsed * 2 + i, state.elapsed * 1.6, 0);
      }
    }
    return;
  }

  if (rig.kind === 'dong_thap_lotus') {
    rig.root.rotation.z = 0;
    const isMoving = state.pose === 'lotus_ride';
    if (rig.lotusPivot) {
      rig.lotusPivot.rotation.x = isMoving ? 0.14 : 0.02 + Math.sin(state.elapsed * 2.1) * 0.025;
      rig.lotusPivot.rotation.z = Math.sin(state.elapsed * 1.8) * 0.038;
    }
    if (rig.dongThapBlossomGroup) {
      rig.dongThapBlossomGroup.rotation.y = Math.sin(state.elapsed * 0.65) * 0.16;
    }
    if (rig.dongThapGlowLight) {
      rig.dongThapGlowLight.intensity = 1.55 + Math.sin(state.elapsed * 2.8) * 0.3;
    }
    if (rig.dongThapGlowAura) {
      const auraPulse = 1 + Math.sin(state.elapsed * 2.2) * 0.08;
      rig.dongThapGlowAura.scale.set(auraPulse, auraPulse, 1);
    }
    if (rig.dongThapAuraRings) {
      const [ring1, ring2] = rig.dongThapAuraRings;
      if (ring1) {
        ring1.rotation.z = state.elapsed * 0.65;
        const s1 = 1 + Math.sin(state.elapsed * 2.4) * 0.045;
        ring1.scale.set(s1, s1, 1);
      }
      if (ring2) {
        ring2.rotation.z = -state.elapsed * 0.9;
        const s2 = 1 + Math.cos(state.elapsed * 2.8) * 0.05;
        ring2.scale.set(s2, s2, 1);
      }
    }
    if (rig.dongThapFallingPetals) {
      for (const petal of rig.dongThapFallingPetals) {
        const u = (state.elapsed * petal.speed + petal.phase) % 1;
        const ang = petal.angle + state.elapsed * 0.72 + Math.sin(u * Math.PI * 2) * 0.28;
        const rad = petal.radius + Math.sin(u * Math.PI * 2 + petal.spinOffset) * 0.18;
        petal.mesh.position.set(
          Math.sin(ang) * rad,
          0.34 - u * 1.52,
          Math.cos(ang) * rad,
        );
        petal.mesh.rotation.set(
          Math.sin(state.elapsed * 2.1 + petal.spinOffset) * 0.85,
          ang + state.elapsed * 1.4,
          Math.cos(state.elapsed * 2.5 + petal.spinOffset) * 0.7,
        );
        const fadeScale = Math.sin(u * Math.PI);
        petal.mesh.scale.setScalar(0.18 + fadeScale * 0.96);
      }
    }
    if (rig.dongThapSparkles) {
      for (const sp of rig.dongThapSparkles) {
        const u = (state.elapsed * sp.speed + sp.phase) % 1;
        const ang = sp.angle - state.elapsed * 0.55;
        const rad = sp.radius + Math.cos(u * Math.PI * 2) * 0.1;
        sp.mesh.position.set(
          Math.sin(ang) * rad,
          -0.38 + u * 1.15,
          Math.cos(ang) * rad,
        );
        const pulse =
          Math.sin(u * Math.PI) * (0.68 + 0.42 * Math.sin(state.elapsed * 6.2 + sp.spinOffset));
        sp.mesh.scale.setScalar(Math.max(0.06, pulse));
        sp.mesh.rotation.y = state.elapsed * 2.6 + sp.spinOffset;
      }
    }
    return;
  }

  if (rig.kind === 'lotus_umbrella') {
    rig.root.rotation.z = 0;
    const isMoving = state.pose === 'lotus_ride';
    if (rig.lotusPivot) {
      rig.lotusPivot.rotation.x = isMoving ? 0.12 : 0.02 + Math.sin(state.elapsed * 2.1) * 0.025;
      rig.lotusPivot.rotation.z = Math.sin(state.elapsed * 1.8) * 0.035;
    }
    if (rig.lotusFrogGroup) {
      const fHop = Math.abs(Math.sin(state.elapsed * 2.6));
      rig.lotusFrogGroup.position.y = 0.1 + (fHop > 0.85 ? (fHop - 0.85) * 0.18 : 0);
      rig.lotusFrogGroup.rotation.y = -0.35 + Math.sin(state.elapsed * 1.3) * 0.14;
    }
    if (rig.lotusCloudGroup) {
      rig.lotusCloudGroup.position.y = 0.68 + Math.sin(state.elapsed * 2.3) * 0.032;
      rig.lotusCloudGroup.rotation.y = Math.sin(state.elapsed * 0.9) * 0.12;
    }
    if (rig.lotusRainDrops) {
      const windTiltZ = isMoving ? 0.12 : 0.15;
      const windTiltX = isMoving ? -0.22 : -0.04;
      for (const drop of rig.lotusRainDrops) {
        const u = (state.elapsed * drop.speed + drop.phase) % 1;
        // Fade streaks smoothly in below cloud and vanish smoothly near ground
        const fade = Math.pow(Math.sin(u * Math.PI), 0.55);
        drop.mesh.position.set(
          drop.baseX - u * drop.driftX,
          0.56 - u * 1.72,
          drop.baseZ + (isMoving ? u * 0.28 : 0),
        );
        drop.mesh.rotation.set(windTiltX, 0, windTiltZ);
        drop.mesh.scale.set(
          drop.widthScale * (0.4 + fade * 0.65),
          drop.lenScale * (0.35 + fade * 0.85),
          drop.widthScale * (0.4 + fade * 0.65),
        );
      }
    }
    if (rig.lotusRainSplashes) {
      for (const sp of rig.lotusRainSplashes) {
        const u = (state.elapsed * sp.speed + sp.phase) % 1;
        const sc = 0.35 + u * sp.maxScale;
        sp.mesh.position.set(sp.baseX, sp.baseY, sp.baseZ);
        sp.mesh.scale.set(sc, sc, 1);
        sp.mat.opacity = (1 - u) * 0.55;
      }
    }
    return;
  }

  if (rig.kind === 'skateboard') {
    const idleB = THREE.MathUtils.clamp(
      state.idleBlend ?? (state.pose === 'skate_idle' ? 1 : 0),
      0,
      1,
    );

    if (rig.boardCenterPivot) {
      // Position board cleanly IN FRONT (+Z) of palm & cuff so neither hand nor cuff pokes out front!
      const idleTiltX = -Math.PI / 2 + 0.14;
      const idleYawY = 0.16;
      const idleRollZ = -0.06;
      rig.boardCenterPivot.position.set(
        -0.265 * idleB,
        0.41 * idleB,
        0.335 * idleB,
      );
      rig.boardCenterPivot.rotation.set(
        idleTiltX * idleB,
        idleYawY * idleB,
        idleRollZ * idleB,
      );
    }

    if (rig.rearPivot) {
      if (state.pose === 'skate_idle') {
        rig.rearPivot.rotation.x = Math.sin(state.elapsed * 2.1) * 0.008;
      } else if (state.pose === 'skate_push') {
        rig.rearPivot.rotation.x = Math.sin(state.elapsed * 4.5) * 0.015;
      } else {
        rig.rearPivot.rotation.x = Math.sin(state.elapsed * 6.0) * 0.014;
      }
    }
    rig.root.rotation.z = 0;
  }

  if (rig.kind === 'bicycle' || rig.kind === 'tricycle') {
    // Keep bicycle/tricycle upright & grounded evenly when stopped; bicycle deploys kickstand
    rig.root.rotation.z = 0;
    if (rig.kickstandPivot) {
      const idleB = THREE.MathUtils.clamp(
        state.idleBlend ?? (state.pose === 'bike_idle' ? 1 : 0),
        0,
        1,
      );
      rig.kickstandPivot.rotation.x = THREE.MathUtils.lerp(-1.42, 0.08, idleB);
    }
    if (rig.crankGroup) {
      rig.crankGroup.rotation.x = state.crankAngle;
    }
    if (rig.leftPedalPivot) {
      rig.leftPedalPivot.rotation.x = -state.crankAngle;
    }
    if (rig.rightPedalPivot) {
      rig.rightPedalPivot.rotation.x = -state.crankAngle;
    }
    if (rig.steerGroup) {
      rig.steerGroup.rotation.y = state.steerAngle;
    }
  }
}
