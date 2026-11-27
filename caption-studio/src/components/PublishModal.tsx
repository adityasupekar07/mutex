"use client";

import { useState } from "react";

type PublishModalProps = {
  open: boolean;
  defaultTitle: string;
  transcriptText: string;
  isExporting: boolean;
  onClose: () => void;
  onExportMp4: () => Promise<void>;
};

export default function PublishModal({
  open,
  defaultTitle,
  transcriptText,
  isExporting,
  onClose,
  onExportMp4,
}: PublishModalProps) {
  const [platform, setPlatform] = useState<"youtube" | "instagram">("youtube");
  const [title, setTitle] = useState(defaultTitle);
  const [caption, setCaption] = useState(
    transcriptText ? `${transcriptText.slice(0, 220)}\n\n#captions #shorts #reels` : "#captions #shorts #reels"
  );
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  if (!open) return null;

  async function handleCopyMetadata() {
    const text =
      platform === "youtube" ? `${title}\n\n${caption}` : caption;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleExportAndOpen() {
    setStatusMessage("");
    await onExportMp4();
    const targetUrl =
      platform === "youtube"
        ? "https://studio.youtube.com"
        : "https://www.instagram.com";
    window.open(targetUrl, "_blank", "noopener,noreferrer");
    setStatusMessage(
      `Captioned MP4 downloaded. Opened ${platform === "youtube" ? "YouTube Studio" : "Instagram"} in a new tab.`
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Publish captioned video"
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/75 px-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-7 shadow-[0_24px_70px_rgba(0,0,0,0.14)]">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
          <div>
            <h3 className="text-lg font-bold text-[#111111]">
              Publish to Social
            </h3>
            <p className="text-xs text-neutral-500">
              Export burned-in MP4 and prepare metadata for YouTube or Instagram.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close publish modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-sm text-neutral-500 transition hover:border-[#111111] hover:text-[#111111]"
          >
            ✕
          </button>
        </div>

        {/* Platform Switcher */}
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPlatform("youtube")}
            className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              platform === "youtube"
                ? "border-[#111111] bg-[#111111] text-white"
                : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400"
            }`}
          >
            YouTube Shorts
          </button>
          <button
            type="button"
            onClick={() => setPlatform("instagram")}
            className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              platform === "instagram"
                ? "border-[#111111] bg-[#111111] text-white"
                : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400"
            }`}
          >
            Instagram Reels
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {platform === "youtube" && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                Video Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111] focus:bg-white"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              {platform === "youtube" ? "Description & Hashtags" : "Reel Caption & Hashtags"}
            </label>
            <textarea
              rows={4}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111] focus:bg-white"
            />
          </div>
        </div>

        {statusMessage && (
          <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
            {statusMessage}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCopyMetadata}
            className="rounded-full border border-neutral-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#111111] transition hover:border-[#111111]"
          >
            {copied ? "Copied ✓" : "Copy caption & tags"}
          </button>

          <button
            type="button"
            onClick={handleExportAndOpen}
            disabled={isExporting}
            className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-60"
          >
            {isExporting
              ? "Rendering MP4..."
              : `Export MP4 & Open ${platform === "youtube" ? "YouTube" : "Instagram"}`}
          </button>
        </div>
      </div>
    </div>
  );
}
