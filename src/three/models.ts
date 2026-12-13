import * as THREE from 'three';
import { ProjectItem } from '../data/portfolioData';
import { RgbMoodPalette } from './sceneMath';
import { ProceduralTextureSet } from './textures';

export type RoomInteractableKind =
  | 'programmer'
  | 'monitors'
  | 'pc-tower'
  | 'nanoleaf'
  | 'desk-lamp'
  | 'bed'
  | 'fridge'
  | 'plant'
  | 'chair'
  | 'project';

export interface InteractiveTotemHandle {
  project: ProjectItem;
  group: THREE.Group;
  proxyMesh: THREE.Mesh;
  coreMesh: THREE.Mesh;
  capMaterial: THREE.MeshStandardMaterial;
}

export interface RoomCharacterHandles {
  rootGroup: THREE.Group;
  shadowDisc: THREE.Mesh;
  chairSwivelGroup: THREE.Group;
  hipsGroup: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  leftShoulderGroup: THREE.Group;
  leftElbowGroup: THREE.Group;
  rightShoulderGroup: THREE.Group;
  rightElbowGroup: THREE.Group;
  leftHipGroup: THREE.Group;
  leftKneeGroup: THREE.Group;
  rightHipGroup: THREE.Group;
  rightKneeGroup: THREE.Group;
  // Attached activity props
  phoneProp: THREE.Group;
  screwdriverProp: THREE.Group;
  leftDumbbellProp: THREE.Group;
  rightDumbbellProp: THREE.Group;
  drinkCanProp: THREE.Group;
  wateringCanProp: THREE.Group;
  waterDroplets: THREE.Mesh[];
  sleepZzzGroup: THREE.Group;
  sleepZzzMeshes: THREE.Group[];
}

export interface StudioSceneHandles {
  rootGroup: THREE.Group;
  wallMaterial: THREE.MeshStandardMaterial;
  primaryScreenMat: THREE.MeshStandardMaterial;
  rgbPrimaryMat: THREE.MeshStandardMaterial;
  rgbSecondaryMat: THREE.MeshStandardMaterial;
  deskLampShadeMat: THREE.MeshStandardMaterial;
  deskLampLight: THREE.PointLight;
  rgbWallLight: THREE.PointLight;
  pcGlowLight: THREE.PointLight;
  pcFanRotors: THREE.Group[];
  pcGlassSideGroup: THREE.Group;
  pcRepairSpark: THREE.Mesh;
  fridgeDoorPivot: THREE.Group;
  workoutMatGroup: THREE.Group;
  deskCupMesh: THREE.Mesh;
  deskCanMesh: THREE.Mesh;
  plantGroup: THREE.Group;
  speakerCones: THREE.Mesh[];
  steamPuffs: THREE.Mesh[];
  character: RoomCharacterHandles;
  totems: InteractiveTotemHandle[];
  interactiveProxies: THREE.Mesh[];
  dispose: () => void;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function createHexagonShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function buildStudioAssemblies(
  projects: ProjectItem[],
  textures: ProceduralTextureSet,
  initialMood: RgbMoodPalette,
  isSoftwareGl: boolean
): StudioSceneHandles {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const rootGroup = new THREE.Group();
  const interactiveProxies: THREE.Mesh[] = [];
  const pcFanRotors: THREE.Group[] = [];
  const speakerCones: THREE.Mesh[] = [];
  const steamPuffs: THREE.Mesh[] = [];

  const proxyMat = track(new THREE.MeshBasicMaterial({ visible: false }));
  const registerProxy = (
    parent: THREE.Object3D,
    size: [number, number, number],
    pos: [number, number, number],
    kind: RoomInteractableKind,
    label: string,
    projectId?: string
  ): THREE.Mesh => {
    const geo = track(new THREE.BoxGeometry(size[0], size[1], size[2]));
    const proxy = new THREE.Mesh(geo, proxyMat);
    proxy.position.set(pos[0], pos[1], pos[2]);
    proxy.layers.set(1);
    proxy.userData.kind = kind;
    proxy.userData.label = label;
    if (projectId) proxy.userData.projectId = projectId;
    parent.add(proxy);
    interactiveProxies.push(proxy);
    return proxy;
  };

  // =========================================================================
  // SHARED PBR MATERIALS (deliberate roughness/metalness contrast)
  // =========================================================================
  const wallMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0x161822,
      roughness: 0.86,
      metalness: 0.06,
      bumpMap: textures.surfaceGrain,
      bumpScale: 0.008,
    })
  );

  const plinthEdgeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x111219,
      roughness: 0.65,
      metalness: 0.25,
    })
  );

  const woodFloorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.woodFloor,
      roughness: 0.62,
      metalness: 0.06,
      bumpMap: textures.surfaceGrain,
      bumpScale: 0.01,
    })
  );

  const rugMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.gamingRug,
      roughness: 0.92,
      metalness: 0.02,
    })
  );

  const deskSurfaceMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1c1d24,
      roughness: 0.54,
      metalness: 0.14,
      bumpMap: textures.surfaceGrain,
      bumpScale: 0.01,
    })
  );

  const brushedMetalMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x2a2e39,
      metalness: 0.85,
      roughness: 0.3,
      bumpMap: textures.metalBump,
      bumpScale: 0.006,
      clearcoat: 0.2,
    })
  );

  const darkTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x12141b,
      metalness: 0.55,
      roughness: 0.38,
    })
  );

  const shelfWoodMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b2d24,
      roughness: 0.68,
      metalness: 0.05,
    })
  );

  const fabricDarkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1f2332,
      roughness: 0.88,
      metalness: 0.04,
    })
  );

  const fabricBlanketMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x253554,
      roughness: 0.84,
      metalness: 0.05,
    })
  );

  const pillowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd4d8e2,
      roughness: 0.86,
      metalness: 0.02,
    })
  );

  const ceramicMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe4e4e7,
      roughness: 0.22,
      metalness: 0.05,
    })
  );

  const plantLeafMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e6b48,
      roughness: 0.58,
      metalness: 0.04,
      side: THREE.DoubleSide,
    })
  );

  const rgbPrimaryMat = track(
    new THREE.MeshStandardMaterial({
      color: initialMood.primaryHex,
      emissive: initialMood.primaryHex,
      emissiveIntensity: 1.45,
      roughness: 0.2,
      metalness: 0.2,
    })
  );

  const rgbSecondaryMat = track(
    new THREE.MeshStandardMaterial({
      color: initialMood.secondaryHex,
      emissive: initialMood.secondaryHex,
      emissiveIntensity: 1.25,
      roughness: 0.22,
      metalness: 0.2,
    })
  );

  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: initialMood.glassTintHex,
      metalness: 0.05,
      roughness: 0.1,
      transparent: true,
      opacity: isSoftwareGl ? 0.28 : 0.34,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      depthWrite: false,
    })
  );

  const primaryScreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.monitorCoding,
      emissive: 0xffffff,
      emissiveMap: textures.monitorCoding,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.05,
    })
  );

  const verticalScreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.verticalMonitor,
      emissive: 0xffffff,
      emissiveMap: textures.verticalMonitor,
      emissiveIntensity: 0.82,
      roughness: 0.18,
      metalness: 0.05,
    })
  );

  const sideScreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.sideMonitor,
      emissive: 0xffffff,
      emissiveMap: textures.sideMonitor,
      emissiveIntensity: 0.82,
      roughness: 0.18,
      metalness: 0.05,
    })
  );

  // =========================================================================
  // 1. ARCHITECTURAL CUTAWAY GAMER ROOM SHELL (FLOOR + 2 WALLS + RUG)
  // =========================================================================
  // Diorama foundation slab (top sits strictly at y = 0)
  const slabGeo = track(new THREE.BoxGeometry(6.36, 0.24, 5.04));
  const slabMesh = new THREE.Mesh(slabGeo, plinthEdgeMat);
  slabMesh.position.set(0, -0.12, -0.1);
  slabMesh.receiveShadow = true;
  rootGroup.add(slabMesh);

  // Hardwood floor surface (y = 0.002 to sit flush on slab)
  const floorGeo = track(new THREE.PlaneGeometry(6.2, 4.9));
  floorGeo.rotateX(-Math.PI / 2);
  const floorMesh = new THREE.Mesh(floorGeo, woodFloorMat);
  floorMesh.position.set(0, 0.002, -0.1);
  floorMesh.receiveShadow = true;
  rootGroup.add(floorMesh);

  // Subtle RGB accent trim along front cutaway edge of floor diorama
  const frontTrimGeo = track(new THREE.BoxGeometry(6.2, 0.025, 0.025));
  const frontTrim = new THREE.Mesh(frontTrimGeo, rgbPrimaryMat);
  frontTrim.position.set(0, -0.04, 2.42);
  rootGroup.add(frontTrim);

  // Cozy geometric gaming rug beneath desk & chair (y = 0.022 avoids Z-fighting)
  const rugGeo = track(new THREE.BoxGeometry(3.5, 0.016, 2.3));
  const rugMesh = new THREE.Mesh(rugGeo, rugMat);
  rugMesh.position.set(0.08, 0.018, -0.78);
  rugMesh.receiveShadow = true;
  rootGroup.add(rugMesh);

  // Soft radial contact shadow under diorama
  const shadowGeo = track(new THREE.PlaneGeometry(8.6, 7.2));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
  );
  const floorShadow = new THREE.Mesh(shadowGeo, shadowMat);
  floorShadow.position.set(0, -0.245, -0.1);
  rootGroup.add(floorShadow);

  // Back wall (z = -2.62, inner face at -2.53)
  const backWallGeo = track(new THREE.BoxGeometry(6.36, 3.16, 0.18));
  const backWall = new THREE.Mesh(backWallGeo, wallMaterial);
  backWall.position.set(0, 1.34, -2.62);
  backWall.receiveShadow = true;
  rootGroup.add(backWall);

  // Left wall (x = -3.17, inner face at -3.08)
  const leftWallGeo = track(new THREE.BoxGeometry(0.18, 3.16, 5.14));
  const leftWall = new THREE.Mesh(leftWallGeo, wallMaterial);
  leftWall.position.set(-3.17, 1.34, -0.14);
  leftWall.receiveShadow = true;
  rootGroup.add(leftWall);

  // Baseboards along back & left walls
  const backBaseGeo = track(new THREE.BoxGeometry(6.2, 0.12, 0.035));
  const backBase = new THREE.Mesh(backBaseGeo, darkTrimMat);
  backBase.position.set(0.02, 0.06, -2.515);
  rootGroup.add(backBase);

  const leftBaseGeo = track(new THREE.BoxGeometry(0.035, 0.12, 4.9));
  const leftBase = new THREE.Mesh(leftBaseGeo, darkTrimMat);
  leftBase.position.set(-3.065, 0.06, -0.08);
  rootGroup.add(leftBase);

  // Ceiling cove RGB LED strips along top of walls
  const backLedGeo = track(new THREE.BoxGeometry(5.9, 0.035, 0.035));
  const backLed = new THREE.Mesh(backLedGeo, rgbPrimaryMat);
  backLed.position.set(0.05, 2.82, -2.51);
  rootGroup.add(backLed);

  const leftLedGeo = track(new THREE.BoxGeometry(0.035, 0.035, 4.65));
  const leftLed = new THREE.Mesh(leftLedGeo, rgbSecondaryMat);
  leftLed.position.set(-3.06, 2.82, -0.15);
  rootGroup.add(leftLed);

  // =========================================================================
  // 2. BACK WALL DECOR: NANOLEAF HEX LIGHTS + ACOUSTIC FOAM + CYBER POSTER
  // =========================================================================
  const nanoleafGroup = new THREE.Group();
  const hexShape = createHexagonShape(0.175);
  const hexGeo = track(
    new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    })
  );
  const hexCoords: [number, number, boolean][] = [
    [-0.55, 2.25, true],
    [-0.22, 2.42, false],
    [0.11, 2.25, true],
    [0.44, 2.42, false],
    [0.77, 2.25, true],
    [0.11, 1.9, false],
    [-0.22, 2.08, true],
  ];
  hexCoords.forEach(([hx, hy, isPrimary]) => {
    const tile = new THREE.Mesh(hexGeo, isPrimary ? rgbPrimaryMat : rgbSecondaryMat);
    tile.position.set(hx, hy, -2.52);
    nanoleafGroup.add(tile);
  });
  registerProxy(
    nanoleafGroup,
    [1.75, 0.95, 0.25],
    [0.1, 2.22, -2.44],
    'nanoleaf',
    'Panel RGB Nanoleaf — Klik untuk ganti suasana lampu kamar'
  );
  rootGroup.add(nanoleafGroup);

  // Acoustic foam wall tiles (24 InstancedMesh sculpted pyramids on back-left wall)
  const foamGeo = track(new THREE.BoxGeometry(0.24, 0.24, 0.055));
  const foamMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1b1e2a,
      roughness: 0.92,
      metalness: 0.04,
    })
  );
  const foamRows = 4;
  const foamCols = 6;
  const foamCount = foamRows * foamCols;
  const foamInst = new THREE.InstancedMesh(foamGeo, foamMat, foamCount);
  const foamDummy = new THREE.Object3D();
  const foamColor = new THREE.Color();
  let fIdx = 0;
  for (let r = 0; r < foamRows; r++) {
    for (let c = 0; c < foamCols; c++) {
      foamDummy.position.set(-2.72 + c * 0.27, 1.45 + r * 0.27, -2.5);
      foamDummy.rotation.set(0, 0, ((r + c) % 2) * 0.14);
      foamDummy.scale.set(1, 1, 0.8 + ((r + c) % 2) * 0.45);
      foamDummy.updateMatrix();
      foamInst.setMatrixAt(fIdx, foamDummy.matrix);
      foamColor.setHex((r + c) % 2 === 0 ? 0x202330 : 0x151721);
      foamInst.setColorAt(fIdx, foamColor);
      fIdx++;
    }
  }
  foamInst.instanceMatrix.needsUpdate = true;
  if (foamInst.instanceColor) foamInst.instanceColor.needsUpdate = true;
  foamInst.computeBoundingSphere();
  rootGroup.add(foamInst);

  // Framed Cyber Art Poster on back-right wall
  const posterGroup = new THREE.Group();
  posterGroup.position.set(2.12, 1.88, -2.5);
  const posterFrameGeo = track(new THREE.BoxGeometry(0.92, 1.08, 0.04));
  const posterFrame = new THREE.Mesh(posterFrameGeo, darkTrimMat);
  posterGroup.add(posterFrame);
  const posterArtGeo = track(new THREE.PlaneGeometry(0.82, 0.98));
  const posterArtMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.wallPoster,
      emissive: 0xffffff,
      emissiveMap: textures.wallPoster,
      emissiveIntensity: 0.35,
      roughness: 0.4,
    })
  );
  const posterArt = new THREE.Mesh(posterArtGeo, posterArtMat);
  posterArt.position.z = 0.025;
  posterGroup.add(posterArt);
  rootGroup.add(posterGroup);

  // =========================================================================
  // 3. LEFT WALL DECOR: NIGHT CITY SKYLINE WINDOW + FLOATING SHELVES & PROPS
  // =========================================================================
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-3.06, 1.72, -1.05);
  windowGroup.rotation.y = Math.PI / 2;

  const winFrameGeo = track(new THREE.BoxGeometry(1.56, 1.32, 0.08));
  const winFrame = new THREE.Mesh(winFrameGeo, darkTrimMat);
  windowGroup.add(winFrame);

  const winPaneGeo = track(new THREE.PlaneGeometry(1.42, 1.18));
  const winPaneMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.nightWindow,
      emissive: 0xffffff,
      emissiveMap: textures.nightWindow,
      emissiveIntensity: 0.88,
      roughness: 0.14,
      metalness: 0.08,
    })
  );
  const winPane = new THREE.Mesh(winPaneGeo, winPaneMat);
  winPane.position.z = 0.045;
  windowGroup.add(winPane);

  // Window mullions + sill
  const mullionVGeo = track(new THREE.BoxGeometry(0.03, 1.22, 0.05));
  const mullionV = new THREE.Mesh(mullionVGeo, darkTrimMat);
  mullionV.position.z = 0.05;
  windowGroup.add(mullionV);

  const sillGeo = track(new THREE.BoxGeometry(1.66, 0.055, 0.16));
  const sill = new THREE.Mesh(sillGeo, shelfWoodMat);
  sill.position.set(0, -0.68, 0.06);
  windowGroup.add(sill);
  rootGroup.add(windowGroup);

  // 2 Floating Shelves on left wall above the bed (z = 0.92)
  const shelfGeo = track(new THREE.BoxGeometry(0.28, 0.045, 1.48));
  const shelfYs = [1.55, 2.08];
  shelfYs.forEach((sy) => {
    const shelf = new THREE.Mesh(shelfGeo, shelfWoodMat);
    shelf.position.set(-2.94, sy, 0.92);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    rootGroup.add(shelf);
  });

  // Colorful programming books on lower floating shelf
  const bookColors = [0x3b82f6, 0xec4899, 0x10b981, 0xf59e0b, 0x8b5cf6, 0x64748b];
  const bookGeo = track(new THREE.BoxGeometry(0.18, 0.24, 0.048));
  bookColors.forEach((hex, idx) => {
    const bMat = track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.65 }));
    const book = new THREE.Mesh(bookGeo, bMat);
    book.position.set(-2.93, 1.69, 0.38 + idx * 0.062);
    book.scale.y = 0.85 + (idx % 3) * 0.12;
    rootGroup.add(book);
  });

  // Glowing holographic collector cube on lower shelf
  const trophyCubeGeo = track(new THREE.BoxGeometry(0.14, 0.14, 0.14));
  const trophyCube = new THREE.Mesh(trophyCubeGeo, rgbSecondaryMat);
  trophyCube.position.set(-2.92, 1.66, 1.24);
  trophyCube.rotation.y = 0.45;
  rootGroup.add(trophyCube);

  // Mini potted succulent on upper shelf
  const miniPotGeo = track(new THREE.CylinderGeometry(0.065, 0.05, 0.11, 14));
  const miniPot = new THREE.Mesh(miniPotGeo, ceramicMat);
  miniPot.position.set(-2.92, 2.15, 0.56);
  rootGroup.add(miniPot);
  const succGeo = track(new THREE.DodecahedronGeometry(0.075, 0));
  const succMesh = new THREE.Mesh(succGeo, plantLeafMat);
  succMesh.position.set(-2.92, 2.24, 0.56);
  rootGroup.add(succMesh);

  // Mini retro gamepad prop on upper shelf
  const padBodyGeo = track(new THREE.BoxGeometry(0.07, 0.11, 0.24));
  const padBody = new THREE.Mesh(padBodyGeo, brushedMetalMat);
  padBody.position.set(-2.92, 2.16, 1.12);
  padBody.rotation.z = -0.25;
  rootGroup.add(padBody);
  const padAccentGeo = track(new THREE.BoxGeometry(0.075, 0.025, 0.08));
  const padAccent = new THREE.Mesh(padAccentGeo, rgbPrimaryMat);
  padAccent.position.set(-2.91, 2.18, 1.12);
  rootGroup.add(padAccent);

  // =========================================================================
  // 4. PRO PROGRAMMER & GAMING BATTLESTATION DESK + TRIPLE MONITORS + PC
  // =========================================================================
  const deskGroup = new THREE.Group();

  // Wide beveled desk tabletop (y = 0.78 top surface)
  const deskShape = createRoundedRectShape(3.16, 1.06, 0.06);
  const deskTopGeo = track(
    new THREE.ExtrudeGeometry(deskShape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    })
  );
  deskTopGeo.rotateX(Math.PI / 2);
  const deskTop = new THREE.Mesh(deskTopGeo, deskSurfaceMat);
  deskTop.position.set(0.05, 0.785, -1.82);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  // Back edge RGB underglow strip along desk
  const deskLedGeo = track(new THREE.BoxGeometry(3.04, 0.022, 0.022));
  const deskLed = new THREE.Mesh(deskLedGeo, rgbPrimaryMat);
  deskLed.position.set(0.05, 0.75, -2.35);
  deskGroup.add(deskLed);

  // Sturdy Z-frame metal desk legs (flush on y = 0)
  const legVGeo = track(new THREE.BoxGeometry(0.065, 0.74, 0.065));
  const footGeo = track(new THREE.BoxGeometry(0.08, 0.04, 0.92));
  [-1.38, 1.48].forEach((lx) => {
    const foot = new THREE.Mesh(footGeo, brushedMetalMat);
    foot.position.set(lx, 0.02, -1.82);
    deskGroup.add(foot);

    const frontLeg = new THREE.Mesh(legVGeo, brushedMetalMat);
    frontLeg.position.set(lx, 0.39, -1.5);
    frontLeg.rotation.x = 0.14;
    deskGroup.add(frontLeg);

    const backLeg = new THREE.Mesh(legVGeo, brushedMetalMat);
    backLeg.position.set(lx, 0.39, -2.14);
    backLeg.rotation.x = -0.14;
    deskGroup.add(backLeg);
  });

  // Oversized RGB stitched desk mouse mat (y = 0.795)
  const matGeo = track(new THREE.BoxGeometry(1.56, 0.008, 0.54));
  const matBase = new THREE.Mesh(matGeo, fabricDarkMat);
  matBase.position.set(-0.04, 0.794, -1.56);
  deskGroup.add(matBase);

  const matGlowGeo = track(new THREE.BoxGeometry(1.58, 0.005, 0.56));
  const matGlow = new THREE.Mesh(matGlowGeo, rgbSecondaryMat);
  matGlow.position.set(-0.04, 0.79, -1.56);
  deskGroup.add(matGlow);

  // --- TRIPLE MONITOR ARRAY (Clickable to toggle Coding vs Gaming mode) ---
  const monitorsGroup = new THREE.Group();

  // Center Wide Primary Monitor
  const centerStandGeo = track(new THREE.BoxGeometry(0.08, 0.42, 0.05));
  const centerStand = new THREE.Mesh(centerStandGeo, brushedMetalMat);
  centerStand.position.set(-0.05, 1.0, -2.12);
  monitorsGroup.add(centerStand);

  const centerFootGeo = track(new THREE.BoxGeometry(0.46, 0.02, 0.22));
  const centerFoot = new THREE.Mesh(centerFootGeo, brushedMetalMat);
  centerFoot.position.set(-0.05, 0.798, -2.08);
  monitorsGroup.add(centerFoot);

  const centerBodyGeo = track(new THREE.BoxGeometry(1.42, 0.68, 0.042));
  const centerBody = new THREE.Mesh(centerBodyGeo, darkTrimMat);
  centerBody.position.set(-0.05, 1.32, -2.05);
  centerBody.castShadow = true;
  monitorsGroup.add(centerBody);

  const centerScreenGeo = track(new THREE.PlaneGeometry(1.36, 0.62));
  const centerScreen = new THREE.Mesh(centerScreenGeo, primaryScreenMat);
  centerScreen.position.set(-0.05, 1.32, -2.025);
  monitorsGroup.add(centerScreen);

  // Left Vertical Portrait Coding/Terminal Monitor
  const leftMonGroup = new THREE.Group();
  leftMonGroup.position.set(-1.02, 1.35, -1.89);
  leftMonGroup.rotation.y = 0.34;
  const leftBodyGeo = track(new THREE.BoxGeometry(0.52, 0.82, 0.038));
  const leftBody = new THREE.Mesh(leftBodyGeo, darkTrimMat);
  leftBody.castShadow = true;
  leftMonGroup.add(leftBody);
  const leftScreenGeo = track(new THREE.PlaneGeometry(0.47, 0.76));
  const leftScreen = new THREE.Mesh(leftScreenGeo, verticalScreenMat);
  leftScreen.position.z = 0.022;
  leftMonGroup.add(leftScreen);
  const leftArmGeo = track(new THREE.BoxGeometry(0.06, 0.56, 0.04));
  const leftArm = new THREE.Mesh(leftArmGeo, brushedMetalMat);
  leftArm.position.set(0, -0.32, -0.05);
  leftMonGroup.add(leftArm);
  monitorsGroup.add(leftMonGroup);

  // Right Side Music/Chat Monitor
  const rightMonGroup = new THREE.Group();
  rightMonGroup.position.set(0.84, 1.24, -1.9);
  rightMonGroup.rotation.y = -0.32;
  const rightBodyGeo = track(new THREE.BoxGeometry(0.62, 0.46, 0.036));
  const rightBody = new THREE.Mesh(rightBodyGeo, darkTrimMat);
  rightBody.castShadow = true;
  rightMonGroup.add(rightBody);
  const rightScreenGeo = track(new THREE.PlaneGeometry(0.57, 0.41));
  const rightScreen = new THREE.Mesh(rightScreenGeo, sideScreenMat);
  rightScreen.position.z = 0.021;
  rightMonGroup.add(rightScreen);
  const rightArmGeo = track(new THREE.BoxGeometry(0.055, 0.44, 0.04));
  const rightArm = new THREE.Mesh(rightArmGeo, brushedMetalMat);
  rightArm.position.set(0, -0.25, -0.04);
  rightMonGroup.add(rightArm);
  monitorsGroup.add(rightMonGroup);

  registerProxy(
    monitorsGroup,
    [2.5, 0.95, 0.55],
    [-0.08, 1.32, -1.96],
    'monitors',
    'Triple Monitor — Klik untuk ganti Mode Ngoding / Mode Gaming'
  );
  deskGroup.add(monitorsGroup);

  // --- CUSTOM TEMPERED-GLASS WATER-COOLED GAMING PC TOWER (Clickable Overclock) ---
  const pcGroup = new THREE.Group();
  pcGroup.position.set(1.36, 0.79, -1.66);
  pcGroup.rotation.y = -0.24;

  // Chassis exterior (back, top, bottom, right metal wall, front mesh frame)
  const pcBottomGeo = track(new THREE.BoxGeometry(0.32, 0.035, 0.56));
  const pcBottom = new THREE.Mesh(pcBottomGeo, brushedMetalMat);
  pcBottom.position.set(0, 0.02, 0);
  pcGroup.add(pcBottom);

  const pcTop = new THREE.Mesh(pcBottomGeo, brushedMetalMat);
  pcTop.position.set(0, 0.56, 0);
  pcGroup.add(pcTop);

  const pcRightWallGeo = track(new THREE.BoxGeometry(0.03, 0.55, 0.56));
  const pcRightWall = new THREE.Mesh(pcRightWallGeo, brushedMetalMat);
  pcRightWall.position.set(0.145, 0.29, 0);
  pcGroup.add(pcRightWall);

  const pcBackWallGeo = track(new THREE.BoxGeometry(0.32, 0.55, 0.03));
  const pcBackWall = new THREE.Mesh(pcBackWallGeo, darkTrimMat);
  pcBackWall.position.set(0, 0.29, -0.265);
  pcGroup.add(pcBackWall);

  // Glowing internal GPU + RGB RAM sticks + liquid cooler tubes
  const gpuGeo = track(new THREE.BoxGeometry(0.18, 0.055, 0.34));
  const gpu = new THREE.Mesh(gpuGeo, darkTrimMat);
  gpu.position.set(0.01, 0.21, -0.02);
  pcGroup.add(gpu);

  const gpuStripGeo = track(new THREE.BoxGeometry(0.015, 0.018, 0.32));
  const gpuStrip = new THREE.Mesh(gpuStripGeo, rgbPrimaryMat);
  gpuStrip.position.set(-0.085, 0.215, -0.02);
  pcGroup.add(gpuStrip);

  const ramGeo = track(new THREE.BoxGeometry(0.025, 0.14, 0.018));
  for (let i = 0; i < 4; i++) {
    const ram = new THREE.Mesh(ramGeo, i % 2 === 0 ? rgbPrimaryMat : rgbSecondaryMat);
    ram.position.set(0.09, 0.38, -0.04 + i * 0.026);
    pcGroup.add(ram);
  }

  // Curved liquid cooling tube
  const coolCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 0.36, -0.14),
    new THREE.Vector3(-0.03, 0.44, -0.02),
    new THREE.Vector3(0.02, 0.48, 0.18),
  ]);
  const coolTubeGeo = track(new THREE.TubeGeometry(coolCurve, 16, 0.012, 8, false));
  const coolTube = new THREE.Mesh(coolTubeGeo, darkTrimMat);
  pcGroup.add(coolTube);

  // 3 Spinning Front RGB Cooling Fans
  const fanRingGeo = track(new THREE.TorusGeometry(0.068, 0.01, 8, 20));
  const fanBladeGeo = track(new THREE.BoxGeometry(0.11, 0.018, 0.008));
  for (let f = 0; f < 3; f++) {
    const fy = 0.14 + f * 0.155;
    const fanRing = new THREE.Mesh(fanRingGeo, f === 1 ? rgbSecondaryMat : rgbPrimaryMat);
    fanRing.position.set(0, fy, 0.265);
    pcGroup.add(fanRing);

    const rotor = new THREE.Group();
    rotor.position.set(0, fy, 0.262);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(fanBladeGeo, darkTrimMat);
      blade.rotation.z = (b / 3) * Math.PI;
      rotor.add(blade);
    }
    pcGroup.add(rotor);
    pcFanRotors.push(rotor);
  }

  // Tempered Glass Left Side Panel (Slides open cleanly when Zakiatha services/upgrades the PC!)
  const pcGlassSideGroup = new THREE.Group();
  pcGlassSideGroup.position.set(-0.155, 0.29, 0);
  const glassSideGeo = track(new THREE.PlaneGeometry(0.52, 0.51));
  glassSideGeo.rotateY(-Math.PI / 2);
  const glassSide = new THREE.Mesh(glassSideGeo, glassMat);
  pcGlassSideGroup.add(glassSide);

  const glassFrameTopGeo = track(new THREE.BoxGeometry(0.012, 0.02, 0.53));
  const glassFrameTop = new THREE.Mesh(glassFrameTopGeo, darkTrimMat);
  glassFrameTop.position.set(-0.002, 0.255, 0);
  pcGlassSideGroup.add(glassFrameTop);
  const glassFrameBot = new THREE.Mesh(glassFrameTopGeo, darkTrimMat);
  glassFrameBot.position.set(-0.002, -0.255, 0);
  pcGlassSideGroup.add(glassFrameBot);
  pcGroup.add(pcGlassSideGroup);

  // Diagnostic repair spark/LED inside chassis (visible when Zakiatha disassembles & repairs PC)
  const repairSparkGeo = track(new THREE.OctahedronGeometry(0.032, 0));
  const repairSparkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    })
  );
  const pcRepairSpark = new THREE.Mesh(repairSparkGeo, repairSparkMat);
  pcRepairSpark.position.set(-0.02, 0.28, 0.02);
  pcRepairSpark.visible = false;
  pcGroup.add(pcRepairSpark);

  registerProxy(
    pcGroup,
    [0.56, 0.78, 0.78],
    [0, 0.3, 0],
    'pc-tower',
    'PC Gaming Custom — Klik untuk Overclock / Bongkar PC'
  );
  deskGroup.add(pcGroup);

  // --- RGB MECHANICAL KEYBOARD (60 InstancedMesh Keycaps) & GAMING MOUSE ---
  const kbCaseGeo = track(new THREE.BoxGeometry(0.56, 0.024, 0.21));
  const kbCase = new THREE.Mesh(kbCaseGeo, darkTrimMat);
  kbCase.position.set(-0.14, 0.808, -1.52);
  kbCase.rotation.x = 0.05;
  deskGroup.add(kbCase);

  const kbGlowGeo = track(new THREE.BoxGeometry(0.58, 0.008, 0.225));
  const kbGlow = new THREE.Mesh(kbGlowGeo, rgbPrimaryMat);
  kbGlow.position.set(-0.14, 0.799, -1.52);
  deskGroup.add(kbGlow);

  const kCols = 12;
  const kRows = 5;
  const keyGeo = track(new THREE.BoxGeometry(0.036, 0.015, 0.03));
  const keyMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.1 })
  );
  const keyInst = new THREE.InstancedMesh(keyGeo, keyMat, kCols * kRows);
  const kDummy = new THREE.Object3D();
  const kColor = new THREE.Color();
  let kIdx = 0;
  for (let r = 0; r < kRows; r++) {
    for (let c = 0; c < kCols; c++) {
      kDummy.position.set(-0.375 + c * 0.043, 0.824, -1.595 + r * 0.037);
      kDummy.rotation.set(0.05, 0, 0);
      kDummy.updateMatrix();
      keyInst.setMatrixAt(kIdx, kDummy.matrix);
      // Highlight WASD + Esc + Enter for gamer-programmer flair
      const isWasd = (r === 1 && c === 2) || (r === 2 && c >= 1 && c <= 3);
      if (isWasd) kColor.setHex(0x38bdf8);
      else if ((r === 0 && c === 0) || (r === 2 && c === kCols - 1)) kColor.setHex(0xec4899);
      else kColor.setHex(0x1f2230);
      keyInst.setColorAt(kIdx, kColor);
      kIdx++;
    }
  }
  keyInst.instanceMatrix.needsUpdate = true;
  if (keyInst.instanceColor) keyInst.instanceColor.needsUpdate = true;
  keyInst.computeBoundingSphere();
  deskGroup.add(keyInst);

  // Sculpted RGB Gaming Mouse
  const mouseGeo = track(new THREE.CapsuleGeometry(0.038, 0.055, 6, 12));
  mouseGeo.rotateX(Math.PI / 2);
  const mouseMesh = new THREE.Mesh(mouseGeo, darkTrimMat);
  mouseMesh.position.set(0.42, 0.812, -1.52);
  mouseMesh.scale.set(1, 0.58, 1);
  deskGroup.add(mouseMesh);

  const mouseStripGeo = track(new THREE.BoxGeometry(0.012, 0.01, 0.05));
  const mouseStrip = new THREE.Mesh(mouseStripGeo, rgbSecondaryMat);
  mouseStrip.position.set(0.42, 0.828, -1.51);
  deskGroup.add(mouseStrip);

  // --- DUAL STUDIO SPEAKERS WITH PULSING WOOFER CONES ---
  const spkGeo = track(new THREE.BoxGeometry(0.18, 0.28, 0.2));
  const coneGeo = track(new THREE.CylinderGeometry(0.055, 0.042, 0.018, 16));
  coneGeo.rotateX(Math.PI / 2);
  const coneMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35, metalness: 0.45 })
  );
  [-0.78, 0.68].forEach((sx) => {
    const spk = new THREE.Mesh(spkGeo, darkTrimMat);
    spk.position.set(sx, 0.93, -2.14);
    spk.rotation.y = sx < 0 ? 0.16 : -0.16;
    spk.castShadow = true;
    deskGroup.add(spk);

    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(0, -0.035, 0.102);
    spk.add(cone);
    speakerCones.push(cone);
  });

  // --- BOOM-ARM STREAMING MICROPHONE ---
  const micCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.32, 0.79, -1.48),
    new THREE.Vector3(-1.26, 1.18, -1.46),
    new THREE.Vector3(-0.76, 1.16, -1.36),
  ]);
  const micArmGeo = track(new THREE.TubeGeometry(micCurve, 18, 0.014, 8, false));
  const micArm = new THREE.Mesh(micArmGeo, brushedMetalMat);
  deskGroup.add(micArm);

  const micCapGeo = track(new THREE.CapsuleGeometry(0.036, 0.075, 6, 12));
  const micCap = new THREE.Mesh(micCapGeo, darkTrimMat);
  micCap.position.set(-0.72, 1.12, -1.35);
  micCap.rotation.z = 0.28;
  deskGroup.add(micCap);

  const micLedGeo = track(new THREE.TorusGeometry(0.038, 0.006, 8, 18));
  micLedGeo.rotateX(Math.PI / 2);
  const micLed = new THREE.Mesh(micLedGeo, rgbPrimaryMat);
  micLed.position.set(-0.72, 1.1, -1.35);
  deskGroup.add(micLed);

  // --- CLICKABLE WARM STUDIO DESK LAMP (Left back corner of desk) ---
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-1.38, 0.79, -2.06);
  const lampBaseGeo = track(new THREE.CylinderGeometry(0.1, 0.11, 0.03, 18));
  const lampBase = new THREE.Mesh(lampBaseGeo, brushedMetalMat);
  lampBase.position.y = 0.015;
  lampGroup.add(lampBase);

  const lampStemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02, 0),
    new THREE.Vector3(-0.08, 0.34, -0.04),
    new THREE.Vector3(0.14, 0.62, 0.1),
  ]);
  const lampStemGeo = track(new THREE.TubeGeometry(lampStemCurve, 14, 0.015, 8, false));
  const lampStem = new THREE.Mesh(lampStemGeo, brushedMetalMat);
  lampGroup.add(lampStem);

  const lampShadeGeo = track(new THREE.ConeGeometry(0.11, 0.15, 18, 1, false));
  const deskLampShadeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffedd5,
      emissive: 0xffb347,
      emissiveIntensity: 1.5,
      roughness: 0.3,
    })
  );
  const lampShade = new THREE.Mesh(lampShadeGeo, deskLampShadeMat);
  lampShade.position.set(0.17, 0.58, 0.13);
  lampShade.rotation.z = -0.55;
  lampShade.rotation.x = 0.25;
  lampGroup.add(lampShade);

  const deskLampLight = new THREE.PointLight(0xffcb80, 2.2, 5.2, 1.8);
  deskLampLight.position.set(0.2, 0.48, 0.16);
  lampGroup.add(deskLampLight);

  registerProxy(
    lampGroup,
    [0.5, 0.85, 0.5],
    [0.06, 0.36, 0.05],
    'desk-lamp',
    'Lampu Meja Studio — Klik untuk nyalakan / matikan lampu hangat'
  );
  deskGroup.add(lampGroup);

  // --- STEAMING COFFEE MUG + ENERGY DRINK CAN ---
  const cupProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.052, 0.0),
    new THREE.Vector2(0.064, 0.125),
    new THREE.Vector2(0.056, 0.128),
    new THREE.Vector2(0.046, 0.02),
    new THREE.Vector2(0.0, 0.02),
  ];
  const cupGeo = track(new THREE.LatheGeometry(cupProfile, 20));
  const cupMesh = new THREE.Mesh(cupGeo, ceramicMat);
  cupMesh.position.set(0.74, 0.795, -1.46);
  deskGroup.add(cupMesh);

  const steamGeo = track(new THREE.SphereGeometry(0.022, 8, 8));
  const steamMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    })
  );
  for (let s = 0; s < 3; s++) {
    const puff = new THREE.Mesh(steamGeo, steamMat);
    puff.position.set(0.74, 0.94 + s * 0.07, -1.46);
    deskGroup.add(puff);
    steamPuffs.push(puff);
  }

  const canGeo = track(new THREE.CylinderGeometry(0.032, 0.032, 0.13, 14));
  const canMat = track(
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, metalness: 0.7, roughness: 0.22 })
  );
  const canMesh = new THREE.Mesh(canGeo, canMat);
  canMesh.position.set(0.92, 0.86, -1.58);
  deskGroup.add(canMesh);

  rootGroup.add(deskGroup);

  // =========================================================================
  // 5. HERO CHARACTER: ANIMATED PROGRAMMER ("ZAKIATHA") IN RACING GAMING CHAIR
  // =========================================================================
  const chairRootGroup = new THREE.Group();
  chairRootGroup.position.set(-0.08, 0, -1.03);

  // 5-Star Caster Wheel Base (flush on y = 0)
  const wheelGeo = track(new THREE.CylinderGeometry(0.026, 0.026, 0.024, 12));
  wheelGeo.rotateZ(Math.PI / 2);
  const spokeGeo = track(new THREE.BoxGeometry(0.036, 0.032, 0.31));
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const spoke = new THREE.Mesh(spokeGeo, darkTrimMat);
    spoke.position.set(Math.sin(angle) * 0.15, 0.055, Math.cos(angle) * 0.15);
    spoke.rotation.y = angle;
    chairRootGroup.add(spoke);

    const wheel = new THREE.Mesh(wheelGeo, brushedMetalMat);
    wheel.position.set(Math.sin(angle) * 0.28, 0.026, Math.cos(angle) * 0.28);
    chairRootGroup.add(wheel);
  }

  const hydraulicGeo = track(new THREE.CylinderGeometry(0.032, 0.038, 0.38, 14));
  const hydraulic = new THREE.Mesh(hydraulicGeo, brushedMetalMat);
  hydraulic.position.y = 0.24;
  chairRootGroup.add(hydraulic);

  // Swiveling Upper Chair + Seated Programmer Character
  const chairSwivelGroup = new THREE.Group();
  chairSwivelGroup.position.y = 0.44;
  chairRootGroup.add(chairSwivelGroup);

  // Racing chair seat + accent side bolsters + armrests + winged high backrest
  const seatGeo = track(new THREE.BoxGeometry(0.54, 0.09, 0.5));
  const seatMesh = new THREE.Mesh(seatGeo, fabricDarkMat);
  seatMesh.castShadow = true;
  chairSwivelGroup.add(seatMesh);

  const bolsterGeo = track(new THREE.BoxGeometry(0.06, 0.12, 0.48));
  [-0.26, 0.26].forEach((bx) => {
    const bolster = new THREE.Mesh(bolsterGeo, rgbPrimaryMat);
    bolster.position.set(bx, 0.03, 0);
    chairSwivelGroup.add(bolster);
  });

  const backrestGeo = track(new THREE.BoxGeometry(0.46, 0.56, 0.09));
  const backrest = new THREE.Mesh(backrestGeo, fabricDarkMat);
  backrest.position.set(0, 0.31, 0.22);
  backrest.rotation.x = 0.1;
  backrest.castShadow = true;
  chairSwivelGroup.add(backrest);

  const wingGeo = track(new THREE.BoxGeometry(0.065, 0.5, 0.1));
  [-0.22, 0.22].forEach((wx) => {
    const wing = new THREE.Mesh(wingGeo, darkTrimMat);
    wing.position.set(wx, 0.31, 0.19);
    wing.rotation.y = wx < 0 ? 0.32 : -0.32;
    wing.rotation.x = 0.1;
    chairSwivelGroup.add(wing);
  });

  const headPillowGeo = track(new THREE.BoxGeometry(0.26, 0.1, 0.07));
  const headPillow = new THREE.Mesh(headPillowGeo, rgbSecondaryMat);
  headPillow.position.set(0, 0.58, 0.2);
  chairSwivelGroup.add(headPillow);

  const armrestPostGeo = track(new THREE.BoxGeometry(0.04, 0.22, 0.04));
  const armrestPadGeo = track(new THREE.BoxGeometry(0.075, 0.03, 0.3));
  [-0.3, 0.3].forEach((ax) => {
    const post = new THREE.Mesh(armrestPostGeo, brushedMetalMat);
    post.position.set(ax, 0.11, 0.04);
    chairSwivelGroup.add(post);
    const pad = new THREE.Mesh(armrestPadGeo, darkTrimMat);
    pad.position.set(ax, 0.22, -0.02);
    chairSwivelGroup.add(pad);
  });

  // Interactive Layer-1 Proxy on Racing Chair (clicking calls Zakiatha back to code!)
  registerProxy(
    chairRootGroup,
    [0.72, 1.15, 0.72],
    [0, 0.58, 0],
    'chair',
    'Kursi Gaming — Klik agar Zakiatha kembali ngoding di komputer'
  );
  rootGroup.add(chairRootGroup);

  // --- DECOUPLED FULL-BODY ARTICULATED PROGRAMMER CHARACTER ("ZAKIATHA") ---
  // Mounted directly in rootGroup so he can sit, walk, sleep on bed, work out, repair PC, & care for plants!
  const characterRootGroup = new THREE.Group();
  characterRootGroup.position.set(-0.08, 0, -1.03);

  // Soft contact-shadow disc beneath Zakiatha for crisp grounding wherever he walks/stands
  const charShadowGeo = track(new THREE.CircleGeometry(0.38, 20));
  charShadowGeo.rotateX(-Math.PI / 2);
  const charShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  const shadowDisc = new THREE.Mesh(charShadowGeo, charShadowMat);
  shadowDisc.position.set(0, 0.028, 0);
  characterRootGroup.add(shadowDisc);

  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xdfb292, roughness: 0.62, metalness: 0.02 })
  );
  const hoodieMat = track(
    new THREE.MeshStandardMaterial({ color: 0x262b3d, roughness: 0.82, metalness: 0.05 })
  );
  const jeansMat = track(
    new THREE.MeshStandardMaterial({ color: 0x171b26, roughness: 0.85, metalness: 0.04 })
  );
  const hairMat = track(
    new THREE.MeshStandardMaterial({ color: 0x12131a, roughness: 0.75, metalness: 0.05 })
  );
  const sneakerMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.45, metalness: 0.05 })
  );

  // Hips / Pelvis Pivot (y = 0.72 standing -> sneaker soles flush at y = 0.00!)
  const hipsGroup = new THREE.Group();
  hipsGroup.position.set(0, 0.53, 0.02);
  characterRootGroup.add(hipsGroup);

  // Pelvis core
  const pelvisGeo = track(new THREE.BoxGeometry(0.32, 0.16, 0.22));
  const pelvisMesh = new THREE.Mesh(pelvisGeo, jeansMat);
  pelvisMesh.position.y = -0.01;
  pelvisMesh.castShadow = true;
  hipsGroup.add(pelvisMesh);

  // Articulated 2-Segment Legs (Hip -> Thigh -> Knee -> Calf + Sneaker)
  const thighGeo = track(new THREE.CapsuleGeometry(0.066, 0.22, 6, 12));
  const calfGeo = track(new THREE.CapsuleGeometry(0.054, 0.21, 6, 12));
  const shoeGeo = track(new THREE.BoxGeometry(0.11, 0.07, 0.2));

  const buildLeg = (hipX: number) => {
    const hipGroup = new THREE.Group();
    hipGroup.position.set(hipX, -0.02, 0);

    const thigh = new THREE.Mesh(thighGeo, jeansMat);
    thigh.position.set(0, -0.15, 0);
    thigh.castShadow = true;
    hipGroup.add(thigh);

    const kneeGroup = new THREE.Group();
    kneeGroup.position.set(0, -0.32, 0);

    const calf = new THREE.Mesh(calfGeo, jeansMat);
    calf.position.set(0, -0.16, 0);
    calf.castShadow = true;
    kneeGroup.add(calf);

    const shoe = new THREE.Mesh(shoeGeo, sneakerMat);
    shoe.position.set(0, -0.34, -0.04);
    shoe.castShadow = true;
    kneeGroup.add(shoe);

    hipGroup.add(kneeGroup);
    hipsGroup.add(hipGroup);
    return { hipGroup, kneeGroup };
  };

  const leftLeg = buildLeg(-0.11);
  const rightLeg = buildLeg(0.11);

  // Breathing Torso Group mounted above pelvis
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.06, 0);
  hipsGroup.add(torsoGroup);

  const hoodieBodyGeo = track(new THREE.CylinderGeometry(0.165, 0.185, 0.44, 16));
  const hoodieBody = new THREE.Mesh(hoodieBodyGeo, hoodieMat);
  hoodieBody.position.y = 0.22;
  hoodieBody.castShadow = true;
  torsoGroup.add(hoodieBody);

  // Glowing accent stripe on hoodie chest + cozy hood behind neck
  const chestEmblemGeo = track(new THREE.BoxGeometry(0.14, 0.032, 0.03));
  const chestEmblem = new THREE.Mesh(chestEmblemGeo, rgbPrimaryMat);
  chestEmblem.position.set(0, 0.28, -0.165);
  torsoGroup.add(chestEmblem);

  const hoodCollarGeo = track(new THREE.TorusGeometry(0.135, 0.042, 10, 20));
  hoodCollarGeo.rotateX(Math.PI / 2 + 0.18);
  const hoodCollar = new THREE.Mesh(hoodCollarGeo, hoodieMat);
  hoodCollar.position.set(0, 0.43, 0.02);
  torsoGroup.add(hoodCollar);

  // Articulated Head Group (faces -Z)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.56, -0.01);
  torsoGroup.add(headGroup);

  const neckGeo = track(new THREE.CylinderGeometry(0.055, 0.062, 0.1, 12));
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.y = -0.08;
  headGroup.add(neck);

  const skullGeo = track(new THREE.SphereGeometry(0.148, 20, 18));
  const skull = new THREE.Mesh(skullGeo, skinMat);
  skull.position.y = 0.06;
  skull.castShadow = true;
  headGroup.add(skull);

  // Sculpted stylized dark hair cap + front sweeping fringe
  const hairCapGeo = track(
    new THREE.SphereGeometry(0.156, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58)
  );
  const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
  hairCap.position.set(0, 0.075, 0.015);
  headGroup.add(hairCap);

  const fringeGeo = track(new THREE.BoxGeometry(0.18, 0.055, 0.075));
  const fringe = new THREE.Mesh(fringeGeo, hairMat);
  fringe.position.set(-0.02, 0.155, -0.115);
  fringe.rotation.z = 0.12;
  headGroup.add(fringe);

  // Eyes & sleek programmer glasses (facing -Z)
  const eyeGeo = track(new THREE.SphereGeometry(0.014, 8, 8));
  const lensGeo = track(new THREE.BoxGeometry(0.085, 0.048, 0.012));
  const lensMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      metalness: 0.1,
      roughness: 0.08,
      transparent: true,
      opacity: 0.42,
    })
  );
  [-0.052, 0.052].forEach((ex) => {
    const eye = new THREE.Mesh(eyeGeo, hairMat);
    eye.position.set(ex, 0.072, -0.138);
    headGroup.add(eye);

    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.set(ex, 0.072, -0.152);
    headGroup.add(lens);
  });
  const bridgeGeo = track(new THREE.BoxGeometry(0.035, 0.01, 0.012));
  const bridge = new THREE.Mesh(bridgeGeo, darkTrimMat);
  bridge.position.set(0, 0.075, -0.152);
  headGroup.add(bridge);

  // RGB Over-Ear Gaming Headphones
  const headbandGeo = track(new THREE.TorusGeometry(0.168, 0.018, 10, 24, Math.PI));
  const headband = new THREE.Mesh(headbandGeo, darkTrimMat);
  headband.position.set(0, 0.07, 0);
  headGroup.add(headband);

  const earCupGeo = track(new THREE.CylinderGeometry(0.058, 0.058, 0.045, 16));
  earCupGeo.rotateZ(Math.PI / 2);
  const earRingGeo = track(new THREE.TorusGeometry(0.044, 0.008, 8, 18));
  earRingGeo.rotateY(Math.PI / 2);
  [-0.165, 0.165].forEach((hx) => {
    const cup = new THREE.Mesh(earCupGeo, darkTrimMat);
    cup.position.set(hx, 0.065, 0);
    headGroup.add(cup);

    const ring = new THREE.Mesh(earRingGeo, rgbPrimaryMat);
    ring.position.set(hx + (hx < 0 ? -0.025 : 0.025), 0.065, 0);
    headGroup.add(ring);
  });

  // Articulated 2-Segment Left & Right Arms (shoulder -> elbow -> forearm + hand + hand props)
  const upperArmGeo = track(new THREE.CapsuleGeometry(0.048, 0.16, 6, 12));
  const forearmGeo = track(new THREE.CapsuleGeometry(0.042, 0.2, 6, 12));
  const handGeo = track(new THREE.SphereGeometry(0.042, 12, 12));

  const leftShoulderGroup = new THREE.Group();
  leftShoulderGroup.position.set(-0.205, 0.39, -0.02);
  const leftUpperArm = new THREE.Mesh(upperArmGeo, hoodieMat);
  leftUpperArm.position.set(0, -0.12, 0);
  leftUpperArm.castShadow = true;
  leftShoulderGroup.add(leftUpperArm);

  const leftElbowGroup = new THREE.Group();
  leftElbowGroup.position.set(0, -0.24, 0);
  const leftForearm = new THREE.Mesh(forearmGeo, hoodieMat);
  leftForearm.position.set(0, -0.13, 0);
  leftForearm.castShadow = true;
  leftElbowGroup.add(leftForearm);
  const leftHand = new THREE.Mesh(handGeo, skinMat);
  leftHand.position.set(0, -0.28, 0);
  leftElbowGroup.add(leftHand);
  leftShoulderGroup.add(leftElbowGroup);
  torsoGroup.add(leftShoulderGroup);

  const rightShoulderGroup = new THREE.Group();
  rightShoulderGroup.position.set(0.205, 0.39, -0.02);
  const rightUpperArm = new THREE.Mesh(upperArmGeo, hoodieMat);
  rightUpperArm.position.set(0, -0.12, 0);
  rightUpperArm.castShadow = true;
  rightShoulderGroup.add(rightUpperArm);

  const rightElbowGroup = new THREE.Group();
  rightElbowGroup.position.set(0, -0.24, 0);
  const rightForearm = new THREE.Mesh(forearmGeo, hoodieMat);
  rightForearm.position.set(0, -0.13, 0);
  rightForearm.castShadow = true;
  rightElbowGroup.add(rightForearm);
  const rightHand = new THREE.Mesh(handGeo, skinMat);
  rightHand.position.set(0, -0.28, 0);
  rightElbowGroup.add(rightHand);
  rightShoulderGroup.add(rightElbowGroup);
  torsoGroup.add(rightShoulderGroup);

  // --- ACTIVITY HAND PROPS (Composite multi-part meshes, toggled per activity) ---
  // 1) Glowing 3D Smartphone (for bed_phone)
  const phoneProp = new THREE.Group();
  phoneProp.position.set(-0.07, -0.29, -0.02);
  phoneProp.rotation.set(0.35, 0.1, -0.18);
  const phoneBodyGeo = track(new THREE.BoxGeometry(0.085, 0.165, 0.014));
  const phoneBody = new THREE.Mesh(phoneBodyGeo, darkTrimMat);
  phoneProp.add(phoneBody);
  const phoneScreenGeo = track(new THREE.PlaneGeometry(0.074, 0.146));
  const phoneScreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.45,
      roughness: 0.12,
    })
  );
  const phoneScreen = new THREE.Mesh(phoneScreenGeo, phoneScreenMat);
  phoneScreen.position.z = 0.008;
  phoneProp.add(phoneScreen);
  const phoneCamGeo = track(new THREE.BoxGeometry(0.028, 0.028, 0.006));
  const phoneCam = new THREE.Mesh(phoneCamGeo, brushedMetalMat);
  phoneCam.position.set(-0.02, 0.052, -0.008);
  phoneProp.add(phoneCam);
  phoneProp.visible = false;
  rightElbowGroup.add(phoneProp);

  // 2) Precision Screwdriver (for repair_pc)
  const screwdriverProp = new THREE.Group();
  screwdriverProp.position.set(0, -0.29, -0.03);
  screwdriverProp.rotation.x = Math.PI / 2;
  const sdHandleGeo = track(new THREE.CylinderGeometry(0.02, 0.018, 0.11, 10));
  const sdHandleMat = track(
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.55, metalness: 0.1 })
  );
  const sdHandle = new THREE.Mesh(sdHandleGeo, sdHandleMat);
  screwdriverProp.add(sdHandle);
  const sdShaftGeo = track(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 8));
  const sdShaft = new THREE.Mesh(sdShaftGeo, brushedMetalMat);
  sdShaft.position.y = -0.11;
  screwdriverProp.add(sdShaft);
  const sdTipGeo = track(new THREE.BoxGeometry(0.014, 0.02, 0.004));
  const sdTip = new THREE.Mesh(sdTipGeo, ceramicMat);
  sdTip.position.y = -0.185;
  screwdriverProp.add(sdTip);
  screwdriverProp.visible = false;
  rightElbowGroup.add(screwdriverProp);

  // 3) Pair of Metallic Hex Dumbbells (for workout dumbbell phase)
  const dbBarGeo = track(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 10));
  dbBarGeo.rotateZ(Math.PI / 2);
  const dbPlateGeo = track(new THREE.CylinderGeometry(0.056, 0.056, 0.044, 6));
  dbPlateGeo.rotateZ(Math.PI / 2);
  const buildDumbbell = () => {
    const db = new THREE.Group();
    db.position.set(0, -0.29, -0.01);
    const bar = new THREE.Mesh(dbBarGeo, brushedMetalMat);
    db.add(bar);
    [-0.095, 0.095].forEach((px) => {
      const plate = new THREE.Mesh(dbPlateGeo, darkTrimMat);
      plate.position.x = px;
      db.add(plate);
    });
    db.visible = false;
    return db;
  };
  const leftDumbbellProp = buildDumbbell();
  const rightDumbbellProp = buildDumbbell();
  leftElbowGroup.add(leftDumbbellProp);
  rightElbowGroup.add(rightDumbbellProp);

  // 4) Chilled Beverage Can (for coffee_fridge)
  const drinkCanProp = new THREE.Group();
  drinkCanProp.position.set(0, -0.29, -0.02);
  const holdCanBodyGeo = track(new THREE.CylinderGeometry(0.032, 0.032, 0.125, 14));
  const holdCanBody = new THREE.Mesh(holdCanBodyGeo, canMat);
  drinkCanProp.add(holdCanBody);
  const holdCanRimGeo = track(new THREE.TorusGeometry(0.031, 0.005, 8, 16));
  holdCanRimGeo.rotateX(Math.PI / 2);
  const holdCanRim = new THREE.Mesh(holdCanRimGeo, ceramicMat);
  holdCanRim.position.y = 0.062;
  drinkCanProp.add(holdCanRim);
  drinkCanProp.visible = false;
  rightElbowGroup.add(drinkCanProp);

  // 5) Mini Watering Can + 3 Water Droplets (for care_plant)
  const wateringCanProp = new THREE.Group();
  wateringCanProp.position.set(0.02, -0.31, -0.05);
  wateringCanProp.rotation.x = 0.4;
  const wcBodyGeo = track(new THREE.CylinderGeometry(0.062, 0.076, 0.14, 14));
  const wcMat = track(
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.42, metalness: 0.18 })
  );
  const wcBody = new THREE.Mesh(wcBodyGeo, wcMat);
  wateringCanProp.add(wcBody);
  const wcSpoutGeo = track(new THREE.CylinderGeometry(0.012, 0.022, 0.19, 10));
  const wcSpout = new THREE.Mesh(wcSpoutGeo, wcMat);
  wcSpout.position.set(0, 0.02, -0.11);
  wcSpout.rotation.x = -0.95;
  wateringCanProp.add(wcSpout);
  const wcRoseGeo = track(new THREE.CylinderGeometry(0.03, 0.014, 0.028, 12));
  const wcRose = new THREE.Mesh(wcRoseGeo, ceramicMat);
  wcRose.position.set(0, 0.075, -0.195);
  wcRose.rotation.x = -0.95;
  wateringCanProp.add(wcRose);

  const dropGeo = track(new THREE.SphereGeometry(0.015, 8, 8));
  const dropMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.1,
      roughness: 0.1,
    })
  );
  const waterDroplets: THREE.Mesh[] = [];
  for (let d = 0; d < 3; d++) {
    const drop = new THREE.Mesh(dropGeo, dropMat);
    drop.position.set((d - 1) * 0.024, -0.02 - d * 0.05, -0.23);
    wateringCanProp.add(drop);
    waterDroplets.push(drop);
  }
  wateringCanProp.visible = false;
  rightElbowGroup.add(wateringCanProp);

  // 6) Floating 3D Sleep "Zzz" Glyphs (visible above bed when bed_sleep is active)
  const sleepZzzGroup = new THREE.Group();
  sleepZzzGroup.position.set(0, 0.95, 0.52);
  const zBarGeo = track(new THREE.BoxGeometry(0.11, 0.024, 0.024));
  const zDiagGeo = track(new THREE.BoxGeometry(0.145, 0.022, 0.024));
  const zMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      emissive: 0x60a5fa,
      emissiveIntensity: 1.35,
      roughness: 0.2,
    })
  );
  const sleepZzzMeshes: THREE.Group[] = [];
  for (let zi = 0; zi < 3; zi++) {
    const zGlyph = new THREE.Group();
    const topBar = new THREE.Mesh(zBarGeo, zMat);
    topBar.position.y = 0.055;
    zGlyph.add(topBar);
    const botBar = new THREE.Mesh(zBarGeo, zMat);
    botBar.position.y = -0.055;
    zGlyph.add(botBar);
    const diag = new THREE.Mesh(zDiagGeo, zMat);
    diag.rotation.z = 0.78;
    zGlyph.add(diag);
    zGlyph.scale.setScalar(0.62 + zi * 0.22);
    sleepZzzGroup.add(zGlyph);
    sleepZzzMeshes.push(zGlyph);
  }
  sleepZzzGroup.visible = false;
  characterRootGroup.add(sleepZzzGroup);

  // Interactive Layer-1 Proxy attached to characterRootGroup (follows Zakiatha EVERYWHERE!)
  registerProxy(
    characterRootGroup,
    [0.98, 1.56, 0.98],
    [0, 0.78, 0],
    'programmer',
    'Zakiatha — Klik untuk menyapa Zakiatha!'
  );
  rootGroup.add(characterRootGroup);

  // Roll-out Yoga / Workout Mat on open floor area (smoothly scales in during workout!)
  const workoutMatGroup = new THREE.Group();
  workoutMatGroup.position.set(0.48, 0.026, 0.72);
  workoutMatGroup.rotation.y = -0.55;
  const yogaMatGeo = track(new THREE.BoxGeometry(0.74, 0.016, 1.66));
  const yogaMatMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88, metalness: 0.04 })
  );
  const yogaMatMesh = new THREE.Mesh(yogaMatGeo, yogaMatMat);
  yogaMatMesh.receiveShadow = true;
  workoutMatGroup.add(yogaMatMesh);
  const yogaTrimGeo = track(new THREE.BoxGeometry(0.76, 0.01, 1.68));
  const yogaTrim = new THREE.Mesh(yogaTrimGeo, rgbPrimaryMat);
  yogaTrim.position.y = -0.004;
  workoutMatGroup.add(yogaTrim);
  const yogaRollGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 0.74, 12));
  yogaRollGeo.rotateZ(Math.PI / 2);
  const yogaRoll = new THREE.Mesh(yogaRollGeo, yogaMatMat);
  yogaRoll.position.set(0, 0.032, 0.82);
  workoutMatGroup.add(yogaRoll);
  workoutMatGroup.scale.set(0.001, 1, 0.001);
  workoutMatGroup.visible = false;
  rootGroup.add(workoutMatGroup);

  // =========================================================================
  // 6. COZY BEDROOM CORNER: GAMER DAYBED + NIGHTSTAND + MINI FRIDGE + PLANT
  // =========================================================================
  // Modern Low-Profile Gamer Daybed (flush against left wall, x: [-3.02, -1.12], z: [0.45, 1.73])
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-2.06, 0, 1.08);

  const bedFrameGeo = track(new THREE.BoxGeometry(1.94, 0.22, 1.28));
  const bedFrame = new THREE.Mesh(bedFrameGeo, shelfWoodMat);
  bedFrame.position.y = 0.11;
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  bedGroup.add(bedFrame);

  const headboardGeo = track(new THREE.BoxGeometry(0.12, 0.86, 1.32));
  const headboard = new THREE.Mesh(headboardGeo, darkTrimMat);
  headboard.position.set(-0.94, 0.43, 0);
  bedGroup.add(headboard);

  const mattressGeo = track(new THREE.BoxGeometry(1.82, 0.22, 1.18));
  const mattress = new THREE.Mesh(mattressGeo, fabricDarkMat);
  mattress.position.set(0.02, 0.33, 0);
  mattress.receiveShadow = true;
  bedGroup.add(mattress);

  const blanketGeo = track(new THREE.BoxGeometry(1.12, 0.24, 1.21));
  const blanket = new THREE.Mesh(blanketGeo, fabricBlanketMat);
  blanket.position.set(0.38, 0.34, 0);
  bedGroup.add(blanket);

  const bedPillowGeo = track(new THREE.BoxGeometry(0.34, 0.13, 0.48));
  [-0.28, 0.28].forEach((pz) => {
    const pil = new THREE.Mesh(bedPillowGeo, pillowMat);
    pil.position.set(-0.68, 0.48, pz);
    pil.rotation.z = -0.22;
    bedGroup.add(pil);
  });

  // Glowing Handheld Gaming Console resting on bed blanket
  const handheldGeo = track(new THREE.BoxGeometry(0.14, 0.028, 0.28));
  const handheld = new THREE.Mesh(handheldGeo, darkTrimMat);
  handheld.position.set(0.26, 0.475, -0.14);
  handheld.rotation.y = 0.35;
  bedGroup.add(handheld);
  const handheldScrGeo = track(new THREE.PlaneGeometry(0.11, 0.16));
  handheldScrGeo.rotateX(-Math.PI / 2);
  const handheldScr = new THREE.Mesh(handheldScrGeo, rgbSecondaryMat);
  handheldScr.position.set(0.26, 0.492, -0.14);
  handheldScr.rotation.y = 0.35;
  bedGroup.add(handheldScr);
  registerProxy(
    bedGroup,
    [1.96, 0.72, 1.32],
    [0, 0.36, 0],
    'bed',
    'Kasur Santai — Klik agar Zakiatha rebahan / main HP / tidur di kasur'
  );
  rootGroup.add(bedGroup);

  // Bedside Nightstand with Ambient Cube Lamp
  const standGroup = new THREE.Group();
  standGroup.position.set(-2.74, 0, -0.02);
  const nsBodyGeo = track(new THREE.BoxGeometry(0.52, 0.46, 0.5));
  const nsBody = new THREE.Mesh(nsBodyGeo, darkTrimMat);
  nsBody.position.y = 0.23;
  standGroup.add(nsBody);
  const nsCubeGeo = track(new THREE.BoxGeometry(0.16, 0.16, 0.16));
  const nsCube = new THREE.Mesh(nsCubeGeo, rgbPrimaryMat);
  nsCube.position.set(0, 0.54, 0);
  standGroup.add(nsCube);
  rootGroup.add(standGroup);

  // Mini Gaming Beverage Fridge (right back corner, x = 2.42, z = -1.94, flush y = 0)
  const fridgeGroup = new THREE.Group();
  fridgeGroup.position.set(2.42, 0, -1.92);
  const fridgeGeo = track(new THREE.BoxGeometry(0.64, 0.92, 0.58));
  const fridgeBody = new THREE.Mesh(fridgeGeo, brushedMetalMat);
  fridgeBody.position.y = 0.46;
  fridgeBody.castShadow = true;
  fridgeGroup.add(fridgeBody);

  const fridgeInnerGeo = track(new THREE.BoxGeometry(0.52, 0.76, 0.04));
  const fridgeInnerMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0d1526,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.65,
    })
  );
  const fridgeInner = new THREE.Mesh(fridgeInnerGeo, fridgeInnerMat);
  fridgeInner.position.set(0, 0.46, 0.27);
  fridgeGroup.add(fridgeInner);

  // 9 InstancedMesh colorful chilled beverage cans visible through glass door
  const fridgeCanGeo = track(new THREE.CylinderGeometry(0.032, 0.032, 0.12, 10));
  const fridgeCanMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.65, roughness: 0.24 })
  );
  const fridgeCans = new THREE.InstancedMesh(fridgeCanGeo, fridgeCanMat, 9);
  const cDummy = new THREE.Object3D();
  const cCol = new THREE.Color();
  const canHexes = [0x38bdf8, 0xec4899, 0x10b981, 0xf59e0b];
  let cIdx = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      cDummy.position.set(-0.14 + col * 0.14, 0.24 + row * 0.22, 0.265);
      cDummy.updateMatrix();
      fridgeCans.setMatrixAt(cIdx, cDummy.matrix);
      cCol.setHex(canHexes[cIdx % canHexes.length]);
      fridgeCans.setColorAt(cIdx, cCol);
      cIdx++;
    }
  }
  fridgeCans.instanceMatrix.needsUpdate = true;
  if (fridgeCans.instanceColor) fridgeCans.instanceColor.needsUpdate = true;
  fridgeCans.computeBoundingSphere();
  fridgeGroup.add(fridgeCans);

  // Hinged Glass Door Pivot for Mini Fridge (opens smoothly when Zakiatha grabs a drink!)
  const fridgeDoorPivot = new THREE.Group();
  fridgeDoorPivot.position.set(-0.27, 0.46, 0.295);
  const fridgeGlassGeo = track(new THREE.PlaneGeometry(0.54, 0.78));
  const fridgeGlass = new THREE.Mesh(fridgeGlassGeo, glassMat);
  fridgeGlass.position.set(0.27, 0, 0);
  fridgeDoorPivot.add(fridgeGlass);
  const fridgeHandleGeo = track(new THREE.BoxGeometry(0.025, 0.24, 0.032));
  const fridgeHandle = new THREE.Mesh(fridgeHandleGeo, ceramicMat);
  fridgeHandle.position.set(0.51, 0, 0.018);
  fridgeDoorPivot.add(fridgeHandle);
  fridgeGroup.add(fridgeDoorPivot);

  registerProxy(
    fridgeGroup,
    [0.72, 1.02, 0.68],
    [0, 0.5, 0],
    'fridge',
    'Kulkas Mini — Klik agar Zakiatha ambil minuman dingin'
  );
  rootGroup.add(fridgeGroup);

  // Tall Corner Potted Indoor Plant (front-right corner x = 2.42, z = 1.48, flush y = 0)
  const plantGroup = new THREE.Group();
  plantGroup.position.set(2.42, 0, 1.48);
  const potGeo = track(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 18));
  const potMesh = new THREE.Mesh(potGeo, ceramicMat);
  potMesh.position.y = 0.21;
  potMesh.castShadow = true;
  plantGroup.add(potMesh);

  const soilGeo = track(new THREE.CircleGeometry(0.22, 16));
  soilGeo.rotateX(-Math.PI / 2);
  const soilMat = track(new THREE.MeshStandardMaterial({ color: 0x261d17, roughness: 0.95 }));
  const soilMesh = new THREE.Mesh(soilGeo, soilMat);
  soilMesh.position.y = 0.405;
  plantGroup.add(soilMesh);

  const stemGeo = track(new THREE.CylinderGeometry(0.014, 0.02, 0.65, 8));
  const leafGeo = track(new THREE.SphereGeometry(0.18, 10, 8));
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const stem = new THREE.Mesh(stemGeo, plantLeafMat);
    stem.position.set(Math.cos(angle) * 0.08, 0.64 + (i % 2) * 0.12, Math.sin(angle) * 0.08);
    stem.rotation.z = -Math.cos(angle) * 0.34;
    stem.rotation.x = Math.sin(angle) * 0.34;
    plantGroup.add(stem);

    const leaf = new THREE.Mesh(leafGeo, plantLeafMat);
    leaf.position.set(
      Math.cos(angle) * 0.24,
      0.92 + (i % 3) * 0.14,
      Math.sin(angle) * 0.24
    );
    leaf.scale.set(1.25, 0.12, 0.88);
    leaf.rotation.y = -angle;
    leaf.rotation.z = -0.35;
    plantGroup.add(leaf);
  }
  registerProxy(
    plantGroup,
    [0.78, 1.25, 0.78],
    [0, 0.62, 0],
    'plant',
    'Tanaman Sudut — Klik agar Zakiatha menyiram tanaman'
  );
  rootGroup.add(plantGroup);

  // =========================================================================
  // 7. ROOM RGB ACCENT POINT LIGHTS (Within strict <= 4 PointLight budget)
  // =========================================================================
  const rgbWallLight = new THREE.PointLight(initialMood.primaryHex, 2.4, 7.2, 1.7);
  rgbWallLight.position.set(0.1, 2.15, -1.75);
  rootGroup.add(rgbWallLight);

  const pcGlowLight = new THREE.PointLight(initialMood.secondaryHex, 1.9, 4.5, 1.8);
  pcGlowLight.position.set(1.25, 1.15, -1.25);
  rootGroup.add(pcGlowLight);

  // =========================================================================
  // 8. 4 FLOATING INTERACTIVE PROJECT HOLOGRAMS ABOVE THE ROOM
  // =========================================================================
  const showcaseProjects = projects.slice(0, 4);
  const totemBaseGeo = track(new THREE.CylinderGeometry(0.13, 0.16, 0.045, 6));
  const totemRibGeo = track(new THREE.BoxGeometry(0.018, 0.36, 0.018));
  const totemCoreGeo = track(new THREE.OctahedronGeometry(0.11, 0));
  const totemCapGeo = track(new THREE.CylinderGeometry(0.06, 0.11, 0.045, 6));

  const totems: InteractiveTotemHandle[] = showcaseProjects.map((project) => {
    const group = new THREE.Group();

    const base = new THREE.Mesh(totemBaseGeo, brushedMetalMat);
    base.position.y = -0.18;
    group.add(base);

    for (let r = 0; r < 3; r++) {
      const a = (r / 3) * Math.PI * 2;
      const rib = new THREE.Mesh(totemRibGeo, brushedMetalMat);
      rib.position.set(Math.cos(a) * 0.11, 0, Math.sin(a) * 0.11);
      rib.rotation.y = -a;
      group.add(rib);
    }

    const coreMesh = new THREE.Mesh(totemCoreGeo, glassMat);
    coreMesh.renderOrder = 2;
    group.add(coreMesh);

    const capMaterial = track(
      new THREE.MeshStandardMaterial({
        color: initialMood.primaryHex,
        emissive: initialMood.primaryHex,
        emissiveIntensity: 1.0,
        roughness: 0.22,
        metalness: 0.3,
      })
    );
    const cap = new THREE.Mesh(totemCapGeo, capMaterial);
    cap.position.y = 0.18;
    group.add(cap);

    const proxyMesh = registerProxy(
      group,
      [0.72, 0.82, 0.72],
      [0, 0, 0],
      'project',
      `Proyek: ${project.title} (${project.category}) — Klik untuk detail`,
      project.id
    );

    rootGroup.add(group);
    return {
      project,
      group,
      proxyMesh,
      coreMesh,
      capMaterial,
    };
  });

  return {
    rootGroup,
    wallMaterial,
    primaryScreenMat,
    rgbPrimaryMat,
    rgbSecondaryMat,
    deskLampShadeMat,
    deskLampLight,
    rgbWallLight,
    pcGlowLight,
    pcFanRotors,
    pcGlassSideGroup,
    pcRepairSpark,
    fridgeDoorPivot,
    workoutMatGroup,
    deskCupMesh: cupMesh,
    deskCanMesh: canMesh,
    plantGroup,
    speakerCones,
    steamPuffs,
    character: {
      rootGroup: characterRootGroup,
      shadowDisc,
      chairSwivelGroup,
      hipsGroup,
      torsoGroup,
      headGroup,
      leftShoulderGroup,
      leftElbowGroup,
      rightShoulderGroup,
      rightElbowGroup,
      leftHipGroup: leftLeg.hipGroup,
      leftKneeGroup: leftLeg.kneeGroup,
      rightHipGroup: rightLeg.hipGroup,
      rightKneeGroup: rightLeg.kneeGroup,
      phoneProp,
      screwdriverProp,
      leftDumbbellProp,
      rightDumbbellProp,
      drinkCanProp,
      wateringCanProp,
      waterDroplets,
      sleepZzzGroup,
      sleepZzzMeshes,
    },
    totems,
    interactiveProxies,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
