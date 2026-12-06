"use client";

import type { SceneMode } from "@/types/memorial";

interface TopBarProps {
  mood: SceneMode;
  autoOrbit: boolean;
  panelOpen: boolean;
  onToggleMood: () => void;
  onToggleAutoOrbit: () => void;
  onTogglePanel: () => void;
}

export default function TopBar({
  mood,
  autoOrbit,
  panelOpen,
  onToggleMood,
  onToggleAutoOrbit,
  onTogglePanel,
}: TopBarProps) {
  const isDay = mood === "day";

  return (
    <header className="fixed top-0 inset-x-0 z-20 p-2.5 sm:p-4 pt-[max(0.625rem,env(safe-area-inset-top))] pointer-events-none flex items-start justify-between gap-2">
      {/* Top Header / Title Badge */}
      <div className="glass-panel rounded-xl sm:rounded-2xl px-3 py-2 sm:px-4 sm:py-3 text-white min-w-0 max-w-[48vw] sm:max-w-sm">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
          <h1 className="text-xs sm:text-base font-semibold tracking-wide text-stone-100 truncate">
            Smriti Sthal
          </h1>
        </div>
        <p className="hidden md:block text-xs text-stone-300 mt-1 leading-relaxed">
          Click any plaque to customize • Drag to orbit • Scroll to zoom
        </p>
        <p className="md:hidden text-[10px] text-stone-300/90 mt-0.5 truncate">
          Tap plaque • Drag • Pinch
        </p>
      </div>

      {/* Toggle Controls Buttons */}
      <div className="pointer-events-auto shrink-0 flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onToggleMood}
          aria-label={isDay ? "Switch to Night View" : "Switch to Day View"}
          className={`glass-panel btn-pill rounded-full px-2.5 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-medium border flex items-center gap-1.5 sm:gap-2 shadow-lg cursor-pointer ${
            isDay
              ? "text-indigo-200 border-indigo-400/40"
              : "text-amber-200 border-amber-400/40"
          }`}
        >
          <span>{isDay ? "🌙" : "☀️"}</span>
          <span className="sm:hidden">{isDay ? "Night" : "Day"}</span>
          <span className="hidden sm:inline">
            {isDay ? "Night View" : "Day View"}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleAutoOrbit}
          aria-pressed={autoOrbit}
          aria-label={`Auto-Orbit: ${autoOrbit ? "ON" : "OFF"}`}
          className={`glass-panel btn-pill rounded-full px-2.5 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-medium border flex items-center gap-1.5 sm:gap-2 shadow-lg cursor-pointer ${
            autoOrbit
              ? "text-amber-200 border-amber-400/80 bg-amber-500/20"
              : "text-amber-300 border-amber-400/40"
          }`}
        >
          <svg
            className="w-4 h-4 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          <span className="hidden sm:inline">
            Auto-Orbit: {autoOrbit ? "ON" : "OFF"}
          </span>
          <span className="sm:hidden">{autoOrbit ? "ON" : "Orbit"}</span>
        </button>

        <button
          type="button"
          onClick={onTogglePanel}
          aria-expanded={panelOpen}
          aria-label="Customize Scene"
          className={`glass-panel btn-pill rounded-full p-2 sm:p-2.5 border cursor-pointer transition ${
            panelOpen
              ? "text-amber-200 border-amber-400/60"
              : "text-stone-200 hover:text-white border-white/15"
          }`}
          title="Customize Scene"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
            />
          </svg>
        </button>
      </div>
    </header>
  );
}
