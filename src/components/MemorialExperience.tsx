"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_MONUMENT_COLORS,
  INITIAL_ORNAMENT_STATE,
  INITIAL_PLAQUE_STATE,
  type CameraPresetKey,
  type MonumentColorsMap,
  type MonumentElementKey,
  type OrnamentState,
  type PlaqueFontKey,
  type PlaqueKey,
  type PlaqueStateMap,
  type SceneMode,
} from "@/types/memorial";
import {
  decodeDesignFromUrlParam,
  encodeDesignToUrlParam,
  loadDesignFromLocalStorage,
  saveDesignToLocalStorage,
  serializeDesign,
} from "@/lib/shareState";
import MonumentCanvas, { type CameraRequest } from "./MonumentCanvas";
import TopBar from "./TopBar";
import SettingsPanel from "./SettingsPanel";
import CameraDock from "./CameraDock";

export default function MemorialExperience() {
  const [mood, setMood] = useState<SceneMode>("day");
  const [sunAngle, setSunAngle] = useState<number>(48);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(false);
  const [panelOpen, setPanelOpen] = useState<boolean>(false);
  const [plaques, setPlaques] = useState<PlaqueStateMap>(INITIAL_PLAQUE_STATE);
  const [elementColors, setElementColors] = useState<MonumentColorsMap>(
    DEFAULT_MONUMENT_COLORS
  );
  const [ornaments, setOrnaments] = useState<OrnamentState>(
    INITIAL_ORNAMENT_STATE
  );
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [highlightedPlaque, setHighlightedPlaque] = useState<PlaqueKey | null>(
    null
  );
  const [cameraRequest, setCameraRequest] = useState<CameraRequest>({
    key: "hero",
    nonce: 0,
  });

  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const snapshotFnRef = useRef<(() => string | null) | null>(null);
  const hydratedRef = useRef<boolean>(false);

  useEffect(() => {
    setPanelOpen(window.innerWidth >= 768);

    const params = new URLSearchParams(window.location.search);
    const urlParam = params.get("design");
    const restored =
      (urlParam ? decodeDesignFromUrlParam(urlParam) : null) ||
      loadDesignFromLocalStorage();

    if (restored) {
      setMood(restored.mood);
      setSunAngle(restored.sunAngle);
      setOrnaments(restored.ornaments);
      setElementColors(restored.elementColors);
      setPlaques(restored.plaques);
      if (restored.camera !== "hero") {
        setCameraRequest({ key: restored.camera, nonce: 1 });
      }
    }
    hydratedRef.current = true;

    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Auto-save design to localStorage after initial hydration
  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = setTimeout(() => {
      const payload = serializeDesign({
        mood,
        sunAngle,
        camera: cameraRequest.key,
        ornaments,
        elementColors,
        plaques,
      });
      saveDesignToLocalStorage(payload);
    }, 300);
    return () => clearTimeout(timer);
  }, [mood, sunAngle, cameraRequest.key, ornaments, elementColors, plaques]);

  const handleToggleMood = useCallback(() => {
    setMood((prev) => (prev === "night" ? "day" : "night"));
  }, []);

  const handleToggleAutoOrbit = useCallback(() => {
    setAutoOrbit((prev) => !prev);
  }, []);

  const handleTogglePanel = useCallback(() => {
    setPanelOpen((prev) => !prev);
  }, []);

  const updatePlaqueField = useCallback(
    (
      key: PlaqueKey,
      patch: Partial<PlaqueStateMap[PlaqueKey]>,
      clearImage = false
    ) => {
      setPlaques((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          ...patch,
          ...(clearImage ? { image: null, imagePreviewUrl: null } : {}),
        },
      }));
    },
    []
  );

  const handleChangePlaqueText = useCallback(
    (key: PlaqueKey, text: string) => {
      updatePlaqueField(key, { text }, true);
    },
    [updatePlaqueField]
  );

  const handleChangePlaqueDates = useCallback(
    (key: PlaqueKey, dates: string) => {
      updatePlaqueField(key, { dates }, true);
    },
    [updatePlaqueField]
  );

  const handleChangePlaqueEpitaph = useCallback(
    (key: PlaqueKey, epitaph: string) => {
      updatePlaqueField(key, { epitaph }, true);
    },
    [updatePlaqueField]
  );

  const handleChangePlaqueFont = useCallback(
    (key: PlaqueKey, font: PlaqueFontKey) => {
      updatePlaqueField(key, { font });
    },
    [updatePlaqueField]
  );

  const handleUploadPlaqueImage = useCallback((key: PlaqueKey, file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl !== "string") return;
      const img = new Image();
      img.onload = () => {
        setPlaques((prev) => ({
          ...prev,
          [key]: {
            ...prev[key],
            image: img,
            imagePreviewUrl: dataUrl,
          },
        }));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleRemovePlaqueImage = useCallback((key: PlaqueKey) => {
    setPlaques((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        image: null,
        imagePreviewUrl: null,
      },
    }));
  }, []);

  const handleTogglePhotoFit = useCallback(() => {
    setPlaques((prev) => ({
      ...prev,
      photo: {
        ...prev.photo,
        fit: prev.photo.fit === "cover" ? "contain" : "cover",
      },
    }));
  }, []);

  const handleToggleOrnament = useCallback((key: keyof OrnamentState) => {
    setOrnaments((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }, []);

  const handleChangeElementColor = useCallback(
    (key: MonumentElementKey, color: string) => {
      setElementColors((prev) => ({
        ...prev,
        [key]: color,
      }));
    },
    []
  );

  const handleResetElementColor = useCallback((key: MonumentElementKey) => {
    setElementColors((prev) => ({
      ...prev,
      [key]: DEFAULT_MONUMENT_COLORS[key],
    }));
  }, []);

  const handleResetAllColors = useCallback(() => {
    setElementColors({ ...DEFAULT_MONUMENT_COLORS });
  }, []);

  const handleApplyColorPreset = useCallback((colors: MonumentColorsMap) => {
    setElementColors({ ...colors });
  }, []);

  const handlePlaqueSelect = useCallback((key: PlaqueKey) => {
    setPanelOpen(true);
    setHighlightedPlaque(key);
    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedPlaque(null);
    }, 2200);
  }, []);

  const handleSelectCam = useCallback((key: CameraPresetKey) => {
    setCameraRequest((prev) => ({
      key,
      nonce: prev.nonce + 1,
    }));
  }, []);

  const handleRegisterSnapshot = useCallback(
    (fn: (() => string | null) | null) => {
      snapshotFnRef.current = fn;
    },
    []
  );

  const handleDownloadSnapshot = useCallback(() => {
    const dataUrl = snapshotFnRef.current?.();
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.download = `smriti-sthal-${mood}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [mood]);

  const handleCopyShareLink = useCallback(() => {
    const payload = serializeDesign({
      mood,
      sunAngle,
      camera: cameraRequest.key,
      ornaments,
      elementColors,
      plaques,
    });
    const encoded = encodeDesignToUrlParam(payload);
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set("design", encoded);

    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopiedLink(true);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => {
      setCopiedLink(false);
    }, 2200);
  }, [mood, sunAngle, cameraRequest.key, ornaments, elementColors, plaques]);

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden bg-[#1a1815]">
      <MonumentCanvas
        mood={mood}
        sunAngle={sunAngle}
        autoOrbit={autoOrbit}
        plaques={plaques}
        elementColors={elementColors}
        ornaments={ornaments}
        cameraRequest={cameraRequest}
        onPlaqueSelect={handlePlaqueSelect}
        onRegisterSnapshot={handleRegisterSnapshot}
      />

      <TopBar
        mood={mood}
        autoOrbit={autoOrbit}
        panelOpen={panelOpen}
        copiedLink={copiedLink}
        onToggleMood={handleToggleMood}
        onToggleAutoOrbit={handleToggleAutoOrbit}
        onTogglePanel={handleTogglePanel}
        onDownloadSnapshot={handleDownloadSnapshot}
        onCopyShareLink={handleCopyShareLink}
      />

      <SettingsPanel
        open={panelOpen}
        mood={mood}
        sunAngle={sunAngle}
        plaques={plaques}
        elementColors={elementColors}
        ornaments={ornaments}
        copiedLink={copiedLink}
        highlightedPlaque={highlightedPlaque}
        onClose={() => setPanelOpen(false)}
        onSelectMood={setMood}
        onChangeSunAngle={setSunAngle}
        onChangePlaqueText={handleChangePlaqueText}
        onChangePlaqueDates={handleChangePlaqueDates}
        onChangePlaqueEpitaph={handleChangePlaqueEpitaph}
        onChangePlaqueFont={handleChangePlaqueFont}
        onUploadPlaqueImage={handleUploadPlaqueImage}
        onRemovePlaqueImage={handleRemovePlaqueImage}
        onTogglePhotoFit={handleTogglePhotoFit}
        onToggleOrnament={handleToggleOrnament}
        onChangeElementColor={handleChangeElementColor}
        onResetElementColor={handleResetElementColor}
        onResetAllColors={handleResetAllColors}
        onApplyColorPreset={handleApplyColorPreset}
        onDownloadSnapshot={handleDownloadSnapshot}
        onCopyShareLink={handleCopyShareLink}
      />

      <CameraDock
        activeCam={cameraRequest.key}
        onSelectCam={handleSelectCam}
      />
    </main>
  );
}
