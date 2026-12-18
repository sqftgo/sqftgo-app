# SqftGo — Test Cases

| Field | Value |
|-------|--------|
| **Document ID** | QA-TC-001 |
| **Plan** | [`TEST_PLAN.md`](./TEST_PLAN.md) |
| **App / build** | 1.0.0 · Expo SDK 54 |
| **Date** | 2026-12-17 |
| **Status legend** | Pass · Fail · Blocked · Not run · Not tested (platform) |

**Columns:** ID · Module · Title · Technique · Priority · Preconditions · Steps · Data · Expected · Platform · Status · Notes  

**Platform:** `A` = Android · `i` = iOS · `Both` · `W` = Web (secondary evidence only)  

**Techniques:** EP · BVA · DT (decision table) · ST (state transition) · UC (use-case/journey) · PW (pairwise) · EG (error guessing) · CL (checklist) · SBT (session-based exploratory) · WB (white-box awareness)

**Accounts:** password `sqftgo26` unless noted. Prefer **mock** for destructive-form practice; **API** only with demo emails. Payments = ask first.

---

## 0. Static / smoke harness

| ID | Module | Title | Technique | Priority | Preconditions | Steps | Data | Expected | Platform | Status | Notes |
|----|--------|-------|-----------|----------|---------------|-------|------|----------|----------|--------|-------|
| ST-001 | Static | Typecheck clean | CL | P0 | Repo install | `npm run typecheck` | — | Exit 0 | Both | **Pass** | 2026-12-17 |
| ST-002 | Static | Lint clean or known warnings only | CL | P0 | Repo install | `npm run lint` | — | No errors; warnings documented | Both | **Pass** | 1 warning: `(tabs)/services.tsx` exhaustive-deps |
| SM-001 | Smoke | Cold launch → onboarding or home | UC | P0 | Install/build | Launch app | — | No prolonged blank/red screen; splash hides | Both | **Pass** (W) / Not tested (A/i) | Web hydrate → auth; native pending |
| SM-002 | Smoke | Auth screen reachable | UC | P0 | Logged out | Reach Sign in | — | Welcome back / portal chooser | Both | **Pass** (W) / Not tested (A/i) | |
| SM-003 | Smoke | Buyer home after login | UC | P0 | `user@sqftgo.com` | Login customer | demo | Buyer tabs | Both | **Blocked** | Prod creds policy / no mock session |

---

## 1. Authentication & session

| ID | Module | Title | Technique | Priority | Preconditions | Steps | Data | Expected | Platform | Status | Notes |
|----|--------|-------|-----------|----------|---------------|-------|------|----------|----------|--------|-------|
| AUTH-001 | Auth | Customer email login happy path | UC / EP | P0 | Logged out; account exists | Auth → Customer → email/password → submit | `user@sqftgo.com` / `sqftgo26` | Buyer tabs; session after kill/relaunch | Both | **Blocked** | Need mock/staging; prod login not run |
| AUTH-002 | Auth | Signup email + password | UC / BVA | P0 | Logged out | Sign up → fill ≥8 pwd → submit | Unique email; `SqftGo!26` | Account created or verify-mobile | Both | **Blocked** | Would hit live BFF |
| AUTH-003 | Auth | Empty credentials | EP | P0 | Logged out | Submit blanks | empty | Validation; no session | Both | **Pass** (W) | 2/2; email+password errors shown |
| AUTH-004 | Auth | Password below signup min (7) | BVA | P0 | Signup | Password length 7 | `abcdefg` | Blocked (≥8) | Both | Not run | |
| AUTH-005 | Auth | Wrong password | EP | P0 | Known account | Login wrong pwd | `wrongpass1` | Clear error; no session | Both | Not run | |
| AUTH-006 | Auth | Duplicate email signup | EP | P0 | Email exists | Sign up again | `user@sqftgo.com` | Duplicate error | Both | Not run | |
| AUTH-007 | Auth | Wrong portal (customer on dealer) | DT | P0 | Logged out | Dealer portal + customer creds | `user@sqftgo.com` | Portal mismatch; no dealer shell | Both | Not run | |
| AUTH-008 | Auth | Dealer login happy path | UC | P0 | Approved broker | Dealer portal login | `broker@sqftgo.com` | Dealer tabs | Both | Not run | |
| AUTH-009 | Auth | Pending dealer login | ST / DT | P0 | Pending account | Dealer portal | `pending@sqftgo.com` | Pending UX; tools gated | Both | Not run | |
| AUTH-010 | Auth | Provider portal login | UC | P0 | Approved serviceAccess | Provider sign-in | `services@sqftgo.com` | Provider surfaces | Both | Not run | |
| AUTH-011 | Auth | Admin refused in app | DT / EG | P0 | Admin creds | Any portal | `admin@sqftgo.com` | Refused; no admin UI | Both | Not run | |
| AUTH-012 | OTP | Mobile OTP happy (mock) | UC / BVA | P0 | Mock or test number | Request OTP → enter code | 6-digit | Verified | Both | Not run | Live OTP needs numbers |
| AUTH-013 | OTP | Empty / short / non-digit OTP | EP / BVA | P0 | OTP screen | Submit invalid | ` `, `12`, `abcdef` | Validation | Both | Not run | |
| AUTH-014 | OTP | Wrong OTP | EP | P0 | OTP screen | Wrong 6 digits | `000000` | Error; attempts policy | Both | Not run | |
| AUTH-015 | OTP | Invalid IN mobile | BVA / EP | P1 | OTP entry | Invalid numbers | `12345`, `5111111111` | Reject; 10-digit 6–9 start | Both | Not run | |
| AUTH-016 | Session | Kill app mid-session | ST | P0 | Logged in | Force-stop → relaunch | — | Session restored or safe re-auth | Both | Not run | Needs native |
| AUTH-017 | Session | Logout clears access | ST / WB | P0 | Logged in | Logout → relaunch → protected route | — | No access; tokens cleared | Both | Not run | |
| AUTH-018 | Auth | Very long email/password | BVA / EG | P2 | Logged out | 300+ char inputs | long strings | No crash | Both | Not run | |
| AUTH-019 | Auth | Emoji/special password | EP / EG | P2 | Signup/login | Special chars | `P@ss🎉'\"<>1a` | Accept or clear reject | Both | Not run | |
| AUTH-020 | Auth | Google OAuth smoke | UC | P2 | API mode | Tap Google if present | test Google | Login or documented fail; no crash | Both | **Fail** (design) | CTA shown; native incomplete — BUG-002; tap not completed |

---

## 2. Buyer — discovery, detail, shortlist

| ID | Module | Title | Technique | Priority | Preconditions | Steps | Data | Expected | Platform | Status | Notes |
|----|--------|-------|-----------|----------|---------------|-------|------|----------|----------|--------|-------|
| BUY-001 | Home | Category browse | UC | P1 | Buyer logged in | Tap Buy/Rent/Commercial/Plots/PG | — | Lists update | Both | Not run | |
| BUY-002 | Home | City selection | UC | P1 | Buyer | Pick city | Udaipur → Jaipur | Content scoped | Both | Not run | |
| BUY-003 | Search | Keyword happy path | EP | P1 | Explore | Search title fragment | known Active | Matches | Both | Not run | |
| BUY-004 | Filters | Combined filters | PW / DT | P1 | Explore | Price+BHK+type+amenities | mid-range | All constraints met | Both | Not run | |
| BUY-005 | Filters | min price > max | EG / BVA | P1 | Filter sheet | Conflicting range | min>max | Block or swap + message | Both | Not run | |
| BUY-006 | Filters | Clear filters | UC | P1 | Filters on | Reset | — | Full Active set | Both | Not run | |
| BUY-007 | Search | Empty results UX | EP | P1 | Impossible combo | Apply | huge min price | Empty state; no infinite spinner | Both | Not run | |
| BUY-008 | Search | Sold not in explore | DT / EP | P0 | Know Sold listing | Search | Sold title | Not shown | Both | Not run | Prior web Pass mock |
| BUY-009 | Search | Pending Review not public | DT | P0 | Pending listing | Browse as other user | Pending title | Not shown | Both | Not run | Prior web Pass mock |
| BUY-010 | Sort | Sort by price | EP | P1 | Multiple prices | Each sort | — | Order correct | Both | Not run | |
| BUY-011 | Detail | Property detail happy | UC | P1 | Active listing | Open detail | — | Gallery, ₹, sq.ft, CTA | Both | Not run | |
| BUY-012 | Detail | Unknown property id | EG | P1 | Deep link | Open bad id | `does-not-exist` | Not-found; no red screen | Both | Not run | |
| BUY-013 | Shortlist | Add/remove + relaunch | ST | P1 | Detail | Heart → shortlist → remove → relaunch | — | Sync across screens; persists | Both | Not run | |
| BUY-014 | Shortlist | Inactive shortlisted item | EG | P1 | Shortlisted then Sold | Open shortlist | — | Graceful; no crash | Both | Not run | |

---

## 3. Inquiry, visits, contact

| ID | Module | Title | Technique | Priority | Preconditions | Steps | Data | Expected | Platform | Status | Notes |
|----|--------|-------|-----------|----------|---------------|-------|------|----------|----------|--------|-------|
| INQ-001 | Inquiry | Submit happy path | UC | P0 | Active listing | Fill → submit | Valid message | Success; My Inquiries | Both | Not run | Ask before spam on prod |
| INQ-002 | Inquiry | Empty required | EP | P0 | Modal open | Submit blank | — | Validation | Both | Not run | |
| INQ-003 | Inquiry | XSS / huge message | EG / BVA | P0 | Modal | Long + script | 5k + `<script>` | Safe store/display | Both | Not run | |
| INQ-004 | Inquiry | Double-tap submit | EG | P1 | Modal | Rapid double submit | same | No duplicate storm | Both | Not run | |
| INQ-005 | Contact | WhatsApp / Call | UC | P1 | Listing phone | Tap CTAs | — | Correct scheme | Both | Not run | Native |
| VIS-001 | Visits | Book visit happy | UC / ST | P0 | Active listing | Pick future slot → confirm | Tomorrow | Success; My Visits | Both | Not run | |
| VIS-002 | Visits | Past date rejected | BVA | P1 | Visit form | Yesterday | past | Rejected | Both | Not run | |
| VIS-003 | Visits | Far-future date | BVA | P2 | Visit form | +2 years | — | Per policy accept/reject | Both | Not run | |
| VIS-004 | Visits | My Visits list | UC | P1 | Existing visits | Open my-visits | — | Statuses correct | Both | Not run | |

---

## 4. FSBO / dealer listings & projects

| ID | Module | Title | Technique | Priority | Preconditions | Steps | Data | Expected | Platform | Status | Notes |
|----|--------|-------|-----------|----------|---------------|-------|------|----------|----------|--------|-------|
| LIST-001 | Post | Happy path submit | UC / ST | P0 | Logged in | Multi-step post-property | Valid villa | Draft/Pending per rules | Both | Not run | Prefer mock or ask |
| LIST-002 | Post | Missing mandatory | EP | P0 | Mid-flow | Clear required → submit | empty | Field errors | Both | Not run | |
| LIST-003 | Post | Price boundaries | BVA | P0 | Pricing | `-1`,`0`,`1`, huge | — | Per business rules | Both | Not run | |
| LIST-004 | Post | Area boundaries | BVA | P1 | Size | `-10`,`0`,`abc` | — | Validation sq.ft | Both | Not run | |
| LIST-005 | Images | Cancel picker | EG | P1 | Image step | Open picker → cancel | — | No crash; form intact | Both | Not run | Native |
| LIST-006 | Images | Unsupported mime | EP | P1 | Image step | Bad file if possible | non-image | Reject message | Both | Not run | |
| LIST-007 | Caps | Owner 3-listing cap | DT / BVA | P0 | 3 listings | Create 4th | — | Block / pack CTA | Both | Not run | |
| LIST-008 | Edit | Edit own listing | ST | P0 | Own listing | Change price → save | new price | Updates | Both | Not run | |
| LIST-009 | Status | Mark Sold/Rented | ST | P0 | Active own | Set Sold | — | Leaves explore | Both | Not run | |
| DL-001 | Dealer | Post property happy | UC | P0 | `broker@` | Post listing | valid | Pending→Active path | Both | Not run | |
| DL-002 | Dealer | Cap then pack CTA | DT | P0 | At free slots | Next listing | — | Upgrade/pack | Both | Not run | |
| DL-003 | Dealer | Edit/delete own only | DT / WB | P0 | Own + other id | Edit other id | other UUID | Denied — no IDOR | Both | Not run | |
| DL-004 | Projects | Post with photos | UC | P1 | Dealer | post-project | ≥1 photo | Created | Both | Not run | |
| DL-005 | Projects | Zero photos blocked | EP | P1 | post-project | Submit 0 photos | — | Client error | Both | Not run | |
| DL-006 | Inbox | Lead from buyer inquiry | UC | P0 | XR inquiry done | Dealer inquiries | — | Lead visible | Both | Not run | |
| DL-007 | Visits | Manage visit statuses | ST | P0 | Booked visit | Accept/reject | — | Buyer sync | Both | Not run | |
| DL-008 | Analytics | Cards load | CL | P2 | Dealer | Open analytics | — | No NaN crash | Both | Not run | |

---

## 5. Billing (suspended until approval)

| ID | Module | Title | Technique | Priority | Preconditions | Steps | Data | Expected | Platform | Status | Notes |
|----|--------|-------|-----------|----------|---------------|-------|------|----------|----------|--------|-------|
| PAY-001 | Billing | Starter subscribe | UC | P0 | API + billingEnabled | Razorpay pay | test keys | Active after verify | A | **Blocked** | Need staging/test keys approval |
| PAY-002 | Billing | Pack purchase | UC | P0 | At cap | Buy pack | — | Slots increase | Both | **Blocked** | Same |
| PAY-003 | Billing | Payment failure | EP | P0 | Checkout | Fail/cancel | — | No false active | Both | **Blocked** | |
| PAY-004 | Billing | Double-tap Pay | EG | P0 | Checkout | Double tap | — | Single charge | Both | **Blocked** | |
| PAY-005 | Billing | Mock billing blocked | DT | P1 | Mock mode | Open subscription | — | Needs connection | Both | Not run | |
| PAY-006 | Billing | Kill mid-checkout | ST / EG | P0 | Checkout | Kill app | — | No false entitlement | Both | **Blocked** | |

---

## 6. Services, venues, destinations

| ID | Module | Title | Technique | Priority | Preconditions | Steps | Data | Expected | Platform | Status | Notes |
|----|--------|-------|-----------|----------|---------------|-------|------|----------|----------|--------|-------|
| SVC-001 | Services | Category sheets browse | UC | P1 | Buyer | Services tab → categories | — | Sheets + partners | Both | Not run | |
| SVC-002 | Services | Book service + date | UC / BVA | P0 | Service detail | Book past/today/future | dates | Past reject; future OK | Both | Not run | |
| SVC-003 | Provider | Pending gate | DT | P0 | provider-pending | Open dashboard | — | Blocked | Both | Not run | |
| SVC-004 | Provider | Approved manage booking | ST | P0 | Booking exists | Update status | — | User sync | Both | Not run | |
| VEN-001 | Venue | Venue detail + enquire | UC | P1 | Logged in | venue → enquire | valid | Success path | Both | Not run | |
| VEN-002 | Wedding | Wedding venues slug | UC | P2 | — | wedding-venues/[slug] | — | Loads | Both | Not run | |
| DEST-001 | Destinations | List + slug | UC | P2 | — | destinations | — | Loads | Both | Not run | |

---

## 7. Settings, legal, cross-role, security

| ID | Module | Title | Technique | Priority | Preconditions | Steps | Data | Expected | Platform | Status | Notes |
|----|--------|-------|-----------|----------|---------------|-------|------|----------|----------|--------|-------|
| SET-001 | Settings | Profile / password smoke | UC | P2 | Logged in | settings/* | — | Saves or validates | Both | Not run | |
| SET-002 | Legal | Legal doc WebView + back | CL | P2 | — | legal/[doc] | privacy/terms | Loads; back works | Both | **Pass** (W) | Native accordion + back; 2/2 privacy+terms |
| SET-003 | Help | Help WebView | CL | P3 | — | help | — | Loads; back | Both | Not run | |
| XR-001 | Cross | Buyer inquiry → dealer lead | UC | P0 | Two accounts | Submit → open inbox | msg | Lead present | Both | Not run | |
| XR-002 | Cross | Visit book → manage | UC / ST | P0 | Two accounts | Book → manage | slot | Bidirectional | Both | Not run | |
| XR-003 | Cross | Service book → provider | UC | P0 | Provider approved | Book → dashboard | — | Both sides | Both | Not run | |
| SEC-001 | Authz | Customer cannot open dealer shell | DT | P0 | Buyer session | Navigate /(dealer) | — | Redirect/deny | Both | Not run | Prior web Pass |
| SEC-002 | Authz | Customer cannot open provider dash | DT | P0 | Buyer no access | services/dashboard | — | Deny | Both | Not run | |
| SEC-003 | IDOR | Edit other dealer property | WB / EG | P0 | Know other id | edit-property/{id} | UUID | Denied | Both | Not run | Staging preferred |
| SEC-004 | Storage | Tokens in SecureStore (native) | WB / CL | P0 | API login | Inspect storage | — | Not plaintext AsyncStorage | A/i | Not run | Needs device |
| SEC-005 | XSS | Script in forms | EG | P0 | Forms | Inject payloads | script tags | Escaped | Both | Not run | |
| SEC-006 | Deep link | Cold start requires auth | ST | P1 | Logged out | Open property scheme | — | Auth then detail | Both | Not run | Native |

---

## 8. Android-specific

| ID | Module | Title | Technique | Priority | Preconditions | Steps | Data | Expected | Platform | Status | Notes |
|----|--------|-------|-----------|----------|---------------|-------|------|----------|----------|--------|-------|
| AND-001 | Nav | Hardware/gesture back all screens | CL | P0 | Android build | Back from stacks/modals/sheets | — | Pop/dismiss; root exit OK | A | Not run | No device yet |
| AND-002 | Nav | Edge-to-edge / cutout insets | CL | P1 | edgeToEdgeEnabled | Visit tabs/headers | — | No clipped CTA | A | Not run | |
| AND-003 | Perms | Photos deny / don't ask again | ST | P1 | Image pick | Deny; revoke in Settings | — | Rationale; no crash loop | A | Not run | |
| AND-004 | Lifecycle | Don't keep activities | EG | P1 | Dev option | Recreate mid-form | — | State recoverable | A | Not run | |
| AND-005 | Keyboard | adjustResize / IME | CL | P1 | Forms | Focus bottom fields | — | Visible; Done/Next | A | Not run | |
| AND-006 | Font | Max font + display size | CL | P2 | OS settings | Open home/forms | — | Usable | A | Not run | |

---

## 9. iOS-specific

| ID | Module | Title | Technique | Priority | Preconditions | Steps | Data | Expected | Platform | Status | Notes |
|----|--------|-------|-----------|----------|---------------|-------|------|----------|----------|--------|-------|
| IOS-001 | Nav | Swipe-back vs gallery | CL | P1 | Stack screens | Swipe; carousel | — | No gesture conflict | i | **Not tested** | No Mac |
| IOS-002 | Safe area | Notch / Dynamic Island / home indicator | CL | P1 | SE + Pro Max | Tabs/headers | — | No clip | i | **Not tested** | |
| IOS-003 | Perms | Photo Library limited / denied | ST | P1 | Info.plist strings | Deny → Settings | — | Clear path | i | **Not tested** | |
| IOS-004 | A11y | Dynamic Type 200% | CL | P2 | Accessibility sizes | Forms/home | — | No unusable clip | i | **Not tested** | |
| IOS-005 | Review | Account deletion if signup exists | CL | P0 | App Store | Find delete account | — | In-app path or justified | i | **Fail** | Mailto-only — BUG-001; native UI Not tested |
| IOS-006 | Review | Privacy policy link | CL | P0 | Settings/legal | Open privacy | — | Reachable | i | **Not tested** | |

---

## 10. Non-functional & recovery

| ID | Module | Title | Technique | Priority | Preconditions | Steps | Data | Expected | Platform | Status | Notes |
|----|--------|-------|-----------|----------|---------------|-------|------|----------|----------|--------|-------|
| NF-001 | Perf | Cold start TTI | CL | P1 | Force stop | Launch | — | Record ms; no hang | Both | Not run | |
| NF-002 | Perf | Explore scroll FPS | CL | P2 | Long list | Fling 30s | — | Acceptable jank note | Both | Not run | Low-end A |
| NF-003 | Network | Airplane mid-action | EG | P1 | Online | Toggle offline | — | Friendly error + retry | Both | Not run | |
| NF-004 | Network | Slow 3G browse | CL | P2 | Throttle | Explore + images | — | Loading; no freeze | Both | Not run | |
| NF-005 | RQ | Stale after mutation | WB | P1 | API mode | Mutate → other screen | — | Invalidate/refetch | Both | Not run | |
| NF-006 | RQ | Optimistic rollback | WB | P1 | Force fail | Mutate fail | — | UI rolls back | Both | Not run | |
| NF-007 | Theme | Dark/light | CL | P2 | Settings | Toggle | — | Contrast OK | Both | Not run | |
| NF-008 | A11y | Touch targets ≥48dp/44pt | CL | P2 | — | Spot-check CTAs | — | Meet guideline | Both | Not run | |
| NF-009 | Locale | INR / lakh-crore | CL | P1 | Large prices | Cards/detail | `15000000` | Correct format | Both | Not run | |
| NF-010 | Recovery | Kill mid-upload | ST | P1 | Upload | Kill → relaunch | — | Recoverable | Both | Not run | Native |
| NF-011 | Process | Mock vs API isolation | CL | P0 | Both modes | Same TC both | — | Separate results | Both | **Pass** | Process rule enforced |

---

## Execution log (rolling)

| Date | Environment | Build | Tester | Summary |
|------|-------------|-------|--------|---------|
| 2026-12-17 | Windows lab · Expo web API mode | Source + debug APK on disk (not installed) | QA agent | Plan/cases/trace/summary; static Pass; guest auth/legal Pass; BUG-001–003; native A/i Not tested; **NO-GO** |
| 2026-12-15 | Expo web mock | localhost:8081 | Prior session | Partial smoke in legacy plan — auth UI Blocked on web automation |

---

*End of TEST_CASES.md*
