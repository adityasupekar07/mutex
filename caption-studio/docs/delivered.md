# Caption Studio — Delivered Work Log

This document tracks every milestone and file delivered in `caption-studio`.

---

## Pre-Day 1 Baseline (Initial Prototype)
- **Next.js App Router + TypeScript + Tailwind CSS v4** initialized (`next@16.4.6`, `react@19.3.0`).
- **OpenAI SDK (`openai`)** installed in `package.json`.
- **Environment template** `.env.local` created (gitignored via `.env*`).
- **FFmpeg** verified on host (`ffmpeg version 8.1.1` at `/opt/homebrew/bin/ffmpeg`).
- **Prototype Auth UI** (`src/app/login/page.tsx`, `src/app/register/page.tsx`, `src/components/AuthForm.tsx`).
- **Tested `VideoUploader` component** (`src/components/VideoUploader.tsx`):
  - Supports MP4, WebM, and MOV up to 100 MB.
  - Drag-and-drop & file picker, in-browser video preview, duration reading, file removal, and validation errors.

---

## Day 1 — Light Studio Canvas Design System, `docs/` & SaaS UI
**Status:** Completed

### What Was Delivered
1. **Project Documentation (`docs/`)**
   - `docs/roadmap.md` — Complete 10-day SaaS implementation plan.
   - `docs/delivered.md` — Running log of delivered features and verification results.
2. **Light Studio Canvas Theme (`src/app/globals.css`, `src/app/layout.tsx`)**
   - Pure light canvas (`#FFFFFF`) with `.studio-grid` subtle architectural grid, deep ink (`#111111`), and soft-shadowed floating white cards.
   - Updated app metadata (`Caption Studio — AI Video Captioning SaaS`).
3. **Clean Light Navbar (`src/components/Navbar.tsx`)**
   - Minimalist light header with `captionstudio` brand mark, section links, and black pill `Get started` CTA.
4. **Interactive Light-Theme Landing Page (`src/app/page.tsx`)**
   - Studio grid hero with floating `AI Caption Mode` toggle, status notification pill, dashed selection bounding box with corner handles, colorful cursor-tag pills (`Whisper AI`, `Frame Sync`, `Font & Placement`, `YouTube & Reels`), and floating preview cards.
5. **100% Light Theme Across Auth & Dashboard (`src/components/AuthForm.tsx`, `src/app/dashboard/page.tsx`, `src/components/VideoUploader.tsx`)**
   - Migrated all pages and components — including `VideoUploader.tsx` — to the bright Light Studio Canvas theme while preserving all existing validation, upload, preview, and remove behavior.
   - Added a blurred light dashboard backdrop behind both `/login` and `/register` auth cards.
   - Added scroll-driven `ShowcaseCollage`, `ShareShowcase`, `PipelineDiagram`, `MonumentalBanner` (transparent fractured bust), gallery-style workflow cards, and sticky curtain-reveal `Footer`.

---

## Day 2 — Real Authentication & SQLite Database Foundation
**Status:** Completed

### What Was Delivered
1. **SQLite Database (`src/lib/db.ts`, `src/types/node-sqlite.d.ts`, `.gitignore`)**
   - Uses Node.js built-in `node:sqlite` (`DatabaseSync`) storing `data/caption-studio.db` (gitignored).
   - Created `users` and `projects` tables with WAL mode enabled.
2. **Cryptographic Session & Password Auth (`src/lib/auth.ts`)**
   - Password hashing via `crypto.scryptSync` + per-user random salt + `crypto.timingSafeEqual`.
   - Signed HTTP-only `cs_session` cookie (HMAC-SHA256, 7-day expiry).
3. **Auth API Route Handlers**
   - `POST /api/auth/register` (`src/app/api/auth/register/route.ts`) — Validates input, checks duplicate emails (`409`), creates user, and sets session cookie.
   - `POST /api/auth/login` (`src/app/api/auth/login/route.ts`) — Verifies credentials and sets session cookie.
   - `POST /api/auth/logout` (`src/app/api/auth/logout/route.ts`) — Clears session cookie.
   - `GET /api/auth/me` (`src/app/api/auth/me/route.ts`) — Returns current authenticated user or `401`.
4. **Protected Workspace & UI Integration**
   - Updated `src/components/AuthForm.tsx` to authenticate against `/api/auth/login` and `/api/auth/register` with loading & error states.
   - Added `src/components/SignOutButton.tsx` and protected `src/app/dashboard/page.tsx` via `getCurrentUser()` (redirects unauthenticated users to `/login`).

---

## Day 3 — AI Transcription Backend (`FFmpeg` + `Whisper`)
**Status:** Completed

### What Was Delivered
1. **Shared Caption Types (`src/types/captions.ts`)**
   - Defined `CaptionSegment`, `CaptionStyle`, `DEFAULT_CAPTION_STYLE`, and `TranscriptionResponse`.
2. **Safe FFmpeg Audio Extraction (`src/lib/ffmpeg.ts`)**
   - Added `withTempDir()` for isolated temporary directories with guaranteed `finally` cleanup.
   - Added `extractAudioToMp3()` using `execFile` (no shell interpolation) to extract compact 16 kHz mono MP3 audio, with `NoAudioStreamError` detection for silent videos.
3. **Transcription API Route (`src/app/api/transcribe/route.ts`)**
   - Enforces authenticated session (`getCurrentUser()`), `OPENAI_API_KEY` validation, MIME-to-extension mapping, 100 MB video upload limit, and 25 MB Whisper audio limit.
   - Calls OpenAI `whisper-1` with `response_format: "verbose_json"` and `timestamp_granularities: ["segment"]`, returning normalized `{ text, language, duration, segments }`.

---

## Day 4 — Frontend Transcription Integration
**Status:** Completed

### What Was Delivered
1. **Connected `VideoUploader.tsx` to `POST /api/transcribe`**
   - Added **Generate captions** button with loading spinner, processing banner, and duplicate-request prevention (`isTranscribing` guard).
   - Displays full transcript and timestamped caption segments (`MM:SS.d → MM:SS.d`) with language metadata.
   - Preserves all 5 existing uploader tests (select, preview, duration, remove, invalid/oversized error handling).

---

## Day 5 — Frame-Synced Caption Preview & Interactive Editor
**Status:** Completed

### What Was Delivered
1. **Live Video Caption Overlay (`src/components/CaptionOverlay.tsx`)**
   - Renders the currently active subtitle over the `<video>` frame, styled dynamically by `CaptionStyle`.
2. **Interactive Caption Timeline (`src/components/CaptionList.tsx`)**
   - Highlights the active segment during playback, supports **click-to-seek** to jump directly to any timestamp, and supports **inline text editing**.
3. **Frame-Accurate Sync (`src/components/VideoUploader.tsx`)**
   - Syncs `currentTime` via `requestAnimationFrame` + `onTimeUpdate`/`onSeeked` so captions switch cleanly on the exact frame.

---

## Day 6 — Caption Placement & Style Customization Studio
**Status:** Completed

### What Was Delivered
1. **Caption Style Studio (`src/components/CaptionStyleControls.tsx`)**
   - Live controls for **Placement** (`Top`, `Center`, `Bottom`), **Font Family** (`Sans`, `Serif`, `Mono`), **Font Size** (`16px`–`48px`), **Text & Background Colors**, **Background Opacity** (`0%`–`100%`), **Text Outline** toggle, and **Reset**.
2. **2-Column Studio Workspace (`src/components/VideoUploader.tsx`)**
   - Wired `captionStyle` state to both `CaptionOverlay` (live video preview) and `CaptionStyleControls`.

---

## Day 7 — `.SRT` & Styled Burned-In `.MP4` Video Export
**Status:** Completed

### What Was Delivered
1. **SRT & ASS Subtitle Generators (`src/lib/srt.ts`, `src/lib/ass.ts`)**
   - `segmentsToSrt()` exports standard `.srt` subtitle files.
   - `segmentsToAss()` converts `CaptionSegment[]` + `CaptionStyle` into ASS scripts preserving placement, font, size, colors, opacity, and outline.
2. **FFmpeg Burn-In & Export API (`src/lib/ffmpeg.ts`, `src/app/api/export/route.ts`)**
   - Added `burnSubtitlesIntoVideo()` using FFmpeg's `ass=` filter with safe path escaping.
   - Authenticated `POST /api/export` streams uploaded video to `/tmp`, renders `output.mp4`, returns downloadable attachment, and cleans up temp files in `finally`.
3. **Export Controls (`src/components/VideoUploader.tsx`)**
   - Added **Download .SRT** and **Export MP4** buttons with loading state and duplicate-click prevention.

---

## Day 8 — Project Persistence & Saved Projects Dashboard
**Status:** Completed

### What Was Delivered
1. **SQLite Project CRUD (`src/lib/db.ts`)**
   - Added `listProjectsByUser()`, `saveProject()`, and `deleteProject()` storing `segments` and `style` per user.
2. **Projects API Routes (`src/app/api/projects/route.ts`, `src/app/api/projects/[id]/route.ts`)**
   - Authenticated `GET` / `POST /api/projects` and `DELETE /api/projects/[id]`.
3. **Save & Reload UI (`src/components/VideoUploader.tsx`)**
   - Added **Save Project** button and **Saved Projects** list to apply saved captions/styles or delete old projects.

---

## Day 9 — YouTube & Instagram Publishing Integrations
**Status:** Completed

### What Was Delivered
1. **Publishing API Routes (`src/app/api/integrations/youtube/route.ts`, `src/app/api/integrations/instagram/route.ts`)**
   - YouTube Data API v3 multipart upload endpoint and Instagram Graph API Reels container/publish endpoint (with clear OAuth setup guidance when env tokens aren't configured).
2. **Social Publish Modal (`src/components/PublishModal.tsx`, `src/components/VideoUploader.tsx`)**
   - Platform switcher (`YouTube Shorts` / `Instagram Reels`), title/caption/hashtags editor, 1-click **Copy caption & tags**, and **Export MP4 & Open YouTube/Instagram** workflow.

---

## Day 10 — Rate Limiting, Security Hardening & E2E Verification
**Status:** Completed

### What Was Delivered
1. **API Rate Limiting (`src/lib/rate-limit.ts`)**
   - Added sliding/fixed-window rate limiting on `/api/auth/login`, `/api/auth/register`, `/api/transcribe`, and `/api/export` returning `429` + `Retry-After`.
2. **Full Production Verification**
   - Verified `npx tsc --noEmit`, `npm run lint`, `npm run build`, and live end-to-end API smoke tests across auth, projects CRUD, transcription, export, and social integration routes.

---

## Post-Day 10 Pro Editor & Quality Upgrade
**Status:** Completed

### What Was Delivered
1. **Expanded Typography & Presets (`src/app/layout.tsx`, `src/app/globals.css`, `src/types/captions.ts`, `src/lib/ass.ts`)**
   - Added 6 fonts (`Geist Sans`, `Space Grotesk`, `Bebas Neue`, `Playfair Display`, `Geist Mono`, `Caveat`), font weight, italic, uppercase, text alignment, letter spacing, fine vertical offset slider, and 1-click presets (`Classic Reel`, `Impact Shorts`, `Editorial`).
2. **Pro NLE Editor Workspace (`src/components/VideoUploader.tsx`, `src/components/CaptionList.tsx`, `src/components/CaptionStyleControls.tsx`)**
   - Added top editor toolbar, interactive visual timeline track with playhead scrubbing, tabbed **Cues** / **Style & Fonts** inspector, cue start/end timing editors, `+ Add cue` / delete controls, and `.cracked-border` fractured frame accents.
3. **Lossless-Grade Export (`src/lib/ffmpeg.ts`)**
   - Upgraded FFmpeg MP4 burn-in to `-crf 14 -preset medium -pix_fmt yuv420p -c:a aac -b:a 320k` to preserve original video resolution and crispness.
