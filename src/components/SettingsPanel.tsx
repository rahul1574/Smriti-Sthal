"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_MONUMENT_COLORS,
  MONUMENT_COLOR_PRESETS,
  MONUMENT_ELEMENT_LIST,
  PLAQUE_FONT_OPTIONS,
  type MonumentColorsMap,
  type MonumentElementGroup,
  type MonumentElementKey,
  type OrnamentState,
  type PlaqueFontKey,
  type PlaqueKey,
  type PlaqueStateMap,
  type SceneMode,
} from "@/types/memorial";

type SettingsTab = "scene" | "colors";

interface SettingsPanelProps {
  open: boolean;
  mood: SceneMode;
  sunAngle: number;
  plaques: PlaqueStateMap;
  elementColors: MonumentColorsMap;
  ornaments: OrnamentState;
  copiedLink: boolean;
  highlightedPlaque: PlaqueKey | null;
  onClose: () => void;
  onSelectMood: (mood: SceneMode) => void;
  onChangeSunAngle: (angle: number) => void;
  onChangePlaqueText: (key: PlaqueKey, text: string) => void;
  onChangePlaqueDates: (key: PlaqueKey, dates: string) => void;
  onChangePlaqueEpitaph: (key: PlaqueKey, epitaph: string) => void;
  onChangePlaqueFont: (key: PlaqueKey, font: PlaqueFontKey) => void;
  onUploadPlaqueImage: (key: PlaqueKey, file: File) => void;
  onRemovePlaqueImage: (key: PlaqueKey) => void;
  onTogglePhotoFit: () => void;
  onToggleOrnament: (key: keyof OrnamentState) => void;
  onChangeElementColor: (key: MonumentElementKey, color: string) => void;
  onResetElementColor: (key: MonumentElementKey) => void;
  onResetAllColors: () => void;
  onApplyColorPreset: (colors: MonumentColorsMap) => void;
  onDownloadSnapshot: () => void;
  onCopyShareLink: () => void;
}

export default function SettingsPanel({
  open,
  mood,
  sunAngle,
  plaques,
  elementColors,
  ornaments,
  copiedLink,
  highlightedPlaque,
  onClose,
  onSelectMood,
  onChangeSunAngle,
  onChangePlaqueText,
  onChangePlaqueDates,
  onChangePlaqueEpitaph,
  onChangePlaqueFont,
  onUploadPlaqueImage,
  onRemovePlaqueImage,
  onTogglePhotoFit,
  onToggleOrnament,
  onChangeElementColor,
  onResetElementColor,
  onResetAllColors,
  onApplyColorPreset,
  onDownloadSnapshot,
  onCopyShareLink,
}: SettingsPanelProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("scene");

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

  const modifiedColorCount = useMemo(
    () =>
      MONUMENT_ELEMENT_LIST.filter(
        ({ key, defaultColor }) =>
          elementColors[key].toLowerCase() !== defaultColor.toLowerCase()
      ).length,
    [elementColors]
  );

  useEffect(() => {
    if (highlightedPlaque) {
      setActiveTab("scene");
      requestAnimationFrame(() => {
        cardRefs.current[highlightedPlaque]?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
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

  const nameCards: { key: "name1" | "name2"; step: string; title: string }[] = [
    { key: "name1", step: "01", title: "Left Pillar (Crown)" },
    { key: "name2", step: "02", title: "Right Pillar Plaque" },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-20 bg-stone-950/60 backdrop-blur-xs transition-opacity duration-300 md:hidden ${open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
          }`}
      />

      <aside
        id="settings-panel"
        aria-label="Customize Monument"
        className={`fixed inset-x-0 bottom-0 z-30 flex flex-col w-full max-h-[78dvh] rounded-t-3xl bg-stone-950/88 backdrop-blur-2xl text-stone-100 ring-1 ring-white/12 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-all duration-300 ease-out origin-bottom md:inset-x-auto md:bottom-auto md:top-20 md:right-5 md:z-10 md:w-[390px] md:max-h-[calc(100dvh-140px)] md:rounded-2xl md:origin-top-right ${open
            ? "opacity-100 pointer-events-auto translate-y-0 md:scale-100"
            : "opacity-0 pointer-events-none translate-y-full md:translate-y-0 md:scale-95"
          }`}
      >
        {/* Sticky Header */}
        <div className="shrink-0 px-5 pt-3 pb-3.5 border-b border-white/10">
          {/* Mobile Drag Pill */}
          <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-3 md:hidden" />

          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-stone-100">
                Customize Monument
              </h2>
              <p className="text-[11px] text-stone-400">
                Lighting, engravings &amp; element colors
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-white/8 hover:bg-white/15 active:scale-95 px-3 py-1.5 text-xs font-medium text-stone-200 ring-1 ring-white/10 transition cursor-pointer"
            >
              <span className="md:hidden">Done</span>
              <svg
                className="hidden md:block w-3.5 h-3.5 text-stone-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Tab Switcher */}
          <div className="mt-3 grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/50 ring-1 ring-white/10">
            <button
              type="button"
              onClick={() => setActiveTab("scene")}
              className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "scene"
                  ? "bg-white/12 text-stone-100 ring-1 ring-white/20 shadow-sm"
                  : "text-stone-400 hover:text-stone-200 hover:bg-white/5"
              }`}
            >
              Scene &amp; Plaques
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("colors")}
              className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === "colors"
                  ? "bg-gradient-to-b from-amber-400/25 to-amber-500/15 text-amber-200 ring-1 ring-amber-400/50 shadow-sm"
                  : "text-stone-400 hover:text-stone-200 hover:bg-white/5"
              }`}
            >
              <span>Element Colors</span>
              {modifiedColorCount > 0 && (
                <span className="tabular-nums text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-400/25 text-amber-200 ring-1 ring-amber-400/40">
                  {modifiedColorCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:pb-5 space-y-5 scrollbar-thin scrollbar-thumb-white/15 scrollbar-track-transparent">
          {activeTab === "scene" ? (
            <>
          {/* Section 1: Atmosphere & Weather */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-400">
                Weather &amp; Time of Day
              </span>
              <span className="text-[11px] text-amber-300/80 font-medium capitalize">
                {mood === "sunset"
                  ? "Golden Hour"
                  : mood === "monsoon"
                    ? "Monsoon Rain"
                    : mood}
              </span>
            </div>

            {/* 5-Preset Weather & Lighting Grid */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/50 ring-1 ring-white/10">
              {(
                [
                  { id: "day", icon: "☀️", label: "Day" },
                  { id: "sunset", icon: "🌅", label: "Sunset" },
                  { id: "overcast", icon: "☁️", label: "Overcast" },
                  { id: "monsoon", icon: "🌧️", label: "Monsoon" },
                  { id: "night", icon: "🌙", label: "Night" },
                ] as { id: SceneMode; icon: string; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectMood(opt.id)}
                  className={`py-2 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                    mood === opt.id
                      ? "bg-gradient-to-b from-amber-400/25 to-amber-500/15 text-amber-200 ring-1 ring-amber-400/50 shadow-sm"
                      : "text-stone-400 hover:text-stone-200 hover:bg-white/5"
                  }`}
                >
                  <span aria-hidden="true">{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Azimuth Slider Card */}
            <div className="rounded-xl bg-white/[0.03] ring-1 ring-white/10 px-3.5 py-3">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="azimuth-slider"
                  className="text-xs font-medium text-stone-300"
                >
                  {mood === "night" ? "Moon Azimuth" : "Sun Azimuth"}
                </label>
                <span className="tabular-nums text-[11px] font-semibold text-amber-300 bg-amber-400/10 ring-1 ring-amber-400/25 px-2 py-0.5 rounded-md">
                  {sunAngle}°
                </span>
              </div>
              <input
                id="azimuth-slider"
                type="range"
                min={10}
                max={170}
                value={sunAngle}
                onChange={(e) => onChangeSunAngle(Number(e.target.value))}
                className="w-full h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60"
              />
              <div className="flex justify-between text-[10px] text-stone-500 mt-1">
                <span>East (10°)</span>
                <span>Zenith</span>
                <span>West (170°)</span>
              </div>
            </div>
          </section>

          <hr className="border-white/10" />

          {/* Section 1.5: 3D Tribute Ornaments */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-300/90">
                3D Tributes &amp; Ornaments
              </span>
              <span className="text-[11px] text-stone-400">
                Toggle elements
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { key: "garlands", icon: "🌼", label: "Garlands" },
                  { key: "diyas", icon: "🪔", label: "Oil Diyas" },
                  { key: "incense", icon: "🔥", label: "Incense" },
                ] as { key: keyof OrnamentState; icon: string; label: string }[]
              ).map((item) => {
                const active = ornaments[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onToggleOrnament(item.key)}
                    className={`rounded-xl py-2.5 px-2 text-xs font-semibold transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                      active
                        ? "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/65 shadow-sm"
                        : "bg-white/[0.035] hover:bg-white/[0.06] text-stone-300 ring-1 ring-white/10"
                    }`}
                  >
                    <span aria-hidden="true" className="text-base leading-none">
                      {item.icon}
                    </span>
                    <span className="text-[11px]">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-white/10" />

          {/* Section 2: Plaques & Portrait */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-300/90">
                Plaques &amp; Portrait
              </span>
              <span className="text-[11px] text-stone-400">
                Engrave or upload
              </span>
            </div>

            <div className="space-y-3">
              {nameCards.map(({ key, step, title }) => {
                const item = plaques[key];
                const isHighlighted = highlightedPlaque === key;

                return (
                  <div
                    key={key}
                    ref={(el) => {
                      cardRefs.current[key] = el;
                    }}
                    className={`rounded-2xl p-3.5 transition-all duration-300 ${isHighlighted
                        ? "bg-amber-500/10 ring-2 ring-amber-400 shadow-[0_0_24px_-4px_rgba(251,191,36,0.35)]"
                        : "bg-white/[0.035] hover:bg-white/[0.05] ring-1 ring-white/10"
                      }`}
                  >
                    {/* Card Header */}
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold tracking-wider text-amber-300 bg-amber-400/15 ring-1 ring-amber-400/30 px-1.5 py-0.5 rounded">
                          {step}
                        </span>
                        <span className="text-xs font-semibold text-stone-100">
                          {title}
                        </span>
                      </div>

                      {item.imagePreviewUrl && (
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(key)}
                          className="text-[11px] font-medium text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 px-2 py-0.5 rounded-md transition cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    {/* Preview + Controls */}
                    <div className="flex items-stretch gap-3">
                      <div className="w-14 rounded-xl bg-gradient-to-b from-stone-900 to-black ring-1 ring-amber-400/35 shrink-0 overflow-hidden flex items-center justify-center p-1 text-center shadow-inner">
                        {item.imagePreviewUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.imagePreviewUrl}
                            className="w-full h-full object-cover rounded-lg"
                            alt={`${title} Preview`}
                          />
                        ) : (
                          <span className="text-[10px] italic leading-tight text-amber-300/90 font-serif line-clamp-3 break-words">
                            {item.text || "Preview"}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 space-y-2 min-w-0">
                        <input
                          type="text"
                          value={item.text}
                          onChange={(e) =>
                            onChangePlaqueText(key, e.target.value)
                          }
                          placeholder="Name (EN / తెలుగు / हिन्दी)"
                          maxLength={36}
                          className="w-full bg-black/60 ring-1 ring-white/12 focus:ring-2 focus:ring-amber-400/70 rounded-xl px-3 py-1.5 text-xs text-amber-100 placeholder:text-stone-500 focus:outline-none transition"
                        />

                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            value={item.dates}
                            onChange={(e) =>
                              onChangePlaqueDates(key, e.target.value)
                            }
                            placeholder="Dates (e.g. 1945–2024)"
                            maxLength={28}
                            className="w-full bg-black/60 ring-1 ring-white/12 focus:ring-2 focus:ring-amber-400/70 rounded-lg px-2.5 py-1 text-[11px] text-amber-100 placeholder:text-stone-500 focus:outline-none transition"
                          />
                          <select
                            value={item.font}
                            onChange={(e) =>
                              onChangePlaqueFont(
                                key,
                                e.target.value as PlaqueFontKey
                              )
                            }
                            aria-label={`Font for ${title}`}
                            className="w-full bg-black/70 ring-1 ring-white/12 focus:ring-2 focus:ring-amber-400/70 rounded-lg px-2 py-1 text-[11px] text-stone-200 focus:outline-none cursor-pointer"
                          >
                            {PLAQUE_FONT_OPTIONS.map((f) => (
                              <option key={f.key} value={f.key}>
                                {f.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <input
                          type="text"
                          value={item.epitaph}
                          onChange={(e) =>
                            onChangePlaqueEpitaph(key, e.target.value)
                          }
                          placeholder="Epitaph / blessing line..."
                          maxLength={56}
                          className="w-full bg-black/60 ring-1 ring-white/12 focus:ring-2 focus:ring-amber-400/70 rounded-lg px-2.5 py-1 text-[11px] text-stone-200 placeholder:text-stone-500 focus:outline-none transition"
                        />

                        <label className="flex items-center justify-center gap-1.5 w-full py-1.5 px-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 active:scale-[0.99] ring-1 ring-amber-400/35 text-amber-200 text-[11px] font-medium cursor-pointer transition">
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
                          <span>Upload Nameplate</span>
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

              {/* 03. Center Pedestal Photo Plaque */}
              <div
                ref={(el) => {
                  cardRefs.current.photo = el;
                }}
                className={`rounded-2xl p-3.5 transition-all duration-300 ${highlightedPlaque === "photo"
                    ? "bg-amber-500/10 ring-2 ring-amber-400 shadow-[0_0_24px_-4px_rgba(251,191,36,0.35)]"
                    : "bg-white/[0.035] hover:bg-white/[0.05] ring-1 ring-white/10"
                  }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-bold tracking-wider text-emerald-300 bg-emerald-400/15 ring-1 ring-emerald-400/30 px-1.5 py-0.5 rounded shrink-0">
                      03
                    </span>
                    <span className="text-xs font-semibold text-stone-100 truncate">
                      Center Photo Plaque
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={onTogglePhotoFit}
                      title="Toggle Cover vs Fit"
                      className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white/8 hover:bg-white/15 text-stone-200 ring-1 ring-white/15 transition cursor-pointer"
                    >
                      {plaques.photo.fit === "cover" ? "Fill" : "Fit"}
                    </button>

                    {plaques.photo.imagePreviewUrl && (
                      <button
                        type="button"
                        onClick={() => handleRemoveImage("photo")}
                        className="text-[11px] font-medium text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 px-2 py-0.5 rounded-md transition cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-stretch gap-3">
                  <div className="w-16 rounded-xl bg-gradient-to-b from-stone-900 to-black ring-1 ring-emerald-400/35 shrink-0 overflow-hidden flex items-center justify-center p-1 text-center shadow-inner">
                    {plaques.photo.imagePreviewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={plaques.photo.imagePreviewUrl}
                        className={`w-full h-full rounded-lg ${plaques.photo.fit === "cover"
                            ? "object-cover"
                            : "object-contain"
                          }`}
                        alt="Center Photo Preview"
                      />
                    ) : (
                      <span className="text-[10px] leading-tight text-stone-400 font-serif line-clamp-3 break-words">
                        {plaques.photo.text || "No Photo"}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2 min-w-0">
                    <label className="flex items-center justify-center gap-1.5 w-full py-1.5 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 active:scale-[0.99] ring-1 ring-emerald-400/45 text-emerald-200 text-xs font-semibold cursor-pointer transition">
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
                      <span>Upload Portrait</span>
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
                      onChange={(e) =>
                        onChangePlaqueText("photo", e.target.value)
                      }
                      placeholder="Or enter plaque caption..."
                      maxLength={36}
                      className="w-full bg-black/60 ring-1 ring-white/12 focus:ring-2 focus:ring-emerald-400/70 rounded-xl px-3 py-1.5 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none transition"
                    />

                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={plaques.photo.dates}
                        onChange={(e) =>
                          onChangePlaqueDates("photo", e.target.value)
                        }
                        placeholder="Dates (1945–2024)"
                        maxLength={28}
                        className="w-full bg-black/60 ring-1 ring-white/12 focus:ring-2 focus:ring-emerald-400/70 rounded-lg px-2.5 py-1 text-[11px] text-stone-100 placeholder:text-stone-500 focus:outline-none transition"
                      />
                      <select
                        value={plaques.photo.font}
                        onChange={(e) =>
                          onChangePlaqueFont(
                            "photo",
                            e.target.value as PlaqueFontKey
                          )
                        }
                        aria-label="Font for Center Photo Plaque"
                        className="w-full bg-black/70 ring-1 ring-white/12 focus:ring-2 focus:ring-emerald-400/70 rounded-lg px-2 py-1 text-[11px] text-stone-200 focus:outline-none cursor-pointer"
                      >
                        {PLAQUE_FONT_OPTIONS.map((f) => (
                          <option key={f.key} value={f.key}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <input
                      type="text"
                      value={plaques.photo.epitaph}
                      onChange={(e) =>
                        onChangePlaqueEpitaph("photo", e.target.value)
                      }
                      placeholder="Epitaph / tribute line..."
                      maxLength={56}
                      className="w-full bg-black/60 ring-1 ring-white/12 focus:ring-2 focus:ring-emerald-400/70 rounded-lg px-2.5 py-1 text-[11px] text-stone-200 placeholder:text-stone-500 focus:outline-none transition"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <hr className="border-white/10" />

          {/* Section 3: Save, Share & Snapshot Export */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-400">
                Save &amp; Export
              </span>
              <span className="text-[10px] text-stone-500">
                Auto-saved locally
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onCopyShareLink}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ring-1 ${
                  copiedLink
                    ? "bg-emerald-500/20 text-emerald-200 ring-emerald-400/50"
                    : "bg-white/8 hover:bg-white/14 text-stone-200 ring-white/15"
                }`}
              >
                <span>{copiedLink ? "✓ Link Copied" : "🔗 Copy Share Link"}</span>
              </button>
              <button
                type="button"
                onClick={onDownloadSnapshot}
                className="py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 ring-1 ring-amber-400/45"
              >
                <span>📸 Download PNG</span>
              </button>
            </div>
          </section>
            </>
          ) : (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-widest text-amber-300/90">
                    Monument Colors
                  </span>
                  <span className="text-[11px] text-stone-400">
                    Click any swatch to customize or reset
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onResetAllColors}
                  disabled={modifiedColorCount === 0}
                  className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-lg ring-1 transition shrink-0 ${
                    modifiedColorCount > 0
                      ? "bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 ring-amber-400/40 cursor-pointer"
                      : "bg-white/[0.03] text-stone-500 ring-white/10 cursor-not-allowed"
                  }`}
                >
                  Reset All
                </button>
              </div>

              {/* 10 Curated Stone & Metal Themes */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                    10 Quick Stone Themes
                  </span>
                  <span className="text-[10px] text-stone-500">
                    Applies to all elements
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {MONUMENT_COLOR_PRESETS.map((preset) => {
                    const isActive = MONUMENT_ELEMENT_LIST.every(
                      ({ key }) =>
                        elementColors[key].toLowerCase() ===
                        preset.colors[key].toLowerCase()
                    );

                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onApplyColorPreset(preset.colors)}
                        className={`text-left rounded-xl px-2.5 py-2 transition cursor-pointer ${
                          isActive
                            ? "bg-amber-500/15 ring-1 ring-amber-400/70 shadow-sm"
                            : "bg-white/[0.035] hover:bg-white/[0.06] ring-1 ring-white/10"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5 mb-1">
                          <span className="text-[11px] font-semibold text-stone-100 truncate">
                            {preset.name}
                          </span>
                          <div className="flex items-center -space-x-1 shrink-0">
                            <span
                              className="w-3 h-3 rounded-full ring-1 ring-black/60"
                              style={{
                                backgroundColor: preset.colors.leftPillar,
                              }}
                            />
                            <span
                              className="w-3 h-3 rounded-full ring-1 ring-black/60"
                              style={{
                                backgroundColor: preset.colors.leftCrown,
                              }}
                            />
                            <span
                              className="w-3 h-3 rounded-full ring-1 ring-black/60"
                              style={{
                                backgroundColor: preset.colors.plaqueAccent,
                              }}
                            />
                          </div>
                        </div>
                        <div className="text-[10px] text-stone-400 truncate">
                          {preset.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <hr className="border-white/10" />

              {(
                [
                  { id: "pillars", title: "Twin Pillars & Crowns" },
                  { id: "base", title: "Pedestal, Plinth & Steps" },
                  { id: "accents", title: "Metalwork & Plaque Trim" },
                ] as { id: MonumentElementGroup; title: string }[]
              ).map((group) => {
                const items = MONUMENT_ELEMENT_LIST.filter(
                  (el) => el.group === group.id
                );
                return (
                  <div key={group.id} className="space-y-2">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                      {group.title}
                    </div>
                    <div className="space-y-2">
                      {items.map((el) => {
                        const current = elementColors[el.key];
                        const present = DEFAULT_MONUMENT_COLORS[el.key];
                        const isModified =
                          current.toLowerCase() !== present.toLowerCase();

                        return (
                          <div
                            key={el.key}
                            className={`flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 transition ${
                              isModified
                                ? "bg-amber-500/8 ring-1 ring-amber-400/35"
                                : "bg-white/[0.035] hover:bg-white/[0.05] ring-1 ring-white/10"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <label
                                className="relative w-8 h-8 rounded-lg ring-1 ring-white/25 overflow-hidden shrink-0 cursor-pointer shadow-inner"
                                style={{ backgroundColor: current }}
                                title={`Pick color for ${el.label}`}
                              >
                                <input
                                  type="color"
                                  value={current}
                                  onChange={(e) =>
                                    onChangeElementColor(el.key, e.target.value)
                                  }
                                  aria-label={`Color for ${el.label}`}
                                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                              </label>
                              <div className="min-w-0">
                                <div className="text-xs font-medium text-stone-100 truncate">
                                  {el.label}
                                </div>
                                <div className="text-[10px] text-stone-400 truncate">
                                  {el.finish}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-black/50 text-stone-200 ring-1 ring-white/10"
                                title={
                                  isModified
                                    ? `Present default: ${present.toUpperCase()}`
                                    : "Present default color"
                                }
                              >
                                {current}
                              </span>
                              {isModified ? (
                                <button
                                  type="button"
                                  onClick={() => onResetElementColor(el.key)}
                                  title={`Reset to ${present.toUpperCase()}`}
                                  className="text-[10px] font-medium px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-amber-200 ring-1 ring-white/15 transition cursor-pointer"
                                >
                                  Reset
                                </button>
                              ) : (
                                <span className="text-[10px] text-stone-500 px-1.5">
                                  Default
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>
          )}
        </div>
      </aside>
    </>
  );
}