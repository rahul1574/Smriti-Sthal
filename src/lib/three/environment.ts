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
  updateWeather: (delta: number, mood: SceneMode) => void;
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

  // --- Concrete Village Bench ---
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

  // --- Monsoon Rain Streak System ---
  const rainCount = 1400;
  const rainPositions = new Float32Array(rainCount * 6);
  const rainSpeeds = new Float32Array(rainCount);
  for (let i = 0; i < rainCount; i++) {
    const rx = (Math.random() - 0.5) * 32;
    const ry = Math.random() * 14 + 0.5;
    const rz = (Math.random() - 0.5) * 32;
    const len = 0.42 + Math.random() * 0.25;
    rainPositions[i * 6] = rx;
    rainPositions[i * 6 + 1] = ry;
    rainPositions[i * 6 + 2] = rz;
    rainPositions[i * 6 + 3] = rx - 0.08;
    rainPositions[i * 6 + 4] = ry - len;
    rainPositions[i * 6 + 5] = rz + 0.03;
    rainSpeeds[i] = 14 + Math.random() * 6;
  }
  const rainGeo = trackGeo(new THREE.BufferGeometry());
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0xc8daf0,
      transparent: true,
      opacity: 0.38,
    })
  );
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.visible = false;
  scene.add(rainLines);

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
    // Reset ground wetness defaults
    groundMat.roughness = 0.92;
    groundMat.color.setHex(0xffffff);
    rainLines.visible = false;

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
    } else if (mood === "sunset") {
      updateSkyGradient("#2f264f", "#c9694b", "#f2b26b");
      scene.fog = new THREE.FogExp2(0xd99b70, 0.0095);
      sunLight.color.set("#ff9b42");
      sunLight.intensity = 2.15;
      hemiLight.color.set("#ffd1a6");
      hemiLight.groundColor.set("#594338");
      hemiLight.intensity = 0.62;
      rimLight.color.set("#ffbe85");
      rimLight.intensity = 0.55;
      renderer.toneMappingExposure = 1.05;

      nightLightsGroup.visible = false;
      starMat.opacity = 0.14;
      moonMat.opacity = 0.0;
      houseWindowMat.emissiveIntensity = 0.75;

      moteMat.color.set("#ffd98e");
      moteMat.size = 0.065;
      moteMat.opacity = 0.78;
    } else if (mood === "overcast") {
      updateSkyGradient("#6e7885", "#9ea7b2", "#c2c8cf");
      scene.fog = new THREE.FogExp2(0xb8bfc7, 0.011);
      sunLight.color.set("#edf2f7");
      sunLight.intensity = 0.72;
      hemiLight.color.set("#dce4ed");
      hemiLight.groundColor.set("#6b6b64");
      hemiLight.intensity = 1.05;
      rimLight.color.set("#cbd5e1");
      rimLight.intensity = 0.35;
      renderer.toneMappingExposure = 1.0;

      nightLightsGroup.visible = false;
      starMat.opacity = 0.0;
      moonMat.opacity = 0.0;
      houseWindowMat.emissiveIntensity = 0.0;

      moteMat.color.set("#e2e8f0");
      moteMat.size = 0.04;
      moteMat.opacity = 0.25;
    } else if (mood === "monsoon") {
      updateSkyGradient("#283240", "#445263", "#5f6e80");
      scene.fog = new THREE.FogExp2(0x526070, 0.016);
      sunLight.color.set("#b8cde0");
      sunLight.intensity = 0.58;
      hemiLight.color.set("#9cb0c7");
      hemiLight.groundColor.set("#3f453d");
      hemiLight.intensity = 0.92;
      rimLight.color.set("#8da9c4");
      rimLight.intensity = 0.42;
      renderer.toneMappingExposure = 0.98;

      groundMat.roughness = 0.32;
      groundMat.color.setHex(0xbcc4c9);
      rainLines.visible = true;

      nightLightsGroup.visible = true;
      starMat.opacity = 0.0;
      moonMat.opacity = 0.0;
      houseWindowMat.emissiveIntensity = 1.1;

      moteMat.opacity = 0.0;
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

  function updateWeather(delta: number, mood: SceneMode) {
    if (mood !== "monsoon") return;
    const posAttr = rainGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < rainCount; i++) {
      const speed = rainSpeeds[i];
      const dy = speed * delta;
      const dx = -speed * 0.14 * delta;
      let y1 = posAttr.getY(i * 2) - dy;
      let y2 = posAttr.getY(i * 2 + 1) - dy;
      let x1 = posAttr.getX(i * 2) + dx;
      let x2 = posAttr.getX(i * 2 + 1) + dx;

      if (y1 < 0) {
        const len = y1 - y2;
        x1 = (Math.random() - 0.5) * 32;
        y1 = 13.5 + Math.random() * 2;
        x2 = x1 - 0.08;
        y2 = y1 - len;
      }
      posAttr.setXY(i * 2, x1, y1);
      posAttr.setXY(i * 2 + 1, x2, y2);
    }
    posAttr.needsUpdate = true;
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
    updateWeather,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

