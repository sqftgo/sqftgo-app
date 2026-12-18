# SqftGo — Software Test Plan

| Field | Value |
|-------|--------|
| **Document ID** | QA-TP-001 |
| **App** | SqftGo (`com.sqftgo.app`) |
| **Version under test** | 1.0.0 |
| **Stack** | Expo SDK 54 · React Native 0.81.5 · expo-router 6 · TanStack Query 5 · Supabase (via Next.js BFF) · SecureStore + AsyncStorage |
| **Standards** | IEEE 829 / ISO 29119 style · ISTQB Advanced practices |
| **Author** | QA (agent) |
| **Date** | 2026-12-17 |
| **Status** | Active — execution in progress |
| **Related** | Legacy draft [`docs/QA_TEST_PLAN_v1.0.0.md`](../QA_TEST_PLAN_v1.0.0.md) (superseded for structure; cases migrated/refined into `TEST_CASES.md`) |

---

## 1. Introduction

### 1.1 Purpose

Define scope, approach, environments, criteria, risks, and deliverables for verifying SqftGo on **Android** and **iOS** against functional requirements, Material Design / Android quality guidelines, and Apple HIG / App Store Review Guidelines. Defects are found, reproduced (≥2×), and documented — **not fixed** by QA.

### 1.2 System overview

Consumer real-estate marketplace: browse/search properties & projects, shortlist, inquire, book visits; dealers/brokers manage listings & inbox; service providers manage catalog/bookings; venues/destinations/wedding flows; billing via Razorpay WebView when enabled.

### 1.3 References

- Expo SDK 54 docs: https://docs.expo.dev/versions/v54.0.0/
- `README.md`, `AGENTS.md`, `app.json`, `eas.json`, `.eas/workflows/*`
- `.env.example`, `src/context/AppContext.tsx` (demo accounts), `supabase/`
- Apple HIG, App Store Review Guidelines; Android quality guidelines / Material Design
- OWASP MASVS / Mobile Top 10 (security checklist)

---

## 2. Discovery summary (Step 0)

### 2.1 Screen inventory (`src/app/`)

| Group | Routes | Notes |
|-------|--------|--------|
| **Onboarding / auth** | `onboarding`, `auth/index`, `auth/verify-mobile`, `auth/forgot-password`, `auth/callback` | Stack always registered; verify-mobile forced when needed |
| **Buyer tabs `(tabs)`** | `index` (Home), `explore`, `activity`, `services`, `profile` | Guard: logged-in & role ≠ broker |
| **Dealer tabs `(dealer)`** | `index` (Dashboard), `properties`, `inquiries`, `analytics`, `profile` | Guard: logged-in & role = broker |
| **Marketplace (signed-in)** | `property/[id]`, `photos`, `listings`, `projects`, `project/[id]`, `broker/[id]`, `brokers`, `broker-listings/[id]`, `shortlist`, `destinations`, `destinations/[slug]`, `wedding-venues/[slug]`, `venue/[id]`, `venue/enquire/[id]`, `venue/enquiry-sent`, `service/[id]`, `services/booking-sent` | `Stack.Protected` `isLoggedIn` |
| **Buyer account** | `my-visits`, `my-inquiries`, `my-listings`, `my-service-bookings`, `settings/*`, `help`, `legal/[doc]` | FSBO via my-listings / post-property |
| **Dealer ops** | `post-property`, `edit-property/[id]`, `post-project`, `edit-project/[id]`, `dealer-projects`, `dealer-drafts`, `dealer-register`, `dealer-pending`, `dealer-kyc` (stub), `dealer-settings`, `dealer-preferences`, `manage-visits`, `subscription` | KYC UI stubbed / out of scope this pass |
| **Provider portal** | `services/register`, `manage`, `dashboard`, `bookings`, `booking/[id]`, `availability`, `catalog`, `customers`, `notifications`, `settings` | Gated by `serviceAccess` |
| **Other** | `+not-found` | |

Deep links / scheme: `sqftgo://` (`app.json` `scheme`).

### 2.2 Roles & permissions (decision-table basis)

| Capability | Guest | Buyer (`user`) | Dealer (`broker`, approved) | Pending dealer | Provider (`serviceAccess=approved`) | Admin |
|------------|-------|----------------|-----------------------------|----------------|-------------------------------------|-------|
| Browse public marketing / onboarding / auth / legal / help | Yes | Yes | Yes | Yes | Yes | App must refuse console |
| Buyer tabs (home/explore/activity/services/profile) | No | Yes | No (dealer shell) | Partial (user role until approved) | Yes (as user) | Refuse |
| Shortlist, inquire, book visit | No | Yes | Via dealer tools for own listings | Limited | Yes | — |
| Post/edit/delete listings & projects | No | FSBO caps (`my-listings`) | Yes (quota/packs) | Gated / pending UI | No | — |
| Dealer inbox / analytics / subscription | No | No | Yes | No / pending | No | — |
| Provider dashboard / catalog / bookings | No | No until approved | No | No | Yes | — |
| `/api/admin/*` | Never from app | Never | Never | Never | Never | Must not unlock in app |

**Demo / seed accounts** (password `sqftgo26` — mock & documented live test emails):

| Email | Role intent |
|-------|-------------|
| `user@sqftgo.com` | Buyer |
| `broker@sqftgo.com` | Approved dealer |
| `pending@sqftgo.com` | Pending dealer |
| `services@sqftgo.com` | Approved provider |
| `provider-pending@sqftgo.com` / `provider-inactive@sqftgo.com` | Provider gates |
| `admin@sqftgo.com` | Must be refused in app |
| `google@sqftgo.com` | Google-linked mock; mobile verify path |

### 2.3 API modes

| Mode | Condition | Use in QA |
|------|-----------|-----------|
| **API** | `EXPO_PUBLIC_API_URL` set (default `.env.example` → `https://www.sqftgo.com`) | Live BFF + Supabase; **test accounts only**; no destructive admin; **ask before payments / real messages** |
| **Mock** | URL unset | AsyncStorage seed data; offline demos; safer for form/UX/role-gate smoke |

**Rule:** Never merge mock and API results into one pass (`NF-018`).

### 2.4 Existing e2e / automation

| Asset | Purpose |
|-------|---------|
| `.maestro/onboarding.yml` | Launch → assert SqftGo / Discover / Continue |
| `.maestro/auth-entry.yml` | Skip onboarding → Sign in → Welcome back |
| `.eas/workflows/e2e-tests.yml` | Build `e2e-test` profile → Maestro Android + iOS |
| `eas.json` profiles | `development`, `preview`, `e2e-test`, `production` |

### 2.5 Native capabilities in use

| Capability | Package / usage | QA focus |
|------------|-----------------|----------|
| Image picker (gallery) | `expo-image-picker` via `src/lib/media-upload.ts` | Permissions, cancel, HEIC/iOS, mime validation; **camera not used in upload helper** |
| Date/time picker | `@react-native-community/datetimepicker` + DS fields | Past/today/far future, TZ |
| Haptics | `expo-haptics` | Appropriate feedback; reduce-motion |
| Secure storage | `expo-secure-store` (`auth-token.ts`) | Tokens not left in AsyncStorage (migration path exists) |
| AsyncStorage | Session/prefs/shortlist/mock | Logout cleanup; no secrets in logs |
| WebView | `react-native-webview` (Razorpay, legal/help) | Back path, load errors |
| Deep links | `expo-linking` + scheme `sqftgo` | Auth bypass attempts |
| Blur | `expo-blur` | Reduce Transparency |
| Splash / fonts | `expo-splash-screen`, Fredoka + Inter | Hide after hydrate; large Dynamic Type |
| Images | `expo-image` | Cache, gallery memory |

### 2.6 Lab constraints (this execution host)

| Platform | Availability |
|----------|----------------|
| **Windows 10/11** QA host | Yes |
| **Android** physical / emulator | **No device attached; no AVD at discovery.** Debug APK present: `android/app/build/outputs/apk/debug/app-debug.apk`. AVD creation attempted during execution. |
| **iOS** | **Not tested** — no macOS / Xcode / Simulator on this host. Never mark iOS Pass. |
| **Expo Web** | Usable for limited functional/UX smoke; **not** representative of native modules (SecureStore, image picker, haptics, back gestures). |
| **EAS credit builds** | Not started without explicit approval. |

---

## 3. Scope

### 3.1 In scope

- Functional pass of screen inventory (buyer, dealer, provider, guest gates)
- Auth (email/password, OTP/mobile verify, session persistence, portal mismatch, admin refuse)
- Listing create/edit/delete, image upload paths, quotas / listing packs (non-destructive)
- Inquiry, visit booking, service booking, venue enquiry
- Shortlist sync & persistence
- Filters/search/sort; empty/loading/error/partial states
- Settings, legal, help WebViews
- Integration: React Query stale/invalidation; network faults (where controllable)
- Security checklist: token storage, HTTPS, deep-link auth, logout cleanup, role isolation
- Accessibility & usability spot checks; Android-specific nav/permissions when device available
- Regression Maestro flows for P1/P2 critical paths
- Static: `npm run lint`, `npm run typecheck`

### 3.2 Out of scope

- Code/config/schema changes or bug fixes by QA
- Production data mutation beyond demo accounts; real payment capture without approval
- Native Google Sign-In completion (documented pending — smoke only if UI present)
- FCM/APNs push delivery
- Admin console / `/api/admin/*` probing
- Dealer KYC full flow (UI stubbed)
- Full RTL / i18n (English-only readiness checks only)
- Web as primary release matrix (secondary evidence only)
- Exhaustive pairwise of every filter × device OEM

### 3.3 Test items

App binary (dev / preview / e2e-test), Expo Router screens, API client (`src/lib/api`), AppContext + ShortlistContext, React Query keys, SecureStore token layer, Maestro flows, BFF contract as observed from UI.

### 3.4 Features to test (risk-ranked)

See §9 Risk-based priority.

---

## 4. Approach

### 4.1 Strategy

1. **Static** → lint/typecheck + requirements/design gap review  
2. **Smoke** P0 on available platforms  
3. **Risk-ranked functional** → auth → listings → booking/enquiry → browse/shortlist → settings  
4. **Integration / negative** → network, RLS/IDOR (non-destructive), React Query  
5. **Platform-specific** Android then iOS (when available)  
6. **Non-functional** perf/a11y/security checklists  
7. **Exploratory** time-boxed SBTM charters  
8. **Automation** expand Maestro; re-test confirmed bugs  

### 4.2 Design techniques (named on each case)

Black-box: EP, BVA, decision tables, state transition, use-case/journey, pairwise (filters/devices).  
Experience-based: error guessing, checklists, session-based exploratory.  
White-box awareness: hooks, `src/lib/api`, React Query keys/invalidation, auth-token migration.

### 4.3 ISTQB principles (how applied)

| # | Principle | Application in this plan |
|---|-----------|---------------------------|
| 1 | Testing shows defects present, not absence | Summary reports residual risk; Go/No-Go never claims “bug-free” |
| 2 | Exhaustive testing impossible | Risk matrix §9; P0/P1 first; pairwise over full combinatorial |
| 3 | Early testing | Lint/typecheck before device smoke; review protected-route design |
| 4 | Defect clustering | Extra depth on modules with fails (auth, listing, pay, booking) |
| 5 | Pesticide paradox | Vary data/paths/devices; exploratory charters; mock vs API separate |
| 6 | Testing is context-dependent | Marketplace trust, money, two OS guidelines, SecureStore/MASVS |
| 7 | Absence-of-errors fallacy | Task completion / clarity / usability charters, not only defect count |

### 4.4 Levels & types

Smoke · Sanity · Functional · Integration · Security · Performance · Accessibility · Usability · Compatibility · Recovery · Regression · Exploratory.

---

## 5. Environments & device matrix

| ID | Platform | Device / OS | Build | Network | Status this lab |
|----|----------|-------------|-------|---------|-----------------|
| A1 | Android | Low-end 2–3 GB, API 29–30 | preview/debug | Wi-Fi + offline | **Not available** |
| A2 | Android | Mid Samsung API 33–34 | preview | Wi-Fi / 4G / 3G throttle | **Not available** |
| A3 | Android | Pixel latest | preview | Wi-Fi | **Not available** |
| A4 | Android | Emulator extra APIs | debug | Wi-Fi | **Provisioning** |
| I1 | iOS | SE, oldest supported | preview/sim | Wi-Fi | **Not tested (no Mac)** |
| I2 | iOS | Pro Max, latest | preview | Wi-Fi | **Not tested (no Mac)** |
| I3 | iOS | Notch + Dynamic Island | — | — | **Not tested** |
| W1 | Web | Chromium phone frame | Expo web | Wi-Fi | Secondary only |

**Build types:** Prefer **preview/release** for sign-off; debug for early smoke. Expo Go is **not** sufficient for native-module verdicts.

---

## 6. Entry & exit criteria

### 6.1 Entry

- Installable build or Expo web for secondary smoke  
- Known API mode (mock vs API) recorded  
- Demo accounts usable  
- Lint/typecheck executed (warnings documented)  
- Test plan + cases approved or working under change control  

### 6.2 Exit (release recommendation inputs)

- All P0 cases executed on **at least one** native platform (or explicitly Blocked with reason)  
- Zero open **Blocker**; open **Critical/P1** within stakeholder cap  
- Confirmed bugs filed with ≥2 reproductions  
- Maestro critical-path flows green on Android CI profile (when build available)  
- Summary report with Go / No-Go  

### 6.3 Suspension

- No runnable environment for required platform  
- Blocking infra (BFF down, auth entirely broken)  
- Stakeholder forbids API-mode tests against current backend  
- Payment tests until staging/test keys approved  

### 6.4 Resumption

- Environment restored; smoke re-run; suspended cases re-entered from last stable checkpoint  

---

## 7. Risks & mitigations

| Risk | L | I | Mitigation |
|------|---|---|------------|
| Default `.env` hits production BFF | H | H | Prefer mock for UX; API only with demo accounts; ask before pay/messages |
| No iOS lab | H | H | Mark Not tested; require Mac/sim pass before App Store Go |
| No Android device/AVD at start | H | H | Provision emulator / use existing debug APK; ask for physical device |
| Live OTP numbers unknown | M | H | Mock OTP + limited live once numbers confirmed |
| Razorpay real charges | M | H | Ask before any checkout; test keys/staging only |
| Web automation TextInput flake | H | M | Manual/device for auth; don't Pass auth from web alone |
| Pending vs Active listing visibility lag | M | H | Explicit cases for discovery filters |
| Google Sign-In pending | M | M | Document gap; no false Pass |

---

## 8. Deliverables

1. `docs/qa/TEST_PLAN.md` (this document)  
2. `docs/qa/TEST_CASES.md`  
3. `docs/qa/TRACEABILITY.md`  
4. `docs/qa/exploratory/*` session notes  
5. `docs/qa/bugs/BUG-###.md`  
6. `.maestro/*.yml` regression flows  
7. `docs/qa/TEST_SUMMARY_REPORT.md` (Go/No-Go)  

---

## 9. Risk-based feature priority (Likelihood × Impact)

Scale 1–5; **Score = L × I**. Execute high scores first.

| Feature | L | I | Score | Priority band |
|---------|---|---|-------|---------------|
| Auth login / signup / logout / session restore | 4 | 5 | 20 | **P0** |
| Token storage / logout cleanup / deep-link auth bypass | 3 | 5 | 15 | **P0** |
| Role isolation (buyer ↔ dealer ↔ provider ↔ admin) | 3 | 5 | 15 | **P0** |
| Property/project create–edit–delete + image upload | 4 | 5 | 20 | **P0** |
| Listing quota / packs / subscription + Razorpay | 3 | 5 | 15 | **P0** |
| Inquiry + visit booking lifecycle | 4 | 5 | 20 | **P0** |
| Service booking + date picker | 3 | 5 | 15 | **P0** |
| Venue enquiry | 3 | 4 | 12 | **P1** |
| Search / filters / sort / Active-only discovery | 4 | 4 | 16 | **P0** |
| Shortlist save/unsave sync + relaunch | 3 | 4 | 12 | **P1** |
| React Query stale data / invalidation / retry | 3 | 4 | 12 | **P1** |
| Network offline / timeout UX | 3 | 4 | 12 | **P1** |
| Android back / process death / permissions | 4 | 4 | 16 | **P0** (Android) |
| iOS swipe-back / safe area / Dynamic Type | 3 | 4 | 12 | **P1** (iOS) |
| Accessibility (TalkBack/VoiceOver, targets, contrast) | 3 | 3 | 9 | **P2** |
| Performance (TTI, scroll, gallery memory) | 3 | 3 | 9 | **P2** |
| Settings / legal / help WebView | 2 | 3 | 6 | **P2** |
| Destinations / wedding venues browse | 2 | 3 | 6 | **P2** |
| Theme / localization readiness (INR, long strings) | 2 | 2 | 4 | **P3** |
| Google OAuth (pending native) | 2 | 3 | 6 | **P2** (smoke only) |

---

## 10. Responsibilities & schedule (working order)

Discovery → static → this plan → smoke (both platforms when possible) → risk-ranked functional → integration/negative → platform-specific → non-functional → exploratory → Maestro regression → re-test bugs → summary.

Progress updates posted after each phase.

---

## 11. Approvals

| Role | Name | Date | Sign-off |
|------|------|------|----------|
| QA lead | — | 2026-12-17 | Working draft |
| Product / Eng | — | — | Pending |

---

*End of TEST_PLAN.md*
