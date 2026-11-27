"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import CaptionList from "@/components/CaptionList";
import CaptionOverlay from "@/components/CaptionOverlay";
import CaptionStyleControls from "@/components/CaptionStyleControls";
import PublishModal from "@/components/PublishModal";
import type { ProjectRecord } from "@/lib/db";
import { segmentsToSrt } from "@/lib/srt";
import {
  DEFAULT_CAPTION_STYLE,
  type CaptionSegment,
  type CaptionStyle,
  type TranscriptionResponse,
} from "@/types/captions";

const MAX_FILE_SIZE = 100 * 1024 * 1024;

type SelectedVideo = {
  file: File;
  url: string;
};

export default function VideoUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoUrlRef = useRef<string | null>(null);

  const [video, setVideo] = useState<SelectedVideo | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [activeProjectId, setActiveProjectId] = useState<string | undefined>(
    undefined
  );
  const [savedProjects, setSavedProjects] = useState<ProjectRecord[]>([]);
  const [transcriptText, setTranscriptText] = useState("");
  const [language, setLanguage] = useState<string | undefined>(undefined);
  const [segments, setSegments] = useState<CaptionSegment[]>([]);
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>(
    DEFAULT_CAPTION_STYLE
  );

  useEffect(() => {
    void fetch("/api/projects")
      .then((res) => (res.ok ? res.json() : { projects: [] }))
      .then((data: { projects?: ProjectRecord[] }) => {
        if (Array.isArray(data.projects)) {
          setSavedProjects(data.projects);
        }
      })
      .catch(() => {});

    return () => {
      if (videoUrlRef.current) {
        URL.revokeObjectURL(videoUrlRef.current);
      }
    };
  }, []);

  // Frame-accurate playback time sync while playing
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;

    const syncFrame = () => {
      if (videoRef.current) {
        setCurrentTime(videoRef.current.currentTime);
      }
      rafId = window.requestAnimationFrame(syncFrame);
    };

    rafId = window.requestAnimationFrame(syncFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const activeSegment = useMemo(() => {
    return (
      segments.find(
        (seg) => currentTime >= seg.start && currentTime <= seg.end
      ) ?? null
    );
  }, [segments, currentTime]);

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
    setCurrentTime(0);
    setIsPlaying(false);
    setActiveProjectId(undefined);
    setSaveMessage("");
    setTranscriptText("");
    setLanguage(undefined);
    setSegments([]);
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
    setCurrentTime(0);
    setIsPlaying(false);
    setActiveProjectId(undefined);
    setSaveMessage("");
    setTranscriptText("");
    setLanguage(undefined);
    setSegments([]);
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

      setTranscriptText(data.text);
      setLanguage(data.language);
      setSegments(data.segments);
    } catch {
      setError("Network error while generating captions. Please try again.");
    } finally {
      setIsTranscribing(false);
    }
  }

  function handleSeek(seconds: number) {
    if (!videoRef.current) return;
    videoRef.current.currentTime = seconds;
    setCurrentTime(seconds);
    void videoRef.current.play().catch(() => {});
  }

  function handleUpdateSegmentText(id: number, text: string) {
    setSegments((prev) =>
      prev.map((seg) => (seg.id === id ? { ...seg, text } : seg))
    );
  }

  async function handleSaveProject() {
    if (segments.length === 0 || isSaving) return;
    setError("");
    setSaveMessage("");
    setIsSaving(true);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeProjectId,
          title: video?.file.name ?? "Untitled Project",
          segments,
          style: captionStyle,
        }),
      });

      const data = (await res.json()) as {
        project?: ProjectRecord;
        error?: string;
      };

      if (!res.ok || !data.project) {
        setError(data.error ?? "Failed to save project.");
        return;
      }

      const saved = data.project;
      setActiveProjectId(saved.id);
      setSaveMessage("Saved");
      setSavedProjects((prev) => [
        saved,
        ...prev.filter((p) => p.id !== saved.id),
      ]);
    } catch {
      setError("Network error while saving project.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteProject(id: string) {
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSavedProjects((prev) => prev.filter((p) => p.id !== id));
        if (activeProjectId === id) {
          setActiveProjectId(undefined);
        }
      }
    } catch {
      // ignore
    }
  }

  function handleLoadProject(project: ProjectRecord) {
    setActiveProjectId(project.id);
    setSegments(project.segments);
    setCaptionStyle(project.style);
    setSaveMessage("");
  }

  function handleDownloadSrt() {
    if (segments.length === 0) return;
    const srt = segmentsToSrt(segments);
    const blob = new Blob([srt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const baseName = video?.file.name.replace(/\.[^.]+$/, "") || "captions";
    a.href = url;
    a.download = `${baseName}.srt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleExportMp4() {
    if (!video || segments.length === 0 || isExporting) return;

    setError("");
    setIsExporting(true);

    try {
      const formData = new FormData();
      formData.append("file", video.file);
      formData.append("segments", JSON.stringify(segments));
      formData.append("style", JSON.stringify(captionStyle));

      const res = await fetch("/api/export", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Failed to export captioned video.");
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const baseName = video.file.name.replace(/\.[^.]+$/, "") || "video";
      a.href = url;
      a.download = `${baseName}-captioned.mp4`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Network error while exporting video. Please try again.");
    } finally {
      setIsExporting(false);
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

  const hasCaptions = segments.length > 0 || transcriptText.length > 0;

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
                  : hasCaptions
                    ? `${segments.length} captions synced`
                    : "Ready for captions"}
              </span>
            </div>

            <div className="relative bg-neutral-950">
              <video
                ref={videoRef}
                key={video.url}
                src={video.url}
                controls
                playsInline
                preload="metadata"
                onLoadedMetadata={(event) => {
                  const value = event.currentTarget.duration;
                  setDuration(Number.isFinite(value) ? value : null);
                }}
                onTimeUpdate={(event) =>
                  setCurrentTime(event.currentTarget.currentTime)
                }
                onSeeked={(event) =>
                  setCurrentTime(event.currentTarget.currentTime)
                }
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                className="max-h-[480px] w-full bg-neutral-950"
              >
                Your browser does not support video playback.
              </video>

              <CaptionOverlay segment={activeSegment} style={captionStyle} />
            </div>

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
                    : hasCaptions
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

          {hasCaptions && (
            <div className="grid gap-6 lg:grid-cols-[1.25fr_0.95fr]">
              <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
                  <div>
                    <h3 className="text-base font-semibold text-[#111111]">
                      Caption Timeline &amp; Editor
                    </h3>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      Click any timestamp to jump to that frame, or edit caption
                      text inline.
                      {language ? ` · Language: ${language.toUpperCase()}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveProject}
                      disabled={segments.length === 0 || isSaving}
                      className="rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50"
                    >
                      {isSaving
                        ? "Saving..."
                        : saveMessage
                          ? "Saved ✓"
                          : "Save Project"}
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadSrt}
                      disabled={segments.length === 0}
                      className="rounded-full border border-neutral-300 bg-white px-4 py-1.5 text-xs font-semibold text-[#111111] transition hover:border-[#111111] disabled:opacity-50"
                    >
                      Download .SRT
                    </button>

                    <button
                      type="button"
                      onClick={handleExportMp4}
                      disabled={segments.length === 0 || isExporting}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isExporting && (
                        <span
                          aria-hidden="true"
                          className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent"
                        />
                      )}
                      {isExporting ? "Rendering MP4..." : "Export MP4"}
                    </button>

                    <button
                      type="button"
                      onClick={() => setPublishOpen(true)}
                      disabled={segments.length === 0}
                      className="rounded-full border border-sky-300 bg-sky-50 px-4 py-1.5 text-xs font-semibold text-sky-800 transition hover:bg-sky-100 disabled:opacity-50"
                    >
                      Publish YT / IG
                    </button>
                  </div>
                </div>

                {transcriptText && (
                  <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4">
                    <p className="font-mono text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                      Full Transcript
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-neutral-700">
                      {transcriptText}
                    </p>
                  </div>
                )}

                <div className="mt-5">
                  <CaptionList
                    segments={segments}
                    activeSegmentId={activeSegment?.id ?? null}
                    onSeek={handleSeek}
                    onUpdateText={handleUpdateSegmentText}
                  />
                </div>
              </div>

              <CaptionStyleControls
                style={captionStyle}
                onChange={setCaptionStyle}
              />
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

      {savedProjects.length > 0 && (
        <div className="mt-8 rounded-2xl border border-neutral-200 bg-neutral-50/50 p-5">
          <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
            <h3 className="text-sm font-semibold text-[#111111]">
              Saved Projects ({savedProjects.length})
            </h3>
            <span className="font-mono text-[11px] text-neutral-500">
              Stored in your account
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {savedProjects.map((project) => (
              <div
                key={project.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#111111]">
                    {project.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-neutral-500">
                    {project.segments.length} segments ·{" "}
                    {project.style.position}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {video && (
                    <button
                      type="button"
                      onClick={() => handleLoadProject(project)}
                      className="rounded-full border border-neutral-200 px-3 py-1 text-xs font-medium text-[#111111] transition hover:border-[#111111]"
                    >
                      Apply
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteProject(project.id)}
                    className="rounded-full border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-500 transition hover:border-red-300 hover:text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <PublishModal
        open={publishOpen}
        defaultTitle={video?.file.name.replace(/\.[^.]+$/, "") || "Captioned Reel"}
        transcriptText={transcriptText}
        isExporting={isExporting}
        onClose={() => setPublishOpen(false)}
        onExportMp4={handleExportMp4}
      />
    </section>
  );
}
