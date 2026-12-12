# tnals23000-ops.github.io — HandyfulTools hub

The hub site for the small browser tools in `tnals23000-ops`. One domain, one
navigation, one set of policy pages; every working tool is served under a path
on this host as well as from its own repository.

Published from `main` to:

- **Custom domain — canonical:** <https://handyfultools.com/> (Cloudflare Pages,
  custom domain on the `tnals23000-ops` Pages project; this is the host every
  `canonical`, `og:url`, sitemap entry and JSON-LD `url` names)
- **Cloudflare Pages — preview:** <https://tnals23000-ops.pages.dev/> (same
  deployment, no canonical of its own)
- **GitHub Pages — mirror:** <https://tnals23000-ops.github.io/> (kept for the
  existing search registrations; it serves the same files, whose canonical
  points at the custom domain)

## What is where

| Path | What it is | Indexed |
|---|---|---|
| `/` | Home: tool cards, how it works, FAQ, privacy notes | yes |
| `/instagrid-cropper/` | InstaGrid Cropper (S001) — copy of `instagrid-cropper@main` | yes |
| `/image-compressor/` | FrameFit (S002) — copy of `image-compressor@main` | yes |
| `/random-picker/` | PickDraw (S003) — copy of `random-picker@main` | yes |
| `/exif-cleaner/` | cleanshot (S004) — copy of `exif-cleaner@main` | yes |
| `/about/` | About: what the site is, how it is built, who runs it | yes |
| `/privacy/` | Privacy Policy incl. GA4 and AdSense cookie notice | yes |
| `/terms/` | Terms of Service | yes |
| `/contact/` | Contact: email, bug reports, privacy requests | yes |
| `/passport-photo/` | PassportShot (S005) — passport/visa photo cropper, built in this repository | yes |
| `/invoice-generator/` | SwiftInvoice (S006) — invoice/quote builder, built in this repository | yes |
| `/signature-maker/` | SignForge (S007) — signature maker and sign-a-document page, built in this repository | yes |
| `/hub-foot.css` | Footer navigation shared by the tool copies | — |
| `/hub.js` | EN/KR toggle for the hub pages | — |
| `/robots.txt`, `/sitemap.xml` | Search entry points | — |
| `/ads.txt` | AdSense authorisation line for `pub-3808721364801028` | — |
| `/404.html` | Real 404 for Cloudflare Pages (no SPA fallback) | — |

## The tool copies

GitHub Pages gives a project repository precedence over a folder with the same
name in this repository, so the four tool paths (S001–S004) are served on
**github.io** by the tool repositories themselves and on **Cloudflare Pages /
handyfultools.com** by the copies kept here. The copies are generated, never edited by hand. S005
(`/passport-photo/`), S006 (`/invoice-generator/`) and S007 (`/signature-maker/`) have no separate repository:
they are first-party pages in this repository, so `sync-tools.sh` never touches
them.

```bash
bash scripts/sync-tools.sh      # clones/updates each tool repo, copies its static
                                # files here, then patches the copy:
                                #   - removes the robots noindex
                                #   - points canonical / og:url / JSON-LD at the hub
                                #   - adds the /hub-foot.css footer navigation
                                #   - adds the GA4 page-view tag (G-CRRRHXYT9K) once
                                #   - adds the Google AdSense tag (ca-pub-3808721364801028) once
                                #   - lets that tag and Google AdSense through the page's CSP
                                #     (ad hosts, plus frame-src for the ad iframes)
                                #   - updates stale copy that says there are no analytics/ads
python3 scripts/add-adsense-hub-pages.py   # same AdSense tag on the hub's own eight pages
python3 scripts/check-hub.py    # links, assets, translation keys, noindex, ads.txt, AdSense tag
```

Run `sync-tools.sh` after a tool repository changes, and commit the result. The
tool source repositories are only read by the script.

What the patch deliberately does **not** do: it does not place ads and does not
rewrite anything else about the tools. It does add the two third-party tags the
hub itself uses: the GA4 page-view tag and the Google AdSense tag. Both are
file scripts (`/hub-ga.js` for the measurement snippet,
`pagead2.googlesyndication.com` for AdSense), so a page keeps
`script-src 'self'` without `'unsafe-inline'`. The CSP it widens names the GA
hosts and the AdSense hosts (`pagead2.googlesyndication.com`,
`googleads.g.doubleclick.net`, `adservice.google.com`,
`tpc.googlesyndication.com`, `ep1/ep2.adtrafficquality.google`, …) in
`script-src`, `connect-src` and `img-src`, and creates `frame-src` for the ad
iframes when the page has none — `object-src`, `base-uri` and `form-action` stay
`'none'`. Pages that carry no CSP at all (S001) are left that way. Sentences
that said a tool carried no analytics or no ads are corrected to what the hub
actually does — anonymous page views and Google ads that fund the free hosting,
never file or list contents — which is what `/privacy/` already describes for
every tool. Re-run `sync-tools.sh` if those sentences change in a
tool repository.

## Changing the host

The published host is held in one place:

```bash
bash scripts/set-site-base.sh https://new-domain.example
```

It rewrites the absolute URLs in the hub pages, `robots.txt` and `sitemap.xml`,
updates `scripts/site-base.txt`, and re-syncs the tool copies so their canonical
URLs follow. Use it when the custom domain is connected.

## QA

- `scripts/check-hub.py` — static checks, safe to run before every push.
- `scripts/qa-hub.py` — browser pass over every page at 390 px and 1440 px with
  screenshots and tool smoke tests; needs a local server on `127.0.0.1:8765`
  and Playwright. Evidence lands in `qa/hub/`.

## Notes for whoever reads this next

- The four synced tool pages (S001–S004) are Korean-first with an English toggle;
the hub pages and S005/S006 are English-first with a Korean (and, for the
invoice document, a separate document language). That is why the home page reads
in English while `/image-compressor/` opens in Korean.
- The wordmark is **HandyfulTools**, matching the domain `handyfultools.com`
  (renamed from the working name "Toolbox" on 9 December 2026 in #21). Change it
  in the pages, `scripts/patch-tool-page.py` (footer nav), `README.md` — and
  re-run `sync-tools.sh` so the tool copies pick up the new nav text.
- `scripts/set-site-base.sh` only rewrites the hub pages, `robots.txt` and
  `sitemap.xml`, and re-patches the tool copies. The three first-party tool pages
  (`/passport-photo/`, `/invoice-generator/`, `/signature-maker/`) and the site address written into
  the Privacy Policy and Terms prose are not covered by it — check them by hand
  when the host changes.
- `ads.txt` at the root is the AdSense authorisation line
  `google.com, pub-3808721364801028, DIRECT, f08c47fec0942fa0`; `check-hub.py`
  fails if it drifts. The publisher ID and the tag live in
  `scripts/adsense_tag.py` — change them there, then re-run
  `add-adsense-hub-pages.py` (it adds nothing when the ID is already present)
  and `sync-tools.sh`. Ads are not placed yet: approval comes first.
