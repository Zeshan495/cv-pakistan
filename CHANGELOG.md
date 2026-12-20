# Changelog

## 1.0.1 — 2026-12-20
- **Smart page breaks:** jobs, bullets, table rows, project cards and section headings are never split across pages; page 2+ gets a proper top margin. The preview, print, desktop PDF, web/Android PDF and PNG all use the same layout engine (`src/paginate.js`).
- Print and PDF now print each A4 page as a fixed window, so the output matches the preview exactly.
- App styles are now scoped under `#app` so they can never leak into CV exports.

## 1.0.0 — 2026-12-20
- First release: 8 templates (Executive, Classic Pakistan, Modern, ATS Pro, Minimal, Tech, Gulf/Overseas, Elegant)
- Exports: designed PDF, ATS PDF, DOCX, PNG, HTML, Markdown, TXT, JSON Resume, JSON backup
- CV Score (offline ATS checker) and job-ad keyword matcher
- 33 Pakistani job roles with summaries, skills and achievement bullets
- Cover letter generator (private, government, fresh graduate)
- Pakistan data: 84 cities, 80 universities, 94 degrees, 35 boards, 21 job portals
- Apps: Web/PWA, macOS, Windows, Linux (Electron), Android (Capacitor)
