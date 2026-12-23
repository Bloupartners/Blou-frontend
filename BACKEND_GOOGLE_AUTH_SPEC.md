# Backend & Google Cloud Specification — Client Google Sign-In (`CUSTOMER` Only)

This document describes the **Google Cloud Console setup**, **database changes**, **REST API contract**, **JWT verification checklist**, and **security headers** required on the backend to connect the frontend’s client-only **Sign in with Google** flow (`landing` + `webapp`).

> **Scope Lock:** Google Sign-In is enabled **ONLY for end customers (`CUSTOMER`)** on:
> - `blou.pl` / `localhost:5173` (`landing` — Client tab of `/login` and `/register`)
> - `app.blou.pl` / `localhost:5174` (`webapp` — login modal and Profile tab)
>
> Google Sign-In is **NOT** available for `partners.blou.pl` (`VENDOR`), `driver.blou.pl` (`COURIER`), or `admin.blou.pl` (`ADMIN`). The backend must strictly enforce this rule even if someone calls the endpoint directly.

---

## 1. Flow Overview (Google Identity Services Popup)

1. Frontend loads Google Identity Services (`https://accounts.google.com/gsi/client`) with `ux_mode: "popup"` and our public `VITE_GOOGLE_CLIENT_ID`.
2. Customer clicks **„Kontynuuj z Google”**, selects a Google account, and confirms in Google’s popup.
3. Google returns a signed **ID Token (JWT)** (`response.credential`) directly to the frontend callback.
4. Frontend sends that ID token to the backend:
   `POST /api/v1/auth/google` with `{ "idToken": "<jwt>", "clientType": "WEBAPP" | "LANDING" }`.
5. Backend cryptographically verifies the token with Google’s public keys (JWKS), checks role rules, links or creates a `CUSTOMER` account in PostgreSQL, sets the `HttpOnly` refresh cookie, and returns a Blou `WebTokenResponse`.
6. Frontend stores the Blou `accessToken` (`szammam.token`) and renders the authenticated client session (name, email, avatar, verified badge).

> **Note on Dev Preview Mode:** Before `POST /api/v1/auth/google` is deployed (or while `VITE_GOOGLE_CLIENT_ID` is unset), the frontend displays a clear setup hint in `.env` and allows a `dev-local` preview in Vite development builds (`import.meta.env.DEV`). In production builds, backend verification is strictly required — unverified client JWT decoding is never allowed in production.

---

## 2. Google Cloud Console Setup (One-Time)

1. Open [Google Cloud Console](https://console.cloud.google.com/) and select or create the **Blou** project.
2. Go to **Google Auth Platform → Branding** (or **APIs & Services → OAuth consent screen**):
   - User Type: **External**
   - App name: `Blou`
   - Support email & developer contact email: team email
   - Authorized domains: `blou.pl`
3. Go to **Data Access / Scopes** and add only minimal scopes:
   - `openid`
   - `email`
   - `profile`
4. Go to **Clients → Create Client → OAuth client ID**:
   - Application type: **Web application**
   - Name: `Blou Customer Web`
   - **Authorized JavaScript origins** (add every origin that renders the button):
     - `http://localhost:5173`
     - `http://localhost:5174`
     - `https://blou.pl`
     - `https://app.blou.pl`
   - **Authorized redirect URIs** (only needed if switching from popup to redirect mode later; safe to leave empty for pure GIS popup mode or add `https://blou.pl` and `https://app.blou.pl`).
5. Copy the generated **Client ID** (`<id>.apps.googleusercontent.com`).
   - Share it with frontend for `VITE_GOOGLE_CLIENT_ID`.
   - Set it on backend as `GOOGLE_CLIENT_ID` so the backend can check the JWT `aud` claim.
   - **Do NOT put the Client Secret in the frontend.** The GIS ID-token popup flow uses only the public Client ID on the frontend.

---

## 3. Database Migration (PostgreSQL)

Users signing in via Google may not have a local password, and one email may later link both Google and password login safely.

```sql
-- 1. Allow Google-only accounts without a local password + store avatar/verification flag
ALTER TABLE users
  ALTER COLUMN password_hash DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS avatar_url     TEXT,
  ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. Dedicated OAuth identity mapping table
CREATE TABLE IF NOT EXISTS user_oauth_identities (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider          VARCHAR(32)  NOT NULL CHECK (provider IN ('google')),
  provider_user_id  VARCHAR(255) NOT NULL, -- Google "sub" claim (stable forever; never key on email alone)
  email             VARCHAR(255) NOT NULL,
  email_verified    BOOLEAN      NOT NULL DEFAULT FALSE,
  avatar_url        TEXT,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  last_login_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  UNIQUE (provider, provider_user_id)
);

CREATE INDEX IF NOT EXISTS idx_user_oauth_identities_user_id
  ON user_oauth_identities(user_id);

CREATE INDEX IF NOT EXISTS idx_user_oauth_identities_email
  ON user_oauth_identities(LOWER(email));
```

---

## 4. API Endpoint Contract

### `POST /api/v1/auth/google`

Authenticates or registers a **customer (`CUSTOMER`)** using a Google-issued ID token (JWT).

- **Auth required:** No (public endpoint)
- **Content-Type:** `application/json`
- **Credentials:** `include` (backend sets `HttpOnly`, `Secure`, `SameSite=Lax` or `None` refresh cookie in production)

#### Request Body
```json
{
  "idToken": "eyJhbGciOiJSUzI1NiIsImtpZCI6Ij...",
  "clientType": "WEBAPP"
}
```
Allowed `clientType` values: `"LANDING"` | `"WEBAPP"`.

#### 6-Step Backend Verification Checklist (MANDATORY)
Never trust fields sent by the browser outside `idToken`. Use Google’s official library (e.g., `google-auth-library` in Node, `google-auth` in Python, `google-api-client` in Java/Spring, or `google.golang.org/api/idtoken` in Go):

1. **Verify JWT signature** against Google’s live JWKS (`https://www.googleapis.com/oauth2/v3/certs`).
2. **Verify `aud` (audience)** equals your exact `GOOGLE_CLIENT_ID` (reject tokens minted for other apps).
3. **Verify `iss` (issuer)** is `https://accounts.google.com` or `accounts.google.com`.
4. **Verify `exp` (expiration)** and `nbf` (not expired / valid timestamp).
5. **Verify `email_verified === true`** (reject unverified Google emails with `401`).
6. **Lookup / Link / Enforce Role Rules:**
   - Extract `sub` (stable Google user ID), `email` (normalized lowercase), `name`, and `picture`.
   - Look up `user_oauth_identities` by `(provider = 'google', provider_user_id = sub)`.
   - If not found, check `users` by `LOWER(email)`:
     - **Account exists with privileged/non-customer role** (`VENDOR`, `COURIER`, `ADMIN`, `OWNER` without customer-only policy): **reject with `403` and `code: "GOOGLE_AUTH_CUSTOMERS_ONLY"`**. (Never let Google Sign-In bypass partner approval, driver invite auth, or admin 15m login controls!)
     - **Account exists as `CUSTOMER`:** Either link automatically (only when `email_verified === true` and `status === 'ACTIVE'`) or return `409` prompting password sign-in (your security policy choice; auto-linking verified `CUSTOMER` email is standard). Update `avatar_url` if empty.
     - **No account exists:** Create a new `users` row (`roles = ['CUSTOMER']`, `status = 'ACTIVE'`, `password_hash = NULL`, `email_verified = true`, `avatar_url = picture`) and insert into `user_oauth_identities`.
   - Check `user.status === 'ACTIVE'` (if `BLOCKED`, return `403`).
   - Issue a Blou **access token (JWT Bearer)** + **`HttpOnly` refresh cookie**, and record `last_login_at = NOW()`.

#### Success Response — `200 OK`
```json
{
  "accessToken": "<blou_jwt_access_token>",
  "tokenType": "Bearer",
  "expiresIn": 900,
  "newUser": true,
  "user": {
    "id": "8c52b1f4-8d65-4e92-9f4e-77c3e4c9a120",
    "fullName": "Jan Kowalski",
    "email": "jan.kowalski@gmail.com",
    "avatarUrl": "https://lh3.googleusercontent.com/a/ACg8oc...",
    "roles": ["CUSTOMER"],
    "authProvider": "google",
    "emailVerified": true,
    "defaultPickupPoint": "Warszawa, Śródmieście"
  }
}
```
> Keep `expiresIn`, `tokenType`, and `accessToken` identical to `WebTokenResponse` in `API_REQUIREMENTS.md`.

#### Error Responses (RFC 9457 `ProblemDetail`)

| HTTP | `code` | When to return | Frontend message shown |
| :--- | :--- | :--- | :--- |
| `400` | `INVALID_REQUEST` | Missing `idToken` or invalid `clientType` | Generic retry message |
| `401` | `INVALID_GOOGLE_TOKEN` | Bad signature, wrong `aud`/`iss`, expired token, or `email_verified != true` | „Nie udało się zweryfikować tokenu Google. Spróbuj ponownie.” |
| `403` | `GOOGLE_AUTH_CUSTOMERS_ONLY` | Email belongs to a `VENDOR`, `COURIER`, or `ADMIN` account | „Logowanie przez Google jest dostępne wyłącznie dla kont klientów. Dla kont restauracji, kurierów i administratorów użyj e-maila i hasła.” |
| `403` | `ACCOUNT_BLOCKED` | User account status is `BLOCKED` | `detail` message from backend |
| `409` | `ACCOUNT_EXISTS_OTHER_PROVIDER` | Policy forbids auto-linking existing password account | „Konto z tym adresem e-mail istnieje już z inną metodą logowania. Zaloguj się e-mailem i hasłem.” |

Example `403` payload:
```json
{
  "title": "Forbidden",
  "status": 403,
  "code": "GOOGLE_AUTH_CUSTOMERS_ONLY",
  "detail": "Google Sign-In is enabled only for customer accounts."
}
```

### Existing Endpoints Reused
- **`POST /api/v1/auth/logout`** — Called by `webapp` when the customer clicks **„Wyloguj się”** (`credentials: 'include'`, `Authorization: Bearer <accessToken>`). Should revoke the refresh cookie/session.
- **`POST /api/v1/auth/refresh`** & **`GET /api/v1/auth/me`** — Recommended next step once the cross-domain cookie is live, so we can remove the temporary `?user=&email=&provider=` handoff query params from `landing → webapp`.

---

## 5. CORS & Popup Security Headers

### Backend CORS
Allow credentials from both customer frontends:
- Allowed Origins: `http://localhost:5173`, `http://localhost:5174`, `https://blou.pl`, `https://app.blou.pl`
- `Access-Control-Allow-Credentials: true`
- `Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type, Authorization`

### Frontend COOP Header (already configured in `webapp/nginx.conf` & `landing/nginx.conf`)
```nginx
add_header Cross-Origin-Opener-Policy "same-origin-allow-popups" always;
```
This ensures Google’s popup window can safely return the credential back to the Blou tab in modern browsers.

---

## 6. Environment Variables Summary

| Side | Variable | Example / Purpose |
| :--- | :--- | :--- |
| Frontend (`landing/.env`, `webapp/.env`) | `VITE_GOOGLE_CLIENT_ID` | Public OAuth Web Client ID from Google Cloud Console |
| Frontend (`landing/.env`, `webapp/.env`) | `VITE_API_BASE_URL` | `http://localhost:8080` (dev) / `https://api.blou.pl` (prod) |
| Backend | `GOOGLE_CLIENT_ID` | Same OAuth Web Client ID (used to verify JWT `aud`) |
| Backend | `JWT_SECRET` / signing key | Blou’s own access/refresh token signing key (never shared with frontend) |

---

## 7. Quick Implementation Checklist for Backend

- [ ] Create Google Cloud OAuth **Web application** Client ID with origins `localhost:5173`, `localhost:5174`, `blou.pl`, `app.blou.pl`
- [ ] Share `GOOGLE_CLIENT_ID` with frontend for `VITE_GOOGLE_CLIENT_ID`
- [ ] Run PostgreSQL migration (`users` nullable `password_hash`, `avatar_url`, `email_verified`, plus `user_oauth_identities`)
- [ ] Implement `POST /api/v1/auth/google` with full 6-step Google ID token verification
- [ ] Enforce `GOOGLE_AUTH_CUSTOMERS_ONLY` (`403`) for non-customer roles (`VENDOR`, `COURIER`, `ADMIN`)
- [ ] Set `HttpOnly` refresh cookie and return `WebTokenResponse` matching `API_REQUIREMENTS.md`
- [ ] Enable CORS with credentials for `localhost:5173`, `localhost:5174`, `blou.pl`, `app.blou.pl`
- [ ] Test invalid token (`401`), expired token (`401`), partner/driver email (`403`), first-time customer (`200`, `newUser: true`), returning customer (`200`, `newUser: false`)
