# TableTap — Restaurant Ordering and Management Platform

**Version:** `0.2.0` (Initial Release — Landing Page, Owner Authentication, Email OTP & Anti-Spam)  
**Stack:** React.js (Vite) · Tailwind CSS · Node.js · Express.js · PostgreSQL · Prisma ORM  
**Language:** JavaScript only (ES Modules, no TypeScript)

---

## Overview

TableTap is a multi-restaurant SaaS platform built to help restaurants manage digital menus, dining tables, customer orders, and daily operations from one modern workspace.

This initial release focuses strictly on the **public landing page** and **secure restaurant owner onboarding & authentication** with a modular foundation so future modules can be added cleanly without rewriting existing code.

### What's Included

- **Modern Responsive Landing Page:** Introduction to TableTap, problem/solution overview, features, benefits, how it works, and Register / Login CTAs.
- **Restaurant Owner Registration:** Collects restaurant name, owner full name, email, optional phone number, password, and confirm password. Creates tenant (`Restaurant`) and unverified owner (`User`) records atomically in PostgreSQL inside a transaction.
- **Real Email Validation & Anti-Spam Protection:**
  - Blocks disposable/temporary and placeholder email domains (`example.com`, `mailinator.com`, `yopmail.com`, `tempmail.com`, etc.).
  - Blocks placeholder/default addresses (`noreply@`, `fake@`, `spam@`, etc.).
  - Performs live **DNS MX record lookup** to reject non-existent domains that cannot receive email.
  - Hidden honeypot field (`website`) blocks automated spam bots.
  - Separate per-IP rate limiters across registration, OTP resend, OTP verification, and login endpoints.
- **6-Digit Email OTP Verification:**
  - Hashed (HMAC-SHA256), single-use, 10-minute expiry codes stored in `EmailOtp`.
  - **60-second resend cooldown** (with live UI countdown timer), **5 codes/hour**, **10 codes/day** per email.
  - **5 wrong attempts** locks and invalidates the code.
  - Login is blocked (`403 EMAIL_NOT_VERIFIED`) until the owner verifies their email.
  - Free local mode (`EMAIL_PROVIDER=console`) prints the OTP in the Backend window; switch to real inbox delivery anytime with `EMAIL_PROVIDER=resend` + `RESEND_API_KEY`.
- **Secure Login, Sessions & Logout:** `bcryptjs` password hashing (cost factor 12), signed JWT stored in an `HttpOnly`, `SameSite=Lax` cookie (`Secure` in production), database-backed auth middleware on protected routes, and clean logout.
- **Basic Owner Dashboard:** Displays restaurant profile (name, slug, status, registration date), owner details (verified email badge, optional phone, role, last login), welcome message, and clearly labeled placeholder cards for future stages (**Menu Management**, **Table Management**, **Orders**, **Reports**).
- **One-Click Windows Launchers:** `run.bat` and `stop.bat` for easy local startup and shutdown.

### Out of Scope (Planned Future Stages)

Menu management, product uploads, QR code generation, table management, shopping cart, order placement, kitchen management, payments, analytics, and subscriptions are intentionally **not** implemented in this initial release.

---

## Project Structure

```text
tabletap/
├── run.bat                         # Double-click to start DB, backend, frontend & browser
├── stop.bat                        # Double-click to stop servers & Docker DB
├── docker-compose.yml              # Local PostgreSQL 16 service
├── package.json                    # Convenience npm scripts
├── .gitignore
├── README.md
├── docs/
│   ├── ARCHITECTURE.md             # Architecture, auth flow & extension guide
│   └── API.md                      # REST API reference
├── backend/                        # Node.js + Express 5 + Prisma API
│   ├── .env.example
│   ├── package.json
│   ├── prisma/
│   │   └── schema.prisma           # Restaurant, User & EmailOtp models
│   └── src/
│       ├── index.js                # Entry point & graceful shutdown
│       ├── app.js                  # Express middleware & routes
│       ├── config.js               # Env loader & Prisma singleton
│       ├── middleware/             # auth, validate & error middleware
│       ├── routes/                 # index, health, auth, restaurant routes
│       ├── controllers/            # health, auth, restaurant controllers
│       ├── services/               # auth, restaurant, otp & email services
│       └── utils/                  # ApiError, asyncHandler, slug, token, validators, emailGuard
└── frontend/                       # React 19 + Vite + Tailwind CSS v4
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js              # Dev server & /api proxy to backend
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx                 # Router & AuthProvider
        ├── api.js                  # Shared fetch wrapper & API calls
        ├── AuthContext.jsx         # Session state & auth actions
        ├── components/
        │   ├── ui/                 # Logo, Button, Input, Alert, Spinner
        │   ├── landing/            # Navbar, Footer, Hero, ProblemSolution, Features, Benefits, HowItWorks, CtaSection
        │   ├── AuthLayout.jsx
        │   ├── ProtectedRoute.jsx
        │   └── FutureModuleCard.jsx
        └── pages/
            ├── LandingPage.jsx
            ├── RegisterPage.jsx
            ├── VerifyEmailPage.jsx
            ├── LoginPage.jsx
            ├── DashboardPage.jsx
            └── NotFoundPage.jsx
```

---

## Quick Start (Windows)

1. Start **Docker Desktop** (wait for *Engine running*) or ensure a local **PostgreSQL 16** service is running.
2. Double-click **`run.bat`** — it will automatically:
   - Create `backend/.env` with a generated random `JWT_SECRET` (if missing)
   - Install `backend/` and `frontend/` dependencies (if missing)
   - Start PostgreSQL (via local service or `docker compose up -d postgres`)
   - Generate Prisma Client and sync the database schema
   - Start **Backend** (`http://localhost:5000`) and **Frontend** (`http://localhost:5173`)
   - Open **http://localhost:5173** in your browser
3. When registering in local mode (`EMAIL_PROVIDER=console`), copy the **6-digit OTP** printed inside the **TableTap Backend** terminal window.
4. Double-click **`stop.bat`** to stop everything cleanly.

---

## Manual Setup

```bash
# 1. Start PostgreSQL
docker compose up -d postgres

# 2. Configure backend/.env (copy from backend/.env.example and set JWT_SECRET)
cp backend/.env.example backend/.env

# 3. Install dependencies
npm run install:all

# 4. Generate Prisma client & sync database schema
cd backend
npx prisma generate
npx prisma db push
cd ..

# 5. Start backend (terminal 1) & frontend (terminal 2)
npm run dev:backend
npm run dev:frontend
```

---

## Environment Variables (`backend/.env`)

Never commit `backend/.env`. Copy from `backend/.env.example`:

| Variable | Default / Example | Description |
| --- | --- | --- |
| `NODE_ENV` | `development` | Enables `Secure` cookies & stricter errors in `production` |
| `PORT` | `5000` | Express server port |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin |
| `DATABASE_URL` | `postgresql://tabletap:...@localhost:5432/tabletap_db?schema=public` | PostgreSQL connection string |
| `JWT_SECRET` | *(32+ char random string)* | Secret for signing JWT cookies |
| `JWT_EXPIRES_IN` | `7d` | Session cookie/JWT duration |
| `COOKIE_NAME` | `tabletap_token` | Name of the `HttpOnly` auth cookie |
| `EMAIL_PROVIDER` | `console` | `console` (free local logs) or `resend` (real email API) |
| `EMAIL_FROM` | `TableTap <onboarding@resend.dev>` | Sender address for email delivery |
| `RESEND_API_KEY` | `""` | API key when `EMAIL_PROVIDER=resend` |
| `OTP_SECRET` | *(optional)* | Dedicated HMAC secret for OTP hashing (defaults to `JWT_SECRET`) |
| `OTP_EXPIRY_MINUTES` | `10` | OTP expiry window |
| `OTP_RESEND_COOLDOWN_SECONDS` | `60` | Minimum wait between OTP resends per email |
| `OTP_MAX_ATTEMPTS` | `5` | Max wrong guesses before OTP lockout |
| `OTP_MAX_PER_HOUR` | `5` | Max OTPs sent per email per hour |
| `OTP_MAX_PER_DAY` | `10` | Max OTPs sent per email per day |
| `CHECK_EMAIL_MX` | `true` | Live DNS MX lookup to reject fake domains |
| `ALLOW_DISPOSABLE_EMAILS` | `false` | Block disposable/temporary & placeholder domains |

---

## Documentation

- [Architecture & Future Extension Guide](docs/ARCHITECTURE.md)
- [REST API Reference](docs/API.md)

---

## Verification Status

- Verified: backend JS syntax checks, Prisma schema validation, frontend production build (`vite build`), disposable/placeholder/MX email guard tests, JWT & `bcryptjs` security checks, and Express HTTP route/security checks.
- Pending live DB run: start PostgreSQL (Docker or local service) and run `run.bat` to verify live database registration, OTP email verification, resend cooldown, wrong-attempt lockout, and dashboard flow end-to-end.
