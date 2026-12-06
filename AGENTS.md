# AGENTS.md — instructions for AI coding assistants

This file tells an AI coding agent (or a new contributor) how to work in this repository.

## Scope
A static, trilingual (Kazakh / Russian / English) personal website for Saltanat Kubiyeva, built for TSIS #01 (Software Engineering, KBTU). It is deployed as plain files to InfinityFree. Requirements live in `docs/01-requirements.md`; every change must keep the acceptance criteria (AC-01 … AC-19) passing.

**Out of scope — do not add:** login/authentication, databases, server-side mail, analytics, cookies, external CDNs or fonts, CSS/JS frameworks, npm dependencies.

## Repository map
| Path | Purpose |
|---|---|
| `src/content/{kk,ru,en}.json` | All visible text. The three files must have identical keys. |
| `src/template.mjs` | HTML templates (`renderPage`, `renderNotFound`, `renderChooser`). Escapes all values. |
| `src/assets/css/style.css` | All styles; light/dark design tokens at the top. |
| `src/assets/js/` | `theme-init.js` (in `<head>`), `main.js` (page behaviour), `root.js` (root language redirect). |
| `src/assets/fonts/` | Self-hosted Inter (OFL). Do not replace with fonts that lack Kazakh letters. |
| `src/.htaccess` | HTTPS redirect, security headers, 404, caching on Apache/InfinityFree. |
| `scripts/build.mjs` | Builds `dist/` from `src/`. |
| `scripts/serve.mjs` | Local static server for `dist/`. |
| `tests/` | `*.test.mjs` (node:test) and `e2e/site_e2e.py` (optional Playwright browser checks). |
| `docs/` | Requirements, design, UML (Mermaid), tests, review, deployment. |
| `dist/` | Generated output — never edit by hand, not committed. |

## Commands
```bash
node scripts/build.mjs     # build dist/ (fails on missing/empty translations)
node scripts/serve.mjs     # serve dist/ at http://localhost:8080
node --test "tests/*.test.mjs"   # automated tests (they run the build first)
```
Node.js ≥ 20. No `npm install` is needed.

## Conventions
- Text goes only into the content JSON files — never hard-code visible text in templates or JS. Add every new key to **all three** languages.
- Section ids are English and identical in all languages: `home, education, courses, projects, interests, plans, contact`.
- Semantic HTML; no inline `<script>`, no `style=""` attributes, no `on*=""` handlers (the CSP forbids them).
- CSS: use the custom properties (`--bg`, `--text`, `--muted`, `--accent`, `--line` …); every colour pair must keep a contrast ratio ≥ 4.5:1 in both themes.
- JavaScript: vanilla ES2020, progressive enhancement — content must remain usable with JS disabled; wrap `localStorage` in `try/catch`.
- Never publish grades, student ID, phone number, address or documents (see `docs/02-content-privacy-ethics.md`).
- Commit messages: imperative, short, prefixed by area — e.g. `content: add Kazakh project descriptions`, `style: dark theme tokens`, `test: add contrast check`.

## Definition of done for a change
1. `node scripts/build.mjs` succeeds.
2. `node --test "tests/*.test.mjs"` passes.
3. The affected page was checked at 375 px and 1280 px, in light and dark theme, in all three languages.
4. Related documents in `docs/` are updated (requirements, traceability, tests).
