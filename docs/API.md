# TableTap REST API Reference (`v0.2.0` — Email OTP & Anti-Spam)

**Base URL:** `/api/v1` (proxied to `http://localhost:5000/api/v1` in development)  
**Content Type:** `application/json`  
**Authentication:** Signed JWT stored in `HttpOnly` cookie `tabletap_token` (`SameSite=Lax`)

All responses use a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Optional message",
  "data": {}
}
```

On errors:

```json
{
  "success": false,
  "message": "Human-readable error message",
  "code": "OPTIONAL_ERROR_CODE",
  "errors": {
    "fieldName": "Field-specific validation message"
  },
  "meta": {
    "retryAfterSeconds": 45
  }
}
```

---

## Health

### `GET /api/v1/health`

Checks API availability and PostgreSQL connectivity.

- **Auth required:** No

---

## Authentication & Anti-Spam

### `POST /api/v1/auth/register`

Creates a restaurant tenant and an **unverified** owner account, then sends a 6-digit email OTP. Does **not** create a login session until email verification succeeds.

- **Auth required:** No
- **Rate limit:** 15 requests / 15 min per IP
- **Request Body:**
```json
{
  "restaurantName": "Saffron Kitchen",
  "ownerName": "Aarav Mehta",
  "email": "owner@saffronkitchen.com",
  "phone": "+91 98765 43210",
  "password": "Password123",
  "website": ""
}
```
- **Checks performed:**
  - Strict field validation (`phone` optional)
  - Anti-bot honeypot (`website` must remain empty)
  - Disposable/temporary/placeholder email domain blocking
  - Placeholder local-part blocking (`noreply@`, `fake@`, `spam@`, etc.)
  - Live DNS MX record lookup to verify the domain can accept email
  - Duplicate email check (`409 EMAIL_ALREADY_EXISTS` or `EMAIL_NOT_VERIFIED`)
  - OTP cooldown and hourly/daily caps
- **201 Created:**
```json
{
  "success": true,
  "message": "Account created! Please enter the 6-digit verification code sent to your email.",
  "data": {
    "requiresVerification": true,
    "email": "owner@saffronkitchen.com",
    "cooldownSeconds": 60,
    "expiresInMinutes": 10,
    "devModeHint": true
  }
}
```

### `POST /api/v1/auth/verify-email`

Verifies the 6-digit OTP code, marks `emailVerified = true`, consumes the OTP, and sets the `HttpOnly` JWT session cookie.

- **Auth required:** No
- **Rate limit:** 25 requests / 15 min per IP
- **Max wrong guesses per OTP:** 5 (then code is locked)
- **Request Body:**
```json
{
  "email": "owner@saffronkitchen.com",
  "otp": "123456"
}
```
- **Responses:**
  - `200 OK`: returns `{ user }` and sets session cookie
  - `400 Bad Request`: invalid/expired/missing code (`OTP_INVALID`, `OTP_EXPIRED`, `OTP_NOT_FOUND`)
  - `409 Conflict`: already verified (`ALREADY_VERIFIED`)
  - `429 Too Many Requests`: locked after max wrong attempts (`OTP_LOCKED`)

### `POST /api/v1/auth/resend-otp`

Issues a fresh 6-digit verification code and invalidates older unconsumed codes. Returns a safe generic message for unknown or already-verified emails to prevent email enumeration.

- **Auth required:** No
- **Anti-spam limits:**
  - 60-second cooldown per email (`429 OTP_COOLDOWN` + `Retry-After` header)
  - 5 codes / hour per email (`429 OTP_HOURLY_LIMIT`)
  - 10 codes / day per email (`429 OTP_DAILY_LIMIT`)
  - 12 requests / 15 min per IP
- **Request Body:**
```json
{
  "email": "owner@saffronkitchen.com",
  "website": ""
}
```

### `POST /api/v1/auth/login`

Authenticates a **verified** restaurant owner, updates `lastLoginAt`, and sets the `HttpOnly` session cookie.

- **Auth required:** No
- **Rate limit:** 25 requests / 15 min per IP
- **Request Body:**
```json
{
  "email": "owner@saffronkitchen.com",
  "password": "Password123"
}
```
- **Responses:**
  - `200 OK`: returns `{ user }` and sets cookie
  - `401 Unauthorized`: invalid email or password
  - `403 Forbidden`: unverified email (`EMAIL_NOT_VERIFIED`) or inactive restaurant

### `POST /api/v1/auth/logout`

Clears the authentication cookie.

### `GET /api/v1/auth/me`

Returns the currently authenticated, verified owner and restaurant details.

---

## Restaurant

### `GET /api/v1/restaurant/me`

Returns the authenticated owner's restaurant tenant profile (`id`, `name`, `slug`, `phone`, `isActive`, `teamCount`, timestamps).
