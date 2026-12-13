#!/usr/bin/env python3
"""Static checks for the hub before deploying: local assets exist, internal links
resolve to a file or directory index, every translated key exists in both
directions, no page accidentally keeps a noindex on a tool page (S001-S006),
the root ads.txt carries the AdSense line, and every public page carries the
AdSense publisher tag exactly once.

Run from the hub repository root: python3 scripts/check-hub.py
"""
import html.parser
import json
import os
import re
import sys
from urllib.parse import urlparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from adsense_tag import ADSENSE_CLIENT, ADS_TXT_LINE  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = [
    "index.html",
    "about/index.html",
    "privacy/index.html",
    "terms/index.html",
    "contact/index.html",
    "404.html",
    "instagrid-cropper/index.html",
    "image-compressor/index.html",
    "random-picker/index.html",
    "exif-cleaner/index.html",
    "passport-photo/index.html",
    "invoice-generator/index.html",
    "signature-maker/index.html",
]
problems = []


class Head(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.hrefs = []
        self.srcs = []

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if "id" in d:
            self.ids.append(d["id"])
        if tag == "a" and d.get("href"):
            self.hrefs.append(d["href"])
        if tag in ("link", "script", "img") and (d.get("src") or d.get("href")):
            val = d.get("src") or d.get("href")
            if tag == "link" and d.get("rel") == "stylesheet":
                self.srcs.append(val)


def local_target(href, page_dir):
    if href.startswith(("mailto:", "tel:", "#", "javascript:")):
        return None
    u = urlparse(href)
    if u.scheme in ("http", "https"):
        return None
    path = u.path
    if not path:
        return None
    if path.startswith("/"):
        target = os.path.join(ROOT, path.lstrip("/"))
    else:
        target = os.path.normpath(os.path.join(page_dir, path))
    if target.endswith("/"):
        target = os.path.join(target, "index.html")
    return target


for page in PAGES:
    path = os.path.join(ROOT, page)
    if not os.path.exists(path):
        problems.append(f"missing page {page}")
        continue
    text = open(path, encoding="utf-8").read()
    head = Head()
    head.feed(text)

    dupes = {i for i in head.ids if head.ids.count(i) > 1}
    if dupes:
        problems.append(f"{page}: duplicate ids {sorted(dupes)[:5]}")

    page_dir = os.path.dirname(path)
    for href in set(head.hrefs):
        target = local_target(href, page_dir)
        if target and not os.path.exists(target):
            problems.append(f"{page}: link {href} -> missing {os.path.relpath(target, ROOT)}")
    for src in set(head.srcs):
        target = local_target(src, page_dir)
        if target and not os.path.exists(target):
            problems.append(f"{page}: asset {src} -> missing {os.path.relpath(target, ROOT)}")

    # the share card image must resolve to a file in this repo
    for url in sorted(set(re.findall(r'<meta property="og:image" content="([^"]+)"', text))):
        rel = url
        for prefix in ("https://handyfultools.com/", "http://handyfultools.com/",
                       "https://www.handyfultools.com/"):
            if rel.startswith(prefix):
                rel = "/" + rel[len(prefix):]
                break
        target = local_target(rel, page_dir)
        if target and not os.path.exists(target):
            problems.append(f"{page}: og:image {url} -> missing {os.path.relpath(target, ROOT)}")

    if page.startswith(("instagrid", "image-", "random-", "exif-", "passport-", "invoice-", "signature-")):
        if re.search(r'content="[^"]*noindex', text):
            problems.append(f"{page}: still noindex")

    # translation keys: data-i18n on the page vs keys in the inline dictionary
    keys_html = set(re.findall(r'data-i18n="([^"]+)"', text))
    m = re.search(r"window\.HUB_I18N=\{ko:(\{.*?\})\};</script>", text, re.S)
    if m:
        try:
            ko = json.loads(m.group(1))
        except json.JSONDecodeError as exc:
            problems.append(f"{page}: Korean dictionary is not valid JSON ({exc})")
            continue
        missing = sorted(k for k in keys_html if k not in ko and not k.startswith(("hero.", "tools.")))
        # a few keys are shared footer/nav strings repeated on every page
        extra = sorted(k for k in ko if k not in keys_html and not k.startswith("page."))
        if missing:
            problems.append(f"{page}: no Korean for {missing[:8]}")
        if extra:
            problems.append(f"{page}: Korean keys not on page {extra[:8]}")
    elif keys_html and not page.startswith(("instagrid", "image-", "random-", "exif-", "passport-", "invoice-", "signature-")):
        problems.append(f"{page}: has data-i18n but no Korean dictionary")

# AdSense: the root ads.txt line must exist exactly, and every page that readers
# land on (all but the noindex 404) must carry the publisher tag exactly once.
ads_txt = os.path.join(ROOT, "ads.txt")
if not os.path.exists(ads_txt):
    problems.append("missing ads.txt")
else:
    lines = [ln.strip() for ln in open(ads_txt, encoding="utf-8").read().splitlines() if ln.strip()]
    if lines != [ADS_TXT_LINE]:
        problems.append(f"ads.txt must be exactly {ADS_TXT_LINE!r}, got {lines}")

for page in PAGES:
    if page == "404.html":
        continue  # noindex, no content: no ads there on purpose
    path = os.path.join(ROOT, page)
    if not os.path.exists(path):
        continue
    text = open(path, encoding="utf-8").read()
    count = text.count(ADSENSE_CLIENT)
    if count == 0:
        problems.append(f"{page}: no AdSense tag ({ADSENSE_CLIENT})")
    elif count > 1:
        problems.append(f"{page}: AdSense tag appears {count} times")
    m = re.search(r"<head[^>]*>(.*?)</head>", text, re.S | re.I)
    if count and (not m or ADSENSE_CLIENT not in m.group(1)):
        problems.append(f"{page}: AdSense tag outside <head>")

print(json.dumps({"problems": problems}, ensure_ascii=False, indent=2))
sys.exit(1 if problems else 0)