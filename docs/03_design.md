# T3 — Software Design and UML

## 1. Sitemap
Source: [`diagrams/sitemap.mmd`](diagrams/sitemap.mmd) · Rendered: `diagrams/sitemap.png`

The site has one page per language (`/kk/`, `/ru/`, `/en/`) with identical section anchors, a root page that chooses a language, and a localized 404 page.

## 2. Wireframes (low fidelity)
`wireframes/wireframe-desktop.png` and `wireframes/wireframe-mobile.png` (source: `wireframes/wireframe.html`).

- **Desktop (≥ 900 px):** top bar with initials, section navigation, language selector and theme button; single centered reading column (max ≈ 760 px); each section is a two-column row — a small section label on the left and content on the right.
- **Mobile (< 900 px):** navigation collapses into a menu button; language selector and theme button stay visible in the top bar; sections stack into one column; form fields take the full width.

## 3. Architecture

**Style:** static website generated at build time ("static site generation"), deployed as plain files. No server-side code, database or framework.

| Layer | Files | Responsibility |
|---|---|---|
| Content | `src/content/kk.json`, `ru.json`, `en.json` | Every visible string, page title, meta description, form messages. Same keys in every language. |
| Template | `src/template.mjs` | Semantic HTML structure (`header`, `nav`, `main`, `section`, `footer`), generated from content; escapes all text. |
| Build | `scripts/build.mjs` | Validates that all three content files have the same keys and no empty values, renders `dist/{kk,ru,en}/index.html`, root `index.html`, `404.html`, copies assets and `.htaccess`. Node.js only, zero dependencies. |
| Presentation | `src/assets/css/style.css` | Design tokens (CSS custom properties) for light and dark themes, typography, responsive layout. |
| Behaviour | `src/assets/js/theme-init.js`, `main.js`, `root.js` | Theme before first paint; menu, theme toggle, section-aware language links, form validation, reveal animations; root language detection. Progressive enhancement — the content works without JS. |
| Server config | `src/.htaccess` | HTTPS redirect, security headers, `404.html`, caching, UTF-8 charset. |

Component diagram: [`diagrams/component-diagram.mmd`](diagrams/component-diagram.mmd)

### Page / component structure
`header` (skip link, initials link, `nav` with section links, language selector, theme button, menu button) → `main` (sections `#home`, `#education`, `#courses`, `#projects`, `#interests`, `#plans`, `#contact`) → `footer` (privacy statement, copyright, source link).

### Navigation
In-page anchor navigation with a sticky header; the current section is highlighted in the menu (`aria-current`). On mobile the menu is a disclosure button with `aria-expanded`, closed by Esc, by selecting a link, or by clicking outside.

### Language-switching mechanism
Sequence diagram: [`diagrams/sequence-language-switch.mmd`](diagrams/sequence-language-switch.mmd)

1. Each language has its own URL and its own fully rendered HTML with `<html lang="…">`, translated `<title>`, meta description and `hreflang` alternates.
2. The language selector consists of ordinary links (`/kk/`, `/ru/`, `/en/`), so it works without JavaScript.
3. `main.js` tracks the section currently in view and rewrites the language links to `/{lang}/#{section}`, so the visitor stays in the same place after switching (AC-03).
4. The selected language is saved in `localStorage`; the root page (`/`) uses the saved language, otherwise the browser's preferred languages, otherwise English (AC-04).

### Storage approach
- No server-side storage and no cookies.
- `localStorage` keys: `theme` (`light`/`dark`) and `lang` (`kk`/`ru`/`en`). Access is wrapped in `try/catch` so the site works when storage is blocked.
- Contact messages are not stored: the validated form builds a `mailto:` link and the visitor's own mail client sends it.

## 4. Design decisions and trade-offs

**DD-01 — Pre-rendered page per language instead of client-side translation.**
*Chosen:* a build script renders three complete HTML files from JSON content.
*Alternative:* one HTML file whose text is replaced by JavaScript at runtime.
*Why:* each language gets a correct `lang` attribute, title and meta description in the HTML itself (NFR-09, AC-05), content is readable with JavaScript disabled (NFR-08), and there is no flash of the wrong language.
*Trade-off:* a build step is needed after every content change and the generated files are duplicated; mitigated by a zero-dependency script (`node scripts/build.mjs`) and by never editing `dist/` by hand.

**DD-02 — Plain HTML/CSS/JavaScript without a CSS framework or UI kit.**
*Chosen:* hand-written CSS with design tokens.
*Alternatives:* Bootstrap, Tailwind CSS, or shadcn/ui (React + Tailwind).
*Why:* the site is small, so frameworks would add size and build tooling without benefit (NFR-06); a custom minimal style avoids the generic look of component kits; there are no third-party runtime dependencies to audit or license.
*Trade-off:* more CSS written manually and no ready-made components; responsive and accessible behaviour must be implemented and tested by hand (TC-06, TC-09).

**DD-03 — Contact form that opens the visitor's mail client (`mailto:`) instead of sending e-mail from the server.**
*Why:* InfinityFree's free plan does not allow sending mail from PHP; storing messages on the server would require a database and create personal data to protect.
*Trade-off:* visitors without a configured mail app cannot send the message directly; the LinkedIn link is offered as an alternative.

**DD-04 — Self-hosted fonts checked for Kazakh glyphs.**
*Why:* many popular web fonts lack ә, ғ, қ, ң, ө, ұ, ү, һ, і (risk R1); external font CDNs would leak visitor IPs (NFR-04). Lora and Inter were verified to contain all Kazakh letters.
*Trade-off:* ≈ 200 KB of font files; Lora is shipped unmodified because of its Reserved Font Name, so it cannot be subset.

## 5. Reuse and licensing

| Reused component | License | Notes |
|---|---|---|
| Lora typeface | SIL OFL 1.1 | `src/assets/fonts/OFL-Lora.txt` |
| Inter typeface | SIL OFL 1.1 | `src/assets/fonts/OFL-Inter.txt` |

No other third-party code, images or icons are reused. The project's own code is released under the MIT License (`LICENSE`).
