# PulseLink — Client

**PulseLink** is a community blood donation network for Bangladesh. This repository is the **Next.js App Router + TypeScript** frontend: an editorial, responsive experience where donors post and manage requests, patients find compatible donors, and admins keep the network trustworthy.

> **Live site:** <https://pulselink-final.vercel.app>
>
> **Live API:** <https://pulselink-final.onrender.com/api>
>
> **Source repository:** <https://github.com/Antor-Ali/pulselink-final> — the Next.js client lives in `client/` and the Express + MongoDB API lives in `server/`.
>
> Local frontend: `http://localhost:3000` · Local API: `http://localhost:5000/api`

---

## Purpose

When someone needs blood, the search is usually frantic phone calls and scattered Facebook posts. PulseLink replaces that with one calm place:

- Donors publish clear, structured requests with hospital, date, time and blood group.
- Signed-in members see private details and pledge to donate; the requester sees exactly who is coming.
- Anyone can search active donors by blood group, district and upazila.
- Admins manage users, roles, requests and homepage announcements; volunteers keep statuses current.
- A transparent community fund supports screening drives, donor transport and camp supplies.

The UI is designed like a warm, trustworthy editorial publication — ivory paper, oxblood and crimson accents, sage and gold highlights, `Fraunces` display serif with `Manrope` body text — instead of a generic dashboard template.

---

## Key features

### Public experience

- **Landing page** with live network counters, newest published announcement notice, open request preview, three-step explanation, interactive blood compatibility explorer, eligibility guide, FAQ and contact form.
- **Open donation requests** (`/donation-requests`): pending requests only, public-safe card summaries, pagination, skeleton/empty/error states.
- **Find donors** (`/search`): filter active donors by blood group, district and dependent upazila; equal result grids; **PDF export** of current results with filter summary and no contact details.
- **Pulse Guide chatbot**: floating blood-donation assistant with suggested questions, medical disclaimer and server-side AI/fallback answers.
- **Contact form** and responsive public navigation/footer.

### Authentication & profile

- **Register** (`/register`): optional ImageBB avatar upload (or initials avatar), blood group selector, dependent district → upazila selects sourced from Bangladesh geodata, password rules and confirmation.
- **Login** (`/login`): JWT stored in `localStorage`, persistent login across reload via `/api/auth/me`, `next` redirect support.
- **Profile** (`/dashboard/profile`): read view with **Edit toggle**; edit avatar, name, blood group, district and upazila. **Email is permanently locked and disabled.**
- **Blocked accounts** can sign in and browse but see clear banners; creating/editing requests and donating are disabled.

### Donor workspace

- **Role-aware dashboard home** (`/dashboard`):
  - Donors see a profile hero, community impact counters and their **three most recent requests** with quick actions.
  - Admins and volunteers see stat cards, **Recharts daily / weekly / monthly request charts**, status breakdown and recent requests.
- **Create donation request** (`/dashboard/create-donation-request`): validated form (patient, blood group, date, time, district/upazila, hospital, full address, message) with live character count and privacy guidance.
- **Edit request** (`/dashboard/edit-donation-request/[id]`): owner or admin; volunteers are redirected to a clear access-denied panel.
- **My donation requests** (`/dashboard/my-donation-requests`): status filter tabs, pagination, edit, delete confirmation and owner status workflow (`In progress → Done / Canceled`).
- **Donate / pledge** (private request detail): login-gated hospital address and story, compatibility hint, pledge modal with confirmation checkbox, donor/requester side panels.

### Admin & volunteer workspace

- **All blood donation requests** (`/dashboard/all-blood-donation-request`): admin/volunteer only; status filters and pagination.
  - Admins can create, edit and delete any request and update in-progress requests to done/canceled.
  - Volunteers can **view/filter all requests and update donation status only**; no edit/delete/create controls.
- **All users** (`/dashboard/all-users`, admin only): search by name/email, role and status filters, pagination, block/unblock, promote between donor / volunteer / admin with confirmation dialogs. Self role/status actions are disabled.
- **Funding** (`/dashboard/funding`): totals, contributor and average stats, **Give Fund** modal with quick amounts and validation, demo or live SSLCommerz checkout hand-off, payment return banners (`payment=success|failed` + transaction id) and a paginated contributions table.
- **Homepage content** (`/dashboard/content`, admin only): create, edit, publish/hide and delete announcements shown on the public landing page.

### Design & UX

- Sidebar-only dashboard layout (off-canvas drawer on mobile/tablet) and responsive public layout across phone, tablet and desktop.
- Consistent typography scale, button variants, cards, badges, tables, modals, confirm dialogs and pagination.
- Equal-height card grids, full-width responsive charts, visible focus styles, semantic labels and reduced-motion support.
- Framer Motion reveal animations on public sections and toast notifications for every mutation.
- Custom SVG brand mark (droplet + pulse) and fresh typographic wordmark — no starter-template logos.

### Optional tasks implemented

- ✅ Framer Motion page/section animations (`src/components/reveal.tsx`, hero and landing sections).
- ✅ Donor search results **PDF export** using `jspdf` + `jspdf-autotable`.
- ✅ **Daily, weekly and monthly** request charts on the dashboard using `recharts`.

---

## Tech stack & npm packages

| Purpose | Package(s) |
| --- | --- |
| Framework | `next` 16 (App Router), `react` 19, `react-dom` 19, TypeScript 5 |
| Styling | `tailwindcss` 4, `@tailwindcss/postcss`, `clsx`, `tailwind-merge` |
| Fonts | `next/font/google` — Fraunces (display) and Manrope (body/UI) |
| Charts | `recharts` |
| Animation | `framer-motion` |
| PDF export | `jspdf`, `jspdf-autotable` |
| Icons | `lucide-react` |

There is no separate state library: auth and toast state use small React context providers, and server state is fetched with a typed `fetch` wrapper (`src/lib/api.ts`).

---

## Getting started

### 1. Prerequisites

- Node.js **20+** and npm.
- The PulseLink API running (locally at `http://localhost:5000/api`). See `../server/README.md` — it includes an ephemeral MongoDB helper if you do not have MongoDB installed.

### 2. Install and configure

```bash
npm install
cp .env.example .env.local   # Windows PowerShell: Copy-Item .env.example .env.local
```

Edit `.env.local`:

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | **yes** | Base URL of the Express API, **including `/api`**. Local: `http://localhost:5000/api`. |
| `IMGBB_API_KEY` | optional | ImageBB API key used by the server-side `/api/upload` route for avatar uploads. Never prefixed with `NEXT_PUBLIC_`; without it uploads return a clear 503 message and registration/profile still work with initials avatars. |

`.env.local` is git-ignored. Never commit real keys.

### 3. Run

```bash
npm run dev        # http://localhost:3000
npm run typecheck  # strict TypeScript check
npm run build      # production build
npm start          # serve the production build
```

Start the API first (and seed it so demo accounts/requests exist):

```bash
cd ../server
npm run seed
npm run dev
```

### Demo accounts (after seeding the server)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@pulselink.org` | `Admin@12345` |
| Volunteer | `volunteer@pulselink.demo` | `Donor@12345` |
| Donor | `arif@pulselink.demo` | `Donor@12345` |
| Donor | `nusrat@pulselink.demo` | `Donor@12345` |
| Blocked donor | `farzana@pulselink.demo` | `Donor@12345` |

Other seeded donors use `Donor@12345` as well. Seeded credentials are for evaluation only — change them before any real deployment.

---

## Environment & security notes

- Only `NEXT_PUBLIC_API_URL` is exposed to the browser. `IMGBB_API_KEY` is read exclusively inside the Next.js route handler `src/app/api/upload/route.ts`.
- JWTs live in `localStorage` under `pulselink_token`; the API client attaches `Authorization: Bearer …`. A `pulselink:unauthorized` event clears the session and redirects to login when the token expires or is rejected.
- Dashboard routes are wrapped in `ProtectedRoute` (`src/components/dashboard/protected-route.tsx`); role-gated pages show friendly `AccessDenied` / `BlockedNotice` panels (`src/components/dashboard/shared.tsx`) in addition to server-side enforcement.
- The frontend never computes permissions as a security boundary — the API enforces ownership, role and blocked-account rules. UI simply reflects them.
- Image uploads are validated for type and 5 MB size before being forwarded to ImageBB.

---

## Project structure

```text
src/
  app/
    (public)/                 Landing, open requests feed, request detail, donor search
    (auth)/                   Login and registration
    dashboard/                Protected workspace pages (overview, profile, requests,
                              users, funding, content, create/edit)
    api/upload/route.ts       Server-side ImageBB upload endpoint
    layout.tsx, globals.css   Fonts, metadata, Tailwind theme tokens and components
  components/
    dashboard/                Sidebar shell, charts, request form, requests table, guards
    landing/                  Hero, compatibility explorer, sections, contact
    ui.tsx                    Modal, ConfirmDialog, Pagination, FilterTabs, badges, states
    auth-provider.tsx         Session hydration, login/register/logout, updateUser
    toast-provider.tsx        Accessible toast notifications
    chatbot.tsx               Pulse Guide floating assistant
    navbar.tsx, footer.tsx, brand.tsx, reveal.tsx, public-request-card.tsx
  lib/
    api.ts                    Fetch wrapper, auth header, buildQuery, ApiError
    constants.ts              Blood compatibility, status/role styles, site info
    bangladesh-geo.ts         64 districts → 497 upazilas for dependent selects
    format.ts, utils.ts       Dates, currency, greetings, class merging, error text
  types/index.ts              Shared TypeScript interfaces
```

### How data flows

1. `AuthProvider` loads any saved token on mount and calls `GET /auth/me`, so a refresh keeps the user signed in.
2. Pages call the typed `api` helper; list endpoints wrap their collection and pagination metadata in `data` (for example `data.requests` + `data.meta`, or `data.users`, `data.fundings`, `data.donors`, `data.announcements`) and `buildQuery` omits empty filters.
3. Mutations show toasts, reload/refresh local state and reflect server-enforced rules (for example a blocked user's request creation fails with the API's message).
4. Charts receive the pre-aggregated `charts.daily`, `charts.weekly` and `charts.monthly` series from `GET /stats/dashboard`.

---

## Deployment

### Vercel (current deployment)

The live frontend is deployed on Vercel at `https://pulselink-final.vercel.app`, connected to the GitHub repository with **Root Directory** set to `client`.

1. Push this repository to GitHub.
2. Import it in Vercel (or run `vercel --prod` from `client/`) with **Root Directory** set to `client` (for a standalone copy of this folder, use the repository root).
3. Framework preset: **Next.js**; build command `npm run build`; install command `npm install`.
4. Add environment variables in Vercel → Settings → Environment Variables:
   - `NEXT_PUBLIC_API_URL` = `https://pulselink-final.onrender.com/api`
   - `IMGBB_API_KEY` = your ImageBB key (optional but needed for photo uploads)
5. Deploy. Then make sure the API server's `CLIENT_URL` (and `CORS_ORIGINS` if using preview URLs) includes this domain and redeploy the API.
6. If using live SSLCommerz, confirm the API's `SERVER_URL`, `CLIENT_URL`, store credentials and `PAYMENT_MODE=sslcommerz` match the deployed URLs so payment redirects return to `/dashboard/funding?payment=…`.

### Other hosts

Any Node 20+ host that supports Next.js works (Netlify, Railway, Render, a VPS with `npm run build && npm start`). Set the same two environment variables at build/runtime. `NEXT_PUBLIC_API_URL` is inlined at build time, so rebuild after changing it.

### Post-deploy checklist

- [ ] Landing page loads counters, open requests and the published announcement from the deployed API.
- [ ] Register → login → refresh keeps the session; dashboard opens by role.
- [ ] Donor can create/edit/delete a request; another active donor can pledge from private details.
- [ ] Volunteer can update status only from All blood donation requests and sees no edit/delete/create controls.
- [ ] Admin can block/unblock, promote roles, manage homepage content and see all three charts.
- [ ] Funding `Give Fund` works in demo mode, or live SSLCommerz returns `payment=success|failed` and the banner cleans the URL.
- [ ] Donor search returns only active members and PDF export downloads.
- [ ] Photo upload works when `IMGBB_API_KEY` is set; otherwise the UI explains initials fallback and registration still succeeds.

---

## Notes & limitations

- PulseLink is a community matching platform, not a blood bank or emergency service. All requests, chatbot answers and public pages tell users to call **999** or go to the nearest emergency department in an emergency.
- Blood-group compatibility shown in the UI is a general red-cell guide; the hospital blood bank always confirms eligibility and cross-matching.
- The contact details of donors are never exposed in search or PDF exports; signed-in members coordinate through request details and pledges.
- Demo payments are for evaluation only. With `PAYMENT_MODE=demo`, contributions are recorded immediately without charging money.
