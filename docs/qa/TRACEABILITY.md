# SqftGo — Requirements / Feature Traceability

| Field | Value |
|-------|--------|
| **Document ID** | QA-TR-001 |
| **Date** | 2026-12-17 |
| **Plan** | [`TEST_PLAN.md`](./TEST_PLAN.md) |
| **Cases** | [`TEST_CASES.md`](./TEST_CASES.md) |

Legend: **Cov** = case coverage · **Exec** = latest execution · **Defects** = open bugs

---

## Feature → tests → defects

| Feature / requirement | Risk | Test case IDs | Exec summary | Defects |
|----------------------|------|---------------|--------------|---------|
| Static quality (lint/types) | P0 | ST-001, ST-002 | Pass | — |
| Smoke cold launch | P0 | SM-001–003 | Partial web only | — |
| Auth email/password login | P0 | AUTH-001–011 | AUTH-003 Pass (W); happy paths **Blocked** (no mock/staging login; prod creds policy) | — |
| OTP / mobile verify | P0 | AUTH-012–015 | Not run | — |
| Session kill/relaunch / logout | P0 | AUTH-016–017 | Not run (needs native) | — |
| Google Sign-In | P2 | AUTH-020 | Not run (CTA observed) | **BUG-002** |
| Account deletion (store compliance) | P0 | IOS-005 / SET-001 | Code + settings path | **BUG-001** |
| Privacy / Terms reachable | P0/P2 | SET-002, XR legal | Pass (W) | — |
| Discovery Active-only | P0 | BUY-008, BUY-009 | Not run this session (prior mock web Pass in legacy doc) | — |
| Search / filters / sort | P0–P1 | BUY-001–010 | Not run | — |
| Property detail / shortlist | P1 | BUY-011–014 | Not run | — |
| Inquiry / visits | P0 | INQ-*, VIS-* | Not run (ask before prod messages) | — |
| Listing create/edit/caps | P0 | LIST-*, DL-001–003 | Not run | — |
| Billing / Razorpay | P0 | PAY-* | **Blocked** — need approval | — |
| Services / provider gates | P0–P1 | SVC-* | Not run | — |
| Venues / destinations | P1–P2 | VEN-*, DEST-* | Not run | — |
| Role isolation / IDOR | P0 | SEC-001–003, XR-008 | Not run this session | — |
| Token SecureStore | P0 | SEC-004, AUTH-017 | Not run (needs device) | — |
| Android back / perms / process | P0–P1 | AND-* | **Not tested** — no device/AVD | — |
| iOS swipe-back / Dynamic Type / Review | P0–P1 | IOS-* | **Not tested** — no Mac | **BUG-001**, **BUG-003** |
| Status bar / dark mode | P3 | NF-007 + layout | Code review | **BUG-003** |
| React Query invalidation | P1 | NF-005–006 | Not run | — |
| Network resilience | P1 | NF-003–004 | Not run | — |
| Performance | P1–P2 | NF-001–002 | Not run | — |
| Maestro critical paths | P0 | `.maestro/*` | Flows authored; CI not executed this lab | — |

---

## Defect → tests

| Bug | Linked cases | Severity |
|-----|--------------|----------|
| BUG-001 | IOS-005, SET-001 | Critical |
| BUG-002 | AUTH-020 | Major |
| BUG-003 | NF-007, IOS dark mode | Minor |

---

## Coverage gaps (explicit)

1. **All native Android / iOS** platform suites  
2. **Authenticated** buyer/dealer/provider journeys (API or mock)  
3. **Payments**, live OTP, Google OAuth completion  
4. **Cross-role** XR-001–003  
5. **Security** SecureStore inspection, IDOR on staging  
6. **A11y** TalkBack / VoiceOver  

---

*End of TRACEABILITY.md*
