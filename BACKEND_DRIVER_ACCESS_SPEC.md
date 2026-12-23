# Backend & Database Specification — Restaurant-Managed Driver Access

Ten dokument opisuje wszystkie zmiany w **bazie danych** oraz **API**, potrzebne do pełnego uruchomienia zarządzania dostępem dostawców przez panel restauracji (`partners.blou.pl` / `localhost:5175`), logowania dostawców przez link zaproszeniowy (`driver.blou.pl` / `localhost:5176`), wgrywania zdjęcia profilowego dostawcy (widocznego też w panelu restauracji) oraz akceptacji próśb o usunięcie dostawcy w panelu administratora (`admin.blou.pl` / `localhost:5177`).

> **Uwaga:** Aktualnie frontend używa lokalnej synchronizacji deweloperskiej (`/__blou_dev_sync/drivers` + `localStorage`), aby cały przepływ działał od razu podczas testów na localhost. Po wdrożeniu poniższych tabel i endpointów wystarczy podpiąć je w `driverAccessSync.ts`.

---

## 1. Schemat przepływu (Business Rules)

1. **Nadanie dostępu przez restaurację (BEZ akceptacji admina):**
   - Restauracja klika **„+ Nadaj dostęp dostawcy”** w zakładce **Dostawcy**.
   - Podaje: `imię`, `nazwisko`, `skąd` (punkt odbioru), `dokąd` (strefa/kampus), `środek transportu` (`Rower elektryczny`, `Rower miejski`, `Skuter`, `Samochód osobowy`, `Samochód dostawczy / Van`, `Ciężarówka`), `numer telefonu`, `email służbowy` oraz `hasło tymczasowe`.
   - Backend tworzy rekord w `driver_accounts` (`status = 'active'`, `must_change_password = true`) i token w `driver_invites`, po czym zwraca gotowy link `https://driver.blou.pl/?invite=<token>`.
2. **Logowanie dostawcy:**
   - Dostawca otwiera link z zaproszeniem → trafia na dedykowaną stronę logowania wyłącznie dla dostawców/kierowców.
   - Loguje się emailem służbowym i hasłem tymczasowym.
   - Po zalogowaniu może **samodzielnie zmienić hasło** (`must_change_password` przechodzi na `false`) oraz **dodać/zmienić swoje zdjęcie profilowe**.
3. **Wspólne zdjęcie profilowe:**
   - Zdjęcie przesłane przez dostawcę w jego profilu zapisywane jest jako `driver_accounts.avatar_url` i automatycznie zwracane również w liście dostawców dla restauracji (`GET /api/partner/drivers`).
4. **Prośba o usunięcie dostawcy (Z akceptacją admina):**
   - Restauracja nie usuwa konta bezpośrednio — wysyła prośbę (`POST /api/partner/drivers/:driverId/removal-request`).
   - Status konta zmienia się na `pending_removal`, a wpis trafia do kolejki w panelu administratora.
   - Admin zatwierdza (`approved` → `status = 'removed'`, unieważnienie sesji/tokenów dostawcy) albo odrzuca (`rejected` → przywrócenie `status = 'active'`).

---

## 2. Schemat bazy danych (SQL / PostgreSQL)

```sql
CREATE TABLE driver_accounts (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id             UUID NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  first_name             VARCHAR(100) NOT NULL,
  last_name              VARCHAR(100) NOT NULL,
  work_email             VARCHAR(255) NOT NULL UNIQUE,
  phone                  VARCHAR(40)  NOT NULL,
  vehicle_type           VARCHAR(80)  NOT NULL, -- e.g. 'Rower elektryczny', 'Skuter', 'Samochód osobowy', 'Samochód dostawczy / Van', 'Ciężarówka'
  route_from             VARCHAR(255) NOT NULL,
  route_to               VARCHAR(255) NOT NULL,
  password_hash          TEXT         NOT NULL, -- Argon2id or bcrypt hash
  must_change_password   BOOLEAN      NOT NULL DEFAULT TRUE,
  avatar_url             TEXT,
  status                 VARCHAR(32)  NOT NULL DEFAULT 'active'
                         CHECK (status IN ('active', 'pending_removal', 'removed')),
  created_by_partner_user_id UUID     REFERENCES partner_users(id) ON DELETE SET NULL,
  created_at             TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_driver_accounts_partner_id ON driver_accounts(partner_id);
CREATE INDEX idx_driver_accounts_status     ON driver_accounts(status);

CREATE TABLE driver_invites (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_account_id UUID        NOT NULL REFERENCES driver_accounts(id) ON DELETE CASCADE,
  token             VARCHAR(128) NOT NULL UNIQUE, -- cryptographically random URL-safe string
  expires_at        TIMESTAMPTZ NOT NULL,
  used_at           TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_driver_invites_driver_id ON driver_invites(driver_account_id);

CREATE TABLE driver_removal_requests (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_account_id    UUID        NOT NULL REFERENCES driver_accounts(id) ON DELETE CASCADE,
  partner_id           UUID        NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  reason               VARCHAR(160) NOT NULL,
  note                 TEXT,
  status               VARCHAR(32) NOT NULL DEFAULT 'pending'
                       CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by_admin_id UUID        REFERENCES admin_users(id) ON DELETE SET NULL,
  admin_note           TEXT,
  reviewed_at          TIMESTAMPTZ,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_driver_removal_requests_status ON driver_removal_requests(status);
CREATE INDEX idx_driver_removal_requests_partner ON driver_removal_requests(partner_id);

-- Opcjonalnie: zapisywanie trybu jasny/ciemny per użytkownik restauracji (frontend zapisuje też w localStorage)
CREATE TABLE partner_ui_preferences (
  partner_user_id UUID PRIMARY KEY REFERENCES partner_users(id) ON DELETE CASCADE,
  theme_mode      VARCHAR(10) NOT NULL DEFAULT 'light' CHECK (theme_mode IN ('light', 'dark')),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 3. Endpointy REST API (JSON)

### A. Panel Restauracji (`role: PARTNER`)

#### `GET /api/partner/drivers`
Zwraca listę dostawców przypisanych do lokalu zalogowanego partnera, wraz ze statusem dostępu, aktualnym `avatarUrl` oraz ewentualną prośbą o usunięcie.

**Response `200 OK`:**
```json
{
  "drivers": [
    {
      "id": "drv-uuid",
      "firstName": "Michał",
      "lastName": "Nowak",
      "fullName": "Michał Nowak",
      "workEmail": "michal.nowak@bistro.pl",
      "phone": "+48 500 123 456",
      "vehicleType": "Samochód dostawczy / Van",
      "routeFrom": "Bistro Sąsiedzkie",
      "routeTo": "DS Riviera · Wydział MiNI",
      "avatarUrl": "https://cdn.blou.pl/avatars/drv-uuid.webp",
      "status": "active",
      "mustChangePassword": true,
      "portalAccess": {
        "enabled": true,
        "inviteToken": "inv_9d72...",
        "inviteUrl": "https://driver.blou.pl/?invite=inv_9d72...",
        "grantedAt": "2026-12-20T19:20:00Z"
      },
      "removalRequest": null
    }
  ]
}
```

#### `POST /api/partner/drivers`
Tworzy nowe konto dostawcy i natychmiast generuje link logowania (nie wymaga akceptacji administratora).

**Request body:**
```json
{
  "firstName": "Michał",
  "lastName": "Nowak",
  "routeFrom": "Bistro Sąsiedzkie",
  "routeTo": "DS Riviera · Wydział MiNI",
  "vehicleType": "Samochód dostawczy / Van",
  "phone": "+48 500 123 456",
  "workEmail": "michal.nowak@bistro.pl",
  "temporaryPassword": "Blou-7kP4mQ"
}
```

**Response `201 Created`:**
```json
{
  "driver": { "...jak w GET..." },
  "inviteUrl": "https://driver.blou.pl/?invite=inv_9d72...",
  "inviteExpiresAt": "2026-12-27T19:20:00Z"
}
```
**Errors:** `400` (walidacja), `409` (email służbowy już istnieje).

#### `POST /api/partner/drivers/:driverId/grant-access`
Nadaje dostęp lub resetuje hasło tymczasowe i generuje nowy link dla istniejącego już dostawcy przypisanego do partnera.

**Request body:**
```json
{
  "workEmail": "kamil.wisniewski@bistro.pl",
  "temporaryPassword": "Blou-9xR2tL",
  "routeFrom": "Bistro Sąsiedzkie",
  "routeTo": "DS Riviera",
  "vehicleType": "Rower elektryczny",
  "phone": "+48 512 401 218"
}
```

**Response `200 OK`:** zwraca `driver`, `inviteUrl`, `inviteExpiresAt`.

#### `POST /api/partner/drivers/:driverId/removal-request`
Wysyła prośbę o usunięcie dostawcy do administratora i ustawia `driver_accounts.status = 'pending_removal'`.

**Request body:**
```json
{
  "reason": "Zakończenie współpracy",
  "note": "Ostatnia zmiana 20.12.2026"
}
```

**Response `201 Created`:**
```json
{
  "requestId": "rem-uuid",
  "status": "pending",
  "requestedAt": "2026-12-20T19:30:00Z"
}
```
**Errors:** `404` (nie znaleziono), `409` (aktywna prośba już istnieje).

---

### B. Panel Dostawcy (`role: DRIVER`)

#### `GET /api/driver/invite/:token` (publiczny)
Waliduje token zaproszenia i zwraca podstawowe dane do wyświetlenia na ekranie logowania (bez wrażliwych sekretów i bez hasła!).

**Response `200 OK`:**
```json
{
  "valid": true,
  "workEmail": "michal.nowak@bistro.pl",
  "driverName": "Michał Nowak",
  "partnerName": "Bistro Sąsiedzkie",
  "routeFrom": "Bistro Sąsiedzkie",
  "routeTo": "DS Riviera · Wydział MiNI",
  "vehicleType": "Samochód dostawczy / Van"
}
```
**Errors:** `404` / `410` (nieprawidłowy, wygasły lub cofnięty link).

#### `POST /api/driver/auth/login` (publiczny)
**Request body:** `{ "email": "michal.nowak@bistro.pl", "password": "..." }`
**Response `200 OK`:**
```json
{
  "accessToken": "jwt...",
  "driver": {
    "id": "drv-uuid",
    "fullName": "Michał Nowak",
    "workEmail": "michal.nowak@bistro.pl",
    "partnerName": "Bistro Sąsiedzkie",
    "phone": "+48 500 123 456",
    "vehicleType": "Samochód dostawczy / Van",
    "routeFrom": "Bistro Sąsiedzkie",
    "routeTo": "DS Riviera · Wydział MiNI",
    "avatarUrl": null,
    "mustChangePassword": true
  }
}
```
**Errors:** `401` (błędny email/hasło), `403` (konto usunięte: `status = 'removed'`).

#### `POST /api/driver/auth/change-password` (auth: `DRIVER`)
**Request body:** `{ "currentPassword": "...", "newPassword": "..." }`
Ustawia nowy `password_hash` oraz `must_change_password = false`.
**Response `200 OK`:** `{ "ok": true, "mustChangePassword": false }`
**Errors:** `400` (za krótkie hasło), `401` (złe obecne hasło).

#### `GET /api/driver/profile` (auth: `DRIVER`)
Zwraca aktualny profil zalogowanego dostawcy (`avatarUrl`, `mustChangePassword`, trasa, pojazd, restauracja).

#### `POST /api/driver/profile/avatar` (auth: `DRIVER`, `multipart/form-data`)
Pole formularza: `avatar` (JPG/PNG/WebP, rekomendowany limit 5 MB po stronie serwera; przeskalować do 256×256 WebP/JPEG w storage typu S3/R2/local).
Aktualizuje `driver_accounts.avatar_url`, dzięki czemu zdjęcie od razu pojawia się także w panelu restauracji.
**Response `200 OK`:** `{ "avatarUrl": "https://cdn.blou.pl/avatars/drv-uuid.webp" }`

#### `DELETE /api/driver/profile/avatar` (auth: `DRIVER`)
Usuwa plik z storage i ustawia `avatar_url = NULL`.
**Response `200 OK`:** `{ "ok": true }`

---

### C. Panel Administratora (`role: ADMIN`)

#### `GET /api/admin/driver-removal-requests?status=pending`
Zwraca listę próśb o usunięcie dostawców od restauracji.

**Response `200 OK`:**
```json
{
  "requests": [
    {
      "id": "rem-uuid",
      "driverId": "drv-uuid",
      "driverName": "Michał Nowak",
      "workEmail": "michal.nowak@bistro.pl",
      "partnerName": "Bistro Sąsiedzkie",
      "vehicleType": "Samochód dostawczy / Van",
      "reason": "Zakończenie współpracy",
      "note": "Ostatnia zmiana 20.12.2026",
      "status": "pending",
      "requestedAt": "2026-12-20T19:30:00Z"
    }
  ]
}
```

#### `PATCH /api/admin/driver-removal-requests/:requestId`
**Request body:**
```json
{
  "decision": "approved",
  "adminNote": "Konto dezaktywowane"
}
```
- `decision = "approved"` → ustawia `driver_removal_requests.status = 'approved'`, `driver_accounts.status = 'removed'` oraz unieważnia tokeny/sesje tego dostawcy.
- `decision = "rejected"` → ustawia `driver_removal_requests.status = 'rejected'` oraz przywraca `driver_accounts.status = 'active'`.

**Response `200 OK`:** `{ "ok": true, "status": "approved", "driverStatus": "removed" }`

---

## 4. Wymagania bezpieczeństwa

- **Hasła:** Nigdy nie przechowywać hasła tymczasowego ani stałego w plain text — haszować przez **Argon2id** lub **bcrypt**.
- **Linki zaproszeniowe:** Token minimum 128 bitów losowości (`crypto.randomBytes(24).toString('base64url')`), ważny np. 7 dni; w odpowiedzi API **nigdy** nie zwracać hasła po utworzeniu.
- **RBAC:**
  - `PARTNER` może zarządzać wyłącznie dostawcami ze swoim `partner_id`.
  - `DRIVER` ma dostęp wyłącznie do swojego profilu, zdjęcia, zmiany własnego hasła i przypisanych kursów.
  - `ADMIN` jako jedyny może zatwierdzać lub odrzucać usunięcie konta dostawcy.
- **Zdjęcia (avatar):** Sprawdzać rzeczywisty typ MIME (nie samo rozszerzenie), limit rozmiaru (np. 5 MB), usuwać metadane EXIF i zapisywać poza katalogiem wykonywalnym.
- **Revocation:** Gdy `driver_accounts.status = 'removed'`, każde kolejne wywołanie API lub próba logowania musi zwracać `403`.
