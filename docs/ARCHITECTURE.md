# TableTap Architecture (`v0.1.0`)

This document describes the current architecture of TableTap and how future modules plug into it without rewriting existing code.

## High-Level Flow

```text
Browser (React + Vite)
   │  fetch('/api/v1/...', { credentials: 'include' })
   ▼
Vite Dev Proxy (dev only) ──► Express 5 API (Node.js)
                                 ├── Helmet, CORS, JSON, cookie-parser
                                 ├── Rate limiter (/api/v1/auth)
                                 ├── Zod validation middleware
                                 ├── Auth middleware (JWT cookie -> DB lookup)
                                 ├── Controllers ──► Services ──► Prisma ORM
                                 └── Centralized error handler
                                                                    │
                                                                    ▼
                                                              PostgreSQL 16
```

## Database Schema (Multi-Tenant Foundation)

Defined in `backend/prisma/schema.prisma`:

- **`Restaurant`** (`restaurants` table)
  - `id` (`String`, CUID primary key)
  - `name` (`String`)
  - `slug` (`String`, unique URL-friendly identifier with random hex suffix)
  - `isActive` (`Boolean`, defaults to `true`)
  - `createdAt`, `updatedAt`
- **`User`** (`users` table)
  - `id` (`String`, CUID primary key)
  - `fullName` (`String`)
  - `email` (`String`, unique, stored normalized lowercase)
  - `passwordHash` (`String`, bcrypt hash with cost factor 12)
  - `role` (`UserRole` enum — currently `OWNER`, expandable to `MANAGER`, `STAFF`, etc.)
  - `restaurantId` (`String`, foreign key referencing `Restaurant.id` with `onDelete: Cascade`)
  - `createdAt`, `updatedAt`

Every future restaurant-scoped table (menus, categories, items, dining tables, orders) should include a `restaurantId` foreign key and index so tenant isolation stays consistent across all queries.

## Authentication & Session Lifecycle

1. **Register (`POST /api/v1/auth/register`)**
   - Request body validated with `registerSchema` (`zod`).
   - Email normalized (`trim().toLowerCase()`).
   - Explicit duplicate email check (`409 Conflict` if already registered).
   - Password hashed with `bcryptjs` (12 salt rounds).
   - `prisma.$transaction` atomically creates both `Restaurant` and `User` (`role: 'OWNER'`).
   - JWT signed with `{ sub, restaurantId, role }` and sent via `Set-Cookie: tabletap_token=...; HttpOnly; SameSite=Lax`.

2. **Login (`POST /api/v1/auth/login`)**
   - Validates email and password with `loginSchema`.
   - Fetches user by normalized email; verifies password with `bcrypt.compare`.
   - Returns generic `401 Invalid email or password.` on mismatch to avoid leaking account existence.
   - Issues the same `HttpOnly` JWT cookie.

3. **Session Verification (`GET /api/v1/auth/me` & protected routes)**
   - `requireAuth` middleware reads the cookie, verifies the JWT signature and expiry, and reloads the user + restaurant from PostgreSQL.
   - Confirms both the account and restaurant exist and `restaurant.isActive === true`.
   - Attaches `req.user` (without `passwordHash`) and `req.restaurant`.

4. **Logout (`POST /api/v1/auth/logout`)**
   - Clears the `tabletap_token` cookie with matching attributes.
   - Frontend clears `AuthContext` user state and navigates to `/login`.

5. **Frontend Route Protection**
   - `AuthProvider` calls `GET /api/v1/auth/me` once on app load.
   - `ProtectedRoute` displays a loading indicator while verifying the session, redirects unauthenticated visitors to `/login`, and preserves the original destination via router state.
   - `LoginPage` and `RegisterPage` redirect already-authenticated users to `/dashboard`.

## Backend Layering

| Layer | Responsibility | Location |
| --- | --- | --- |
| **Routes** | URL mapping, rate limits, middleware wiring | `backend/src/routes/` |
| **Middleware** | Auth verification, validation, 404 & error handling | `backend/src/middleware/` |
| **Controllers** | HTTP status codes, cookies, response envelopes | `backend/src/controllers/` |
| **Services** | Business logic & Prisma DB queries | `backend/src/services/` |
| **Utils** | `ApiError`, `asyncHandler`, JWT helpers, slug generation, Zod schemas | `backend/src/utils/` |
| **Config & DB** | Validated env vars & Prisma singleton | `backend/src/config.js` |

## Frontend Organization

| Layer | Responsibility | Location |
| --- | --- | --- |
| **API Client** | Shared `fetch` wrapper (`credentials: 'include'`) & API functions | `frontend/src/api.js` |
| **State / Auth** | `AuthContext` with `useAuth()` hook | `frontend/src/AuthContext.jsx` |
| **Reusable UI** | `Logo`, `Button`, `Input`, `Alert`, `Spinner` | `frontend/src/components/ui/` |
| **Landing Sections** | `Navbar`, `Footer`, `Hero`, `ProblemSolution`, `Features`, `Benefits`, `HowItWorks`, `CtaSection` | `frontend/src/components/landing/` |
| **Auth / Dashboard Helpers** | `AuthLayout`, `ProtectedRoute`, `FutureModuleCard` | `frontend/src/components/` |
| **Pages** | Route-level views | `frontend/src/pages/` |
| **Routing** | Public & protected routes inside `App` | `frontend/src/App.jsx` |

## Adding a Future Feature Module (Example: Menus)

To add a new module without touching existing auth code:

1. **Prisma:** Add the model(s) linked to `Restaurant` via `restaurantId` in `backend/prisma/schema.prisma`, then run `npx prisma migrate dev`.
2. **Backend:** Create:
   - Validation schema in `backend/src/utils/validators.js` (or `menu.validators.js`)
   - `backend/src/services/menu.service.js` (always filter by `restaurantId: req.restaurant.id`)
   - `backend/src/controllers/menu.controller.js`
   - `backend/src/routes/menu.routes.js` (use `router.use(requireAuth)`)
   - Register `router.use('/menus', menuRoutes)` in `backend/src/routes/index.js`.
3. **Frontend:** Create:
   - Menu API functions in `frontend/src/api.js`
   - `frontend/src/components/menu/...`
   - `frontend/src/pages/MenuPage.jsx`
   - Add `<Route path="/dashboard/menus" element={<MenuPage />} />` inside `<Route element={<ProtectedRoute />}>` in `frontend/src/App.jsx`.
