"use client";

import { useEffect, useRef, useState } from "react";
import type { TranscriptionResponse } from "@/types/captions";

const MAX_FILE_SIZE = 100 * 1024 * 1024;

type SelectedVideo = {
  file: File;
  url: string;
};

function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}

export default function VideoUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const videoUrlRef = useRef<string | null>(null);

  const [video, setVideo] = useState<SelectedVideo | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcription, setTranscription] =
    useState<TranscriptionResponse | null>(null);

  useEffect(() => {
    return () => {
      if (videoUrlRef.current) {
        URL.revokeObjectURL(videoUrlRef.current);
      }
    };
  }, []);

  function selectVideo(file?: File) {
    setError("");

    if (!file) return;

    const supportedTypes = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ];

    if (!supportedTypes.includes(file.type)) {
      setError("Please select an MP4, WebM, or MOV video.");
      return;
    }

    if (file.size === 0) {
      setError("The selected file is empty.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Please select a video smaller than 100 MB.");
      return;
    }

    if (videoUrlRef.current) {
      URL.revokeObjectURL(videoUrlRef.current);
    }

    const url = URL.createObjectURL(file);
    videoUrlRef.current = url;

    setDuration(null);
    setTranscription(null);
    setVideo({ file, url });
  }

  function removeVideo() {
    if (isTranscribing) return;

    if (videoUrlRef.current) {
      URL.revokeObjectURL(videoUrlRef.current);
      videoUrlRef.current = null;
    }

    setVideo(null);
    setDuration(null);
    setTranscription(null);
    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  async function handleGenerateCaptions() {
    if (!video || isTranscribing) return;

    setError("");
    setIsTranscribing(true);

    try {
      const formData = new FormData();
      formData.append("file", video.file);

      const res = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as TranscriptionResponse & {
        error?: string;
      };

      if (!res.ok) {
        setError(data.error ?? "Failed to generate captions.");
        return;
      }

      setTranscription(data);
    } catch {
      setError("Network error while generating captions. Please try again.");
    } finally {
      setIsTranscribing(false);
    }
  }

  function formatSize(bytes: number) {
    return bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
      : `${(bytes / 1024).toFixed(1)} KB`;
  }

  function formatDuration(seconds: number | null) {
    if (seconds === null || !Number.isFinite(seconds)) {
      return "Reading duration...";
    }

    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${minutes}:${String(secs).padStart(2, "0")}`;
  }

  return (
    <section className="w-full text-left">
      {!video ? (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            selectVideo(event.dataTransfer.files[0]);
          }}
          className={`rounded-2xl border-2 border-dashed p-10 text-center transition ${
            dragging
              ? "border-sky-500 bg-sky-50/70"
              : "border-neutral-300 bg-neutral-50/60 hover:border-neutral-400"
          }`}
        >
          <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-neutral-200 bg-white text-lg font-semibold text-[#111111] shadow-2xs">
            ↑
          </div>

          <h2 className="text-xl font-semibold text-[#111111]">
            Upload your video
          </h2>

          <p className="mt-2 text-sm text-neutral-600">
            Drag a video here or select one from your computer.
          </p>

          <p className="mt-1.5 font-mono text-xs text-neutral-400">
            MP4, WebM, or MOV · Maximum 100 MB
          </p>

          <input
            ref={inputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            className="sr-only"
            onChange={(event) => {
              selectVideo(event.target.files?.[0]);
              event.target.value = "";
            }}
            aria-label="Choose video file"
          />

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-6 rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800"
          >
            Choose video
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-5 py-4">
              <div>
                <h2 className="font-semibold text-[#111111]">Video preview</h2>
                <p className="mt-0.5 break-all text-sm text-neutral-500">
                  {video.file.name}
                </p>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                {isTranscribing
                  ? "Transcribing..."
                  : transcription
                    ? `${transcription.segments.length} captions ready`
                    : "Ready for captions"}
              </span>
            </div>

            <video
              key={video.url}
              src={video.url}
              controls
              playsInline
              preload="metadata"
              onLoadedMetadata={(event) => {
                const value = event.currentTarget.duration;
                setDuration(Number.isFinite(value) ? value : null);
              }}
              className="max-h-[480px] w-full bg-neutral-950"
            >
              Your browser does not support video playback.
            </video>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 px-5 py-4">
              <div className="flex flex-wrap gap-4 text-sm text-neutral-600">
                <p>
                  <span className="font-medium text-[#111111]">Size:</span>{" "}
                  {formatSize(video.file.size)}
                </p>
                <p>
                  <span className="font-medium text-[#111111]">Duration:</span>{" "}
                  {formatDuration(duration)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={removeVideo}
                  disabled={isTranscribing}
                  className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition hover:border-red-400 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Remove video
                </button>

                <button
                  type="button"
                  onClick={handleGenerateCaptions}
                  disabled={isTranscribing}
                  className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isTranscribing && (
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"
                    />
                  )}
                  {isTranscribing
                    ? "Generating captions..."
                    : transcription
                      ? "Regenerate captions"
                      : "Generate captions"}
                </button>
              </div>
            </div>
          </div>

          {isTranscribing && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 px-5 py-4 text-sm text-sky-800">
              Extracting audio with FFmpeg and transcribing speech with Whisper.
              This may take a few seconds...
            </div>
          )}

          {transcription && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-4">
                <div>
                  <h3 className="text-base font-semibold text-[#111111]">
                    Generated Captions
                  </h3>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {transcription.segments.length} timestamped segments
                    {transcription.language
                      ? ` · Language: ${transcription.language.toUpperCase()}`
                      : ""}
                  </p>
                </div>
              </div>

              {transcription.text && (
                <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4">
                  <p className="font-mono text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                    Full Transcript
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-700">
                    {transcription.text}
                  </p>
                </div>
              )}

              <div className="mt-5 space-y-2.5">
                {transcription.segments.length === 0 ? (
                  <p className="text-sm text-neutral-500">
                    No speech segments were detected in this video.
                  </p>
                ) : (
                  transcription.segments.map((segment) => (
                    <div
                      key={segment.id}
                      className="flex items-start gap-4 rounded-xl border border-neutral-200/80 bg-neutral-50/40 px-4 py-3"
                    >
                      <span className="shrink-0 rounded-md border border-neutral-200 bg-white px-2.5 py-1 font-mono text-xs text-neutral-600">
                        {formatTimestamp(segment.start)} →{" "}
                        {formatTimestamp(segment.end)}
                      </span>
                      <p className="text-sm text-[#111111]">{segment.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
        >
          {error}
        </p>
      )}
    </section>
  );
}
