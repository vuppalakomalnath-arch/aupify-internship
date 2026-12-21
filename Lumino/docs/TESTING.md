# LUMIO — Testing Strategy & Actual Results

**Last updated:** 2026-12-20

## 1. Automated Checks Executed

| Check | Command | Result |
|---|---|---|
| TypeScript strict check | `npm run typecheck` | **PASSED** (`0 errors`) |
| ESLint 9 check | `npm run lint` | **PASSED** (`0 errors, 0 warnings`) |
| Unit & security tests | `npx vitest run` | **PASSED** (`2/2 files, 17/17 tests`) |
| Production build | `npm run build` | **PASSED** (`24/24` pages + `17` API/SEO routes) |

## 2. Live Browser E2E QA (`http://127.0.0.1:3005`, Desktop `1280×800` & Mobile `390×844`)

| Journey | Result |
|---|---|
| Landing page (`/`) Concept C rendering | **PASSED** (`0` console errors) |
| Courses catalog (`/courses`) search & filters | **PASSED** (`3` published courses, clean wrapping) |
| Coding Playground HTML/CSS live sandbox (`sandbox="allow-scripts"`) | **PASSED** (isolated `origin="null"` iframe) |
| Coding Playground Python honest unavailable state (`503`) | **PASSED** (never fakes execution) |
| Community feed (`/community`) | **PASSED** (`2` seeded posts) |
| Registration (`/register`) & regex `pattern` Chrome 159 fix | **PASSED** (`0` console errors) |
| Login (`/login`) & persistent session across reload (`/dashboard`) | **PASSED** (`0` console errors) |
| Free enrollment → Lesson 1 completion → `+20 verified XP` | **PASSED** (`Completed ✓`, XP recorded) |
| Achievements (`/achievements`) XP ledger & `First Spark` badge | **PASSED** (`Level 1`, `20 XP`, `Unlocked`) |
| Mobile `390×844` responsive layout & Menu drawer (`/`, `/courses`) | **PASSED** (`0` horizontal overflow, all links visible) |

## 3. PostgreSQL 17 SQL Migrations & RLS Verification (Docker `postgres:17-alpine`)

All 5 migrations (`0001`–`0005`) + `seed.sql` applied cleanly with `ON_ERROR_STOP=1` (`PG_FULL_SUITE_EXIT=0`):

| Security / Integrity Test | Result |
|---|---|
| `T1_BOOTSTRAP` — signup trigger auto-creates profile, capability & `FALSE` privacy defaults | **PASSED** (`2` profiles, all defaults `FALSE`) |
| `T2_ANON_COURSES` / `T2_ANON_PRIVATE_PROFILES` — `anon` sees published courses only | **PASSED** (`2` courses, `0` private profiles) |
| `T3_USER_A_READ_B_PRIVACY` — cross-user privacy isolation | **PASSED** (`1` own, `0` other user) |
| `T4_CAPABILITY_ESCALATION` — learner self-grant `admin` | **DENIED (PASS)** |
| `T5_QUIZ_ANSWER_KEY_LEAK` — `SELECT is_correct FROM quiz_options` | **DENIED (PASS)** |
| `T6_XP_FORGERY` — direct client `INSERT INTO xp_ledger` | **DENIED (PASS)** |
| `T7_ANONYMIZED_PROFILE` & `T7_DETACHED_ORDER` — `BEFORE DELETE ON auth.users` triggers | **PASSED** (`Deleted Learner`, `owner_null=t`, `is_user_deleted=t`) |

## 4. Live External Services Verification

| Check | Status | Details |
|---|---|---|
| Hosted Supabase (`lumio` schema, 29 tables) | **PASSED** | `HTTP 200 OK` for both `anon` (`sb_publishable_...`) and `service_role` (`sb_secret_...`) |
| Hosted Supabase (`deskora` schema, 14 tables) | **PASSED** | `HTTP 200 OK` for both `anon` and `service_role` in the same shared database |
| Razorpay Test Mode (`rzp_test_...`) | **PASSED** | `HTTP 200 AUTHENTICATED OK`, HMAC-SHA256 unit tests passed |
| Authoritative Python/Java/JS sandbox runner (`CODE_RUNNER_URL`) | **NOT EXECUTED** | No Judge0 CE / self-hosted Piston container running yet |
| Live Razorpay webhook (`RAZORPAY_WEBHOOK_SECRET`) | **PENDING** | Configure after deploying to a public HTTPS URL |
