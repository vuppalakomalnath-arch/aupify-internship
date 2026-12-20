# LUMIO — Deployment, Environment & Cost Guide

**Status:** Planning blueprint (no services deployed yet)

---

## 1. Environment Variables (`.env.example` Template for Milestone 2)

Never commit real `.env` or `.env.local` files.

```env
# Public (safe for browser)
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY

# Server-only (NEVER prefix with NEXT_PUBLIC_)
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY

# Code Execution Runner (leave blank to activate honest RUNNER_UNAVAILABLE state)
CODE_RUNNER_URL=
CODE_RUNNER_API_KEY=

# Commerce (demo mode when blank)
PAYMENT_MODE=demo
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Optional Email (in-app notifications always work without this)
RESEND_API_KEY=
EMAIL_FROM=
```

---

## 2. Hosting & Cost Transparency

| Component | Development (\$0) | Low-Traffic Launch (\$0–\$10/mo) | Important Caveat |
|---|---|---|---|
| **Frontend + App Server** | Local `next dev` | Netlify Free (300 credits/mo) or Cloudflare Free; Vercel Hobby **only if non-commercial** | Vercel Hobby prohibits commercial use. |
| **Database + Auth + Storage** | Local Supabase (Docker on `D:`/`E:`) or Supabase Free | Supabase Free (500 MB DB, 50k MAU, 1 GB storage, 5 GB egress) | Auto-pauses after 7 days inactivity; too small for hosted video. |
| **Code Execution** | HTML/CSS iframe + optional Pyodide; runner labeled unavailable | Dedicated small Linux VPS running Judge0 CE or Piston (typically paid) | Never run untrusted code on Next.js serverless host. |
| **Video Hosting** | External sample links / YouTube Unlisted | YouTube Unlisted (\$0) or Cloudflare Stream / Mux (usage-based paid) | Do not store video binaries in PostgreSQL. |
| **Transactional Email** | Console / in-app notifications | Resend Free (3,000/mo, 100/day) | Hard daily cap resets UTC midnight. |
| **Payments** | Clearly labeled Demo Checkout (\$0) | Razorpay Live (~2% + 18% GST per txn in India; \$0 setup/AMC) | Requires KYC and verified webhooks before enabling. |

---

## 3. Backups & Recovery Plan (Before Milestone 10 Release)

- Enable scheduled PostgreSQL backups (or automated `pg_dump` export to encrypted off-site storage) before production launch.
- Rehearse restoring a full schema + sample dataset into a clean staging database and verify RLS + row counts.
- Document rollback steps: revert deployment commit, roll back forward-only migration with compensating SQL, verify webhook event replay safety.
