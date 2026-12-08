# tnals23000-ops.github.io — Toolbox hub

The hub site for the small browser tools in `tnals23000-ops`. One domain, one
navigation, one set of policy pages; every working tool is served under a path
on this host as well as from its own repository.

Published from `main` to:

- **Cloudflare Pages — primary:** <https://tnals23000-ops.pages.dev/>
- **GitHub Pages — mirror:** <https://tnals23000-ops.github.io/>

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
| `/hub-foot.css` | Footer navigation shared by the tool copies | — |
| `/hub.js` | EN/KR toggle for the hub pages | — |
| `/robots.txt`, `/sitemap.xml` | Search entry points | — |
| `/404.html` | Real 404 for Cloudflare Pages (no SPA fallback) | — |

## The tool copies

GitHub Pages gives a project repository precedence over a folder with the same
name in this repository, so the four tool paths (S001–S004) are served on
**github.io** by the tool repositories themselves and on **Cloudflare Pages** by
the copies kept here. The copies are generated, never edited by hand. S005
(`/passport-photo/`) and S006 (`/invoice-generator/`) have no separate repository:
they are first-party pages in this repository, so `sync-tools.sh` never touches
them.

```bash
bash scripts/sync-tools.sh      # clones/updates each tool repo, copies its static
                                # files here, then patches the copy:
                                #   - removes the robots noindex
                                #   - points canonical / og:url / JSON-LD at the hub
                                #   - adds the /hub-foot.css footer navigation
python3 scripts/check-hub.py    # links, assets, translation keys, noindex
```

Run `sync-tools.sh` after a tool repository changes, and commit the result. The
tool source repositories are only read by the script.

What the patch deliberately does **not** do: it does not add advertising code,
relax the tool pages' Content-Security-Policy, or rewrite privacy claims inside
the tools (S002's FAQ still says "no ads"). Those belong to the AdSense step and
must be done in the tool repositories first.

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
- The "Toolbox" wordmark is a working name; rename it in the pages and in
  `scripts/` once the domain is chosen.
- `ads.txt` is intentionally absent until an AdSense publisher ID exists.
