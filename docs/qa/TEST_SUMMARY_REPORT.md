# SqftGo — Test Summary Report

| Field | Value |
|-------|--------|
| **Document ID** | QA-SR-001 |
| **App** | SqftGo 1.0.0 · Expo SDK 54 · RN 0.81.5 |
| **Date** | 2026-12-17 |
| **Tester** | QA agent (ISTQB Advanced practices) |
| **Builds exercised** | Source static · Expo web (`localhost:8081`) · Debug APK present on disk but **not installed** (no device/AVD) |
| **Mode** | API URL present in `.env` (production BFF). Credential POSTs to production **not** executed. Mock mode not activated (Expo reloads `.env`). |

---

## 1. Executive verdict

### **NO-GO for release**

**Reasons:**

1. **iOS:** Not tested (no macOS / Simulator). Cannot claim HIG / App Store readiness.  
2. **Android native:** Not tested (no emulator/device attached this lab). Hardware back, permissions, SecureStore, image picker unverified.  
3. **P0 auth happy paths** (AUTH-001/008/010) not Pass on any native build; web login automation unreliable / production credential use blocked by policy.  
4. **Open Critical defect BUG-001** — account deletion is mailto-only (App Store 5.1.1 account-deletion risk).  
5. **Payments / cross-role / listing CRUD** not executed.  
6. Prior session (2026-12-15) was web mock only — insufficient for mobile release.

**OK to continue engineering** against the plan once: mock or staging env approved, Android AVD/device available, and iOS Mac pass scheduled.

---

## 2. What was tested

| Area | Result |
|------|--------|
| Discovery (routes, roles, Maestro, native caps, supabase notes) | Complete → `TEST_PLAN.md` |
| `npm run typecheck` | **Pass** |
| `npm run lint` | **Pass** with 1 warning (`(tabs)/services.tsx` exhaustive-deps) |
| Guest auth UI / empty validation | **Pass** (Web) AUTH-003 |
| Legal Privacy + Terms + back | **Pass** (Web) SET-002 |
| Create account / Provider gate / Forgot password UI | Smoke **Pass** (Web) |
| Google CTA vs pending doc | **Fail** → BUG-002 |
| Account deletion design | **Fail** → BUG-001 |
| StatusBar theme | **Fail** → BUG-003 |
| Maestro flows | Expanded under `.maestro/` (not run on device) |
| Android / iOS device matrix | **Not tested** |
| Payments | **Blocked** (awaiting approval) |

---

## 3. Counts (this execution window)

| Platform | Pass | Fail | Blocked | Not run / Not tested |
|----------|------|------|---------|----------------------|
| Android native | 0 | 0 | 0 | All AND-* + native functional |
| iOS native | 0 | 0 | 0 | All IOS-* + native functional |
| Web (secondary) | ST-001, ST-002, AUTH-003, SET-002, NF-011, UI smokes | BUG-001/002/003 evidence | AUTH-001 (creds/policy), PAY-* | Most P0 functional |
| Cross-cutting static | 2 | 0 | 0 | — |

**Open defects by severity:** Blocker 0 · **Critical 1** (BUG-001) · **Major 1** (BUG-002) · **Minor 1** (BUG-003)

---

## 4. Residual risks

- Production BFF default in `.env` — accidental live mutations / charges if QA proceeds without gates.  
- Unverified session persistence, RLS/IDOR, SecureStore on device.  
- Listing/booking/pay paths completely unproven on preview binaries.  
- Google button may fail or confuse users on mobile builds.  
- Dark Mode status bar illegibility.  
- Expo web ≠ native modules (false confidence if over-relied on).

---

## 5. Coverage gaps

See [`TRACEABILITY.md`](./TRACEABILITY.md). Highest gap: **authenticated native P0 matrix** and **iOS entirely**.

---

## 6. ISTQB seven principles — how applied

| # | Principle | Application this cycle |
|---|-----------|------------------------|
| 1 | Testing shows presence of defects | Filed BUG-001–003; verdict does **not** claim absence of others |
| 2 | Exhaustive testing impossible | Risk matrix in TEST_PLAN; executed guest/static first; deferred combinatorial filters |
| 3 | Early testing | Lint/typecheck before UI; reviewed protected routes & deletion/Google design early |
| 4 | Defect clustering | Extra scrutiny on auth/compliance after Google + deletion findings; plan deeper auth when unblocked |
| 5 | Pesticide paradox | Varied guest paths (legal, signup, provider, forgot); avoided only re-running empty validation |
| 6 | Context-dependent | Marketplace + two store guidelines + SecureStore/MASVS called out; web marked secondary |
| 7 | Absence-of-errors fallacy | Usability OBS on Provider create tab; store compliance checked beyond “no crash” |

---

## 7. Deliverables checklist

| Deliverable | Path | Status |
|-------------|------|--------|
| Test plan | `docs/qa/TEST_PLAN.md` | Done |
| Test cases | `docs/qa/TEST_CASES.md` | Done |
| Traceability | `docs/qa/TRACEABILITY.md` | Done |
| Exploratory notes | `docs/qa/exploratory/SESSION-001-auth-guest.md` | Done |
| Bugs | `docs/qa/bugs/BUG-001.md` … `BUG-003.md` | Done |
| Maestro | `.maestro/*.yml` (+ new smoke/auth/explore) | Done (not executed on device) |
| Summary | this file | Done |

---

## 8. Asks for you (to unblock GO path)

1. **Mock mode** for local QA (temporarily clear `EXPO_PUBLIC_API_URL` without committing) **or** a **staging** BFF URL.  
2. **Android:** start/create an AVD or USB device (debug APK: `android/app/build/outputs/apk/debug/app-debug.apk`).  
3. **iOS:** Mac + simulator or TestFlight preview.  
4. Explicit approval before: **Razorpay**, **live OTP SMS/WhatsApp**, **publishing listings**, **EAS credit workflows**.  
5. Product call on **BUG-001** (in-app delete) before App Store submit.

---

*End of TEST_SUMMARY_REPORT.md*
