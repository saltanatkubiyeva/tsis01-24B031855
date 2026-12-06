# Testing, security and quality

All test cases with steps, expected and actual results are in `docs/tests.csv` (24 tests; every acceptance criterion AC-01 … AC-19 appears at least once). Evidence (screenshots and logs) is in `docs/evidence/`.

## Requirements traceability

| Acceptance criterion | Requirement(s) | Test(s) | Result |
|---|---|---|---|
| AC-01 first screen desktop | FR-01 | T-01 | PASS |
| AC-02 first screen 375 px, no horizontal scroll | FR-01, NFR-01 | T-02 | PASS |
| AC-03 language switch keeps the section, `lang` set | FR-02, NFR-09 | T-03 | PASS |
| AC-04 root shows English page; saved language opens | FR-02 | T-04 | PASS |
| AC-05 no text in another language (titles, meta, buttons, messages) | FR-02, NFR-07 | T-05 | PASS |
| AC-06 education content | FR-03 | T-06 | PASS |
| AC-07 courses without grades | FR-04, NFR-04 | T-07 | PASS |
| AC-08 projects with safe links | FR-05 | T-08 | PASS |
| AC-09 form validation, localized messages, focus | FR-08 | T-09 | PASS |
| AC-10 mailto hand-off, nothing stored | FR-08 | T-10 | PASS |
| AC-11 contact channels, no phone/address | FR-08, NFR-04 | T-11 | PASS |
| AC-12 dark theme by default | FR-10 | T-12 | PASS |
| AC-13 theme choice remembered | FR-10 | T-13 | PASS |
| AC-14 mobile menu | FR-11 | T-14 | PASS |
| AC-15 keyboard, skip link, visible focus | NFR-03 | T-15 | PASS |
| AC-16 contrast and accessible markup | NFR-03 | T-16 | PASS |
| AC-17 privacy statement | FR-09, NFR-04 | T-17 | PASS |
| AC-18 404 page on the deployed site | FR-12 | T-18 | see `tests.csv` |
| AC-19 HTTPS on the deployed site | NFR-05 | T-19 | see `tests.csv` |
| — security, error handling, compatibility, deployed checks, user test | NFR-05, NFR-08, NFR-01 | T-20 … T-24 | see `tests.csv` |

## Automated checks

| Suite | Command | What it checks | Result (2026-12-06) |
|---|---|---|---|
| Build checks | `node scripts/build.mjs` | identical keys and no empty strings in kk/ru/en; every page rendered and checked (no inline scripts/styles/handlers, one `h1`, unique ids, required meta) before anything is written | pass |
| Unit tests | `node --test "tests/*.test.mjs"` | page language and metadata, hreflang, same structure in all languages, build fails on a missing key and writes nothing, no inline code, no external URLs in assets, no grades/IDs/phones in content, Kazakh letters present in both Inter font files (WOFF `cmap` parsed), external links `https` + `rel`, landmarks/labels, checker markers (`data-testid`, `data-section`, viewport, no `http://`), WCAG contrast of all colour tokens in both themes | **34 / 34 pass** — `docs/evidence/automated-unit-tests.txt` |
| Browser checks | `python3 tests/e2e/site_e2e.py` (Playwright + Chrome, served with the production security headers) | AC-01 … AC-18 behaviour at 320/375/768/1280 px in kk/ru/en, menu, theme, form, keyboard, 404, no-JS mode, same-origin requests, no CSP violation | **33 / 33 pass** — `docs/evidence/automated-browser-tests.txt` |

Lighthouse could not be run against the public URL: InfinityFree answers automated tools with its JavaScript anti-bot page. Performance budget was checked instead: one page transfers about 140 KB uncompressed (HTML ≈ 18 KB, CSS ≈ 16 KB, JS ≈ 12 KB, two font files ≈ 96 KB), below the 350 KB budget of NFR-06, with no third-party requests.

## Manual user testing

Protocol: `docs/user-test-protocol.md` (8 tasks, 10–15 minutes, on the tester's phone, on the public URL).

**Tester:** A. K., a classmate taking the same course (initials only — no personal data of other people is published). **Date:** 06.12.2026. **Device and browser:** iPhone 14 Pro, Chrome. **Where:** the public URL https://saltanatkubiyeva.freedev.app.

| # | Task | Completed | Notes from the tester |
|---|---|---|---|
| U1 | Who is this person and where does she study? | yes, within seconds | — |
| U2 | Switch the site to Kazakh | yes, within seconds | — |
| U3 | Find the projects and open one on GitHub | yes, within seconds | — |
| U4 | Back on the site, switch to Russian while staying in Projects | yes, within seconds | — |
| U5 | Find the completed subjects | yes, within seconds | — |
| U6 | Make the site light, then dark again | yes, within seconds | — |
| U7 | Submit the form empty first, then send a message | yes, within seconds | — |
| U8 | What does the site do with your data? | yes | "The site has no analytics or trackers, and the site itself does not set cookies." |

Answers to the follow-up questions: the interface was very convenient and the design good; she noticed no errors in any language. **Ease of use: 5 / 5.**

Defects found: none. Owner's own review on the same day led to small changes (hiking item removed from Interests, new favicon, spacing of the left column) — see "Defects and corrections".

## Defects and corrections

| ID | Found by | Defect | Correction | Verified by |
|---|---|---|---|---|
| D-01 | Owner, manual test on phone | Choosing the dark theme did not change the mobile browser bar (meta `theme-color` followed only the system setting) | `theme-init.js` and `main.js` write the current `--bg` into `meta[name=theme-color]` (AI exchange 4) | T-12, T-13 |
| D-02 | Owner, manual test | After clicking a nav link two hairlines appeared under the sticky header | `scroll-margin-top` uses the measured header height; later the mobile top bar is measured (AI exchange 4, corrected) | visual check, T-03 |
| D-03 | AI (exchange 5) | Class name `.intro` used both for the header block and section intros, so section intros got the header padding | Header block renamed to `.hero-intro` | screenshots |
| D-04 | Agentic review R-07 | JS breakpoint 900 px vs CSS 1024 px: wrong menu behaviour between 900 and 1023 px | Both use 1024 px | T-14 |
| D-05 | Agentic review R-04 | Weak focus indicator on form fields | 2 px accent outline | T-15 |
| D-06 | Agentic review R-08 | Failed build left half-written output | Pages checked in memory before writing | T-21 |
| D-07 | Unit test (privacy scan) | After renaming the repository to `tsis01-<StudentID>`, the student-ID pattern matched the project link | Scan ignores URLs; the ID is only in the course-required repository name, never in page text | T-07 |
| D-08 | Owner | Kazakh course names were not the official terms (ОБП, Веб-әзірлеу) | Changed to ОББ, Веб-бағдарламалау | T-05 |
| D-09 | Owner, final review | Favicon still in the first version's style; uneven spacing in the left column (large top gap, nothing at the bottom on short screens) | New dark-wine favicon; left column height fixed to the viewport with balanced top/bottom padding that scales with the window height | screenshots at 1440×900, 1280×720, 390 px |

## HTTPS, input validation, secrets, authentication, failure handling, backup

- **HTTPS:** the site is only linked as `https://saltanatkubiyeva.freedev.app`. `.app` is on the browsers' HSTS preload list, so browsers never send plain HTTP; the `.htaccess` also redirects HTTP → HTTPS using `X-Forwarded-Proto` and sends `Strict-Transport-Security`. All assets are same-origin and HTTPS (checked by T-19, T-23 and the unit test "no `http://` assets").
- **Security headers:** `Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; form-action 'none'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'`, plus `X-Content-Type-Options`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy`. Local tests run with the same headers (`scripts/serve.mjs` reads them from `.htaccess`).
- **Input validation:** the only input is the contact form. It validates name, e-mail format and message length (10–1500 characters) on the client with localized messages; values are only placed into the visitor's own `mailto:` link, encoded with `encodeURIComponent`, so they cannot add headers or reach the server. All content is HTML-escaped at build time; URLs pass `safeUrl()` (https, same-site path or `#` only).
- **Secrets:** none exist — no API keys, no database, no server code. The repository was checked for passwords/tokens; hosting credentials are not stored in it.
- **Authentication:** not implemented (out of scope), so there are no private areas or test logins.
- **Failure handling:** works with `localStorage` blocked and with JavaScript disabled (T-21); the build stops with exit code 1 and keeps the previous output on any content or HTML error; unknown URLs get a localized 404 page.
- **Backup of source files:** the complete source is in the public GitHub repository (and the owner's local clone); `src/` can be rebuilt at any time from `site/` with one command, and the release is tagged `v1.0`.
