import * as THREE from "three";
import type { SceneMode } from "@/types/memorial";
import { createGroundTexture } from "./textures";

export interface GrassBladeDatum {
  x: number;
  z: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  rotY: number;
  phase: number;
}

export interface TreeCrown {
  mesh: THREE.Group;
  phase: number;
}

export interface MoteSeed {
  speedY: number;
  driftX: number;
  driftZ: number;
}

export interface EnvironmentBuildResult {
  grassInstanced: THREE.InstancedMesh;
  grassData: GrassBladeDatum[];
  grassCount: number;
  treeCrowns: TreeCrown[];
  dustMotes: THREE.Points;
  moteSeeds: MoteSeed[];
  moteCount: number;
  roadLanternLight: THREE.PointLight;
  applyLightingMood: (mood: SceneMode) => void;
  updateSunPosition: (azimuthDeg: number, elevationDeg?: number) => void;
  dispose: () => void;
}

export function buildEnvironment(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer
): EnvironmentBuildResult {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
    geometries.push(geo);
    return geo;
  };
  const trackMat = <T extends THREE.Material>(mat: T): T => {
    materials.push(mat);
    return mat;
  };
  const trackTex = <T extends THREE.Texture>(tex: T): T => {
    textures.push(tex);
    return tex;
  };

  // --- Ground ---
  const groundTex = trackTex(createGroundTexture());
  const groundGeo = trackGeo(new THREE.PlaneGeometry(150, 150));
  const groundMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: groundTex,
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // --- Instanced Swaying Paddy Grass & Left-Foreground Wild Weed Clumps ---
  const grassCount = 3800;
  const bladeGeo = trackGeo(new THREE.ConeGeometry(0.045, 0.44, 3));
  bladeGeo.translate(0, 0.22, 0);
  const bladeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x769e3a,
      roughness: 0.82,
    })
  );
  const grassInstanced = new THREE.InstancedMesh(bladeGeo, bladeMat, grassCount);
  const dummy = new THREE.Object3D();
  const grassData: GrassBladeDatum[] = [];

  let placed = 0;
  while (placed < grassCount) {
    let gx = (Math.random() - 0.5) * 66;
    let gz = (Math.random() - 0.5) * 66;
    if (placed < 320) {
      gx = -5.5 + Math.random() * 4.2;
      gz = -1.5 + Math.random() * 6.5;
    }
    const distFromMonument = Math.hypot(gx, gz);
    if (distFromMonument > 4.4) {
      dummy.position.set(gx, 0, gz);
      const scaleY = 0.65 + Math.random() * 0.95;
      dummy.scale.set(
        0.8 + Math.random() * 0.6,
        scaleY,
        0.8 + Math.random() * 0.6
      );
      dummy.rotation.y = Math.random() * Math.PI * 2;
      dummy.updateMatrix();
      grassInstanced.setMatrixAt(placed, dummy.matrix);

      const c = new THREE.Color().setHSL(
        0.23 + (Math.random() - 0.5) * 0.04,
        0.52,
        0.36 + Math.random() * 0.14
      );
      grassInstanced.setColorAt(placed, c);

      grassData.push({
        x: gx,
        z: gz,
        scaleX: dummy.scale.x,
        scaleY: dummy.scale.y,
        scaleZ: dummy.scale.z,
        rotY: dummy.rotation.y,
        phase: gx * 0.3 + gz * 0.3,
      });
      placed++;
    }
  }
  grassInstanced.instanceMatrix.needsUpdate = true;
  if (grassInstanced.instanceColor) {
    grassInstanced.instanceColor.needsUpdate = true;
  }
  scene.add(grassInstanced);

  // --- Helper to Build Stylized 3D Villagers ---
  interface PersonOptions {
    x: number;
    z: number;
    rotY?: number;
    seated?: boolean;
    torsoColor?: number;
    lowerColor?: number;
    skinColor?: number;
    headCoverColor?: number | null;
    scale?: number;
  }

  function createPerson({
    x,
    z,
    rotY = 0,
    seated = false,
    torsoColor = 0xd95b26,
    lowerColor = 0x2e4a2b,
    skinColor = 0x7c5038,
    headCoverColor = null,
    scale = 1.0,
  }: PersonOptions) {
    const pGroup = new THREE.Group();
    const skinMat = trackMat(
      new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.75 })
    );
    const topMat = trackMat(
      new THREE.MeshStandardMaterial({ color: torsoColor, roughness: 0.8 })
    );
    const botMat = trackMat(
      new THREE.MeshStandardMaterial({ color: lowerColor, roughness: 0.82 })
    );

    if (seated) {
      const torso = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.14, 0.17, 0.52, 10)),
        topMat
      );
      torso.position.set(0, 0.74, -0.04);
      torso.castShadow = true;
      pGroup.add(torso);

      const lap = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.32, 0.14, 0.34)),
        botMat
      );
      lap.position.set(0, 0.52, 0.12);
      lap.castShadow = true;
      pGroup.add(lap);

      const shins = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.28, 0.44, 0.14)),
        botMat
      );
      shins.position.set(0, 0.25, 0.25);
      shins.castShadow = true;
      pGroup.add(shins);

      const head = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.11, 12, 12)),
        skinMat
      );
      head.position.set(0, 1.11, -0.02);
      head.castShadow = true;
      pGroup.add(head);

      if (headCoverColor) {
        const wrap = new THREE.Mesh(
          trackGeo(
            new THREE.SphereGeometry(
              0.118,
              12,
              10,
              0,
              Math.PI * 2,
              0,
              Math.PI * 0.65
            )
          ),
          trackMat(
            new THREE.MeshStandardMaterial({
              color: headCoverColor,
              roughness: 0.85,
            })
          )
        );
        wrap.position.set(0, 1.12, -0.03);
        pGroup.add(wrap);
      }
    } else {
      const legGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.055, 0.78, 8));
      const legL = new THREE.Mesh(legGeo, botMat);
      legL.position.set(-0.08, 0.39, 0.04);
      legL.rotation.x = 0.14;
      legL.castShadow = true;
      pGroup.add(legL);

      const legR = new THREE.Mesh(legGeo, botMat);
      legR.position.set(0.08, 0.39, -0.04);
      legR.rotation.x = -0.14;
      legR.castShadow = true;
      pGroup.add(legR);

      const torso = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 0.58, 10)),
        topMat
      );
      torso.position.set(0, 1.04, 0);
      torso.castShadow = true;
      pGroup.add(torso);

      const head = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.105, 12, 12)),
        skinMat
      );
      head.position.set(0, 1.44, 0);
      head.castShadow = true;
      pGroup.add(head);

      if (headCoverColor) {
        const wrap = new THREE.Mesh(
          trackGeo(
            new THREE.SphereGeometry(
              0.112,
              12,
              10,
              0,
              Math.PI * 2,
              0,
              Math.PI * 0.65
            )
          ),
          trackMat(
            new THREE.MeshStandardMaterial({
              color: headCoverColor,
              roughness: 0.85,
            })
          )
        );
        wrap.position.set(0, 1.45, -0.01);
        pGroup.add(wrap);
      }
    }

    pGroup.position.set(x, 0, z);
    pGroup.rotation.y = rotY;
    pGroup.scale.setScalar(scale);
    scene.add(pGroup);
    return pGroup;
  }

  // --- Concrete Village Bench + Two Seated Figures ---
  const benchGroup = new THREE.Group();
  const concreteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa2a19d, roughness: 0.85 })
  );
  const benchSeat = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.15, 0.09, 0.55)),
    concreteMat
  );
  benchSeat.position.y = 0.46;
  benchSeat.castShadow = true;
  benchSeat.receiveShadow = true;
  benchGroup.add(benchSeat);

  const benchBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.15, 0.46, 0.08)),
    concreteMat
  );
  benchBack.position.set(0, 0.72, -0.23);
  benchBack.rotation.x = -0.14;
  benchBack.castShadow = true;
  benchGroup.add(benchBack);

  const benchLegGeo = trackGeo(new THREE.BoxGeometry(0.12, 0.46, 0.48));
  [-0.8, 0.8].forEach((lx) => {
    const leg = new THREE.Mesh(benchLegGeo, concreteMat);
    leg.position.set(lx, 0.23, 0);
    leg.castShadow = true;
    benchGroup.add(leg);
  });
  benchGroup.position.set(6.2, 0, -1.0);
  benchGroup.rotation.y = -0.36;
  scene.add(benchGroup);

  createPerson({
    x: 5.75,
    z: -0.78,
    rotY: -0.36,
    seated: true,
    torsoColor: 0xd96b27,
    lowerColor: 0x3b6334,
    headCoverColor: 0xd96b27,
  });
  createPerson({
    x: 6.72,
    z: -1.16,
    rotY: -0.36,
    seated: true,
    torsoColor: 0xeceae4,
    lowerColor: 0xe2dfd7,
    headCoverColor: 0xf5f5f5,
  });

  // Walking Villagers on Dirt Road
  createPerson({
    x: -5.6,
    z: -3.2,
    rotY: 0.4,
    seated: false,
    torsoColor: 0xd14324,
    lowerColor: 0xc96f28,
    headCoverColor: 0xd14324,
  });
  createPerson({
    x: -4.4,
    z: -3.4,
    rotY: 0.3,
    seated: false,
    torsoColor: 0x6a6e75,
    lowerColor: 0x26292e,
  });
  createPerson({
    x: 1.5,
    z: -5.2,
    rotY: 0.2,
    seated: false,
    torsoColor: 0xe8e5de,
    lowerColor: 0xdedbd2,
    headCoverColor: 0xf0ede6,
  });
  createPerson({
    x: 2.1,
    z: -5.5,
    rotY: 0.2,
    seated: false,
    torsoColor: 0xb85a3a,
    lowerColor: 0x2c3540,
    scale: 0.74,
  });

  // --- Grazing Cattle in Distant Fields ---
  const cowBodyGeo = trackGeo(new THREE.BoxGeometry(0.45, 0.52, 0.95));
  const cowHeadGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.28, 0.34));
  const cowLegGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.04, 0.46, 6));

  function createCow(x: number, z: number, rotY: number, colorHex: number) {
    const cow = new THREE.Group();
    const mat = trackMat(
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.85 })
    );
    const body = new THREE.Mesh(cowBodyGeo, mat);
    body.position.y = 0.68;
    body.castShadow = true;
    cow.add(body);

    const head = new THREE.Mesh(cowHeadGeo, mat);
    head.position.set(0, 0.56, 0.56);
    head.rotation.x = 0.45;
    cow.add(head);

    [
      [-0.14, 0.32],
      [0.14, 0.32],
      [-0.14, -0.32],
      [0.14, -0.32],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(cowLegGeo, mat);
      leg.position.set(lx, 0.23, lz);
      cow.add(leg);
    });
    cow.position.set(x, 0, z);
    cow.rotation.y = rotY;
    scene.add(cow);
  }
  createCow(0.8, -11.5, 1.3, 0x1e1d1c);
  createCow(1.9, -11.8, 1.7, 0x262422);
  createCow(3.4, -10.4, -1.2, 0x8f5634);
  createCow(6.8, -11.2, 1.5, 0xd8cfc2);

  // --- Rural Trees & Tall Right-Side Palm Tree ---
  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x544232, roughness: 0.9 })
  );
  const foliageMat1 = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b6e2c, roughness: 0.82 })
  );
  const foliageMat2 = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c8236, roughness: 0.8 })
  );
  const treeCrowns: TreeCrown[] = [];

  function createLeafyTree(x: number, z: number, scale = 1.0) {
    const tGroup = new THREE.Group();
    const trunk = new THREE.Mesh(
      trackGeo(
        new THREE.CylinderGeometry(0.22 * scale, 0.36 * scale, 2.6 * scale, 8)
      ),
      trunkMat
    );
    trunk.position.y = 1.3 * scale;
    trunk.castShadow = true;
    tGroup.add(trunk);

    const crown = new THREE.Group();
    crown.position.y = 2.7 * scale;
    const blobs: [number, number, number, number][] = [
      [0, 0.5, 0, 1.5],
      [-0.9, 0.1, 0.4, 1.15],
      [0.95, 0.15, -0.3, 1.2],
      [0.2, 0.2, 0.9, 1.1],
      [-0.3, 0.3, -0.85, 1.15],
    ];
    blobs.forEach(([bx, by, bz, r], idx) => {
      const puff = new THREE.Mesh(
        trackGeo(new THREE.DodecahedronGeometry(r * scale, 1)),
        idx % 2 === 0 ? foliageMat1 : foliageMat2
      );
      puff.position.set(bx * scale, by * scale, bz * scale);
      puff.castShadow = true;
      crown.add(puff);
    });
    tGroup.add(crown);
    tGroup.position.set(x, 0, z);
    scene.add(tGroup);
    treeCrowns.push({ mesh: crown, phase: x + z });
  }

  const frondGeo = trackGeo(new THREE.ConeGeometry(0.46, 2.5, 4));

  function createPalmTree(x: number, z: number, height = 8.4) {
    const pGroup = new THREE.Group();
    const trunk = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.26, height, 8)),
      trunkMat
    );
    trunk.position.y = height / 2;
    trunk.castShadow = true;
    pGroup.add(trunk);

    const fronds = new THREE.Group();
    fronds.position.y = height;
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      const frond = new THREE.Mesh(frondGeo, foliageMat2);
      frond.position.set(
        Math.cos(angle) * 0.98,
        -0.2,
        Math.sin(angle) * 0.98
      );
      frond.rotation.z = -Math.PI / 2.6;
      frond.rotation.y = -angle;
      frond.castShadow = true;
      fronds.add(frond);
    }
    pGroup.add(fronds);
    pGroup.position.set(x, 0, z);
    scene.add(pGroup);
    treeCrowns.push({ mesh: fronds, phase: x * 0.7 });
  }

  createLeafyTree(-13.5, -17, 1.25);
  createLeafyTree(-22, -13, 1.1);
  createLeafyTree(3.5, -20, 1.35);
  createLeafyTree(13.5, -18, 1.5);
  createPalmTree(-17.5, -19, 8.2);
  createPalmTree(18.5, -15, 9.2);

  // --- Distant Rural Brick & Plaster Village Houses ---
  const brickMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x945944, roughness: 0.9 })
  );
  const plasterMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9d4ca, roughness: 0.88 })
  );
  const houseWindowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2b2d30,
      emissive: 0xffb84d,
      emissiveIntensity: 0.0,
      roughness: 0.3,
    })
  );
  const winGeo = trackGeo(new THREE.PlaneGeometry(0.45, 0.55));

  function createVillageHouse(
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    isBrick = true
  ) {
    const hGroup = new THREE.Group();
    const house = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w, h, d)),
      isBrick ? brickMat : plasterMat
    );
    house.position.y = h / 2;
    house.castShadow = true;
    house.receiveShadow = true;
    hGroup.add(house);

    [-w * 0.25, w * 0.25].forEach((wx) => {
      const win = new THREE.Mesh(winGeo, houseWindowMat);
      win.position.set(wx, h * 0.55, d / 2 + 0.01);
      hGroup.add(win);
    });

    hGroup.position.set(x, 0, z);
    scene.add(hGroup);
  }

  createVillageHouse(9.5, -16.5, 4.2, 2.3, 3.2, true);
  createVillageHouse(13.0, -16.2, 3.0, 2.0, 2.8, false);
  createVillageHouse(-19.5, -16.5, 3.8, 1.8, 2.6, true);

  // --- Floating Sunlight Dust / Night Fireflies ---
  const moteCount = 180;
  const moteGeo = trackGeo(new THREE.BufferGeometry());
  const motePositions = new Float32Array(moteCount * 3);
  const moteSeeds: MoteSeed[] = [];

  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (Math.random() - 0.5) * 16;
    motePositions[i * 3 + 1] = 0.4 + Math.random() * 5.2;
    motePositions[i * 3 + 2] = (Math.random() - 0.5) * 16;
    moteSeeds.push({
      speedY: 0.08 + Math.random() * 0.14,
      driftX: Math.random() * Math.PI * 2,
      driftZ: Math.random() * Math.PI * 2,
    });
  }
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
  const moteMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xfff2cc,
      size: 0.055,
      transparent: true,
      opacity: 0.65,
    })
  );
  const dustMotes = new THREE.Points(moteGeo, moteMat);
  scene.add(dustMotes);

  // --- Sky Dome, Starfield, Moon & Day/Night Lighting ---
  const skyGeo = trackGeo(new THREE.SphereGeometry(115, 32, 20));
  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 32;
  skyCanvas.height = 256;
  const sCtx = skyCanvas.getContext("2d")!;
  const skyTex = trackTex(new THREE.CanvasTexture(skyCanvas));

  function updateSkyGradient(
    topColor: string,
    midColor: string,
    horizonColor: string
  ) {
    const grad = sCtx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, topColor);
    grad.addColorStop(0.46, midColor);
    grad.addColorStop(0.54, horizonColor);
    grad.addColorStop(1.0, horizonColor);
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 32, 256);
    skyTex.needsUpdate = true;
  }

  const skyMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: skyTex,
      side: THREE.BackSide,
      fog: false,
    })
  );
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // Night Sky Starfield & Glowing Moon
  const starCount = 900;
  const starGeo = trackGeo(new THREE.BufferGeometry());
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.46;
    const r = 98;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.cos(phi) + 4;
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const starMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xe8f1ff,
      size: 0.42,
      transparent: true,
      opacity: 0.0,
      fog: false,
    })
  );
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  const moonMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf4f7ff,
      fog: false,
      transparent: true,
      opacity: 0.0,
    })
  );
  const moonMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(2.6, 24, 24)),
    moonMat
  );
  moonMesh.position.set(-28, 34, -55);
  scene.add(moonMesh);

  // Primary Lighting Setup
  const hemiLight = new THREE.HemisphereLight(0xfff8eb, 0x736954, 0.78);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffebd1, 1.9);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 48;
  const dShadow = 11.5;
  sunLight.shadow.camera.left = -dShadow;
  sunLight.shadow.camera.right = dShadow;
  sunLight.shadow.camera.top = dShadow;
  sunLight.shadow.camera.bottom = -dShadow;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0xc4dcf7, 0.45);
  rimLight.position.set(-8, 6, -9);
  scene.add(rimLight);

  // --- Architectural Night Uplights & Village Lanterns ---
  const nightLightsGroup = new THREE.Group();
  nightLightsGroup.visible = false;
  scene.add(nightLightsGroup);

  const uplightPositions = [
    {
      pos: [-0.8, 1.95, 1.15] as [number, number, number],
      target: [-0.45, 3.1, -0.25] as [number, number, number],
      intensity: 2.6,
      color: 0xffbe6b,
    },
    {
      pos: [0.55, 1.95, 1.15] as [number, number, number],
      target: [0.25, 3.1, -0.25] as [number, number, number],
      intensity: 2.6,
      color: 0xffbe6b,
    },
    {
      pos: [-0.15, 1.25, 1.65] as [number, number, number],
      target: [-0.15, 1.55, 0.65] as [number, number, number],
      intensity: 1.8,
      color: 0xffc978,
    },
    {
      pos: [2.2, 0.15, 3.4] as [number, number, number],
      target: [1.5, 0.8, 2.3] as [number, number, number],
      intensity: 1.4,
      color: 0xffb35c,
    },
  ];

  const fixtureGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.075, 0.08, 12));
  const fixtureMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262422,
      metalness: 0.8,
      roughness: 0.3,
    })
  );
  const lensGeo = trackGeo(new THREE.CircleGeometry(0.045, 12));
  const lensMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffdf9e }));

  uplightPositions.forEach((cfg) => {
    const fixture = new THREE.Mesh(fixtureGeo, fixtureMat);
    fixture.position.set(cfg.pos[0], cfg.pos[1] - 0.04, cfg.pos[2]);
    nightLightsGroup.add(fixture);

    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.rotation.x = -Math.PI / 2;
    lens.position.set(cfg.pos[0], cfg.pos[1] + 0.002, cfg.pos[2]);
    nightLightsGroup.add(lens);

    // Note: decay = 0 preserves legacy r128 distance-falloff aesthetics in modern Three.js
    const spot = new THREE.SpotLight(
      cfg.color,
      cfg.intensity * 1.4,
      12,
      Math.PI / 4.2,
      0.65,
      0.6
    );
    spot.position.set(...cfg.pos);
    spot.target.position.set(...cfg.target);
    nightLightsGroup.add(spot);
    nightLightsGroup.add(spot.target);
  });

  // Distant Rural Road Warm Street Lantern
  const pole = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.05, 0.07, 4.2, 8)),
    trunkMat
  );
  pole.position.set(8.2, 2.1, -6.5);
  scene.add(pole);

  const lanternBulb = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.14, 10, 10)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xffcf75 }))
  );
  lanternBulb.position.set(8.0, 4.1, -6.5);
  nightLightsGroup.add(lanternBulb);

  const roadLanternLight = new THREE.PointLight(0xffb85c, 2.2, 16, 0.6);
  roadLanternLight.position.set(8.0, 3.9, -6.5);
  nightLightsGroup.add(roadLanternLight);

  function updateSunPosition(azimuthDeg: number, elevationDeg = 38) {
    const azRad = THREE.MathUtils.degToRad(azimuthDeg);
    const elRad = THREE.MathUtils.degToRad(elevationDeg);
    const radius = 20;
    sunLight.position.set(
      radius * Math.cos(elRad) * Math.cos(azRad),
      radius * Math.sin(elRad),
      radius * Math.cos(elRad) * Math.sin(azRad)
    );
  }

  function applyLightingMood(mood: SceneMode) {
    if (mood === "day") {
      updateSkyGradient("#8fb2d4", "#dce2e6", "#eae6dc");
      scene.fog = new THREE.FogExp2(0xe2ddd2, 0.0072);
      sunLight.color.set("#ffebd1");
      sunLight.intensity = 1.9;
      hemiLight.color.set("#fff8eb");
      hemiLight.groundColor.set("#736954");
      hemiLight.intensity = 0.78;
      rimLight.color.set("#c4dcf7");
      rimLight.intensity = 0.45;
      renderer.toneMappingExposure = 1.06;

      nightLightsGroup.visible = false;
      starMat.opacity = 0.0;
      moonMat.opacity = 0.0;
      houseWindowMat.emissiveIntensity = 0.0;

      moteMat.color.set("#fff2cc");
      moteMat.size = 0.055;
      moteMat.opacity = 0.65;
    } else {
      updateSkyGradient("#070b19", "#111b36", "#1b2744");
      scene.fog = new THREE.FogExp2(0x0e1528, 0.011);
      sunLight.color.set("#7ea2e8");
      sunLight.intensity = 0.42;
      hemiLight.color.set("#2b3f70");
      hemiLight.groundColor.set("#141821");
      hemiLight.intensity = 0.38;
      rimLight.color.set("#4c6fb8");
      rimLight.intensity = 0.25;
      renderer.toneMappingExposure = 1.15;

      nightLightsGroup.visible = true;
      starMat.opacity = 0.88;
      moonMat.opacity = 0.92;
      houseWindowMat.emissiveIntensity = 1.65;

      moteMat.color.set("#c8ff70");
      moteMat.size = 0.085;
      moteMat.opacity = 0.92;
    }
  }

  return {
    grassInstanced,
    grassData,
    grassCount,
    treeCrowns,
    dustMotes,
    moteSeeds,
    moteCount,
    roadLanternLight,
    applyLightingMood,
    updateSunPosition,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

