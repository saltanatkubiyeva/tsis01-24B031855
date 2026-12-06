---
id: 6
date: 2026-11-28
tool: Claude (claude.ai web app), conversation "Personal website build plan"
model: Claude Opus 5.5
stage: review
---
## Prompt summary
Agentic code review of the public repository (commit `56a6ae7`) against the requirements and acceptance criteria, security (CSP, headers, escaping, secrets, mailto), accessibility (WCAG 2.1 AA) and maintainability; at most 10 findings with severity, file, code, problem and fix; anything unsure marked "to verify".

## Exact prompt
````text
The redesign is done (I took your accent bar on hover, the second glow and the .intro rename; I kept "dark by default"). The code is now public: https://github.com/saltanatkubiyeva/personal-website (branch master, commit 56a6ae7). Requirements are in docs/01-requirements.md (FR-01…FR-12, NFR-01…NFR-09, AC-01…AC-19); repository conventions are in AGENTS.md; the deployed site is https://saltanatkubiyeva.freedev.app.
Please act as a code reviewer. Read the repository (src/, scripts/, docs/01-requirements.md, AGENTS.md) and review it against:
1) the requirements and acceptance criteria, 2) security (CSP, headers, XSS/escaping, secrets, mailto), 3) accessibility (WCAG 2.1 AA), 4) maintainability.
Give me a numbered list of findings, max 10, each with: severity (high/medium/low), file and the relevant code, what is wrong, and a concrete fix. Only report things you actually checked in the code — mark anything you are unsure about as "to verify". No full files, just short snippets.
````

## Complete response
_Complete response copied with the "Copy" button of the message in claude.ai (Markdown, unchanged). Tool activity shown in the chat as collapsible steps ("Searched the web", "Created 8 files", "Ran 4 commands") is not part of the copied text; headings inside the response were demoted to level 4 so they do not clash with this file's sections._

I'll get the repository first.

The repository has no `tests/` folder. I'll keep that in mind while reading the requirements and conventions.

The `package.json` test script and `AGENTS.md` both point to `tests/`, which isn't in the repo. Now the source:

Now the CSS and content:

Field focus has `outline: none` (line 664), so I'll check what replaces it, along with the token block and the mobile menu:

The field focus style replaces the outline with a 12%-opacity glow. Now the colour contrast, including the spotlight blend, and the privacy text:

I reviewed commit `56a6ae7` on `master`. I read `src/`, `scripts/`, `docs/01-requirements.md`, `AGENTS.md` and `package.json`, ran the build and the test command, and computed the contrast of every colour pair in both themes. I couldn't open the deployed site from here: this environment has no network access, so the live headers and redirect are still to verify.

**1. High — there are no tests, but the test command still passes.**
`package.json`: `"test": "node --test \"tests/*.test.mjs\""`. `AGENTS.md` lines 21, 29 and 44 also list `tests/` and use it in the definition of done.
- **Problem:** `tests/` isn't in the repository. Running the command prints `# tests 0 / # pass 0 / # fail 0` and exits with success. So the definition of done and backlog item 11 (automated checks for NFR-03 and NFR-06) look green while nothing is checked. Your 31 unit checks and 32 browser checks only exist on your machine.
- **Fix:** commit `tests/build.test.mjs` and `tests/e2e/`. Then add a guard so the command fails when the folder is missing:
  ```json
  "pretest": "node -e \"require('fs').readdirSync('tests').some(f=>f.endsWith('.test.mjs'))||process.exit(1)\""
  ```

**2. High — AC-04 (pick the language from the browser) isn't implemented.**
`src/assets/js/root.js` lines 25–31:
```js
if (root.getAttribute('data-page') === 'chooser') {
  var saved = readLang();
  if (saved && langs.indexOf(saved) !== -1) { window.location.replace(...) }
}
```
- **Problem:** AC-04 says a first-time visitor whose browser prefers Russian gets Russian, and everyone else gets English. The code only redirects when a language was saved earlier, so a first visit always shows the chooser.
- **Fix:** if nothing is saved, fall back to the browser language. Without JS the chooser still works.
  ```js
  var pick = saved;
  if (!pick || langs.indexOf(pick) === -1) {
    var prefs = navigator.languages || [navigator.language || ''];
    pick = 'en';
    for (var i = 0; i < prefs.length; i++) {
      var c = String(prefs[i]).slice(0, 2).toLowerCase();
      if (c === 'kk' || c === 'ru') { pick = c; break; }
    }
  }
  window.location.replace('/' + pick + '/' + window.location.hash);
  ```
  I added Kazakh because the audience is Kazakhstani; update AC-04 to "kk → kk, ru → ru, otherwise en". Alternatively, keep the chooser and rewrite AC-04. Either way, code and criterion must agree.

**3. Medium — the requirements no longer match two decisions you made.**
`src/assets/js/theme-init.js` line 12: `root.setAttribute('data-theme', saved === 'light' ? 'light' : 'dark');`
- **Problem:** FR-10 says "the initial theme follows the system setting", but a visitor in light mode now gets dark. AC-12 still passes, because it only tests dark mode. Similarly, AC-17 says the site "uses no cookies", while the footer text correctly mentions the host's `__test` cookie. An assessor tracing requirements to code will find both mismatches.
- **Fix:** you chose dark-by-default deliberately, so update the documents rather than the code:
  - FR-10: "Dark theme by default; the visitor can switch, and the choice is remembered."
  - AC-17: "…the site itself sets no cookies; the host's technical `__test` cookie is disclosed…"
  - Note both changes in "Changes between iterations".

**4. Medium (accessibility) — the focus indicator on form fields is weak, and invisible in high-contrast mode.**
`src/assets/css/style.css` lines 662–667:
```css
.field input:focus-visible, .field textarea:focus-visible {
  outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--tint-strong);
}
```
- **Problem:** the ring is the accent colour at 10–12% opacity, so the main cue is the border changing colour. In Windows high-contrast mode (`forced-colors`), `box-shadow` isn't drawn and the outline is turned off, so focus can't be seen at all. AC-15 requires a visible focus indicator on every interactive element.
- **Fix:**
  ```css
  .field input:focus-visible, .field textarea:focus-visible {
    outline: 2px solid var(--accent); outline-offset: 1px; border-color: var(--accent);
  }
  ```

**5. Medium (maintainability) — the contributor docs and code comments are out of date.**
- `AGENTS.md`:
  - line 14 says `renderRoot`, but the code exports `renderChooser`
  - line 17 says "Self-hosted Lora + Inter", but only Inter ships
  - line 37 mentions a `--fg` token, but the CSS uses `--text`
- `docs/03-design.md` lines 67–74: the Lora rationale and `OFL-Lora.txt`, which isn't in the repo.
- `template.mjs` line 89: the comment says "on mobile the section title sticks to the top", but `.row-label` isn't sticky.
- `main.js` lines 108–109: the comment about hiding "the section's top border" describes the old design.
- **Problem:** `AGENTS.md` is the file an AI assistant or a new contributor reads first. Wrong function names and tokens lead to wrong edits, and stale comments mislead whoever reads the code next.
- **Fix:** update those lines, remove the Lora sections and the licence-table row, and either delete the two comments or make them match the code.

**6. Low (security) — `safeUrl` accepts protocol-relative URLs.**
`src/template.mjs` line 22: `if (!/^(https:\/\/|\/|#)/.test(s)) throw …`
- **Problem:** `//evil.example/x` starts with `/`, so it passes. A typo in a content file (for example a project `url`) could add an external link that skips the https-only rule. Content is written only by you, so the risk is low, but the guard is meant to catch exactly this.
- **Fix:** `/^(https:\/\/|\/(?!\/)|#)/`

**7. Low — main.js and the CSS use different breakpoints.**
`src/assets/js/main.js` line 70: `var wide = window.matchMedia('(min-width: 900px)');`. The CSS switches layout at `1024px` (lines 375 and 833).
- **Problem:** between 900 and 1023 px the page shows the mobile menu, but the JS treats that width as desktop. Resizing or rotating across 900 px closes the menu even though it's still the mobile layout.
- **Fix:** use `'(min-width: 1024px)'` in main.js.

**8. Low — a failed build still leaves new pages in `dist/`.**
`scripts/build.mjs` lines 206–212:
```js
for (const [name, html] of pages) { checkHtml(name, html); … await writeFile(dest, html, 'utf8'); }
if (errors.length) return;
```
- **Problem:** the HTML checks run while the files are being written. When a check fails (inline style, a duplicate id, the e-mail outside its data attribute), the build exits with code 1 but `dist/` already holds the rejected pages, and they could be uploaded by FTP by mistake.
- **Fix:** check every page first and stop on any error. Then write.
  ```js
  for (const [name, html] of pages) checkHtml(name, html);
  if (errors.length) { await rm(DIST, { recursive: true, force: true }); return; }
  for (const [name, html] of pages) { …write… }
  ```

**9. Low (security) — the CSP allows more than the site uses.**
`src/.htaccess` line 31: `img-src 'self' data:; … form-action 'self' mailto:`
- **Problem:** nothing uses `data:` URLs (I searched `src/`). The form never submits on its own: JS cancels the submit and opens the mail app itself, and without JS the form is hidden. Allowing more than you use goes against least privilege, and the policy is part of your NFR-05 evidence.
- **Fix:** `img-src 'self'; … form-action 'none'`. After deploying, submit the form in Chrome and Firefox once to confirm the mail app still opens.

**10. Low — leftovers in the repository and build.**
- `.idea/`: 6 files committed.
- `scripts/build.mjs` line 28: the favicon still uses the old terracotta colour and Georgia (`fill="#8a4a2e"`, `font-family="Georgia…"`).
- **Problem:** IDE settings don't belong in a public repo, and the favicon doesn't match the new wine palette or the Inter-only rule.
- **Fix:**
  - `git rm -r --cached .idea`, then add `.idea/` to `.gitignore`.
  - Favicon: `fill="#8f1f40"`, text `fill="#fbf5f2"`, `font-family="Inter, Arial, sans-serif"`.

**Checked with no problems found:**
- **Escaping:** every content value goes through `esc()`, attributes included.
- **mailto:** the subject and body are encoded with `encodeURIComponent`, and visitor input goes only into the body, so it can't add mail headers.
- **Inline code:** there are no inline scripts, styles or event handlers, and the build enforces this.
- **HTTPS redirect:** the rule uses `X-Forwarded-Proto`.
- **Contact e-mail:** it's public by your choice. It appears only in `build.mjs` and the form's data attribute, so it isn't a leaked secret.
- **Contrast:**
  - dark theme: lowest is muted text at 6.0:1 on the spotlight plus hover tint
  - light theme: lowest is muted text at 4.72:1 on the same blend, which still passes
  - field borders are at least 3.4:1 against the field background
  - in light mode the border is 2.78:1 against the brightest glow, but the field's white background still gives a clear edge

**To verify on the live site:** response headers, the HTTP → HTTPS redirect (AC-19), the 404 page (AC-18) and Lighthouse scores.

## Output used
- 10 findings; decisions in `docs/05_ai_review.md`: 8 accepted (focus outline, JS breakpoint, protocol-relative URLs, CSP `data:`/`mailto:`, outdated `AGENTS.md`/comments, `.idea` and old favicon, test guard, requirements text), 1 corrected (build output on failure), 1 rejected (browser-language redirect).
- The "checked with no problems found" list (escaping, mailto encoding, no inline code, HTTPS redirect, contrast values) as extra evidence.

## Problems found
- R-02 and R-03 were based on the baseline requirements file in the pushed commit, while the updated requirements were not yet pushed.
- The proposed fix for R-08 (delete the output folder on error) would leave no deployable build.

## Changes made
- All accepted findings applied (commit "fix: apply code review findings …"), the corrected one implemented differently, the rejected one documented with its reason.
- New tests: nothing is written when the build fails; no CSP violation when the mail app opens.

## Verification sources
- Each finding re-checked in the code before the decision; `node --test` (34/34), e2e (33/33); `docs/05_ai_review.md` evidence column.
