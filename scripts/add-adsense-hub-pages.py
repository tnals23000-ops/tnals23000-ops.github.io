#!/usr/bin/env python3
"""Put the AdSense tag in the <head> of the hub's own pages.

The four copied tool pages (S001-S004) get the tag from patch-tool-page.py
during sync-tools.sh. The pages built in this repository — home and the policy
pages, plus S005/S006 — are not touched by the sync, so this script covers them
with the same snippet and the same idempotent rule.

Usage (from the hub repository root):
    python3 scripts/add-adsense-hub-pages.py          # patch the pages
    python3 scripts/add-adsense-hub-pages.py --check  # exit 1 if any page lacks it

404.html is deliberately excluded: it is noindex and serves no content worth
advertising, and AdSense policy does not allow ads on pages without content.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from adsense_tag import ADSENSE_CLIENT, ensure_adsense  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = (
    "index.html",
    "about/index.html",
    "privacy/index.html",
    "terms/index.html",
    "contact/index.html",
    "passport-photo/index.html",
    "invoice-generator/index.html",
    "signature-maker/index.html",
)


def main() -> int:
    check_only = "--check" in sys.argv[1:]
    missing = []
    for page in PAGES:
        path = os.path.join(ROOT, page)
        if not os.path.exists(path):
            print(f"WARN {page}: missing")
            missing.append(page)
            continue
        with open(path, encoding="utf-8") as fh:
            html = fh.read()
        if check_only:
            if ADSENSE_CLIENT not in html:
                missing.append(page)
                print(f"MISSING {page}")
            continue
        html, changed = ensure_adsense(html)
        if changed:
            with open(path, "w", encoding="utf-8") as fh:
                fh.write(html)
        print(f"{page}: {'AdSense tag added' if changed else 'already has it'}")
    if missing:
        print(f"{len(missing)} page(s) without the AdSense tag: {', '.join(missing)}")
        return 1
    if check_only:
        print(f"all {len(PAGES)} hub pages carry {ADSENSE_CLIENT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
