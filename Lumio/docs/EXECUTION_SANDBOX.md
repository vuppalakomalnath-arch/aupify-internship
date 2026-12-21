# LUMIO — Code Execution Sandbox Architecture

**Spec reference:** Section 4.7 (Integrated coding playground — mandatory security rules)
**Core rule:** **Never** execute arbitrary learner code inside the Next.js server process, serverless API routes, or an unrestricted host shell.

---

## 1. Execution Model by Language

| Language | Interactive *Run* (Exploration) | Authoritative *Submit* (Tests / Progress / XP) | Isolation Mechanism |
|---|---|---|---|
| **HTML + CSS** (+ optional JS) | In-browser live preview | Structural/DOM checks (or runner if server-graded) | `<iframe sandbox="allow-scripts">` (NO `allow-same-origin`, NO `allow-top-navigation`, NO `allow-forms` unless explicitly needed) + strict CSP (`default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'`) |
| **JavaScript** | Sandboxed iframe or Web Worker (timed out) | Dedicated isolated runner container | Node.js inside `isolate` (Judge0 CE / Piston) with zero network/FS access |
| **Python** | Optional **Pyodide** (WebAssembly, MPL-2.0) in a Web Worker *(clearly labeled client-side)* | Dedicated isolated runner container | CPython inside `isolate` (Judge0 CE / Piston) |
| **Java** | Dedicated isolated runner container (or honest `RUNNER_UNAVAILABLE` notice) | Dedicated isolated runner container | OpenJDK inside `isolate` (Judge0 CE / Piston) |

*Note:* If the isolated runner service is not configured or reachable in the current environment, the API MUST return `503 RUNNER_UNAVAILABLE`, preserve the learner's code draft, and display an honest unavailable state. **Never simulate execution or fake passing tests.**

---

## 2. Runner Candidate Comparison

| Criterion | Judge0 CE (Self-Hosted) | Piston (Self-Hosted) | Pyodide (Browser WASM) |
|---|---|---|---|
| **License** | GPLv3 (copyleft — inspect if modifying source) | MIT (permissive) | MPL-2.0 (file-level copyleft) |
| **Languages** | Python, Java, JS + 60+ others | Python, Java, JS + many others | Python only |
| **Public API?** | Commercial RapidAPI / paid hosted | `emkc.org` is **whitelist-only** (non-commercial edu only, `401` otherwise) | N/A (runs in browser) |
| **Isolation** | `isolate` (Linux namespaces + cgroups) | `isolate` inside Docker | Browser WebAssembly sandbox |
| **Server Cost** | VPS/container host needed (Linux, cgroups) | VPS/container host needed (Linux) | \$0 server cost |
| **Authoritative Grading?** | Yes (hidden tests stay server-side) | Yes (hidden tests stay server-side) | **No** (client can tamper with results) |

---

## 3. Mandatory Per-Job Security Limits

Every submitted execution job (`code_execution_jobs`) MUST enforce:
- Unique `job_id` (UUID)
- Hard wall-clock timeout: `5s` run / `10s` compile+run (configurable upper bound enforced by runner)
- CPU time limit: `2s` (Python/JS), `4s` (Java)
- Memory limit: `128 MB` (Python/JS), `256 MB` (Java)
- Process / thread limit (`nproc`): low cap to block fork bombs
- Source code max size: `64 KB`; stdin max: `32 KB`; stdout/stderr truncated at `64 KB`
- **No outbound network**, **no DB credentials**, **no application secrets**
- Per-user rate limiting (e.g., max 15 runs/min, 5 concurrent max)
- Ephemeral workspace wiped immediately after job finishes
- Output/logs auto-pruned after 30 days
