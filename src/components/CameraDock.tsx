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
      className="fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] sm:bottom-5 left-1/2 -translate-x-1/2 z-10 max-w-[calc(100vw-1.5rem)]"
    >
      <div className="flex items-center gap-1 sm:gap-1.5 p-1.5 rounded-full bg-stone-950/85 backdrop-blur-2xl ring-1 ring-white/12 shadow-[0_16px_40px_-8px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.1)] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {/* Subtle Camera Indicator */}
        <div
          aria-hidden="true"
          className="hidden sm:flex items-center justify-center pl-2.5 pr-1 text-stone-400 shrink-0"
        >
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
        </div>

        {PRESET_ORDER.map((key) => {
          const preset = CAMERA_PRESETS[key];
          const isActive = activeCam === key;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectCam(key)}
              aria-pressed={isActive}
              className={`px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200 active:scale-95 ${isActive
                  ? "bg-gradient-to-b from-amber-400/25 to-amber-500/15 text-amber-200 ring-1 ring-amber-400/60 shadow-[0_0_16px_-3px_rgba(251,191,36,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)]"
                  : "text-stone-400 hover:text-stone-100 hover:bg-white/[0.07]"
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