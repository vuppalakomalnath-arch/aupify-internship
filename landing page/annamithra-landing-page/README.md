# Annamithra — Responsive Landing Page

**Tagline:** *Share Food. Spread Kindness.*

A standalone, responsive landing page for **Annamithra**, a community-driven peer-to-peer food-sharing platform connecting people with surplus food to neighbours who need it. Built with semantic HTML5, CSS3, and Vanilla JavaScript.

---

## Project Structure

```text
annamithra-landing-page/
│
├── index.html
│
├── css/
│   └── style.css
│
├── js/
│   └── script.js
│
├── assets/
│   ├── images/
│   │   ├── hero-food.jpg
│   │   ├── availability-food-1.jpg
│   │   ├── availability-food-2.jpg
│   │   ├── availability-food-3.jpg
│   │   ├── why-annamithra.jpg
│   │   └── cta-community.jpg
│   │
│   └── icons/
│       └── favicon.svg
│
└── README.md
```

---

## Technology Stack

- **HTML5** — Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`), native `<dialog>` modals & mobile navigation drawer, accessible heading hierarchy, skip link, and `fetchpriority` / `loading="lazy"` image optimization.
- **CSS3** — CSS custom properties, CSS Grid & Flexbox, fluid `clamp()` typography (`DM Sans` + `Inter`), scroll-reveal transitions, `prefers-reduced-motion` support, and `forced-colors` support.
- **Vanilla JavaScript** — Sticky header scroll state, mobile navigation drawer, `IntersectionObserver` active nav highlighting, scroll-triggered reveals, impact counter animations, smooth back-to-top button, and interactive preview modals.

---

## Landing Page Sections

1. **Navigation Bar** — Sticky header with custom SVG brand mark, section links (`Home`, `How It Works`, `Availability`, `Why Annamithra`, `Our Impact`), `Login` / `Get Started` preview triggers, and responsive mobile menu drawer.
2. **Hero Section** — Editorial headline (*"Good Food Deserves a Second Chance."*), primary/secondary CTAs (`Share Food`, `Find Available Food`), community trust message, and authentic food-sharing photography.
3. **How It Works** — Three equal-width step cards (`Share Food`, `Discover Nearby`, `Connect & Collect`).
4. **Food Availability** — Three featured community meal listings (`Fresh Vegetable Meals`, `Freshly Prepared Chapati & Curry`, `Fresh Fruit Packages`) with `View Details` modal views and an `Explore All Food` CTA.
5. **Why Annamithra** — Split lifestyle photography and four key benefits (`Reduce Food Waste`, `Support Local Communities`, `Make Food Accessible`, `Build a Culture of Kindness`).
6. **Community Impact** — Four animated community counters (`1,250+ Meals Shared`, `180+ Food Providers`, `950+ Community Members`, `500+ kg Food Waste Reduced`).
7. **Final Call to Action** — High-contrast forest green editorial banner (*"One Small Share Can Make a Big Difference."*) with `Start Sharing` and `Join Our Community` buttons.
8. **Footer** — Brand summary, quick navigation links, social links, contact info, and copyright notice (`© 2026 Annamithra. All Rights Reserved.`).

---

## Running the Project Locally

Because this is a pure static HTML/CSS/JS project, you can run it using any local static file server:

### Option 1: Python (Recommended)

```bash
cd annamithra-landing-page
python -m http.server 4173
```

Then open [http://localhost:4173](http://localhost:4173) in your browser.

### Option 2: VS Code Live Server

1. Open the `annamithra-landing-page` folder in VS Code.
2. Install/enable the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

---

## Uploading to GitHub

1. Initialize Git inside `annamithra-landing-page`:

```bash
cd annamithra-landing-page
git init
git add .
git commit -m "Initial commit: Annamithra responsive landing page"
```

2. Create a new public repository on GitHub (e.g., `annamithra-landing-page`) without initializing a README or `.gitignore`.
3. Link and push your local repository:

```bash
git branch -M main
git remote add origin https://github.com/<your-username>/annamithra-landing-page.git
git push -u origin main
```

---

## Deploying Online

### Option A: GitHub Pages

1. Push the project to your GitHub repository.
2. Go to **Repository → Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose branch `main` and folder `/ (root)`, then click **Save**.
5. After 1–2 minutes, your site will be live at `https://<your-username>.github.io/annamithra-landing-page/`.

### Option B: Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New → Project** and import your `annamithra-landing-page` repository.
3. Keep the Framework Preset as **Other** (no build command required, output directory `.`).
4. Click **Deploy** to publish immediately.
