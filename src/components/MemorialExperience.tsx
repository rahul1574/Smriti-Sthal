"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_MONUMENT_COLORS,
  INITIAL_PLAQUE_STATE,
  type CameraPresetKey,
  type MonumentColorsMap,
  type MonumentElementKey,
  type PlaqueKey,
  type PlaqueStateMap,
  type SceneMode,
} from "@/types/memorial";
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
  const [highlightedPlaque, setHighlightedPlaque] = useState<PlaqueKey | null>(
    null
  );
  const [cameraRequest, setCameraRequest] = useState<CameraRequest>({
    key: "hero",
    nonce: 0,
  });

  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setPanelOpen(window.innerWidth >= 768);
    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleToggleMood = useCallback(() => {
    setMood((prev) => (prev === "day" ? "night" : "day"));
  }, []);

  const handleToggleAutoOrbit = useCallback(() => {
    setAutoOrbit((prev) => !prev);
  }, []);

  const handleTogglePanel = useCallback(() => {
    setPanelOpen((prev) => !prev);
  }, []);

  const handleChangePlaqueText = useCallback(
    (key: PlaqueKey, text: string) => {
      setPlaques((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          text,
          // Switch back to text mode automatically if an image was active
          image: null,
          imagePreviewUrl: null,
        },
      }));
    },
    []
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

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden bg-[#1a1815]">
      <MonumentCanvas
        mood={mood}
        sunAngle={sunAngle}
        autoOrbit={autoOrbit}
        plaques={plaques}
        elementColors={elementColors}
        cameraRequest={cameraRequest}
        onPlaqueSelect={handlePlaqueSelect}
      />

      <TopBar
        mood={mood}
        autoOrbit={autoOrbit}
        panelOpen={panelOpen}
        onToggleMood={handleToggleMood}
        onToggleAutoOrbit={handleToggleAutoOrbit}
        onTogglePanel={handleTogglePanel}
      />

      <SettingsPanel
        open={panelOpen}
        mood={mood}
        sunAngle={sunAngle}
        plaques={plaques}
        elementColors={elementColors}
        highlightedPlaque={highlightedPlaque}
        onClose={() => setPanelOpen(false)}
        onSelectMood={setMood}
        onChangeSunAngle={setSunAngle}
        onChangePlaqueText={handleChangePlaqueText}
        onUploadPlaqueImage={handleUploadPlaqueImage}
        onRemovePlaqueImage={handleRemovePlaqueImage}
        onTogglePhotoFit={handleTogglePhotoFit}
        onChangeElementColor={handleChangeElementColor}
        onResetElementColor={handleResetElementColor}
        onResetAllColors={handleResetAllColors}
        onApplyColorPreset={handleApplyColorPreset}
      />

      <CameraDock
        activeCam={cameraRequest.key}
        onSelectCam={handleSelectCam}
      />
    </main>
  );
}

