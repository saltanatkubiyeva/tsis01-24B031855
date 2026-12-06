"""Builds submission/01_Report.pdf and submission/03_AI_Evidence.pdf from the Markdown and CSV sources.

Usage (from the repository root): python3 tools/build_pdfs.py [path-to-chrome]
Needs Python 3 with the `markdown` and `playwright` packages and a Chromium/Chrome browser.
"""
import asyncio
import csv
import html
import pathlib
import sys

import markdown
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = sys.argv[1] if len(sys.argv) > 1 else None

CSS = """
@page { size: A4; margin: 18mm 16mm; }
body { font-family: "DejaVu Sans", Arial, sans-serif; font-size: 10pt; line-height: 1.45; color: #1d1d1f; }
h1 { font-size: 20pt; color: #8f1f40; margin: 0 0 8pt; page-break-before: always; }
h1.first { page-break-before: avoid; }
h2 { font-size: 13pt; color: #5a2433; margin: 14pt 0 6pt; }
h3 { font-size: 11pt; margin: 10pt 0 4pt; }
table { border-collapse: collapse; width: 100%; margin: 6pt 0; font-size: 8.5pt; }
th, td { border: 1px solid #c9b8bd; padding: 3pt 4pt; vertical-align: top; text-align: left; }
th { background: #f6eef0; }
code { font-family: "DejaVu Sans Mono", monospace; font-size: 8.5pt; background: #f6eef0; padding: 0 2px; }
pre { background: #f8f4f5; border: 1px solid #e5d8dc; padding: 6pt; white-space: pre-wrap; word-break: break-word; font-size: 7.5pt; line-height: 1.3; }
pre code { background: none; padding: 0; }
img { max-width: 100%; border: 1px solid #ddd; margin: 4pt 0; }
.cover { text-align: left; margin-top: 60mm; }
.cover h1 { font-size: 28pt; page-break-before: avoid; }
.muted { color: #6d5560; }
.shots img { width: 48%; display: inline-block; vertical-align: top; }
"""


def escape_raw_html(text):
    """Escape < and > outside code so tags quoted in prose (e.g. <title>) are shown, not parsed."""
    out, fence = [], False
    for line in text.split("\n"):
        if line.lstrip().startswith("```"):
            fence = not fence
            out.append(line)
            continue
        if fence:
            out.append(line)
            continue
        parts = line.split("`")
        for i in range(0, len(parts), 2):  # even parts are outside inline code
            parts[i] = parts[i].replace("<", "&lt;").replace(">", "&gt;")
        out.append("`".join(parts))
    return "\n".join(out)


def md(text):
    return markdown.markdown(escape_raw_html(text), extensions=["tables", "fenced_code", "sane_lists"])


def strip_front_matter(text):
    if text.startswith("---"):
        end = text.index("---", 3)
        front = text[3:end].strip()
        return front, text[end + 3:]
    return "", text


def csv_table(path):
    rows = list(csv.reader(open(path, encoding="utf-8")))
    head = "".join(f"<th>{html.escape(c)}</th>" for c in rows[0])
    body = "".join("<tr>" + "".join(f"<td>{html.escape(c)}</td>" for c in r) + "</tr>" for r in rows[1:])
    return f"<table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table>"


def img(rel, alt):
    p = ROOT / rel
    return f'<img src="{p.as_uri()}" alt="{html.escape(alt)}">' if p.exists() else ""


def report_html():
    parts = [f"""<div class="cover"><h1 class="first">TSIS #01 — Vibe-coded personal website</h1>
<p><b>Saltanat Kubiyeva</b> · Student ID 24B031855 · group Tue, 13 - 16<br>
Information Systems, SITE, Kazakh-British Technical University<br>
Software Engineering · Teacher Supervised Individual Study #01</p>
<p>Website: https://saltanatkubiyeva.freedev.app<br>
Repository: https://github.com/saltanatkubiyeva/tsis01-24B031855 (tag v1.0)<br>
Vibe-coding platform: Claude (claude.ai), model Claude Opus 5.5</p>
<p class="muted">This report is built from the Markdown and CSV files in the repository (docs/, ai/) and says the same thing.</p></div>"""]
    docs = ROOT / "docs"
    order = [
        ("01_requirements.md", "csv:requirements.csv"),
        ("02_content_privacy.md", None),
        ("03_design.md", "diagrams"),
        ("04_testing.md", "csv:tests.csv"),
        ("05_ai_review.md", None),
        ("06_deployment.md", "deploy-shots"),
        ("07_reflection.md", None),
        ("08_checkpoints.md", None),
    ]
    for name, extra in order:
        parts.append(md((docs / name).read_text(encoding="utf-8")))
        if extra and extra.startswith("csv:"):
            fname = extra[4:]
            parts.append(f"<h2>{fname}</h2>" + csv_table(docs / fname))
        if extra == "diagrams":
            parts.append("<h2>Diagrams</h2>")
            for f, a in [("sitemap.png", "Sitemap"), ("wireframe-desktop.png", "Desktop wireframe"),
                         ("wireframe-mobile.png", "Mobile wireframe"), ("sequence-language-switch.png", "Sequence diagram"),
                         ("component-diagram.png", "Component diagram")]:
                parts.append(f"<h3>{a}</h3>" + img(f"docs/diagrams/{f}", a))
        if extra == "deploy-shots":
            parts.append('<h2>Launch and test evidence</h2><div class="shots">')
            for f in sorted((docs / "evidence").glob("t*.png")):
                parts.append(f'<p><b>{f.name}</b><br>{img("docs/evidence/" + f.name, f.name)}</p>')
            parts.append("</div>")
    if (docs / "user-test-protocol.md").exists():
        parts.append(md((docs / "user-test-protocol.md").read_text(encoding="utf-8")))
    return parts


def ai_html():
    parts = ["""<div class="cover"><h1 class="first">AI evidence</h1>
<p><b>Saltanat Kubiyeva</b> · 24B031855 · TSIS #01</p>
<p>Tool: Claude (claude.ai web app) · Model: Claude Opus 5.5 · Conversation "Personal website build plan" (28 November 2026).<br>
Six exchanges: planning, implementation, testing, debugging, refactoring, review. Each section gives the exact prompt, the complete response and my evaluation (output used, problems found, changes made, verification).</p>
<p class="muted">Built from ai/exchange-01.md … exchange-06.md and docs/05_ai_review.md.</p></div>"""]
    for f in sorted((ROOT / "ai").glob("exchange-*.md")):
        front, body = strip_front_matter(f.read_text(encoding="utf-8"))
        meta = "".join(f"<tr><th>{html.escape(k.split(':', 1)[0])}</th><td>{html.escape(k.split(':', 1)[1].strip())}</td></tr>"
                       for k in front.splitlines() if ":" in k)
        parts.append(f"<h1>Exchange {f.stem[-2:]}</h1><table>{meta}</table>" + md(body))
    parts.append(md((ROOT / "docs" / "05_ai_review.md").read_text(encoding="utf-8")).replace("<h1>", '<h1>', 1))
    return parts


async def to_pdf(parts, out):
    doc = f"<!doctype html><html><head><meta charset='utf-8'><style>{CSS}</style></head><body>{''.join(parts)}</body></html>"
    tmp = ROOT / "submission" / ("." + out.name + ".html")
    tmp.write_text(doc, encoding="utf-8")
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
        page = await browser.new_page()
        await page.goto(tmp.as_uri())
        await page.pdf(path=str(out), format="A4", print_background=True,
                       margin={"top": "16mm", "bottom": "16mm", "left": "14mm", "right": "14mm"})
        await browser.close()
    tmp.unlink()


asyncio.run(to_pdf(report_html(), ROOT / "submission" / "01_Report.pdf"))
asyncio.run(to_pdf(ai_html(), ROOT / "submission" / "03_AI_Evidence.pdf"))
print("PDFs written to submission/")
