# Exploratory session — Auth & guest legal (SBTM)

| Field | Value |
|-------|--------|
| **Charter** | Explore guest-accessible auth, legal, and validation; identify App Store / trust risks without mutating production data |
| **Duration** | 45 minutes (2026-12-17) |
| **Tester** | QA agent |
| **Build** | Expo web `localhost:8081` · SDK 54 · app 1.0.0 |
| **Mode** | API mode (`.env` loads production BFF URL) — **no credential POST to production** this session |
| **Platform** | Web secondary only; Android/iOS native **Not tested** |

## Notes

| Time | Observation |
|------|-------------|
| T+0 | Cold load → `/auth?mode=sign-in` (onboarding skipped; prior web storage). SM-001 partial: no prolonged red screen after hydrate. |
| T+5 | Empty Sign in → validation: “Enter a valid email address.” / “Use at least 8 characters.” (**AUTH-003** Pass on web). Reproduced 2×. |
| T+10 | Privacy Policy from footer → `/legal/privacy` with accordion sections + back (**SET-002** Pass). Terms → `/legal/terms` Pass. |
| T+15 | Create account Customer shows name, email, WhatsApp mobile, city, password, confirm. |
| T+20 | Provider + Create account: copy forces “Go to sign in” — intentional gate; UX confusing while Create account tab selected (**OBS-001**). |
| T+25 | Forgot password UI: email + Send reset link + Sign in escape (**AUTH-025** UI smoke Pass; deep-link completion out of scope). |
| T+30 | Google CTA visible in API mode; project doc says native Google pending → **BUG-002**. |
| T+35 | Settings delete account is mailto support → **BUG-001** (App Store 5.1.1 risk). |
| T+40 | StatusBar hard-coded dark → **BUG-003**. |
| T+45 | Attempted API login automation: DOM fill may not bind RN controlled state reliably; production credential calls blocked by policy → AUTH happy paths **Blocked**. |

## Bugs / OBS filed

- BUG-001 Account deletion mailto-only  
- BUG-002 Google CTA vs pending native implementation  
- BUG-003 StatusBar always dark  
- OBS-001 Provider create-account tab shows sign-in-only CTA (usability)

## Follow-ups

1. Approve mock mode (clear `EXPO_PUBLIC_API_URL` for process) **or** staging BFF + demo login for AUTH-001+.  
2. Provide Android emulator/device (debug APK on disk) and Mac for iOS.  
3. Approve any Razorpay / live OTP tests separately.
