# Caption Studio — Complete 10-Day SaaS Roadmap

## Vision
**Caption Studio** is a multi-user AI Video Captioning SaaS platform with an editorial **Bone & Carbon** (`#F3F1EC` / `#141414`) aesthetic. Creators can sign in, upload videos, generate frame-synchronized subtitles with OpenAI Whisper, customize caption placement/font/size/colors, export `.srt` and burned-in `.mp4` videos, and publish to YouTube and Instagram.

---

## Architecture Overview

```text
Landing / Auth (Bone & Carbon UI)
  └── SaaS Workspace (/dashboard)
        ├── Video Upload & Preview (MP4, WebM, MOV <= 100 MB)
        ├── POST /api/transcribe (FFmpeg 16kHz Mono MP3 -> OpenAI Whisper)
        ├── Frame-Synced Caption Overlay & Inline Editor
        ├── Caption Style Studio (Placement, Font, Size, Colors, Opacity)
        ├── Export (.SRT download + POST /api/export FFmpeg ASS Burn-in)
        └── Social Publishing (YouTube Data API v3 & Instagram Reels)
```

---

## 10-Day Execution Plan

### Day 1 — Design System, Docs & Editorial Landing Page
- Set up `docs/` documentation (`roadmap.md`, `delivered.md`).
- Add Bone & Carbon design tokens in `src/app/globals.css` and SaaS metadata in `src/app/layout.tsx`.
- Build floating carbon pill `src/components/Navbar.tsx`.
- Build split-screen SaaS landing page (`src/app/page.tsx`) matching the reference theme.
- Restyle `src/components/AuthForm.tsx` and `src/app/dashboard/page.tsx`.

### Day 2 — Real Authentication & Database Foundation
- Replace prototype auth with real user accounts, session management, and protected `/dashboard` & `/api/*` routes.
- Set up database schema for `User`, `Project`, and `SocialConnection`.

### Day 3 — AI Transcription Backend (`FFmpeg` + `Whisper`)
- Create `src/types/captions.ts` (`CaptionSegment`, `CaptionStyle`, `TranscriptionResponse`).
- Create `src/lib/ffmpeg.ts` with safe `execFile` execution, isolated temp directories, audio extraction (`16 kHz` mono MP3), and `finally` cleanup.
- Create `src/app/api/transcribe/route.ts` (Node.js runtime, MIME/size validation, Whisper `verbose_json` segment timestamps, error mapping).

### Day 4 — Frontend Transcription Integration
- Connect `src/components/VideoUploader.tsx` to `POST /api/transcribe`.
- Add "Generate Captions" action, loading/progress states, duplicate-request guard, and error alerts.

### Day 5 — Frame-Synced Caption Preview & Interactive Editor
- Build `src/components/CaptionOverlay.tsx` synced with video playback frames.
- Build `src/components/CaptionList.tsx` with active segment highlight, click-to-seek, and inline text/timestamp editing.

### Day 6 — Caption Placement & Style Customization Studio
- Build `src/components/CaptionStyleControls.tsx` for placement (`Top`, `Center`, `Bottom`, vertical offset), font family, font size, text/background colors, opacity, outline, and `16:9` / `9:16` safe-zone guides.

### Day 7 — SRT & Styled Burned-In MP4 Export
- Create `src/lib/srt.ts` for `.srt` subtitle download.
- Create `src/lib/ass.ts` and `src/app/api/export/route.ts` to burn styled captions into `.mp4` via FFmpeg.

### Day 8 — Project Persistence & SaaS Dashboard
- Save user projects, caption segments, and styles to the database.
- Add a Saved Projects list on `/dashboard` to reopen, duplicate, or delete projects.

### Day 9 — YouTube & Instagram Publishing Integrations
- Add OAuth + upload routes for YouTube Data API v3 (`/api/integrations/youtube`) and Instagram Graph API Reels (`/api/integrations/instagram`).
- Build `src/components/PublishModal.tsx` with metadata form and 1-click social-preset export fallback.

### Day 10 — Production Polish, Security & End-to-End Verification
- Add API rate limiting and final security review.
- Run `npx tsc --noEmit`, `npm run lint`, `npm run build`, and full E2E verification across upload, transcription, styling, export, and publishing.
