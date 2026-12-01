/* SwiftInvoice — pre-launch sample landing (gate 2). No framework, no external calls but GA4. */
(function () {
  'use strict';

  var LP = 'invoice-generator';

  var KO = {
    'nav.badge': '출시 전 미리보기',
    'hero.eyebrow': '인보이스 · 견적서 · 영수증',
    'hero.title': '1분이면 깔끔한 인보이스. 가입 없이.',
    'hero.lead': '고객, 항목, 세금만 입력하면 영어·국문 PDF 인보이스로 정리해 줍니다. 로고와 사업자번호, 계좌번호가 제자리에 들어갑니다.',
    'hero.cta': '무료 템플릿 받기',
    'hero.note': '영어·국문 엑셀 템플릿입니다. 이메일도 계정도 필요 없고, PDF 도구는 아직 열리지 않았습니다.',
    'hero.meta': '무료 핵심 기능: 템플릿 · 합계 · 부가세 · PDF · 이후: 고객 저장과 일괄 발송',
    'sample.title': '샘플 미리보기',
    'sample.tag': '샘플',
    'sample.note': '가상의 거래처로 만든 예시 문서입니다. 위 탭으로 영어·국문 레이아웃을 바꿔 볼 수 있습니다.',
    'tab.invoice': '청구서',
    'tab.quote': '견적서',
    'uses.kicker': '이럴 때 아낍니다',
    'uses.title': '손으로 만들던 인보이스 세 가지.',
    'uses.1.t': '해외 거래처 청구',
    'uses.1.b': '상대 회계 담당이 받아들이는 영어 인보이스: 사업자번호, IBAN, 항목, 14일 조건이 제자리에.',
    'uses.2.t': '견적이 인보이스로',
    'uses.2.b': '오늘 견적서를 보내고, 수락하면 같은 항목이 번호와 납기일이 붙은 인보이스가 됩니다.',
    'uses.3.t': '월 열 건, 같은 스튜디오',
    'uses.3.b': '스튜디오 정보는 그대로 두고 고객과 항목만 바꿉니다. 지난달 파일을 복사해 날짜를 고칠 일이 없습니다.',
    'how.kicker': '이렇게 동작합니다',
    'how.title': '세 칸 채우면 PDF.',
    'how.1.t': '누구에게 무엇을',
    'how.1.b': '고객, 항목 몇 줄, 세금이 있으면 세율까지.',
    'how.2.t': '언어와 통화 선택',
    'how.2.b': '영어 또는 국문 레이아웃, USD · EUR · KRW, 그 나라가 쓰는 날짜 형식.',
    'how.3.t': 'PDF 내려받기',
    'how.3.b': '한 장, A4 또는 Letter. 쓰던 메일에 바로 첨부.',
    'lang.kicker': '두 언어, 두 관행',
    'lang.title': '한국 인보이스는 미국 인보이스와 생김새가 다릅니다.',
    'lang.body': '국문 문서는 위에 사업자등록번호, 아래에 공급가액·부가세·합계가 필요하고, 영문 문서는 Invoice, 결제 조건, 세금 줄이 필요합니다. 템플릿은 두 레이아웃을 모두 담고, 숫자는 각자의 구분법을 지킵니다 — ₩1,800,000 또는 $1,800.00.',
    'caveat.kicker': '이것이 아닌 것',
    'caveat.title': '회계 프로그램이 아니라 문서 작성 도구입니다.',
    'caveat.body': '세금 신고, 미수금 독촉, 장부 보관은 하지 않고 이 페이지 내용은 세무 자문이 아닙니다. 인보이스에 법적으로 꼭 들어가야 하는 항목은 나라마다 다릅니다. 템플릿은 일반 항목을 담았으니 보내기 전에 본인 규정을 확인하세요.',
    'price.kicker': '지금은 무료, 나중에 유료',
    'price.title': '무료여야 할 것은 무료로.',
    'price.body': 'PDF 인보이스·견적서 한 건은 무료입니다. 엑셀 템플릿도 이메일 없이 무료입니다. 고객 저장과 일괄 발송이 나중에 유료가 되며, 가격은 아직 정하지 않아 적지 않았습니다.',
    'next.kicker': '다음에 일어날 일',
    'next.title': '템플릿은 오늘 바로 쓸 수 있습니다.',
    'next.body': '내려받아 예시 항목만 지우고 오늘 밤 인보이스를 보내세요. PDF 도구가 열리면 링크가 이 페이지에 올라갑니다. 기다리는 명단에 들 필요 없습니다.',
    'band.title': '템플릿으로 시작하세요.',
    'band.body': '영어·국문 시트 두 장, 합계 수식까지 넣어 두었습니다. 주소 없이 클릭 한 번이면 됩니다.',
    'share.label': '이 페이지 공유하기',
    'footer.disclaimer': '출시 전 샘플 페이지입니다. 회계 프로그램도 세무 자문도 아닙니다. 위에 나온 거래처·사업자·계좌 정보는 모두 가상입니다.',
    'footer.more': '다른 무료 도구',
    'footer.fine': '가입 없음 · 결제 없음 · 입력한 내용은 어디로도 전송되지 않습니다'
  };

  var TITLE = {
    en: document.title,
    ko: 'SwiftInvoice — 1분이면 인보이스·견적서 PDF (출시 전 미리보기)'
  };
  var DESC_EN = (document.querySelector('meta[name="description"]') || {}).content || '';
  var DESC_KO = '고객·항목·세금만 입력하면 영어·국문 PDF 인보이스가 나오는 도구의 출시 전 샘플 페이지입니다. 지금은 무료 엑셀 템플릿을 내려받을 수 있습니다.';

  var DOCS = {
    'invoice-en': {
      title: 'INVOICE',
      meta: 'No. INV-2026-014<br>Issued 12 Feb 2026<br>Due 26 Feb 2026',
      billLabel: 'Bill to',
      taxLabel: 'VAT / Tax ID',
      head: ['Description', 'Qty', 'Unit', 'Amount'],
      rows: [
        ['SS27 lookbook — design', '1', '$1,800.00', '$1,800.00'],
        ['Retouch, 12 images', '12', '$45.00', '$540.00'],
        ['Print production', '1', '$520.00', '$520.00']
      ],
      sums: [['Subtotal', '$2,860.00'], ['VAT 10%', '$286.00'], ['Total', '$3,146.00']],
      footer: 'Payment within 14 days · KB 123-456-789012 · Thank you.',
      flag: ''
    },
    'invoice-ko': {
      title: '청구서',
      meta: 'No. INV-2026-014<br>발행일 2026. 02. 12.<br>납기 2026. 02. 26.',
      billLabel: '청구 대상',
      taxLabel: '사업자등록번호',
      head: ['품목', '수량', '단가', '금액'],
      rows: [
        ['SS27 룩북 디자인', '1', '1,800,000', '1,800,000'],
        ['리터치 12컷', '12', '45,000', '540,000'],
        ['인쇄 제작', '1', '520,000', '520,000']
      ],
      sums: [['공급가액', '₩2,860,000'], ['부가세 10%', '₩286,000'], ['합계', '₩3,146,000']],
      footer: '14일 내 입금 · 국민은행 123-456-789012 · 감사합니다.',
      flag: ''
    },
    'quote-en': {
      title: 'QUOTATION',
      meta: 'No. QT-2026-014<br>Issued 12 Feb 2026<br>Valid until 26 Feb 2026',
      billLabel: 'Prepared for',
      taxLabel: 'VAT / Tax ID',
      head: ['Description', 'Qty', 'Unit', 'Amount'],
      rows: [
        ['SS27 lookbook — design', '1', '$1,800.00', '$1,800.00'],
        ['Retouch, 12 images', '12', '$45.00', '$540.00'],
        ['Print production', '1', '$520.00', '$520.00']
      ],
      sums: [['Subtotal', '$2,860.00'], ['VAT 10%', '$286.00'], ['Total', '$3,146.00']],
      footer: 'Prices held for 14 days · KB 123-456-789012 · Thank you.',
      flag: 'This is a quotation, not an invoice.'
    },
    'quote-ko': {
      title: '견적서',
      meta: 'No. QT-2026-014<br>발행일 2026. 02. 12.<br>유효기간 2026. 02. 26.',
      billLabel: '제출 대상',
      taxLabel: '사업자등록번호',
      head: ['품목', '수량', '단가', '금액'],
      rows: [
        ['SS27 룩북 디자인', '1', '1,800,000', '1,800,000'],
        ['리터치 12컷', '12', '45,000', '540,000'],
        ['인쇄 제작', '1', '520,000', '520,000']
      ],
      sums: [['공급가액', '₩2,860,000'], ['부가세 10%', '₩286,000'], ['합계', '₩3,146,000']],
      footer: '견적 유효기간 14일 · 국민은행 123-456-789012 · 감사합니다.',
      flag: '이 문서는 견적서이며 세금계산서가 아닙니다.'
    }
  };

  var lang = 'en';
  var docType = 'invoice';
  var docLang = 'en';

  function track(name, params) {
    var payload = Object.assign({ lp: LP, lang: lang, doc: docType, doc_lang: docLang }, params || {});
    if (typeof window.gtag === 'function') window.gtag('event', name, payload);
    else (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, payload));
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
    document.title = TITLE[lang] || TITLE.en;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', lang === 'ko' ? DESC_KO : DESC_EN);
    try {
      var url = new URL(location.href);
      if (lang === 'ko') url.searchParams.set('lang', 'ko');
      else url.searchParams.delete('lang');
      history.replaceState(null, '', url.pathname + (url.search ? url.search : '') + url.hash);
    } catch (e) { /* ignore */ }

    docLang = lang;
    renderDoc(true);
    syncDocTabs();
  }

  function renderDoc(silent) {
    var d = DOCS[docType + '-' + docLang];
    if (!d) return;
    var doc = document.getElementById('doc');
    if (doc) doc.setAttribute('lang', docLang);

    setText('doc-title', d.title);
    var meta = document.getElementById('doc-meta');
    if (meta) meta.innerHTML = d.meta;
    setText('bill-label', d.billLabel);
    setText('tax-label', d.taxLabel);

    var head = d.head;
    var thead = document.querySelector('.items thead tr');
    if (thead) {
      thead.innerHTML = '<th scope="col">' + head[0] + '</th>' +
        '<th scope="col" class="num">' + head[1] + '</th>' +
        '<th scope="col" class="num">' + head[2] + '</th>' +
        '<th scope="col" class="num">' + head[3] + '</th>';
    }
    var tbody = document.getElementById('items-body');
    if (tbody) {
      tbody.innerHTML = d.rows.map(function (r) {
        return '<tr><td>' + r[0] + '</td><td class="num">' + r[1] + '</td>' +
          '<td class="num">' + r[2] + '</td><td class="num">' + r[3] + '</td></tr>';
      }).join('');
    }
    var totals = document.querySelector('.totals');
    if (totals) {
      totals.innerHTML = d.sums.map(function (s, i) {
        var cls = i === d.sums.length - 1 ? 'row total' : 'row';
        return '<div class="' + cls + '"><span>' + s[0] + '</span><span>' + s[1] + '</span></div>';
      }).join('');
    }
    var foot = document.querySelector('.doc-foot p');
    if (foot) foot.textContent = d.footer;
    var flag = document.getElementById('doc-flag');
    if (flag) {
      flag.textContent = d.flag;
      flag.hidden = !d.flag;
    }
    if (!silent) track('sample_toggle', {});
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function syncDocTabs() {
    var docTabs = document.querySelectorAll('[data-doc]');
    for (var i = 0; i < docTabs.length; i++) {
      var on = docTabs[i].getAttribute('data-doc') === docType;
      docTabs[i].classList.toggle('on', on);
      docTabs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var sTabs = document.querySelectorAll('[data-sdoc]');
    for (var j = 0; j < sTabs.length; j++) {
      var on2 = sTabs[j].getAttribute('data-sdoc') === docLang;
      sTabs[j].classList.toggle('on', on2);
      sTabs[j].setAttribute('aria-pressed', on2 ? 'true' : 'false');
    }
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
    toast._id = setTimeout(function () { t.hidden = true; }, 3000);
  }

  function share(placement) {
    var url = pageUrl();
    var text = lang === 'ko'
      ? '영어·국문 인보이스/견적서 템플릿 무료 배포 — 출시 전 미리보기'
      : 'A free English + Korean invoice/quote template — pre-launch preview';
    if (canNativeShare()) {
      navigator.share({ title: document.title, text: text, url: url }).then(function () {
        track('share_click', { method: 'native', placement: placement });
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copyFallback();
      });
      return;
    }
    copyFallback();

    function copyFallback() {
      var done = function () {
        track('share_click', { method: 'clipboard', placement: placement });
        toast(lang === 'ko' ? '링크를 복사했어요' : 'Link copied');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link:', url); });
      } else {
        window.prompt('Copy this link:', url);
      }
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-cta]') : null;
    if (t) {
      track('cta_click', { placement: t.getAttribute('data-cta'), file: 'swiftinvoice-template.xlsx' });
      toast(lang === 'ko' ? '템플릿을 내려받는 중 — PDF 도구는 곧 열립니다' : 'Downloading the template — the PDF tool opens soon');
      return; /* let the browser follow the download link */
    }
    var dt = e.target.closest ? e.target.closest('[data-doc]') : null;
    if (dt) {
      var nextDoc = dt.getAttribute('data-doc');
      if (nextDoc !== docType) {
        docType = nextDoc;
        renderDoc();
        syncDocTabs();
      }
      return;
    }
    var st = e.target.closest ? e.target.closest('[data-sdoc]') : null;
    if (st) {
      var nextLang = st.getAttribute('data-sdoc');
      if (nextLang !== docLang) {
        docLang = nextLang;
        renderDoc();
        syncDocTabs();
      }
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
    if (e.target.closest && e.target.closest('#share')) { share('footer'); }
  });

  var params = new URLSearchParams(location.search);
  applyLang(params.get('lang') === 'ko' ? 'ko' : 'en');
  renderDoc(true);
  syncDocTabs();
  track('lp_view', { ref: document.referrer ? 'external' : 'direct' });
})();
