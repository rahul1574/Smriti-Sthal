"use client";

import { CAMERA_PRESETS, type CameraPresetKey } from "@/types/memorial";

interface CameraDockProps {
  activeCam: CameraPresetKey;
  onSelectCam: (key: CameraPresetKey) => void;
}

const PRESET_ORDER: CameraPresetKey[] = ["hero", "front", "plaques", "aerial"];

export default function CameraDock({
  activeCam,
  onSelectCam,
}: CameraDockProps) {
  return (
    <nav
      aria-label="Camera Presets"
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:bottom-4 left-1/2 -translate-x-1/2 z-10 max-w-[calc(100vw-1rem)] sm:max-w-[95vw]"
    >
      <div className="glass-panel rounded-full p-1 sm:p-1.5 flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar">
        {PRESET_ORDER.map((key) => {
          const preset = CAMERA_PRESETS[key];
          const isActive = activeCam === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectCam(key)}
              className={`btn-pill px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap cursor-pointer shrink-0 ${
                isActive
                  ? "bg-amber-400/25 text-amber-200 border border-amber-400/40"
                  : "text-stone-300 hover:text-white hover:bg-white/10"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
