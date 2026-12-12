#!/usr/bin/env python3
"""Make a tool page fit under the hub: no noindex, hub canonical, footer nav,
Google Analytics 4 and Google AdSense tags on every tool page.

Used by scripts/sync-tools.sh on every copied tool page. The source pages stay
untouched in their own repositories; this only touches the copy in the hub.

Usage: patch-tool-page.py <file> <site-base> <tool-slug> <tool-name>
Example: patch-tool-page.py image-compressor/index.html https://example.com image-compressor FrameFit
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from adsense_tag import ADSENSE_CLIENT, ensure_adsense  # noqa: E402

# GA4 property "InstaGrid Cropper" — the measurement ID shared by the whole hub
# (see privacy/index.html §2). Every tool page under handyfultools.com reports
# page views to it, and a re-sync must never add a second copy of the tag.
GA_ID = "G-CRRRHXYT9K"
GA_HOSTS = (
    "https://www.googletagmanager.com",
    "https://*.googletagmanager.com",
    "https://www.google-analytics.com",
    "https://*.google-analytics.com",
    "https://*.analytics.google.com",
)
# Google AdSense: the ad code, its creatives/pixels, its measurement endpoints
# and its ad slots (cross-origin iframes) must be allowed on every tool copy, or
# the CSP the tools keep turns ads off. Gathered from what gtag/adsbygoogle load;
# keep this list in step with the tools' own repositories.
AD_HOSTS = {
    "script-src": (
        "https://pagead2.googlesyndication.com",
        "https://*.googlesyndication.com",
        "https://tpc.googlesyndication.com",
        "https://adservice.google.com",
        "https://securepubads.g.doubleclick.net",
        "https://googleads.g.doubleclick.net",
        "https://www.google.com",
        "https://www.gstatic.com",
    ),
    "img-src": (
        "https://pagead2.googlesyndication.com",
        "https://*.googlesyndication.com",
        "https://tpc.googlesyndication.com",
        "https://googleads.g.doubleclick.net",
        "https://*.doubleclick.net",
        "https://ep1.adtrafficquality.google",
        "https://ep2.adtrafficquality.google",
        "https://www.google.com",
        "https://*.gstatic.com",
    ),
    "connect-src": (
        "https://pagead2.googlesyndication.com",
        "https://*.googlesyndication.com",
        "https://tpc.googlesyndication.com",
        "https://adservice.google.com",
        "https://googleads.g.doubleclick.net",
        "https://*.doubleclick.net",
        "https://ep1.adtrafficquality.google",
        "https://ep2.adtrafficquality.google",
        "https://www.google.com",
    ),
    "frame-src": (
        "https://googleads.g.doubleclick.net",
        "https://*.doubleclick.net",
        "https://tpc.googlesyndication.com",
        "https://*.googlesyndication.com",
        "https://pagead2.googlesyndication.com",
        "https://*.adtrafficquality.google",
        "https://www.google.com",
    ),
}
# Cloudflare Web Analytics: the Cloudflare edge injects its beacon script into every
# HTML response (and /privacy/ section 2 documents it), so a tool page that keeps its
# own CSP must allow both the script and the RUM endpoint it posts to, or the beacon
# is blocked and the console shows a script-src-elem violation on every page view.
CF_HOSTS = {
    "script-src": ("https://static.cloudflareinsights.com",),
    "connect-src": ("https://cloudflareinsights.com",),
}

# The tag is a file script instead of an inline snippet: the tool pages keep a
# strict CSP (script-src 'self'), and an inline snippet would need
# 'unsafe-inline'. hub-ga.js is the same snippet in one cached file.
GA_SNIPPET = (
    f"<!-- Google Analytics 4 — page views only (measurement ID {GA_ID}); see /privacy/."
    "\n     Loaded from /hub-ga.js so a strict Content-Security-Policy needs no 'unsafe-inline'."
    "\n     The tool keeps working when gtag.js is blocked. -->"
    f'\n<script async src="https://www.googletagmanager.com/gtag/js?id={GA_ID}"></script>'
    '\n<script src="/hub-ga.js"></script>'
)

# Copy that says the tool copies carry no analytics or no ads. Each tool
# repository is the source of truth for its own page; these pairs only catch an
# older copy that still carries a sentence the hub copy would make untrue (GA4
# page views and Google ads fund the free hosting). Every pair is idempotent.
KO_ANALYTICS = (
    "사진 업로드나 외부 폰트는 없습니다. 페이지 방문 수는 Google Analytics 4로 집계하고, "
    "무료 운영을 위한 호스팅 비용을 충당하려고 Google 광고를 게재할 수 있습니다."
)
EN_ANALYTICS = (
    "There are no photo uploads and no third-party fonts. Page views are counted "
    "with Google Analytics 4, and Google ads may be shown to cover the hosting cost "
    "of the free service."
)
CLAIM_FIXES = (
    (
        "사진 업로드, 외부 폰트, 광고, 실서비스 분석 도구가 없습니다. "
        "측정 연결은 기본 비활성이고 개발 QA만 메모리 이벤트를 사용합니다. "
        "실제 이용자 통계가 아니에요.",
        KO_ANALYTICS,
    ),
    (
        "사진 업로드, 외부 폰트, 광고는 없습니다. "
        "페이지 방문 수만 Google Analytics 4로 집계하며 사진 내용은 전송하지 않습니다.",
        KO_ANALYTICS,
    ),
    (
        "There are no photo uploads, third-party fonts, ads or live analytics. "
        "Measurement hooks are inactive by default; developer QA uses memory-only "
        "events, not aggregate user analytics.",
        EN_ANALYTICS,
    ),
    (
        "There are no photo uploads, third-party fonts or ads. Only page views are "
        "counted with Google Analytics 4; photo contents are never sent.",
        EN_ANALYTICS,
    ),
    (
        "아니요. 모든 처리는 이 브라우저 탭 안에서 끝나고, 외부 전송 경로를 막아 두었습니다. "
        "회원가입도 없고, 새로 고치면 사진은 사라집니다.",
        "아니요. 사진 처리는 이 브라우저 탭 안에서 끝나고, 사진 파일은 어디로도 전송되지 "
        "않습니다. 페이지 방문 수만 Google Analytics 4로 집계하고, 무료 운영을 위한 호스팅 "
        "비용을 충당하려고 Google 광고를 게재할 수 있습니다. 광고가 사진을 읽는 일은 없고, "
        "회원가입도 없으며 새로 고치면 사진은 사라집니다.",
    ),
    (
        "No. Everything happens inside this browser tab and outbound connections are "
        "blocked by the page policy. No account, and reloading clears the photo.",
        "No. The photo is processed inside this browser tab and never sent anywhere. "
        "Page views are counted with Google Analytics 4, and Google ads may be shown to "
        "cover the hosting cost of the free service; ads never read your photo. "
        "No account, and reloading clears the photo.",
    ),
)


def allow_third_party_in_csp(html: str) -> str:
    """Let the GA4 tag and Google AdSense run under the page's own CSP.

    Only the directives they need are widened: script-src for gtag.js and the ad
    code, connect-src for measurement and ad requests, img-src for beacons and
    creatives, and frame-src for ad slots (a tool page without frame-src falls
    back to default-src 'self', which blocks every ad iframe, so the directive is
    created when it is missing). The Cloudflare Web Analytics beacon the edge
    injects needs script-src and connect-src as well (CF_HOSTS). Everything else
    (object-src, base-uri,
    form-action, no 'unsafe-inline') stays, and already-listed hosts are skipped
    so a re-sync never duplicates them.
    """

    def fix(match: re.Match) -> str:
        policy = match.group(1)
        directives = [d.strip() for d in policy.split(";") if d.strip()]
        names = [d.partition(" ")[0] for d in directives]
        out = []
        for directive in directives:
            name, _, value = directive.partition(" ")
            sources = value.split()
            if name in ("script-src", "connect-src", "img-src", "frame-src"):
                if sources == ["'none'"]:
                    sources = ["'self'"]
                hosts = list(GA_HOSTS) if name != "frame-src" else []
                hosts += list(AD_HOSTS[name])
                hosts += list(CF_HOSTS.get(name, ()))
                for host in hosts:
                    if host not in sources:
                        sources.append(host)
            out.append(" ".join([name] + sources))
        if "frame-src" not in names:
            frame = "frame-src " + " ".join(AD_HOSTS["frame-src"])
            if "object-src" in names:
                out.insert(names.index("object-src"), frame)
            else:
                out.append(frame)
        return '<meta http-equiv="Content-Security-Policy" content="' + "; ".join(out) + '">'

    return re.sub(
        r'<meta http-equiv="Content-Security-Policy" content="([^"]*)"\s*/?>',
        fix,
        html,
        flags=re.I,
    )


def replace_claims(text: str) -> str:
    """Rewrite copy that the GA4 tag would make untrue (kept idempotent)."""
    for old, new in CLAIM_FIXES:
        text = text.replace(old, new)
    return text


def fix_claims(path: str) -> list:
    """Apply replace_claims() to a file of a copied tool (kept idempotent)."""
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as fh:
        original = fh.read()
    text = replace_claims(original)
    if text != original:
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(text)
        return [os.path.relpath(path)]
    return []

NAV = (
    '<nav class="tb-hub" aria-label="HandyfulTools - all tools">'
    '<a href="/">All tools</a>'
    '<a href="/about/">About</a>'
    '<a href="/privacy/">Privacy</a>'
    '<a href="/terms/">Terms</a>'
    '<a href="/contact/">Contact</a>'
    '<span class="tb-hub-note">HandyfulTools &middot; runs in your browser</span>'
    "</nav>"
)


def main() -> int:
    path, base, slug, name = sys.argv[1:5]
    base = base.rstrip("/")
    url = f"{base}/{slug}/"
    with open(path, encoding="utf-8") as fh:
        html = fh.read()

    changed = []

    # 1. the hub must be indexable
    new = re.sub(r'<meta name="robots" content="[^"]*noindex[^"]*"\s*/?>', "", html, flags=re.I)
    if new != html:
        changed.append("robots-noindex removed")
        html = new

    # 2. canonical, og:url and JSON-LD url point at the hub path
    if re.search(r'<link rel="canonical"', html, flags=re.I):
        new = re.sub(r'<link rel="canonical" href="[^"]*"', f'<link rel="canonical" href="{url}"', html, flags=re.I)
    else:
        anchor = '</title>' if '</title>' in html else '</head>'
        new = html.replace(anchor, anchor + f'\n<link rel="canonical" href="{url}">', 1)
    if new != html:
        changed.append("canonical")
        html = new
    new = re.sub(r'<meta property="og:url" content="[^"]*"', f'<meta property="og:url" content="{url}"', html, flags=re.I)
    if new != html:
        changed.append("og:url")
        html = new
    new = re.sub(r'("url"\s*:\s*")https?://[^"]*"', f'\\1{url}"', html)
    if new != html:
        changed.append("json-ld url")
        html = new
    new = re.sub(r'<!--\s*SEO 기준 호스트는.*?-->', '', html, flags=re.S)
    if new != html:
        changed.append("stale host comment")
        html = new

    # 3. remove the "preview / no ads" footer note that is no longer true of the
    #    hub copy; the footer nav below replaces it.
    new = re.sub(
        r'<span[^>]*data-i18n="footerPreview"[^>]*>.*?</span>',
        "",
        html,
        flags=re.S | re.I,
    )
    if new != html:
        changed.append("preview note")
        html = new
    new = re.sub(
        r"<span>Preview · .*?</span>",
        "",
        html,
        flags=re.S,
    )
    if new != html:
        changed.append("preview note (literal)")
        html = new

    # 4. footer nav + stylesheet, once
    if "tb-hub" not in html:
        if "<link rel=\"stylesheet\" href=\"/hub-foot.css\">" not in html:
            html = html.replace("</head>", '<link rel="stylesheet" href="/hub-foot.css">\n</head>', 1)
        if "</footer>" in html:
            html = html.replace("</footer>", "</footer>\n" + NAV, 1)
        else:
            html = html.replace("</body>", NAV + "\n</body>", 1)
        changed.append("footer nav")

    # 5. Google Analytics 4 on every tool copy — the hub measures page views on
    #    all of them (privacy §2). Idempotent: a second run adds nothing.
    new = allow_third_party_in_csp(html)
    if new != html:
        changed.append("csp for GA4/ads")
        html = new
    if GA_ID not in html:
        if "</head>" in html:
            html = html.replace("</head>", GA_SNIPPET + "\n</head>", 1)
            changed.append("GA4 tag")
        else:
            print(f"WARN {path}: no </head>, GA4 tag not added", file=sys.stderr)
    # 5b. Google AdSense — the publisher tag verification and ad serving look for.
    #     Same rule as the hub's own pages (scripts/adsense_tag.py): one tag, and a
    #     re-sync that already finds the publisher ID adds nothing.
    html, added = ensure_adsense(html)
    if added:
        changed.append("AdSense tag")
    elif ADSENSE_CLIENT not in html:
        print(f"WARN {path}: no </head>, AdSense tag not added", file=sys.stderr)

    fixed = fix_claims(os.path.join(os.path.dirname(path), "src", "i18n.js"))
    claimed = replace_claims(html)
    if claimed != html:
        html = claimed
        fixed.append(os.path.relpath(path))
    if fixed:
        changed.append("analytics copy updated")

    # 6. sanity: nothing may point at the old preview host
    leftovers = re.findall(r'content="[^"]*noindex[^"]*"', html)
    if leftovers:
        print(f"WARN {path}: robots meta still present {leftovers}", file=sys.stderr)

    with open(path, "w", encoding="utf-8") as fh:
        fh.write(html)
    print(f"{path}: {', '.join(changed) if changed else 'no change'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
