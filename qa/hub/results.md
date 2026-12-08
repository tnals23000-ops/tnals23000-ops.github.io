# Hub QA — 2026-12-08 (HUB-01, #8)

Live targets checked after merge: Cloudflare Pages (primary) and GitHub Pages (mirror).
Browser: remote Chromium (Chrome on Windows), viewport 1920×945 for desktop shots; 390 px
width checked inside an iframe so media queries run against a real 390 px viewport.

## HTTP

| URL | Cloudflare | GitHub Pages |
|---|---|---|
| `/` | 200 · `Toolbox — free browser tools…` | 200 · same |
| `/about/` | 200 | 200 |
| `/privacy/` | 200 | 200 |
| `/terms/` | 200 | 200 |
| `/contact/` | 200 | 200 |
| `/instagrid-cropper/` | 200 (copy, canonical → pages.dev) | 200 (project page) |
| `/image-compressor/` | 200 (copy, `noindex` removed) | 200 (project page, still `noindex` in that repo) |
| `/random-picker/` | 200 (copy) | 200 (project page) |
| `/exif-cleaner/` | 200 (copy) | 200 (project page) |
| `/hub-foot.css`, `/hub.js`, `/sitemap.xml`, `/robots.txt` | 200 | 200 |
| `/nonexistent-xyz/` | **404** (real 404 page, no SPA fallback) | 404 |

## Responsive

All nine indexable pages measured in a 390 px and a 1440 px viewport:
`document.documentElement.scrollWidth == clientWidth` in both — no horizontal overflow.
Screenshots: `home-desktop-1440.png`, `home-mobile-390.png`, `privacy-desktop-1440.png`.

## Language switch

Home page EN → KR switched by the header button: headline, lead, cards, FAQ and the
document title all changed (`Toolbox — 사진·이름·파일을 위한 무료 브라우저 도구`).
Without JavaScript the page stays in English; the Korean text is not in the HTML.

## Tools (Cloudflare copies)

| Tool | Action performed | Result |
|---|---|---|
| PickDraw `/random-picker/` | pasted 5 names, drew 3 | results list filled, no repeats |
| FrameFit `/image-compressor/` | uploaded `exif-original.jpg` (10.6 KB) at 100 KB | reported already under target, download enabled |
| FrameFit `/image-compressor/` | uploaded `high-detail-1.jpg` at 20 KB | reported the target is unreachable at that pixel size and offered the resize step instead of silently shrinking |
| cleanshot `/exif-cleaner/` | uploaded `exif-original.jpg` | found GPS/device fields, cleaned, re-checked → 0 remaining |
| InstaGrid `/instagrid-cropper/` | clicked "샘플로 채우기" | 3-column grid filled with 8 sample cells + 1 empty cell, editor ready |

`instagrid-samples-desktop.png` shows the filled grid.

## Footer navigation on tool pages

`framefit-footer-nav.png` — the injected row (`All tools · About · Privacy · Terms ·
Contact · Toolbox · runs in your browser`) sits on its own line under each tool's own
footer, in the tool's muted colour, at every width.

## Not verified here

- `scripts/qa-hub.py` (the automated browser pass) could not run in the work environment:
  its Chromium is missing system libraries (`libnspr4`, `libnss3`). The checks above were
  done with the remote browser instead and are the record for this round.
- GA4 reception on the hub pages (script tag present; confirm in the GA4 realtime report).
- Real devices: iPhone Safari share-sheet saving on the hub copies (the same code was
  already checked on the tool repositories' own deployments).
