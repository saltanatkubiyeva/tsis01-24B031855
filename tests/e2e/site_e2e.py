"""Browser end-to-end checks for the built site (src/).

Optional dev tool: needs Python 3 + Playwright and a Chromium/Chrome browser.
    node scripts/build.mjs && node scripts/serve.mjs 8080 &
    python3 tests/e2e/site_e2e.py [base_url] [--chrome /path/to/chrome]
Prints one line per check and exits with 1 if any check fails.
Each check is tagged with the acceptance criterion it verifies.
"""
import asyncio
import sys

from playwright.async_api import async_playwright

BASE = next((a for a in sys.argv[1:] if a.startswith("http")), "http://localhost:8080")
CHROME = sys.argv[sys.argv.index("--chrome") + 1] if "--chrome" in sys.argv else None
LANGS = ["kk", "ru", "en"]
results = []


def check(tag, name, ok, detail=""):
    results.append(ok)
    print(f"{'PASS' if ok else 'FAIL'}  [{tag}] {name}" + (f" — {detail}" if detail and not ok else ""))


async def new_page(browser, width=1280, scheme="light", js=True):
    ctx = await browser.new_context(viewport={"width": width, "height": 800}, color_scheme=scheme,
                                    java_script_enabled=js)
    page = await ctx.new_page()
    page.errors = []
    page.on("pageerror", lambda e: page.errors.append(str(e)))
    page.on("console", lambda m: m.type == "error" and page.errors.append(m.text))
    return ctx, page


async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])

        # AC-01 first screen on desktop
        ctx, page = await new_page(browser, 1280)
        await page.goto(f"{BASE}/en/")
        h1 = await page.locator("h1").bounding_box()
        sw = await page.locator(".lang-switch").bounding_box()
        check("AC-01", "name and language selector visible without scrolling (1280 px)",
              h1 and sw and h1["y"] + h1["height"] < 800 and sw["y"] < 800)
        check("NFR-08", "no console or script errors on /en/", not page.errors, "; ".join(page.errors))
        await ctx.close()

        # AC-02 / NFR-01 no horizontal scrolling on narrow screens, every language
        for width in (320, 375, 768):
            for lang in LANGS:
                ctx, page = await new_page(browser, width)
                await page.goto(f"{BASE}/{lang}/")
                overflow = await page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                check("AC-02", f"/{lang}/ at {width} px has no horizontal scroll", overflow <= 0, f"{overflow}px")
                await ctx.close()

        # AC-03 language switch keeps the section and sets lang
        ctx, page = await new_page(browser, 1280)
        await page.goto(f"{BASE}/en/")
        await page.click("#site-nav a[href='#projects']")
        await page.wait_for_timeout(1200)
        href = await page.get_attribute("[data-lang-link='kk']", "href")
        check("AC-03", "Kazakh link points to the current section", href == "/kk/#projects", href)
        await page.click("[data-lang-link='kk']")
        await page.wait_for_load_state()
        lang_attr = await page.get_attribute("html", "lang")
        check("AC-03", "Kazakh page opens with lang=kk at #projects",
              lang_attr == "kk" and page.url.endswith("/kk/#projects"), f"{lang_attr} {page.url}")

        # AC-04 root remembers the saved choice (saved by the click above)
        await page.goto(f"{BASE}/")
        await page.wait_for_load_state()
        check("AC-04", "root opens the saved language", "/kk/" in page.url, page.url)
        await ctx.close()

        ctx, page = await new_page(browser, 1280)
        await page.goto(f"{BASE}/")
        lang_attr = await page.get_attribute("html", "lang")
        sections = await page.locator("[data-section]").count()
        await page.click("[data-testid='lang-ru']")
        await page.wait_for_load_state()
        check("AC-04", "first visit to / shows the full English page; RU button switches <html lang> to ru",
              lang_attr == "en" and sections == 8 and await page.get_attribute("html", "lang") == "ru",
              f"{lang_attr} {sections}")
        await ctx.close()

        # AC-05 metadata translated
        titles = {}
        for lang in LANGS:
            ctx, page = await new_page(browser)
            await page.goto(f"{BASE}/{lang}/")
            titles[lang] = await page.title()
            await ctx.close()
        check("AC-05", "page titles differ per language", len(set(titles.values())) == 3, str(titles))

        # AC-09 / AC-10 contact form
        for lang in LANGS:
            ctx, page = await new_page(browser, 375)
            await page.goto(f"{BASE}/{lang}/#contact")
            await page.click("#contact-form button[type=submit]")
            await page.wait_for_timeout(300)
            invalid = await page.locator("#contact-form [aria-invalid='true']").count()
            focused = await page.evaluate("document.activeElement.id")
            msg = await page.text_content("#cf-name-error")
            check("AC-09", f"/{lang}/ empty form: 3 invalid fields, focus on name, localized message",
                  invalid == 3 and focused == "cf-name" and bool(msg and msg.strip()), f"{invalid} {focused} {msg}")
            await page.fill("#cf-name", "Test")
            await page.fill("#cf-email", "wrong@")
            await page.fill("#cf-message", "short")
            await page.click("#contact-form button[type=submit]")
            invalid = await page.locator("#contact-form [aria-invalid='true']").count()
            check("AC-09", f"/{lang}/ invalid e-mail and short message are rejected", invalid == 2, str(invalid))
            await ctx.close()

        # AC-10 mailto content (checked by intercepting navigation)
        ctx, page = await new_page(browser, 1280)
        await page.goto(f"{BASE}/kk/#contact")
        await page.fill("#cf-name", "Тест")
        await page.fill("#cf-email", "test@example.com")
        await page.fill("#cf-message", "Сәлеметсіз бе! Қазақша хабарлама.")
        csp = []
        page.on("console", lambda m: "Content Security Policy" in m.text and csp.append(m.text))
        await page.click("#contact-form button[type=submit]")
        await page.wait_for_timeout(500)
        check("NFR-05", "opening the mail app causes no CSP violation", not csp, "; ".join(csp))
        href = await page.get_attribute("#cf-status a[href^='mailto:']", "href") or ""
        from urllib.parse import unquote
        check("AC-10", "valid form builds a mailto link with recipient, subject and Kazakh text intact",
              href.startswith("mailto:") and "subject=" in href and "Қазақша хабарлама" in unquote(href), href[:80])
        status = await page.text_content("#cf-status")
        check("AC-10", "valid form shows the hand-off message", bool(status and status.strip()), str(status))
        await ctx.close()

        # AC-12 / AC-13 theme
        ctx, page = await new_page(browser, 1280, scheme="light")
        await page.goto(f"{BASE}/en/")
        check("AC-12", "first visit shows the dark burgundy theme", await page.get_attribute("html", "data-theme") == "dark")
        await page.click("[data-theme-toggle]")
        await page.goto(f"{BASE}/ru/")
        check("AC-13", "chosen light theme is kept on another language page",
              await page.get_attribute("html", "data-theme") == "light")
        pressed = await page.get_attribute("[data-theme-toggle]", "aria-pressed")
        check("AC-13", "theme button reports state with aria-pressed", pressed == "false", str(pressed))
        await ctx.close()

        # AC-14 mobile menu
        ctx, page = await new_page(browser, 375)
        await page.goto(f"{BASE}/ru/")
        nav_visible = await page.locator("#site-nav").is_visible()
        await page.click("[data-menu-toggle]")
        expanded = await page.get_attribute("[data-menu-toggle]", "aria-expanded")
        await page.click("#site-nav a[href='#plans']")
        await page.wait_for_timeout(900)
        closed = await page.get_attribute("[data-menu-toggle]", "aria-expanded")
        await page.click("[data-menu-toggle]")
        await page.keyboard.press("Escape")
        esc_closed = await page.get_attribute("[data-menu-toggle]", "aria-expanded")
        check("AC-14", "menu hidden by default, opens, closes on link and on Esc",
              (not nav_visible) and expanded == "true" and closed == "false" and esc_closed == "false",
              f"{nav_visible} {expanded} {closed} {esc_closed}")
        await ctx.close()

        # AC-15 keyboard
        ctx, page = await new_page(browser, 1280)
        await page.goto(f"{BASE}/en/")
        await page.keyboard.press("Tab")
        first = await page.evaluate("document.activeElement.className")
        outline = await page.evaluate("getComputedStyle(document.activeElement).outlineStyle")
        check("AC-15", "first Tab focuses the skip link with a visible outline",
              "skip-link" in first and outline != "none", f"{first} {outline}")
        await ctx.close()

        # AC-18 404 page (local server mimics ErrorDocument)
        ctx, page = await new_page(browser, 1280)
        resp = await page.goto(f"{BASE}/no-such-page")
        links = await page.locator(".choices a").count()
        check("AC-18", "unknown URL returns 404 with links to three languages",
              resp.status == 404 and links == 3, f"{resp.status} {links}")
        await ctx.close()

        # NFR-08 content readable without JavaScript
        ctx, page = await new_page(browser, 1280, js=False)
        await page.goto(f"{BASE}/kk/")
        text = await page.inner_text("main")
        nav_ok = await page.locator("#site-nav").is_visible()
        check("NFR-08", "without JS: content and navigation visible",
              "ҚБТУ" in text and nav_ok, f"nav={nav_ok}")
        await ctx.close()

        # NFR-04 only same-origin requests
        ctx, page = await new_page(browser, 1280)
        hosts = set()
        page.on("request", lambda r: hosts.add(r.url.split("/")[2]))
        await page.goto(f"{BASE}/en/")
        await page.wait_for_timeout(500)
        check("NFR-04", "no third-party requests", hosts == {BASE.split("/")[2]}, str(hosts))
        await ctx.close()

        await browser.close()

    failed = results.count(False)
    print(f"\n{len(results) - failed}/{len(results)} checks passed")
    sys.exit(1 if failed else 0)


asyncio.run(run())
