# FixMyRoad | सड़क प्रहरी

A full-stack civic road grievance and SLA tracking portal built with Next.js (App Router), TypeScript, Bootstrap 5, PostgreSQL (Prisma), Redis, and a FastAPI OpenCV privacy-blur microservice.

## Key Features

- **4-Step Citizen Report Wizard**: Photo upload with automatic EXIF stripping, face/license-plate privacy blurring, GPS location picker (Google Maps), hazard classification, and offline draft support.
- **Live Grievance Tracking & SLA Timers**: Track complaint status, repair deadlines (24h–120h), escalation history, and citizen repair verification.
- **Role-Based Portals**:
  - **Citizen Portal**: Passwordless 6-digit email OTP sign-in (`nodemailer`).
  - **Field Officer Portal (`/authority`)**: Active queue, geotagged Google Map, before/after repair uploads, and SLA scorecard.
  - **Admin & Super Admin Portal (`/admin`)**: Cross-agency registry, breach/escalation monitor, agency leaderboard, SLA rules, audit logs, and staff account management (`argon2`).
- **Accessibility & Bilingual Support**: WCAG 2.2 AA aligned, English & Hindi (`i18next`), font-size controls (`A-` / `A` / `A+`), and PWA offline fallback.

## Tech Stack

- **Frontend (`web/`)**: Next.js 16 (App Router), React 19, TypeScript (`strict: true`), Bootstrap 5, Font Awesome, Motion, Splide, React Hook Form, Zod, TanStack Query, Zustand, Google Maps.
- **Backend & Auth (`web/src/app/api/`)**: Next.js Route Handlers, PostgreSQL + Prisma 7, Redis + BullMQ, `jose` HTTP-only session cookies, Argon2, Nodemailer, Cloudflare Turnstile, `sharp`, `file-type`, Pino, Sentry.
- **AI & Privacy Service (`ai/`)**: Python FastAPI, OpenCV face & license-plate blurring, and Google Gen AI (`@google/genai`) hazard analysis.

## Local Development

1. Start PostgreSQL and Redis (or use Docker):

   ```bash
   sudo systemctl enable --now postgresql redis-server
   ```

2. Install dependencies, run Prisma migrations & seed, and start the dev server:

   ```bash
   cd web
   npm install
   npx prisma migrate dev
   npm run prisma:seed
   npm run dev
   ```

3. (Optional) Start the Python FastAPI privacy-blur service:

   ```bash
   cd ai
   uvicorn main:app --host 0.0.0.0 --port 8001
   ```

## Verification & Testing

```bash
npm --prefix web run format:check
npm --prefix web run typecheck
npm --prefix web run lint
npm --prefix web run test
npm --prefix web run test:e2e
```

---

Developed by **TeamHackInovate** · [Abhishek Sankhla](https://www.linkedin.com/in/abhihacker0777) . [Tilak Jain](https://www.linkedin.com/in/tilak-4916523a5) . [Varun Bhardwaj](https://www.linkedin.com/in/thevarun019)
