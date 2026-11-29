# Caption Studio

AI-powered video captioning SaaS built with **Next.js 16 (App Router, Turbopack)**, **MongoDB Atlas**, **Upstash Redis**, **FFmpeg + Python Pillow**, **Firebase Google Sign-In**, **Email OTP verification**, and **Razorpay** payments.

See the root [README.md](../README.md) for the full architecture diagram, project structure, API reference, security & scalability details, and deployment guide.

## Quick Start

```bash
cp .env.example .env.local
# Configure your keys in .env.local
npm install
npm run dev
```

## Scripts

```bash
npm test            # Run Vitest unit tests
npx tsc --noEmit    # TypeScript check
npm run lint        # ESLint
npm run build       # Production Next.js build
npm run start       # Start production server
```
