"use client";

import { useState } from "react";
import { DEFAULT_CAPTION_STYLE, type CaptionStyle } from "@/types/captions";

type CaptionStyleControlsProps = {
  style: CaptionStyle;
  onChange: (next: CaptionStyle) => void;
};

const fontOptions: Array<{
  value: CaptionStyle["fontFamily"];
  label: string;
  tag: string;
  previewClass: string;
}> = [
  { value: "sans", label: "Geist Sans", tag: "Clean", previewClass: "font-caption-sans" },
  { value: "modern", label: "Grotesk", tag: "Modern", previewClass: "font-caption-modern" },
  { value: "display", label: "Bebas", tag: "Bold", previewClass: "font-caption-display" },
  { value: "serif", label: "Playfair", tag: "Editorial", previewClass: "font-caption-serif" },
  { value: "mono", label: "Mono", tag: "Tech", previewClass: "font-caption-mono" },
  { value: "hand", label: "Caveat", tag: "Script", previewClass: "font-caption-hand" },
  { value: "anton", label: "Anton", tag: "Viral", previewClass: "font-caption-anton" },
  { value: "oswald", label: "Oswald", tag: "Tall", previewClass: "font-caption-oswald" },
  { value: "montserrat", label: "Montserrat", tag: "Creator", previewClass: "font-caption-montserrat" },
  { value: "poppins", label: "Poppins", tag: "Rounded", previewClass: "font-caption-poppins" },
  { value: "cinzel", label: "Cinzel", tag: "Cinema", previewClass: "font-caption-cinzel" },
  { value: "lora", label: "Lora", tag: "Story", previewClass: "font-caption-lora" },
  { value: "jetbrains", label: "JetBrains", tag: "Code", previewClass: "font-caption-jetbrains" },
  { value: "bangers", label: "Bangers", tag: "Comic", previewClass: "font-caption-bangers" },
];

const presets: Array<{ name: string; style: Partial<CaptionStyle> }> = [
  {
    name: "Classic Reel",
    style: {
      fontFamily: "sans",
      fontWeight: "bold",
      uppercase: false,
      textColor: "#FFFFFF",
      backgroundColor: "#000000",
      backgroundOpacity: 0.75,
      outline: true,
    },
  },
  {
    name: "Impact Shorts",
    style: {
      fontFamily: "display",
      fontSize: 32,
      fontWeight: "extrabold",
      uppercase: true,
      letterSpacing: 1,
      textColor: "#FACC15",
      backgroundColor: "#000000",
      backgroundOpacity: 0,
      outline: true,
    },
  },
  {
    name: "Editorial",
    style: {
      fontFamily: "serif",
      fontSize: 26,
      italic: true,
      uppercase: false,
      textColor: "#111111",
      backgroundColor: "#FFFFFF",
      backgroundOpacity: 0.92,
      outline: false,
    },
  },
];

export default function CaptionStyleControls({
  style,
  onChange,
}: CaptionStyleControlsProps) {
  const [fontsDrawerOpen, setFontsDrawerOpen] = useState(false);

  function update<K extends keyof CaptionStyle>(key: K, value: CaptionStyle[K]) {
    onChange({ ...style, [key]: value });
  }

  function handlePositionChange(pos: CaptionStyle["position"]) {
    const verticalOffset = pos === "top" ? 14 : pos === "center" ? 50 : 84;
    onChange({ ...style, position: pos, verticalOffset });
  }

  return (
    <div className="space-y-5">
      {/* Quick Presets */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold tracking-widest text-neutral-500 uppercase">
            Quick Presets
          </span>
          <button
            type="button"
            onClick={() => onChange(DEFAULT_CAPTION_STYLE)}
            className="font-mono text-[10px] font-semibold text-neutral-500 underline underline-offset-2 hover:text-[#111111]"
          >
            Reset
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {presets.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => onChange({ ...style, ...preset.style })}
              className="rounded-lg border border-neutral-300/70 bg-transparent px-2.5 py-2 text-xs font-semibold text-[#111111] transition hover:border-[#111111] hover:bg-white"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Font Families + Expandable Font Library Card */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="font-mono text-[10px] font-semibold tracking-widest text-neutral-500 uppercase">
            Font Family
          </label>
          <button
            type="button"
            onClick={() => setFontsDrawerOpen((prev) => !prev)}
            className="rounded-full border border-neutral-300/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-neutral-700 transition hover:border-neutral-800 hover:text-[#111111]"
          >
            {fontsDrawerOpen
              ? "Hide All Fonts ▲"
              : `More Fonts (+${fontOptions.length - 6}) ▾`}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {fontOptions.slice(0, 6).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => update("fontFamily", opt.value)}
              className={`rounded-lg border px-2.5 py-2 text-xs transition ${opt.previewClass} ${
                style.fontFamily === opt.value
                  ? "border-neutral-800 bg-neutral-800 text-white"
                  : "border-neutral-300/70 bg-transparent text-neutral-800 hover:border-neutral-400"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {fontsDrawerOpen && (
          <div className="mt-3 rounded-xl border border-neutral-300/80 bg-white/75 p-3 shadow-sm backdrop-blur-sm">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-wider text-neutral-600 uppercase">
                Studio Font Library ({fontOptions.length})
              </span>
              <span className="font-mono text-[10px] text-neutral-400">
                Click to apply
              </span>
            </div>
            <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1">
              {fontOptions.map((opt) => {
                const active = style.fontFamily === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => update("fontFamily", opt.value)}
                    className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-left transition ${
                      active
                        ? "border-neutral-800 bg-neutral-800 text-white"
                        : "border-neutral-200/80 bg-white/60 text-neutral-800 hover:border-neutral-400"
                    }`}
                  >
                    <span className={`text-sm leading-tight ${opt.previewClass}`}>
                      {opt.label}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-neutral-100 text-neutral-500"
                      }`}
                    >
                      {opt.tag}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Weight, Style & Alignment */}
      <div>
        <label className="mb-2 block font-mono text-[10px] font-semibold tracking-widest text-neutral-500 uppercase">
          Format &amp; Align
        </label>
        <div className="flex flex-wrap gap-1.5">
          {(["normal", "bold", "extrabold"] as const).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => update("fontWeight", w)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold capitalize transition ${
                style.fontWeight === w
                  ? "border-neutral-800 bg-neutral-800 text-white"
                  : "border-neutral-300/70 bg-transparent text-neutral-700"
              }`}
            >
              {w === "extrabold" ? "Black" : w}
            </button>
          ))}
          <button
            type="button"
            onClick={() => update("italic", !style.italic)}
            className={`rounded-lg border px-3 py-1.5 text-xs italic transition ${
              style.italic
                ? "border-neutral-800 bg-neutral-800 text-white"
                : "border-neutral-300/70 bg-transparent text-neutral-700"
            }`}
          >
            I
          </button>
          <button
            type="button"
            onClick={() => update("uppercase", !style.uppercase)}
            className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition ${
              style.uppercase
                ? "border-neutral-800 bg-neutral-800 text-white"
                : "border-neutral-300/70 bg-transparent text-neutral-700"
            }`}
          >
            AA
          </button>
          {(["left", "center", "right"] as const).map((align) => (
            <button
              key={align}
              type="button"
              onClick={() => update("textAlign", align)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs uppercase transition ${
                style.textAlign === align
                  ? "border-neutral-800 bg-neutral-800 text-white"
                  : "border-neutral-300/70 bg-transparent text-neutral-700"
              }`}
            >
              {align[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Size & Letter Spacing */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="caption-font-size"
              className="font-mono text-[10px] font-semibold tracking-widest text-neutral-500 uppercase"
            >
              Size
            </label>
            <span className="font-mono text-xs font-semibold text-[#111111]">
              {style.fontSize}px
            </span>
          </div>
          <input
            id="caption-font-size"
            type="range"
            min={16}
            max={52}
            step={1}
            value={style.fontSize}
            onChange={(e) => update("fontSize", Number(e.target.value))}
            className="w-full accent-neutral-800"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="caption-letter-spacing"
              className="font-mono text-[10px] font-semibold tracking-widest text-neutral-500 uppercase"
            >
              Spacing
            </label>
            <span className="font-mono text-xs font-semibold text-[#111111]">
              {style.letterSpacing}px
            </span>
          </div>
          <input
            id="caption-letter-spacing"
            type="range"
            min={-1}
            max={6}
            step={0.5}
            value={style.letterSpacing}
            onChange={(e) => update("letterSpacing", Number(e.target.value))}
            className="w-full accent-neutral-800"
          />
        </div>
      </div>

      {/* Placement + Fine Vertical Offset */}
      <div>
        <label className="mb-2 block font-mono text-[10px] font-semibold tracking-widest text-neutral-500 uppercase">
          Placement &amp; Vertical Offset ({style.verticalOffset}%)
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(["top", "center", "bottom"] as const).map((pos) => (
            <button
              key={pos}
              type="button"
              onClick={() => handlePositionChange(pos)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                style.position === pos
                  ? "border-neutral-800 bg-neutral-800 text-white"
                  : "border-neutral-300/70 bg-transparent text-neutral-700 hover:border-neutral-400"
              }`}
            >
              {pos}
            </button>
          ))}
        </div>
        <input
          aria-label="Fine vertical position"
          type="range"
          min={8}
          max={90}
          step={1}
          value={style.verticalOffset}
          onChange={(e) => {
            const val = Number(e.target.value);
            const pos = val < 35 ? "top" : val > 65 ? "bottom" : "center";
            onChange({ ...style, verticalOffset: val, position: pos });
          }}
          className="mt-2.5 w-full accent-neutral-800"
        />
      </div>

      {/* Horizontal Placement + Fine Horizontal Offset */}
      <div>
        <label className="mb-2 block font-mono text-[10px] font-semibold tracking-widest text-neutral-500 uppercase">
          Horizontal Placement &amp; Offset ({style.horizontalOffset ?? 50}%)
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { label: "left", value: 20 },
              { label: "center", value: 50 },
              { label: "right", value: 80 },
            ] as const
          ).map((preset) => {
            const currentH = style.horizontalOffset ?? 50;
            const isActive =
              preset.label === "left"
                ? currentH < 35
                : preset.label === "right"
                  ? currentH > 65
                  : currentH >= 35 && currentH <= 65;

            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => update("horizontalOffset", preset.value)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  isActive
                    ? "border-neutral-800 bg-neutral-800 text-white"
                    : "border-neutral-300/70 bg-transparent text-neutral-700 hover:border-neutral-400"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <input
          aria-label="Fine horizontal position"
          type="range"
          min={8}
          max={92}
          step={1}
          value={style.horizontalOffset ?? 50}
          onChange={(e) => update("horizontalOffset", Number(e.target.value))}
          className="mt-2.5 w-full accent-neutral-800"
        />
      </div>

      {/* Colors & Opacity */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="caption-text-color"
            className="mb-1.5 block font-mono text-[10px] font-semibold tracking-widest text-neutral-500 uppercase"
          >
            Text Color
          </label>
          <div className="flex items-center gap-2 rounded-lg border border-neutral-300/70 bg-transparent px-2.5 py-1.5">
            <input
              id="caption-text-color"
              type="color"
              value={style.textColor}
              onChange={(e) => update("textColor", e.target.value)}
              className="h-5 w-7 cursor-pointer border-0 bg-transparent p-0"
            />
            <span className="font-mono text-[11px] text-neutral-700">
              {style.textColor.toUpperCase()}
            </span>
          </div>
        </div>

        <div>
          <label
            htmlFor="caption-bg-color"
            className="mb-1.5 block font-mono text-[10px] font-semibold tracking-widest text-neutral-500 uppercase"
          >
            Box Color
          </label>
          <div className="flex items-center gap-2 rounded-lg border border-neutral-300/70 bg-transparent px-2.5 py-1.5">
            <input
              id="caption-bg-color"
              type="color"
              value={style.backgroundColor}
              onChange={(e) => update("backgroundColor", e.target.value)}
              className="h-5 w-7 cursor-pointer border-0 bg-transparent p-0"
            />
            <span className="font-mono text-[11px] text-neutral-700">
              {style.backgroundColor.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="caption-bg-opacity"
            className="font-mono text-[10px] font-semibold tracking-widest text-neutral-500 uppercase"
          >
            Box Opacity
          </label>
          <span className="font-mono text-xs font-semibold text-[#111111]">
            {Math.round(style.backgroundOpacity * 100)}%
          </span>
        </div>
        <input
          id="caption-bg-opacity"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={style.backgroundOpacity}
          onChange={(e) => update("backgroundOpacity", Number(e.target.value))}
          className="w-full accent-neutral-800"
        />
      </div>

      {/* Outline Toggle */}
      <div className="flex items-center justify-between rounded-xl border border-neutral-300/70 bg-transparent/70 px-3.5 py-2.5">
        <div>
          <p className="text-xs font-semibold text-[#111111]">
            Text Outline &amp; Shadow
          </p>
          <p className="text-[11px] text-neutral-500">
            Improves legibility over bright frames.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={style.outline}
          onClick={() => update("outline", !style.outline)}
          className={`inline-flex h-5 w-10 items-center rounded-full p-0.5 transition ${
            style.outline
              ? "justify-end bg-neutral-800"
              : "justify-start bg-neutral-300"
          }`}
        >
          <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
        </button>
      </div>
    </div>
  );
}
