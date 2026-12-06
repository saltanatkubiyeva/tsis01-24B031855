# Requirements baseline

Project: **Personal website of Saltanat Kubiyeva** (TSIS #01, CSCI2208 Software Engineering, KBTU)
Baseline version: 1.0 · Baseline date: 2026-11-28

## Target audience
| Audience | What they need from the site |
|---|---|
| Course instructor / assessor | Verify content, three languages, responsiveness, and traceability to requirements |
| Internship recruiters and HR (Kazakhstan and international) | A quick picture of education, skills, projects and a professional contact channel |
| Fellow students and project teammates | Links to GitHub projects and a way to get in touch |
| Kazakh-, Russian- and English-speaking visitors | The same content in their preferred language |

## User goals
- G1. Understand who Saltanat is, what she studies, and at which stage she is, within 10 seconds of opening the site.
- G2. Read the content in Kazakh, Russian or English and switch language without losing their place.
- G3. See evidence of skills (completed subjects, projects with links).
- G4. Contact Saltanat professionally without her exposing private data.
- G5. Use the site comfortably on a phone, in light or dark mode.

## Scope
A static, single-page-per-language personal website (KK / RU / EN) with About, Education, Courses, Projects, Interests, Plans and Contact sections; a contact form with client-side validation that opens the visitor's mail client; dark and light theme; a localized 404 page; deployment to InfinityFree on a free subdomain over HTTPS.

## Exclusions

 login/authentication and private areas; a server-side database; storing visitor messages on the server; a blog/CMS; analytics or tracking; paid hosting, paid domain or paid AI subscriptions; photos (none are published in this release).

## Constraints
- C1. Hosting: InfinityFree free plan (static files + PHP; no outgoing `mail()`; shared server; `.htaccess` supported).
- C2. No purchases of hosting, domain or subscriptions.
- C3. Individual work; deadline 2026-12-06 23:59.
- C4. Must support Kazakh, Russian and English on desktop and mobile.
- C5. No grades, student ID, phone number, home address or documents may be published.

## Risks
| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Web font lacks Kazakh letters (ә ғ қ ң ө ұ ү һ і) and falls back inconsistently | Medium | Medium | Choose fonts verified to contain all Kazakh glyphs; test on the deployed site (TC-05) |
| R2 | InfinityFree SSL certificate or subdomain activation is delayed | Medium | High | Create the account and subdomain on day 1; keep a local build ready |
| R3 | Inaccurate or untranslated Kazakh text | Medium | High | Native review of all KK strings; build script fails on missing keys |
| R4 | Oversharing personal data | Low | High | Privacy classification (T2) before writing content |
| R5 | Generated code contains unused code, placeholders or fabricated claims | High | Medium | Manual inspection checklist after each generation (T4) |
| R6 | Free hosting serves an interstitial/ads or is temporarily unavailable | Low | Medium | Document as a hosting limitation; keep the source in GitHub |

## Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | The home section shows the owner's name, a short introduction (who she is, what she studies) and a clearly visible language selector. | Must |
| FR-02 | The visitor can switch between Kazakh, Russian and English from every page; after switching, the same section stays in view. | Must |
| FR-03 | The Education section presents KBTU (School of Information Technology and Engineering, Information Systems, 3rd year, expected graduation May 2028) and the previous school (Secondary School No. 36 named after M. B. Ikhsanov, Oral). | Must |
| FR-04 | The Courses section lists selected completed subjects with an accurate one-sentence description of each, without grades. | Must |
| FR-05 | The Projects section presents selected public projects with a description, the technologies used, the type of work (individual / team) and a link to the public repository. | Must |
| FR-06 | The Interests section presents hobbies and activities outside the curriculum. | Must |
| FR-07 | The Plans section presents future study and career plans. | Must |
| FR-08 | The Contact section offers professional links (GitHub, LinkedIn) and a contact form (name, e-mail, message) that validates input and shows localized error messages before opening the visitor's mail client. | Must |
| FR-09 | Every page shows a short privacy statement that explains what is and is not collected. | Must |
| FR-10 | The visitor can switch between the dark (default) and light themes; the chosen theme is remembered. | Should |
| FR-11 | A navigation menu links to every section; on narrow screens it collapses into a menu button that can be opened and closed with mouse, touch or keyboard. | Must |
| FR-12 | Unknown URLs show a localized 404 page with links back to the home page in all three languages. | Should |

## Non-functional requirements

| ID | Category | Requirement | Measure |
|---|---|---|---|
| NFR-01 | Responsiveness | Layout adapts from 320 px to 1920 px wide. | No horizontal scrolling at 320, 375, 768, 1280, 1920 px |
| NFR-02 | Usability | Any section is reachable in at most 2 interactions from any page; language switch takes 1 interaction. | Manual test + user test |
| NFR-03 | Accessibility | WCAG 2.1 AA: semantic landmarks, skip link, visible focus, keyboard operability, text contrast ≥ 4.5:1 in both themes, meaningful page titles, correct `lang`. | Lighthouse Accessibility ≥ 95; axe: 0 serious/critical issues; contrast script passes |
| NFR-04 | Privacy | No phone, address, grades, IDs or documents; the site's own code sets no cookies and uses no analytics, trackers or third-party requests. The hosting provider's security cookie (`__test`) is disclosed in the privacy statement. | Content review; network panel shows only same-origin requests |
| NFR-05 | Security | Site is served over HTTPS (HTTP redirects to HTTPS); no secrets in the repository; security headers (CSP, X-Content-Type-Options, Referrer-Policy, frame protection) are set; no inline scripts. | Header check on deployed site; secret scan of repository |
| NFR-06 | Performance | Fast on mobile: no frameworks or external CDNs; total transfer of a language page < 350 KB. | Lighthouse Performance ≥ 90 (mobile) on the deployed site |
| NFR-07 | Maintainability | All text lives in one content file per language, separate from the template and styles; a dependency-free build script generates the pages and fails on missing translation keys. | Build passes; adding a string requires editing content files only |
| NFR-08 | Compatibility | Works in current Chrome, Firefox, Safari and Edge, and the site's own content stays readable with JavaScript disabled (tested on a local build, because the host's anti-bot check requires JavaScript on the first visit). | Cross-browser checks; JS-disabled check |
| NFR-09 | Internationalization | All pages are UTF-8 and declare the correct language (`kk`, `ru`, `en`); Kazakh letters render correctly. | Source check + visual check on deployed site |

## User stories and acceptance criteria

**US-01 — First impression.** As a recruiter, I want to see who Saltanat is right after opening the site, so that I can decide quickly whether her profile is relevant.

- **AC-01.** *Given* I open the site on a 1280 px screen, *when* the page loads, *then* the name, the role "Information Systems student at KBTU" and the language selector are visible without scrolling.
- **AC-02.** *Given* I open the site on a 375 px phone, *when* the page loads, *then* the name and the introduction are visible without horizontal scrolling and the menu button is reachable.

**US-02 — Choose a language.** As a Kazakh-speaking visitor, I want to read the site in Kazakh and switch language at any time, so that I understand all content.

- **AC-03.** *Given* I am reading any section in English, *when* I select "Қаз", *then* the Kazakh version opens at the same section, and the page `lang` attribute is `kk`.
- **AC-04.** *Given* I open the root address, *when* I have not chosen a language before, *then* the full English page opens with the KK / RU / EN buttons visible; *when* I chose a language earlier, *then* that language opens directly.
- **AC-05.** *Given* any language version, *when* I review navigation labels, buttons, form messages, page title and meta description, *then* none of them are in another language.

**US-03 — Check education and courses.** As an instructor, I want to see the university, major, previous school and completed subjects, so that I can confirm the required content is present.

- **AC-06.** *Given* the Education section, *when* I read it, *then* KBTU, the faculty, the major, the year of study, the expected graduation date and the previous school are shown.
- **AC-07.** *Given* the Courses section, *when* I read it, *then* each subject has a short description and no grade or GPA is shown anywhere on the site.

**US-04 — See evidence of skills.** As a recruiter, I want to see projects with links, so that I can verify Saltanat's practical skills.

- **AC-08.** *Given* the Projects section, *when* I view a project, *then* I see its purpose, technologies, whether it was individual or team work, and a working link that opens the public repository in a new tab.

**US-05 — Contact safely.** As a visitor, I want to contact Saltanat through the site, so that I do not have to search for her details elsewhere.

- **AC-09.** *Given* the contact form, *when* I submit it with an empty name, an invalid e-mail or a message shorter than 10 characters, *then* the form is not sent, each invalid field shows a message in the current language, and focus moves to the first invalid field.
- **AC-10.** *Given* the contact form is valid, *when* I submit it, *then* my mail client opens with the recipient, subject and message pre-filled, and nothing is stored on the server.
- **AC-11.** *Given* the Contact section, *when* I look for other channels, *then* GitHub and LinkedIn links are available, and no phone number or address is shown.

**US-06 — Use the site comfortably.** As a visitor using a phone at night, I want a dark theme and a usable mobile menu, so that reading is comfortable.

- **AC-12.** *Given* I open the site for the first time, *when* the page loads, *then* the dark burgundy theme is shown (also without JavaScript), and the mobile browser bar uses the same colour.
- **AC-13.** *Given* I press the theme button, *when* I reload or open another language, *then* my choice is kept.
- **AC-14.** *Given* a 375 px screen, *when* I open the menu and select a section, *then* the menu closes and the page scrolls to that section; the menu can also be closed with Esc.

**US-07 — Accessible navigation.** As a keyboard or screen-reader user, I want to navigate the site without a mouse, so that I can access all content.

- **AC-15.** *Given* I use only the keyboard, *when* I press Tab from the top of the page, *then* the first focusable element is a "Skip to content" link, every interactive element has a visible focus indicator, and all controls can be operated.
- **AC-16.** *Given* an automated accessibility check, *when* it runs on each language page in both themes, *then* there are no serious or critical violations and text contrast is at least 4.5:1.

**US-08 — Understand privacy.** As a visitor, I want to know what data the site collects, so that I can trust it.

- **AC-17.** *Given* any page, *when* I scroll to the footer, *then* a short privacy statement in the current language explains that the site uses no analytics or trackers, sets no cookies of its own, names the host's security cookie, and only stores the theme and language choice in my browser.

**US-09 — Do not get lost.** As a visitor who follows a broken link, I want a helpful error page, so that I can return to the site.

- **AC-18.** *Given* I open a non-existent URL on the deployed site, *when* the server responds, *then* a 404 page with links to the KK, RU and EN home pages is shown.
- **AC-19.** *Given* I open the deployed site with `http://`, *when* the page loads, *then* I am redirected to `https://`.

## Backlog and iterations

### Prioritized product backlog

| Rank | Item | Linked requirements | Priority | Estimate | Iteration |
|---|---|---|---|---|---|
| 1 | Content model and build script (KK/RU/EN files → pages) | FR-02, NFR-07, NFR-09 | Must | 3 | 1 |
| 2 | Page template: header, navigation, sections, footer | FR-01, FR-03…FR-07, FR-11 | Must | 5 | 1 |
| 3 | Base visual design, typography, responsive layout | NFR-01, NFR-06 | Must | 5 | 1 |
| 4 | Language switcher that keeps the section + root language detection | FR-02 | Must | 3 | 1 |
| 5 | Contact form with validation and mailto hand-off | FR-08 | Must | 3 | 2 |
| 6 | Privacy statement in footer | FR-09 | Must | 1 | 1 |
| 7 | Complete and review Kazakh and Russian translations | FR-02, NFR-09 | Must | 3 | 2 |
| 8 | Light/dark theme with remembered choice | FR-10 | Should | 2 | 2 |
| 9 | Accessibility pass: skip link, focus, contrast, ARIA for menu | NFR-03 | Must | 2 | 2 |
| 10 | Security headers, HTTPS redirect, 404 page (.htaccess) | NFR-05, FR-12 | Must | 2 | 2 |
| 11 | Automated checks (build, links, contrast, HTML) + manual tests | NFR-03, NFR-06 | Must | 3 | 2 |
| 12 | Deployment to InfinityFree and online verification | NFR-05, AC-18, AC-19 | Must | 2 | 2 |
| 13 | Subtle reveal animations respecting `prefers-reduced-motion` | Enhancement | Could | 1 | 2 |
| — | Login with private gallery | — | Won't (this release) | — | — |

Estimates are in story points (1 = about one hour).

### Iterations

| Iteration | Dates | Goal | Backlog items |
|---|---|---|---|
| Iteration 1 | 2026-11-28 | Requirements, design and a working local prototype in three languages | 1, 2, 3, 4, 6 |
| Iteration 2 | 2026-11-28 – 2026-12-06 | Complete content, quality, testing, review fixes and public launch | 5, 7, 8, 9, 10, 11, 12, 13 |

## Changes between iterations

No teacher supervision checkpoints were held during the project (see `08_checkpoints.md`). Changes below come from the AI planning review, the owner's own review and testing.

### Changes after the planning review (iteration 1)
| Date | Change | Reason |
|---|---|---|
| 2026-11-28 | AC-04 changed: the root page is a language chooser; automatic redirect only for a saved choice, not by browser language. | Many browsers in Kazakhstan are set to Russian, so detecting the browser language would hide the Kazakh version from Kazakh speakers. |
| 2026-11-28 | NFR-04 and AC-17 reworded: "the site's own code sets no cookies"; the privacy statement names InfinityFree's `__test` cookie. | InfinityFree places an anti-bot JavaScript/cookie check in front of every free site; it cannot be disabled. |
| 2026-11-28 | NFR-08: the no-JavaScript check is run on a local build. | The same host check needs JavaScript on the first visit. |
| 2026-11-28 | HTTPS redirect uses the `X-Forwarded-Proto` header. | TLS ends at InfinityFree's proxy, so Apache's `%{HTTPS}` is unreliable. |

### Changes during iteration 2
| Date | Change | Reason |
|---|---|---|
| 2026-11-28 | Visual redesign: two-column layout (sticky introduction and navigation on the left, sections on the right), Inter only, dark burgundy theme by default with a light alternative, cursor-following background glow. FR-10 and AC-12 updated (dark theme is the default instead of following the system setting). | Owner review of the first version: the editorial cream/serif design looked generic and did not reflect the owner's taste. |
| 2026-11-28 | Contact form made compact: name and e-mail in one row, no visible form heading or explanatory note. | Owner review: less visual noise; the privacy statement already explains that the form sends nothing to the site. |
| 2026-11-28 | Browser bar colour (`theme-color`) follows the chosen theme; anchored sections no longer show a double line under the sticky header. | Defects found in testing (see `04_testing.md`). |
| 2026-11-28 | Agentic code review: focus outline, 1024 px breakpoint in JS, stricter CSP and URL check, safer build (see `05_ai_review.md`). | Review findings verified in the code. |
| 2026-12-06 | AC-04 changed: the root address shows the full English page instead of a separate language chooser; repository restructured to the course template (`site/` sources, `src/` = files uploaded to htdocs); `data-testid` / `data-section` markers added. | Updated course submission guide (automated checks open the public URL and expect the content and language buttons there). |
