"use client";

import { useEffect, useRef } from "react";
import type {
  PlaqueKey,
  PlaqueStateMap,
  SceneMode,
} from "@/types/memorial";

interface SettingsPanelProps {
  open: boolean;
  mood: SceneMode;
  sunAngle: number;
  plaques: PlaqueStateMap;
  highlightedPlaque: PlaqueKey | null;
  onClose: () => void;
  onSelectMood: (mood: SceneMode) => void;
  onChangeSunAngle: (angle: number) => void;
  onChangePlaqueText: (key: PlaqueKey, text: string) => void;
  onUploadPlaqueImage: (key: PlaqueKey, file: File) => void;
  onRemovePlaqueImage: (key: PlaqueKey) => void;
  onTogglePhotoFit: () => void;
}

export default function SettingsPanel({
  open,
  mood,
  sunAngle,
  plaques,
  highlightedPlaque,
  onClose,
  onSelectMood,
  onChangeSunAngle,
  onChangePlaqueText,
  onUploadPlaqueImage,
  onRemovePlaqueImage,
  onTogglePhotoFit,
}: SettingsPanelProps) {
  const cardRefs = useRef<Record<PlaqueKey, HTMLDivElement | null>>({
    name1: null,
    name2: null,
    photo: null,
  });

  const fileInputRefs = useRef<Record<PlaqueKey, HTMLInputElement | null>>({
    name1: null,
    name2: null,
    photo: null,
  });

  useEffect(() => {
    if (highlightedPlaque) {
      cardRefs.current[highlightedPlaque]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [highlightedPlaque]);

  const handleFileChange = (
    key: PlaqueKey,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onUploadPlaqueImage(key, file);
  };

  const handleRemoveImage = (key: PlaqueKey) => {
    const input = fileInputRefs.current[key];
    if (input) input.value = "";
    onRemovePlaqueImage(key);
  };

  const nameCards: { key: "name1" | "name2"; title: string }[] = [
    { key: "name1", title: "1. Left Pillar (Crown)" },
    { key: "name2", title: "2. Right Pillar Plaque" },
  ];

  return (
    <>
      {/* Mobile backdrop overlay */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-20 bg-black/45 backdrop-blur-[2px] transition-opacity duration-300 md:hidden ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      <aside
        id="settings-panel"
        aria-label="Customize Monument"
        className={`fixed inset-x-0 bottom-0 z-30 w-full max-h-[74dvh] rounded-t-3xl md:inset-x-auto md:bottom-auto md:top-20 md:right-4 md:z-10 md:w-96 md:max-h-[calc(100dvh-156px)] md:rounded-2xl glass-panel p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:pb-4 text-stone-100 transition-all duration-300 origin-bottom md:origin-top-right overflow-y-auto ${
          open
            ? "opacity-100 pointer-events-auto translate-y-0 md:scale-100"
            : "opacity-0 pointer-events-none translate-y-full md:translate-y-0 md:scale-95"
        }`}
      >
        {/* Mobile sheet handle & header */}
        <div className="md:hidden mb-3 pb-2.5 border-b border-white/10">
          <div className="w-10 h-1 rounded-full bg-white/25 mx-auto mb-2.5" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Customize Monument
            </span>
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-medium text-stone-300 hover:text-white px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer transition"
            >
              Done
            </button>
          </div>
        </div>

        {/* Lighting Mood */}
        <div className="mb-4">
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
            Scene Time &amp; Lighting
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onSelectMood("day")}
              className={`py-2.5 md:py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                mood === "day"
                  ? "bg-amber-500/35 text-amber-200 border border-amber-400/60"
                  : "bg-white/10 hover:bg-white/20 text-stone-200 border border-transparent"
              }`}
            >
              <span>☀️</span> Day (100% Match)
            </button>
            <button
              type="button"
              onClick={() => onSelectMood("night")}
              className={`py-2.5 md:py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                mood === "night"
                  ? "bg-amber-500/35 text-amber-200 border border-amber-400/60"
                  : "bg-white/10 hover:bg-white/20 text-stone-200 border border-transparent"
              }`}
            >
              <span>🌙</span> Night View
            </button>
          </div>
        </div>

        {/* Sun / Moon Azimuth Slider */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-stone-300 mb-1.5">
            <span>{mood === "day" ? "Sun Angle" : "Moon Angle"}</span>
            <span>{sunAngle}°</span>
          </div>
          <input
            type="range"
            min={10}
            max={170}
            value={sunAngle}
            onChange={(e) => onChangeSunAngle(Number(e.target.value))}
            className="w-full accent-amber-400 h-2 md:h-1.5 bg-white/20 rounded-lg cursor-pointer"
          />
        </div>

        {/* Plaque Engraving & Image Upload Customization */}
        <div className="border-t border-white/10 pt-3 mb-1">
          <div className="flex items-center justify-between mb-2.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-amber-300">
              Plaques &amp; Photo Uploads
            </label>
            <span className="text-[10px] text-stone-400">Text or Image</span>
          </div>

          <div className="space-y-3">
            {nameCards.map(({ key, title }) => {
              const item = plaques[key];
              const isHighlighted = highlightedPlaque === key;
              return (
                <div
                  key={key}
                  ref={(el) => {
                    cardRefs.current[key] = el;
                  }}
                  className={`plaque-card rounded-xl p-2.5 ${
                    isHighlighted ? "active-highlight" : ""
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-stone-200">
                      {title}
                    </span>
                    {item.imagePreviewUrl && (
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(key)}
                        className="text-[11px] text-rose-300 hover:text-rose-200 underline cursor-pointer"
                      >
                        Remove Image
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-11 h-12 rounded-lg bg-stone-900 border border-amber-400/40 flex-shrink-0 overflow-hidden flex items-center justify-center">
                      {item.imagePreviewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imagePreviewUrl}
                          className="w-full h-full object-cover"
                          alt={`${title} Preview`}
                        />
                      ) : (
                        <span className="text-[10px] italic text-amber-300/80 font-serif px-1 truncate">
                          {item.text || " "}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 space-y-1.5 min-w-0">
                      <input
                        type="text"
                        value={item.text}
                        onChange={(e) => onChangePlaqueText(key, e.target.value)}
                        placeholder="Type name (EN/తెలుగు/हिन्दी)"
                        maxLength={24}
                        className="w-full bg-black/50 border border-white/15 rounded-lg px-2.5 py-1.5 md:py-1 text-xs text-amber-200 focus:outline-none focus:border-amber-400"
                      />
                      <label className="flex items-center justify-center gap-1.5 w-full py-1.5 md:py-1 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-[11px] font-medium cursor-pointer transition">
                        <svg
                          className="w-3.5 h-3.5 shrink-0"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                          />
                        </svg>
                        <span>Upload Name Image</span>
                        <input
                          ref={(el) => {
                            fileInputRefs.current[key] = el;
                          }}
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(key, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* 3. Center Pedestal Photo Plaque */}
            <div
              ref={(el) => {
                cardRefs.current.photo = el;
              }}
              className={`plaque-card rounded-xl p-2.5 ${
                highlightedPlaque === "photo" ? "active-highlight" : ""
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-stone-200">
                  3. Center Photo Plaque
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onTogglePhotoFit}
                    className="text-[10px] px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-amber-200 border border-white/15 cursor-pointer"
                    title="Toggle Cover vs Fit"
                  >
                    {plaques.photo.fit === "cover" ? "Fit: Fill" : "Fit: Full"}
                  </button>
                  {plaques.photo.imagePreviewUrl && (
                    <button
                      type="button"
                      onClick={() => handleRemoveImage("photo")}
                      className="text-[11px] text-rose-300 hover:text-rose-200 underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-14 h-11 rounded-lg bg-stone-900 border border-amber-400/40 flex-shrink-0 overflow-hidden flex items-center justify-center">
                  {plaques.photo.imagePreviewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={plaques.photo.imagePreviewUrl}
                      className="w-full h-full object-cover"
                      alt="Center Photo Preview"
                    />
                  ) : (
                    <span className="text-[10px] text-amber-300/80 font-serif px-1 truncate">
                      {plaques.photo.text || " "}
                    </span>
                  )}
                </div>
                <div className="flex-1 space-y-1.5 min-w-0">
                  <label className="flex items-center justify-center gap-1.5 w-full py-1.5 px-2 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-200 text-xs font-semibold cursor-pointer transition">
                    <svg
                      className="w-3.5 h-3.5 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <span>Upload Memorial Photo</span>
                    <input
                      ref={(el) => {
                        fileInputRefs.current.photo = el;
                      }}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange("photo", e)}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={plaques.photo.text}
                    onChange={(e) => onChangePlaqueText("photo", e.target.value)}
                    placeholder="Or type caption text..."
                    maxLength={24}
                    className="w-full bg-black/50 border border-white/15 rounded-lg px-2.5 py-1.5 md:py-1 text-xs text-amber-200 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
