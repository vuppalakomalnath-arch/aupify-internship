# Quizify — Clean Minimal Online Quiz Application

An interactive, responsive quiz platform built with semantic HTML5, CSS3, and Vanilla JavaScript around the **Clean Minimal** palette (`#F7F8F3` light canvas, `#FFFFFF` cards, `#087B52` emerald actions, `#E3F3E9` / `#BFE9D5` mint accents) and Inter typography.

## Features

- **Home Page**: Top navigation bar (`Home`, `Quizzes`, `Leaderboard`, and Player Profile dialog), `"Challenge Your Mind"` hero, and 4 interactive category tiles (**Technology**, **Science**, **General Knowledge**, **Aptitude**) with live question counts.
- **Quiz Library & Session Controls**: Filterable difficulty (`Easy`, `Medium`, `Hard`), selectable session length (`5`, `8`, `10`, `12` questions persisted in `localStorage`), and Mixed Challenge launcher.
- **Timed Quiz Interface**: Live `MM:SS` countdown pill timer with low-time warning state, progress bar, accessible radio-group answer cards, state preservation across Previous/Next/Question Dots, and post-submission answer locking.
- **Results & Answer Review**: Real-time score calculation, accuracy percentage, elapsed completion time, question-by-question answer review with explanations, and Play Again restart.
- **Local Persistence & Leaderboard**: Stores completed quiz runs, player display name, and quiz preferences strictly in browser `localStorage` (no backend or secrets required).

## File Structure

- `index.html` — Semantic application views & accessible profile dialog
- `css/style.css` — Token palette, card surfaces, responsive breakpoints
- `js/questions.js` — Curated bank of 48 verified questions across 4 categories
- `js/storage.js` — `localStorage` persistence for profile, preferences, and leaderboard
- `js/main.js` — State engine, view routing, timer lifecycle, scoring, and answer review
- `assets/icons/favicon.svg` — Emerald checkmark badge favicon
- `.gitignore` — Excludes OS, editor, log, and secret files

## Local Preview

```powershell
python -m http.server 4176
```

Open `http://localhost:4176` in your browser.
