# Contributing to CV Pakistan

Shukriya for helping Pakistani job seekers! 🇵🇰

## Quick start
```bash
npm install
npm run dev        # web app at http://localhost:5173
npm test           # data + template + ATS tests
npm run electron:dev   # desktop app
```

## Good first contributions
- **New CV template** — copy `src/templates/minimal.js`, follow `docs/CV_SCHEMA.md`, register it in `src/templates/index.js`. Scope every CSS rule under `.t-<id>`.
- **More job roles** — add to `roles` in `src/data/pakistan.js` (title, skills, summary, bullets, keywords). Use PKR (`Rs.`) for money.
- **Cities / universities / degrees** — keep official HEC names.
- **Translations** — Urdu UI strings are on the roadmap.

## Rules
- Everything must work **offline**. No trackers, no analytics, no uploads of user data.
- Run `npm test` before opening a PR.
- Sample data must be fictional (example.com emails, placeholder CNIC `00000-0000000-0`).
