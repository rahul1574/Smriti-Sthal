"use client";

import type { SceneMode } from "@/types/memorial";

interface TopBarProps {
  mood: SceneMode;
  autoOrbit: boolean;
  panelOpen: boolean;
  copiedLink: boolean;
  onToggleMood: () => void;
  onToggleAutoOrbit: () => void;
  onTogglePanel: () => void;
  onDownloadSnapshot: () => void;
  onCopyShareLink: () => void;
}

export default function TopBar({
  mood,
  autoOrbit,
  panelOpen,
  copiedLink,
  onToggleMood,
  onToggleAutoOrbit,
  onTogglePanel,
  onDownloadSnapshot,
  onCopyShareLink,
}: TopBarProps) {
  const isNight = mood === "night";

  const basePillClasses =
    "bg-stone-950/85 backdrop-blur-2xl shadow-[0_12px_32px_-8px_rgba(0,0,0,0.75),inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-all duration-200 active:scale-95 cursor-pointer flex items-center justify-center";

  return (
    <header className="fixed top-0 inset-x-0 z-20 p-2.5 sm:p-4 sm:px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pointer-events-none flex items-center justify-end">
      <nav
        aria-label="Scene Controls"
        className="pointer-events-auto flex items-center gap-1.5 sm:gap-2"
      >
        {/* Snapshot Export */}
        <button
          type="button"
          onClick={onDownloadSnapshot}
          aria-label="Download Snapshot"
          title="Download Snapshot (PNG)"
          className={`${basePillClasses} rounded-full p-2 sm:px-3 sm:py-2 text-xs font-semibold tracking-wide gap-1.5 ring-1 text-stone-200 ring-white/12 hover:text-white hover:bg-stone-900/90 hover:ring-white/25`}
        >
          <svg
            className="w-4 h-4 shrink-0 text-stone-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <span className="hidden lg:inline">Snapshot</span>
        </button>

        {/* Share Link */}
        <button
          type="button"
          onClick={onCopyShareLink}
          aria-label="Copy Share Link"
          title="Copy Share Link"
          className={`${basePillClasses} rounded-full p-2 sm:px-3 sm:py-2 text-xs font-semibold tracking-wide gap-1.5 ring-1 ${
            copiedLink
              ? "text-emerald-200 ring-emerald-400/60 bg-emerald-950/60"
              : "text-stone-200 ring-white/12 hover:text-white hover:bg-stone-900/90 hover:ring-white/25"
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
              d={
                copiedLink
                  ? "M5 13l4 4L19 7"
                  : "M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
              }
            />
          </svg>
          <span className="hidden lg:inline">
            {copiedLink ? "Copied!" : "Share"}
          </span>
        </button>

        {/* Day / Night Quick Toggle */}
        <button
          type="button"
          onClick={onToggleMood}
          aria-label={isNight ? "Switch to Day View" : "Switch to Night View"}
          className={`${basePillClasses} rounded-full px-2.5 py-2 sm:px-3.5 sm:py-2 text-xs font-semibold tracking-wide gap-1.5 ring-1 ${
            !isNight
              ? "text-indigo-200 ring-indigo-400/30 hover:bg-indigo-950/60 hover:ring-indigo-400/50"
              : "text-amber-200 ring-amber-400/35 hover:bg-amber-950/50 hover:ring-amber-400/60"
          }`}
        >
          <span aria-hidden="true" className="text-sm leading-none">
            {!isNight ? "🌙" : "☀️"}
          </span>
          <span className="sm:hidden">{!isNight ? "Night" : "Day"}</span>
          <span className="hidden sm:inline">
            {!isNight ? "Night" : "Day"}
          </span>
        </button>

        {/* Auto-Orbit Toggle */}
        <button
          type="button"
          onClick={onToggleAutoOrbit}
          aria-pressed={autoOrbit}
          aria-label={`Auto-Orbit: ${autoOrbit ? "ON" : "OFF"}`}
          className={`${basePillClasses} rounded-full px-2.5 py-2 sm:px-3.5 sm:py-2 text-xs font-semibold tracking-wide gap-1.5 ring-1 ${
            autoOrbit
              ? "bg-gradient-to-b from-amber-500/25 to-stone-950/90 text-amber-200 ring-amber-400/65 shadow-[0_0_20px_-4px_rgba(251,191,36,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)]"
              : "text-stone-300 ring-white/12 hover:text-stone-100 hover:bg-stone-900/90 hover:ring-white/25"
          }`}
        >
          <svg
            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-500 ${
              autoOrbit
                ? "text-amber-300 animate-[spin_8s_linear_infinite]"
                : "text-stone-400"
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
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              autoOrbit
                ? "bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.9)]"
                : "bg-stone-600"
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
          className={`${basePillClasses} rounded-full p-2 sm:px-3.5 sm:py-2 text-xs font-semibold tracking-wide gap-2 ring-1 ${
            panelOpen
              ? "bg-gradient-to-b from-amber-500/25 to-stone-950/90 text-amber-200 ring-amber-400/65 shadow-[0_0_20px_-4px_rgba(251,191,36,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)]"
              : "text-stone-200 ring-white/12 hover:text-white hover:bg-stone-900/90 hover:ring-white/25"
          }`}
        >
          <svg
            className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
              panelOpen ? "rotate-90 text-amber-300" : "text-stone-300"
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
