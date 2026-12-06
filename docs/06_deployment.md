# Deployment and launch

## Hosting platforms (all must use HTTPS)
| Platform | Use | URL | HTTPS |
|---|---|---|---|
| InfinityFree (free plan, account `if0_43557647`, free subdomain on `freedev.app`) | Website hosting | https://saltanatkubiyeva.freedev.app | Yes — system-wide certificate for the subdomain; `.app` is HSTS-preloaded; `.htaccess` redirects HTTP → HTTPS and sends HSTS |
| GitHub | Source repository | https://github.com/saltanatkubiyeva/tsis01-24B031855 | Yes |
| claude.ai | Vibe-coding assistant (no hosting) | https://claude.ai | Yes |

No host, domain or subscription was bought.

## Public URL
https://saltanatkubiyeva.freedev.app — `/` (English), `/kk/`, `/ru/`, `/en/`; unknown paths show the localized 404 page.

## Release tag
`v1.0` — created on the final submission commit (`git tag v1.0 && git push origin v1.0`). The full 40-character SHA (`git rev-parse v1.0`) is entered in the submission form.

## Launch date
First deployment: 28 November 2026. Final release deployed: 6 December 2026.

## How the release was uploaded
1. `node scripts/build.mjs` → `src/` (the build checks translations and HTML first).
2. The contents of `src/` (including the hidden `.htaccess`) were zipped and uploaded to `htdocs/` with the InfinityFree **File Manager → Upload & Unzip**, overwriting the previous release.
3. The public URL was checked in all three languages, on desktop and at 375 px (see below).

## Screenshots
Final upload: 2026-12-06 (Upload & Unzip of `src/` into `htdocs`). Checks on the public URL the same day:

- `docs/evidence/t23-deployed-kk.png` — Kazakh page over HTTPS, new favicon and CSS served.
- `docs/evidence/t18-404-deployed.png` — unknown path returns HTTP 404 with the trilingual 404 page.
- `docs/evidence/t19-https-deployed.png` — `http://…/ru/` redirected to `https://…/ru/`; CSP, nosniff, `Referrer-Policy: no-referrer` and HSTS headers present on `/en/`.

## Checks on hosted site
See T-18, T-19, T-22 and T-23 in `docs/tests.csv`.

## Hosting limitations
- **Anti-bot check:** InfinityFree answers the first request with a small JavaScript page that sets a `__test` cookie and redirects (the URL briefly gets `?i=1`). It cannot be turned off on the free plan; it is disclosed in the privacy statement, and it blocks automated tools such as Lighthouse or online validators on the live URL, so those checks were run on a local build.
- **TLS at a proxy:** HTTPS ends at the host's proxy, so `%{HTTPS}` is unreliable; the redirect uses `X-Forwarded-Proto`.
- **No outgoing mail:** PHP `mail()` is disabled, so the contact form hands the message to the visitor's own mail app.
- **Manual uploads:** deployment is by File Manager/FTP only; there is no automatic deployment from GitHub.
- **Free-plan limits:** daily hit and CPU limits and possible short downtime; the source in GitHub is the backup.
