"use client";

import { useEffect, useRef, useState } from "react";

const MAX_FILE_SIZE = 100 * 1024 * 1024;

type SelectedVideo = {
  file: File;
  url: string;
};

export default function VideoUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const videoUrlRef = useRef<string | null>(null);

  const [video, setVideo] = useState<SelectedVideo | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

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
    setVideo({ file, url });
  }

  function removeVideo() {
    if (videoUrlRef.current) {
      URL.revokeObjectURL(videoUrlRef.current);
      videoUrlRef.current = null;
    }

    setVideo(null);
    setDuration(null);
    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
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
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-5 py-4">
            <div>
              <h2 className="font-semibold text-[#111111]">Video preview</h2>
              <p className="mt-0.5 break-all text-sm text-neutral-500">
                {video.file.name}
              </p>
            </div>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              Ready for captions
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

            <button
              type="button"
              onClick={removeVideo}
              className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition hover:border-red-400 hover:text-red-600"
            >
              Remove video
            </button>
          </div>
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
