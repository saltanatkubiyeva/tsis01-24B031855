// HTML templates. Every value from the content files goes through esc() or
// safeUrl(); a missing value throws, so a typo in a key fails the build
// instead of printing "undefined" on the page.

export const SECTIONS = ['education', 'courses', 'projects', 'interests', 'plans', 'contact'];
// Navigation includes the first section ("About", id home).
const NAV = ['home', ...SECTIONS];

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
  if (!/^(https:\/\/|\/(?!\/)|#)/.test(s)) throw new Error(`Unsafe or empty URL: "${s}"`);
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
      .join('\n ')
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
    ].join('\n ')
    : '';
  const scriptTags = scripts
    .map((s) => `<script src="${asset(site, s.src)}"${s.defer ? ' defer' : ''}></script>`)
    .join('\n ');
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

<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#1a0d12">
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

// One content section in the right-hand column.
function row(id, title, content) {
  return `
<section id="${id}" class="row" aria-labelledby="${id}-title">
<h2 id="${id}-title" class="row-label">${esc(title)}</h2>
<div class="row-body reveal">${content}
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

const ICON_ARROW = `<svg class="arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M4.5 11.5l7-7M6 4.5h5.5V10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------- page parts ---------- */

// Left column on desktop (sticky), top of the page on mobile.
function header(t, langs) {
  const nav = NAV.map((id) => `<li><a href="#${id}"><span class="nav-line" aria-hidden="true"></span><span class="nav-label">${esc(t.nav[id])}</span></a></li>`).join('\n');
  const langItems = langs
    .map((l) => `<li>${langLink(l, t.meta.lang)}<span aria-hidden="true">${esc(l.meta.short)}</span><span class="visually-hidden">${esc(l.meta.label)}</span></a></li>`)
    .join('\n');

  return `<header class="site-header">
<div class="topbar">
<a class="brand" href="#home" aria-label="${esc(t.ui.home_link)}">${esc(t.hero.name)}</a>
<div class="header-tools">
<nav class="lang-switch" aria-label="${esc(t.ui.lang_label)}">
<ul>
${langItems}
</ul>
</nav>
<button type="button" class="icon-button theme-toggle" data-theme-toggle aria-pressed="false" hidden>
${ICON_THEME}<span class="visually-hidden">${esc(t.ui.theme)}</span>
</button>
<button type="button" class="icon-button menu-toggle" data-menu-toggle aria-expanded="false" aria-controls="site-nav" data-label-open="${esc(t.ui.menu_open)}" data-label-close="${esc(t.ui.menu_close)}" hidden>
${ICON_MENU}<span class="visually-hidden">${esc(t.ui.menu_open)}</span>
</button>
</div>
</div>
<div class="hero-intro">
<h1 class="hero-name">${esc(t.hero.name)}</h1>
<p class="hero-role">${esc(t.hero.eyebrow)}</p>
<p class="hero-tagline">${esc(t.hero.tagline)}</p>
</div>
<nav id="site-nav" class="site-nav" aria-label="${esc(t.ui.nav_label)}">
<ul>
${nav}
</ul>
</nav>
<ul class="socials">
<li>${extLink(t, t.site.github, t.contact.github, '', ICON_ARROW)}</li>
<li>${extLink(t, t.site.linkedin, t.contact.linkedin, '', ICON_ARROW)}</li>
</ul>
</header>`;
}

// "About" — the first section of the right column.
function hero(t) {
  return row('home', t.nav.home, `
<p class="lead">${esc(t.hero.lead)}</p>
<ul class="hero-actions">
<li><a class="button button-primary" href="#projects">${esc(t.hero.cta_projects)}</a></li>
<li><a class="button" href="#contact">${esc(t.hero.cta_contact)}</a></li>
</ul>`);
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
${items.map((i) => `<div class="term"><dt>${esc(i.t)}</dt><dd>${esc(i.d)}</dd></div>`).join('\n ')}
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
<p>${esc(i.d)}</p>
<ul class="tags">${i.meta.split(' · ').map((tag) => `<li>${esc(tag)}</li>`).join('')}</ul>
<p class="entry-link">${extLink(t, i.url, p.link, '', `<span class="visually-hidden">: ${esc(i.t)}</span>${ICON_ARROW}`)}</p>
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
${p.items.map((item) => `<li>${esc(item)}</li>`).join('\n ')}
</ul>`);
}

function field({ id, name, label, type, autocomplete, maxlength, error, textarea }) {
  const common = `id="${id}" name="${name}" required maxlength="${maxlength}" aria-describedby="${id}-error"`;
  const control = textarea
    ? `<textarea ${common} rows="4"></textarea>`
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
data-msg-summary="${esc(c.err_summary)}" data-msg-ok="${esc(c.ok)}" data-msg-retry="${esc(c.retry)}">
<h3 id="contact-form-title" class="visually-hidden">${esc(c.form_title)}</h3>${field({
    id: 'cf-name', name: 'name', label: c.name, type: 'text', autocomplete: 'name', maxlength: 100, error: c.err_name,
  })}${field({
    id: 'cf-email', name: 'email', label: c.email, type: 'email', autocomplete: 'email', maxlength: 254, error: c.err_email,
  })}${field({
    id: 'cf-message', name: 'message', label: c.message, maxlength: 1500, error: c.err_message, textarea: true,
  })}
<div class="form-actions">
<button type="submit" class="button button-primary">${esc(c.send)}</button>
</div>
<p class="form-status" id="cf-status" role="status" aria-live="polite"></p>
</form>`);
}

function footer(t) {
  const f = t.footer;
  return `<footer class="site-footer">
<h2 class="footer-title" id="privacy-title">${esc(f.privacy_title)}</h2>
<p class="footer-privacy">${esc(f.privacy)}</p>
<p class="footer-meta">© ${esc(t.site.year)} ${esc(f.rights)} <span aria-hidden="true">·</span> ${extLink(t, t.site.source, f.source)}</p>
</footer>`;
}

/* ---------- public renderers ---------- */

export function renderPage(t, langs) {
  const body = `<a class="skip-link" href="#main">${esc(t.ui.skip)}</a>
<div class="spotlight" aria-hidden="true"></div>
<div class="layout">
${header(t, langs)}
<div class="content">
<main id="main" tabindex="-1">${hero(t)}${education(t)}${courses(t)}${projects(t)}${interests(t)}${plans(t)}${contact(t)}
</main>
${footer(t)}
</div>
</div>`;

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
    .join('\n ');
  const choices = langs
    .map((l) => `<li>${langLink(l, null, 'choice')}<span class="choice-label">${esc(l.meta.label)}</span></a></li>`)
    .join('\n ');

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
    .join('\n ');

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
