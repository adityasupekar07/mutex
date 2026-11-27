"use client";

import { DEFAULT_CAPTION_STYLE, type CaptionStyle } from "@/types/captions";

type CaptionStyleControlsProps = {
  style: CaptionStyle;
  onChange: (next: CaptionStyle) => void;
};

const fontOptions: Array<{ value: CaptionStyle["fontFamily"]; label: string }> = [
  { value: "sans", label: "Sans" },
  { value: "serif", label: "Serif" },
  { value: "mono", label: "Mono" },
];

const positionOptions: Array<{ value: CaptionStyle["position"]; label: string }> =
  [
    { value: "top", label: "Top" },
    { value: "center", label: "Center" },
    { value: "bottom", label: "Bottom" },
  ];

export default function CaptionStyleControls({
  style,
  onChange,
}: CaptionStyleControlsProps) {
  function update<K extends keyof CaptionStyle>(key: K, value: CaptionStyle[K]) {
    onChange({ ...style, [key]: value });
  }

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
        <div>
          <h3 className="text-base font-semibold text-[#111111]">
            Caption Style Studio
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            Changes preview live on the video above.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChange(DEFAULT_CAPTION_STYLE)}
          className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-600 transition hover:border-[#111111] hover:text-[#111111]"
        >
          Reset
        </button>
      </div>

      <div className="mt-5 space-y-5">
        {/* Placement */}
        <div>
          <label className="mb-2 block font-mono text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
            Placement
          </label>
          <div className="grid grid-cols-3 gap-2">
            {positionOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => update("position", opt.value)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  style.position === opt.value
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Font Family */}
        <div>
          <label className="mb-2 block font-mono text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
            Font Family
          </label>
          <div className="grid grid-cols-3 gap-2">
            {fontOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => update("fontFamily", opt.value)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  style.fontFamily === opt.value
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Font Size */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="caption-font-size"
              className="font-mono text-[11px] font-semibold tracking-wider text-neutral-500 uppercase"
            >
              Font Size
            </label>
            <span className="font-mono text-xs font-semibold text-[#111111]">
              {style.fontSize}px
            </span>
          </div>
          <input
            id="caption-font-size"
            type="range"
            min={16}
            max={48}
            step={1}
            value={style.fontSize}
            onChange={(e) => update("fontSize", Number(e.target.value))}
            className="w-full accent-[#111111]"
          />
        </div>

        {/* Colors */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="caption-text-color"
              className="mb-2 block font-mono text-[11px] font-semibold tracking-wider text-neutral-500 uppercase"
            >
              Text Color
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2">
              <input
                id="caption-text-color"
                type="color"
                value={style.textColor}
                onChange={(e) => update("textColor", e.target.value)}
                className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
              />
              <span className="font-mono text-xs text-neutral-700">
                {style.textColor.toUpperCase()}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="caption-bg-color"
              className="mb-2 block font-mono text-[11px] font-semibold tracking-wider text-neutral-500 uppercase"
            >
              Background
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2">
              <input
                id="caption-bg-color"
                type="color"
                value={style.backgroundColor}
                onChange={(e) => update("backgroundColor", e.target.value)}
                className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
              />
              <span className="font-mono text-xs text-neutral-700">
                {style.backgroundColor.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Background Opacity */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="caption-bg-opacity"
              className="font-mono text-[11px] font-semibold tracking-wider text-neutral-500 uppercase"
            >
              Background Opacity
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
            onChange={(e) =>
              update("backgroundOpacity", Number(e.target.value))
            }
            className="w-full accent-[#111111]"
          />
        </div>

        {/* Outline Toggle */}
        <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50/70 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-[#111111]">Text Outline</p>
            <p className="text-xs text-neutral-500">
              Adds crisp contrast shadow over bright frames.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={style.outline}
            onClick={() => update("outline", !style.outline)}
            className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 transition ${
              style.outline ? "justify-end bg-[#111111]" : "justify-start bg-neutral-300"
            }`}
          >
            <span className="h-5 w-5 rounded-full bg-white shadow-xs" />
          </button>
        </div>
      </div>
    </div>
  );
}
