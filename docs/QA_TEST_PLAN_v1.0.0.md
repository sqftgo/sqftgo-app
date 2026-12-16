# SqftGo QA — Test Plan & Cases (v1.0.0)

**App:** SqftGo  
**Build:** 1.0.0 · Expo SDK ~54.0.37 · RN 0.81.5 · `com.sqftgo.app`  
**Scheme:** `sqftgo`  
**Primary matrix:** Android preview APK (EAS preview) + iOS simulator/dev client  
**API modes:** (A) Prod BFF `EXPO_PUBLIC_API_URL=https://www.sqftgo.com` · (B) Offline AsyncStorage mock (URL unset)  
**Doc status:** Plan + cases ready · Execution / bugs / GO-NOGO = pending evidence  

---

## 2. Test Plan Summary

### Scope
- **In scope (mobile primary):** Auth (email/password, mobile OTP, Google web OAuth path), customer browse/search/filter/shortlist, property detail, inquiry, visit booking, FSBO `my-listings`, dealer register/pending/listings/projects/inquiries+messages/visits/analytics/subscription+listing packs, provider register/catalog/availability/bookings/dashboard, brokers directory, destinations, in-app notifications, dark/light theme, portrait UX, Android back / iOS swipe-back, offline/slow network, role isolation (wrong portal, deep links).
- **Must-test cross-role:**
  1. Dealer lists → buyer inquire / book visit → dealer manages (inbox, visits, status).
  2. Provider services → user books → provider dashboard/bookings.
  3. Owner FSBO listing → discoverability after Active · shortlist · inquiry.
- **Secondary:** Web smoke only if explicitly added later.
- **Environments:** Treat **API mode** and **mock mode** as **separate passes** (never merge results).

### Assumptions
1. QA uses **test accounts only** on prod BFF; no destructive admin/API probing without staging + written permission.
2. Demo passwords: `sqftgo26` for listed emails unless live credentials differ.
3. OTP live path uses WhatsApp/MSG91; mock shows preview code — live needs confirmed test numbers (open item).
4. Portrait-only (`orientation: "portrait"`); skip rotation except accidental landscape regressions.
5. Favorites tab removed; **Shortlist** (`/shortlist`) is the save surface.
6. Buyer “Chat” = WhatsApp / tel / inquiry — not an in-app buyer inbox. Dealer Messages = in-app threads.
7. Billing: Starter ₹99/mo + listing packs via Razorpay WebView when `billingEnabled`; cancel/refund = support email only.
8. Provider gated by `serviceAccess`. **Dealer KYC is out of scope for this pass** (do not execute `DL-KYC-*`; ignore KYC gates if UI still present).
9. Search/explore shows **Active** listings only.
10. GO criteria (proposed): **zero open P0**; P1 cap agreed with stakeholders; P0 smoke green on preview APK for auth, listing, visit, inquiry, provider book, pay verify.

### Risks
| Risk | Impact | Mitigation |
|------|--------|------------|
| Default `.env` hits **production** BFF | Accidental live data / real Razorpay charges | Confirm staging vs prod before pay tests; use tiny amounts / test keys if available |
| Live OTP numbers unconfirmed | Auth OTP suite blocked | Mock pass + limited live OTP once numbers provided |
| Google OAuth / password-reset deep link fragile | Auth coverage gaps | Mark known out-of-scope; smoke only if time |
| Listing approval Pending Review | Discovery lag for newly posted | Include Active vs Pending visibility cases |
| Dealer Messages entity mapping odd for buyers | False FAIL / wrong nav | Trace notification href carefully |
| Cap mismatch (owner 3 / dealer slots / packs) | Paywall bugs | Explicit limit + pack + subscription cases |
| No push | Cannot test OS notification resume | In-app notification sheet only |

### Out of scope
- Native Google Sign-In / Expo Go OAuth reliability hunting  
- FCM/APNs OS push  
- In-app AV calling  
- Admin mobile console / `/api/admin/*`  
- Map browse  
- Password-reset deep-link completion (until Supabase redirects fixed)  
- OTA/EAS update mismatch (unless release uses updates)  
- Merging mock + API results into one pass  
- Web as primary matrix  
- Professional/Enterprise plans (not in mobile `PARTNER_PLANS`)  
- Full IDOR/API injection on **production**  
- RTL / i18n (English only)  
- Area units other than sq.ft  
- **Dealer KYC** — **removed from mobile UI for now** (`dealer-kyc` shows unavailable stub; no profile/dashboard entry points; `submitKyc` disabled). API types kept for re-enable. Re-add cases when product turns KYC back on.  

### Open product confirmations (do not block plan; may BLOCK cases)
1. Staging BFF origin for pay/security vs prod.  
2. Dedicated live OTP test numbers.  
3. One person holding dealer + provider.  
4. Duplicate listing policy on BFF.  
5. Exact “blocked until serviceAccess approved” matrix (provider).  
6. OS matrix (default: recent Android phone + one iOS phone + optional iPad smoke).  
7. P1 open-bug cap for GO.

### Priority legend
- **P0** — Money, auth lockout, data loss, role bypass, crash on core path  
- **P1** — Core happy paths, listing visibility, inquiry/visit/book integrity  
- **P2** — Filters/edge UX, analytics, secondary modules  
- **P3** — Polish, copy, non-blocking UX  

### Type legend
Functional · Negative · Edge · Security · Perf · Cross-role · Non-functional  

### Evidence rules
- Never mark **PASS** without evidence (screenshot / short recording / log).  
- Missing info → **NOT TESTED** + exact ask.  
- Failures → Bug report template in §5 (filled during execution).

---

## 3. Test Cases

> Columns: TC ID · Role · Platform · Module · Scenario · Preconditions · Steps · Test Data · Expected · Priority · Type  

### Legend — Role codes
`NU` Normal/Customer · `DL` Dealer/Broker · `PV` Provider · `XR` Cross-role · `ALL` All roles · `SEC` Security · `NF` Non-functional  

---

### 3.1 Authentication & Accounts

| TC ID | Role | Platform | Module | Scenario | Preconditions | Steps | Test Data | Expected Result | Priority | Type |
|-------|------|----------|--------|----------|---------------|-------|-----------|-----------------|----------|------|
| NU-AUTH-001 | NU | Both | Auth | Happy path email login (customer portal) | API or mock; account exists | Open auth → select Customer → enter email/password → Submit | `user@sqftgo.com` / `sqftgo26` | Lands in customer tabs; session persisted after kill/relaunch | P0 | Functional |
| NU-AUTH-002 | NU | Both | Auth | Signup email + password | Logged out | Customer portal → Sign up → fill required → submit | New unique email; password `SqftGo!26` (≥8) | Account created or verify-mobile/claim flow; no crash | P0 | Functional |
| NU-AUTH-003 | NU | Both | Auth | Empty email/password | Logged out | Submit with blanks | email=` ` password=` ` | Inline/server validation; no request success | P0 | Negative |
| NU-AUTH-004 | NU | Both | Auth | Password below signup min | Signup | Enter password length 7 | `abcdefg` | Blocked (≥8 on signup UI) | P0 | Negative |
| NU-AUTH-005 | NU | Both | Auth | Password length 6 on update path | Logged in as user | Settings → password → set 6-char if UI allows | `abcdef` | Document actual rule; if allowed, note inconsistency vs signup 8 | P1 | Edge |
| NU-AUTH-006 | NU | Both | Auth | Wrong password | Known account | Login with wrong password | `user@sqftgo.com` / `wrongpass1` | Clear error; no session | P0 | Negative |
| NU-AUTH-007 | NU | Both | Auth | Very long email/password | Logged out | Paste 300+ char email & 200 char password | `a`×200`@sqftgo.com`; password 200 chars | Graceful validation/error; no crash/ANR | P2 | Edge |
| NU-AUTH-008 | NU | Both | Auth | Special chars / emoji in password | Signup or login | Use special password | `P@ss🎉'\"<>1a` | Accepted or clear reject; no XSS crash | P2 | Edge |
| NU-AUTH-009 | NU | Both | Auth | Duplicate email signup | Email already registered | Sign up again | `user@sqftgo.com` | Duplicate error; no overwrite | P0 | Negative |
| NU-AUTH-010 | NU | Both | Auth | Wrong portal (customer creds on dealer) | Logged out | Dealer portal + customer email | `user@sqftgo.com` / `sqftgo26` | Error: portal/account type mismatch; no dealer shell | P0 | Security |
| DL-AUTH-001 | DL | Both | Auth | Dealer login happy path | Approved broker | Dealer portal login | `broker@sqftgo.com` / `sqftgo26` | Dealer tabs/shell; not customer tabs | P0 | Functional |
| DL-AUTH-002 | DL | Both | Auth | Pending dealer login | Pending account | Dealer portal login | `pending@sqftgo.com` / `sqftgo26` | Pending screens; dealer tools gated | P0 | Functional |
| PV-AUTH-001 | PV | Both | Auth | Provider portal login | Approved serviceAccess | Provider/services portal login | `services@sqftgo.com` / `sqftgo26` | Provider dashboard accessible | P0 | Functional |
| PV-AUTH-002 | PV | Both | Auth | Provider pending / inactive gates | Pending/inactive accounts | Login provider portal | `provider-pending@…` / `provider-inactive@…` (confirm exact emails) | Blocked until approved; clear messaging | P0 | Functional |
| ALL-AUTH-011 | ALL | Both | Auth | Admin refused in app | Admin credentials | Any portal + admin | `admin@sqftgo.com` / `sqftgo26` | App refuses; no admin console | P0 | Security |
| NU-AUTH-012 | NU | Both | OTP | Mobile OTP happy path (mock) | Mock mode or test number | Register/sign-in OTP → enter preview/live code | Valid IN mobile `98XXXXXXXX`; OTP 6-digit | Verified; proceeds | P0 | Functional |
| NU-AUTH-013 | NU | Both | OTP | Empty / short / non-digit OTP | OTP screen | Submit ` ` / `12` / `abcdef` | as above | Validation error | P0 | Negative |
| NU-AUTH-014 | NU | Both | OTP | Wrong OTP | OTP screen | Enter wrong 6 digits | `000000` | Error; attempts decrement | P0 | Negative |
| NU-AUTH-015 | NU | Both | OTP | Max verify attempts lock | OTP screen | Fail verify 5 times | 5× wrong OTP | Locked after 5; no further verify until policy allows | P0 | Edge |
| NU-AUTH-016 | NU | Both | OTP | Expired OTP (>5 min) | OTP issued | Wait >5 min → submit old code | Expired code | Rejected as expired | P1 | Edge |
| NU-AUTH-017 | NU | Both | OTP | Resend cooldown 30s | OTP screen | Tap resend immediately | — | Disabled/blocked until 30s | P1 | Edge |
| NU-AUTH-018 | NU | Both | OTP | Resend spam cap 5/hour | OTP screen | Resend >5 in hour | — | Cap enforced | P1 | Edge |
| NU-AUTH-019 | NU | Both | OTP | Invalid India mobile | OTP entry | Enter invalid numbers | `12345`, `5111111111`, `98989898989` | Reject; must be 10-digit starting 6–9 | P1 | Negative |
| NU-AUTH-020 | NU | Both | OTP | Non-IN country code | OTP entry | Pick UAE/Nepal + local format | Per picker | Accepts valid format for that code | P2 | Edge |
| ALL-AUTH-021 | ALL | Both | Session | Kill app mid-session | Logged in | Force-stop → relaunch | — | Session restored via secure storage or safe re-auth | P0 | Functional |
| ALL-AUTH-022 | ALL | Both | Session | Logout clears session | Logged in | Logout → relaunch → deep open protected route | — | No access without login; tokens unusable | P0 | Security |
| ALL-AUTH-023 | ALL | Both | Session | preferredRole only preselects portal | Logged out | Open auth; observe portal preselect | — | Does not auto-login wrong role | P1 | Functional |
| NU-AUTH-024 | NU | Both | Auth | Google OAuth smoke (API mode) | API mode; not Expo Go flake hunt | Tap Google → complete web BFF → `auth/callback` | Real Google test account | Returns to app logged in **or** known-fail documented; no crash | P2 | Functional |
| NU-AUTH-025 | NU | Both | Auth | Password recovery | Logged out | Start reset if UI present | Known email | Deep-link completion **out of scope**; UI must not soft-lock or crash | P3 | Functional |

---

### 3.2 Normal User — Discovery, Search, Shortlist, Detail

| TC ID | Role | Platform | Module | Scenario | Preconditions | Steps | Test Data | Expected Result | Priority | Type |
|-------|------|----------|--------|----------|---------------|-------|-----------|-----------------|----------|------|
| NU-HOME-001 | NU | Both | Home | Happy path browse categories | Logged in customer | Open Home; tap Buy/Rent/Commercial/Plots/PG | — | Lists update; no crash | P1 | Functional |
| NU-HOME-002 | NU | Both | Home | City selection | Logged in | Open city modal → pick city | `Udaipur` then `Jaipur` | Content scoped to city | P1 | Functional |
| NU-EXP-001 | NU | Both | Search | Keyword happy path | Explore | Search known title fragment | Partial known title | Matching Active results | P1 | Functional |
| NU-EXP-002 | NU | Both | Search | Empty query / clear | Explore | Search then clear | ` ` | Restores default list; no error | P2 | Functional |
| NU-EXP-003 | NU | Both | Search | Typo / partial / other language | Explore | Search | `udaipu`, `फ़्लैट`, `!!!` | Sensible empty or fuzzy; no crash | P2 | Edge |
| NU-EXP-004 | NU | Both | Filters | All filters combined | Explore | Set price, BHK, baths, type, furnishing, parking, amenities | Mid-range realistic | Results match all constraints | P1 | Functional |
| NU-EXP-005 | NU | Both | Filters | Conflicting price min > max | Filter sheet | min=`5000000` max=`100000` | as left | Blocked or auto-swap; no empty nonsense without message | P1 | Negative |
| NU-EXP-006 | NU | Both | Filters | Extreme ranges | Filter sheet | min=`0` max=`999999999999` | as left | No crash; handles empty/huge sets | P2 | Edge |
| NU-EXP-007 | NU | Both | Filters | Clear filters | Filters applied | Clear / Reset | — | All filters removed; full Active set for city | P1 | Functional |
| NU-EXP-008 | NU | Both | Search | Empty results | Filters that match nothing | Apply impossible combo | min price `999999999` + rare amenity | Empty state UX; no spinner forever | P1 | Edge |
| NU-EXP-009 | NU | Both | Search | Sold/Rented not in explore | Know a Sold/Rented listing id | Search title/id in explore | That listing | **Not** shown (`Active` only) | P0 | Functional |
| NU-EXP-010 | NU | Both | Search | Pending Review not public | Just posted pending listing | Browse/search as other user | Pending title | Not in discovery | P0 | Functional |
| NU-EXP-011 | NU | Both | Search | Infinite scroll / long list | Large dataset (API) | Scroll to end repeatedly | — | Loads more or end; no blank crash; acceptable jank noted | P2 | Perf |
| NU-EXP-012 | NU | Both | Sort | Sort correctness | Multiple prices | Apply each sort option | Asc/desc price if present | Order correct vs visible prices | P1 | Functional |
| NU-SHORT-001 | NU | Both | Shortlist | Add / remove shortlist | Property detail | Tap shortlist → open `/shortlist` → remove | Any Active property | Persists after relaunch; removed stays removed | P1 | Functional |
| NU-SHORT-002 | NU | Both | Shortlist | Shortlist of deleted/inactive | Shortlisted then listing Sold | Open shortlist | — | Graceful placeholder; no crash on open | P1 | Edge |
| NU-DET-001 | NU | Both | Detail | Property detail happy path | Active listing | Open from explore | Known Active id | Gallery, sq.ft, price ₹, BHK, amenities, inquiry CTA | P1 | Functional |
| NU-DET-002 | NU | Both | Detail | Invalid / unknown property id | Deep link | Open `sqftgo://property/does-not-exist` or in-app | bad id | Not-found; no red screen | P1 | Negative |
| NU-DET-003 | NU | Both | Detail | Image gallery swipe + missing image | Multi-image listing | Swipe gallery; kill mid-load | — | No crash; placeholders OK | P2 | Edge |

---

### 3.3 Normal User — Inquiry, Visits, Contact

| TC ID | Role | Platform | Module | Scenario | Preconditions | Steps | Test Data | Expected Result | Priority | Type |
|-------|------|----------|--------|----------|---------------|-------|-----------|-----------------|----------|------|
| NU-INQ-001 | NU | Both | Inquiry | Happy path submit inquiry | Active listing; logged in | Open inquiry → fill → submit | Name, phone, message `Interested in viewing` | Success; appears in My Inquiries | P0 | Functional |
| NU-INQ-002 | NU | Both | Inquiry | Empty mandatory fields | Inquiry modal | Submit blank | — | Validation; not submitted | P0 | Negative |
| NU-INQ-003 | NU | Both | Inquiry | Huge / script message | Inquiry | Paste long + script | `"x"*5000` + `<script>alert(1)</script>` | Truncate/sanitize; no XSS; stored safely | P0 | Security |
| NU-INQ-004 | NU | Both | Inquiry | Contact own FSBO listing | User owns Active listing | Open own listing → inquire | Own listing | Blocked or warned; no nonsense lead | P1 | Negative |
| NU-INQ-005 | NU | Both | Inquiry | Spam rapid submit | Inquiry | Double/triple tap submit | Same payload | Single inquiry or clear idempotent handling | P1 | Edge |
| NU-INQ-006 | NU | Both | Contact | WhatsApp / Call CTAs | Listing with phone | Tap WhatsApp / Call | — | Opens correct app/scheme; no crash if app missing | P1 | Functional |
| NU-VIS-001 | NU | Both | Visits | Book visit happy path | Active listing | Book visit → pick date/time → confirm | Tomorrow 11:00 | Success; in My Visits | P0 | Functional |
| NU-VIS-002 | NU | Both | Visits | Past date / invalid slot | Visit form | Select yesterday | Past date | Rejected | P1 | Negative |
| NU-VIS-003 | NU | Both | Visits | My Visits list & status | Existing visits | Open my-visits | — | Correct statuses; tap opens detail | P1 | Functional |
| NU-INQ-007 | NU | Both | My Inquiries | List & open inquiry | Prior inquiry | Open my-inquiries | — | Shows status/details | P1 | Functional |

---

### 3.4 Normal User — FSBO / My Listings

| TC ID | Role | Platform | Module | Scenario | Preconditions | Steps | Test Data | Expected Result | Priority | Type |
|-------|------|----------|--------|----------|---------------|-------|-----------|-----------------|----------|------|
| NU-LIST-001 | NU | Both | Post property | Happy path draft → submit | Logged in customer | post-property multi-step → submit | title `Test Villa QA 001` (≥3), desc, city Udaipur, locality, size `1200`, price `7500000`, landmarks when review | Creates Draft/Pending Review per rules | P0 | Functional |
| NU-LIST-002 | NU | Both | Post property | Missing mandatory | Mid-flow | Clear title/desc/city/size/price → submit | Empty fields | Blocked with field errors | P0 | Negative |
| NU-LIST-003 | NU | Both | Post property | Price boundaries | Pricing step | Try prices | `-1`, `0`, `1`, `999999999999`, `12.50` | Reject negatives/zero if business requires; huge handled; decimals per rules | P0 | Edge |
| NU-LIST-004 | NU | Both | Post property | Area boundaries | Size step | | `-10`, `0`, `0.5`, `999999`, `abc` | Validation; sq.ft only | P1 | Edge |
| NU-LIST-005 | NU | Both | Post property | Title/desc emoji & long text | Form | | title 3 chars min; title 500 chars; emoji `🏠🔥`; desc 10k | No crash; limits enforced | P2 | Edge |
| NU-LIST-006 | NU | Both | Images | Max 30 images | Image step | Add 30 then 31st | 30 JPEG/PNG/WebP/GIF | 31st blocked | P1 | Edge |
| NU-LIST-007 | NU | Both | Images | Wrong format / corrupt | Image step | Try unsupported if possible | `.heic` if rejected, renamed `.exe`, 0-byte | Reject with message; no crash | P1 | Negative |
| NU-LIST-008 | NU | Both | Images | Zero photos on property | Image step | Submit with 0 photos | — | Allowed per client (no min); note if BFF rejects | P1 | Edge |
| NU-LIST-009 | NU | Both | Caps | Owner listing limit 3 | User already has 3 | Create 4th | — | Blocked or paywall/pack CTA | P0 | Functional |
| NU-LIST-010 | NU | Both | Edit/Delete | Edit Active listing | Own listing | edit-property → change price → save | price `7600000` | Updates; no data loss | P0 | Functional |
| NU-LIST-011 | NU | Both | Edit/Delete | Delete mid-enquiry | Listing with open inquiry | Delete listing | — | Defined behavior; inquiry side graceful | P1 | Edge |
| NU-LIST-012 | NU | Both | Status | Mark Sold/Rented | Active listing | Set Sold/Rented | — | Leaves explore; owner still sees in my-listings | P0 | Functional |

---

### 3.5 Dealer — Register, Listings, Projects

> **KYC deferred:** former `DL-KYC-001`–`006` removed from this pass. Do not test `dealer-kyc` flows until product re-includes KYC.

| TC ID | Role | Platform | Module | Scenario | Preconditions | Steps | Test Data | Expected Result | Priority | Type |
|-------|------|----------|--------|----------|---------------|-------|-----------|-----------------|----------|------|
| DL-REG-001 | DL | Both | Register | Dealer register happy path | New email | dealer-register flow | Unique email; valid phone | Moves to pending (or approved path) as designed — **skip any KYC step** | P0 | Functional |
| DL-LIST-001 | DL | Both | Listings | Dealer post property happy path | Approved broker (`broker@sqftgo.com`) | Post listing | Full valid payload | Pending Review → later Active | P0 | Functional |
| DL-LIST-002 | DL | Both | Listings | Free slot cap then pack/sub | At default free slots (3) | Create next listing | — | Prompt subscription/pack | P0 | Functional |
| DL-LIST-003 | DL | Both | Listings | Edit/delete own listing | Own listing | Edit title; delete another | — | Success only on own | P0 | Functional |
| DL-LIST-004 | DL | Both | Listings | Attempt edit another dealer listing | Know other dealer property id | Open edit-property/{otherId} | Other id | Denied / not found — **no IDOR** | P0 | Security |
| DL-PROJ-001 | DL | Both | Projects | Post project happy path | Approved dealer | post-project | Valid + ≥1 photo | Created | P1 | Functional |
| DL-PROJ-002 | DL | Both | Projects | Project with 0 photos | post-project | Submit no photos | — | Client error (photos required) | P1 | Negative |
| DL-PROJ-003 | DL | Both | Projects | Edit project | Existing project | edit-project | — | Saves correctly | P1 | Functional |
| DL-INQ-001 | DL | Both | Inquiries | View leads from buyer inquiry | Buyer sent inquiry on dealer listing | Open /(dealer)/inquiries Leads | — | Lead visible with property + user info per consent rules | P0 | Cross-role |
| DL-MSG-001 | DL | Both | Messages | Reply in ChatThread | Existing thread | Open Messages → reply | `Thanks, available Sat 11am` | Message sends; appears in thread | P0 | Functional |
| DL-MSG-002 | DL | Both | Messages | Empty / huge / script message | Composer | Send | ` `, 10k chars, `<img onerror=…>` | Validation/sanitize; no crash | P0 | Security |
| DL-MSG-003 | DL | Both | Messages | Thread with deleted/blocked user | If available | Open thread | — | Graceful empty/error | P1 | Edge |
| DL-VIS-001 | DL | Both | Visits | Manage visits | Buyer booked visit | manage-visits → accept/reject/complete | — | Status updates; buyer My Visits reflects | P0 | Cross-role |
| DL-AN-001 | DL | Both | Analytics | Analytics cards load | Approved dealer with data | Open analytics | — | Views/inquiries/status cards; no NaN crash | P2 | Functional |
| DL-SET-001 | DL | Both | Settings | Dealer settings smoke | Approved | dealer-settings | — | Saves prefs; logout works | P2 | Functional |

---

### 3.6 Dealer — Subscription & Payments

| TC ID | Role | Platform | Module | Scenario | Preconditions | Steps | Test Data | Expected Result | Priority | Type |
|-------|------|----------|--------|----------|---------------|-------|-----------|-----------------|----------|------|
| DL-PAY-001 | DL | Android* | Billing | Starter subscribe happy path | API mode; billingEnabled; approved dealer | subscription → Starter ₹99 → Razorpay WebView → pay | Starter `9900` paise; test/live key per env | verify → active; period ~30 days; unlimited listings unlocked | P0 | Functional |
| DL-PAY-002 | DL | Both | Billing | Listing pack purchase | At listing cap | Buy pack via Razorpay | Pack SKU from UI | Slots increase after verify | P0 | Functional |
| DL-PAY-003 | DL | Both | Billing | Payment failure | Checkout | Fail card / cancel Razorpay | Failure path | No false “active”; listings still capped | P0 | Negative |
| DL-PAY-004 | DL | Both | Billing | Double-tap Pay | Checkout | Rapid double tap Pay | — | Single order; no double charge | P0 | Edge |
| DL-PAY-005 | DL | Both | Billing | Network loss mid-payment | Checkout | Enable airplane mid-WebView | — | Recoverable state; verify on return; no corrupt entitlement | P0 | Edge |
| DL-PAY-006 | DL | Both | Billing | Timeout / back from WebView | Checkout | Hardware back / close WebView | — | Returns safely; pending order handled | P0 | Edge |
| DL-PAY-007 | DL | Both | Billing | Mock mode billing blocked | API URL unset | Open subscription | — | “Needs a connection” (or equiv); no fake activate | P1 | Functional |
| DL-PAY-008 | DL | Both | Billing | Cancel via support only | Active plan | Follow FAQ cancel | Email `support@sqftgo.com` | Stay active until period end; no silent revoke in-app | P1 | Functional |
| DL-PAY-009 | DL | Both | Billing | Features beyond plan when inactive | Expired/no plan at cap | Try post beyond free slots | — | Blocked with upgrade CTA | P0 | Security |

\*Prefer real device APK for Razorpay WebView; confirm iOS simulator limitations.

---

### 3.7 Provider — Services

| TC ID | Role | Platform | Module | Scenario | Preconditions | Steps | Test Data | Expected Result | Priority | Type |
|-------|------|----------|--------|----------|---------------|-------|-----------|-----------------|----------|------|
| PV-REG-001 | PV | Both | Register | Provider register | New user | services/register | Valid business details | Pending serviceAccess | P0 | Functional |
| PV-GATE-001 | PV | Both | Access | Pending cannot use dashboard | provider-pending | Open services/dashboard | — | Blocked | P0 | Security |
| PV-GATE-002 | PV | Both | Access | Inactive cannot use portal | provider-inactive | Open manage/catalog | — | Blocked | P0 | Security |
| PV-CAT-001 | PV | Both | Catalog | Create/edit service catalog | Approved provider | catalog CRUD | Title, price `1500`, duration | Persists | P1 | Functional |
| PV-AVL-001 | PV | Both | Availability | Set availability | Approved | availability screen | Weekday slots | Saved; booking respects slots | P1 | Functional |
| PV-BOOK-001 | PV | Both | Bookings | Receive & manage booking | User booked service | dashboard → booking detail → update status | — | Status syncs to user my-service-bookings | P0 | Cross-role |
| PV-BOOK-002 | PV | Both | Bookings | Invalid status transition | Open booking | Skip statuses if UI allows | — | Rejected or controlled | P2 | Negative |
| PV-NOT-001 | PV | Both | Notifications | In-app notification for booking | New booking | Open services/notifications | — | Row appears; tap → booking detail | P1 | Functional |
| PV-SET-001 | PV | Both | Settings | Provider settings smoke | Approved | services/settings | — | Saves; no crash | P2 | Functional |

---

### 3.8 Cross-role & Shared Modules

| TC ID | Role | Platform | Module | Scenario | Preconditions | Steps | Test Data | Expected Result | Priority | Type |
|-------|------|----------|--------|----------|---------------|-------|-----------|-----------------|----------|------|
| XR-001 | NU→DL | Both | Inquiry | Buyer inquiry → dealer lead | Dealer Active listing | NU submits inquiry → DL opens Leads | Message `XR-001 lead` | Lead present; property match | P0 | Cross-role |
| XR-002 | NU→DL | Both | Visits | Buyer books → dealer manages | Dealer Active listing | NU books → DL manage-visits | Tomorrow 11:00 | Status bidirectional | P0 | Cross-role |
| XR-003 | NU→PV | Both | Services | User books → provider dashboard | Approved service | NU books from service/[id] → PV sees booking | Service id known | Booking both sides | P0 | Cross-role |
| XR-004 | DL→NU | Both | Messages | Dealer replies → notification/nav | Open thread | DL sends msg → NU checks in-app notifications | `XR-004 reply` | Buyer notified per design; href does not crash (note mapping quirks) | P1 | Cross-role |
| XR-005 | NU | Both | Brokers | Brokers directory → broker profile | — | brokers → broker/[id] | — | Profile loads; contact CTAs work | P2 | Functional |
| XR-006 | NU | Both | Destinations | Destinations browse | — | destinations → slug | — | Content loads | P2 | Functional |
| XR-007 | NU | Both | Projects | Browse project detail | Active project | projects → project/[id] | — | Detail OK | P2 | Functional |
| XR-008 | ALL | Both | Roles | No multi-role session switch | Logged as dealer | Attempt open provider routes without provider account | — | Denied; must use matching portal/account | P0 | Security |
| XR-009 | ALL | Both | Legal/Help | Legal docs & help | — | legal/[doc], help | — | Opens; back works | P3 | Functional |

---

### 3.9 In-app Notifications

| TC ID | Role | Platform | Module | Scenario | Preconditions | Steps | Test Data | Expected Result | Priority | Type |
|-------|------|----------|--------|----------|---------------|-------|-----------|-----------------|----------|------|
| ALL-NOT-001 | ALL | Both | Notifications | List loads (API) | API mode logged in | Open notification sheet/list | — | Items from `/api/notifications` or empty state | P1 | Functional |
| ALL-NOT-002 | ALL | Both | Notifications | Tap inquiry notification | Inquiry notification | Tap | — | Dealer → inbox; user → my-inquiries | P1 | Functional |
| ALL-NOT-003 | ALL | Both | Notifications | Tap visit notification | Visit notification | Tap | — | manage/my visits | P1 | Functional |
| ALL-NOT-004 | ALL | Both | Notifications | Tap stale/deleted entity | Deleted listing/booking | Tap old notification | — | Graceful not-found; no crash | P1 | Edge |
| ALL-NOT-005 | ALL | Both | Notifications | Duplicate rows | Trigger same event twice | Observe list | — | No harmful duplicates or acceptable dedupe | P2 | Edge |

---

### 3.10 Permissions, Security, Deep Links

| TC ID | Role | Platform | Module | Scenario | Preconditions | Steps | Test Data | Expected Result | Priority | Type |
|-------|------|----------|--------|----------|---------------|-------|-----------|-----------------|----------|------|
| SEC-001 | NU | Both | Authz | Deep link dealer shell as customer | Logged as user | Open `/(dealer)/` routes / scheme paths | dealer paths | Redirect/deny; no dealer data | P0 | Security |
| SEC-002 | NU | Both | Authz | Deep link provider dashboard as customer | Logged as user | Open services/dashboard | — | Deny unless serviceAccess | P0 | Security |
| SEC-003 | DL | Both | IDOR | Edit other dealer property (UI) | Two dealers | edit-property/{otherId} | other UUID | Denied | P0 | Security |
| SEC-004 | ALL | Both | XSS | Script in title/desc/inquiry/chat | Forms | Enter payloads | `<script>…</script>`, `{{constructor}}`, markdown image | Stored/displayed escaped; no JS exec in WebViews | P0 | Security |
| SEC-005 | ALL | Both | Session | Token reuse after logout | Capture session then logout | Relaunch; hit authenticated screens | — | Fail closed | P0 | Security |
| SEC-006 | ALL | Android | Storage | Tokens not in plain AsyncStorage | Logged in API mode | Inspect storage (Flipper/adb) if available | — | Auth tokens in SecureStore (or equivalent); not cleartext password | P0 | Security |
| SEC-007 | ALL | Both | PII | Phone not exposed before consent | Logged out / other user | View listing cards | — | No raw owner phone on cards before inquire/consent | P1 | Security |
| SEC-008 | ALL | Both | Input | SQL/script-like search | Explore | Search | `' OR 1=1--`, `"; DROP` | Safe empty/results; no 500 crash loop | P1 | Security |
| SEC-009 | ALL | Both | Deep link | Cold start property link | App killed | Open `sqftgo` property URL | Valid Active id | Opens detail after auth if needed | P1 | Functional |
| SEC-010 | ALL | Both | Deep link | Auth callback | OAuth attempt | Land on auth/callback | — | Completes or errors cleanly | P2 | Functional |

> Full API IDOR/injection: **staging only** with written permission — not executed on prod in this plan.

---

### 3.11 React Native / Non-functional

| TC ID | Role | Platform | Module | Scenario | Preconditions | Steps | Test Data | Expected Result | Priority | Type |
|-------|------|----------|--------|----------|---------------|-------|-----------|-----------------|----------|------|
| NF-001 | ALL | Android | Nav | Hardware back on every main screen/modal | — | Back from tabs, modals, WebView, filters | — | Expected dismiss/pop; no exit trap except root | P1 | Non-functional |
| NF-002 | ALL | iOS | Nav | Swipe-back with unsaved post-property | Mid form dirty | Swipe back | — | Confirm discard or keep data per design | P1 | Non-functional |
| NF-003 | ALL | Both | Keyboard | Keyboard vs inputs | Forms | Focus bottom fields | — | Inputs visible; dismiss works | P1 | Non-functional |
| NF-004 | ALL | Both | Safe area | Notch / edge-to-edge | Android edgeToEdge; iOS notch | Visit tab bars, headers | — | No clipped CTAs | P1 | Non-functional |
| NF-005 | ALL | Both | Lifecycle | Background mid-upload images | Image pick upload | Background 30s → foreground | — | Upload resumes or recoverable error | P1 | Edge |
| NF-006 | ALL | Both | Lifecycle | Kill mid-chat send | Dealer messages | Kill while sending | — | No duplicate storm; recoverable | P1 | Edge |
| NF-007 | ALL | Both | Lifecycle | Kill mid-payment | Razorpay | Kill mid-checkout → reopen | — | Verify path; no false entitlement | P0 | Edge |
| NF-008 | ALL | Both | Perms | Deny camera/gallery | Image pick | Deny permission | — | Rationale + settings path; no crash loop | P1 | Negative |
| NF-009 | ALL | Both | Perms | Deny location if prompted | Any location prompt | Deny | — | App usable without location | P2 | Negative |
| NF-010 | ALL | Both | Network | Airplane toggle mid-browse | Online | Airplane → action → reconnect | — | Errors friendly; recovers | P1 | Non-functional |
| NF-011 | ALL | Both | Network | Slow network | Throttle 2G/3G | Browse explore + images | — | Loading states; no freeze forever | P2 | Perf |
| NF-012 | ALL | Both | Theme | Dark / light | Profile/settings | Toggle theme | — | Readable contrast; splash dark variant OK | P2 | Functional |
| NF-013 | ALL | Both | A11y | Large system font | OS font largest | Open home, forms, dealer | — | No unusable overlap (note issues) | P2 | Non-functional |
| NF-014 | ALL | Both | Perf | Cold start | Force stop | Launch to interactive | — | Record time; no prolonged white/red screen | P1 | Perf |
| NF-015 | ALL | Both | Perf | Scroll explore FlatList | Long list | Fling scroll 30s | — | Acceptable FPS; memory note | P2 | Perf |
| NF-016 | ALL | iOS | Device | iPad smoke | iPad / tablet sim | Login → browse → detail | — | Usable layout | P3 | Non-functional |
| NF-017 | ALL | Both | Currency | INR Lakh/Crore display | Listings with large prices | View cards/detail | price `15000000` | Formats as ₹ / Lakh/Crore correctly | P1 | Functional |
| NF-018 | ALL | Both | Data | Offline mock vs API isolation | — | Run same TC in both modes | — | Separate result sheets; never mixed | P0 | Non-functional |

---

### 3.12 Execution traceability (fill during run)

| Field | Value |
|-------|--------|
| Build artifact | Expo web `localhost:8081` (SDK 54 / app 1.0.0) — **not** preview APK |
| Mode | **Mock** (API URL temporarily unset for session; `.env` restored after) |
| Devices | Cursor IDE browser (narrow phone frame) — Web only |
| Tester | Agent smoke session |
| Date | 2026-12-15 |
| Evidence store | In-session screenshots (onboarding, auth, home, explore empty sold search, dealer dashboard, profile no KYC, billing blocked) |

**Result values:** `PASS` · `FAIL` · `BLOCKED` · `NOT TESTED`  

---

## 4. Test Execution Results — P0 smoke session 1

**Scope this run:** P0 smoke subset on **Expo Web + mock mode**. Android/iOS APK and live API login **not** covered.

| TC ID | Result | Notes |
|-------|--------|-------|
| NF-014 | **PASS** | Cold start → onboarding then auth; no prolonged white/red screen |
| NU-AUTH-001 | **BLOCKED** | RN-web `TextInput` does not accept automation fills into React state; password login could not be completed via browser tools. **Need:** manual login on device/web with `user@sqftgo.com` / `sqftgo26` |
| DL-AUTH-001 | **BLOCKED** | Same RN-web input issue. Dealer shell verified via **session hydrate** only (see note) |
| PV-AUTH-001 | **NOT TESTED** | Deferred — same auth UI blocker |
| ALL-AUTH-011 | **NOT TESTED** | Needs live/mock login attempt with `admin@sqftgo.com` |
| NU-AUTH-010 | **NOT TESTED** | Needs UI login wrong-portal |
| NU-EXP-009 | **PASS** | Seeded `QA Sold Lake House SHOULD NOT SHOW` (`Sold`); Explore search → **No matches** |
| NU-EXP-010 | **PASS** | Seeded `QA Pending Villa SHOULD NOT SHOW` (`Pending Review`); not listed; only Active cottage shown |
| NU-LIST-001 | **NOT TESTED** | Needs post-property multi-step UI |
| NU-LIST-009 | **NOT TESTED** | Needs 3-listing cap path |
| NU-LIST-012 | **NOT TESTED** | Needs mark Sold/Rented |
| XR-001 / XR-002 / XR-003 | **NOT TESTED** | Need two-role inquiry/visit/booking |
| DL-LIST-002 | **NOT TESTED** | Cap / pack |
| DL-PAY-001–006 | **BLOCKED** | Require API mode + staging/prod pay decision; not run |
| DL-PAY-007 | **PASS** | Mock subscription → **Needs a connection** / “Billing runs on SqftGo servers…” |
| SEC-001 | **PASS** | Customer session → `/dealer` redirected to customer home; no dealer KPIs |
| SEC-002 | **NOT TESTED** | Provider dashboard deep-link |
| SEC-003–006 | **NOT TESTED** | IDOR / XSS / token / SecureStore need device or API tooling |
| NF-007 | **BLOCKED** | Payment kill mid-flow — no Razorpay this session |
| NF-018 | **PASS** (process) | Mock vs API treated as separate; this pass = mock only |
| KYC UI removed | **PASS** (sanity) | Dealer dashboard has **no** KYC card; Profile Business rows = Business / Plans / Personal only (no KYC & RERA) |
| Dealer shell smoke | **PASS** (hydrate) | Broker session → Dealer portal, List New Property, KPIs, tabs |

**Session note — auth:** Where UI login was blocked, buyer/broker **AsyncStorage `session` hydrate** was used to unlock post-auth checks. That validates gates/UI after login, **not** the email/password happy path itself.

### Observations (not full bugs unless marked)

| ID | Severity | Note |
|----|----------|------|
| OBS-001 | Minor (Web) | Dealer dashboard welcome / “Active Listings” labels truncate in narrow web phone frame |
| OBS-002 | Info | Direct `/dealer-kyc` and `/subscription` URLs often bounce to dealer `/` unless opened from Profile → Plans; investigate stack vs group routing on web |

---

## 5. Bug Reports

No **FAIL**-backed bugs filed this session (no failed assertions with expected product defect). OBS-001 may be promoted to a bug if reproduced on Android/iOS preview builds.

---

## 6. Final QA Report (interim — smoke only)

| Metric | Value |
|--------|--------|
| Executed this session | 8 with result (PASS/BLOCKED) + sanity checks |
| PASS | NF-014, NU-EXP-009, NU-EXP-010, DL-PAY-007, SEC-001, KYC-removed sanity, dealer hydrate |
| BLOCKED | NU-AUTH-001, DL-AUTH-001, DL-PAY-001–006, NF-007 |
| NOT TESTED (P0 remainder) | PV-AUTH, wrong portal, admin refuse, listing/visit/XR, most SEC |
| Platforms | **Web mock only** — Android/iOS = NOT TESTED |
| Release recommendation | **NO-GO for full release** — P0 smoke incomplete (auth UI unproven on device, no pay, no XR). **OK to continue** engineering QA on mock web for discovery/authz |

### Next actions for you
1. Manual **NU-AUTH-001 / DL-AUTH-001 / PV-AUTH-001 / ALL-AUTH-011 / NU-AUTH-010** on preview APK or web (type password yourself).  
2. Confirm **staging vs prod** before any Razorpay P0.  
3. Reply with screenshots/notes → I’ll update §4–6 and file bugs.

---

## Suggested P0 smoke order (remaining)

1. ~~NU-EXP-009, NU-EXP-010~~ done (mock web)  
2. Manual auth portal suite  
3. XR-001, XR-002, XR-003  
4. DL-LIST-002, DL-PAY-001–006 (after env confirm)  
5. SEC-002–006, NF-007 on device  

---

*P0 smoke session 1 recorded 2026-12-15.*
