# Agent instructions

## Scope
Static trilingual (Kazakh / Russian / English) personal website of Saltanat Kubiyeva for TSIS #01, Software Engineering, KBTU. Deployed as plain files to InfinityFree (`https://saltanatkubiyeva.freedev.app`). Requirements: `docs/01_requirements.md` and `docs/requirements.csv`.

**Do not add:** login/authentication, databases, server-side mail, analytics, cookies, external CDNs or fonts, CSS/JS frameworks, npm dependencies, inline scripts or styles.

Repository map:
| Path | Purpose |
|---|---|
| `site/content/{kk,ru,en}.json` | All visible text. The three files must have identical keys. |
| `site/template.mjs` | HTML templates (`renderPage`, `renderNotFound`). Escapes all values; adds `data-testid` / `data-section` markers. |
| `site/assets/css/style.css` | All styles; dark (default) and light design tokens at the top. |
| `site/assets/js/` | `theme-init.js` (in `<head>`), `main.js` (page behaviour), `root.js` (saved-language redirect on `/`). |
| `site/assets/fonts/` | Self-hosted Inter (OFL). Do not replace it with a font that lacks Kazakh letters. |
| `site/.htaccess` | HTTPS redirect, security headers, 404, caching on Apache/InfinityFree. |
| `scripts/build.mjs` | Builds `src/` from `site/`. |
| `src/` | Generated site = contents of InfinityFree `htdocs`. Never edit by hand. |
| `tests/` | `*.test.mjs` (node:test) and `e2e/site_e2e.py` (optional Playwright). |
| `docs/`, `ai/`, `submission/` | Engineering documents, AI exchanges, submission files. |

## Commands
```bash
node scripts/build.mjs           # build src/ (fails on missing/empty translations or invalid HTML)
node scripts/serve.mjs           # serve src/ at http://localhost:8080 with the .htaccess security headers
node --test "tests/*.test.mjs"   # automated tests (they run the build first)
python3 tests/e2e/site_e2e.py http://localhost:8080   # browser checks, mapped to AC IDs
```
Node.js ≥ 20. No `npm install` is needed.

## Conventions
- Text goes only into the content JSON files — never hard-code visible text in templates or JS. Add every new key to **all three** languages.
- Section ids are English and identical in all languages: `home, education, courses, projects, interests, plans, contact`. Their `data-section` names are `intro, education, subjects, projects, activities, plans, contact`; the footer is `privacy`. Language links carry `data-testid="lang-kk|lang-ru|lang-en"`, the mobile menu button `data-testid="menu"`.
- Semantic HTML; no inline `<script>`, no `style=""` attributes, no `on*=""` handlers (the CSP forbids them). Every image needs alt text; decorative SVGs use `aria-hidden="true"`.
- CSS: use the custom properties (`--bg`, `--text`, `--muted`, `--accent`, `--line` …); every text colour pair must keep a contrast ratio ≥ 4.5:1 in both themes (checked by `tests/contrast.test.mjs`).
- JavaScript: vanilla ES2020, progressive enhancement — content must remain usable with JS disabled; wrap `localStorage` in `try/catch`.
- Never publish grades, student ID, phone number, address or documents (see `docs/02_content_privacy.md`). Never commit secrets.
- Commit messages: Conventional Commits — `feat:`, `fix:`, `docs:`, `test:`, `style:`, `chore:`.

## Acceptance criteria
AC-01 … AC-19 in `docs/01_requirements.md` (also `docs/requirements.csv`); each one is mapped to a test in `docs/tests.csv`. A change is done when:
1. `node scripts/build.mjs` succeeds and `node --test "tests/*.test.mjs"` passes;
2. the affected page was checked at 375 px and 1280 px, in dark and light theme, in all three languages;
3. `src/` was rebuilt, and related documents in `docs/` were updated.


- Public repository: no secrets or private data.
- All hosting platforms, URLs and assets use HTTPS.
