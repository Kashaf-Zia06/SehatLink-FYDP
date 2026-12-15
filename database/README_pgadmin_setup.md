# SehatLink — pgAdmin Migration Setup Guide

## Situation

Database **Azure PostgreSQL** pe pehle se deployed hai aur `sehatlink` schema mein **23 tables** exist karti hain.
Humein sirf **ek migration** run karni hai jo patient auth, vault, aur notifications ki tables add karegi.

---

## Pehle Ye Karo — Backend `.env` Setup

Backend repo (`SehatLink-FYDP/backend/`) mein jaake ye karo:

**1. `.env.example` copy karo:**
```powershell
Copy-Item backend/.env.example backend/.env
```

**2. `backend/.env` mein ye values set karo:**
```dotenv
PORT=5000
HOST=127.0.0.1
NODE_ENV=development
APP_DATA_MODE=synthetic
WEB_ORIGINS=http://localhost:5173,http://localhost:3000

DB_HOST=sehatlink-dev-db01.postgres.database.azure.com
DB_PORT=5432
DB_NAME=sehatlink
DB_USER=SehatLink2026
DB_PASSWORD=REPLACE_WITH_STRONG_PASSWORD
DB_SSL=true
DB_SSL_CA=d:/build/SehatLink_Prototype/database/DigiCertGlobalRootG2.pem

JWT_SECRET=SET_A_LONG_RANDOM_SECRET_HERE_MIN_32_CHARS
TERMS_VERSION=2026-12

GOOGLE_CLIENT_IDS=
IDENTITY_ENCRYPTION_KEY=
IDENTITY_LOOKUP_KEY=

AZURE_STORAGE_CONNECTION_STRING=
AZURE_STORAGE_CONTAINER_NAME=medical-records

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=
SMTP_APP_PASSWORD=
SMTP_FROM_EMAIL=
SMTP_FROM_NAME=SehatLink
```

> `DB_SSL_CA` ka path wahan lagao jahan `DigiCertGlobalRootG2.pem` download ki — is repo mein `database/` folder mein rakhi hai.

**JWT_SECRET generate karne ke liye (PowerShell):**
```powershell
-join ((1..48) | ForEach-Object { [char](Get-Random -Min 33 -Max 126) })
```

---

## SSL Certificate

Certificate already download ho chuki hai:
```
database/DigiCertGlobalRootG2.pem
```
Source: https://cacerts.digicert.com/DigiCertGlobalRootG2.crt.pem

---

## pgAdmin — New Server Create Karo

### Step 1 — Server Register Karo

pgAdmin 4 kholo → Left panel mein **Servers** pe right-click → **Register → Server**

**General tab:**
| Field | Value |
|-------|-------|
| Name | `SehatLink Azure Cloud` |

**Connection tab:**
| Field | Value |
|-------|-------|
| Host | `sehatlink-dev-db01.postgres.database.azure.com` |
| Port | `5432` |
| Maintenance database | `sehatlink` |
| Username | `SehatLink2026` |
| Password | *(pic mein diya hua)* |
| Save password | ✅ Yes |

**SSL tab:**
| Field | Value |
|-------|-------|
| SSL mode | `verify-full` |
| Root certificate | `d:\build\SehatLink_Prototype\database\DigiCertGlobalRootG2.pem` |

**Save** karo.

---

### Step 2 — Confirm Karo Ke Sahi Database Hai

Connect hone ke baad: **Tools → Query Tool** kholo, ye run karo:

```sql
SELECT current_database(), current_user;
```

Expected:
```
current_database | current_user
-----------------+------------------
sehatlink        | SehatLink2026
```

---

### Step 3 — Owner Role Set Karo

**Migration se pehle** ye line zaroor run karo:

```sql
SET ROLE sehatlink_owner;
```

Confirm karo:
```sql
SELECT current_role;
-- Expected: sehatlink_owner
```

---

### Step 4 — Migration File Run Karo

Query Tool mein:
1. **File → Open** karo
2. Navigate karo: `SehatLink_Prototype/database/migrations/`
3. File kholo: `001_patient_auth_vault.sql`
4. **F5** ya ▶ Run karo

Output mein `COMMIT` aana chahiye bina kisi error ke.

Agar error aaye — immediately ye run karo:
```sql
ROLLBACK;
```

---

### Step 5 — Verify Tables Ban Gayi Hain

```sql
SELECT
  to_regclass('sehatlink.auth_session')                    AS auth_session,
  to_regclass('sehatlink.patient_vault')                   AS patient_vault,
  to_regclass('sehatlink.vault_session')                   AS vault_session,
  to_regclass('sehatlink.account_verification_challenge')  AS verification_challenge,
  to_regclass('sehatlink.notification')                    AS notification,
  to_regclass('sehatlink.hospital_access_request')         AS access_request;
```

Har column mein `sehatlink.table_name` aana chahiye — `NULL` nahi.

---

### Step 6 — App Permissions Verify Karo

```sql
SELECT
  has_table_privilege('sehatlink_app', 'sehatlink.auth_session',  'SELECT') AS sessions_ok,
  has_table_privilege('sehatlink_app', 'sehatlink.patient_vault', 'UPDATE') AS vault_ok,
  has_table_privilege('sehatlink_app', 'sehatlink.notification',  'INSERT') AS notifications_ok;
```

Teeno `true` aane chahiye.

---

### Step 7 — Backend Start Karo

```powershell
cd backend
npm install
npm run dev
```

Health check karo:
```powershell
curl http://localhost:5000/api/health
```

---

## Developer Roles (Pic se)

| Developer | Role | Password |
|-----------|------|----------|
| Kashaf | `sehatlink_dev1` | `Kashaf123` |
| Areeba | `sehatlink_dev2` | `Areeba123` |
| Ayesha Siddiqui | `sehatlink_dev3` | `AyeshaSiddiqui123` |
| Ayesha Ahmed | `sehatlink_dev4` | `AyeshaAhmed123` |

> Ye dev roles limited permissions ke saath hain — migration run karne ke liye `sehatlink_owner` role chahiye (`SET ROLE sehatlink_owner;`).

---

## Important Notes

| | |
|-|-|
| ✅ | Migration transactional hai — error pe full rollback hoti hai |
| ✅ | `IF NOT EXISTS` hai — dobara chalane pe kuch nahi bigdega |
| ⚠️ | `SET ROLE sehatlink_owner;` migration se **pehle** zaroor chalao |
| ❌ | Tables manually drop mat karna — existing data lost ho sakta hai |
| 🔒 | `.env` file kabhi commit mat karna — `.gitignore` mein hona chahiye |
