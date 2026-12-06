import * as THREE from "three";
import {
  DEFAULT_MONUMENT_COLORS,
  type MonumentElementKey,
  type PlaqueItemState,
  type PlaqueKey,
  type PlaqueStateMap,
} from "@/types/memorial";
import {
  createPlaqueTexture,
  createPolishedGraniteDiffuseMap,
  createSpeckledGraniteMap,
  type GraniteMaterials,
} from "./textures";

export interface AnimatedChain {
  pivot: THREE.Group;
  axis: THREE.Vector3;
  phase: number;
  speed: number;
}

export interface MonumentBuildResult {
  monumentGroup: THREE.Group;
  plaqueMeshes: Record<PlaqueKey, THREE.Mesh>;
  animatedChains: AnimatedChain[];
  refreshPlaque: (key: PlaqueKey, item: PlaqueItemState) => void;
  setElementColor: (
    key: MonumentElementKey,
    hexColor: string,
    plaques: PlaqueStateMap
  ) => void;
  dispose: () => void;
}

export function buildMonument(materials: GraniteMaterials): MonumentBuildResult {
  const {
    polishedMap,
    speckledMap,
    polishedGraniteMat,
    speckledGraniteMat,
    upperPedestalMat: baseUpperPedestalMat,
  } = materials;

  const monumentGroup = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const localMaterials: THREE.Material[] = [];
  const customElementTextures = new Map<
    MonumentElementKey,
    THREE.CanvasTexture
  >();

  const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
    geometries.push(geo);
    return geo;
  };
  const trackMat = <T extends THREE.Material>(mat: T): T => {
    localMaterials.push(mat);
    return mat;
  };

  // Per-element cloned materials so each part can be colored independently
  const baseTrimMat = trackMat(speckledGraniteMat.clone());
  const mainPlinthMat = trackMat(polishedGraniteMat.clone());
  const stepsMat = trackMat(speckledGraniteMat.clone());
  const stepTreadsMat = trackMat(polishedGraniteMat.clone());
  const upperPedestalMat = trackMat(baseUpperPedestalMat.clone());
  const leftPillarMat = trackMat(polishedGraniteMat.clone());
  const leftCrownMat = trackMat(speckledGraniteMat.clone());
  const rightPillarMat = trackMat(polishedGraniteMat.clone());
  const rightCapMat = trackMat(speckledGraniteMat.clone());

  // --- A. Lower Main Plinth ---
  const baseWidth = 5.45;
  const baseDepth = 4.45;
  const trimHeight = 0.24;
  const mainPlinthHeight = 0.86;

  // Bottom speckled grey granite trim band
  const baseTrimGeo = trackGeo(
    new THREE.BoxGeometry(baseWidth + 0.03, trimHeight, baseDepth + 0.03)
  );
  const baseTrimMesh = new THREE.Mesh(baseTrimGeo, baseTrimMat);
  baseTrimMesh.position.y = trimHeight / 2;
  baseTrimMesh.castShadow = true;
  baseTrimMesh.receiveShadow = true;
  monumentGroup.add(baseTrimMesh);

  // Polished veined dark granite main plinth body
  const mainPlinthGeo = trackGeo(
    new THREE.BoxGeometry(baseWidth, mainPlinthHeight, baseDepth)
  );
  const mainPlinthMesh = new THREE.Mesh(mainPlinthGeo, mainPlinthMat);
  mainPlinthMesh.position.y = trimHeight + mainPlinthHeight / 2;
  mainPlinthMesh.castShadow = true;
  mainPlinthMesh.receiveShadow = true;
  monumentGroup.add(mainPlinthMesh);

  // Vertical stone slab joint lines on the front and left walls
  const seamMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x090a0c }));
  const seamGeo = trackGeo(new THREE.BoxGeometry(0.014, mainPlinthHeight, 0.014));
  [-1.36, 1.36].forEach((xPos) => {
    const frontSeam = new THREE.Mesh(seamGeo, seamMat);
    frontSeam.position.set(
      xPos,
      trimHeight + mainPlinthHeight / 2,
      baseDepth / 2 + 0.002
    );
    monumentGroup.add(frontSeam);
  });
  [-1.1, 1.1].forEach((zPos) => {
    const leftSeam = new THREE.Mesh(seamGeo, seamMat);
    leftSeam.position.set(
      -baseWidth / 2 - 0.002,
      trimHeight + mainPlinthHeight / 2,
      zPos
    );
    monumentGroup.add(leftSeam);
  });

  const platformTopY = trimHeight + mainPlinthHeight; // 1.10

  // --- B. Three-Step Staircase (Front-Right Side) ---
  const stepsGroup = new THREE.Group();
  const stepWidth = 1.48;
  const stepDepth = 0.4;
  const numSteps = 3;
  const stepRise = platformTopY / numSteps;
  const stepXCenter = 1.56;
  const treadGeo = trackGeo(
    new THREE.BoxGeometry(stepWidth + 0.025, 0.045, stepDepth + 0.025)
  );

  for (let i = 0; i < numSteps; i++) {
    const currentH = platformTopY - i * stepRise;
    const zPos = baseDepth / 2 + (i + 0.5) * stepDepth;

    const stepGeo = trackGeo(new THREE.BoxGeometry(stepWidth, currentH, stepDepth));
    const stepMesh = new THREE.Mesh(stepGeo, stepsMat);
    stepMesh.position.set(stepXCenter, currentH / 2, zPos);
    stepMesh.castShadow = true;
    stepMesh.receiveShadow = true;
    stepsGroup.add(stepMesh);

    const treadMesh = new THREE.Mesh(treadGeo, stepTreadsMat);
    treadMesh.position.set(stepXCenter, currentH + 0.004, zPos);
    treadMesh.receiveShadow = true;
    stepsGroup.add(treadMesh);
  }
  monumentGroup.add(stepsGroup);

  // --- C. Second-Tier Pedestal ---
  const tier2Width = 2.72;
  const tier2Depth = 1.82;
  const tier2Height = 0.68;
  const tier2X = -0.22;
  const tier2Z = -0.24;

  const tier2Geo = trackGeo(
    new THREE.BoxGeometry(tier2Width, tier2Height, tier2Depth)
  );
  const tier2Mesh = new THREE.Mesh(tier2Geo, upperPedestalMat);
  tier2Mesh.position.set(tier2X, platformTopY + tier2Height / 2, tier2Z);
  tier2Mesh.castShadow = true;
  tier2Mesh.receiveShadow = true;
  monumentGroup.add(tier2Mesh);

  const tier2TopY = platformTopY + tier2Height; // 1.78

  let currentPlaqueAccent = DEFAULT_MONUMENT_COLORS.plaqueAccent;

  // Center Pedestal Plaque ("photo") - 0.84 x 0.44 aspect ratio
  let photoTex = createPlaqueTexture({
    text: "photo",
    isCursive: false,
    width: 840,
    height: 440,
    accentColor: currentPlaqueAccent,
  });
  const photoPlaqueMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: photoTex,
      roughness: 0.25,
      metalness: 0.22,
    })
  );
  const photoPlaqueMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.84, 0.44, 0.042)),
    photoPlaqueMat
  );
  photoPlaqueMesh.position.set(
    tier2X + 0.02,
    platformTopY + tier2Height * 0.5,
    tier2Z + tier2Depth / 2 + 0.02
  );
  photoPlaqueMesh.castShadow = true;
  monumentGroup.add(photoPlaqueMesh);

  // --- D. Twin Vertical Pillars ---
  const pillarWidth = 0.76;
  const pillarDepth = 0.64;
  const pillarHeight = 1.72;
  const pillarZ = tier2Z - 0.06;

  const collarGeo = trackGeo(
    new THREE.BoxGeometry(pillarWidth + 0.06, 0.08, pillarDepth + 0.06)
  );
  const pillarGeo = trackGeo(
    new THREE.BoxGeometry(pillarWidth, pillarHeight, pillarDepth)
  );

  // Left Pillar + Base Plinth Collar + Carved Crenellated Crown
  const leftPillarX = tier2X - 0.54;
  const leftCollar = new THREE.Mesh(collarGeo, leftPillarMat);
  leftCollar.position.set(leftPillarX, tier2TopY + 0.04, pillarZ);
  monumentGroup.add(leftCollar);

  const leftPillarMesh = new THREE.Mesh(pillarGeo, leftPillarMat);
  leftPillarMesh.position.set(
    leftPillarX,
    tier2TopY + pillarHeight / 2,
    pillarZ
  );
  leftPillarMesh.castShadow = true;
  leftPillarMesh.receiveShadow = true;
  monumentGroup.add(leftPillarMesh);

  // Carved 5-point crenellated crown molding in speckled grey granite
  const crownGroup = new THREE.Group();
  const crownBase = new THREE.Mesh(
    trackGeo(
      new THREE.BoxGeometry(pillarWidth + 0.04, 0.11, pillarDepth + 0.04)
    ),
    leftCrownMat
  );
  crownBase.position.y = 0.055;
  crownGroup.add(crownBase);

  const toothGeo = trackGeo(new THREE.ConeGeometry(0.082, 0.16, 4));
  const toothPositions: [number, number, number][] = [
    [-0.31, 0.18, 0.28],
    [-0.155, 0.18, 0.28],
    [0, 0.18, 0.28],
    [0.155, 0.18, 0.28],
    [0.31, 0.18, 0.28],
    [-0.31, 0.18, -0.28],
    [-0.155, 0.18, -0.28],
    [0, 0.18, -0.28],
    [0.155, 0.18, -0.28],
    [0.31, 0.18, -0.28],
    [-0.33, 0.18, -0.14],
    [-0.33, 0.18, 0],
    [-0.33, 0.18, 0.14],
    [0.33, 0.18, -0.14],
    [0.33, 0.18, 0],
    [0.33, 0.18, 0.14],
  ];
  toothPositions.forEach(([tx, ty, tz]) => {
    const tooth = new THREE.Mesh(toothGeo, leftCrownMat);
    tooth.position.set(tx, ty, tz);
    tooth.rotation.y = Math.PI / 4;
    tooth.castShadow = true;
    crownGroup.add(tooth);
  });
  crownGroup.position.set(leftPillarX, tier2TopY + pillarHeight, pillarZ);
  monumentGroup.add(crownGroup);

  // Right Pillar + Base Plinth Collar + Flat Beveled Speckled Granite Cap
  const rightPillarX = tier2X + 0.5;
  const rightCollar = new THREE.Mesh(collarGeo, rightPillarMat);
  rightCollar.position.set(rightPillarX, tier2TopY + 0.04, pillarZ);
  monumentGroup.add(rightCollar);

  const rightPillarMesh = new THREE.Mesh(pillarGeo, rightPillarMat);
  rightPillarMesh.position.set(
    rightPillarX,
    tier2TopY + pillarHeight / 2,
    pillarZ
  );
  rightPillarMesh.castShadow = true;
  rightPillarMesh.receiveShadow = true;
  monumentGroup.add(rightPillarMesh);

  const rightCapMesh = new THREE.Mesh(
    trackGeo(
      new THREE.BoxGeometry(pillarWidth + 0.03, 0.1, pillarDepth + 0.03)
    ),
    rightCapMat
  );
  rightCapMesh.position.set(
    rightPillarX,
    tier2TopY + pillarHeight + 0.05,
    pillarZ
  );
  rightCapMesh.castShadow = true;
  monumentGroup.add(rightCapMesh);

  // Gold-Bordered "Name" Plaques on Both Pillars - 0.45 x 0.54 aspect ratio
  const namePlaqueGeo = trackGeo(new THREE.BoxGeometry(0.45, 0.54, 0.032));

  let name1Tex = createPlaqueTexture({
    text: "Name",
    isCursive: true,
    width: 540,
    height: 648,
    accentColor: currentPlaqueAccent,
  });
  const name1Mat = trackMat(
    new THREE.MeshStandardMaterial({
      map: name1Tex,
      roughness: 0.24,
      metalness: 0.28,
    })
  );
  const leftPlaque = new THREE.Mesh(namePlaqueGeo, name1Mat);
  leftPlaque.position.set(
    leftPillarX,
    tier2TopY + pillarHeight * 0.62,
    pillarZ + pillarDepth / 2 + 0.016
  );
  monumentGroup.add(leftPlaque);

  let name2Tex = createPlaqueTexture({
    text: "Name",
    isCursive: true,
    width: 540,
    height: 648,
    accentColor: currentPlaqueAccent,
  });
  const name2Mat = trackMat(
    new THREE.MeshStandardMaterial({
      map: name2Tex,
      roughness: 0.24,
      metalness: 0.28,
    })
  );
  const rightPlaque = new THREE.Mesh(namePlaqueGeo, name2Mat);
  rightPlaque.position.set(
    rightPillarX,
    tier2TopY + pillarHeight * 0.62,
    pillarZ + pillarDepth / 2 + 0.016
  );
  monumentGroup.add(rightPlaque);

  // --- E. Metal Bollards & Animated Catenary Chains ---
  const bronzeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38332d,
      roughness: 0.3,
      metalness: 0.85,
    })
  );
  const chainLinkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c5347,
      roughness: 0.28,
      metalness: 0.9,
    })
  );

  const flangeGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.088, 0.04, 16));
  const collarRingGeo = trackGeo(new THREE.TorusGeometry(0.05, 0.013, 10, 18));
  const finialGeo = trackGeo(new THREE.SphereGeometry(0.054, 16, 16));
  const shaftGeo76 = trackGeo(
    new THREE.CylinderGeometry(0.04, 0.048, 0.76 - 0.1, 16)
  );
  const shaftGeo72 = trackGeo(
    new THREE.CylinderGeometry(0.04, 0.048, 0.72 - 0.1, 16)
  );

  function createBollard(x: number, yBase: number, z: number, height = 0.76) {
    const bGroup = new THREE.Group();

    const flange = new THREE.Mesh(flangeGeo, bronzeMat);
    flange.position.y = 0.02;
    bGroup.add(flange);

    const shaft = new THREE.Mesh(
      height === 0.72 ? shaftGeo72 : shaftGeo76,
      bronzeMat
    );
    shaft.position.y = (height - 0.1) / 2 + 0.02;
    shaft.castShadow = true;
    bGroup.add(shaft);

    const collar = new THREE.Mesh(collarRingGeo, bronzeMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = height - 0.08;
    bGroup.add(collar);

    const finial = new THREE.Mesh(finialGeo, bronzeMat);
    finial.position.y = height - 0.02;
    finial.castShadow = true;
    bGroup.add(finial);

    bGroup.position.set(x, yBase, z);
    monumentGroup.add(bGroup);

    return new THREE.Vector3(x, yBase + height - 0.09, z);
  }

  const margin = 0.22;
  const xMin = -baseWidth / 2 + margin;
  const xMax = baseWidth / 2 - margin;
  const zMin = -baseDepth / 2 + margin;
  const zMax = baseDepth / 2 - margin;

  const pFrontLeftCorner = createBollard(xMin, platformTopY, zMax);
  const pFrontMidLeft = createBollard(-0.85, platformTopY, zMax);
  const pFrontStepLeft = createBollard(0.78, platformTopY, zMax);
  const pFrontStepRight = createBollard(2.36, platformTopY, zMax);

  const pLeftMid = createBollard(xMin, platformTopY, 0.0);
  const pBackLeftCorner = createBollard(xMin, platformTopY, zMin);

  const pBackMidLeft = createBollard(-0.85, platformTopY, zMin);
  const pBackMidRight = createBollard(0.85, platformTopY, zMin);
  const pBackRightCorner = createBollard(xMax, platformTopY, zMin);

  const pRightMid = createBollard(xMax, platformTopY, 0.0);

  const stepBottomY = stepRise;
  const stepFrontZ = baseDepth / 2 + numSteps * stepDepth - 0.14;
  const pStairBottomLeft = createBollard(
    stepXCenter - stepWidth / 2 + 0.11,
    stepBottomY,
    stepFrontZ,
    0.72
  );
  const pStairBottomRight = createBollard(
    stepXCenter + stepWidth / 2 - 0.11,
    stepBottomY,
    stepFrontZ,
    0.72
  );

  const animatedChains: AnimatedChain[] = [];
  const linkGeo = trackGeo(new THREE.TorusGeometry(0.032, 0.009, 8, 14));

  function createCatenaryChain(
    startVec: THREE.Vector3,
    endVec: THREE.Vector3,
    sagAmount = 0.26
  ) {
    const chainPivot = new THREE.Group();
    const midPoint = new THREE.Vector3()
      .addVectors(startVec, endVec)
      .multiplyScalar(0.5);
    chainPivot.position.copy(midPoint);

    const dist = startVec.distanceTo(endVec);
    const numLinks = Math.max(12, Math.floor(dist / 0.045));

    for (let i = 0; i <= numLinks; i++) {
      const t = i / numLinks;
      const pos = new THREE.Vector3().lerpVectors(startVec, endVec, t);
      const droop = 4 * sagAmount * t * (1 - t);
      pos.y -= droop;
      pos.sub(midPoint);

      const linkMesh = new THREE.Mesh(linkGeo, chainLinkMat);
      linkMesh.position.copy(pos);

      const tangent = new THREE.Vector3()
        .subVectors(endVec, startVec)
        .normalize();
      const slopeY = (-4 * sagAmount * (1 - 2 * t)) / dist;
      tangent.y += slopeY;
      tangent.normalize();

      linkMesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(1, 0, 0),
        tangent
      );
      if (i % 2 === 1) {
        linkMesh.rotateX(Math.PI / 2);
      }

      linkMesh.castShadow = true;
      chainPivot.add(linkMesh);
    }

    monumentGroup.add(chainPivot);

    const spanAxis = new THREE.Vector3()
      .subVectors(endVec, startVec)
      .normalize();
    animatedChains.push({
      pivot: chainPivot,
      axis: spanAxis,
      phase: Math.random() * Math.PI * 2,
      speed: 1.4 + Math.random() * 0.5,
    });
  }

  createCatenaryChain(pFrontLeftCorner, pFrontMidLeft, 0.27);
  createCatenaryChain(pFrontMidLeft, pFrontStepLeft, 0.26);
  createCatenaryChain(pFrontLeftCorner, pLeftMid, 0.28);
  createCatenaryChain(pLeftMid, pBackLeftCorner, 0.28);
  createCatenaryChain(pBackLeftCorner, pBackMidLeft, 0.27);
  createCatenaryChain(pBackMidLeft, pBackMidRight, 0.27);
  createCatenaryChain(pBackMidRight, pBackRightCorner, 0.27);
  createCatenaryChain(pBackRightCorner, pRightMid, 0.28);
  createCatenaryChain(pRightMid, pFrontStepRight, 0.28);
  createCatenaryChain(pFrontStepLeft, pStairBottomLeft, 0.19);
  createCatenaryChain(pFrontStepRight, pStairBottomRight, 0.19);

  function refreshPlaque(key: PlaqueKey, item: PlaqueItemState) {
    const newTex = createPlaqueTexture({
      text: item.text,
      isCursive: item.isCursive,
      image: item.image,
      fitMode: item.fit,
      width: item.width,
      height: item.height,
      accentColor: currentPlaqueAccent,
    });

    if (key === "name1") {
      name1Tex.dispose();
      name1Tex = newTex;
      name1Mat.map = name1Tex;
      name1Mat.needsUpdate = true;
    } else if (key === "name2") {
      name2Tex.dispose();
      name2Tex = newTex;
      name2Mat.map = name2Tex;
      name2Mat.needsUpdate = true;
    } else if (key === "photo") {
      photoTex.dispose();
      photoTex = newTex;
      photoPlaqueMat.map = photoTex;
      photoPlaqueMat.needsUpdate = true;
    }
  }

  const graniteElementMap: Record<
    Exclude<MonumentElementKey, "bollards" | "chains" | "plaqueAccent">,
    { mat: THREE.MeshStandardMaterial; kind: "polished" | "speckled" }
  > = {
    leftPillar: { mat: leftPillarMat, kind: "polished" },
    leftCrown: { mat: leftCrownMat, kind: "speckled" },
    rightPillar: { mat: rightPillarMat, kind: "polished" },
    rightCap: { mat: rightCapMat, kind: "speckled" },
    upperPedestal: { mat: upperPedestalMat, kind: "speckled" },
    mainPlinth: { mat: mainPlinthMat, kind: "polished" },
    baseTrim: { mat: baseTrimMat, kind: "speckled" },
    steps: { mat: stepsMat, kind: "speckled" },
    stepTreads: { mat: stepTreadsMat, kind: "polished" },
  };

  function setElementColor(
    key: MonumentElementKey,
    hexColor: string,
    plaques: PlaqueStateMap
  ) {
    const normalized = hexColor.toLowerCase();

    if (key === "bollards") {
      bronzeMat.color.set(normalized);
      return;
    }

    if (key === "chains") {
      chainLinkMat.color.set(normalized);
      return;
    }

    if (key === "plaqueAccent") {
      if (currentPlaqueAccent.toLowerCase() === normalized) return;
      currentPlaqueAccent = normalized;
      refreshPlaque("name1", plaques.name1);
      refreshPlaque("name2", plaques.name2);
      refreshPlaque("photo", plaques.photo);
      return;
    }

    const entry = graniteElementMap[key];
    const oldTex = customElementTextures.get(key);
    if (oldTex) {
      oldTex.dispose();
      customElementTextures.delete(key);
    }

    const isDefault =
      normalized === DEFAULT_MONUMENT_COLORS[key].toLowerCase();

    if (isDefault) {
      entry.mat.map = entry.kind === "polished" ? polishedMap : speckledMap;
      if (key === "upperPedestal") {
        entry.mat.color.setHex(0xd0d4da);
      } else {
        entry.mat.color.setHex(0xffffff);
      }
      entry.mat.needsUpdate = true;
      return;
    }

    const customTex =
      entry.kind === "polished"
        ? createPolishedGraniteDiffuseMap(normalized)
        : createSpeckledGraniteMap(normalized);
    customElementTextures.set(key, customTex);
    entry.mat.map = customTex;
    entry.mat.color.setHex(0xffffff);
    entry.mat.needsUpdate = true;
  }

  return {
    monumentGroup,
    plaqueMeshes: {
      name1: leftPlaque,
      name2: rightPlaque,
      photo: photoPlaqueMesh,
    },
    animatedChains,
    refreshPlaque,
    setElementColor,
    dispose: () => {
      name1Tex.dispose();
      name2Tex.dispose();
      photoTex.dispose();
      customElementTextures.forEach((tex) => tex.dispose());
      customElementTextures.clear();
      geometries.forEach((g) => g.dispose());
      localMaterials.forEach((m) => m.dispose());
    },
  };
}
