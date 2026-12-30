# PulseLink — Community Blood Donation Network

**PulseLink** is a full-stack blood donation platform for Bangladesh. Donors post clear, verified requests, active members pledge to donate, families find compatible donors nearby, and admins keep the network trustworthy. The project was built for **Assignment-10_CAT_0002**.

## Live links

| | URL |
| --- | --- |
| **Frontend (Next.js on Vercel)** | <https://pulselink-final.vercel.app> |
| **API (Express on Render)** | <https://pulselink-final.onrender.com/api> |
| **API health check** | <https://pulselink-final.onrender.com/api/health> |
| **GitHub repository** | <https://github.com/Antor-Ali/pulselink-final> |

> Render's free tier may take up to a minute to wake the API after a period of inactivity; the first page load can show loading skeletons while it starts.

## Repository layout

This repository is a monorepo with two independently runnable projects:

```text
client/   Next.js 16 App Router + TypeScript + Tailwind CSS 4 frontend
server/   Express 5 + MongoDB + TypeScript REST API
```

Each folder has its own detailed README:

- [`client/README.md`](client/README.md) — pages, components, packages, environment variables, setup and Vercel deployment.
- [`server/README.md`](server/README.md) — API endpoints, role matrix, packages, environment variables, payment setup, tests and Render deployment.

## Purpose

When someone needs blood, the search is usually frantic phone calls and scattered posts. PulseLink replaces that with one calm, trusted place:

- Post a structured request with blood group, hospital, district/upazila, date and time.
- Keep hospital address and family details private — visible only to signed-in members.
- Let an active, compatible donor pledge in a few clicks and connect the family with their donor.
- Search active donors by blood group and location, and export the list as a PDF.
- Support screening drives, donor transport and camp supplies through a transparent community fund.
- Let admins manage members, roles, requests and homepage announcements, while volunteers keep donation statuses current.

The interface uses a warm editorial style — ivory paper, oxblood and crimson accents, sage and gold highlights, `Fraunces` display serif with `Manrope` body text — and the dashboard uses a sidebar-only workspace on every screen size.

## Core features

### Public

- Landing page with live network counters, newest published announcement, open-request preview, how-it-works steps, interactive blood compatibility explorer, eligibility/FAQ content and a contact form.
- `/donation-requests` — public feed showing **only pending** requests with safe summaries and pagination; full details require sign-in.
- `/search` — filter active donors by blood group, district and dependent upazila (64 districts / 497 upazilas), with **PDF export** that excludes contact details.
- **Pulse Guide** AI chatbot — blood-donation Q&A with suggested questions, a medical disclaimer, and a curated knowledge-base fallback when no AI key is configured.

### Accounts & donor dashboard

- Registration with optional **ImageBB** avatar upload (or initials avatar), blood group, district → upazila selectors and password confirmation.
- Login with persistent JWT session across reload (`localStorage` + `/auth/me` hydration) and role-aware redirects.
- Profile page with read view and **Edit toggle**; email is permanently locked/disabled.
- Dashboard overview with profile card, live impact counters and the **three most recent requests**.
- Create, edit and delete requests; **My donation requests** with status filter tabs, pagination and the in-progress → done/canceled workflow.
- Private request detail page with hospital address, family message, compatibility hint and a **pledge-to-donate** confirmation modal.
- Blocked accounts can sign in, but creating/editing requests and donating are disabled in both UI and API.

### Admin & volunteer dashboard

- Role-aware dashboard with stat cards, **Recharts daily / weekly / monthly** request charts, status breakdown and recent requests.
- **All blood donation requests** — admins can create/edit/delete any request and move in-progress requests to done/canceled; volunteers can **view/filter all requests and update donation status only**.
- **All users** (admin) — search, role/status filters, pagination, block/unblock, and promotion between donor / volunteer / admin, with self-protection.
- **Funding** — totals, paid-contribution stats, **Give Fund** modal with presets and validation, SSLCommerz checkout hand-off or demo mode, payment result banners, and a paginated contributions table.
- **Homepage content** (admin) — create, edit, publish/hide and delete announcements; only the newest published announcement appears in the landing notice strip.

### Optional tasks implemented

- ✅ **Framer Motion** reveal/page animations.
- ✅ **PDF export** of donor search results (`jspdf` + `jspdf-autotable`).
- ✅ **Daily, weekly and monthly** request charts on the dashboard (`recharts`).

## Tech stack & npm packages

| Layer | Packages / tools |
| --- | --- |
| Frontend | `next` 16 (App Router), `react` 19, `typescript`, `tailwindcss` 4, `@tailwindcss/postcss`, `clsx`, `tailwind-merge`, `lucide-react` |
| Charts, motion, PDF | `recharts`, `framer-motion`, `jspdf`, `jspdf-autotable` |
| Fonts | `next/font/google` — Fraunces + Manrope |
| Backend | `express` 5, `mongoose` 9, `jsonwebtoken`, `bcryptjs`, `zod`, `dotenv` |
| Security & utilities | `helmet`, `cors`, `compression`, `express-rate-limit` |
| Testing | `node:test`, `supertest`, `mongodb-memory-server`, `tsx` |
| External services | MongoDB Atlas, ImageBB (avatars), SSLCommerz (funding), Gemini or OpenAI (chatbot, optional) |

## Demo accounts (seeded)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@pulselink.org` | `Admin@12345` |
| Volunteer | `volunteer@pulselink.demo` | `Donor@12345` |
| Donor | `arif@pulselink.demo` | `Donor@12345` |
| Donor | `nusrat@pulselink.demo` | `Donor@12345` |
| Blocked donor | `farzana@pulselink.demo` | `Donor@12345` |

Other seeded donors also use `Donor@12345`. Change all demo credentials before any real deployment.

## Local development

### 1. Start the API

```bash
cd server
npm install
cp .env.example .env        # then edit values (PowerShell: Copy-Item .env.example .env)
npm run db:memory           # terminal 1 — only if you do not have MongoDB installed
npm run seed                # creates admin + demo data
npm run dev                 # http://localhost:5000
```

### 2. Start the client

```bash
cd client
npm install
cp .env.example .env.local  # then edit values (PowerShell: Copy-Item .env.example .env.local)
npm run dev                 # http://localhost:3000
```

Set `NEXT_PUBLIC_API_URL=http://localhost:5000/api` in `client/.env.local` for local API development. The `.env.local` currently in a deployed checkout can point at the Render API instead.

### Checks

```bash
# server
npm run typecheck && npm run build && npm test

# client
npm run typecheck && npm run build
```

## Environment variables

| Project | Variable | Required | Description |
| --- | --- | --- | --- |
| client | `NEXT_PUBLIC_API_URL` | yes | API base URL including `/api` (build-time) |
| client | `IMGBB_API_KEY` | optional | Secret ImageBB key used by the server-side `/api/upload` route; without it avatars gracefully fall back to initials |
| server | `MONGODB_URI` | yes | MongoDB connection string |
| server | `JWT_SECRET`, `JWT_EXPIRES_IN` | yes / no | JWT signing secret and lifetime |
| server | `CLIENT_URL`, `CORS_ORIGINS` | yes / no | Allowed frontend origin(s) for CORS and payment redirects |
| server | `PAYMENT_MODE` | no | `demo` (default) or `sslcommerz` |
| server | `SERVER_URL` | SSLCommerz only | Public API base URL for callbacks/IPN |
| server | `SSLCOMMERZ_*` | SSLCommerz only | Store credentials and sandbox flag |
| server | `GEMINI_API_KEY` / `OPENAI_API_KEY` | optional | Enables AI chatbot answers; otherwise uses curated knowledge base |
| server | `ADMIN_*`, `SEED_DEMO_DATA` | seed only | Seed credentials / demo data toggle |

Never commit `.env`, `.env.local` or real keys. Full variable tables are in each project README.

## Deployment summary

- **Frontend:** Vercel project `pulselink-final`, Root Directory `client`, production branch `main`. Required env vars: `NEXT_PUBLIC_API_URL=https://pulselink-final.onrender.com/api` and `IMGBB_API_KEY`.
- **Backend:** Render service at `https://pulselink-final.onrender.com` with MongoDB Atlas, `CLIENT_URL=https://pulselink-final.vercel.app`, build `npm run build`, start `npm start`.
- Pushing to `main` redeploys the Vercel frontend. Keep `CLIENT_URL`/`CORS_ORIGINS` on Render aligned with the deployed frontend origin (and preview URLs if used).

## Notes & limitations

- PulseLink is a community matching platform, **not** a blood bank or emergency service. In an emergency, call **999** or visit the nearest hospital.
- Blood-group compatibility is a general red-cell guide; the hospital blood bank confirms eligibility and cross-matching.
- Donor contact details are never exposed in search or PDF exports.
- With `PAYMENT_MODE=demo`, contributions are recorded as paid demo entries without charging real money, so the full funding UI can be evaluated without SSLCommerz credentials.
