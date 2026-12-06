import * as THREE from "three";
import {
  DEFAULT_MONUMENT_COLORS,
  type MonumentElementKey,
  type OrnamentState,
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
  setOrnaments: (ornaments: OrnamentState) => void;
  updateOrnaments: (delta: number, elapsed: number) => void;
  setWetness: (wet: boolean) => void;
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
      dates: item.dates,
      epitaph: item.epitaph,
      font: item.font,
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

  // --- F. Toggleable 3D Ornaments (Marigold Garlands, Oil Diyas & Incense) ---
  const garlandsGroup = new THREE.Group();
  garlandsGroup.visible = false;
  monumentGroup.add(garlandsGroup);

  const marigoldOrangeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf58216, roughness: 0.72 })
  );
  const marigoldYellowMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf6b81d, roughness: 0.72 })
  );
  const jasmineMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf7f1e1, roughness: 0.65 })
  );
  const mangoLeafMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2f6f2b, roughness: 0.65 })
  );

  const blossomGeo = trackGeo(new THREE.SphereGeometry(0.036, 7, 7));
  const leafGeo = trackGeo(new THREE.ConeGeometry(0.025, 0.09, 4));

  function addGarlandSpan(
    start: THREE.Vector3,
    end: THREE.Vector3,
    sag: number,
    outwardZ = 0
  ) {
    const dist = start.distanceTo(end);
    const count = Math.max(8, Math.floor(dist / 0.052));
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const pos = new THREE.Vector3().lerpVectors(start, end, t);
      const droop = 4 * sag * t * (1 - t);
      pos.y -= droop;
      pos.z += Math.sin(t * Math.PI) * outwardZ;

      const mat =
        i % 5 === 2
          ? jasmineMat
          : i % 2 === 0
            ? marigoldOrangeMat
            : marigoldYellowMat;
      const puff = new THREE.Mesh(blossomGeo, mat);
      puff.position.copy(pos);
      puff.scale.setScalar(0.92 + Math.sin(i * 1.7) * 0.14);
      puff.castShadow = true;
      garlandsGroup.add(puff);

      if (i === 0 || i === count) {
        const leaf = new THREE.Mesh(leafGeo, mangoLeafMat);
        leaf.position.set(pos.x, pos.y - 0.04, pos.z + 0.02);
        leaf.rotation.z = i === 0 ? 0.45 : -0.45;
        leaf.rotation.x = Math.PI;
        garlandsGroup.add(leaf);
      }
    }
  }

  // Pillar crown swags & outer vertical strands (clear of Name plaques)
  const pillarFrontZ = pillarZ + pillarDepth / 2 + 0.04;
  [leftPillarX, rightPillarX].forEach((px) => {
    const topY = tier2TopY + pillarHeight - 0.04; // 3.46
    addGarlandSpan(
      new THREE.Vector3(px - 0.35, topY, pillarFrontZ),
      new THREE.Vector3(px + 0.35, topY, pillarFrontZ),
      0.24,
      0.03
    );
    // Side collar swags
    addGarlandSpan(
      new THREE.Vector3(px - 0.38, topY, pillarZ + 0.28),
      new THREE.Vector3(px - 0.38, topY, pillarZ - 0.28),
      0.16
    );
    addGarlandSpan(
      new THREE.Vector3(px + 0.38, topY, pillarZ + 0.28),
      new THREE.Vector3(px + 0.38, topY, pillarZ - 0.28),
      0.16
    );
    // Hanging side floral strands
    [-0.36, 0.36].forEach((dx) => {
      addGarlandSpan(
        new THREE.Vector3(px + dx, topY - 0.02, pillarFrontZ - 0.02),
        new THREE.Vector3(px + dx, tier2TopY + 0.65, pillarFrontZ - 0.02),
        0.02,
        0.015
      );
    });
  });

  // Pedestal front garland swag (framing above the center photo plaque)
  const pedFrontZ = tier2Z + tier2Depth / 2 + 0.045;
  addGarlandSpan(
    new THREE.Vector3(tier2X - 1.24, tier2TopY - 0.05, pedFrontZ),
    new THREE.Vector3(tier2X + 1.24, tier2TopY - 0.05, pedFrontZ),
    0.18,
    0.025
  );

  // --- Diyas (Terracotta Oil Lamps with Flickering Flames) ---
  const diyasGroup = new THREE.Group();
  diyasGroup.visible = false;
  monumentGroup.add(diyasGroup);

  const clayMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa65232, roughness: 0.78 })
  );
  const oilMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2a1a0e,
      roughness: 0.2,
      metalness: 0.1,
    })
  );
  const flameMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xffd566 })
  );

  const diyaBowlGeo = trackGeo(
    new THREE.CylinderGeometry(0.075, 0.045, 0.042, 12)
  );
  const diyaOilGeo = trackGeo(new THREE.CylinderGeometry(0.058, 0.058, 0.008, 12));
  const flameGeo = trackGeo(new THREE.ConeGeometry(0.02, 0.072, 8));

  const flameMeshes: { mesh: THREE.Mesh; phase: number }[] = [];
  const diyaLocations: [number, number, number][] = [
    [leftPillarX - 0.56, tier2TopY, 0.42],
    [rightPillarX + 0.56, tier2TopY, 0.42],
    [0.54, platformTopY, 1.88],
    [2.16, platformTopY, 1.88],
  ];

  diyaLocations.forEach(([dx, dy, dz], idx) => {
    const dGroup = new THREE.Group();
    const bowl = new THREE.Mesh(diyaBowlGeo, clayMat);
    bowl.position.y = 0.021;
    bowl.castShadow = true;
    dGroup.add(bowl);

    const oil = new THREE.Mesh(diyaOilGeo, oilMat);
    oil.position.y = 0.039;
    dGroup.add(oil);

    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(0, 0.075, 0.032);
    dGroup.add(flame);
    flameMeshes.push({ mesh: flame, phase: idx * 1.7 });

    dGroup.position.set(dx, dy, dz);
    diyasGroup.add(dGroup);
  });

  const diyaLightTop = new THREE.PointLight(0xffa73b, 1.9, 5.2, 1.2);
  diyaLightTop.position.set(tier2X, tier2TopY + 0.3, 0.55);
  diyasGroup.add(diyaLightTop);

  const diyaLightSteps = new THREE.PointLight(0xff9e33, 1.6, 4.5, 1.2);
  diyaLightSteps.position.set(1.35, platformTopY + 0.28, 1.92);
  diyasGroup.add(diyaLightSteps);

  // --- Incense Holder & Rising Smoke ---
  const incenseGroup = new THREE.Group();
  incenseGroup.visible = false;
  monumentGroup.add(incenseGroup);

  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc29638,
      roughness: 0.28,
      metalness: 0.85,
    })
  );
  const stickMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b3b2c, roughness: 0.9 })
  );
  const emberMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xff6224 }));

  const holderX = tier2X + 0.88;
  const holderY = tier2TopY;
  const holderZ = 0.46;

  const holderDish = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.055, 0.065, 0.025, 12)),
    brassMat
  );
  holderDish.position.set(holderX, holderY + 0.0125, holderZ);
  incenseGroup.add(holderDish);

  const stickGeo = trackGeo(new THREE.CylinderGeometry(0.004, 0.004, 0.24, 6));
  const emberGeo = trackGeo(new THREE.SphereGeometry(0.007, 6, 6));
  const stickAngles: [number, number][] = [
    [-0.18, 0.12],
    [0.05, 0.2],
    [0.22, -0.08],
  ];
  stickAngles.forEach(([rx, rz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(holderX, holderY + 0.025, holderZ);
    pivot.rotation.set(rx, 0, rz);

    const stick = new THREE.Mesh(stickGeo, stickMat);
    stick.position.y = 0.12;
    pivot.add(stick);

    const ember = new THREE.Mesh(emberGeo, emberMat);
    ember.position.y = 0.242;
    pivot.add(ember);

    incenseGroup.add(pivot);
  });

  const smokeCount = 28;
  const smokePositions = new Float32Array(smokeCount * 3);
  const smokeAges = new Float32Array(smokeCount);
  for (let i = 0; i < smokeCount; i++) {
    smokeAges[i] = i / smokeCount;
    smokePositions[i * 3] = holderX;
    smokePositions[i * 3 + 1] = holderY + 0.27 + smokeAges[i] * 0.75;
    smokePositions[i * 3 + 2] = holderZ;
  }
  const smokeGeo = trackGeo(new THREE.BufferGeometry());
  smokeGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(smokePositions, 3)
  );
  const smokeMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xe6e4df,
      size: 0.065,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    })
  );
  const smokePoints = new THREE.Points(smokeGeo, smokeMat);
  incenseGroup.add(smokePoints);

  function setOrnaments(ornaments: OrnamentState) {
    garlandsGroup.visible = ornaments.garlands;
    diyasGroup.visible = ornaments.diyas;
    incenseGroup.visible = ornaments.incense;
  }

  function updateOrnaments(delta: number, elapsed: number) {
    if (diyasGroup.visible) {
      for (let i = 0; i < flameMeshes.length; i++) {
        const f = flameMeshes[i];
        const flicker =
          0.9 +
          Math.sin(elapsed * 13.5 + f.phase) * 0.12 +
          Math.cos(elapsed * 21.0 + f.phase) * 0.06;
        f.mesh.scale.set(0.95, flicker, 0.95);
      }
      diyaLightTop.intensity = 1.85 + Math.sin(elapsed * 11.0) * 0.22;
      diyaLightSteps.intensity = 1.55 + Math.cos(elapsed * 9.5) * 0.2;
    }

    if (incenseGroup.visible) {
      const posAttr = smokeGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < smokeCount; i++) {
        let age = smokeAges[i] + delta * 0.34;
        if (age > 1) age -= 1;
        smokeAges[i] = age;

        const rise = age * 0.85;
        const swayX = Math.sin(elapsed * 1.8 + age * 6.0 + i * 0.4) * (0.02 + age * 0.06);
        const swayZ = Math.cos(elapsed * 1.4 + age * 5.0 + i * 0.3) * (0.015 + age * 0.045);
        posAttr.setXYZ(
          i,
          holderX + swayX,
          holderY + 0.26 + rise,
          holderZ + swayZ
        );
      }
      posAttr.needsUpdate = true;
    }
  }

  function setWetness(wet: boolean) {
    Object.values(graniteElementMap).forEach(({ mat, kind }) => {
      if (wet) {
        mat.roughness = kind === "polished" ? 0.08 : 0.18;
        mat.metalness = kind === "polished" ? 0.24 : 0.18;
      } else {
        mat.roughness =
          kind === "polished"
            ? 0.24
            : mat === upperPedestalMat
              ? 0.44
              : 0.52;
        mat.metalness = kind === "polished" ? 0.14 : mat === upperPedestalMat ? 0.1 : 0.08;
      }
      mat.needsUpdate = true;
    });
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
    setOrnaments,
    updateOrnaments,
    setWetness,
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
