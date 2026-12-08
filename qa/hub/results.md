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

---

## S005 · S006 실제 도구 구현 — 로컬·라이브 검증 (2026-12-08, #14 · PR #15)

이번 회차에서 PassportShot(`/passport-photo/`)과 SwiftInvoice(`/invoice-generator/`)가 랜딩에서 실제 도구로 바뀌었다. 아래는 배포 후 기록이다.

### 로컬 (`python3 scripts/qa-hub.py`)

- 환경: 저장소 루트에서 `python3 -m http.server 8765`, Chromium 145(Playwright). 이 환경의 Chromium은 시스템 라이브러리(`libnspr4`·`libnss3` 등)가 없어, Debian 패키지를 작업 폴더에 풀어 `LD_LIBRARY_PATH`로 붙여 실행했다(저장소에는 영향 없음).
- 결과: **실패 0건.** 12개 페이지 × 390/1440 px 모두 HTTP 200, `scrollWidth - innerWidth = 0`, 콘솔 오류 0, 내부 링크 전부 200/301/302.
- 도구 6종 전부 통과. 이번에 추가한 두 개:
  - **PassportShot**: `exif-original.jpg` 업로드 → 캔버스 600×600에 픽셀 채움(360,000 px) → 규격 `한국 여권`으로 변경(`35 × 45 mm · 413 × 531 px`) → `passport-kr-413x531.jpg`·`passport-sheet-4x6-kr-6up.jpg` 다운로드, 캔버스 413×531.
  - **SwiftInvoice**: 기본 합계 `$3,146.00` → 할인 10% `$2,831.40` → 품목 추가 후 4행 → 문서 언어 KO에서 `청구서` → 인쇄 미디어에서 입력 폼 `display:none`, 용지 폭 794 px(A4).
- 추가 확인(같은 로컬 서버): 드래그·확대 150%·회전 8°·가이드 토글이 캔버스 픽셀에 반영, 아이폰 UA·`canShare` 없음에서 결과 모달(`passport-us-600x600.jpg · 232 KB`) 폴백, JSON 내보내기→새 문서→불러오기로 거래처 복원, `page.pdf()` 1페이지 A4(158 KB).

### 라이브 (Cloudflare Pages, 2026-12-08)

| URL | 결과 |
|---|---|
| `/` | 200, 390/1440 가로 넘침 0, 콘솔 오류 0 — 도구 카드 6개(모두 Live) |
| `/passport-photo/` | 200, 390/1440 넘침 0, `noindex` 없음, 제목 `PassportShot — passport & visa photos sized to spec in 30 seconds` |
| `/invoice-generator/` | 200, 390/1440 넘침 0, `title` 갱신 |
| `/about/`, `/privacy/`, `/terms/`, `/contact/`, S001~S004 경로 | 200, 넘침 0 |
| `/sitemap.xml` | 200, `/passport-photo/`·`/invoice-generator/` 포함 |
| GitHub Pages 미러 `/passport-photo/`, `/invoice-generator/` | 200 (같은 제목) |

라이브 도구 동작: 사진 업로드 → 한국 여권 규격 → `passport-kr-413x531.jpg`(413×531)와 `passport-sheet-4x6-kr-6up.jpg`(957 KB, 6장) 생성. 인보이스는 단가 수정·10% 할인·품목 추가 후 `$2,633.40`, 인쇄 미디어에서 폼 숨김·용지 794 px, `page.pdf()` 1페이지 A4.

증거 파일: `passport-photo-desktop.jpg`·`passport-photo-mobile.jpg`·`invoice-generator-desktop.jpg`·`invoice-generator-mobile.jpg`(로컬 1440/390), `home-desktop.jpg`·`home-mobile.jpg`, `results.json`(로컬 자동 점검 원본).

### 남은 것

- 아이폰 Safari 실기기에서 공유 시트 저장(코드 경로는 S001/S002와 동일하지만 기기 확인은 아직).
- GA4 실시간 리포트에서 `tool_view`·`download_photo`·`download_sheet`·`print` 수신 확인.
- 검색 노출: 색인 요청은 배포 후 별도 단계.
