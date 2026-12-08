#!/usr/bin/env python3
"""Make a tool page fit under the hub: no noindex, hub canonical, footer nav.

Used by scripts/sync-tools.sh on every copied tool page. The source pages stay
untouched in their own repositories; this only touches the copy in the hub.

Usage: patch-tool-page.py <file> <site-base> <tool-slug> <tool-name>
Example: patch-tool-page.py image-compressor/index.html https://example.com image-compressor FrameFit
"""
import re
import sys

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

    # 5. sanity: nothing may point at the old preview host
    leftovers = re.findall(r'content="[^"]*noindex[^"]*"', html)
    if leftovers:
        print(f"WARN {path}: robots meta still present {leftovers}", file=sys.stderr)

    with open(path, "w", encoding="utf-8") as fh:
        fh.write(html)
    print(f"{path}: {', '.join(changed) if changed else 'no change'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
