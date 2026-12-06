# Generates docs/tests.csv (kept as a script so results can be updated in one place).
import csv
D = "2026-12-06"
E = "docs/evidence/"
U = E + "automated-unit-tests.txt"
B = E + "automated-browser-tests.txt"
rows = [
 ("T-01","AC-01","navigation","Open /en/ at 1280x800","Name, role and KK/RU/EN buttons visible without scrolling","Visible without scrolling","PASS",E+"t01-first-screen-desktop.png",""),
 ("T-02","AC-02","responsive","Open /kk/, /ru/, /en/ at 320, 375 and 768 px; measure scrollWidth - clientWidth","No horizontal scrolling in any language","0 px overflow in all 9 cases",'PASS',E+"t02-mobile-375-kk.png; "+B,""),
 ("T-03","AC-03","language","On /en/ click Projects in the nav, then click Қаз","/kk/#projects opens, <html lang=kk>","/kk/#projects, lang=kk","PASS",E+"t03-switch-keeps-section.png; "+B,""),
 ("T-04","AC-04","language","Fresh browser: open /, then click data-testid=lang-ru; open / again after choosing kk","/ shows the English page with 8 data-section blocks; RU switches <html lang> to ru; saved kk opens /kk/","As expected","PASS",E+"t04-root-english.png; "+B,"Root chooser replaced by the full English page (2026-12-06)"),
 ("T-05","AC-05","language","Build; compare <title>, meta description, nav labels, buttons and form messages in kk/ru/en","All different per language, none left in another language","3 different titles and descriptions; key-parity check passes","PASS",U,""),
 ("T-06","AC-06","content","Open /ru/#education","KBTU, SITE, Information Systems, 3rd year, May 2028, school No. 36 Oral shown","All shown","PASS",E+"t06-education-ru.png",""),
 ("T-07","AC-07","privacy","Automated scan of all content for GPA, grades, student-ID, phone and e-mail patterns","No matches","No matches (repository URL excluded: its name is required by the course)","PASS",U,"Scan now skips URLs (2026-12-06)"),
 ("T-08","AC-08","links","Open /en/#projects; check every external link","Each project has purpose, stack tags, type and an https link with rel=noopener noreferrer opening in a new tab","As expected; GitHub repositories open","PASS",E+"t08-projects-links.png; "+U,""),
 ("T-09","AC-09","forms","/kk/#contact at 375 px: submit empty; then invalid e-mail + short message (all 3 languages)","Form not sent; localized messages; focus on first invalid field","3 invalid fields + focus on name; then 2 invalid fields; messages in kk/ru/en","PASS",E+"t09-form-errors-kk.png; "+B,""),
 ("T-10","AC-10","forms","Fill valid name, e-mail and Kazakh message; submit","mailto link with recipient, subject and the Kazakh text intact; nothing sent to server","mailto built, Kazakh text decodes correctly, retry link shown","PASS",E+"t10-form-valid-kk.png; "+B,""),
 ("T-11","AC-11","content","Inspect Contact section and full page text","GitHub and LinkedIn links; no phone or address","As expected","PASS",E+"t09-form-errors-kk.png; "+U,""),
 ("T-12","AC-12","theme","Fresh browser with system light mode; open /en/","Dark burgundy theme; theme-color = page background","data-theme=dark, theme-color #1a0d12","PASS",E+"t12-dark-default.png; "+B,"Default changed to dark (iteration 2)"),
 ("T-13","AC-13","theme","Click theme button on /en/, open /ru/","Light theme kept; aria-pressed=false","Light kept, aria-pressed=false","PASS",E+"t13-light-kept-ru.png; "+B,"theme-color now follows the chosen theme (bug fixed 2026-11-28)"),
 ("T-14","AC-14","navigation","375 px: open menu (data-testid=menu), choose Plans; reopen, press Esc","Menu hidden by default, opens, closes on link and on Esc","As expected","PASS",E+"t14-mobile-menu.png; "+B,"JS breakpoint aligned with CSS (review R-07)"),
 ("T-15","AC-15","accessibility","Keyboard only: press Tab on /en/, then Tab through controls","First focus = skip link with visible outline; all controls reachable","As expected","PASS",E+"t15-skip-link-focus.png; "+B,"Form field focus outline strengthened (review R-04)"),
 ("T-16","AC-16","accessibility","Automated contrast check of colour tokens in both themes; markup check (one h1, landmarks, labels, aria-describedby)","All text pairs ≥ 4.5:1, UI borders ≥ 3:1; markup checks pass","All pass (lowest text pair 4.72:1 in light theme)","PASS",U,""),
 ("T-17","AC-17","privacy","Scroll to the footer on /en/","Privacy statement in the current language, names the host __test cookie","As expected","PASS",E+"t17-privacy-footer.png",""),
]
extra = [
 ("T-18","AC-18","deployed","Open https://saltanatkubiyeva.freedev.app/no-such-page","404 page with links to KK/RU/EN","{T18}","{T18R}",E+"t18-404-deployed.png",""),
 ("T-19","AC-19","deployed","Open http://saltanatkubiyeva.freedev.app/ ; read response headers of /en/","Redirect to https; CSP, X-Content-Type-Options, Referrer-Policy, X-Frame-Options, HSTS set","{T19}","{T19R}",E+"t19-https-deployed.png",""),
 ("T-20","","security","Scan generated HTML and assets for inline scripts/styles/handlers and external URLs; load pages with the production CSP","None found; no CSP violations; only same-origin requests","None found; 0 CSP violations; same-origin only","PASS",U+"; "+B,"CSP tightened (review R-09)"),
 ("T-21","","error handling","Block localStorage; disable JavaScript; break a translation key and build","Site works without storage and without JS; build fails with exit 1 and writes nothing","No script errors; content and nav visible without JS; build exit 1, nothing written","PASS",U+"; "+B,"Build checks pages before writing (review R-08)"),
 ("T-22","","browser compatibility","Open the deployed site in desktop Chrome (owner's browser) and headless Chrome; {T22S}","Layout, theme, language switch and form work","{T22}","{T22R}",E+"t22-deployed-chrome.png",""),
 ("T-23","","deployed","On the public URL: open /, /kk/, /ru/, /en/ at desktop and 375 px; check assets, Kazakh letters, nav, form messages","Everything loads over HTTPS; Kazakh letters render in Inter; no missing assets","{T23}","{T23R}",E+"t23-deployed-kk-desktop.png; "+E+"t23-deployed-kk-mobile.png",""),
 ("T-24","","usability","Manual user test with another person (8 tasks, docs/user-test-protocol.md)","Tasks completed without help","{T24}","{T24R}","docs/04_testing.md#manual-user-testing","{T24F}"),
]
import json, os
fill = json.load(open("tools/test_results.json")) if os.path.exists("tools/test_results.json") else {}
with open("docs/tests.csv","w",newline="",encoding="utf-8") as f:
    w=csv.writer(f); w.writerow(["test_id","ac_id","category","steps","expected","actual","result","date","evidence","fix"])
    for r in rows: w.writerow([r[0],r[1],r[2],r[3],r[4],r[5],r[6],D,r[7],r[8]])
    for r in extra:
        vals=[str(x).format(**{k:fill.get(k,"NOT RUN") for k in ["T18","T18R","T19","T19R","T22","T22R","T22S","T23","T23R","T24","T24R","T24F"]}) for x in r]
        w.writerow([vals[0],vals[1],vals[2],vals[3],vals[4],vals[5],vals[6],D,vals[7],vals[8]])
print("ok")
