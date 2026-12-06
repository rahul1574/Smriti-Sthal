"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  CAMERA_PRESETS,
  MONUMENT_ELEMENT_LIST,
  type CameraPresetKey,
  type MonumentColorsMap,
  type MonumentElementKey,
  type OrnamentState,
  type PlaqueKey,
  type PlaqueStateMap,
  type SceneMode,
} from "@/types/memorial";
import { createGraniteTextures } from "@/lib/three/textures";
import { buildMonument, type MonumentBuildResult } from "@/lib/three/monument";
import {
  buildEnvironment,
  type EnvironmentBuildResult,
} from "@/lib/three/environment";

export interface CameraRequest {
  key: CameraPresetKey;
  nonce: number;
}

interface MonumentCanvasProps {
  mood: SceneMode;
  sunAngle: number;
  autoOrbit: boolean;
  plaques: PlaqueStateMap;
  elementColors: MonumentColorsMap;
  ornaments: OrnamentState;
  cameraRequest: CameraRequest;
  onPlaqueSelect: (key: PlaqueKey) => void;
  onRegisterSnapshot?: (fn: (() => string | null) | null) => void;
}

interface CameraTransition {
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  startTarget: THREE.Vector3;
  endTarget: THREE.Vector3;
  progress: number;
}

export default function MonumentCanvas({
  mood,
  sunAngle,
  autoOrbit,
  plaques,
  elementColors,
  ornaments,
  cameraRequest,
  onPlaqueSelect,
  onRegisterSnapshot,
}: MonumentCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const envRef = useRef<EnvironmentBuildResult | null>(null);
  const monumentRef = useRef<MonumentBuildResult | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const moodRef = useRef<SceneMode>(mood);
  const latestSunAngleRef = useRef<number>(sunAngle);
  const autoOrbitRef = useRef<boolean>(autoOrbit);
  const camTransitionRef = useRef<CameraTransition | null>(null);
  const onPlaqueSelectRef = useRef(onPlaqueSelect);
  const onRegisterSnapshotRef = useRef(onRegisterSnapshot);
  const prevPlaquesRef = useRef<PlaqueStateMap | null>(null);
  const latestPlaquesRef = useRef<PlaqueStateMap>(plaques);
  const prevColorsRef = useRef<MonumentColorsMap | null>(null);
  const latestColorsRef = useRef<MonumentColorsMap>(elementColors);
  const latestOrnamentsRef = useRef<OrnamentState>(ornaments);
  const colorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingColorKeysRef = useRef<Set<MonumentElementKey>>(new Set());

  useEffect(() => {
    onPlaqueSelectRef.current = onPlaqueSelect;
  }, [onPlaqueSelect]);

  useEffect(() => {
    onRegisterSnapshotRef.current = onRegisterSnapshot;
  }, [onRegisterSnapshot]);

  useEffect(() => {
    latestPlaquesRef.current = plaques;
  }, [plaques]);

  useEffect(() => {
    latestOrnamentsRef.current = ornaments;
  }, [ornaments]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const pendingColorKeys = pendingColorKeysRef.current;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const getResponsiveFov = (aspect: number) =>
      aspect < 1
        ? Math.min(58, 38 / Math.pow(Math.max(aspect, 0.35), 0.42))
        : 38;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xe2ddd2, 0.0072);

    const initialAspect = width / Math.max(height, 1);
    const camera = new THREE.PerspectiveCamera(
      getResponsiveFov(initialAspect),
      initialAspect,
      0.1,
      260
    );
    camera.position.copy(CAMERA_PRESETS.hero.pos);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(CAMERA_PRESETS.hero.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.maxPolarAngle = Math.PI / 2 - 0.025;
    controls.minDistance = 2.6;
    controls.maxDistance = 36;
    controls.autoRotate = autoOrbitRef.current;
    controls.autoRotateSpeed = 0.65;
    controlsRef.current = controls;

    const handleControlStart = () => {
      controls.autoRotate = false;
    };
    const handleControlEnd = () => {
      controls.autoRotate = autoOrbitRef.current;
    };
    controls.addEventListener("start", handleControlStart);
    controls.addEventListener("end", handleControlEnd);

    const granite = createGraniteTextures();
    const monument = buildMonument(granite);
    scene.add(monument.monumentGroup);
    monumentRef.current = monument;

    const env = buildEnvironment(scene, renderer);
    envRef.current = env;

    env.updateSunPosition(
      latestSunAngleRef.current,
      moodRef.current === "sunset" ? 16 : 38
    );
    env.applyLightingMood(moodRef.current);
    monument.setWetness(moodRef.current === "monsoon");
    monument.setOrnaments(latestOrnamentsRef.current);

    onRegisterSnapshotRef.current?.(() => {
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL("image/png");
    });

    // Sync initial plaques & element colors & refresh once Google Fonts finish loading
    const keys: PlaqueKey[] = ["name1", "name2", "photo"];
    keys.forEach((k) => {
      monument.refreshPlaque(k, latestPlaquesRef.current[k]);
    });
    prevPlaquesRef.current = {
      name1: { ...latestPlaquesRef.current.name1 },
      name2: { ...latestPlaquesRef.current.name2 },
      photo: { ...latestPlaquesRef.current.photo },
    };

    MONUMENT_ELEMENT_LIST.forEach(({ key }) => {
      monument.setElementColor(
        key,
        latestColorsRef.current[key],
        latestPlaquesRef.current
      );
    });
    prevColorsRef.current = { ...latestColorsRef.current };

    let disposed = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (disposed || !monumentRef.current) return;
        keys.forEach((k) => {
          const item = latestPlaquesRef.current[k];
          if (!item.image) {
            monumentRef.current?.refreshPlaque(k, item);
          }
        });
      });
    }

    // Raycasting on 3D plaques
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const moveDist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      if (moveDist > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const { name1, name2, photo } = monument.plaqueMeshes;
      const hits = raycaster.intersectObjects([name1, name2, photo]);
      if (hits.length > 0) {
        const hitMesh = hits[0].object;
        let targetKey: PlaqueKey = "photo";
        if (hitMesh === name1) targetKey = "name1";
        else if (hitMesh === name2) targetKey = "name2";
        onPlaqueSelectRef.current(targetKey);
      }
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;
      const aspect = w / h;
      camera.aspect = aspect;
      camera.fov = getResponsiveFov(aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);
    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(handleResize)
        : null;
    resizeObserver?.observe(container);

    const clock = new THREE.Clock();
    const dummy = new THREE.Object3D();
    let animFrameId = 0;

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const camTransition = camTransitionRef.current;
      if (camTransition) {
        camTransition.progress += delta * 1.6;
        const t = Math.min(camTransition.progress, 1);
        const ease =
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        camera.position.lerpVectors(
          camTransition.startPos,
          camTransition.endPos,
          ease
        );
        controls.target.lerpVectors(
          camTransition.startTarget,
          camTransition.endTarget,
          ease
        );

        if (t >= 1) camTransitionRef.current = null;
      }

      // Gentle wind sway on hanging metal chains
      for (let i = 0; i < monument.animatedChains.length; i++) {
        const c = monument.animatedChains[i];
        const swayAngle = Math.sin(elapsed * c.speed + c.phase) * 0.042;
        c.pivot.setRotationFromAxisAngle(c.axis, swayAngle);
      }

      // Breeze wave across field grass blades
      for (let i = 0; i < env.grassCount; i++) {
        const g = env.grassData[i];
        const wind = Math.sin(elapsed * 2.1 + g.phase) * 0.14;
        dummy.position.set(g.x, 0, g.z);
        dummy.rotation.set(wind, g.rotY, wind * 0.6);
        dummy.scale.set(g.scaleX, g.scaleY, g.scaleZ);
        dummy.updateMatrix();
        env.grassInstanced.setMatrixAt(i, dummy.matrix);
      }
      env.grassInstanced.instanceMatrix.needsUpdate = true;

      // Subtle tree crown wind sway
      for (let i = 0; i < env.treeCrowns.length; i++) {
        const tc = env.treeCrowns[i];
        tc.mesh.rotation.z = Math.sin(elapsed * 1.1 + tc.phase) * 0.025;
        tc.mesh.rotation.x = Math.cos(elapsed * 0.9 + tc.phase) * 0.02;
      }

      // Floating sunlit dust motes / glowing night fireflies
      const posAttr = env.dustMotes.geometry.attributes
        .position as THREE.BufferAttribute;
      for (let i = 0; i < env.moteCount; i++) {
        const seed = env.moteSeeds[i];
        let y = posAttr.getY(i) + seed.speedY * delta;
        if (y > 5.6) y = 0.35;
        const x =
          posAttr.getX(i) + Math.sin(elapsed * 0.7 + seed.driftX) * 0.14 * delta;
        const z =
          posAttr.getZ(i) + Math.cos(elapsed * 0.6 + seed.driftZ) * 0.14 * delta;
        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;

      // Subtle warm flicker on night road lantern
      if (moodRef.current === "night") {
        env.roadLanternLight.intensity = 2.1 + Math.sin(elapsed * 7.0) * 0.15;
      }

      monument.updateOrnaments(delta, elapsed);
      env.updateWeather(delta, moodRef.current);

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      onRegisterSnapshotRef.current?.(null);
      if (colorTimerRef.current) {
        clearTimeout(colorTimerRef.current);
        colorTimerRef.current = null;
      }
      pendingColorKeys.clear();
      cancelAnimationFrame(animFrameId);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      controls.removeEventListener("start", handleControlStart);
      controls.removeEventListener("end", handleControlEnd);
      controls.dispose();
      monument.dispose();
      env.dispose();
      granite.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      envRef.current = null;
      monumentRef.current = null;
      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, []);

  // Sync lighting mood & wetness
  useEffect(() => {
    moodRef.current = mood;
    envRef.current?.applyLightingMood(mood);
    envRef.current?.updateSunPosition(
      latestSunAngleRef.current,
      mood === "sunset" ? 16 : 38
    );
    monumentRef.current?.setWetness(mood === "monsoon");
  }, [mood]);

  // Sync sun / moon azimuth angle
  useEffect(() => {
    latestSunAngleRef.current = sunAngle;
    envRef.current?.updateSunPosition(
      sunAngle,
      moodRef.current === "sunset" ? 16 : 38
    );
  }, [sunAngle]);

  // Sync 3D ornaments (garlands, diyas, incense)
  useEffect(() => {
    monumentRef.current?.setOrnaments(ornaments);
  }, [ornaments]);

  // Sync auto-orbit preference
  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoOrbit;
    }
  }, [autoOrbit]);

  // Sync plaque textures when individual plaque state changes
  useEffect(() => {
    const monument = monumentRef.current;
    if (!monument) return;

    const prev = prevPlaquesRef.current;
    const keys: PlaqueKey[] = ["name1", "name2", "photo"];
    keys.forEach((key) => {
      const currItem = plaques[key];
      const prevItem = prev?.[key];
      if (
        !prevItem ||
        prevItem.text !== currItem.text ||
        prevItem.dates !== currItem.dates ||
        prevItem.epitaph !== currItem.epitaph ||
        prevItem.font !== currItem.font ||
        prevItem.image !== currItem.image ||
        prevItem.fit !== currItem.fit
      ) {
        monument.refreshPlaque(key, currItem);
      }
    });

    prevPlaquesRef.current = {
      name1: { ...plaques.name1 },
      name2: { ...plaques.name2 },
      photo: { ...plaques.photo },
    };
  }, [plaques]);

  // Sync per-element monument colors (instant for metals, coalesced for procedural granite)
  useEffect(() => {
    latestColorsRef.current = elementColors;
    const monument = monumentRef.current;
    if (!monument) return;

    const prev = prevColorsRef.current;
    let hasCanvasPending = false;

    MONUMENT_ELEMENT_LIST.forEach(({ key }) => {
      const nextColor = elementColors[key];
      if (prev && prev[key] === nextColor) return;

      if (key === "bollards" || key === "chains") {
        monument.setElementColor(key, nextColor, latestPlaquesRef.current);
      } else {
        pendingColorKeysRef.current.add(key);
        hasCanvasPending = true;
      }
    });

    prevColorsRef.current = { ...elementColors };

    if (hasCanvasPending && !colorTimerRef.current) {
      colorTimerRef.current = setTimeout(() => {
        colorTimerRef.current = null;
        const currentMonument = monumentRef.current;
        if (!currentMonument) return;
        const keysToApply = Array.from(pendingColorKeysRef.current);
        pendingColorKeysRef.current.clear();
        keysToApply.forEach((key) => {
          currentMonument.setElementColor(
            key,
            latestColorsRef.current[key],
            latestPlaquesRef.current
          );
        });
      }, 35);
    }
  }, [elementColors]);

  // Smooth camera preset transitions
  useEffect(() => {
    if (cameraRequest.nonce === 0) return;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    const preset = CAMERA_PRESETS[cameraRequest.key];
    if (preset) {
      camTransitionRef.current = {
        startPos: camera.position.clone(),
        endPos: preset.pos.clone(),
        startTarget: controls.target.clone(),
        endTarget: preset.target.clone(),
        progress: 0,
      };
    }
  }, [cameraRequest]);

  return (
    <div
      ref={containerRef}
      id="canvas-container"
      className="w-full h-full block relative"
    />
  );
}

