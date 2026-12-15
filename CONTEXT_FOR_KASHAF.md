# SehatLink Mobile App — Context Document
**For:** Kashaf (Backend/Website Developer)
**From:** Ayesha (Mobile App Developer)
**Date:** December 14, 2026

---

## 1. Project Overview

SehatLink is a 3-part FYDP:

| Part | Developer | Status |
|------|-----------|--------|
| Patient Mobile App (React Native/Expo) | Ayesha | ✅ Built |
| Patient Website (React/Vite) | Kashaf | ✅ Built |
| Backend API (Node/Express) + Azure DB | Kashaf + Areeba | ✅ Built |

**Key principle:** Shared backend + shared Azure PostgreSQL DB. Ek user ek hi account se website aur app dono pe login kar sakta hai.

---

## 2. Mobile App — Tech Stack

```
Framework:     Expo SDK 57 (React Native 0.86.3)
Language:      TypeScript
Router:        Expo Router (file-based)
Auth Storage:  expo-secure-store (JWT tokens)
HTTP:          XMLHttpRequest (not fetch — Android HTTP compatibility)
Location:      expo-location
Voice Search:  expo-speech-recognition
Doc Upload:    expo-document-picker
```

---

## 3. App Structure

```
src/
├── app/
│   ├── _layout.tsx          # Root layout — wraps AuthProvider
│   ├── index.tsx            # Home screen (hospital discovery)
│   ├── search.tsx           # Search results
│   ├── login.tsx            # Login screen
│   ├── register.tsx         # Register + email verification
│   ├── forgot-password.tsx  # Forgot/reset password
│   ├── vault.tsx            # Medical Vault (list records)
│   ├── upload-record.tsx    # Upload medical document
│   ├── hospital/[id].tsx    # Hospital detail
│   └── doctor/[id].tsx      # Doctor detail
├── components/
│   ├── FacilityCard.tsx     # Hospital card UI
│   ├── SearchBar.tsx        # Search input
│   ├── VoiceSearchButton.tsx # Voice search (Urdu + English)
│   └── SectionHeader.tsx
├── context/
│   └── AuthContext.tsx      # Auth state — user, token, signIn, signOut, reload
└── services/
    └── api.ts               # All API calls — auth + hospitals + vault
```

---

## 4. Implemented Features

### Hospital Discovery
- `GET /api/facilities` — real DB se hospitals list
- `GET /api/facilities/:id` — hospital detail
- `GET /api/facilities/:id/specialties` — specialties
- `GET /api/facilities/:id/services` — services
- `GET /api/facilities/:id/operational-info` — bed status
- `GET /api/doctors?facility_id=` — doctors list

### Search
- `GET /api/facilities?search=` — text search (hospital name, area, specialty)

### Location-Based Search
- `expo-location` se GPS coordinates
- `GET /api/facilities/nearby?lat=&lng=&radius=10` — PostGIS nearby search
- Distance in km dikhata hai

### Voice Search (Urdu + English)
- `expo-speech-recognition` use karta hai
- `lang: 'ur-PK'` — Urdu primary, English bhi samajhta hai
- Mic button search bar ke saath hai

### Authentication (same flow as website)
- Registration: `POST /api/auth/register`
- Email verification: `POST /api/auth/verify-email` — 6-digit code
- Login: `POST /api/auth/login`
- Token refresh: `POST /api/auth/refresh`
- Logout: `POST /api/auth/logout`
- Profile: `GET /api/auth/me`
- Forgot/Reset password: `POST /api/auth/forgot-password` + `POST /api/auth/reset-password`

**Mobile auth difference from website:**
- Header: `x-client-type: mobile` (zaroori hai)
- Tokens: cookies ki jagah JSON mein `access_token` + `refresh_token`
- Auth: `Authorization: Bearer <access_token>` header
- Storage: `expo-secure-store` mein securely store hota hai

### Medical Vault (UI ready)
- `GET /api/records` — patient documents list
- `POST /api/patient/records/upload` — document upload **(Areeba implement karegi)**
- `DELETE /api/records/:id` — document delete
- File types: PDF, JPEG, PNG (max 10 MB)

---

## 5. API Configuration

**Current backend URL (local — temporary):**
```ts
// src/services/api.ts
export const BASE_URL = 'http://192.168.1.12:5000';
```

**Problem:** Yeh local PC ka IP hai. WiFi change ya PC restart hone pe IP change ho jata hai aur app fail ho jati hai.

**Permanent solution:** Backend deploy ho jaye to:
```ts
export const BASE_URL = 'https://sehatlink-backend.up.railway.app'; // example
```
Sirf yeh ek line change + ek nayi APK build.

---

## 6. Backend Deployment — Why Needed?

### Current Status
```
Mobile App → Local PC (port 5000) → Azure DB
```

### Required Status
```
Mobile App → Deployed Backend URL → Azure DB
```

### Problems without deployment:
1. App sirf usi WiFi pe kaam karti hai jis pe PC chal raha ho
2. PC band ho → app data nahi dikhati
3. IP change ho → app fail
4. Azure DB already deployed hai — sirf backend server deploy karna baqi hai

### Deployment options (free):
| Platform | Free Tier | Setup Time |
|----------|-----------|------------|
| Railway.app | Yes | ~10 min |
| Render.com | Yes | ~15 min |

### Steps (Railway):
1. railway.app pe account banao
2. GitHub repo connect karo (`Kashaf-Zia06/SehatLink-FYDP`)
3. `backend/` folder select karo
4. Environment variables daalo (`.env` wali saari values)
5. Deploy — URL milega
6. URL Ayesha ko bhejo

---

## 7. Pending Items

| Item | Responsible | Status |
|------|-------------|--------|
| Backend deployment | Kashaf | Pending |
| `POST /api/patient/records/upload` endpoint | Areeba | Pending |
| Azure Storage key rotation (key was exposed in WhatsApp) | Areeba | URGENT |
| New APK build after deployment URL | Ayesha | Waiting for URL |

---

## 8. Website & App Sync

Dono already synced hain:
- Same backend (`x-client-type: mobile` vs `web` se differentiate)
- Same Azure PostgreSQL DB
- Same user accounts (register once, login anywhere)
- Medical records website + app dono pe dikhenge
- Voice search sirf app mein (website pe nahi) — per FYDP scope

---

## 9. APK Build Info

- EAS Account: `atedfs` (expo.dev)
- Project: sehatlink
- Builds page: https://expo.dev/accounts/atedfs/projects/sehatlink/builds

---

## 10. Action Required from Kashaf

1. Backend Railway/Render pe deploy karo
2. Deployed URL Ayesha ko do
3. Ayesha `api.ts` mein URL update karegi
4. Nayi APK build — sab kuch permanently fixed!
