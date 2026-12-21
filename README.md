# Auspify Internship Projects

A monorepo containing my web development and product engineering internship tasks.

## Projects

| Folder | Description |
|---|---|
| [`landing page/`](./landing%20page/) | Task 1 — Landing page project (`annamithra-landing-page`) |
| [`portfolio/`](./portfolio/) | Task 2 — Personal portfolio website (`komalnath-portfolio`) |
| [`weather/`](./weather/) | Task 3 — Weather forecast web application |
| [`quizify/`](./quizify/) | Task 4 — Interactive quiz application |
| [`deskora/`](./deskora/) | Task 5 — **DESKORA**: Workspace discovery, deterministic recommendation, 3D Studio (Three.js/R3F), e-commerce catalog, checkout, multi-order guest history & admin dashboard (`deskora` schema in Supabase) |
| [`Lumino/`](./Lumino/) | Task 6 — **LUMIO**: Individual learning platform — Next.js 16 full-stack app, Razorpay Test Mode integration, isolated `lumio` schema in Supabase, SQL migrations (`0001`–`0005`) & unit tests (`19/19`) |
| [`Lumio/`](./Lumio/) | Task 6 planning archive — original `spec (1).md`, design prototypes (`concept-a`, `concept-b`, `concept-c`) & architecture docs |

## Shared Supabase Database Architecture
- **DESKORA** (`deskora.*`, **14 tables**) and **LUMIO** (`lumio.*`, **29 tables**) share one Supabase PostgreSQL 17 database cleanly via isolated schemas (zero table/trigger collisions, verified `HTTP 200 OK` on both `anon` and `service_role`).
- Exposed schemas in Supabase Dashboard: `public, deskora, lumio`.

## Security & Repo Hygiene
- No `.env.local` files, API keys, secrets, `node_modules`, `.next`, or `.data` build artifacts are committed.
- Each project maintains its own `.gitignore`, `.env.example` (placeholders only), and `README.md`.
