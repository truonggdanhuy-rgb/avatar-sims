import * as THREE from 'three';
import {ROD_BOBBER_SPECS} from '../data/fishingCatalog';
import {RodSkinId, ToolId} from '../types/game';
import {buildPhoenixBobber, buildSquirrelBobber} from './rodSkins3d';
import {glossyClayMat} from './materials';

export interface FishingVisualFrame {
  active: boolean;
  bobberVisible: boolean;
  bobberX: number;
  bobberY: number;
  bobberZ: number;
  bobberTiltX: number;
  bobberTiltZ: number;
  rippleVisible: boolean;
  rippleX: number;
  rippleZ: number;
  rippleScale: number;
  rippleOpacity: number;
  burstVisible: boolean;
  burstX: number;
  burstZ: number;
  burstScale: number;
  burstOpacity: number;
  shadowVisible: boolean;
  shadowX: number;
  shadowZ: number;
  shadowRotY: number;
  shadowScale: number;
  shadowOpacity: number;
  shadowTailSpeed: number;
  thrashIntensity?: number;
}

export interface FishingSpotVisuals {
  group: THREE.Group;
  applyFrame: (frame: FishingVisualFrame, elapsed: number) => void;
  setLegacyState: (state: 'idle' | 'waiting' | 'bite') => void;
  updateLegacy: (elapsed: number) => void;
  dispose: () => void;
}

/** Cần câu đang dùng: đổi cần thì mọi phao đang có trong thế giới đổi theo ngay. */
const rodSkinListeners = new Set<(skin: RodSkinId) => void>();
let activeRodSkin: RodSkinId = 'wooden';
export function setActiveRodSkin(skin: RodSkinId): void {
  activeRodSkin = skin;
  rodSkinListeners.forEach((fn) => fn(skin));
}

export function createFishingSpotVisuals(options: {
  waterY: number;
  defaultPos: [number, number, number];
  toolId?: ToolId;
}): FishingSpotVisuals {
  const {waterY, defaultPos, toolId = 'wooden_rod'} = options;
  const spec =
    toolId === 'phoenix_rod'
      ? ROD_BOBBER_SPECS.phoenix_rod
      : toolId === 'squirrel_rod'
        ? ROD_BOBBER_SPECS.squirrel_rod
        : ROD_BOBBER_SPECS.wooden_rod;

  const group = new THREE.Group();

  // 1. Round Brown Bobber for Wooden Rod (phao câu nâu tròn)
  const bobberGroup = new THREE.Group();
  bobberGroup.position.set(defaultPos[0], waterY, defaultPos[2]);
  bobberGroup.visible = false;

  const bobberBodyMat = glossyClayMat(spec.primaryColor, 0.24);
  const bobberBandMat = glossyClayMat(spec.bandColor, 0.34);
  const bobberPinMat = glossyClayMat(spec.metalColor, 0.2);

  const bobberSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 14, 12),
    bobberBodyMat,
  );
  const bobberBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.156, 0.022, 8, 18),
    bobberBandMat,
  );
  bobberBand.rotation.x = Math.PI / 2;
  bobberBand.position.y = -0.02;

  const bobberPin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.022, 0.09, 8),
    bobberPinMat,
  );
  bobberPin.position.y = 0.16;

  bobberSphere.renderOrder = 7;
  bobberBand.renderOrder = 7;
  bobberPin.renderOrder = 7;
  bobberGroup.add(bobberSphere, bobberBand, bobberPin);

  // Phao chú sóc (Cần Sóc Nhí - Bậc A)
  const squirrelBobber = buildSquirrelBobber();
  squirrelBobber.traverse((o) => {
    o.renderOrder = 7;
  });
  squirrelBobber.visible = false;
  bobberGroup.add(squirrelBobber);

  // Phao chim Phượng Hoàng (Cần Phượng Hoàng - Bậc S)
  const phoenixBobberRig = buildPhoenixBobber();
  phoenixBobberRig.group.traverse((o) => {
    o.renderOrder = 7;
  });
  phoenixBobberRig.group.visible = false;
  bobberGroup.add(phoenixBobberRig.group);

  // Vầng sáng lửa vàng nhẹ dưới mặt nước khi dùng phao Phượng Hoàng
  const phoenixAuraGeo = new THREE.RingGeometry(0.18, 0.56, 28);
  phoenixAuraGeo.rotateX(-Math.PI / 2);
  const phoenixAuraMat = new THREE.MeshBasicMaterial({
    color: '#FF9A2E',
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const phoenixAuraMesh = new THREE.Mesh(phoenixAuraGeo, phoenixAuraMat);
  phoenixAuraMesh.position.set(defaultPos[0], waterY + 0.02, defaultPos[2]);
  phoenixAuraMesh.renderOrder = 5;
  phoenixAuraMesh.visible = false;
  group.add(phoenixAuraMesh);

  // Hạt lửa nhẹ lơ lửng quanh phao Phượng Hoàng
  const phoenixEmbers: {mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; angle: number; speed: number; phase: number; radius: number}[] = [];
  const emberGeo = new THREE.SphereGeometry(0.032, 7, 7);
  const emberColors = ['#FFE066', '#FF9A2E', '#FF5526'];
  for (let i = 0; i < 12; i++) {
    const eMat = new THREE.MeshBasicMaterial({
      color: emberColors[i % emberColors.length],
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const ember = new THREE.Mesh(emberGeo, eMat);
    ember.visible = false;
    ember.renderOrder = 8;
    group.add(ember);
    phoenixEmbers.push({
      mesh: ember,
      mat: eMat,
      angle: (i / 12) * Math.PI * 2,
      speed: 0.72 + (i % 3) * 0.22,
      phase: i * 0.31,
      radius: 0.22 + (i % 4) * 0.11,
    });
  }

  const applyRodSkin = (skin: RodSkinId) => {
    const sq = skin === 'squirrel';
    const ph = skin === 'phoenix';
    squirrelBobber.visible = sq;
    phoenixBobberRig.group.visible = ph;
    bobberSphere.visible = !sq && !ph;
    bobberBand.visible = !sq && !ph;
    bobberPin.visible = !sq && !ph;
    if (!ph) {
      phoenixAuraMesh.visible = false;
      phoenixEmbers.forEach((e) => {
        e.mesh.visible = false;
      });
    }
  };
  rodSkinListeners.add(applyRodSkin);
  applyRodSkin(activeRodSkin);
  group.add(bobberGroup);

  // 2. Primary Expanding Water Ripple Ring
  const rippleGeo = new THREE.RingGeometry(0.22, 0.36, 26);
  rippleGeo.rotateX(-Math.PI / 2);
  const rippleMat = new THREE.MeshBasicMaterial({
    color: '#ECF9FF',
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const rippleMesh = new THREE.Mesh(rippleGeo, rippleMat);
  rippleMesh.position.set(defaultPos[0], waterY + 0.018, defaultPos[2]);
  rippleMesh.renderOrder = 5;
  rippleMesh.visible = false;
  group.add(rippleMesh);

  // 3. Secondary Energetic Splash Ring (on landing, nibbles & fierce bite!)
  const burstGeo = new THREE.RingGeometry(0.18, 0.31, 24);
  burstGeo.rotateX(-Math.PI / 2);
  const burstMat = new THREE.MeshBasicMaterial({
    color: '#FFFFFF',
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const burstMesh = new THREE.Mesh(burstGeo, burstMat);
  burstMesh.position.set(defaultPos[0], waterY + 0.024, defaultPos[2]);
  burstMesh.renderOrder = 6;
  burstMesh.visible = false;
  group.add(burstMesh);

  // 3B. Arcing 3D Water Spray Droplets (văng bọt nước tung tóe khi cá vùng vẫy)
  const sprayDrops: {mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; angle: number; speed: number; phase: number; radiusScale: number}[] = [];
  const sprayGeo = new THREE.SphereGeometry(0.068, 8, 8);
  for (let i = 0; i < 10; i++) {
    const sMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? '#FFFFFF' : '#D9F6FF',
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const drop = new THREE.Mesh(sprayGeo, sMat);
    drop.visible = false;
    drop.renderOrder = 7;
    group.add(drop);
    sprayDrops.push({
      mesh: drop,
      mat: sMat,
      angle: (i / 10) * Math.PI * 2 + (i % 3) * 0.25,
      speed: 2.3 + (i % 4) * 0.48,
      phase: i * 0.37,
      radiusScale: 0.34 + (i % 3) * 0.14,
    });
  }

  // 4. Flat Underwater Fish Shadow Silhouette (Vệt bóng hình cá dẹt dưới mặt nước)
  const shadowGroup = new THREE.Group();
  shadowGroup.position.set(defaultPos[0], waterY + 0.008, defaultPos[2] - 1.4);
  shadowGroup.visible = false;

  const shadowMat = new THREE.MeshBasicMaterial({
    color: '#041822',
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  // Streamlined top-down fish silhouette oriented along +Y in 2D -> rotateX(+PI/2) maps +Y to +Z forward!
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(0, 0.42);
  bodyShape.bezierCurveTo(0.11, 0.4, 0.16, 0.25, 0.145, 0.1);
  // Right pectoral fin silhouette
  bodyShape.quadraticCurveTo(0.24, 0.05, 0.22, -0.02);
  bodyShape.quadraticCurveTo(0.16, -0.01, 0.115, -0.05);
  // Tapering body to tail peduncle
  bodyShape.quadraticCurveTo(0.085, -0.16, 0.046, -0.26);
  bodyShape.lineTo(-0.046, -0.26);
  // Left taper & pectoral fin silhouette
  bodyShape.quadraticCurveTo(-0.085, -0.16, -0.115, -0.05);
  bodyShape.quadraticCurveTo(-0.16, -0.01, -0.22, -0.02);
  bodyShape.quadraticCurveTo(-0.24, 0.05, -0.145, 0.1);
  bodyShape.bezierCurveTo(-0.16, 0.25, -0.11, 0.4, 0, 0.42);

  const shadowBodyGeo = new THREE.ShapeGeometry(bodyShape, 12);
  shadowBodyGeo.rotateX(Math.PI / 2);
  const shadowBody = new THREE.Mesh(shadowBodyGeo, shadowMat);
  shadowBody.renderOrder = 4;

  // Flat forked caudal tail fin on pivot behind body (-Z)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -0.25);
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0.042, 0.01);
  tailShape.quadraticCurveTo(0.13, -0.11, 0.175, -0.27);
  tailShape.quadraticCurveTo(0.08, -0.21, 0, -0.16);
  tailShape.quadraticCurveTo(-0.08, -0.21, -0.175, -0.27);
  tailShape.quadraticCurveTo(-0.13, -0.11, -0.042, 0.01);
  tailShape.closePath();

  const tailGeo = new THREE.ShapeGeometry(tailShape, 8);
  tailGeo.rotateX(Math.PI / 2);
  const tailMesh = new THREE.Mesh(tailGeo, shadowMat);
  tailMesh.renderOrder = 4;
  tailPivot.add(tailMesh);

  shadowGroup.add(shadowBody, tailPivot);
  group.add(shadowGroup);
  group.traverse((o) => {
    o.userData = {...o.userData, isFishingVisual: true};
  });

  let legacyState: 'idle' | 'waiting' | 'bite' = 'idle';

  const applyFrame = (frame: FishingVisualFrame, elapsed: number) => {
    bobberGroup.visible = frame.bobberVisible;
    if (frame.bobberVisible) {
      bobberGroup.position.set(frame.bobberX, frame.bobberY, frame.bobberZ);
      bobberGroup.rotation.set(frame.bobberTiltX, 0, frame.bobberTiltZ);
      if (activeRodSkin === 'phoenix') {
        const flap = Math.sin(elapsed * 3.1) * 0.085;
        phoenixBobberRig.leftWing.rotation.z = flap;
        phoenixBobberRig.rightWing.rotation.z = -flap;
        phoenixBobberRig.tailGroup.rotation.x = Math.sin(elapsed * 2.4) * 0.07;
        phoenixBobberRig.tailGroup.rotation.y = Math.cos(elapsed * 1.9) * 0.09;
      }
    }

    const showPhoenixFx = activeRodSkin === 'phoenix' && frame.bobberVisible;
    phoenixAuraMesh.visible = showPhoenixFx;
    if (showPhoenixFx) {
      const pulse = 0.94 + Math.sin(elapsed * 3.2) * 0.08;
      phoenixAuraMesh.position.set(frame.bobberX, waterY + 0.02, frame.bobberZ);
      phoenixAuraMesh.scale.set(pulse, pulse, 1);
      phoenixAuraMat.opacity = 0.28 + Math.sin(elapsed * 4.0) * 0.08;
    }
    phoenixEmbers.forEach((e) => {
      if (!showPhoenixFx) {
        e.mesh.visible = false;
        return;
      }
      e.mesh.visible = true;
      const cycle = ((elapsed * e.speed + e.phase) % 1 + 1) % 1;
      const ang = e.angle + elapsed * 0.95;
      const r = e.radius * (0.85 + cycle * 0.45);
      e.mesh.position.set(
        frame.bobberX + Math.cos(ang) * r,
        waterY + 0.06 + cycle * 0.42,
        frame.bobberZ + Math.sin(ang) * r,
      );
      const sc = 0.55 + Math.sin(cycle * Math.PI) * 0.65;
      e.mesh.scale.setScalar(sc);
      e.mat.opacity = Math.sin(cycle * Math.PI) * 0.78;
    });

    rippleMesh.visible = frame.rippleVisible;
    if (frame.rippleVisible) {
      rippleMesh.position.set(frame.rippleX, waterY + 0.018, frame.rippleZ);
      rippleMesh.scale.set(frame.rippleScale, frame.rippleScale, 1);
      rippleMat.opacity = frame.rippleOpacity;
    }

    burstMesh.visible = frame.burstVisible;
    if (frame.burstVisible) {
      burstMesh.position.set(frame.burstX, waterY + 0.024, frame.burstZ);
      burstMesh.scale.set(frame.burstScale, frame.burstScale, 1);
      burstMat.opacity = frame.burstOpacity;
    }

    const thrash = Math.max(0, Math.min(1, frame.thrashIntensity ?? 0));
    sprayDrops.forEach((d) => {
      if (thrash <= 0.02 || !frame.bobberVisible) {
        d.mesh.visible = false;
        return;
      }
      d.mesh.visible = true;
      const cycle = ((elapsed * d.speed + d.phase) % 1 + 1) % 1;
      const arcH = Math.sin(cycle * Math.PI) * (0.28 + thrash * 0.42);
      const radial = (0.14 + cycle * d.radiusScale * (0.65 + thrash * 0.75));
      const ang = d.angle + Math.sin(elapsed * 2.5 + d.phase) * 0.35;
      d.mesh.position.set(
        frame.bobberX + Math.cos(ang) * radial,
        waterY + 0.04 + arcH,
        frame.bobberZ + Math.sin(ang) * radial,
      );
      const sc = (0.65 + (1 - cycle) * 0.75) * (0.65 + thrash * 0.55);
      d.mesh.scale.set(sc, sc * (1.2 - cycle * 0.3), sc);
      d.mat.opacity = Math.sin(cycle * Math.PI) * (0.62 + thrash * 0.32);
    });

    shadowGroup.visible = frame.shadowVisible;
    if (frame.shadowVisible) {
      shadowGroup.position.set(frame.shadowX, waterY + 0.012, frame.shadowZ);
      shadowGroup.rotation.y = frame.shadowRotY;
      shadowGroup.scale.set(frame.shadowScale, 1, frame.shadowScale);
      shadowMat.opacity = Math.min(0.68, frame.shadowOpacity * 1.18);
      tailPivot.rotation.y = Math.sin(elapsed * frame.shadowTailSpeed) * 0.34;
    }
  };

  const setLegacyState = (state: 'idle' | 'waiting' | 'bite') => {
    legacyState = state;
    bobberGroup.visible = state !== 'idle';
    rippleMesh.visible = state !== 'idle';
    if (state === 'idle') {
      burstMesh.visible = false;
      shadowGroup.visible = false;
      phoenixAuraMesh.visible = false;
      phoenixEmbers.forEach((e) => {
        e.mesh.visible = false;
      });
    }
  };

  const updateLegacy = (elapsed: number) => {
    if (!bobberGroup.visible) return;
    bobberGroup.position.set(
      defaultPos[0],
      legacyState === 'bite'
        ? waterY - 0.1 + Math.sin(elapsed * 22) * 0.1
        : waterY + Math.sin(elapsed * 3.2) * 0.03,
      defaultPos[2],
    );
    if (activeRodSkin === 'phoenix') {
      const flap = Math.sin(elapsed * 3.1) * 0.085;
      phoenixBobberRig.leftWing.rotation.z = flap;
      phoenixBobberRig.rightWing.rotation.z = -flap;
    }
    const rt = (elapsed * (legacyState === 'bite' ? 1.9 : 0.75)) % 1;
    const sc = 0.65 + rt * 1.55;
    rippleMesh.position.set(defaultPos[0], waterY + 0.018, defaultPos[2]);
    rippleMesh.scale.set(sc, sc, 1);
    rippleMat.opacity = (1 - rt) * 0.68;
  };

  const dispose = () => {
    rodSkinListeners.delete(applyRodSkin);
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => {
            if (!mat.userData?.pooled) mat.dispose();
          });
        } else if (!m.material.userData?.pooled) {
          m.material.dispose();
        }
      }
    });
  };

  return {
    group,
    applyFrame,
    setLegacyState,
    updateLegacy,
    dispose,
  };
}
