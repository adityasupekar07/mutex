"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import CaptionList from "@/components/CaptionList";
import CaptionOverlay from "@/components/CaptionOverlay";
import CaptionStyleControls from "@/components/CaptionStyleControls";
import EditorTimeline from "@/components/EditorTimeline";
import PublishModal from "@/components/PublishModal";
import type { ProjectRecord } from "@/lib/db";
import { segmentsToSrt } from "@/lib/srt";
import {
  DEFAULT_CAPTION_STYLE,
  type CaptionSegment,
  type CaptionStyle,
  type TranscriptionResponse,
  type VideoFrameRatio,
} from "@/types/captions";

const MAX_FILE_SIZE = 100 * 1024 * 1024;

type SelectedVideo = {
  file: File;
  url: string;
};

export default function VideoUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const videoUrlRef = useRef<string | null>(null);

  const [video, setVideo] = useState<SelectedVideo | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [perFramePosition, setPerFramePosition] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const [inspectorTab, setInspectorTab] = useState<"cues" | "style">("cues");
  const [showOverlay, setShowOverlay] = useState(true);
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
    const onFullscreenChange = () => {
      if (
        document.fullscreenElement &&
        document.fullscreenElement === videoRef.current &&
        playerContainerRef.current
      ) {
        void document
          .exitFullscreen()
          .then(() => playerContainerRef.current?.requestFullscreen())
          .catch(() => {});
        return;
      }
      setIsFullscreen(
        Boolean(
          document.fullscreenElement &&
            document.fullscreenElement === playerContainerRef.current
        )
      );
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  async function toggleFullscreen() {
    const container = playerContainerRef.current;
    if (!container) return;

    if (document.fullscreenElement === container) {
      await document.exitFullscreen();
    } else {
      await container.requestFullscreen();
    }
  }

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

    const supportedTypes = ["video/mp4", "video/webm", "video/quicktime"];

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
      setShowOverlay(true);
      if (data.segments.length > 0 && videoRef.current) {
        const firstStart = data.segments[0].start;
        videoRef.current.currentTime = firstStart;
        setCurrentTime(firstStart);
      }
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

  function handleUpdateSegment(
    id: number,
    patch: Partial<
      Pick<
        CaptionSegment,
        "text" | "start" | "end" | "wordStyles" | "horizontalOffset" | "verticalOffset"
      >
    >
  ) {
    setSegments((prev) =>
      prev.map((seg) => (seg.id === id ? { ...seg, ...patch } : seg))
    );
  }

  function stepFrame(deltaSeconds: number) {
    if (!videoRef.current) return;
    const maxT = duration ?? videoRef.current.duration ?? 0;
    const next = Math.max(
      0,
      Math.min(maxT > 0 ? maxT : 9999, videoRef.current.currentTime + deltaSeconds)
    );
    videoRef.current.currentTime = next;
    setCurrentTime(next);
  }

  function handleAddSegment() {
    const nextId =
      segments.length > 0 ? Math.max(...segments.map((s) => s.id)) + 1 : 0;
    const start = Number(currentTime.toFixed(1));
    const end = Number((start + 2.5).toFixed(1));
    setSegments((prev) => [
      ...prev,
      { id: nextId, start, end, text: "New caption cue" },
    ]);
    setInspectorTab("cues");
  }

  function handleDeleteSegment(id: number) {
    setSegments((prev) => prev.filter((seg) => seg.id !== id));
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
    setCaptionStyle({ ...DEFAULT_CAPTION_STYLE, ...project.style });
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
      return "0:00";
    }

    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${minutes}:${String(secs).padStart(2, "0")}`;
  }

  return (
    <section className="w-full text-left">
      {!video ? (
        <div className="drop-shadow-[0_18px_40px_rgba(0,0,0,0.08)]">
          <div className="torn-card-c bg-white/95 p-6 sm:p-8">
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
          className={`cracked-border rounded-2xl border-2 border-dashed p-10 text-center transition ${
            dragging
              ? "border-sky-500 bg-sky-50/70"
              : "border-neutral-300 bg-white/85 backdrop-blur-xs hover:border-neutral-400"
          }`}
        >
          <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-neutral-200 bg-white text-lg font-semibold text-[#111111] shadow-sm">
            ↑
          </div>

          <h2 className="text-xl font-semibold text-[#111111]">
            Upload your video
          </h2>

          <p className="mt-2 text-sm text-neutral-700">
            Drag a video here or select one from your computer (original quality
            preserved).
          </p>

          <p className="mt-1.5 font-mono text-xs text-neutral-500">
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
            className="mt-6 rounded-full bg-neutral-800 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-neutral-700"
          >
            Choose video
          </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative left-1/2 w-[calc(100vw-2rem)] max-w-[1440px] -translate-x-1/2 sm:w-[calc(100vw-4rem)]">
          <div className="space-y-6">
          {/* Top NLE Editor Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1 py-2">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={removeVideo}
                disabled={isTranscribing || isExporting}
                aria-label="Back to studio upload"
                title="Back to studio upload"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-white/80 text-[#111111] shadow-2xs transition hover:border-[#111111] disabled:opacity-40"
              >
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                  className="h-4 w-4"
                >
                  <path
                    d="M12.5 5L7.5 10L12.5 15"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                  <p className="truncate text-sm font-semibold text-[#111111]">
                    {video.file.name}
                  </p>
                </div>
                <p className="mt-0.5 font-mono text-[11px] text-neutral-500">
                  {formatSize(video.file.size)} · {formatDuration(duration)} ·
                  Lossless source
                  {language ? ` · ${language.toUpperCase()}` : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleGenerateCaptions}
                disabled={isTranscribing}
                className="inline-flex items-center gap-1.5 rounded-full bg-neutral-800 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-700 disabled:opacity-60"
              >
                {isTranscribing && (
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent"
                  />
                )}
                {isTranscribing
                  ? "Transcribing..."
                  : segments.length > 0
                    ? "Regenerate"
                    : "Generate captions"}
              </button>

              <button
                type="button"
                onClick={handleSaveProject}
                disabled={segments.length === 0 || isSaving}
                className="rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-40"
              >
                {isSaving ? "Saving..." : saveMessage ? "Saved ✓" : "Save"}
              </button>

              <button
                type="button"
                onClick={handleDownloadSrt}
                disabled={segments.length === 0}
                className="rounded-full border border-neutral-300 bg-transparent px-3.5 py-1.5 text-xs font-semibold text-[#111111] transition hover:border-[#111111] disabled:opacity-40"
              >
                .SRT
              </button>

              <button
                type="button"
                onClick={handleExportMp4}
                disabled={segments.length === 0 || isExporting}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-800 bg-neutral-800 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-700 disabled:opacity-40"
              >
                {isExporting ? "Rendering..." : "Export MP4"}
              </button>

              <button
                type="button"
                onClick={() => setPublishOpen(true)}
                disabled={segments.length === 0}
                className="rounded-full border border-sky-300 bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-sky-800 transition hover:bg-sky-100 disabled:opacity-40"
              >
                Publish
              </button>

              <button
                type="button"
                onClick={removeVideo}
                disabled={isTranscribing}
                className="rounded-full border border-neutral-300/80 bg-transparent px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:border-red-300 hover:text-red-600 disabled:opacity-40"
              >
                Remove
              </button>
            </div>
          </div>

          {isTranscribing && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/80 px-4 py-2.5 text-xs font-medium text-sky-800">
              Extracting audio with FFmpeg and transcribing speech into 2–3 word cues...
            </div>
          )}

          {isExporting && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-xs font-medium text-emerald-800">
              Burning your styled &amp; positioned captions into the MP4 video...
            </div>
          )}

          {/* Main 2-Pane NLE Editor Split */}
          <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            {/* Left Pane: Video Canvas + Visual Timeline Track */}
            <div className="flex flex-col justify-between gap-4 bg-transparent">
              <div
                ref={playerContainerRef}
                className={`relative overflow-hidden border border-neutral-800 bg-neutral-950 shadow-inner ${
                  isFullscreen
                    ? "flex h-screen w-screen items-center justify-center rounded-none border-0"
                    : "rounded-xl"
                }`}
              >
                <video
                  ref={videoRef}
                  key={video.url}
                  src={video.url}
                  controls
                  controlsList="nofullscreen"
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
                  className={
                    isFullscreen
                      ? "h-full w-full bg-neutral-950 object-contain"
                      : captionStyle.frameRatio &&
                          captionStyle.frameRatio !== "original"
                        ? `mx-auto max-h-[460px] w-full bg-neutral-950 object-cover ${
                            captionStyle.frameRatio === "9:16"
                              ? "aspect-[9/16] max-w-[270px]"
                              : captionStyle.frameRatio === "16:9"
                                ? "aspect-video"
                                : captionStyle.frameRatio === "1:1"
                                  ? "aspect-square max-w-[420px]"
                                  : "aspect-[4/5] max-w-[340px]"
                          }`
                        : "max-h-[460px] w-full bg-neutral-950"
                  }
                >
                  Your browser does not support video playback.
                </video>

                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  title={isFullscreen ? "Exit fullscreen" : "Fullscreen with captions"}
                  className="absolute top-3 right-3 z-20 rounded-lg border border-white/20 bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs transition hover:bg-black/85"
                >
                  {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                </button>

                {showOverlay && (
                  <CaptionOverlay
                    segment={activeSegment}
                    style={captionStyle}
                    videoRef={videoRef}
                    onPositionChange={({ horizontalOffset, verticalOffset }) => {
                      if (perFramePosition && activeSegment) {
                        handleUpdateSegment(activeSegment.id, {
                          horizontalOffset,
                          verticalOffset,
                        });
                        return;
                      }
                      setCaptionStyle((prev) => ({
                        ...prev,
                        horizontalOffset,
                        verticalOffset,
                        position:
                          verticalOffset < 30
                            ? "top"
                            : verticalOffset > 70
                              ? "bottom"
                              : "center",
                      }));
                    }}
                  />
                )}
              </div>

              {/* Frame Aspect Ratio & Frame-by-Frame Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-300/70 px-3 py-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[10px] font-semibold text-neutral-500 uppercase">
                    Frame:
                  </span>
                  {(
                    [
                      { value: "original", label: "Original" },
                      { value: "9:16", label: "9:16" },
                      { value: "16:9", label: "16:9" },
                      { value: "1:1", label: "1:1" },
                      { value: "4:5", label: "4:5" },
                    ] as Array<{ value: VideoFrameRatio; label: string }>
                  ).map((ratio) => (
                    <button
                      key={ratio.value}
                      type="button"
                      onClick={() =>
                        setCaptionStyle((prev) => ({
                          ...prev,
                          frameRatio: ratio.value,
                        }))
                      }
                      className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold transition ${
                        (captionStyle.frameRatio ?? "original") === ratio.value
                          ? "border-neutral-800 bg-neutral-800 text-white"
                          : "border-neutral-300/80 text-neutral-700 hover:border-neutral-500"
                      }`}
                    >
                      {ratio.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepFrame(-1 / 30)}
                    className="rounded border border-neutral-300 px-2 py-0.5 font-mono text-[10px] font-semibold text-neutral-700 hover:border-neutral-800"
                  >
                    −1f
                  </button>
                  <button
                    type="button"
                    onClick={() => stepFrame(1 / 30)}
                    className="rounded border border-neutral-300 px-2 py-0.5 font-mono text-[10px] font-semibold text-neutral-700 hover:border-neutral-800"
                  >
                    +1f
                  </button>
                  <button
                    type="button"
                    onClick={() => setPerFramePosition((p) => !p)}
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold transition ${
                      perFramePosition
                        ? "border-sky-500 bg-sky-500 text-white"
                        : "border-neutral-300 text-neutral-700 hover:border-neutral-800"
                    }`}
                    title="Drag caption to set position only for the active cue frame"
                  >
                    {perFramePosition ? "This Frame Pos" : "Global Pos"}
                  </button>
                </div>
              </div>

              <EditorTimeline
                duration={duration}
                currentTime={currentTime}
                segments={segments}
                activeSegment={activeSegment}
                captionStyle={captionStyle}
                showOverlay={showOverlay}
                onToggleOverlay={() => setShowOverlay((prev) => !prev)}
                onSeek={handleSeek}
              />
            </div>

            {/* Right Pane: Tabbed Pro Inspector */}
            <div className="flex flex-col bg-transparent lg:min-h-0">
              <div className="grid shrink-0 grid-cols-2 border-b border-neutral-300/60">
                <button
                  type="button"
                  onClick={() => setInspectorTab("cues")}
                  className={`py-3 font-mono text-xs font-semibold tracking-wider uppercase transition ${
                    inspectorTab === "cues"
                      ? "border-b-2 border-neutral-800 bg-transparent text-[#111111]"
                      : "bg-transparent text-neutral-600 hover:text-[#111111]"
                  }`}
                >
                  Cues ({segments.length})
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab("style")}
                  className={`py-3 font-mono text-xs font-semibold tracking-wider uppercase transition ${
                    inspectorTab === "style"
                      ? "border-b-2 border-neutral-800 bg-transparent text-[#111111]"
                      : "bg-transparent text-neutral-600 hover:text-[#111111]"
                  }`}
                >
                  Style &amp; Fonts
                </button>
              </div>

              <div className="relative flex-1 pt-4 sm:pt-5 lg:min-h-0">
                <div className="lg:absolute lg:inset-x-0 lg:top-5 lg:bottom-0 lg:flex lg:flex-col lg:overflow-hidden">
                  {inspectorTab === "cues" ? (
                    <div className="flex h-full min-h-0 flex-col gap-4">
                      {transcriptText && (
                        <div className="shrink-0 rounded-xl border border-neutral-300/60 bg-transparent p-3">
                          <p className="font-mono text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
                            Transcript
                          </p>
                          <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-neutral-700">
                            {transcriptText}
                          </p>
                        </div>
                      )}
                      <div className="flex min-h-0 flex-1 flex-col">
                        <CaptionList
                          segments={segments}
                          activeSegmentId={activeSegment?.id ?? null}
                          onSeek={handleSeek}
                          onUpdateSegment={handleUpdateSegment}
                          onAddSegment={handleAddSegment}
                          onDeleteSegment={handleDeleteSegment}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="h-full overflow-y-auto pr-1">
                      <CaptionStyleControls
                        style={captionStyle}
                        onChange={setCaptionStyle}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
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

      {savedProjects.length > 0 && (
        <div className="mt-8 rounded-2xl border border-neutral-300/70 bg-transparent p-5">
          <div className="flex items-center justify-between border-b border-neutral-300/60 pb-3">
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
                className="flex items-center justify-between gap-3 rounded-xl border border-neutral-300/70 bg-transparent px-4 py-3"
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
        defaultTitle={
          video?.file.name.replace(/\.[^.]+$/, "") || "Captioned Reel"
        }
        transcriptText={transcriptText}
        isExporting={isExporting}
        onClose={() => setPublishOpen(false)}
        onExportMp4={handleExportMp4}
      />
    </section>
  );
}
