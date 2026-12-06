# TSIS #01 personal website

## Student
Saltanat Kubiyeva · Information Systems, School of Information Technology and Engineering (SITE), KBTU · group Tue, 13 - 16

## Links
- Website (HTTPS): https://saltanatkubiyeva.freedev.app — `/kk/`, `/ru/`, `/en/`
- Repository: https://github.com/saltanatkubiyeva/tsis01-24B031855 (release tag `v1.0`)
- Vibe-coding platform: Claude (claude.ai), model Claude Opus 5.5 — see `ai/exchange-01.md` … `ai/exchange-06.md`
- Hosting: InfinityFree free plan, free subdomain `saltanatkubiyeva.freedev.app`

## Scope
A trilingual (Kazakh / Russian / English) personal website: introduction, education (KBTU and previous school), completed subjects, projects, interests and activities, plans, contact (GitHub, LinkedIn and a validated contact form that opens the visitor's mail app) and a privacy statement. Dark burgundy theme by default and a light theme, responsive from 320 px, keyboard and screen-reader friendly (WCAG 2.1 AA).

Out of scope: login and private areas, databases, server-side mail, analytics, cookies set by the site, third-party scripts or fonts, CSS/JS frameworks. Kazakh is written in the Cyrillic alphabet.

Requirements and acceptance criteria: `docs/01_requirements.md`, `docs/requirements.csv`.

## How to run
Requires Node.js 20+. No `npm install` needed (no dependencies).
```bash
node scripts/build.mjs           # site/ -> src/ (checks translations and HTML)
node scripts/serve.mjs           # serve src/ at http://localhost:8080 with the same security headers as .htaccess
node --test "tests/*.test.mjs"   # automated tests (34)
python3 tests/e2e/site_e2e.py http://localhost:8080   # optional browser checks (Python + Playwright, 33)
```
Deploy: upload the **contents** of `src/` (including the hidden `.htaccess`) to `htdocs/` on InfinityFree (File Manager → Upload & Unzip, or FTP). Details: `docs/06_deployment.md`.

## Repository map
| Path | Contents |
| --- | --- |
| `src/` | The built website exactly as uploaded to InfinityFree `htdocs` (generated — do not edit by hand) |
| `site/content/{kk,ru,en}.json` | All texts of the website (identical keys in every language) |
| `site/template.mjs` | HTML templates (semantic markup, escaping, `data-testid` / `data-section` markers) |
| `site/assets/` | `css/style.css`, `js/theme-init.js`, `js/main.js`, `js/root.js`, `fonts/` (Inter, OFL) |
| `site/.htaccess` | HTTPS redirect, Content-Security-Policy and other headers, 404 page, caching |
| `scripts/build.mjs`, `scripts/serve.mjs` | Build script and local server (zero dependencies) |
| `tests/` | `build.test.mjs`, `contrast.test.mjs` (node:test), `e2e/site_e2e.py` (Playwright) |
| `docs/` | `01_requirements.md` … `08_checkpoints.md`, `requirements.csv`, `tests.csv`, `diagrams/` (Mermaid sources, sitemap, wireframes), `evidence/` (screenshots, initial prompt, first output, test logs) |
| `ai/` | `exchange-01.md` … `exchange-06.md`: exact prompts and complete responses |
| `submission/` | `01_Report.pdf`, `02_Source.txt`, `03_AI_Evidence.pdf`, `04_Demo.txt`, `05_presentation.pptx` |
| `submission.json` | Submission metadata |
| `AGENTS.md` | Instructions for AI coding agents |
| `LICENSES.md`, `LICENSE` | Sources and licences of reused items; MIT licence of the code |


> This repository is public. Never commit passwords, tokens, test logins or private data.
> Every hosting platform and public URL used in this project must work over HTTPS.

> In submission.json, `group` must be exactly one of: `Tue, 13 - 16`, `Tue, 16 - 19`, `Thu, 14 - 17`.
