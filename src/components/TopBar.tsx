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

  const basePillClasses =
    "bg-stone-950/85 backdrop-blur-2xl shadow-[0_12px_32px_-8px_rgba(0,0,0,0.75),inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-all duration-200 active:scale-95 cursor-pointer flex items-center justify-center";

  return (
    <header className="fixed top-0 inset-x-0 z-20 p-3 sm:p-4 sm:px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pointer-events-none flex items-center justify-end">
      {/* Floating Control Cluster */}
      <nav
        aria-label="Scene Controls"
        className="pointer-events-auto flex items-center gap-2"
      >
        {/* Day / Night Toggle */}
        <button
          type="button"
          onClick={onToggleMood}
          aria-label={isDay ? "Switch to Night View" : "Switch to Day View"}
          className={`${basePillClasses} rounded-full px-3 py-2 sm:px-4 sm:py-2 text-xs font-semibold tracking-wide gap-1.5 sm:gap-2 ring-1 ${isDay
              ? "text-indigo-200 ring-indigo-400/30 hover:bg-indigo-950/60 hover:ring-indigo-400/50"
              : "text-amber-200 ring-amber-400/35 hover:bg-amber-950/50 hover:ring-amber-400/60"
            }`}
        >
          <span aria-hidden="true" className="text-sm leading-none">
            {isDay ? "🌙" : "☀️"}
          </span>
          <span className="sm:hidden">{isDay ? "Night" : "Day"}</span>
          <span className="hidden sm:inline">
            {isDay ? "Night View" : "Day View"}
          </span>
        </button>

        {/* Auto-Orbit Toggle */}
        <button
          type="button"
          onClick={onToggleAutoOrbit}
          aria-pressed={autoOrbit}
          aria-label={`Auto-Orbit: ${autoOrbit ? "ON" : "OFF"}`}
          className={`${basePillClasses} rounded-full px-3 py-2 sm:px-4 sm:py-2 text-xs font-semibold tracking-wide gap-1.5 sm:gap-2 ring-1 ${autoOrbit
              ? "bg-gradient-to-b from-amber-500/25 to-stone-950/90 text-amber-200 ring-amber-400/65 shadow-[0_0_20px_-4px_rgba(251,191,36,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)]"
              : "text-stone-300 ring-white/12 hover:text-stone-100 hover:bg-stone-900/90 hover:ring-white/25"
            }`}
        >
          <svg
            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-500 ${autoOrbit ? "text-amber-300 animate-[spin_8s_linear_infinite]" : "text-stone-400"
              }`}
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
            Orbit: {autoOrbit ? "On" : "Off"}
          </span>
          <span className="sm:hidden">Orbit</span>
          <span
            aria-hidden="true"
            className={`w-1.5 h-1.5 rounded-full transition-colors ${autoOrbit ? "bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.9)]" : "bg-stone-600"
              }`}
          />
        </button>

        {/* Customize Panel Toggle */}
        <button
          type="button"
          onClick={onTogglePanel}
          aria-expanded={panelOpen}
          aria-controls="settings-panel"
          aria-label="Customize Monument"
          title="Customize Monument"
          className={`${basePillClasses} rounded-full p-2 sm:px-3.5 sm:py-2 text-xs font-semibold tracking-wide gap-2 ring-1 ${panelOpen
              ? "bg-gradient-to-b from-amber-500/25 to-stone-950/90 text-amber-200 ring-amber-400/65 shadow-[0_0_20px_-4px_rgba(251,191,36,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)]"
              : "text-stone-200 ring-white/12 hover:text-white hover:bg-stone-900/90 hover:ring-white/25"
            }`}
        >
          <svg
            className={`w-4 h-4 shrink-0 transition-transform duration-300 ${panelOpen ? "rotate-90 text-amber-300" : "text-stone-300"
              }`}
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
          <span className="hidden md:inline">Customize</span>
        </button>
      </nav>
    </header>
  );
}