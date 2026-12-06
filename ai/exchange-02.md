---
id: 2
date: 2026-11-28
tool: Claude (claude.ai web app), conversation "Personal website build plan"
model: Claude Opus 5.5
stage: implementation
---
## Prompt summary
Initial implementation prompt: generate the complete first working version from the agreed decisions, an exact repository map (content JSON, template, zero-dependency build script, CSS, three JS files, .htaccess), constraints (no frameworks/CDNs/inline code, WCAG 2.1 AA, English section ids, e-mail only in a data attribute), a design brief and the full `en.json`. This is the exact initial prompt saved in `docs/evidence/initial-prompt.md`; the first usable output is in `docs/evidence/first-output/`.

## Exact prompt
````text
Thanks — I'm applying most of your review. Decisions: root page is a plain language chooser (JS redirect only if a saved choice exists); custom validation with novalidate; lang/hreflang on switcher links; X-Forwarded-Proto for the HTTPS redirect; privacy statement will mention the host's __test cookie. I'm NOT switching hosts (InfinityFree is mandatory for the assignment) and I'll keep the theme script as a tiny external blocking file in <head> instead of an inline script with a CSP hash.
Now generate the first working version. Repository map (keep exactly this):
- src/content/en.json (below), kk.json, ru.json — same keys
- src/template.mjs — export renderPage(t, langs) and renderNotFound(t, langs); semantic HTML; escape every value
- scripts/build.mjs — zero dependencies; checks that all languages have identical keys and no empty strings (exit 1 otherwise); writes dist/index.html (chooser), dist/404.html, dist/{kk,ru,en}/index.html; copies src/assets and src/.htaccess
- src/assets/css/style.css — design tokens for light + dark ([data-theme]), mobile-first, breakpoint 900px
- src/assets/js/theme-init.js (blocking in head), main.js (menu, theme toggle with aria-pressed, section-aware language links, contact form validation + mailto, reveal on scroll respecting prefers-reduced-motion), root.js (redirect only for saved lang)
- src/.htaccess — HTTPS redirect via X-Forwarded-Proto, CSP default-src 'self' (no inline), nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors 'none', ErrorDocument 404 /404.html, UTF-8, caching
Constraints: no frameworks, no CDNs, no external requests, no inline scripts or style attributes, WCAG 2.1 AA (skip link, visible focus, aria-current on nav, aria-expanded on menu, errors linked with aria-describedby and announced in aria-live). Section ids in English for all languages: home, education, courses, projects, interests, plans, contact. Contact e-mail comes from a constant in build.mjs (CONTACT_EMAIL) and is written into a data attribute of the form — no plain address in the text. Design: light, minimal, elegant, editorial — Lora headings, Inter body, warm off-white background, one muted accent colour, hairline dividers, two-column rows on desktop (small section label left, content right), no cards, no gradients, no shadows, no emoji. Fonts at /assets/fonts/lora.woff and inter-400.woff, inter-500.woff.
en.json:
{"meta":{"lang":"en","label":"English","short":"Eng","title":"Saltanat Kubiyeva — Information Systems student at KBTU","description":"Personal website of Saltanat Kubiyeva, a third-year Information Systems student at Kazakh-British Technical University: education, courses, projects and contact."},"ui":{"skip":"Skip to content","nav_label":"Sections","lang_label":"Language","menu_open":"Open menu","menu_close":"Close menu","theme_to_dark":"Switch to dark theme","theme_to_light":"Switch to light theme","new_tab":"opens in a new tab","home_link":"Saltanat Kubiyeva — home"},"nav":{"education":"Education","courses":"Courses","projects":"Projects","interests":"Interests","plans":"Plans","contact":"Contact"},"hero":{"eyebrow":"Information Systems · KBTU","name":"Saltanat Kubiyeva","lead":"I'm a third-year Information Systems student at Kazakh-British Technical University in Almaty. I enjoy building practical web systems end to end — from the database to the interface — and I'm interested in how software can make everyday processes simpler.","cta_projects":"See projects","cta_contact":"Get in touch"},"education":{"title":"Education","kbtu_name":"Kazakh-British Technical University (KBTU)","kbtu_place":"Almaty","kbtu_period":"2024 — 2028 (expected)","kbtu_detail":"School of Information Technology and Engineering (SITE) · Bachelor's programme in Information Systems · 3rd year. Expected graduation: May 2028.","school_name":"Secondary School No. 36 named after M. B. Ikhsanov","school_place":"Oral (Uralsk)","school_detail":"Secondary education before university."},"courses":{"title":"Courses","intro":"A selection of subjects I have completed at KBTU.","groups":[{"name":"Programming and software","items":[{"t":"Programming Principles I & II","d":"Core programming: control flow, functions, data structures and problem solving, followed by more advanced practice and small applications."},{"t":"Object-Oriented Programming and Design","d":"Classes, inheritance, interfaces and design principles; modelling a system with UML before implementing it."},{"t":"Algorithms and Data Structures","d":"Sorting, searching, trees, graphs and hashing, with analysis of time and memory complexity."},{"t":"Web Development","d":"Building web applications with a front-end framework and a REST API back end, including authentication."}]},{"name":"Systems and data","items":[{"t":"Databases","d":"Relational modelling, ER diagrams, normalisation and SQL queries."},{"t":"Computer Architecture","d":"How a computer works at the hardware level: data representation, processors, memory and instruction execution."},{"t":"IT Infrastructure and Computer Networks","d":"Network models and protocols, addressing and the components of an organisation's IT infrastructure."},{"t":"Business Processes in SAP ERP","d":"How enterprise processes are modelled and supported in an ERP system."}]},{"name":"Foundations and languages","items":[{"t":"Discrete Structures, Calculus, Linear Algebra, Statistics","d":"The mathematical basis for algorithms, data analysis and engineering work."},{"t":"English Advanced (C1) and Professional Kazakh","d":"Academic and professional communication in English and Kazakh."}]}],"now_title":"Currently studying","now":"Software Engineering, Cyber Security Fundamentals, Networks and Security, Basics of Information Systems, Fundamentals of Business for Information Systems, Business English."},"projects":{"title":"Projects","intro":"Course projects with public source code on GitHub.","link":"Source on GitHub","items":[{"t":"DEMEU — volunteer platform","meta":"Python · Flask · SQLite · Course project","d":"A multi-page web information system for volunteering in Kazakhstan. Volunteers find events and apply, organisations publish events and confirm volunteer hours, and an administrator verifies organisations. Role-based access, password hashing, automated tests, and an interface in Kazakh, Russian and English.","url":"https://github.com/saltanatkubiyeva/volunteer-platform"},{"t":"Synapse Portal — university management system","meta":"Java · Object-oriented design · Course project","d":"A university management system designed with object-oriented principles, with UML diagrams documenting the model.","url":"https://github.com/saltanatkubiyeva/synapse-portal"},{"t":"Inflow — recruitment tracker","meta":"Angular · Django REST Framework · JWT · Team project, Web Development course","d":"A web application that helps HR managers track candidates, vacancies, interviews and feedback in one place, with a dashboard and per-user data access.","url":"https://github.com/saltanatkubiyeva/inflow"},{"t":"This website","meta":"HTML · CSS · JavaScript · Node.js build script","d":"A trilingual personal website built as a Software Engineering assignment: requirements, design, tests and deployment documented in the repository.","url":"https://github.com/saltanatkubiyeva/personal-website"}]},"interests":{"title":"Interests","items":[{"t":"Languages","d":"I speak Kazakh, Russian and English and enjoy learning other foreign languages."},{"t":"Films, books and music","d":"Stories in any form — they are also a good way to practise languages."},{"t":"Hiking","d":"Walking in the mountains is how I rest and clear my head."},{"t":"Programming","d":"Beyond coursework, I like experimenting with small projects and new tools."}],"activities_title":"Beyond the classroom","activities":"My main activity outside lectures is building projects: most of my course work is published on GitHub, and I use these projects to practise working with real requirements, documentation and version control."},"plans":{"title":"Plans","lead":"I expect to graduate in May 2028.","items":["Keep growing as a specialist in the IT field.","Gain international experience.","Build a successful career.","Launch my own innovative projects in the future."]},"contact":{"title":"Contact","intro":"The best way to reach me is LinkedIn or the form below.","github":"GitHub","linkedin":"LinkedIn","form_title":"Write a message","name":"Your name","email":"Your e-mail","message":"Message","send":"Open in mail app","note":"The form does not send anything to this website. After checking the fields it opens your own mail app with the message ready to send.","subject":"Message from your website","err_name":"Please enter your name.","err_email":"Please enter a valid e-mail address, for example name@example.com.","err_message":"Please write a message of at least 10 characters.","err_summary":"Please correct the highlighted fields.","ok":"Your mail app should open now. If it doesn't, please contact me on LinkedIn."},"footer":{"privacy_title":"Privacy","privacy":"This site uses no cookies, analytics or trackers and loads nothing from other servers. Your theme and language choice are saved only in your browser. The contact form sends nothing to this site.","source":"Source code","rights":"Saltanat Kubiyeva"},"notfound":{"title":"Page not found","text":"This page doesn't exist. Choose a language to go to the home page:"}}
Reply with every file as a separate code block (not an artifact), complete, no placeholders. Skip kk.json and ru.json — I'll write the translations myself.
````

## Complete response
_Complete response copied with the "Copy" button of the message in claude.ai (Markdown, unchanged). Tool activity shown in the chat as collapsible steps ("Searched the web", "Created 8 files", "Ran 4 commands") is not part of the copied text; headings inside the response were demoted to level 4 so they do not clash with this file's sections._

I'll write the files, build them with test copies of kk/ru, and check the output before sending.

Now checking the palette contrast before writing the CSS.

All pairs pass AA (text ≥ 4.5, field borders ≥ 3). Writing the CSS.

Now testing: build with temporary kk/ru copies, then failure cases.

Build and validation work. Now rendering in headless Chrome to check layout and JS.

Looks right. One fix: on mobile the tools wrap awkwardly under the name, so I'll lay them out as a deliberate second row. Then I'll test the interactions.

Everything passes; the 404 errors are just the missing font files. The root redirect test was a same-page hash change, so I'll retest it with a real reload:

The first version builds and works in headless Chrome. I built it with temporary copies of en.json standing in for kk.json and ru.json.

**What I checked**
- **Content check:** a missing key, an extra key, a list with a different number of items, or an empty string all stop the build with exit code 1, and every problem is listed.
- **Mobile menu:** the button reports open/closed state and its label changes. Escape closes the menu and puts focus back on the button.
- **Language links keep the section:** after scrolling to Projects they point to `/kk/#projects` etc., and the matching nav link is marked current.
- **Theme toggle:** reports pressed/not pressed and remembers the choice.
- **Contact form:** with empty fields it shows three linked error messages plus a summary and moves focus to the first field. With valid input it opens `mailto:` with Kazakh text intact.
- **Root page:** stays on the chooser when no language is saved. With `kk` saved it goes to `/kk/#plans`.
- **Contrast:** all colour pairs pass AA in both themes (body text 15:1 light and 14.7:1 dark; muted text, accent and errors at least 6:1; field borders at least 3:1).

**Things I changed or decided — please check**
1. **Extra export in `template.mjs`:** I added `renderChooser(langs)` for the root page. `renderNotFound` writes `404.html` in the first language (kk) and adds one short line in Russian and English, each with its own `lang`.
2. **Contact form without JS:** the form has the `hidden` attribute, and `main.js` shows it. Without JS it could only work with the address in `action="mailto:…"`, which you didn't want. GitHub and LinkedIn still work without JS.
3. **Theme button label:** a button using `aria-pressed` needs a fixed name, otherwise a screen reader announces something like "Switch to light theme, pressed". So I always use `ui.theme_to_dark`, and `theme_to_light` is currently unused. I'd change the text of `theme_to_dark` to "Dark theme" in all three languages.
4. **Privacy text in en.json:** your current text says "uses no cookies", which conflicts with your `__test` decision. Here is a replacement for `footer.privacy`. It's the only change I made to en.json:
   ```json
   "privacy": "This site has no analytics or trackers and loads nothing from other servers. The site itself sets no cookies; the hosting provider (InfinityFree) sets one technical security cookie, __test, to filter out bots. Your theme and language choice are saved only in your browser. The contact form sends nothing to this site."
   ```
5. **Settings at the top of `build.mjs`:** `CONTACT_EMAIL` is a placeholder, and the build warns until you change it. `LINKEDIN_URL` and `SITE_URL` are guesses, so replace them with your real profile and subdomain.
6. **Asset links get `?v=<hash>`:** the build adds a content hash to each CSS, JS, font and favicon link. That's why `.htaccess` can cache them for a year without visitors seeing old files.
7. **Long Kazakh/Russian messages:** they get very long once encoded into a `mailto:` link, and some Windows mail clients cut off around 2,000 characters. The message field is capped at 1,500 characters, but a long Cyrillic message may still be truncated there.
8. **`Options -Indexes`:** if InfinityFree answers with a 500 error after upload, delete that line first.

The build also writes `dist/favicon.svg` itself, so you don't need a new source file. I couldn't test the fonts (the woff files aren't here) or the Apache behaviour (`.htaccess`, real 404).

Run it with `node scripts/build.mjs` (Node 18+).

#### src/template.mjs
```js
// HTML templates. Every value from the content files goes through esc() or
// safeUrl(); a missing value throws, so a typo in a key fails the build
// instead of printing "undefined" on the page.

export const SECTIONS = ['education', 'courses', 'projects', 'interests', 'plans', 'contact'];

const OG_LOCALES = { kk: 'kk_KZ', ru: 'ru_RU', en: 'en_US' };

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function esc(value) {
  if (value === undefined || value === null) {
    throw new Error('Template received a missing value (check the content keys).');
  }
  return String(value).replace(/[&<>"']/g, (c) => ENTITIES[c]);
}

function safeUrl(value) {
  const s = String(value ?? '');
  if (!/^(https:\/\/|\/|#)/.test(s)) throw new Error(`Unsafe or empty URL: "${s}"`);
  return esc(s);
}

function asset(site, file) {
  const version = site.versions[file];
  if (!version) throw new Error(`Unknown asset: ${file}`);
  return `${file}?v=${version}`;
}

/* ---------- shared document shell ---------- */

function documentShell({ site, lang, title, description, canonical, langs, scripts, page, body, noindex }) {
  const alternates = langs && canonical
    ? langs.map((l) => `<link rel="alternate" hreflang="${esc(l.meta.lang)}" href="${safeUrl(`${site.url}/${l.meta.lang}/`)}">`)
        .concat(`<link rel="alternate" hreflang="x-default" href="${safeUrl(`${site.url}/`)}">`)
        .join('\n  ')
    : '';
  const og = canonical
    ? [
        `<meta property="og:type" content="website">`,
        `<meta property="og:title" content="${esc(title)}">`,
        `<meta property="og:description" content="${esc(description)}">`,
        `<meta property="og:url" content="${safeUrl(site.url + canonical)}">`,
        `<meta property="og:locale" content="${esc(OG_LOCALES[lang] ?? lang)}">`,
        ...(langs ?? [])
          .filter((l) => l.meta.lang !== lang)
          .map((l) => `<meta property="og:locale:alternate" content="${esc(OG_LOCALES[l.meta.lang] ?? l.meta.lang)}">`),
      ].join('\n  ')
    : '';
  const scriptTags = scripts
    .map((s) => `<script src="${asset(site, s.src)}"${s.defer ? ' defer' : ''}></script>`)
    .join('\n  ');
  const langList = langs ? ` data-langs="${esc(langs.map((l) => l.meta.lang).join(' '))}"` : '';

  return `<!doctype html>
<html lang="${esc(lang)}" dir="ltr" data-page="${esc(page)}"${langList}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${safeUrl(site.url + canonical)}">`}
  ${alternates}
  ${og}
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#faf7f2" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#171512" media="(prefers-color-scheme: dark)">
  <link rel="icon" href="${asset(site, '/favicon.svg')}" type="image/svg+xml">
  <link rel="preload" href="/assets/fonts/inter-400.woff" as="font" type="font/woff" crossorigin>
  <link rel="stylesheet" href="${asset(site, '/assets/css/style.css')}">
  ${scriptTags}
</head>
<body>
${body}
</body>
</html>
`;
}

/* ---------- small helpers ---------- */

function extLink(t, href, text, className = '', hiddenExtra = '') {
  const cls = className ? ` class="${className}"` : '';
  return `<a${cls} href="${safeUrl(href)}" target="_blank" rel="noopener noreferrer">${esc(text)}${hiddenExtra}<span class="visually-hidden"> (${esc(t.ui.new_tab)})</span></a>`;
}

function row(id, title, content) {
  return `
  <section id="${id}" class="row" aria-labelledby="${id}-title">
    <div class="wrap row-inner reveal">
      <h2 id="${id}-title" class="row-label">${esc(title)}</h2>
      <div class="row-body">${content}
      </div>
    </div>
  </section>`;
}

function langLink(l, currentLang, className = '') {
  const code = esc(l.meta.lang);
  const current = l.meta.lang === currentLang ? ' aria-current="page"' : '';
  const cls = className ? ` class="${className}"` : '';
  return `<a${cls} href="/${code}/" lang="${code}" hreflang="${code}" data-lang-link="${code}"${current}>`;
}

const ICON_MENU = `<svg class="icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path class="icon-open" d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path class="icon-close" d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;

const ICON_THEME = `<svg class="icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>`;

/* ---------- page parts ---------- */

function header(t, langs) {
  const nav = SECTIONS.map((id) => `<li><a href="#${id}">${esc(t.nav[id])}</a></li>`).join('\n          ');
  const langItems = langs
    .map((l) => `<li>${langLink(l, t.meta.lang)}<span aria-hidden="true">${esc(l.meta.short)}</span><span class="visually-hidden">${esc(l.meta.label)}</span></a></li>`)
    .join('\n            ');

  return `<header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="#home" aria-label="${esc(t.ui.home_link)}">${esc(t.hero.name)}</a>
      <div class="header-tools">
        <nav class="lang-switch" aria-label="${esc(t.ui.lang_label)}">
          <ul>
            ${langItems}
          </ul>
        </nav>
        <button type="button" class="icon-button theme-toggle" data-theme-toggle aria-pressed="false" hidden>
          ${ICON_THEME}<span class="visually-hidden">${esc(t.ui.theme_to_dark)}</span>
        </button>
        <button type="button" class="icon-button menu-toggle" data-menu-toggle aria-expanded="false" aria-controls="site-nav" data-label-open="${esc(t.ui.menu_open)}" data-label-close="${esc(t.ui.menu_close)}" hidden>
          ${ICON_MENU}<span class="visually-hidden">${esc(t.ui.menu_open)}</span>
        </button>
      </div>
      <nav id="site-nav" class="site-nav" aria-label="${esc(t.ui.nav_label)}">
        <ul>
          ${nav}
        </ul>
      </nav>
    </div>
  </header>`;
}

function hero(t) {
  return `
  <section id="home" class="hero" aria-labelledby="home-title">
    <div class="wrap">
      <p class="eyebrow">${esc(t.hero.eyebrow)}</p>
      <h1 id="home-title" class="hero-name">${esc(t.hero.name)}</h1>
      <p class="hero-lead">${esc(t.hero.lead)}</p>
      <ul class="hero-actions">
        <li><a class="button button-primary" href="#projects">${esc(t.hero.cta_projects)}</a></li>
        <li><a class="button" href="#contact">${esc(t.hero.cta_contact)}</a></li>
      </ul>
    </div>
  </section>`;
}

function education(t) {
  const e = t.education;
  return row('education', e.title, `
        <ol class="entries">
          <li class="entry">
            <h3 class="entry-title">${esc(e.kbtu_name)}</h3>
            <p class="entry-meta">${esc(e.kbtu_place)} · ${esc(e.kbtu_period)}</p>
            <p>${esc(e.kbtu_detail)}</p>
          </li>
          <li class="entry">
            <h3 class="entry-title">${esc(e.school_name)}</h3>
            <p class="entry-meta">${esc(e.school_place)}</p>
            <p>${esc(e.school_detail)}</p>
          </li>
        </ol>`);
}

function termList(items) {
  return `<dl class="term-list">
          ${items.map((i) => `<div class="term"><dt>${esc(i.t)}</dt><dd>${esc(i.d)}</dd></div>`).join('\n          ')}
        </dl>`;
}

function courses(t) {
  const c = t.courses;
  const groups = c.groups
    .map((g) => `
        <h3 class="group-title">${esc(g.name)}</h3>
        ${termList(g.items)}`)
    .join('');
  return row('courses', c.title, `
        <p class="intro">${esc(c.intro)}</p>${groups}
        <h3 class="group-title">${esc(c.now_title)}</h3>
        <p>${esc(c.now)}</p>`);
}

function projects(t) {
  const p = t.projects;
  const items = p.items
    .map((i) => `
          <li class="entry">
            <h3 class="entry-title">${esc(i.t)}</h3>
            <p class="entry-meta">${esc(i.meta)}</p>
            <p>${esc(i.d)}</p>
            <p class="entry-link">${extLink(t, i.url, p.link, '', `<span class="visually-hidden">: ${esc(i.t)}</span>`)}</p>
          </li>`)
    .join('');
  return row('projects', p.title, `
        <p class="intro">${esc(p.intro)}</p>
        <ol class="entries">${items}
        </ol>`);
}

function interests(t) {
  const i = t.interests;
  return row('interests', i.title, `
        ${termList(i.items)}
        <h3 class="group-title">${esc(i.activities_title)}</h3>
        <p>${esc(i.activities)}</p>`);
}

function plans(t) {
  const p = t.plans;
  return row('plans', p.title, `
        <p class="intro">${esc(p.lead)}</p>
        <ul class="plan-list">
          ${p.items.map((item) => `<li>${esc(item)}</li>`).join('\n          ')}
        </ul>`);
}

function field({ id, name, label, type, autocomplete, maxlength, error, textarea }) {
  const common = `id="${id}" name="${name}" required maxlength="${maxlength}" aria-describedby="${id}-error"`;
  const control = textarea
    ? `<textarea ${common} rows="6"></textarea>`
    : `<input ${common} type="${type}" autocomplete="${autocomplete}" spellcheck="false">`;
  return `
          <div class="field">
            <label for="${id}">${esc(label)}</label>
            ${control}
            <p class="field-error" id="${id}-error" data-message="${esc(error)}"></p>
          </div>`;
}

function contact(t) {
  const c = t.contact;
  const s = t.site;
  return row('contact', c.title, `
        <p class="intro">${esc(c.intro)}</p>
        <ul class="contact-links">
          <li>${extLink(t, s.github, c.github)}</li>
          <li>${extLink(t, s.linkedin, c.linkedin)}</li>
        </ul>
        <form id="contact-form" class="contact-form" novalidate hidden aria-labelledby="contact-form-title"
          data-email="${esc(s.email)}" data-subject="${esc(c.subject)}"
          data-msg-summary="${esc(c.err_summary)}" data-msg-ok="${esc(c.ok)}">
          <h3 id="contact-form-title" class="group-title">${esc(c.form_title)}</h3>${field({
            id: 'cf-name', name: 'name', label: c.name, type: 'text', autocomplete: 'name', maxlength: 100, error: c.err_name,
          })}${field({
            id: 'cf-email', name: 'email', label: c.email, type: 'email', autocomplete: 'email', maxlength: 254, error: c.err_email,
          })}${field({
            id: 'cf-message', name: 'message', label: c.message, maxlength: 1500, error: c.err_message, textarea: true,
          })}
          <p class="form-note" id="cf-note">${esc(c.note)}</p>
          <button type="submit" class="button button-primary" aria-describedby="cf-note">${esc(c.send)}</button>
          <p class="form-status" id="cf-status" role="status" aria-live="polite"></p>
        </form>`);
}

function footer(t) {
  const f = t.footer;
  return `<footer class="site-footer">
    <div class="wrap row-inner">
      <h2 class="row-label" id="privacy-title">${esc(f.privacy_title)}</h2>
      <div class="row-body">
        <p class="footer-privacy">${esc(f.privacy)}</p>
        <p class="footer-meta">© ${esc(t.site.year)} ${esc(f.rights)} <span aria-hidden="true">·</span> ${extLink(t, t.site.source, f.source)}</p>
      </div>
    </div>
  </footer>`;
}

/* ---------- public renderers ---------- */

export function renderPage(t, langs) {
  const body = `<a class="skip-link" href="#main">${esc(t.ui.skip)}</a>
  ${header(t, langs)}
  <main id="main" tabindex="-1">${hero(t)}${education(t)}${courses(t)}${projects(t)}${interests(t)}${plans(t)}${contact(t)}
  </main>
  ${footer(t)}`;

  return documentShell({
    site: t.site,
    lang: t.meta.lang,
    title: t.meta.title,
    description: t.meta.description,
    canonical: `/${t.meta.lang}/`,
    langs,
    scripts: [{ src: '/assets/js/theme-init.js' }, { src: '/assets/js/main.js', defer: true }],
    page: 'home',
    body,
  });
}

// Shown for any unknown URL. Written in t's language, with a short
// note and a home link for every language.
export function renderNotFound(t, langs) {
  const notes = langs
    .filter((l) => l.meta.lang !== t.meta.lang)
    .map((l) => `<p lang="${esc(l.meta.lang)}">${esc(l.notfound.title)}. ${esc(l.notfound.text)}</p>`)
    .join('\n        ');
  const choices = langs
    .map((l) => `<li>${langLink(l, null, 'choice')}<span class="choice-label">${esc(l.meta.label)}</span></a></li>`)
    .join('\n          ');

  const body = `<main id="main" class="standalone">
    <div class="wrap standalone-inner">
      <p class="eyebrow">404</p>
      <h1 class="standalone-title">${esc(t.notfound.title)}</h1>
      <div class="standalone-text">
        <p>${esc(t.notfound.text)}</p>
        ${notes}
      </div>
      <ul class="choices">
          ${choices}
      </ul>
    </div>
  </main>`;

  return documentShell({
    site: t.site,
    lang: t.meta.lang,
    title: `${t.notfound.title} — ${t.hero.name}`,
    description: t.notfound.text,
    canonical: null,
    langs: null,
    scripts: [{ src: '/assets/js/theme-init.js' }, { src: '/assets/js/root.js' }],
    page: 'notfound',
    body,
    noindex: true,
  });
}

// Root language chooser. The first language in `langs` is used for the
// document language; every choice carries its own lang attribute.
export function renderChooser(langs) {
  const first = langs[0];
  const choices = langs
    .map((l) => `<li>${langLink(l, null, 'choice')}<span class="choice-label">${esc(l.meta.label)}</span><span class="choice-note">${esc(l.hero.eyebrow)}</span></a></li>`)
    .join('\n          ');

  const body = `<main id="main" class="standalone">
    <div class="wrap standalone-inner">
      <h1 class="standalone-title">${esc(first.hero.name)}</h1>
      <nav aria-label="${esc(langs.map((l) => l.ui.lang_label).join(' / '))}">
        <ul class="choices">
          ${choices}
        </ul>
      </nav>
    </div>
  </main>`;

  return documentShell({
    site: first.site,
    lang: first.meta.lang,
    title: first.meta.title,
    description: first.meta.description,
    canonical: '/',
    langs,
    scripts: [{ src: '/assets/js/theme-init.js' }, { src: '/assets/js/root.js' }],
    page: 'chooser',
    body,
  });
}
```

#### scripts/build.mjs
```js
#!/usr/bin/env node
// Zero-dependency build: src/ -> dist/. Run with `node scripts/build.mjs` (Node 18+).

import { readFile, writeFile, mkdir, rm, readdir, copyFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPage, renderNotFound, renderChooser } from '../src/template.mjs';

/* ---------- configuration: check before deploying ---------- */

const CONTACT_EMAIL = 'saltanat.kubiyeva@example.com';
const SITE_URL = 'https://saltanat-kubiyeva.infinityfreeapp.com'; // no trailing slash
const GITHUB_URL = 'https://github.com/saltanatkubiyeva';
const LINKEDIN_URL = 'https://www.linkedin.com/in/saltanatkubiyeva';
const SOURCE_URL = 'https://github.com/saltanatkubiyeva/personal-website';

const LANGS = ['kk', 'ru', 'en']; // order = order in switchers; first = language of / and /404.html
const REFERENCE_LANG = 'en'; // other files are compared against this one
const FONTS = ['lora.woff', 'inter-400.woff', 'inter-500.woff'];

/* ---------- paths ---------- */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#8a4a2e"/><text x="16" y="22.5" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="19" fill="#faf7f2">S</text></svg>\n`;

/* ---------- helpers ---------- */

const errors = [];
const warnings = [];

function fail(message) {
  errors.push(message);
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function copyDir(from, to) {
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) await copyDir(src, dest);
    else if (entry.isFile()) await copyFile(src, dest);
  }
}

async function listFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listFiles(full)));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function shortHash(buffer) {
  return createHash('sha256').update(buffer).digest('hex').slice(0, 10);
}

// Flattens a content object into "path -> type" (arrays also record length),
// e.g. "courses.groups[0].items[2].t" -> "string".
function shapeOf(value, prefix = '', out = new Map()) {
  if (Array.isArray(value)) {
    out.set(prefix, `array(${value.length})`);
    value.forEach((v, i) => shapeOf(v, `${prefix}[${i}]`, out));
  } else if (value !== null && typeof value === 'object') {
    if (prefix) out.set(prefix, 'object');
    for (const [key, v] of Object.entries(value)) shapeOf(v, prefix ? `${prefix}.${key}` : key, out);
  } else {
    out.set(prefix, value === null ? 'null' : typeof value);
  }
  return out;
}

function checkEmptyStrings(code, value, prefix = '') {
  if (typeof value === 'string') {
    if (value.trim() === '') fail(`${code}.json: empty string at "${prefix}"`);
  } else if (Array.isArray(value)) {
    if (value.length === 0) fail(`${code}.json: empty array at "${prefix}"`);
    value.forEach((v, i) => checkEmptyStrings(code, v, `${prefix}[${i}]`));
  } else if (value !== null && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) checkEmptyStrings(code, v, prefix ? `${prefix}.${key}` : key);
  } else {
    fail(`${code}.json: "${prefix}" must be a string, found ${value === null ? 'null' : typeof value}`);
  }
}

/* ---------- 1. load and validate content ---------- */

async function loadContent() {
  const content = {};
  for (const code of LANGS) {
    const file = path.join(SRC, 'content', `${code}.json`);
    let raw;
    try {
      raw = await readFile(file, 'utf8');
    } catch {
      fail(`Missing content file: src/content/${code}.json`);
      continue;
    }
    if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1); // tolerate a UTF-8 BOM
    try {
      content[code] = JSON.parse(raw);
    } catch (err) {
      fail(`src/content/${code}.json is not valid JSON: ${err.message}`);
    }
  }
  if (errors.length) return content;

  const reference = shapeOf(content[REFERENCE_LANG]);
  for (const code of LANGS) {
    checkEmptyStrings(code, content[code]);
    if (content[code].meta?.lang !== code) {
      fail(`${code}.json: meta.lang must be "${code}", found "${content[code].meta?.lang}"`);
    }
    if (code === REFERENCE_LANG) continue;
    const shape = shapeOf(content[code]);
    for (const [key, type] of reference) {
      if (!shape.has(key)) fail(`${code}.json: missing "${key}"`);
      else if (shape.get(key) !== type) fail(`${code}.json: "${key}" is ${shape.get(key)}, expected ${type} (as in ${REFERENCE_LANG}.json)`);
    }
    for (const key of shape.keys()) {
      if (!reference.has(key)) fail(`${code}.json: unexpected key "${key}" (not in ${REFERENCE_LANG}.json)`);
    }
  }
  return content;
}

/* ---------- 2. checks on generated HTML ---------- */

function checkHtml(name, html) {
  if (/\bundefined\b|\[object Object\]/.test(html)) fail(`${name}: contains "undefined" or "[object Object]"`);
  if (/<script(?![^>]*\ssrc=)[^>]*>/i.test(html)) fail(`${name}: inline <script> found`);
  if (/<style[\s>]/i.test(html) || /\sstyle\s*=/i.test(html)) fail(`${name}: inline style found`);
  if (/\son[a-z]+\s*=/i.test(html)) fail(`${name}: inline event handler found`);
  if (/(src|href)="http:/i.test(html)) fail(`${name}: insecure http:// URL found`);
  if (html.includes(CONTACT_EMAIL) && !html.includes(`data-email="${CONTACT_EMAIL}"`)) {
    fail(`${name}: e-mail address appears outside the form's data attribute`);
  }
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) fail(`${name}: duplicate id(s): ${[...new Set(dupes)].join(', ')}`);
}

/* ---------- 3. build ---------- */

async function build() {
  const started = Date.now();
  const content = await loadContent();
  if (errors.length) return;

  if (CONTACT_EMAIL.endsWith('@example.com')) warnings.push('CONTACT_EMAIL is still an example address.');
  if (SITE_URL.endsWith('/')) fail('SITE_URL must not end with "/".');
  for (const font of FONTS) {
    if (!(await exists(path.join(SRC, 'assets', 'fonts', font)))) warnings.push(`Font missing: src/assets/fonts/${font}`);
  }
  if (!(await exists(path.join(SRC, '.htaccess')))) fail('Missing src/.htaccess');
  if (errors.length) return;

  await rm(DIST, { recursive: true, force: true });
  await copyDir(path.join(SRC, 'assets'), path.join(DIST, 'assets'));
  await copyFile(path.join(SRC, '.htaccess'), path.join(DIST, '.htaccess'));
  await writeFile(path.join(DIST, 'favicon.svg'), FAVICON);

  // Version every asset by content hash: /assets/css/style.css?v=1a2b3c4d5e
  const versions = {};
  for (const file of [...(await listFiles(path.join(DIST, 'assets'))), path.join(DIST, 'favicon.svg')]) {
    const urlPath = '/' + path.relative(DIST, file).split(path.sep).join('/');
    versions[urlPath] = shortHash(await readFile(file));
  }

  const site = {
    url: SITE_URL,
    email: CONTACT_EMAIL,
    github: GITHUB_URL,
    linkedin: LINKEDIN_URL,
    source: SOURCE_URL,
    year: new Date().getFullYear(),
    versions,
  };
  const langs = LANGS.map((code) => ({ ...content[code], site }));

  const pages = [
    ['index.html', renderChooser(langs)],
    ['404.html', renderNotFound(langs[0], langs)],
    ...langs.map((t) => [`${t.meta.lang}/index.html`, renderPage(t, langs)]),
  ];

  for (const [name, html] of pages) {
    checkHtml(name, html);
    const dest = path.join(DIST, name);
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, html, 'utf8');
  }
  if (errors.length) return;

  console.log(`Built ${pages.length} pages into dist/ in ${Date.now() - started} ms:`);
  for (const [name] of pages) console.log(`  dist/${name}`);
}

try {
  await build();
} catch (err) {
  fail(err.message);
}

for (const w of warnings) console.warn(`warning: ${w}`);
if (errors.length) {
  console.error(`\nBuild failed with ${errors.length} error(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
```

#### src/assets/css/style.css
```css
/* =========================================================
   Saltanat Kubiyeva — personal site
   Mobile-first. One breakpoint: 900px.
   Contrast (WCAG 2.1 AA) checked for both themes:
   text ≥ 14:1, muted ≥ 6:1, accent ≥ 6:1, field borders ≥ 3:1.
   ========================================================= */

/* ---------- fonts (self-hosted) ---------- */

@font-face {
  font-family: "Lora";
  src: url("../fonts/lora.woff") format("woff");
  font-weight: 400 700;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "Inter";
  src: url("../fonts/inter-400.woff") format("woff");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "Inter";
  src: url("../fonts/inter-500.woff") format("woff");
  font-weight: 500;
  font-style: normal;
  font-display: swap;
}

/* ---------- design tokens ---------- */

:root {
  --font-serif: "Lora", Georgia, "Times New Roman", serif;
  --font-sans: "Inter", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;

  --bg: #faf7f2;
  --field-bg: #fffdf9;
  --text: #1f1c18;
  --muted: #625b51;
  --line: #e3dcd1;
  --field-border: #8f877b;
  --accent: #8a4a2e;
  --on-accent: #faf7f2;
  --error: #a3260f;

  --wrap: 72rem;
  --gutter: 1.25rem;
  --measure: 40rem;
  --row-gap: 3.5rem;

  --step--1: 0.8125rem;
  --step-0: 1.0625rem;
  --step-1: 1.25rem;
  --step-2: 1.5rem;
  --step-hero: clamp(2.5rem, 8vw, 4.5rem);

  --radius: 2px;
  --ease: cubic-bezier(0.2, 0.6, 0.2, 1);

  color-scheme: light;
}

/* Dark: chosen explicitly, or by the system when nothing was chosen. */
:root[data-theme="dark"] {
  --bg: #171512;
  --field-bg: #1e1b17;
  --text: #ece6dc;
  --muted: #aaa194;
  --line: #2f2b26;
  --field-border: #7d7569;
  --accent: #dfa283;
  --on-accent: #171512;
  --error: #ff9d86;
  color-scheme: dark;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
    --bg: #171512;
    --field-bg: #1e1b17;
    --text: #ece6dc;
    --muted: #aaa194;
    --line: #2f2b26;
    --field-border: #7d7569;
    --accent: #dfa283;
    --on-accent: #171512;
    --error: #ff9d86;
    color-scheme: dark;
  }
}

/* ---------- base ---------- */

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-sans);
  font-size: var(--step-0);
  line-height: 1.65;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
}

h1,
h2,
h3 {
  font-family: var(--font-serif);
  font-weight: 500;
  line-height: 1.2;
  margin: 0;
  overflow-wrap: break-word;
}

p,
ul,
ol,
dl,
dd {
  margin: 0;
}

/* Long Kazakh and Russian words must not overflow narrow screens. */
h1,
h2,
h3,
.brand,
.site-nav a,
.button {
  overflow-wrap: anywhere;
}

a {
  color: inherit;
  text-decoration-line: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.2em;
  text-decoration-color: var(--field-border);
  transition: color 0.15s var(--ease), text-decoration-color 0.15s var(--ease);
}

a:hover {
  color: var(--accent);
  text-decoration-color: currentColor;
}

:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
  border-radius: var(--radius);
}

main:focus {
  outline: none;
}

::selection {
  background: var(--accent);
  color: var(--on-accent);
}

[hidden] {
  display: none !important;
}

.visually-hidden {
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

.wrap {
  width: 100%;
  max-width: var(--wrap);
  margin-inline: auto;
  padding-inline: var(--gutter);
}

/* ---------- skip link ---------- */

.skip-link {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 10;
  padding: 0.6rem 1rem;
  background: var(--text);
  color: var(--bg);
  text-decoration: none;
  font-weight: 500;
  transform: translateY(-200%);
}

.skip-link:focus {
  transform: none;
}

.skip-link:hover {
  color: var(--bg);
}

/* ---------- header ---------- */

.site-header {
  border-bottom: 1px solid var(--line);
}

.header-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  padding-block: 1rem;
}

.brand {
  font-family: var(--font-serif);
  font-size: var(--step-1);
  font-weight: 500;
  text-decoration: none;
  line-height: 1.3;
}

.header-tools {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.lang-switch ul {
  display: flex;
  list-style: none;
  padding: 0;
  margin-right: 0.25rem;
}

.lang-switch a {
  display: inline-block;
  min-width: 2.75rem;
  padding: 0.6rem 0.4rem;
  text-align: center;
  font-size: var(--step--1);
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--muted);
  text-decoration: none;
}

.lang-switch a:hover {
  color: var(--accent);
}

.lang-switch a[aria-current="page"] {
  color: var(--text);
  text-decoration: underline;
  text-decoration-color: var(--accent);
  text-decoration-thickness: 2px;
  text-underline-offset: 0.35em;
}

.icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: 0;
  border-radius: var(--radius);
  background: transparent;
  color: var(--text);
  cursor: pointer;
}

.icon-button:hover {
  color: var(--accent);
}

.menu-toggle .icon-close,
.menu-toggle[aria-expanded="true"] .icon-open {
  display: none;
}

.menu-toggle[aria-expanded="true"] .icon-close {
  display: inline;
}

/* Section navigation. Without JavaScript it is always visible. */
.site-nav {
  flex-basis: 100%;
}

.site-nav ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.25rem;
  list-style: none;
  padding: 0;
}

.site-nav a {
  display: inline-block;
  padding-block: 0.5rem;
  font-size: 0.9375rem;
  font-weight: 500;
  text-decoration: none;
}

.site-nav a[aria-current="true"] {
  text-decoration: underline;
  text-decoration-color: var(--accent);
  text-decoration-thickness: 2px;
  text-underline-offset: 0.4em;
}

/* With JavaScript on small screens the nav becomes a disclosure menu. */
@media (max-width: 899.98px) {
  /* Name on the first line; language, theme and menu on a full-width second line. */
  .header-tools {
    flex-basis: 100%;
  }

  .lang-switch {
    margin-right: auto;
    margin-left: -0.4rem;
  }

  .has-menu .site-nav {
    display: none;
  }

  .has-menu.menu-open .site-nav {
    display: block;
    border-top: 1px solid var(--line);
    margin-top: 0.5rem;
  }

  .has-menu.menu-open .site-nav ul {
    flex-direction: column;
    padding-block: 0.5rem;
  }

  .has-menu.menu-open .site-nav a {
    display: block;
    padding-block: 0.7rem;
    font-size: var(--step-0);
  }
}

/* ---------- hero ---------- */

.hero {
  padding-block: 4.5rem 4rem;
}

.eyebrow {
  font-size: var(--step--1);
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--accent);
  margin-bottom: 1.25rem;
}

.hero-name {
  font-size: var(--step-hero);
  line-height: 1.05;
  letter-spacing: -0.01em;
  max-width: 14ch;
}

.hero-lead {
  max-width: var(--measure);
  margin-top: 1.75rem;
  font-size: var(--step-1);
  line-height: 1.6;
  color: var(--muted);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  list-style: none;
  padding: 0;
  margin-top: 2.25rem;
}

/* ---------- buttons ---------- */

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.75rem;
  padding: 0.65rem 1.25rem;
  border: 1px solid var(--text);
  border-radius: var(--radius);
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 0.9375rem;
  font-weight: 500;
  line-height: 1.3;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.15s var(--ease), color 0.15s var(--ease), border-color 0.15s var(--ease);
}

.button:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.button-primary {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--on-accent);
}

.button-primary:hover {
  background: transparent;
  color: var(--accent);
}

/* ---------- section rows ---------- */

.row {
  border-top: 1px solid var(--line);
}

.row-inner {
  display: grid;
  gap: 1.5rem;
  padding-block: var(--row-gap);
}

.row-label {
  font-family: var(--font-sans);
  font-size: var(--step--1);
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
  line-height: 1.5;
}

.row-body {
  max-width: var(--measure);
}

.row-body > * + * {
  margin-top: 1.25rem;
}

.intro {
  font-size: var(--step-1);
  line-height: 1.55;
}

.group-title {
  font-size: var(--step-2);
  padding-top: 1.25rem;
}

.row-body > .group-title + * {
  margin-top: 0.75rem;
}

/* entries: education, projects */

.entries {
  list-style: none;
  padding: 0;
}

.entry {
  padding-block: 1.75rem;
  border-top: 1px solid var(--line);
}

.entry:first-child {
  border-top: 0;
  padding-top: 0.25rem;
}

.entry:last-child {
  padding-bottom: 0;
}

.entry > * + * {
  margin-top: 0.5rem;
}

.entry-title {
  font-size: var(--step-2);
}

.entry-meta {
  font-size: 0.9375rem;
  color: var(--muted);
}

.entry-link a {
  font-weight: 500;
  font-size: 0.9375rem;
}

/* term lists: courses, interests */

.term-list {
  border-bottom: 1px solid var(--line);
}

.term {
  padding-block: 1rem;
  border-top: 1px solid var(--line);
}

.term dt {
  font-weight: 500;
}

.term dd {
  margin-top: 0.25rem;
  color: var(--muted);
}

/* plans */

.plan-list {
  padding-left: 1.25rem;
}

.plan-list li + li {
  margin-top: 0.5rem;
}

.plan-list li::marker {
  color: var(--accent);
}

/* ---------- contact ---------- */

.contact-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 2rem;
  list-style: none;
  padding: 0;
}

.contact-links a {
  display: inline-block;
  padding-block: 0.4rem;
  font-family: var(--font-serif);
  font-size: var(--step-2);
}

.contact-form > * + * {
  margin-top: 1.25rem;
}

.field label {
  display: block;
  margin-bottom: 0.4rem;
  font-size: 0.9375rem;
  font-weight: 500;
}

.field input,
.field textarea {
  display: block;
  width: 100%;
  padding: 0.7rem 0.8rem;
  border: 1px solid var(--field-border);
  border-radius: var(--radius);
  background: var(--field-bg);
  color: var(--text);
  font: inherit;
  font-size: 1rem; /* ≥16px prevents zoom on iOS */
  line-height: 1.5;
}

.field textarea {
  min-height: 9rem;
  resize: vertical;
}

.field input:focus-visible,
.field textarea:focus-visible {
  outline-offset: 1px;
}

.field [aria-invalid="true"] {
  border-color: var(--error);
  border-width: 2px;
  padding: calc(0.7rem - 1px) calc(0.8rem - 1px);
}

.field-error {
  margin-top: 0.4rem;
  font-size: 0.9375rem;
  color: var(--error);
}

.field-error:empty {
  display: none;
}

.form-note {
  font-size: 0.9375rem;
  color: var(--muted);
}

.form-status {
  font-weight: 500;
}

.form-status:empty {
  display: none;
}

.form-status.is-error {
  color: var(--error);
}

/* ---------- footer ---------- */

.site-footer {
  border-top: 1px solid var(--line);
}

.site-footer .row-body {
  font-size: 0.9375rem;
  color: var(--muted);
}

.footer-meta a {
  color: var(--text);
}

/* ---------- chooser and 404 ---------- */

.standalone {
  min-height: 100vh;
  display: flex;
  align-items: center;
}

.standalone-inner {
  padding-block: 4rem;
}

.standalone-title {
  font-size: var(--step-hero);
  line-height: 1.05;
  max-width: 14ch;
}

.standalone-text {
  max-width: var(--measure);
  margin-top: 1.5rem;
  color: var(--muted);
}

.standalone-text p + p {
  margin-top: 0.75rem;
}

.choices {
  list-style: none;
  padding: 0;
  margin-top: 2.5rem;
  max-width: 32rem;
  border-bottom: 1px solid var(--line);
}

.choice {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 1rem;
  padding-block: 1.1rem;
  border-top: 1px solid var(--line);
  text-decoration: none;
}

.choice-label {
  font-family: var(--font-serif);
  font-size: var(--step-2);
}

.choice-note {
  font-size: var(--step--1);
  letter-spacing: 0.04em;
  color: var(--muted);
}

.choice:hover .choice-label {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.2em;
}

/* ---------- reveal on scroll (only when main.js enables it) ---------- */

.reveal-ready .reveal {
  opacity: 0;
  transform: translateY(0.75rem);
  transition: opacity 0.6s var(--ease), transform 0.6s var(--ease);
}

.reveal-ready .reveal.is-visible {
  opacity: 1;
  transform: none;
}

@media (prefers-reduced-motion: no-preference) {
  html {
    scroll-behavior: smooth;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }

  .reveal-ready .reveal {
    opacity: 1;
    transform: none;
  }
}

/* ---------- desktop ---------- */

@media (min-width: 900px) {
  :root {
    --gutter: 2.5rem;
    --row-gap: 5.5rem;
  }

  .header-inner {
    padding-block: 1.25rem 0.25rem;
  }

  .menu-toggle {
    display: none !important;
  }

  .site-nav ul {
    gap: 0 2rem;
  }

  .hero {
    padding-block: 7rem 6rem;
  }

  .row-inner {
    grid-template-columns: minmax(10rem, 15rem) minmax(0, 1fr);
    gap: 3rem;
  }

  .row-label {
    padding-top: 0.35rem;
  }

  .standalone-inner {
    padding-block: 6rem;
  }
}

/* ---------- print ---------- */

@media print {
  .site-header,
  .skip-link,
  .contact-form,
  .hero-actions {
    display: none !important;
  }

  .reveal-ready .reveal {
    opacity: 1;
    transform: none;
  }

  body {
    background: #fff;
    color: #000;
  }
}
```

#### src/assets/js/theme-init.js
```js
/* Loaded as a blocking script in <head> so the saved theme is applied
   before the first paint (no flash). Without JavaScript the CSS follows
   prefers-color-scheme on its own. */
(function () {
  var root = document.documentElement;
  var saved = null;
  try {
    saved = localStorage.getItem('theme');
  } catch (e) {
    /* storage blocked: fall back to the system setting */
  }
  if (saved === 'dark' || saved === 'light') {
    root.setAttribute('data-theme', saved);
  } else if (window.matchMedia) {
    root.setAttribute('data-theme', window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
})();
```

#### src/assets/js/main.js
```js
/* Progressive enhancement for the language pages.
   Everything here is optional: without JavaScript the page is complete,
   except the contact form, which stays hidden (GitHub and LinkedIn remain). */
(function () {
  'use strict';

  var root = document.documentElement;

  function store(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* storage blocked */
    }
  }

  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function onMediaChange(query, handler) {
    if (query.addEventListener) query.addEventListener('change', handler);
    else if (query.addListener) query.addListener(handler);
  }

  /* ---------- theme toggle ---------- */

  function initTheme() {
    var button = document.querySelector('[data-theme-toggle]');
    if (!button || !window.matchMedia) return;
    var systemDark = window.matchMedia('(prefers-color-scheme: dark)');

    function apply(theme) {
      root.setAttribute('data-theme', theme);
      button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }

    apply(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    button.hidden = false;

    button.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next);
      store('theme', next);
    });

    // Follow the system setting until the visitor makes a choice.
    onMediaChange(systemDark, function (event) {
      if (!read('theme')) apply(event.matches ? 'dark' : 'light');
    });
  }

  /* ---------- mobile menu ---------- */

  function initMenu() {
    var header = document.querySelector('.site-header');
    var button = document.querySelector('[data-menu-toggle]');
    var nav = document.getElementById('site-nav');
    if (!header || !button || !nav) return;
    var label = button.querySelector('.visually-hidden');
    var wide = window.matchMedia('(min-width: 900px)');

    function isOpen() {
      return button.getAttribute('aria-expanded') === 'true';
    }

    function setOpen(open) {
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      header.classList.toggle('menu-open', open);
      label.textContent = open ? button.getAttribute('data-label-close') : button.getAttribute('data-label-open');
    }

    header.classList.add('has-menu');
    button.hidden = false;
    setOpen(false);

    button.addEventListener('click', function () {
      setOpen(!isOpen());
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen()) {
        setOpen(false);
        button.focus();
      }
    });

    onMediaChange(wide, function () {
      if (wide.matches) setOpen(false);
    });
  }

  /* ---------- current section: nav aria-current + language links ---------- */

  function initSections() {
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('#site-nav a[href^="#"]'));
    var langLinks = Array.prototype.slice.call(document.querySelectorAll('[data-lang-link]'));
    var ids = ['home'].concat(navLinks.map(function (a) { return a.hash.slice(1); }));
    var sections = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);

    function setCurrent(id) {
      if (ids.indexOf(id) === -1) return;
      navLinks.forEach(function (a) {
        if (a.hash === '#' + id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      langLinks.forEach(function (a) {
        var base = '/' + a.getAttribute('data-lang-link') + '/';
        a.setAttribute('href', id === 'home' ? base : base + '#' + id);
      });
    }

    langLinks.forEach(function (a) {
      a.addEventListener('click', function () {
        store('lang', a.getAttribute('data-lang-link'));
      });
    });

    window.addEventListener('hashchange', function () {
      setCurrent(window.location.hash.slice(1));
    });

    if (window.location.hash) setCurrent(window.location.hash.slice(1));

    if (!('IntersectionObserver' in window)) return;

    // A section is "current" while it crosses a thin line 30% down the viewport.
    var visible = {};
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible[entry.target.id] = entry.isIntersecting;
      });
      for (var i = sections.length - 1; i >= 0; i--) {
        if (visible[sections[i].id]) {
          setCurrent(sections[i].id);
          return;
        }
      }
    }, { rootMargin: '-30% 0px -69% 0px' });

    sections.forEach(function (section) { observer.observe(section); });
  }

  /* ---------- reveal on scroll ---------- */

  function initReveal() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;

    var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    var viewport = window.innerHeight || document.documentElement.clientHeight;

    // Anything already on screen stays visible, so nothing blinks on load.
    items.forEach(function (el) {
      if (el.getBoundingClientRect().top < viewport) el.classList.add('is-visible');
    });
    root.classList.add('reveal-ready');

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    items.forEach(function (el) {
      if (!el.classList.contains('is-visible')) observer.observe(el);
    });
  }

  /* ---------- contact form: validation + mailto ---------- */

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function initContact() {
    var form = document.getElementById('contact-form');
    if (!form) return;
    var status = document.getElementById('cf-status');
    var rules = {
      name: function (v) { return v.trim().length > 0; },
      email: function (v) { return EMAIL_RE.test(v.trim()); },
      message: function (v) { return v.trim().length >= 10; }
    };
    var order = ['name', 'email', 'message'];
    var attempted = false;

    function check(name) {
      var input = form.elements[name];
      var error = document.getElementById(input.id + '-error');
      var ok = rules[name](input.value);
      if (ok) {
        input.removeAttribute('aria-invalid');
        error.textContent = '';
      } else {
        input.setAttribute('aria-invalid', 'true');
        error.textContent = error.getAttribute('data-message');
      }
      return ok;
    }

    function announce(text, isError) {
      status.textContent = '';
      status.classList.toggle('is-error', !!isError);
      // Clear first, then set after a tick, so repeated messages are re-announced.
      window.setTimeout(function () { status.textContent = text; }, 100);
    }

    form.hidden = false;

    order.forEach(function (name) {
      form.elements[name].addEventListener('input', function () {
        if (attempted) check(name);
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      attempted = true;
      var invalid = order.filter(function (name) { return !check(name); });

      if (invalid.length) {
        announce(form.getAttribute('data-msg-summary'), true);
        form.elements[invalid[0]].focus();
        return;
      }

      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();
      var body = message + '\r\n\r\n— ' + name + '\r\n' + email;
      var href = 'mailto:' + form.getAttribute('data-email') +
        '?subject=' + encodeURIComponent(form.getAttribute('data-subject')) +
        '&body=' + encodeURIComponent(body);

      announce(form.getAttribute('data-msg-ok'), false);
      window.location.href = href;
    });
  }

  initTheme();
  initMenu();
  initSections();
  initReveal();
  initContact();
})();
```

#### src/assets/js/root.js
```js
/* Root chooser and 404 page.
   - Remembers the language a visitor picks.
   - On the chooser only: if a language was saved earlier, go there directly.
   Loaded as a blocking script in <head> so the redirect happens before paint. */
(function () {
  var root = document.documentElement;
  var langs = (root.getAttribute('data-langs') || 'kk ru en').split(' ');

  function readLang() {
    try {
      return localStorage.getItem('lang');
    } catch (e) {
      return null;
    }
  }

  function saveLang(code) {
    try {
      localStorage.setItem('lang', code);
    } catch (e) {
      /* storage blocked: nothing to remember */
    }
  }

  if (root.getAttribute('data-page') === 'chooser') {
    var saved = readLang();
    if (saved && langs.indexOf(saved) !== -1) {
      window.location.replace('/' + saved + '/' + window.location.hash);
      return;
    }
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('[data-lang-link]');
    if (link) saveLang(link.getAttribute('data-lang-link'));
  });
})();
```

#### src/.htaccess
```apache
# ------------------------------------------------------------
# Apache config for InfinityFree (copied to dist/.htaccess)
# ------------------------------------------------------------

# ----- basics -----
Options -Indexes
DirectoryIndex index.html
ErrorDocument 404 /404.html

# ----- encoding and types -----
AddDefaultCharset UTF-8
AddCharset UTF-8 .html .css .js .svg .txt
AddType text/css .css
AddType text/javascript .js
AddType image/svg+xml .svg
AddType font/woff .woff
AddType font/woff2 .woff2

# ----- HTTPS redirect -----
# InfinityFree terminates TLS at a proxy, so %{HTTPS} alone is unreliable.
# Redirect only when neither the proxy nor Apache reports HTTPS.
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteCond %{HTTP:X-Forwarded-Proto} !=https
  RewriteCond %{HTTPS} !=on
  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]
</IfModule>

# ----- security headers -----
<IfModule mod_headers.c>
  Header always set Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests"
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "no-referrer"
  Header always set Permissions-Policy "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()"
  Header always set X-Frame-Options "DENY"
  Header always set Cross-Origin-Opener-Policy "same-origin"
  # Only the bare free subdomain has a certificate: no includeSubDomains, no preload.
  Header always set Strict-Transport-Security "max-age=31536000"
</IfModule>

# ----- caching -----
# CSS, JS, fonts and the favicon are linked with ?v=<content hash>,
# so they can be cached for a year. HTML is always revalidated.
<IfModule mod_headers.c>
  <FilesMatch "\.(css|js|woff2?|svg)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\.html$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>

# ----- compression (may already be done by the host's proxy) -----
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/javascript image/svg+xml
</IfModule>

# ----- block hidden files except .well-known -----
<IfModule mod_rewrite.c>
  RewriteRule (^|/)\.(?!well-known/) - [F,L]
</IfModule>
```

**Before deploying:**
- **Fonts:** `lora.woff` and both Inter files must include the Cyrillic Extended range, or the Kazakh letters ә ғ қ ң ө ұ ү һ і will fall back to Georgia/Arial.
- **Lora weights:** `@font-face` declares Lora as weights 400–700, which assumes a variable font. If yours is a single static weight, change it to `font-weight: 500`.

## Output used
- Architecture and most of the code: `build.mjs` (key-parity and empty-string checks, HTML checks, asset hashes), `template.mjs` (escaping with `esc()`/`safeUrl()`, hreflang, semantic sections, accessible form), `main.js` (menu, theme toggle with `aria-pressed`, section-aware language links, form validation with live region, reveal animation), `theme-init.js`, `root.js`, `.htaccess` (X-Forwarded-Proto redirect, CSP, headers, caching).
- Its advice to use a fixed theme button label and to change the privacy text because of the host's `__test` cookie.

## Problems found
- Placeholder contact e-mail and guessed LinkedIn and site URLs (the assistant flagged them itself).
- The visual design (cream background, serif headings, one column) looked generic; the owner rejected it later (exchange 5).
- The root language chooser and `renderChooser()` were later removed when the course guide required content at the public URL.

## Changes made
- Real e-mail, LinkedIn and site URLs set in `scripts/build.mjs`; texts in kk/ru/en written and reviewed by the owner.
- Theme label changed to "Dark theme" / "Тёмная тема" / "Қараңғы тақырып"; privacy text updated in all three languages.
- Header moved into one sticky row (later replaced by the redesign).

## Verification sources
- `node scripts/build.mjs` with the real kk/ru/en files; pages opened in headless Chrome (screenshots `docs/evidence/first-output-screenshot-*.png`).
- First deployment to InfinityFree on 2026-11-28; headers checked with `fetch()` in the browser.
