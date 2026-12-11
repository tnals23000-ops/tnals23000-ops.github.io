#!/usr/bin/env python3
"""The one Google AdSense tag for this site, and an idempotent inserter.

Both entry points use this module so the publisher ID and the snippet can never
drift apart:

  * scripts/patch-tool-page.py        — the copied tool pages (S001-S004)
  * scripts/add-adsense-hub-pages.py  — the hub's own pages (/, /about/, ...)

The tag is the standard AdSense code snippet that site verification and ad
serving both look for. It is a <script src> file, so it needs no 'unsafe-inline'
and works under the tools' strict Content-Security-Policy (the ad hosts are
already allowed there by patch-tool-page.py).

The matching root file is ads.txt, whose one line is also built from these
values (see check-hub.py).
"""

PUBLISHER_ID = "pub-3808721364801028"
ADSENSE_CLIENT = f"ca-{PUBLISHER_ID}"
# ads.txt line required by Google: <exchange>, <publisher ID>, <relation>, <TAG-ID>
ADS_TXT_LINE = f"google.com, {PUBLISHER_ID}, DIRECT, f08c47fec0942fa0"

ADSENSE_SNIPPET = (
    f"<!-- Google AdSense — ad code for publisher {PUBLISHER_ID} (see /privacy/)."
    "\n     Kept as a script file so the tool copies' CSP needs no 'unsafe-inline'. -->"
    f'\n<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={ADSENSE_CLIENT}" crossorigin="anonymous"></script>'
)


def ensure_adsense(html: str) -> tuple[str, bool]:
    """Return (html, changed) with exactly one AdSense tag before </head>.

    Idempotent: a page that already names the publisher ID (in the tag, in a
    comment, or in a hand-written snippet) is left untouched, so re-running the
    patch or a second sync-tools.sh adds nothing.
    """
    if PUBLISHER_ID in html:
        return html, False
    if "</head>" not in html:
        return html, False
    return html.replace("</head>", ADSENSE_SNIPPET + "\n</head>", 1), True
