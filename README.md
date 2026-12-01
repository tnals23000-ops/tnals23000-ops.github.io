# tnals23000-ops.github.io — tool hub

GitHub Pages root for the small web tools in `tnals23000-ops`.

| Path | What it is | Status |
|---|---|---|
| `/instagrid-cropper/` | InstaGrid Cropper (S001) — served from its own repo | live preview |
| `/image-compressor/` | FrameFit (S002) — served from its own repo | live preview |
| `/random-picker/` | Random picker (S003) — served from its own repo | live preview |
| `/exif-cleaner/` | EXIF cleaner (S004) — served from its own repo | live preview |
| `/passport-photo/` | **PassportShot** — gate-2 landing test for a passport/visa photo maker (S005) | pre-launch sample, `noindex` |
| `/invoice-generator/` | **SwiftInvoice** — gate-2 landing test for an invoice/quote builder (S006) | pre-launch sample, `noindex` |

The two landing tests exist to measure demand before any product code is written:
one page, one promise, one button, GA4 events (`page_view`, `cta_click`, `share_click`,
`spec_select`, `sample_toggle`, `lang_switch`). Nothing is sold or signed up for, and no
photo or document is uploaded anywhere. See `qa/live/results.json` for the checks that ran
on the published pages.

Both pages are English-first with a Korean toggle (`hreflang` en / ko / x-default) and use
the `'Helvetica Neue', Helvetica, Arial, sans-serif` stack with no external assets other
than the GA4 tag.
