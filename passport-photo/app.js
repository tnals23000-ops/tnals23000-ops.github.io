/* PassportShot — passport / visa / ID photo cropper.
   Runs entirely in the browser: the file is read with createImageBitmap or an
   <img> element, drawn to a canvas, and saved from that canvas. Nothing is
   uploaded; there is no network call except GA4. */
(function () {
  'use strict';

  var LP = 'passport-photo';

  var KO = {
    'nav.badge': '무료 · 가입 없음 · 업로드 없음',
    'hero.eyebrow': '여권 · 비자 · 증명사진',
    'hero.title': '규격에 맞는 여권사진, 여기서 30초에 자릅니다.',
    'hero.lead': '서류를 고르고, 머리가 안내선 안에 오도록 사진을 옮기고 키운 뒤, 정확한 픽셀 파일이나 재단선이 있는 4×6인치 인화 시트로 내려받으세요.',
    'hero.micro': '무료, 계정 없음. 사진은 이 브라우저 탭에서만 읽고 서버로 보내지 않습니다 — 보낼 서버가 없습니다.',
    'hero.stampk': '규격 6종',
    'ui.step1': '내 사진',
    'ui.replace': '다른 사진',
    'ui.choose': '사진 고르기',
    'ui.drophint': '또는 여기에 끌어다 놓기 — JPEG, PNG, WebP',
    'ui.nothing': '업로드하지 않습니다. 파일은 이 탭 안에만 있습니다.',
    'ui.step2': '서류 선택',
    'chip.us': '미국 여권 · 2×2 in',
    'chip.kr': '한국 여권 · 35×45',
    'chip.schengen': '솅겐 비자 · 35×45',
    'chip.jp': '일본 여권 · 35×45',
    'chip.in': '인도 여권 · 2×2 in',
    'chip.kr34': '한국 증명 · 3×4 cm',
    'ui.step3': '머리 맞추기',
    'ui.zoom': '확대',
    'ui.rotate': '회전',
    'ui.bright': '밝기',
    'ui.contrast': '대비',
    'ui.guides': '머리 안내선',
    'ui.reset': '처음 위치로',
    'ui.format': '파일',
    'ui.download': '사진 내려받기',
    'ui.sheet': '시트',
    'ui.sheetbtn': '4×6 시트 내려받기',
    'ui.sheethint': '4×6인치 인화지에 100% 크기로 인쇄하세요.',
    'ui.stageempty': '사진을 고르면 여기에 보입니다',
    'ui.stagehint': '끌어서 위치 이동 · 두 손가락이나 스크롤로 확대 · 점선은 규격이 요구하는 머리와 눈 위치입니다.',
    'ui.f.size': '인쇄 크기',
    'ui.f.head': '머리 길이',
    'ui.f.bg': '배경',
    'specs.kicker': '확인한 규격',
    'specs.title': '추측이 아니라 공개 안내문에서 옮겼습니다.',
    'specs.th.1': '서류',
    'specs.th.2': '크기',
    'specs.th.3': '머리 길이',
    'specs.th.4': '배경',
    'specs.th.5': '파일 픽셀',
    't.us': '미국 여권·비자',
    't.us.head': '25–35 mm (1–1⅜ in)',
    't.white': '흰색 또는 밝은 흰색 단색',
    't.kr': '한국 여권',
    't.kr.head': '32–36 mm',
    't.schengen': '솅겐 비자',
    't.face': '화면의 70–80%',
    't.light': '밝은 단색',
    't.jp': '일본 여권',
    't.jp.head': '약 34 mm (32–36 mm)',
    't.in': '인도 여권·비자',
    't.in.head': '25–35 mm',
    't.kr34': '한국 증명사진 (3×4 cm)',
    't.kr34.head': '25–30 mm',
    'specs.note': '출처: 미국 국무부 DS-11 사진 안내, 외교부 여권사진 규격 안내, France-Visas 사진 요건(솅겐), 일본 외무성 여권 사진 안내, 인도 공관 여권사진 지침. 확인일 2026-12-08. 픽셀 값은 300dpi 인쇄 기준이며, 온라인 접수 포털은 다른 한도를 요구할 수 있습니다 — 내려받는 파일은 이 픽셀을 쓰니 접수 전에 포털을 확인하세요. 접수처에 한 번 더 확인하세요.',
    'how.kicker': '이렇게 동작합니다',
    'how.title': '세 단계, 계정 필요 없음.',
    'how.1.t': '서류를 고르세요',
    'how.1.b': '여권·비자·증명사진 — 고른 나라에 맞춰 크기·머리 길이·픽셀이 따라옵니다.',
    'how.2.t': '머리 위치를 맞추세요',
    'how.2.b': '머리 꼭대기가 점선 사이에 오도록 끌고 확대하고 돌립니다. 밝기와 대비는 직접 조절할 수 있고, 얼굴은 보정하지 않습니다.',
    'how.3.t': '파일 또는 시트로 저장',
    'how.3.b': '온라인 접수용 정확한 픽셀 파일 하나, 또는 사진관에서 쓸 재단선 있는 4×6인치 시트(사진 6장).',
    'caveat.kicker': '믿기 전에',
    'caveat.title': '편집한 사진을 받지 않는 접수처가 있습니다.',
    'caveat.body': '외교부 안내는 사진 편집 프로그램이나 AI 보정으로 임의 수정한 사진을 받지 않고, 미국 여권 사진도 “디지털 변형 불가”입니다. 자르기·크기 조정·밝기는 배치 작업이지만 배경 교체나 피부 보정은 다를 수 있습니다. 그래서 이 도구는 얼굴을 보정하지 않고, 저장 파일에는 안내선을 넣지 않으며, 사진이 “통과한다”고 약속하지 않습니다. 접수처 규정을 확인하세요.',
    'price.kicker': '무료인 것',
    'price.title': '무료여야 할 것은 무료로.',
    'price.body': '모든 규격, 안내선, 단일 파일, 인쇄 시트가 무료이고 워터마크도 가입도 없습니다. 나중에 유료가 될 것은 부가 기능(국가 추가, 배경 정리)이고 무료 핵심은 그대로 둡니다.',
    'faq.kicker': '질문',
    'faq.title': '사진을 어딘가에 올리기 전에.',
    'faq.q1': '사진이 서버로 올라가나요?',
    'faq.a1': '아니요. 이 브라우저 탭의 자바스크립트가 파일을 읽어 캔버스에 그리고 거기서 저장합니다. 업로드 단계도, 파일을 보관하는 저장소도, 사본을 가질 계정도 없습니다. 탭을 닫으면 사라집니다.',
    'faq.q2': '아이폰에서도 되나요?',
    'faq.a2': '네, iOS Safari와 Chrome에서 됩니다. 내려받기를 누르면 공유 시트가 열려 사진첩이나 파일로 저장할 수 있습니다. 공유 시트를 쓸 수 없으면 결과가 미리보기로 열리고, 이미지를 길게 눌러 저장할 수 있습니다.',
    'faq.q3': 'HEIC 사진은요?',
    'faq.a3': 'Safari는 HEIC를 열지만 데스크톱 브라우저는 대부분 못 엽니다. 브라우저가 파일을 읽지 못하면 깨진 사진을 보여 주는 대신 그렇다고 알려 줍니다 — 사진 앱에서 JPEG로 내보낸 뒤 다시 시도하세요.',
    'faq.q4': '이 사진이 통과하나요?',
    'faq.a4': '크기·머리 길이·픽셀처럼 반려되는 기계적 이유는 맞춰 줍니다. 다만 조명·안경 반사·표정·배경 균일함은 판단할 수 없습니다. 수수료를 내기 전에 접수처 체크리스트를 읽으세요.',
    'faq.q5': '왜 자르기와 밝기만 되고 배경 제거는 없나요?',
    'faq.a5': '여러 접수처가 배경 교체를 디지털 변형으로 보기 때문입니다. 고르게 밝은 실제 벽이 그럴듯한 가짜 배경보다 안전합니다. 밝기·대비를 넣은 것은 사진관도 그렇게 조정하기 때문입니다.',
    'faq.q6': '4×6 시트에는 무엇이 들어가나요?',
    'faq.a6': '고른 규격 사진을 재단선과 함께 최대한 많이 배치합니다: 35×45 mm 여섯 장, 또는 2×2 in 두 장에서 여섯 장. 파일은 1200 × 1800 px(300dpi 기준 4 × 6 in)입니다. 100% 크기로 인쇄하세요 — “페이지에 맞추기”는 사진을 줄여 규격을 깨뜨립니다.',
    'footer.disclaimer': '정부·대사관·여권사무소와 무관합니다. 규격은 바뀌니 접수처에 꼭 확인하세요.',
    'share.label': '이 도구 공유하기',
    'footer.more': '다른 무료 도구',
    'footer.fine': '가입 없음 · 결제 없음 · 사진은 기기 밖으로 나가지 않습니다',
    'modal.title': '사진이 준비됐습니다',
    'modal.hold': '이미지를 길게 눌러 사진첩에 저장하거나, 내려받기를 누르세요.',
    'modal.share': '저장 / 공유',
    'modal.download': '내려받기',
    'modal.close': '닫기'
  };

  var TITLE_KO = 'PassportShot — 여권·비자 사진 규격 맞춤 (무료, 브라우저에서)';
  var DESC_KO = '국가를 고르면 여권·비자 규격에 맞춰 사진을 자르고, 정확한 픽셀 파일이나 4×6 인화 시트로 내려받는 무료 도구입니다. 사진은 서버로 전송되지 않습니다.';
  var TITLE_EN = document.title;
  var DESC_EN = (document.querySelector('meta[name="description"]') || {}).content || '';

  /* spec: w/h in mm, px/py at 300 dpi, head range in mm, chin margin in mm,
     eye band measured from the bottom edge in mm (optional). */
  var SPECS = {
    us:      { mm: [51, 51], px: [600, 600], head: [25, 35], chin: 6,   eye: [28, 35], bg: 'white' },
    kr:      { mm: [35, 45], px: [413, 531], head: [32, 36], chin: 3,   bg: 'white' },
    schengen:{ mm: [35, 45], px: [413, 531], head: [32, 36], chin: 4,   bg: 'light' },
    jp:      { mm: [35, 45], px: [413, 531], head: [32, 36], chin: 3,   bg: 'white' },
    'in':    { mm: [51, 51], px: [600, 600], head: [25, 35], chin: 6,   bg: 'white' },
    kr34:    { mm: [30, 40], px: [354, 472], head: [25, 30], chin: 2.5, bg: 'white' }
  };

  var NAMES = {
    en: { us: 'US passport & visa', kr: 'Korea passport', schengen: 'Schengen visa', jp: 'Japan passport', in: 'India passport', kr34: 'Korea ID photo' },
    ko: { us: '미국 여권·비자', kr: '한국 여권', schengen: '솅겐 비자', jp: '일본 여권', in: '인도 여권', kr34: '한국 증명사진' }
  };
  var HEADS = {
    en: { us: '25–35 mm', kr: '32–36 mm', schengen: 'face 70–80%', jp: '≈34 mm', in: '25–35 mm', kr34: '25–30 mm' },
    ko: { us: '25–35 mm', kr: '32–36 mm', schengen: '화면의 70–80%', jp: '약 34 mm', in: '25–35 mm', kr34: '25–30 mm' }
  };
  var BGS = {
    en: { white: 'plain white', light: 'plain light' },
    ko: { white: '흰색 단색', light: '밝은 단색' }
  };
  var T = {
    en: {
      upload: 'Reading the photo…',
      toobig: 'That file is over 40 MB — try a smaller one.',
      notimage: 'That file is not an image this browser can open. HEIC files work in Safari; export a JPEG from Photos and try again.',
      loaded: 'Photo loaded. Drag to line up the head.',
      saved: 'Saved',
      savedSheet: 'Sheet saved',
      nocanvas: 'Choose a photo first.',
      sheetcap: function (name, mm, n) { return name + ' · ' + mm + ' mm · ' + n + ' photos · 300 dpi'; },
      mm: 'mm', px: 'px',
      copied: 'Link copied'
    },
    ko: {
      upload: '사진을 읽는 중…',
      toobig: '40MB가 넘는 파일입니다 — 더 작은 파일로 시도하세요.',
      notimage: '이 브라우저가 열 수 없는 파일입니다. HEIC는 Safari에서 열리고, 사진 앱에서 JPEG로 내보낸 뒤 다시 시도하세요.',
      loaded: '사진을 불러왔습니다. 끌어서 머리를 맞추세요.',
      saved: '저장했습니다',
      savedSheet: '시트를 저장했습니다',
      nocanvas: '먼저 사진을 고르세요.',
      sheetcap: function (name, mm, n) { return name + ' · ' + mm + ' mm · ' + n + '장 · 300 dpi'; },
      mm: 'mm', px: 'px',
      copied: '링크를 복사했어요'
    }
  };

  var lang = 'en';
  var specId = 'us';
  var state = {
    img: null, w: 0, h: 0, zoom: 100, rotate: 0, bright: 100, contrast: 100,
    panX: 0, panY: 0, guides: true
  };

  var $ = function (id) { return document.getElementById(id); };
  var preview = $('preview');
  var pctx = preview.getContext('2d');
  var fileInput = $('file');
  var drop = $('drop');
  var stageEmpty = $('stage-empty');

  function track(name, params) {
    var payload = Object.assign({ lp: LP, lang: lang, spec: specId }, params || {});
    if (typeof window.gtag === 'function') window.gtag('event', name, payload);
    else (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, payload));
  }

  function t(key) { return (T[lang] && T[lang][key]) || T.en[key]; }
  function spec() { return SPECS[specId]; }

  /* ---------- language ---------- */

  function applyLang(next) {
    lang = next === 'ko' ? 'ko' : 'en';
    document.documentElement.lang = lang;

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.hasAttribute('data-en')) el.setAttribute('data-en', el.innerHTML);
      var key = el.getAttribute('data-i18n');
      if (lang === 'ko' && KO[key] !== undefined) el.innerHTML = KO[key];
      else el.innerHTML = el.getAttribute('data-en');
    }

    var btns = document.querySelectorAll('.lang-btn');
    for (var j = 0; j < btns.length; j++) {
      var on = btns[j].getAttribute('data-lang') === lang;
      btns[j].classList.toggle('on', on);
      btns[j].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    document.title = lang === 'ko' ? TITLE_KO : TITLE_EN;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', lang === 'ko' ? DESC_KO : DESC_EN);

    try {
      var url = new URL(location.href);
      if (lang === 'ko') url.searchParams.set('lang', 'ko');
      else url.searchParams.delete('lang');
      history.replaceState(null, '', url.pathname + (url.search ? url.search : '') + url.hash);
    } catch (e) { /* ignore */ }

    updateSpecText();
    updateSheetOptions();
    fits();
    render();
  }

  /* ---------- spec ---------- */

  function setSpec(id, silent) {
    if (!SPECS[id]) return;
    specId = id;
    var chips = document.querySelectorAll('.chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].setAttribute('aria-pressed', chips[i].getAttribute('data-spec') === id ? 'true' : 'false');
    }
    updateSpecText();
    updateSheetOptions();
    render();
    if (!silent) track('spec_change', { spec: id });
  }

  function updateSpecText() {
    var s = spec();
    var name = NAMES[lang][specId];
    var mmw = s.mm[0], mmh = s.mm[1];
    $('spec-line').textContent = mmw + ' × ' + mmh + ' mm · ' + s.px[0] + ' × ' + s.px[1] + ' px';
    $('stage-spec').textContent = name;
    $('stage-px').textContent = s.px[0] + ' × ' + s.px[1] + ' px';
    $('fact-size').textContent = mmw + ' × ' + mmh + ' mm';
    $('fact-head').textContent = HEADS[lang][specId];
    $('fact-bg').textContent = BGS[lang][s.bg];
    preview.style.aspectRatio = s.px[0] + ' / ' + s.px[1];
    preview.setAttribute('width', s.px[0]);
    preview.setAttribute('height', s.px[1]);
  }

  /* ---------- drawing ---------- */

  function geom(W, H) {
    if (!state.img) return null;
    var ang = state.rotate * Math.PI / 180;
    var c = Math.abs(Math.cos(ang)), sn = Math.abs(Math.sin(ang));
    var rw = state.w * c + state.h * sn;
    var rh = state.w * sn + state.h * c;
    var cover = Math.max(W / rw, H / rh);
    var s = cover * (state.zoom / 100);
    var mx = Math.max(0, (rw * s - W) / 2);
    var my = Math.max(0, (rh * s - H) / 2);
    return { ang: ang, s: s, mx: mx, my: my, px: state.panX * mx, py: state.panY * my };
  }

  var filterOK = (function () {
    try {
      var c = document.createElement('canvas').getContext('2d');
      c.filter = 'brightness(120%)';
      return c.filter !== 'none' && c.filter !== '';
    } catch (e) { return false; }
  })();

  function paint(ctx, W, H, withGuides) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    var g = geom(W, H);
    if (g) {
      ctx.translate(W / 2 + g.px, H / 2 + g.py);
      ctx.rotate(g.ang);
      if (filterOK) {
        ctx.filter = 'brightness(' + state.bright + '%) contrast(' + state.contrast + '%)';
      }
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(state.img, -state.w * g.s / 2, -state.h * g.s / 2, state.w * g.s, state.h * g.s);
      ctx.filter = 'none';
    }
    ctx.restore();

    if (g && withGuides && state.guides) drawGuides(ctx, W, H);
  }

  function drawGuides(ctx, W, H) {
    var s = spec();
    var mmH = s.mm[1];
    var topMax = (mmH - s.chin - s.head[1]) / mmH;   /* top of head sits between */
    var topMin = (mmH - s.chin - s.head[0]) / mmH;
    var chinY = (mmH - s.chin) / mmH;

    ctx.save();
    ctx.lineWidth = Math.max(1, Math.round(W / 400));
    var dash = Math.max(4, Math.round(W / 60));
    ctx.setLineDash([dash, dash]);

    /* head-height band */
    ctx.strokeStyle = 'rgba(196,38,38,.85)';
    [topMax, topMin, chinY].forEach(function (f) {
      ctx.beginPath();
      ctx.moveTo(0, H * f);
      ctx.lineTo(W, H * f);
      ctx.stroke();
    });

    /* shaded band between the two head-top lines */
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(196,38,38,.08)';
    ctx.fillRect(0, H * Math.min(topMax, topMin), W, H * Math.abs(topMin - topMax));

    /* eye line(s) */
    ctx.strokeStyle = 'rgba(30,86,190,.85)';
    ctx.setLineDash([dash, dash]);
    var eyes = s.eye;
    if (eyes) {
      eyes.forEach(function (mmFromBottom) {
        var y = H * (1 - mmFromBottom / mmH);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      });
    } else {
      var eyeY = chinY - (0.42 * (s.head[0] + s.head[1]) / 2) / mmH;
      ctx.beginPath(); ctx.moveTo(0, H * eyeY); ctx.lineTo(W, H * eyeY); ctx.stroke();
    }

    /* centre line */
    ctx.strokeStyle = 'rgba(255,255,255,.5)';
    ctx.setLineDash([dash, dash]);
    ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
    ctx.restore();
  }

  function fits() {
    /* keep the canvas resolution close to the spec pixels, capped for phones */
    var s = spec();
    var cap = 900;
    var scale = Math.min(1, cap / Math.max(s.px[0], s.px[1]));
    preview.width = Math.round(s.px[0] * scale);
    preview.height = Math.round(s.px[1] * scale);
  }

  function render() {
    paint(pctx, preview.width, preview.height, true);
    var has = !!state.img;
    stageEmpty.hidden = has;
    var stage = document.querySelector('.stage');
    if (stage) stage.classList.toggle('is-empty', !has);
    $('download-photo').disabled = !has;
    $('download-sheet').disabled = !has;
    $('replace').hidden = !has;
    drop.classList.toggle('has-photo', has);
  }

  /* ---------- loading ---------- */

  function resetFraming() {
    state.zoom = 100; state.rotate = 0; state.bright = 100; state.contrast = 100;
    state.panX = 0; state.panY = 0;
    $('zoom').value = 100; $('rotate').value = 0; $('bright').value = 100; $('contrast').value = 100;
    $('zoom-out').textContent = '100%';
    $('rotate-out').textContent = '0°';
    $('bright-out').textContent = '100%';
    $('contrast-out').textContent = '100%';
  }

  function decode(file) {
    /* createImageBitmap with imageOrientation:'from-image' applies the EXIF
       rotation once; the <img> fallback lets the browser do the same. */
    if (window.createImageBitmap) {
      return createImageBitmap(file, { imageOrientation: 'from-image' })
        .catch(function () { return createImageBitmap(file); })
        .then(function (bmp) { return { src: bmp, w: bmp.width, h: bmp.height }; })
        .catch(function () { return decodeWithImg(file); });
    }
    return decodeWithImg(file);
  }

  function decodeWithImg(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        resolve({ src: img, w: img.naturalWidth, h: img.naturalHeight, url: url });
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('decode'));
      };
      img.src = url;
    });
  }

  function loadFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) {
      toast(t('notimage'));
      return;
    }
    if (file.size > 40 * 1024 * 1024) {
      toast(t('toobig'));
      return;
    }
    $('file-hint').textContent = t('upload');
    track('photo_upload', { type: (file.type || '').split('/')[1] || 'unknown', bytes: file.size });

    decode(file).then(function (res) {
      if (state.img && state.img.close && !state.img.src) {
        try { state.img.close(); } catch (e) { /* ignore */ }
      }
      state.img = res.src;
      state.w = res.w;
      state.h = res.h;
      resetFraming();
      fits();
      $('file-hint').textContent = file.name + ' · ' + res.w + ' × ' + res.h + ' px · ' + kb(file.size);
      render();
      toast(t('loaded'));
    }).catch(function () {
      $('file-hint').textContent = t('nothing');
      toast(t('notimage'));
    });
  }

  function kb(bytes) {
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  }

  /* ---------- interaction ---------- */

  var pointers = {};
  var pinchStart = null;

  function canvasPoint(e) {
    var r = preview.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (preview.width / r.width), y: (e.clientY - r.top) * (preview.height / r.height) };
  }

  function panBy(dx, dy) {
    var g = geom(preview.width, preview.height);
    if (!g) return;
    if (g.mx > 0) state.panX = Math.max(-1, Math.min(1, state.panX + dx / g.mx));
    if (g.my > 0) state.panY = Math.max(-1, Math.min(1, state.panY + dy / g.my));
    render();
  }

  preview.addEventListener('pointerdown', function (e) {
    if (!state.img) return;
    preview.setPointerCapture(e.pointerId);
    pointers[e.pointerId] = canvasPoint(e);
    if (Object.keys(pointers).length === 2) {
      var pts = Object.keys(pointers).map(function (k) { return pointers[k]; });
      pinchStart = { d: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), zoom: state.zoom };
    }
    e.preventDefault();
  });

  preview.addEventListener('pointermove', function (e) {
    if (!state.img || !pointers[e.pointerId]) return;
    var p = canvasPoint(e);
    var prev = pointers[e.pointerId];
    pointers[e.pointerId] = p;
    if (Object.keys(pointers).length >= 2 && pinchStart) {
      var pts = Object.keys(pointers).map(function (k) { return pointers[k]; });
      var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchStart.d > 0) setZoom(pinchStart.zoom * (d / pinchStart.d));
    } else {
      panBy(p.x - prev.x, p.y - prev.y);
    }
    e.preventDefault();
  });

  function endPointer(e) {
    delete pointers[e.pointerId];
    if (Object.keys(pointers).length < 2) pinchStart = null;
  }
  preview.addEventListener('pointerup', endPointer);
  preview.addEventListener('pointercancel', endPointer);

  preview.addEventListener('wheel', function (e) {
    if (!state.img) return;
    e.preventDefault();
    setZoom(state.zoom * (e.deltaY < 0 ? 1.06 : 0.94));
  }, { passive: false });

  function setZoom(z) {
    var next = Math.max(100, Math.min(300, Math.round(z)));
    if (next !== state.zoom) {
      state.zoom = next;
      $('zoom').value = next;
      $('zoom-out').textContent = next + '%';
      render();
    }
  }

  $('zoom').addEventListener('input', function () {
    state.zoom = +this.value;
    $('zoom-out').textContent = this.value + '%';
    render();
  });
  $('rotate').addEventListener('input', function () {
    state.rotate = +this.value;
    $('rotate-out').textContent = this.value + '°';
    render();
  });
  $('bright').addEventListener('input', function () {
    state.bright = +this.value;
    $('bright-out').textContent = this.value + '%';
    render();
  });
  $('contrast').addEventListener('input', function () {
    state.contrast = +this.value;
    $('contrast-out').textContent = this.value + '%';
    render();
  });
  $('guides').addEventListener('change', function () {
    state.guides = this.checked;
    render();
  });
  $('reset-crop').addEventListener('click', function () {
    resetFraming();
    render();
    track('reset_crop');
  });

  fileInput.addEventListener('change', function () {
    loadFile(this.files && this.files[0]);
    this.value = '';
  });
  $('replace').addEventListener('click', function () { fileInput.click(); });
  stageEmpty.addEventListener('click', function () { fileInput.click(); });

  ['dragenter', 'dragover'].forEach(function (ev) {
    drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); });
  });
  ['dragleave', 'dragend'].forEach(function (ev) {
    drop.addEventListener(ev, function () { drop.classList.remove('over'); });
  });
  drop.addEventListener('drop', function (e) {
    e.preventDefault();
    drop.classList.remove('over');
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
  });

  document.addEventListener('click', function (e) {
    var chip = e.target.closest ? e.target.closest('.chip') : null;
    if (chip) { setSpec(chip.getAttribute('data-spec')); return; }
    var lb = e.target.closest ? e.target.closest('.lang-btn') : null;
    if (lb) {
      var next = lb.getAttribute('data-lang');
      if (next !== lang) { applyLang(next); track('lang_switch', { to: next }); }
      return;
    }
    if (e.target.closest && e.target.closest('#share')) { share(); }
  });

  /* ---------- export ---------- */

  function photoCanvas() {
    var s = spec();
    var c = document.createElement('canvas');
    c.width = s.px[0]; c.height = s.px[1];
    var ctx = c.getContext('2d');
    if (!state.img) return null;
    paint(ctx, c.width, c.height, false);
    if (!filterOK && (state.bright !== 100 || state.contrast !== 100)) {
      adjustPixels(ctx, c.width, c.height);
    }
    return c;
  }

  function adjustPixels(ctx, W, H) {
    var img = ctx.getImageData(0, 0, W, H);
    var d = img.data;
    var b = state.bright / 100;
    var c = state.contrast / 100;
    var intercept = 128 * (1 - c);
    for (var i = 0; i < d.length; i += 4) {
      d[i] = Math.max(0, Math.min(255, d[i] * b * c + intercept));
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] * b * c + intercept));
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] * b * c + intercept));
    }
    ctx.putImageData(img, 0, 0);
  }

  function sheetLayout(pw, ph) {
    var SW = 1200, SH = 1800;
    var cands = [[30, 20], [20, 14], [12, 8], [6, 4], [0, 0]];
    var best = null;
    cands.forEach(function (c) {
      var m = c[0], g = c[1];
      var bottom = m + (m >= 20 ? 64 : 0);
      var cols = Math.floor((SW - 2 * m + g) / (pw + g));
      var rows = Math.floor((SH - m - bottom + g) / (ph + g));
      if (cols < 1 || rows < 1) return;
      var count = cols * rows;
      if (!best || count > best.count || (count === best.count && m > best.m)) {
        best = { m: m, g: g, cols: cols, rows: rows, count: count, bottom: bottom, SW: SW, SH: SH };
      }
    });
    return best;
  }

  function updateSheetOptions() {
    var s = spec();
    var lay = sheetLayout(s.px[0], s.px[1]);
    var sel = $('sheet-count');
    var prev = sel.value || 'auto';
    var opts = [['auto', (lang === 'ko' ? '자동 · 최대 ' : 'Auto · up to ') + lay.count + (lang === 'ko' ? '장' : ' photos')]];
    [2, 4, 6, 8, 9].forEach(function (n) {
      if (n < lay.count) opts.push([String(n), n + (lang === 'ko' ? '장' : ' photos')]);
    });
    if (lay.count >= 1) opts.push([String(lay.count), lay.count + (lang === 'ko' ? '장 (최대)' : ' photos (max)')]);
    sel.innerHTML = '';
    opts.forEach(function (o) {
      var el = document.createElement('option');
      el.value = o[0]; el.textContent = o[1];
      sel.appendChild(el);
    });
    if (opts.some(function (o) { return o[0] === prev; })) sel.value = prev;
  }

  function sheetCanvas() {
    var s = spec();
    var photo = photoCanvas();
    if (!photo) return null;
    var lay = sheetLayout(s.px[0], s.px[1]);
    var want = $('sheet-count').value;
    var count = want === 'auto' ? lay.count : Math.min(parseInt(want, 10) || lay.count, lay.count);

    var c = document.createElement('canvas');
    c.width = lay.SW; c.height = lay.SH;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);

    var cols = lay.cols, rows = lay.rows;
    var gw = cols * photo.width + (cols - 1) * lay.g;
    var gh = rows * photo.height + (rows - 1) * lay.g;
    var x0 = Math.round((lay.SW - gw) / 2);
    var y0 = lay.m >= 20
      ? Math.round((lay.SH - 64 - gh) / 2)
      : Math.round((lay.SH - gh) / 2);

    var placed = 0;
    for (var r = 0; r < rows && placed < count; r++) {
      for (var col = 0; col < cols && placed < count; col++) {
        var x = x0 + col * (photo.width + lay.g);
        var y = y0 + r * (photo.height + lay.g);
        ctx.drawImage(photo, x, y);
        ctx.strokeStyle = 'rgba(120,128,140,.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, photo.width - 1, photo.height - 1);
        /* corner ticks just outside the photo */
        ctx.strokeStyle = 'rgba(60,66,76,.85)';
        ctx.lineWidth = 2;
        [[x, y, 1, 1], [x + photo.width, y, -1, 1], [x, y + photo.height, 1, -1], [x + photo.width, y + photo.height, -1, -1]]
          .forEach(function (k) {
            ctx.beginPath();
            ctx.moveTo(k[0] + k[2] * 2, k[1] + k[3] * 2);
            ctx.lineTo(k[0] + k[2] * 16, k[1] + k[3] * 2);
            ctx.moveTo(k[0] + k[2] * 2, k[1] + k[3] * 2);
            ctx.lineTo(k[0] + k[2] * 2, k[1] + k[3] * 16);
            ctx.stroke();
          });
        placed++;
      }
    }

    if (lay.m >= 20) {
      ctx.fillStyle = '#8a909a';
      ctx.font = '20px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t('sheetcap')(NAMES[lang][specId], s.mm[0] + ' × ' + s.mm[1], placed), lay.SW / 2, lay.SH - lay.m - 12);
    }
    return { canvas: c, count: placed };
  }

  function dataURLToBlob(url) {
    var parts = url.split(',');
    var mime = /:([^;]+);/.exec(parts[0])[1];
    var bin = atob(parts[1]);
    var len = bin.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }

  function isMobile() {
    return (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  }

  function canShareFile(file) {
    try {
      return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [file] }));
    } catch (e) { return false; }
  }

  function download(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }

  function deliver(canvas, name, mime) {
    var dataUrl = canvas.toDataURL(mime, 0.92);
    var blob = dataURLToBlob(dataUrl);
    var file;
    try { file = new File([blob], name, { type: mime }); }
    catch (e) { file = blob; file.name = name; }

    if (isMobile() && canShareFile(file)) {
      try {
        var p = navigator.share({ files: [file], title: 'PassportShot' });
        if (p && p.catch) {
          p.catch(function (err) {
            if (err && err.name === 'AbortError') return;
            showModal(dataUrl, name, blob.size);
          });
        }
        track('save_share', { name: name });
        return;
      } catch (e) { /* fall through */ }
    }
    if (isMobile()) {
      showModal(dataUrl, name, blob.size);
      return;
    }
    download(blob, name);
  }

  $('download-photo').addEventListener('click', function () {
    if (!state.img) { toast(t('nocanvas')); return; }
    var mime = $('format').value;
    var s = spec();
    var ext = mime === 'image/png' ? 'png' : 'jpg';
    var name = 'passport-' + specId + '-' + s.px[0] + 'x' + s.px[1] + '.' + ext;
    var c = photoCanvas();
    deliver(c, name, mime);
    track('download_photo', { format: ext, w: s.px[0], h: s.px[1], spec: specId });
    toast(t('saved'));
  });

  $('download-sheet').addEventListener('click', function () {
    if (!state.img) { toast(t('nocanvas')); return; }
    var res = sheetCanvas();
    if (!res) { toast(t('nocanvas')); return; }
    var name = 'passport-sheet-4x6-' + specId + '-' + res.count + 'up.jpg';
    deliver(res.canvas, name, 'image/jpeg');
    track('download_sheet', { count: res.count, spec: specId });
    toast(t('savedSheet'));
  });

  /* ---------- result modal ---------- */

  var modal = $('modal');
  var lastFocus = null;
  var modalFile = null;

  function showModal(dataUrl, name, size) {
    if (!modal) { return; }
    lastFocus = document.activeElement;
    $('modal-img').src = dataUrl;
    $('modal-meta').textContent = name + ' · ' + kb(size);
    modalFile = { dataUrl: dataUrl, name: name };
    modal.hidden = false;
    var btn = $('modal-download');
    if (btn) btn.focus();
  }
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    modalFile = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  $('modal-download').addEventListener('click', function () {
    if (!modalFile) return;
    var blob = dataURLToBlob(modalFile.dataUrl);
    download(blob, modalFile.name);
    track('modal_download', { name: modalFile.name });
  });
  $('modal-share').addEventListener('click', function () {
    if (!modalFile) return;
    var blob = dataURLToBlob(modalFile.dataUrl);
    var file;
    try { file = new File([blob], modalFile.name, { type: blob.type }); } catch (e) { file = blob; }
    if (canShareFile(file)) {
      navigator.share({ files: [file], title: 'PassportShot' }).catch(function () {});
    } else {
      download(blob, modalFile.name);
    }
  });
  $('modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  /* ---------- share / toast ---------- */

  function share() {
    var url = location.origin + location.pathname + (lang === 'ko' ? '?lang=ko' : '');
    var text = lang === 'ko' ? '여권·비자 사진을 나라 규격에 맞춰 자르는 무료 도구' : 'A free passport/visa photo cropper that follows each country’s spec';
    if (isMobile() && navigator.share) {
      navigator.share({ title: document.title, text: text, url: url }).then(function () {
        track('share_tool', { method: 'native' });
      }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        track('share_tool', { method: 'clipboard' });
        toast(t('copied'));
      }, function () { window.prompt('Copy this link:', url); });
    } else {
      window.prompt('Copy this link:', url);
    }
  }

  function toast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._id);
    toast._id = setTimeout(function () { el.hidden = true; }, 2800);
  }

  /* ---------- boot ---------- */

  var params = new URLSearchParams(location.search);
  applyLang(params.get('lang') === 'ko' ? 'ko' : 'en');
  setSpec('us', true);
  updateSheetOptions();
  fits();
  render();
  track('tool_view', { ref: document.referrer ? 'external' : 'direct' });
})();
