/* PassportShot — pre-launch sample landing (gate 2). No framework, no external calls but GA4. */
(function () {
  'use strict';

  var LP = 'passport-photo';

  var KO = {
    'nav.badge': '출시 전 미리보기',
    'hero.eyebrow': '여권 · 비자 · 증명사진',
    'hero.title': '규격에 맞는 여권사진, 30초면 자르고 맞춥니다.',
    'hero.lead': '국가를 고르면 그 나라가 요구하는 머리 길이·배경·픽셀에 맞춰 자르고, 바로 인쇄할 수 있는 시트로 묶어 줍니다.',
    'hero.cta': '먼저 써보기 신청 — 무료',
    'hero.note': '가입·결제 없음. 아직 도구는 열리지 않았고, 이 페이지는 샘플입니다.',
    'hero.meta': '포함 규격: 미국 여권·비자 · 한국 여권 · 솅겐 비자 · 인도 여권',
    'chip.us': '미국 · 2×2 in',
    'chip.kr': '한국 · 35×45',
    'chip.schengen': '솅겐 · 35×45',
    'chip.in': '인도 · 51×51',
    'guide.label': '머리 범위',
    'sample.title': '샘플 미리보기',
    'sample.tag': '샘플',
    'sample.before': '원본 사진',
    'sample.after': '규격 적용',
    'sample.watermark': '샘플',
    'sample.f.px': '픽셀',
    'sample.f.head': '머리 길이',
    'sample.f.bg': '배경',
    'sample.note': '연습용 인물 사진으로 만든 예시이며 실제 접수용 사진이 아닙니다. 점선은 규격이 요구하는 머리 길이 범위입니다.',
    'uses.kicker': '이럴 때 아낍니다',
    'uses.title': '세 가지 상황을 위해 만들었습니다.',
    'uses.1.t': '예약 하루 전 밤',
    'uses.1.b': '머리 길이가 3mm 모자란데 창구는 여섯 시에 닫습니다.',
    'uses.2.t': '계속 반려되는 비자 사진',
    'uses.2.b': '머리는 작고 배경은 회색이고 안경엔 빛이 비칩니다. 수수료를 낸 뒤에야 알게 됩니다.',
    'uses.3.t': '한 장의 사진, 네 개의 마감',
    'uses.3.b': '온 가족 갱신을 하루에 끝냅니다. 규격 네 개, 아래층 사진관에서 뽑을 시트 한 장.',
    'how.kicker': '이렇게 동작합니다',
    'how.title': '세 단계, 계정 필요 없음.',
    'how.1.t': '서류를 고르세요',
    'how.1.b': '여권·비자·증명사진 — 고른 나라에 맞춰 규격이 따라옵니다.',
    'how.2.t': '머리 위치를 맞춥니다',
    'how.2.b': '얼굴을 가운데로 두고 머리 길이와 배경을 규격에 맞춘 뒤, 무엇이 바뀌었는지 보여줍니다.',
    'how.3.t': '시트로 인쇄하거나 파일로 저장',
    'how.3.b': '사진관에서 자를 수 있는 4×6인치 시트, 또는 온라인 접수용 정확한 픽셀 파일.',
    'specs.kicker': '확인한 규격',
    'specs.title': '추측이 아니라 공개 안내문에서 옮겼습니다.',
    'specs.th.1': '서류',
    'specs.th.2': '크기',
    'specs.th.3': '머리 길이',
    'specs.th.4': '배경',
    'specs.th.5': '인쇄 픽셀',
    'specs.note': '출처: 미국 국무부 DS-11 신청서 안내, 외교부 여권사진 규격 안내(2018 개정), France-Visas 사진 요건(솅겐), 인도 공관 여권사진 지침. 확인일 2026-12-02. 온라인 접수 포털은 픽셀 한도가 다르므로 위 수치는 300dpi 인쇄 기준입니다. 접수처에 한 번 더 확인하세요.',
    'caveat.kicker': '믿기 전에',
    'caveat.title': '편집한 사진을 받지 않는 접수처가 있습니다.',
    'caveat.body': '2025년 외교부 안내는 사진 편집 프로그램이나 AI 보정으로 임의 수정한 사진을 허용하지 않고, 미국 여권 사진도 “디지털 변형 불가”입니다. 자르기·크기 조정은 배치 작업이지만 배경 교체나 피부 보정은 다를 수 있습니다. 그래서 이 도구는 원본과 결과를 나란히 보여주고 얼굴은 보정하지 않으며, 이 페이지는 사진이 “통과한다”고 약속하지 않습니다.',
    'price.kicker': '무료로 남는 것',
    'price.title': '무료여야 할 것은 무료로.',
    'price.body': '자르기, 규격 확인, 인쇄 시트는 무료입니다. 배경 정리는 사진 1장까지 무료이고, 국가 세트 추가나 여러 장 시트는 나중에 유료 부가 기능이 됩니다. 가격은 아직 정하지 않아 이 페이지에 적지 않았습니다.',
    'band.title': '누구보다 먼저 써보시겠어요?',
    'band.body': '클릭 한 번이 다음 제작 여부를 정하는 신호입니다. 아무것도 요구하지 않습니다.',
    'share.label': '이 페이지 공유하기',
    'footer.disclaimer': '출시 전 샘플 페이지입니다. 정부·대사관·여권사무소와 무관합니다. 규격은 바뀌니 접수처에 꼭 확인하세요.',
    'footer.more': '다른 무료 도구',
    'footer.fine': '가입 없음 · 결제 없음 · 사진은 기기 밖으로 나가지 않습니다(아직 업로드 기능 자체가 없습니다)',
    'modal.title': '집계됐습니다.',
    'modal.body': '아직 미리보기 단계라 이메일 주소를 저장할 수 없습니다. 대신 클릭 자체가 기록되어, 몇 명이 어떤 서류 때문에 이 도구를 기다리는지 알 수 있습니다.',
    'modal.body2': '도구가 열리면 내려받기 링크가 이 페이지에 바로 올라갑니다.',
    'modal.close': '닫기',
    'modal.fine': '클릭에는 선택한 규격만 함께 기록되며 개인정보는 남지 않습니다.'
  };

  var TITLE_KO = 'PassportShot — 여권·비자 사진 규격 맞춤 (출시 전 미리보기)';
  var DESC_KO = '국가를 고르면 여권·비자 규격에 맞춰 사진을 자르고 인쇄 시트로 묶어 주는 도구의 출시 전 샘플 페이지입니다.';
  var TITLE_EN = document.title;
  var DESC_EN = (document.querySelector('meta[name="description"]') || {}).content || '';

  var SPECS = {
    us: { size: '2 × 2 in (51 × 51 mm)', px: '600 × 600–1200 × 1200', head: '25–35 mm', bg: 'plain white', ar: '1 / 1' },
    kr: { size: '35 × 45 mm', px: '413 × 531 px', head: '32–36 mm', bg: 'plain white', ar: '35 / 45' },
    schengen: { size: '35 × 45 mm', px: '413 × 531 px', head: '70–80% of frame', bg: 'plain light', ar: '35 / 45' },
    in: { size: '51 × 51 mm (2 × 2 in)', px: '600 × 600 px', head: '70–80% of frame', bg: 'plain light', ar: '1 / 1' }
  };
  var SPECS_KO = {
    us: { bg: '흰색 단색', head: '25–35 mm' },
    kr: { bg: '흰색 단색', head: '32–36 mm' },
    schengen: { bg: '밝은 단색', head: '화면의 70–80%' },
    in: { bg: '밝은 단색', head: '화면의 70–80%' }
  };

  var lang = 'en';
  var currentSpec = 'us';

  function track(name, params) {
    var payload = Object.assign({ lp: LP, lang: lang }, params || {});
    if (typeof window.gtag === 'function') window.gtag('event', name, payload);
    else window.dataLayer = window.dataLayer || [], window.dataLayer.push(Object.assign({ event: name }, payload));
  }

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

    var langBtns = document.querySelectorAll('.lang-btn');
    for (var j = 0; j < langBtns.length; j++) {
      var on = langBtns[j].getAttribute('data-lang') === lang;
      langBtns[j].classList.toggle('on', on);
      langBtns[j].setAttribute('aria-pressed', on ? 'true' : 'false');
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

    setSpec(currentSpec, true);
  }

  function setSpec(id, silent) {
    var s = SPECS[id];
    if (!s) return;
    currentSpec = id;
    var after = document.getElementById('after');
    if (after) after.style.setProperty('--ar', s.ar);
    var sizeEl = document.getElementById('spec-size');
    if (sizeEl) sizeEl.textContent = s.size;
    var pxEl = document.getElementById('spec-px');
    if (pxEl) pxEl.textContent = s.px;
    var headEl = document.getElementById('spec-head');
    if (headEl) headEl.textContent = (lang === 'ko' && SPECS_KO[id] ? SPECS_KO[id].head : s.head);
    var bgEl = document.getElementById('spec-bg');
    if (bgEl) bgEl.textContent = (lang === 'ko' && SPECS_KO[id] ? SPECS_KO[id].bg : s.bg);

    var chips = document.querySelectorAll('.chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].setAttribute('aria-pressed', chips[i].getAttribute('data-spec') === id ? 'true' : 'false');
    }
    if (!silent) track('spec_select', { spec: id });
  }

  function canNativeShare() {
    return !!navigator.share && (window.matchMedia('(pointer: coarse)').matches ||
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
  }

  function pageUrl() {
    var base = location.origin + location.pathname;
    return lang === 'ko' ? base + '?lang=ko' : base;
  }

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._id);
    toast._id = setTimeout(function () { t.hidden = true; }, 2600);
  }

  function share(placement) {
    var url = pageUrl();
    var title = document.title;
    var text = lang === 'ko'
      ? '여권·비자 사진을 나라 규격에 맞춰 자르는 도구, 출시 전 미리보기'
      : 'A passport/visa photo cropper that follows each country\'s spec — pre-launch preview';
    if (canNativeShare()) {
      navigator.share({ title: title, text: text, url: url }).then(function () {
        track('share_click', { method: 'native', placement: placement, spec: currentSpec });
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copyFallback();
      });
      return;
    }
    copyFallback();

    function copyFallback() {
      var done = function () {
        track('share_click', { method: 'clipboard', placement: placement, spec: currentSpec });
        toast(lang === 'ko' ? '링크를 복사했어요' : 'Link copied');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link:', url); });
      } else {
        window.prompt('Copy this link:', url);
      }
    }
  }

  /* modal */
  var modal = document.getElementById('modal');
  var lastFocus = null;

  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    var first = modal.querySelector('.btn');
    if (first) first.focus();
  }
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function onCta(placement) {
    track('cta_click', { placement: placement, spec: currentSpec });
    openModal();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-cta]') : null;
    if (t) {
      e.preventDefault();
      onCta(t.getAttribute('data-cta'));
      return;
    }
    var chip = e.target.closest ? e.target.closest('.chip') : null;
    if (chip) {
      setSpec(chip.getAttribute('data-spec'));
      return;
    }
    var lb = e.target.closest ? e.target.closest('.lang-btn') : null;
    if (lb) {
      var next = lb.getAttribute('data-lang');
      if (next !== lang) {
        applyLang(next);
        track('lang_switch', { to: next });
      }
      return;
    }
    if (e.target.closest && e.target.closest('#share')) { share('footer'); return; }
    if (e.target.closest && e.target.closest('#modal-share')) { share('modal'); return; }
    if (e.target.closest && e.target.closest('#modal-close')) { closeModal(); return; }
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  /* boot */
  var params = new URLSearchParams(location.search);
  applyLang(params.get('lang') === 'ko' ? 'ko' : 'en');
  track('lp_view', { spec: currentSpec, ref: document.referrer ? 'external' : 'direct' });
})();
