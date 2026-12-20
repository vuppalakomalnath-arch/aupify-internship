# Komalnath Vuppala — AI Developer Portfolio

Personal portfolio website for **Komalnath Vuppala**, an AI Developer and third-year B.Tech Computer Science Engineering student at Holy Mary Institute of Technology and Science (Expected Graduation: 2028).

All profile details, education, technical stacks, internship timeline, project repositories, live deployments, certifications, and competition records are sourced directly from `assets/documents/Komalnath_Vuppala_Resume.pdf` and verified public repositories under `github.com/vuppalakomalnath-arch`.

---

## Features

- **Warm Editorial Design System** — Built on a warm bone canvas (`#E7E3DA` / `#DCD7CB`), near-black ink (`#1A1917`), and single oxide pigment (`#9B3418`) with `Instrument Serif` display typography, `Azeret Mono` labels/body copy, zero border-radius geometry, and hairline rules.
- **Signature Split-Wordmark Hero** — Layered `KOMALNATH` / `VUPPALA` display typography framing a transparent studio portrait cut-out (`assets/images/komalnath-portrait-cutout.png`) with scroll-position-bound motion (`prefers-reduced-motion` compliant).
- **Architectural Technical Studies** — Fine-line SVG system diagram in About and a sticky scroll-computed 4-stage AI architecture study (`From Intelligence to Implementation`) driven by a single `0–1` scroll progress model.
- **Full-Screen Editorial HTML Resume Viewer** — Accessible modal `<dialog>` triggered from the Navigation bar, Hero, and Footer:
  - Extreme top-left close (`×`) button + `Escape` key dismissal with body scroll lock and focus restoration.
  - Renders the complete structured HTML resume extracted verbatim from `assets/documents/Komalnath_Vuppala_Resume.pdf` via `data/resume-content.js`, styled in the matching Warm Editorial palette with **Download Original PDF** and **Print Resume** (`@media print` stylesheet).
- **Editorial Work Table & Ruled Lists** — Full-width project table (`Annamithra`, `CampusIQ`, `Website Studio`, `Unfazed`, `Persona-Adaptive Support Agent`, `KhataScan`, `MerchantOS AI`, `Agentflow_AI`, `AIPL 2026 Match Forecast`, `PongMaster`) with project detail modal, plus hairline-ruled Skills, Experience (`AI Intern | BrandScalers`), and expandable Credentials (`IBM SkillsBuild`, `NxtWave`, `Make.com`, `UIDAI`, `Smart Bridge`, `Kaggle`).
- **Accessible Contact Form** — Client-side constraint validation (`:user-invalid` + blur/input/submit accessibility sync), copy-email utility, and configurable endpoint support with a transparent `mailto:` fallback (never displays fake submission confirmations).

---

## Technologies

- **HTML5** — Semantic landmarks, native `<dialog>`, accessible labels & ARIA states
- **CSS3** — CSS Grid, Flexbox, CSS custom properties, fluid `clamp()` typography, `prefers-reduced-motion`, `forced-colors`
- **Vanilla JavaScript (ES6 Modules)** — Modular data and UI architecture with zero framework dependencies

---

## Folder Structure

```text
komalnath-portfolio/
│
├── index.html
│
├── css/
│   ├── style.css
│   ├── responsive.css
│   └── resume-viewer.css
│
├── js/
│   ├── main.js
│   ├── navigation.js
│   ├── animations.js
│   ├── contact.js
│   ├── resume-viewer.js
│   └── projects.js
│
├── assets/
│   ├── images/
│   │   └── project-*.svg
│   ├── icons/
│   │   └── favicon.svg
│   └── documents/
│       └── Komalnath_Vuppala_Resume.pdf
│
├── data/
│   ├── profile.js
│   ├── projects.js
│   ├── certifications.js
│   ├── experience.js
│   └── resume-content.js
│
├── README.md
└── .gitignore
```

---

## Local Setup

Because this project uses native ES6 JavaScript modules (`<script type="module">`), serve it over a local HTTP server rather than opening `index.html` via `file://`:

```bash
cd komalnath-portfolio
python -m http.server 4174
```

Open `http://localhost:4174` in your browser.

---

## Resume Configuration

1. Replace `assets/documents/Komalnath_Vuppala_Resume.pdf` whenever updating your resume PDF.
2. Update `PROFILE.links.resumeDriveShare` and `PROFILE.links.resumeDrivePreview` in `data/profile.js` (and the corresponding `href` links in `index.html`) if your Google Drive file ID changes.

---

## Contact Form Configuration

To enable direct form submissions without exposing private credentials:

1. Create a form endpoint with a static-friendly provider such as **Formspree** or **Web3Forms** (or your own backend API endpoint).
2. Set `PROFILE.contactEndpoint` in `data/profile.js` to your endpoint URL (e.g., `'https://formspree.io/f/your-form-id'`).
3. Leave `contactEndpoint` as `''` if you prefer visitors to be guided to their email client via a prefilled `mailto:` action.

---

## Security & Content Security Policy (CSP) Guidance

When deploying with custom HTTP response headers, allow:
- `default-src 'self'`
- `style-src 'self' https://fonts.googleapis.com`
- `font-src 'self' https://fonts.gstatic.com`
- `frame-src 'self' https://drive.google.com` (required for the embedded Google Drive resume preview)
- `connect-src 'self'` (plus your configured contact form endpoint origin)

---

## Deployment (GitHub Pages & Vercel)

### GitHub Upload

```bash
cd komalnath-portfolio
git init
git add .
git commit -m "Initial commit: Komalnath Vuppala AI Developer Portfolio"
git branch -M main
git remote add origin https://github.com/vuppalakomalnath-arch/komalnath-portfolio.git
git push -u origin main
```

### Deploy on Vercel

1. Import the repository at [vercel.com](https://vercel.com).
2. Keep **Framework Preset** as **Other** and output directory as `.` (no build command needed).
3. Click **Deploy**.

### Deploy on GitHub Pages

1. Go to **Repository → Settings → Pages**.
2. Choose **Deploy from a branch**, select `main` and `/ (root)`, and click **Save**.
