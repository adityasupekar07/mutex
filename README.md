# Caption Studio

An AI-powered video captioning SaaS built with **Next.js 16 (App Router, Turbopack)**, **MongoDB Atlas**, **Upstash Redis**, **FFmpeg + Python Pillow**, **Firebase Google Sign-In**, **Email OTP verification**, and **Razorpay** payments.

Upload videos, generate frame-synchronized 2–3 word captions, customize individual words (font family, size, color, highlight, bold/italic/underline/uppercase), switch aspect ratios (`Original`, `9:16`, `16:9`, `1:1`, `4:5`), and export burned-in MP4s or `.SRT` subtitles.

---

## Features

- **AI Speech-to-Captions (`/api/transcribe`)**
  - Extracts audio with FFmpeg and transcribes via **Groq**, **OpenAI**, or **OpenRouter** into tight 2–3 word frame-synced cues.
- **Cue & Word Studio (`CaptionList.tsx`, `CaptionOverlay.tsx`)**
  - Edit cue text and timestamps inline, jump to any cue, or click any individual word to customize:
    - Direct word text
    - **14 font families** (`Geist Sans`, `Grotesk`, `Bebas Neue`, `Playfair`, `Mono`, `Caveat`, `Anton`, `Oswald`, `Montserrat`, `Poppins`, `Cinzel`, `Lora`, `JetBrains Mono`, `Bangers`)
    - Custom **word font size** (`12px`–`72px` slider + `Auto` reset)
    - **Full `<input type="color">` pickers** + quick swatches for Text Color and Highlight Background
    - **Bold (`B`)**, **Italic (`I`)**, **Underline (`U`)**, **Uppercase (`AA`)**, **Apply to all**, and **Reset**
- **Multi-Frame & Frame-by-Frame Video Editor (`VideoUploader.tsx`, `EditorTimeline.tsx`)**
  - Aspect ratio presets (`Original`, `9:16`, `16:9`, `1:1`, `4:5`), drag-and-drop caption positioning (global or per-frame), `−1f` / `+1f` frame stepping, and interactive multi-track timeline.
- **High-Quality Export (`/api/export`)**
  - Server-side MP4 subtitle burn-in via **FFmpeg `libass`** (`src/lib/ass.ts`) or **Python 3 + Pillow** RGBA overlay fallback (`src/lib/ffmpeg.ts`) supporting per-word fonts, sizes, highlights, colors, and underlines, plus instant `.SRT` download.
- **Authentication & Verification**
  - **Email + Password with 6-digit OTP Registration** (`/api/auth/register/send-otp`, `/api/auth/register/verify-otp`): No account is created or logged in until the OTP is verified.
  - **Forgot Password with Email OTP Reset** (`/api/auth/forgot-password/send-otp`, `/api/auth/forgot-password/reset`): Resets password hash and increments `tokenVersion` to invalidate old sessions.
  - **Firebase Google Sign-In** (`/api/auth/firebase`): Popup on desktop with automatic `signInWithRedirect` fallback on mobile browsers.
- **Credits & Razorpay Billing**
  - Atomic credit deductions (`deductUserCredits`) and automatic refunds on failed jobs (`refundUserCredits`).
  - **Razorpay Checkout** (`/api/payments/razorpay/order`, `/api/payments/razorpay/verify`): Credits are only granted idempotently after HMAC-SHA256 signature verification and server-side confirmation from Razorpay's Orders & Payments APIs.

---

## System Architecture

```mermaid
flowchart TB
    Client["Browser / Mobile (Next.js React 19 UI)"]

    subgraph App["Next.js 16 App Router (Port 3000)"]
        Pages["Pages: /, /dashboard, /account, /login, /register"]
        AuthAPI["Auth & OTP APIs (/api/auth/*)"]
        MediaAPI["Media APIs (/api/transcribe, /api/export)"]
        BillingAPI["Billing APIs (/api/payments/razorpay/*)"]
        DataAPI["Account & Projects APIs (/api/account, /api/projects/*)"]
        Cache["Cache-Aside & Distributed Rate Limiter"]
    end

    Mongo[("MongoDB Atlas\n(users, projects, tasks, orders, OTP TTL)")]
    Redis[("Upstash Redis (TLS)\n(Cache + Rate Limiting)")]
    FFmpeg["FFmpeg + Python 3 Pillow"]
    AI["Groq / OpenAI / OpenRouter"]
    Mail["Gmail SMTP / Resend"]
    Razorpay["Razorpay Orders & Payments API"]
    Firebase["Firebase Auth (Google)"]

    Client --> Pages
    Client --> AuthAPI & MediaAPI & BillingAPI & DataAPI
    AuthAPI & MediaAPI & BillingAPI & DataAPI --> Cache
    Cache --> Redis
    Cache --> Mongo
    AuthAPI --> Mail
    AuthAPI --> Firebase
    BillingAPI --> Razorpay
    MediaAPI --> FFmpeg
    MediaAPI --> AI
```

---

## Project Structure

```text
├── README.md
└── caption-studio/
    ├── Dockerfile                    # Production container (Node 20 + FFmpeg + Python 3 + Pillow)
    ├── .dockerignore
    ├── .env.example                  # Environment variable template
    ├── next.config.ts                # Security headers, CSP, COOP, Turbopack config
    ├── package.json
    ├── vitest.config.ts
    ├── public/brand/                 # Brand logos & marks (light/dark)
    ├── tests/unit/
    │   ├── chunk.test.ts             # Caption chunking tests
    │   ├── otp.test.ts               # HMAC OTP generation & verification tests
    │   ├── razorpay.test.ts          # Razorpay HMAC signature & pricing tests
    │   └── security.test.ts          # Auth, token, and origin security tests
    └── src/
        ├── types/
        │   └── captions.ts           # CaptionSegment, CaptionWordStyle, CaptionStyle types
        ├── app/
        │   ├── page.tsx              # Landing page
        │   ├── layout.tsx            # Root layout, fonts, and adaptive favicons
        │   ├── dashboard/page.tsx    # Caption Studio editor workspace
        │   ├── account/page.tsx      # Profile, credits, task history & Razorpay plans
        │   ├── login/ & register/    # Direct + @auth intercepting modal routes
        │   └── api/
        │       ├── health/           # Liveness (?probe=live) & Mongo/Redis readiness
        │       ├── account/          # GET/PATCH user profile & history
        │       ├── projects/         # Saved caption projects CRUD
        │       ├── transcribe/       # Audio extraction + AI transcription (maxDuration=300)
        │       ├── export/           # MP4 subtitle burn-in (maxDuration=300)
        │       ├── auth/
        │       │   ├── login/        # Verified-only password login
        │       │   ├── logout/       # Token version bump + cookie clear
        │       │   ├── me/           # Current session user
        │       │   ├── firebase/     # Firebase ID token verification & session creation
        │       │   ├── google/       # Google OAuth 2.0 PKCE routes
        │       │   ├── register/     # send-otp & verify-otp (direct unverified blocked)
        │       │   └── forgot-password/ # send-otp & reset
        │       ├── payments/razorpay/
        │       │   ├── order/        # Create server-priced Razorpay order
        │       │   └── verify/       # Signature + Razorpay API capture check + credit grant
        │       └── integrations/     # YouTube & Instagram publishing endpoints
        ├── components/
        │   ├── VideoUploader.tsx     # Main 2-pane studio editor
        │   ├── CaptionList.tsx       # Cue & Word Studio inspector
        │   ├── CaptionOverlay.tsx    # Live draggable video caption preview
        │   ├── CaptionStyleControls.tsx
        │   ├── EditorTimeline.tsx    # Multi-track responsive timeline
        │   ├── AccountDashboard.tsx  # Profile, Razorpay checkout, task & order history
        │   ├── AuthForm.tsx          # Login, 2-step OTP Register, Forgot Password, Google Auth
        │   ├── Navbar.tsx            # Responsive header
        │   ├── BackButton.tsx
        │   └── SignOutButton.tsx
        └── lib/
            ├── auth.ts               # scrypt password hashing, HMAC session cookies, getCurrentUser
            ├── db.ts                 # MongoDB queries + cache-aside invalidation
            ├── mongodb.ts            # Pooled MongoClient + unique & TTL indexes
            ├── redis.ts              # Singleton ioredis client with graceful fallback
            ├── cache.ts              # Redis + bounded in-memory LRU cache wrapper
            ├── rate-limit.ts         # Distributed Redis + in-memory fixed-window limiter
            ├── otp.ts                # crypto.randomInt OTP + timing-safe HMAC verification
            ├── mailer.ts             # Nodemailer (Gmail SMTP) & Resend email sender
            ├── razorpay.ts           # Razorpay Orders/Payments API client
            ├── razorpay-utils.ts     # Timing-safe Razorpay signature & subunit helpers
            ├── firebase-client.ts    # Firebase popup + mobile redirect Google Sign-In
            ├── ffmpeg.ts             # FFmpeg audio extraction & Pillow/ASS subtitle burn-in
            ├── ass.ts                # ASS subtitle generator with per-word override tags
            ├── env.ts                # Zod-validated server environment config
            ├── plans.ts              # Starter Free, Creator Pro, Studio Max definitions
            ├── logger/               # Pino structured logger with secret redaction
            ├── errors/               # Normalized HTTP error responses
            ├── security/             # Origin/CSRF/Sec-Fetch-Site & file signature checks
            └── validation/           # Strict Zod schemas & input sanitization
```

---

## Security & Scalability Highlights

- **Security**
  - `scrypt` password hashing (`16`-byte random salt) & HMAC-SHA256 signed `HttpOnly`, `SameSite=Lax` session cookies.
  - `tokenVersion` revocation on logout and password reset.
  - `emailVerified` enforcement across password login, OTP registration, and Google/Firebase auth.
  - CSRF/Origin protection (`Origin`, `Referer`, `Sec-Fetch-Site: cross-site` blocking), strict CSP, HSTS, `X-Frame-Options: DENY`, and `Cross-Origin-Resource-Policy: same-origin` on `/api/*`.
  - Strict Zod validation, HTML/CRLF header sanitization in mailers, and secret redaction in Pino logs.
- **Scalability**
  - **Upstash Redis (`ioredis`)** for hot-path user/project/task/order caching (instant write invalidation) and distributed rate limiting across instances, with automatic bounded in-memory fallback.
  - **MongoDB connection pooling** (`maxPoolSize: 25`, `minPoolSize: 2`) and **TTL indexes** (`expireAfterSeconds: 0`) on `email_otps` and `password_reset_otps` for automatic expired-OTP cleanup.
  - `maxDuration = 300` configured on `/api/transcribe` and `/api/export`.

---

## Local Development Setup

### Prerequisites
- **Node.js 20+**
- **FFmpeg** (`brew install ffmpeg` on macOS)
- **Python 3 + Pillow** (`pip3 install pillow`) for styled word MP4 export fallback
- **MongoDB** (Atlas or local)

### Install & Run
```bash
cd caption-studio
cp .env.example .env.local
# Fill in your keys in .env.local
npm install
npm run dev
```

Open http://localhost:3000.

### Environment Variables (`caption-studio/.env.local`)
See [`caption-studio/.env.example`](caption-studio/.env.example) for the complete template:
- **Database & Auth:** `MONGODB_URI`, `MONGODB_DB`, `SESSION_SECRET`
- **AI Transcription (at least one):** `GROQ_API_KEY`, `OPENAI_API_KEY`, `OPENROUTER_API_KEY`
- **Email OTP (SMTP or Resend):** `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` *(or `RESEND_API_KEY`)*
- **Firebase Google Sign-In:** `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- **Razorpay:** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_CURRENCY`
- **Redis (Optional):** `REDIS_URL`

---

## Testing & Verification

```bash
cd caption-studio
npm test            # Vitest unit tests (17 tests across chunk, otp, razorpay, security)
npx tsc --noEmit    # TypeScript typecheck
npm run lint        # ESLint
npm run build       # Next.js production build
```

---

## Production Deployment (Docker / Railway / Render)

Caption Studio includes [`caption-studio/Dockerfile`](caption-studio/Dockerfile) pre-configured with Node 20, `ffmpeg`, `python3`, and `python3-pil`.

1. Deploy from GitHub (`adityasupekar07/mutex`) on **Railway** or **Render** with **Root Directory** set to `caption-studio`.
2. Add your environment variables plus:
   ```env
   NODE_ENV=production
   COOKIE_SECURE=true
   TRUST_PROXY=true
   ```
3. Set Health Check Path to `/api/health`.
4. Add your live domain to **Firebase Console → Authentication → Settings → Authorized domains** and allow your server in **MongoDB Atlas → Network Access**.
