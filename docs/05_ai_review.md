# AI workflow and agentic review

Tool: **Claude (claude.ai)**, model shown in the interface: **Claude Opus 5.5**. All six exchanges are in one conversation ("Personal website build plan", 28 November 2026); exact prompts and complete responses are in `ai/exchange-01.md` … `ai/exchange-06.md` and `submission/03_AI_Evidence.pdf`.

| # | Stage | File |
|---|---|---|
| 1 | planning | `ai/exchange-01.md` |
| 2 | implementation (first version) | `ai/exchange-02.md` |
| 3 | testing | `ai/exchange-03.md` |
| 4 | debugging | `ai/exchange-04.md` |
| 5 | refactoring (redesign) | `ai/exchange-05.md` |
| 6 | review | `ai/exchange-06.md` |

## Context given to the agent

Every prompt carried the context the assistant needed instead of a vague request (context engineering):
- **Requirements:** the requirement and acceptance-criteria IDs (FR-01…FR-12, NFR-01…NFR-09, AC-01…AC-19), constraints (InfinityFree free plan, no frameworks, no third-party requests, WCAG 2.1 AA, CSP without inline code) and exclusions.
- **Repository map:** exact file paths and the responsibility of each file (exchange 2), later the public repository itself with `AGENTS.md` (exchange 6).
- **Relevant files:** the complete `en.json` (exchange 2), the current `<head>` markup and the CSS rule behind a bug (exchange 4), the class names the tests rely on (exchange 5).
- **Expected output:** code blocks instead of artifacts, diff snippets instead of whole files, at most 10 findings with severity, file and fix, and "mark anything unsure as *to verify*" (exchange 6).

For the review (exchange 6) the agent received the public repository URL, branch `master` and commit `56a6ae7`, the paths of the requirements and `AGENTS.md`, and the deployed URL. It cloned the repository, read 9 files, ran the build and the test command, and computed contrast ratios itself. Every finding below was re-checked in the code before a decision.

## Review findings

| ID | Suggestion | Decision | Reason | Evidence (commit, file, test) |
| --- | --- | --- | --- | --- |
| R-04 | Form fields only show a faint `box-shadow` on focus, invisible in Windows high-contrast (`forced-colors`) mode; use a real outline | accepted | Confirmed `outline: none` on `.field input:focus-visible`; outlines survive forced-colors mode (WCAG 2.4.7) | `site/assets/css/style.css` (`outline: 2px solid var(--accent)`); e2e AC-15 |
| R-07 | `main.js` treats ≥ 900 px as desktop while the CSS switches layout at 1024 px | accepted | Confirmed: between 900 and 1023 px the mobile menu was visible but JS behaved as on desktop | `site/assets/js/main.js` (`(min-width: 1024px)`); e2e AC-14 at 375 px |
| R-06 | `safeUrl()` accepts protocol-relative URLs such as `//evil.example/x` | accepted | Confirmed: regex `^(https:\/\/|\/|#)` matched `//` | `site/template.mjs` (`\/(?!\/)`); unit test "external links use https" |
| R-09 | CSP allows `img-src data:` and `form-action mailto:` that nothing uses | accepted | No `data:` URLs in `site/`; the form submit is always cancelled by JS, the mail app is opened by navigation | `site/.htaccess` (`img-src 'self'; form-action 'none'`); e2e "opening the mail app causes no CSP violation" |
| R-05 | `AGENTS.md` names `renderRoot` and `--fg` (real: `renderChooser`, `--text`); outdated comments; Lora still in docs | accepted | Confirmed by reading the files | `AGENTS.md`, `site/template.mjs`, `site/assets/js/main.js`, `docs/03_design.md` |
| R-10 | `.idea/` committed; favicon still uses the old terracotta colour and Georgia | accepted | Confirmed in the repository tree and `scripts/build.mjs` | commit "chore: stop tracking IDE settings"; `.gitignore`; favicon `#8f1f40` + Inter in `scripts/build.mjs` |
| R-01 | `npm test` passes although the repository has no tests | accepted | Tests were committed in the next commit, but `node --test` with no matching files really exits with 0 (verified) | `package.json` `pretest` guard; `tests/*.test.mjs` |
| R-03 | Requirements no longer match the dark-by-default theme and the host's `__test` cookie | accepted | The pushed `01_requirements.md` was still the baseline | `docs/01_requirements.md` (FR-10, AC-12, NFR-04, AC-17, change log) |
| R-08 | A failed HTML check leaves half-written pages; fix: on error delete the output folder | corrected | The problem is real (output was deleted first, then pages were checked while being written), but deleting the output would leave **no** deployable build after a typo. Instead all pages are rendered and checked in memory first, asset hashes come from the sources, and the output is replaced only when everything passes; the previous build stays intact. | `scripts/build.mjs` (`build()`); unit test "build fails with exit code 1 when a translation key is missing" asserts that nothing is written |
| R-02 | AC-04 not implemented: redirect first-time visitors by `navigator.languages` | rejected | The reviewer read the baseline AC-04. Automatic detection was dropped on purpose after the planning review: many browsers in Kazakhstan are set to Russian, so Kazakh speakers would never see the Kazakh version, and an automatic redirect confuses shared links. The root shows the English page with clear KK / RU / EN buttons; only an explicit earlier choice is remembered. | `docs/01_requirements.md` → "Changes after the planning review"; `site/assets/js/root.js`; e2e AC-04 |

Totals: **8 accepted, 1 corrected, 1 rejected.**

## Other AI suggestions that were corrected or rejected

| Exchange | Suggestion | Decision | Reason |
|---|---|---|---|
| 1 | Kazakh letters are in "Cyrillic Extended (U+0460–052F)", so use the cyrillic-ext subset | corrected | ә ғ қ ң ө ұ ү һ і are in the basic Cyrillic block U+0400–04FF (checked code points); only Google Fonts' *cyrillic* subset omits some of them. The font is subset to the whole U+0400–04FF block; a unit test checks the glyphs. |
| 1 | Consider Netlify or Cloudflare Pages instead of InfinityFree | rejected | InfinityFree is mandatory for the assignment. |
| 1 | Inline the theme script and allow it with a CSP hash | rejected | A small external blocking `theme-init.js` gives the same no-flash result without maintaining a hash. |
| 4 | Measure the whole `.site-header` for `--header-h` | corrected | After the redesign the header is the tall left column; only the fixed mobile `.topbar` is measured (0 on desktop). |
| 5 | Keep "theme follows the system setting" | rejected | The owner wanted the dark burgundy theme by default (FR-10, AC-12 updated). |
