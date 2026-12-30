# PulseLink — Server

Modular **Express 5 + MongoDB + TypeScript** API for PulseLink, a community blood donation network built for Bangladesh.

## Live API & links

- **Live API base URL:** `https://pulselink-final.onrender.com/api` (health check: `https://pulselink-final.onrender.com/api/health`)
- **Live frontend:** `https://pulselink-final.vercel.app`
- **Source repository:** `https://github.com/Antor-Ali/pulselink-final` (this server lives in the `server/` folder; the Next.js client lives in `client/`)
- Local base URL: `http://localhost:5000`

## What this service does

- JWT authentication (register, login, persistent session via `/auth/me`) with role-based authorization for `donor`, `volunteer` and `admin`.
- Donation request lifecycle: create → pending → in-progress → done / canceled, with ownership checks and a restricted status-only role for volunteers.
- Public pending-request feed and public donor search (active accounts only, sensitive fields omitted).
- Admin user management: block/unblock accounts, promote donors to volunteers or admins.
- Funding records with **SSLCommerz** checkout initiation, validated success callbacks, IPN handling, plus a local `demo` payment mode for evaluation without gateway credentials.
- Dashboard analytics: totals, status breakdown and daily / weekly / monthly request series.
- AI blood-donation guide (Gemini or OpenAI) with a curated knowledge-base fallback and medical disclaimer.
- Contact messages and admin-managed public announcements (content management).
- Security: Helmet, explicit CORS allow-list, bcrypt password hashing, Zod validation, rate limiting and centralized error responses.

## Tech stack

| Layer | Tools |
| --- | --- |
| Runtime | Node.js 20+, TypeScript 5 |
| Framework | Express 5 (modular controller / service / route structure) |
| Database | MongoDB + Mongoose |
| Auth | jsonwebtoken, bcryptjs, Zod validation |
| Payments | SSLCommerz API v4 (sandbox/live) |
| AI | Google Gemini REST API or OpenAI Chat Completions (optional) |
| Hardening | helmet, cors, compression, express-rate-limit |
| Testing | node:test, supertest, mongodb-memory-server, tsx |

## Project structure

```text
src/
  app.ts                  Express app, middleware and route mounting
  index.ts                Server bootstrap and graceful shutdown
  config/                 Validated environment config + MongoDB connection
  middlewares/            JWT auth, role guards, rate limits, error handling
  models/                 Mongoose schemas (User, DonationRequest, Funding, ...)
  modules/
    auth/                 Register, login, me, profile update
    users/                Admin user listing, block/unblock, role changes
    donors/               Public donor search
    donationRequests/     CRUD, public feed, donate workflow, role permissions
    fundings/             Funding list, SSLCommerz integration, callbacks, IPN
    stats/                Public counters and dashboard analytics
    chat/                 AI guide + knowledge-base fallback
    contact/              Contact form storage
    announcements/        Admin-managed public announcements
  scripts/                Seed script + ephemeral local MongoDB helper
  tests/api.test.ts       End-to-end API tests
```

## Environment variables

Copy `.env.example` to `.env` and fill in real values. Never commit `.env`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | no | API port (default `5000`) |
| `NODE_ENV` | no | `development` / `production` / `test` |
| `MONGODB_URI` | **yes** | MongoDB connection string (Atlas or self-hosted) |
| `JWT_SECRET` | **yes** | Long random string used to sign JWTs (16+ chars; use 32+ in production) |
| `JWT_EXPIRES_IN` | no | Token lifetime (default `7d`) |
| `CLIENT_URL` | **yes** | Deployed frontend origin used for CORS and payment redirects |
| `CORS_ORIGINS` | no | Comma-separated extra allowed origins (e.g. preview URLs) |
| `PAYMENT_MODE` | no | `demo` (default) or `sslcommerz` |
| `SERVER_URL` | **yes for SSLCommerz** | Public base URL of this API, used for callback/IPN URLs |
| `SSLCOMMERZ_STORE_ID` | with SSLCommerz | SSLCommerz store ID |
| `SSLCOMMERZ_STORE_PASSWORD` | with SSLCommerz | SSLCommerz store password |
| `SSLCOMMERZ_IS_SANDBOX` | no | `true` (sandbox) or `false` (live) |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | no | Enables Gemini powered answers (default model `gemini-2.5-flash`) |
| `OPENAI_API_KEY` / `OPENAI_MODEL` | no | Enables OpenAI powered answers (used when no Gemini key is set) |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | seed only | Credentials for the seeded admin account |
| `SEED_DEMO_DATA` | no | `true` to also create demo donors, requests and contributions |

Without an AI key, the chatbot uses a curated blood-donation knowledge base, so the feature still works during evaluation.

## Run locally

```bash
npm install
cp .env.example .env      # then edit values
npm run seed              # creates/updates the admin account (+ demo data if enabled)
npm run dev               # http://localhost:5000
```

### No local MongoDB installed?

An ephemeral MongoDB helper is included for evaluation only:

```bash
# terminal 1
npm run db:memory
# terminal 2 (with MONGODB_URI=mongodb://127.0.0.1:27017/pulselink in .env)
npm run seed
npm run dev
```

The in-memory database is wiped when the helper stops.

### Tests

```bash
npm test
npm run typecheck
npm run build
```

The integration suite spins up an isolated in-memory MongoDB and covers auth, role changes, the donation lifecycle, volunteer restrictions, blocked accounts, donor search, funding, analytics, chatbot fallback, contact and announcements.

## API overview

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/register` | Public | Register donor (role `donor`, status `active`) |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Private | Current user (used on reload) |
| PATCH | `/api/auth/me` | Private | Update name, avatar, blood group, district, upazila (email immutable) |
| GET | `/api/users` | Admin | Paginated users, filter `status`, `role`, `search` |
| PATCH | `/api/users/:id/status` | Admin | Block/unblock a user (cannot block self) |
| PATCH | `/api/users/:id/role` | Admin | Promote to `volunteer` / `admin` (cannot change own role) |
| GET | `/api/donors/search` | Public | Filter active donors by `bloodGroup`, `district`, `upazila` |
| GET | `/api/donation-requests/public` | Public | Pending requests only (public projection) |
| POST | `/api/donation-requests` | Active donor/admin | Create request (status always `pending`) |
| GET | `/api/donation-requests/my` | Private | Own requests, filter `status`, paginate |
| GET | `/api/donation-requests` | Admin/Volunteer | All requests, filter `status`, paginate |
| GET | `/api/donation-requests/:id` | Private | Full request details |
| PATCH | `/api/donation-requests/:id` | Owner/Admin/Volunteer | Owner/admin edit details or `inprogress → done/canceled`; volunteer can send **only** `donationStatus` |
| PATCH | `/api/donation-requests/:id/donate` | Active private user | Pending → in-progress and attaches donor info |
| DELETE | `/api/donation-requests/:id` | Owner/Admin | Delete request |
| GET | `/api/fundings` | Private | Paid contributions + totals |
| POST | `/api/fundings/initiate` | Private | Start SSLCommerz checkout (or demo contribution) |
| GET/POST | `/api/fundings/callback/success` | SSLCommerz | Validate `val_id`, mark paid, redirect to client |
| GET/POST | `/api/fundings/callback/fail` / `cancel` | SSLCommerz | Mark failed/canceled, redirect to client |
| POST | `/api/fundings/ipn` | SSLCommerz | Idempotent instant payment notification |
| GET | `/api/stats/public` | Public | Landing page counters |
| GET | `/api/stats/dashboard` | Admin/Volunteer | Totals, status breakdown, charts, recent requests |
| POST | `/api/chat` | Public (rate-limited) | AI blood-donation guide |
| POST | `/api/contact` | Public (rate-limited) | Contact form |
| GET | `/api/announcements/public` | Public | Published announcements |
| GET/POST/PATCH/DELETE | `/api/announcements` | Admin | Content management |

### Role matrix

| Capability | Donor | Volunteer | Admin |
| --- | --- | --- | --- |
| Register / login / profile | ✅ | ✅ | ✅ |
| Create request (if active) | ✅ | ❌ | ✅ |
| View public pending feed / donor search | ✅ | ✅ | ✅ |
| Donate to a pending request (if active) | ✅ | ✅ | ✅ |
| View own requests, edit/delete own | ✅ | ❌ | ✅ |
| View all requests + filter | ❌ | ✅ | ✅ |
| Update request status only | ❌ | ✅ | ✅ (via owner flow) |
| Edit/delete any request | ❌ | ❌ | ✅ |
| Manage users, roles, content | ❌ | ❌ | ✅ |
| Fund / view funding | ✅ | ✅ | ✅ |

## Make a user admin

Either promote them from **Dashboard → All Users → ⋯ → Make admin**, or edit MongoDB directly:

```js
db.users.updateOne(
  { email: "person@example.com" },
  { $set: { role: "admin", status: "active" } }
);
```

## SSLCommerz setup

1. Create a sandbox/live store at SSLCommerz and copy the Store ID and Password.
2. Set `PAYMENT_MODE=sslcommerz`, `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD`, `SSLCOMMERZ_IS_SANDBOX`, `SERVER_URL` (public API URL) and `CLIENT_URL` (public frontend URL).
3. The API creates a `pending` funding record, calls `gwprocess/v4/api.php`, then marks it `paid` only after `validationserverAPI.php` returns `VALID`/`VALIDATED` with a matching transaction and amount.
4. Register these URLs on SSLCommerz if asked: `SERVER_URL/api/fundings/ipn` for IPN and `SERVER_URL/api/fundings/callback/success` as the success URL.

With `PAYMENT_MODE=demo`, contributions are recorded immediately as paid demo entries so the whole flow can be evaluated without gateway credentials.

## Deployment notes

- **Current deployment:** Render Web Service with MongoDB Atlas; the public URL is `https://pulselink-final.onrender.com`.
- Deploy to Render / Railway / Fly.io or a VPS with Node 20+ and set all environment variables in the host dashboard.
- Use MongoDB Atlas and whitelist the server's IP (or `0.0.0.0/0` for dynamic hosts).
- Set `CLIENT_URL` to the exact deployed frontend origin (no trailing slash) and `SERVER_URL` to the public HTTPS API URL. The current deployment allows `https://pulselink-final.vercel.app` (add extra origins such as preview URLs via `CORS_ORIGINS`).
- Behind a proxy, `trust proxy` is already enabled so rate limiting sees real client IPs.
- Build command: `npm run build`; start command: `npm start`.

## npm packages used

**Runtime:** `express`, `mongoose`, `bcryptjs`, `jsonwebtoken`, `zod`, `cors`, `helmet`, `compression`, `express-rate-limit`, `dotenv`.

**Development:** `typescript`, `tsx`, `@types/node`, `@types/express`, `@types/cors`, `@types/compression`, `@types/jsonwebtoken`, `@types/supertest`, `supertest`, `mongodb-memory-server`.
