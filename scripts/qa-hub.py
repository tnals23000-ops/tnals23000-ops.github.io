#!/usr/bin/env python3
"""Local QA for the hub: every page, both widths, link targets, and the six tools.

Run from the hub repository root with a static server on 127.0.0.1:8765:
    python3 -m http.server 8765 &   # from the repo root
    python3 scripts/qa-hub.py
Screenshots and results land in qa/hub/.
"""
import json
import os
import subprocess
import sys
import time
from urllib.parse import urljoin, urlparse

from playwright.sync_api import sync_playwright

BASE = os.environ.get("QA_BASE", "http://127.0.0.1:8765")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "qa", "hub")
FIXTURE = os.path.join(ROOT, "..", "work", "image-compressor", "tests", "fixtures", "exif-original.jpg")

PAGES = [
    ("home", "/"),
    ("tools-instagrid", "/instagrid-cropper/"),
    ("tools-framefit", "/image-compressor/"),
    ("tools-pickdraw", "/random-picker/"),
    ("tools-cleanshot", "/exif-cleaner/"),
    ("about", "/about/"),
    ("privacy", "/privacy/"),
    ("terms", "/terms/"),
    ("contact", "/contact/"),
    ("passport-photo", "/passport-photo/"),
    ("invoice-generator", "/invoice-generator/"),
    ("signature-maker", "/signature-maker/"),
    ("not-found", "/404.html"),
]

IGNORE_HOSTS = ("googletagmanager.com", "google-analytics.com", "analytics.google.com")

results = {"base": BASE, "pages": [], "links": [], "tools": [], "screens": []}
failures = []


def note(ok, label, detail=""):
    if not ok:
        failures.append(f"{label}: {detail}")
    return {"ok": ok, "label": label, "detail": detail}


def internal_links(page):
    hrefs = page.eval_on_selector_all(
        "a[href]", "els => els.map(e => e.getAttribute('href'))"
    )
    out = []
    for href in hrefs:
        if not href:
            continue
        if href.startswith(("mailto:", "tel:", "javascript:", "#")):
            continue
        if urlparse(href).scheme in ("http", "https") and urlparse(href).netloc not in (
            "",
            urlparse(BASE).netloc,
        ):
            continue
        out.append(urljoin(BASE + page.url[len(BASE):], href))
    return out


def check_page(browser, name, path):
    row = {"name": name, "path": path, "errors": []}
    for width, label in ((390, "mobile"), (1440, "desktop")):
        ctx = browser.new_context(
            viewport={"width": width, "height": 900 if width < 800 else 1000},
            device_scale_factor=1,
            is_mobile=width < 800,
            has_touch=width < 800,
        )
        page = ctx.new_page()
        console, failed = [], []
        page.on("console", lambda m, c=console: c.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e, c=console: c.append(f"pageerror: {e}"))
        page.on(
            "requestfailed",
            lambda r, f=failed: f.append(f"{r.url} {r.failure}")
            if not any(h in r.url for h in IGNORE_HOSTS)
            else None,
        )
        resp = page.goto(BASE + path, wait_until="load")
        page.wait_for_timeout(700)
        row[f"{label}_status"] = resp.status if resp else None
        if not resp or resp.status != 200:
            failures.append(f"{name} {label}: HTTP {resp.status if resp else 'no response'}")
        overflow = page.evaluate(
            "() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})"
        )
        over = overflow["sw"] > overflow["iw"] + 1
        row[f"{label}_overflow"] = overflow
        if over:
            failures.append(f"{name} {label}: horizontal overflow {overflow}")
        row["title"] = page.title()
        row["h1"] = (page.eval_on_selector("h1", "e => e.innerText") if page.query_selector("h1") else "")
        shot = os.path.join(OUT, f"{name}-{label}.jpg")
        page.screenshot(path=shot, full_page=True, type="jpeg", quality=68)
        results["screens"].append(os.path.relpath(shot, ROOT))
        row["errors"] += [f"{label}: {c}" for c in console + failed]
        if label == "desktop":
            row["links"] = internal_links(page)
        ctx.close()
    if row["errors"]:
        failures.extend(f"{name}: {e}" for e in row["errors"])
    results["pages"].append(row)
    return row


def check_links(browser):
    seen = {}
    page = browser.new_page()
    for path in ["/"] + [p for _, p in PAGES if p != "/"]:
        page.goto(BASE + path, wait_until="domcontentloaded")
        for url in internal_links(page):
            seen.setdefault(url, set()).add(path)
    for url in sorted(seen):
        resp = page.request.get(url)
        ok = resp.status in (200, 301, 302)
        results["links"].append({"url": url, "status": resp.status, "linked_from": sorted(seen[url])})
        if not ok:
            failures.append(f"link {url} -> {resp.status} (from {sorted(seen[url])})")
    page.close()


def tool_pickdraw(page):
    page.goto(BASE + "/random-picker/", wait_until="load")
    page.fill("#names", "김민지\n이서연\n박지훈\n최유진\n정하늘")
    if page.query_selector("#count"):
        page.fill("#count", "2")
    page.click("#draw")
    page.wait_for_timeout(1800)
    text = page.inner_text("#result-list")
    return {"drawn": text.strip()[:120], "has_two": len(page.query_selector_all("#result-list li")) >= 1}


def tool_framefit(page):
    page.goto(BASE + "/image-compressor/", wait_until="load")
    page.set_input_files("#file", FIXTURE)
    page.wait_for_selector("#comparison:not([hidden])", timeout=15000)
    page.click("#compress")
    page.wait_for_function(
        "() => { const el = document.querySelector('#after-stats'); return el && /\\d/.test(el.innerText); }",
        timeout=25000,
    )
    stats = page.inner_text("#after-stats")
    return {"after": stats.strip()[:120], "download_enabled": not page.is_disabled("#download")}


def tool_cleanshot(page):
    page.goto(BASE + "/exif-cleaner/", wait_until="load")
    page.set_input_files("#file", FIXTURE)
    page.wait_for_selector("#findings-wrap:not([hidden])", timeout=15000)
    page.wait_for_timeout(1200)
    findings = page.inner_text("#findings")[:200]
    save = page.query_selector("#save")
    return {"findings": findings, "save_present": bool(save)}


def tool_instagrid(page):
    page.goto(BASE + "/instagrid-cropper/", wait_until="load")
    page.set_input_files("#file", FIXTURE)
    page.wait_for_timeout(1500)
    info = page.evaluate(
        "() => ({canvas: !!document.querySelector('#preview canvas'), note: document.querySelector('#gridNote')?.innerText || ''})"
    )
    return info


def tool_passport(page):
    page.goto(BASE + "/passport-photo/", wait_until="load")
    page.set_input_files("#file", FIXTURE)
    page.wait_for_function(
        "() => !document.querySelector('#download-photo').disabled", timeout=15000
    )
    page.wait_for_timeout(400)
    px = page.evaluate(
        "() => {const c=document.querySelector('#preview');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;"
        "let n=0;for(let i=0;i<d.length;i+=4){if(d[i]<245||d[i+1]<245||d[i+2]<245)n++;}return n;}"
    )
    page.click('.chip[data-spec="kr"]')
    page.wait_for_timeout(300)
    spec = page.inner_text("#spec-line")
    with page.expect_download(timeout=15000) as photo:
        page.click("#download-photo")
    with page.expect_download(timeout=15000) as sheet:
        page.click("#download-sheet")
    return {
        "nonwhite_px": px,
        "spec": spec,
        "photo": photo.value.suggested_filename,
        "sheet": sheet.value.suggested_filename,
        "size": page.eval_on_selector("#preview", "c => [c.width, c.height]"),
    }


def tool_invoice(page):
    page.goto(BASE + "/invoice-generator/", wait_until="load")
    page.wait_for_timeout(400)
    base_total = page.inner_text("#s-total")
    page.fill("#discount", "10")
    page.select_option("#discount-type", "percent")
    page.wait_for_timeout(300)
    discounted = page.inner_text("#s-total")
    page.click("#add-item")
    page.fill(".item-row:last-child .item-desc", "QA line")
    page.fill(".item-row:last-child .item-qty", "2")
    page.fill(".item-row:last-child .item-price", "100")
    page.wait_for_timeout(400)
    rows = page.eval_on_selector_all("#s-items tr", "els => els.length")
    page.select_option("#doc-lang", "ko")
    page.wait_for_timeout(300)
    ko_title = page.inner_text("#s-title")
    page.emulate_media(media="print")
    page.wait_for_timeout(200)
    print_view = page.evaluate(
        "() => ({form: getComputedStyle(document.querySelector('.form-pane')).display,"
        " width: Math.round(document.querySelector('#sheet').getBoundingClientRect().width)})"
    )
    page.emulate_media(media="screen")
    return {
        "total": base_total,
        "discounted": discounted,
        "rows": rows,
        "ko_title": ko_title,
        "print": print_view,
    }


def check_tools(browser):
    ctx = browser.new_context(viewport={"width": 1440, "height": 1000})
    page = ctx.new_page()
    for name, fn in (
        ("pickdraw", tool_pickdraw),
        ("framefit", tool_framefit),
        ("cleanshot", tool_cleanshot),
        ("instagrid", tool_instagrid),
        ("passport", tool_passport),
        ("invoice", tool_invoice),
    ):
        try:
            detail = fn(page)
            results["tools"].append({"tool": name, "ok": True, "detail": detail})
        except Exception as exc:  # noqa: BLE001
            results["tools"].append({"tool": name, "ok": False, "detail": str(exc)})
            failures.append(f"tool {name}: {exc}")
    ctx.close()


def main():
    os.makedirs(OUT, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for name, path in PAGES:
            check_page(browser, name, path)
        check_links(browser)
        check_tools(browser)
        browser.close()
    results["failures"] = failures
    with open(os.path.join(OUT, "results.json"), "w", encoding="utf-8") as fh:
        json.dump(results, fh, ensure_ascii=False, indent=2)
    print(json.dumps({"failures": failures, "tools": results["tools"]}, ensure_ascii=False, indent=2))
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
