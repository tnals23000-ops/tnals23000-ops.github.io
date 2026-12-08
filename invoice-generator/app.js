/* SwiftInvoice — invoice / quote builder.
   Everything runs in the tab: the document is a DOM sheet, saved to
   localStorage, exported as JSON, and printed to PDF with @media print. */
(function () {
  'use strict';

  var LP = 'invoice-generator';
  var STORE = 'swiftinvoice.v1';

  var KO = {
    'nav.badge': '무료 · 가입 없음 · 서버 저장 없음',
    'hero.eyebrow': '인보이스 · 견적서',
    'hero.title': '1분이면 깔끔한 인보이스. 가입 없이.',
    'hero.lead': '왼쪽에 거래처와 항목을 채우면 오른쪽 문서가 바로 바뀝니다. PDF로 인쇄해 보내세요 — 영어 또는 국문, 통화 다섯 가지, 로고와 사업자번호가 제자리에 들어갑니다.',
    'tb.invoice': '청구서',
    'tb.quote': '견적서',
    'tb.doclang': '문서 언어',
    'tb.currency': '통화',
    'tb.print': '인쇄 / PDF 저장',
    'tb.savejson': '데이터 저장',
    'tb.loadjson': '데이터 불러오기',
    'tb.new': '새로 만들기',
    'f.from': '보내는 사람 — 내 사업',
    'f.logo': '로고 (선택)',
    'f.logoclear': '지우기',
    'f.name': '상호 / 이름',
    'f.email': '이메일',
    'f.addr': '주소',
    'f.tax': '사업자등록번호 / VAT 번호',
    'f.to': '받는 사람 — 거래처',
    'f.cname': '거래처 이름',
    'f.ccompany': '회사명 (선택)',
    'f.cemail': '거래처 이메일',
    'f.caddr': '거래처 주소',
    'f.meta': '문서 정보',
    'f.number': '문서번호',
    'f.issue': '발행일',
    'f.due': '납기일',
    'f.items': '품목',
    'f.desc': '품목',
    'f.qty': '수량',
    'f.price': '단가',
    'f.additem': '+ 품목 추가',
    'f.totals': '세금과 할인',
    'f.discount': '할인',
    'f.dtype': '할인 방식',
    'f.damount': '금액',
    'f.dpercent': '퍼센트 %',
    'f.taxrate': '세율 / 부가세 %',
    'f.notes': '비고와 입금 정보',
    'f.noteslabel': '합계 아래에 표시됩니다',
    'f.foot': '모든 내용은 이 브라우저에만 저장됩니다(localStorage). 서버로 보내지 않으며, “데이터 저장”으로 JSON 백업을 만들어 다른 기기에서 불러올 수 있습니다.',
    'pv.label': 'A4 미리보기',
    'pv.hint': '인쇄하거나 PDF로 저장하세요 — 입력 폼은 빠집니다.',
    'why.kicker': '어느 걸 보내나요',
    'why.title': '견적서는 물어보고, 청구서는 돈을 달라고 합니다.',
    'why.1t': '견적서 (Quote)',
    'why.1b': '일을 시작하기 전에 보냅니다. 납기일 대신 유효기간이 들어가고, 세금계산서가 아니라는 한 줄이 붙습니다. 거래처가 수락하면 같은 데이터를 청구서로 한 번에 바꿉니다.',
    'why.2t': '청구서 (Invoice)',
    'why.2b': '일이나 납품이 끝난 뒤에 보냅니다. 사업자등록번호, 발행일, 납기일이 필요하고, 국문 양식은 공급가액·부가세·합계를 따로 보여 줍니다.',
    'faq.kicker': '질문',
    'faq.title': '첫 인보이스를 보내기 전에.',
    'faq.q1': '거래처 정보가 서버로 올라가나요?',
    'faq.a1': '아니요. 문서는 이 탭에서 만들어지고, 새로 고침해도 남도록 이 브라우저의 localStorage에만 저장됩니다. “데이터 저장”은 직접 보관하는 JSON 파일을 내려받습니다. 계정도, 거래처 정보를 가진 서버도 없습니다.',
    'faq.q2': 'PDF는 어떻게 만드나요?',
    'faq.a2': '인쇄 / PDF 저장을 누르고 인쇄 창에서 “PDF로 저장”을 고르세요 — 아이폰은 공유 → 프린트 → 미리보기를 벌려 PDF로 저장합니다. 페이지는 A4로 맞춰져 있고 입력 폼·버튼·이 안내는 인쇄에서 빠집니다.',
    'faq.q3': '세금계산서인가요?',
    'faq.a3': '아니요. 깔끔한 인보이스·견적서 문서이고, 국세청에 발급되는 전자세금계산서가 아닙니다. 부가세 신고에는 공식 시스템이 필요하고, 이 문서는 거래처 담당자가 메일로 받고 싶어 하는 사본용입니다.',
    'faq.q4': '숫자가 맞나요?',
    'faq.a4': '줄 금액은 수량 × 단가입니다. 합계는 그 합에서 할인을 빼고, 할인된 금액에 세금을 더합니다. KRW와 JPY는 소수점 없이, 나머지는 둘째 자리까지 보여 줍니다. 보내기 전에 직접 계산과 맞춰 보세요.',
    'faq.q5': '단골 거래처 정보를 남길 수 있나요?',
    'faq.a5': '네 — 입력한 내용은 바꾸기 전까지 이 브라우저에 남아, 다음 인보이스는 내 사업 정보에서 시작하고 거래처·번호·품목만 바꾸면 됩니다. 새로 만들기로 빈 문서를 시작하거나, 데이터 저장으로 사본을 보관하세요.',
    'faq.q6': '엑셀 버전도 있나요?',
    'faq.a6': '네 — 합계 수식이 들어간 영어·국문 워크북을 무료로 받을 수 있습니다. <a href="assets/swiftinvoice-template.xlsx" download>SwiftInvoice 템플릿</a>을 내려받으세요.',
    'footer.disclaimer': '회계 프로그램도 세무 자문도 아닙니다. 인보이스에 꼭 들어가야 하는 항목은 나라마다 다르니 보내기 전에 본인 규정을 확인하세요.',
    'footer.xlsx': '엑셀 템플릿',
    'share.label': '이 도구 공유하기',
    'footer.more': '다른 무료 도구',
    'footer.fine': '가입 없음 · 결제 없음 · 입력한 내용은 어디로도 전송되지 않습니다'
  };

  var TITLE = {
    en: document.title,
    ko: 'SwiftInvoice — 1분이면 인보이스·견적서 PDF (무료, 브라우저에서)'
  };
  var DESC_EN = (document.querySelector('meta[name="description"]') || {}).content || '';
  var DESC_KO = '거래처·품목·세금만 입력하면 영어·국문 A4 인보이스나 견적서를 만들고 PDF로 저장하는 무료 도구입니다. 입력 내용은 서버로 전송되지 않습니다.';

  var L = {
    en: {
      invoice: 'INVOICE', quote: 'QUOTATION',
      no: 'No.', issue: 'Issued', due: 'Due', valid: 'Valid until',
      bill: 'Bill to', prepared: 'Prepared for', taxLabel: 'Business / VAT no.',
      desc: 'Description', qty: 'Qty', price: 'Unit price', amount: 'Amount',
      sub: 'Subtotal', disc: 'Discount', tax: 'Tax', total: 'Total',
      notes: 'Notes', flag: 'This is a quotation, not a tax invoice.',
      foot: 'Thank you for your business.'
    },
    ko: {
      invoice: '청구서', quote: '견적서',
      no: '번호', issue: '발행일', due: '납기일', valid: '유효기간',
      bill: '청구 대상', prepared: '제출 대상', taxLabel: '사업자등록번호',
      desc: '품목', qty: '수량', price: '단가', amount: '금액',
      sub: '공급가액', disc: '할인', tax: '부가세', total: '합계',
      notes: '비고', flag: '이 문서는 견적서이며 세금계산서가 아닙니다.',
      foot: '감사합니다.'
    }
  };

  var UI = {
    en: {
      saving: 'Saving…',
      saved: 'Saved in this browser',
      restored: 'Restored your last document',
      newask: 'Start a new document? The current one will be replaced.',
      newdone: 'New document',
      loadsaved: 'Loaded the file',
      loadbad: 'That file is not a SwiftInvoice backup.',
      tookphoto: 'Logo added',
      printstart: 'Opening the print dialog — choose “Save as PDF”.',
      copied: 'Link copied',
      badlog: 'That image could not be opened.'
    },
    ko: {
      saving: '저장 중…',
      saved: '이 브라우저에 저장됨',
      restored: '마지막 문서를 불러왔습니다',
      newask: '새 문서를 시작할까요? 지금 문서는 사라집니다.',
      newdone: '새 문서',
      loadsaved: '파일을 불러왔습니다',
      loadbad: 'SwiftInvoice 백업 파일이 아닙니다.',
      tookphoto: '로고를 넣었습니다',
      printstart: '인쇄 창이 열립니다 — “PDF로 저장”을 고르세요.',
      copied: '링크를 복사했어요',
      badlog: '이미지를 열 수 없습니다.'
    }
  };

  var lang = 'en';
  var state = null;
  var saveTimer = null;
  var lastSaved = null;

  var $ = function (id) { return document.getElementById(id); };

  function track(name, params) {
    var payload = Object.assign({ lp: LP, lang: lang, doc: state ? state.docType : '' }, params || {});
    if (typeof window.gtag === 'function') window.gtag('event', name, payload);
    else (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, payload));
  }

  function ui(key) { return (UI[lang] && UI[lang][key]) || UI.en[key]; }

  /* ---------- defaults ---------- */

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function isoDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  function defaultState(blank) {
    var today = new Date();
    var due = new Date(today.getTime() + 14 * 86400000);
    var base = {
      docType: 'invoice',
      docLang: 'en',
      currency: 'USD',
      logo: '',
      from: { name: 'Your Studio', email: 'hello@yourstudio.example', addr: '12 Yeonmujang-gil, Seongdong-gu, Seoul', tax: '123-45-67890' },
      to: { name: 'Northwind Atelier', company: '', email: 'billing@northwind.example', addr: 'Torstraße 12, 10119 Berlin, DE' },
      meta: { number: 'INV-' + today.getFullYear() + '-001', issue: isoDate(today), due: isoDate(due) },
      items: [
        { desc: 'SS27 lookbook — design', qty: 1, price: 1800 },
        { desc: 'Retouch, 12 images', qty: 12, price: 45 },
        { desc: 'Print production', qty: 1, price: 520 }
      ],
      discount: 0,
      discountType: 'amount',
      tax: 10,
      notes: 'Payment within 14 days · KB 123-456-789012 · Thank you.'
    };
    if (blank) {
      base.from = { name: '', email: '', addr: '', tax: '' };
      base.to = { name: '', company: '', email: '', addr: '' };
      base.items = [{ desc: '', qty: 1, price: 0 }];
      base.notes = '';
      base.discount = 0;
    }
    return base;
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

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
    document.title = TITLE[lang] || TITLE.en;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', lang === 'ko' ? DESC_KO : DESC_EN);

    try {
      var url = new URL(location.href);
      if (lang === 'ko') url.searchParams.set('lang', 'ko');
      else url.searchParams.delete('lang');
      history.replaceState(null, '', url.pathname + (url.search ? url.search : '') + url.hash);
    } catch (e) { /* ignore */ }

    renderAll();
  }

  /* ---------- money ---------- */

  function decimals() {
    return state.currency === 'KRW' || state.currency === 'JPY' ? 0 : 2;
  }

  function money(n) {
    if (!isFinite(n)) n = 0;
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency', currency: state.currency, currencyDisplay: 'narrowSymbol',
        minimumFractionDigits: decimals(), maximumFractionDigits: decimals()
      }).format(n);
    } catch (e) {
      return state.currency + ' ' + n.toFixed(decimals());
    }
  }

  function qty(n) {
    if (!isFinite(n)) n = 0;
    return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
  }

  function num(n) {
    var d = decimals();
    var loc = state.docLang === 'ko' ? 'ko-KR' : 'en-US';
    try {
      return new Intl.NumberFormat(loc, { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
    } catch (e) { return n.toFixed(d); }
  }

  function parseDate(s) {
    if (!s) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3]);
  }

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function dateText(s) {
    var d = parseDate(s);
    if (!d) return '—';
    if (state.docLang === 'ko') return d.getFullYear() + '. ' + pad(d.getMonth() + 1) + '. ' + pad(d.getDate()) + '.';
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  /* ---------- form <-> state ---------- */

  var TEXT_FIELDS = {
    'from-name': ['from', 'name'],
    'from-email': ['from', 'email'],
    'from-addr': ['from', 'addr'],
    'from-tax': ['from', 'tax'],
    'to-name': ['to', 'name'],
    'to-company': ['to', 'company'],
    'to-email': ['to', 'email'],
    'to-addr': ['to', 'addr'],
    'doc-number': ['meta', 'number'],
    'issue-date': ['meta', 'issue'],
    'due-date': ['meta', 'due'],
    notes: ['notes']
  };

  function setPath(obj, path, value) {
    if (path.length === 1) obj[path[0]] = value;
    else obj[path[0]][path[1]] = value;
  }

  function getPath(obj, path) {
    return path.length === 1 ? obj[path[0]] : obj[path[0]][path[1]];
  }

  function bindFields() {
    Object.keys(TEXT_FIELDS).forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', function () {
        setPath(state, TEXT_FIELDS[id], el.value);
        renderPreview();
        scheduleSave();
      });
    });

    $('discount').addEventListener('input', function () {
      state.discount = Math.max(0, parseFloat(this.value) || 0);
      renderPreview(); scheduleSave();
    });
    $('discount-type').addEventListener('change', function () {
      state.discountType = this.value;
      renderPreview(); scheduleSave();
    });
    $('tax').addEventListener('input', function () {
      state.tax = Math.max(0, parseFloat(this.value) || 0);
      renderPreview(); scheduleSave();
    });
    $('currency').addEventListener('change', function () {
      state.currency = this.value;
      renderPreview(); scheduleSave();
      track('currency', { to: this.value });
    });
    $('doc-lang').addEventListener('change', function () {
      state.docLang = this.value;
      renderPreview(); scheduleSave();
    });
  }

  function renderForm() {
    Object.keys(TEXT_FIELDS).forEach(function (id) {
      var el = $(id);
      if (el) el.value = getPath(state, TEXT_FIELDS[id]) || '';
    });
    $('discount').value = state.discount;
    $('discount-type').value = state.discountType;
    $('tax').value = state.tax;
    $('currency').value = state.currency;
    $('doc-lang').value = state.docLang;

    var tabs = document.querySelectorAll('[data-doctype]');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-doctype') === state.docType;
      tabs[i].classList.toggle('on', on);
      tabs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    $('due-label').textContent = state.docType === 'quote' ? (lang === 'ko' ? '유효기간' : 'Valid until') : (lang === 'ko' ? '납기일' : 'Due date');
  }

  function renderItemsForm() {
    var host = $('items');
    host.innerHTML = '';
    state.items.forEach(function (it, i) {
      var row = document.createElement('div');
      row.className = 'item-row';
      row.setAttribute('data-i', i);
      row.innerHTML =
        '<input class="item-desc" type="text" data-i="' + i + '" aria-label="Description" placeholder="Design, retouch, hours…">' +
        '<input class="item-qty" type="number" min="0" step="1" data-i="' + i + '" aria-label="Quantity">' +
        '<input class="item-price" type="number" min="0" step="0.01" data-i="' + i + '" aria-label="Unit price">' +
        '<button type="button" class="item-del" data-i="' + i + '" aria-label="Remove item">×</button>';
      host.appendChild(row);
      row.querySelector('.item-desc').value = it.desc || '';
      row.querySelector('.item-qty').value = it.qty;
      row.querySelector('.item-price').value = it.price;
    });
  }

  function bindItems() {
    $('items').addEventListener('input', function (e) {
      var el = e.target;
      if (!el.getAttribute) return;
      var i = +el.getAttribute('data-i');
      if (!state.items[i]) return;
      if (el.classList.contains('item-desc')) state.items[i].desc = el.value;
      else if (el.classList.contains('item-qty')) state.items[i].qty = Math.max(0, parseFloat(el.value) || 0);
      else if (el.classList.contains('item-price')) state.items[i].price = Math.max(0, parseFloat(el.value) || 0);
      else return;
      renderPreview();
      scheduleSave();
    });
    $('items').addEventListener('click', function (e) {
      var del = e.target.closest ? e.target.closest('.item-del') : null;
      if (!del) return;
      var i = +del.getAttribute('data-i');
      state.items.splice(i, 1);
      if (!state.items.length) state.items.push({ desc: '', qty: 1, price: 0 });
      renderItemsForm();
      renderPreview();
      scheduleSave();
    });
    $('add-item').addEventListener('click', function () {
      state.items.push({ desc: '', qty: 1, price: 0 });
      renderItemsForm();
      renderPreview();
      scheduleSave();
      var rows = $('items').querySelectorAll('.item-desc');
      if (rows.length) rows[rows.length - 1].focus();
      track('add_item', { count: state.items.length });
    });
  }

  /* ---------- totals ---------- */

  function totals() {
    var subtotal = 0;
    state.items.forEach(function (it) {
      subtotal += (parseFloat(it.qty) || 0) * (parseFloat(it.price) || 0);
    });
    var disc = state.discountType === 'percent'
      ? subtotal * (Math.min(100, Math.max(0, state.discount)) / 100)
      : Math.max(0, state.discount || 0);
    disc = Math.min(disc, subtotal);
    var taxable = subtotal - disc;
    var tax = taxable * (Math.max(0, state.tax || 0) / 100);
    return { subtotal: subtotal, discount: disc, taxable: taxable, tax: tax, total: taxable + tax };
  }

  /* ---------- preview ---------- */

  function renderPreview() {
    var l = L[state.docLang] || L.en;
    var t = totals();
    var isQuote = state.docType === 'quote';

    $('s-title').textContent = isQuote ? l.quote : l.invoice;
    $('s-no-label').textContent = l.no;
    $('s-number').textContent = state.meta.number || '—';
    $('s-issue-label').textContent = l.issue;
    $('s-issue').textContent = dateText(state.meta.issue);
    $('s-due-label').textContent = isQuote ? l.valid : l.due;
    $('s-due').textContent = dateText(state.meta.due);

    $('s-bill-label').textContent = isQuote ? l.prepared : l.bill;
    var to = state.to;
    var toLines = [to.name, to.company, to.email, to.addr].filter(function (v) { return v && v.trim(); });
    $('s-to-block').innerHTML = toLines.length ? toLines.map(function (v) {
      return escapeHtml(v).replace(/\n/g, '<br>');
    }).join('<br>') : '—';

    $('s-tax-label').textContent = l.taxLabel;
    $('s-tax').textContent = state.from.tax || '—';

    $('s-from-name').textContent = state.from.name || '—';
    $('s-from-addr').innerHTML = escapeHtml(state.from.addr || '').replace(/\n/g, '<br>');
    $('s-contact').textContent = state.from.email || '';

    var logo = $('s-logo'), logoText = $('s-logo-text');
    var lp = $('logo-preview');
    if (lp) lp.innerHTML = state.logo ? '<img alt="" src="' + state.logo + '">' : '<span>LOGO</span>';
    if (state.logo) {
      logo.src = state.logo;
      logo.hidden = false;
      logoText.hidden = true;
    } else {
      logo.hidden = true;
      logo.removeAttribute('src');
      logoText.hidden = false;
      logoText.textContent = (state.from.name || 'LOGO').trim().slice(0, 2).toUpperCase() || 'LOGO';
    }

    $('s-h-desc').textContent = l.desc;
    $('s-h-qty').textContent = l.qty;
    $('s-h-price').textContent = l.price;
    $('s-h-amount').textContent = l.amount;

    var body = $('s-items');
    body.innerHTML = state.items.map(function (it) {
      var amount = (parseFloat(it.qty) || 0) * (parseFloat(it.price) || 0);
      return '<tr><td>' + (escapeHtml(it.desc || '') || '—') + '</td>' +
        '<td class="num">' + qty(parseFloat(it.qty) || 0) + '</td>' +
        '<td class="num">' + money(parseFloat(it.price) || 0) + '</td>' +
        '<td class="num">' + money(amount) + '</td></tr>';
    }).join('');

    $('s-sub-label').textContent = l.sub;
    $('s-sub').textContent = money(t.subtotal);
    $('s-disc-row').hidden = !(t.discount > 0.0001);
    $('s-disc-label').textContent = l.disc + (state.discountType === 'percent' && state.discount ? ' (' + qty(state.discount) + '%)' : '');
    $('s-disc').textContent = '−' + money(t.discount);
    $('s-tax-row').hidden = !(state.tax > 0);
    $('s-tax-line-label').textContent = l.tax + (state.tax ? ' (' + qty(state.tax) + '%)' : '');
    $('s-tax-line').textContent = money(t.tax);
    $('s-total-label').textContent = l.total;
    $('s-total').textContent = money(t.total);

    $('s-notes-wrap').hidden = !(state.notes && state.notes.trim());
    $('s-notes-label').textContent = l.notes;
    $('s-notes').innerHTML = escapeHtml(state.notes || '').replace(/\n/g, '<br>');

    var foot = $('s-foot');
    foot.textContent = (isQuote ? l.flag + '  ·  ' : '') + l.foot;
    foot.classList.toggle('quote-flag', isQuote);
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderAll() {
    renderForm();
    renderItemsForm();
    renderPreview();
    fitPaper();
  }

  /* ---------- persistence ---------- */

  function scheduleSave() {
    if (!$('save-state')) return;
    $('save-state').textContent = ui('saving');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 450);
  }

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({ v: 1, state: state }));
      lastSaved = new Date();
      $('save-state').textContent = ui('saved') + ' · ' + pad(lastSaved.getHours()) + ':' + pad(lastSaved.getMinutes());
    } catch (e) {
      $('save-state').textContent = '';
    }
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.state) return null;
      return normalize(data.state);
    } catch (e) { return null; }
  }

  function normalize(s) {
    var d = defaultState();
    var out = Object.assign(d, s || {});
    out.from = Object.assign(d.from, (s && s.from) || {});
    out.to = Object.assign(d.to, (s && s.to) || {});
    out.meta = Object.assign(d.meta, (s && s.meta) || {});
    out.items = Array.isArray(s && s.items) && s.items.length
      ? s.items.map(function (it) {
          return { desc: String(it.desc || ''), qty: parseFloat(it.qty) || 0, price: parseFloat(it.price) || 0 };
        })
      : d.items;
    out.discount = parseFloat(s && s.discount) || 0;
    out.discountType = (s && s.discountType) === 'percent' ? 'percent' : 'amount';
    out.tax = s && s.tax != null ? parseFloat(s.tax) || 0 : d.tax;
    out.docType = (s && s.docType) === 'quote' ? 'quote' : 'invoice';
    out.docLang = (s && s.docLang) === 'ko' ? 'ko' : 'en';
    out.currency = (s && s.currency) || 'USD';
    out.logo = (s && typeof s.logo === 'string') ? s.logo : '';
    out.notes = (s && typeof s.notes === 'string') ? s.notes : '';
    return out;
  }

  /* ---------- logo ---------- */

  $('logo-file').addEventListener('change', function () {
    var f = this.files && this.files[0];
    this.value = '';
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        /* shrink to max 400 px so the JSON backup and localStorage stay small */
        var max = 400;
        var scale = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        state.logo = c.toDataURL('image/png');
        renderPreview();
        scheduleSave();
        toast(ui('tookphoto'));
      };
      img.onerror = function () { toast(ui('badlog')); };
      img.src = reader.result;
    };
    reader.readAsDataURL(f);
  });

  $('logo-clear').addEventListener('click', function () {
    state.logo = '';
    renderPreview();
    scheduleSave();
  });

  /* ---------- document actions ---------- */

  document.addEventListener('click', function (e) {
    var tab = e.target.closest ? e.target.closest('[data-doctype]') : null;
    if (tab) {
      var next = tab.getAttribute('data-doctype');
      if (next !== state.docType) {
        state.docType = next;
        renderForm();
        renderPreview();
        scheduleSave();
        track('doctype', { to: next });
      }
      return;
    }
    var lb = e.target.closest ? e.target.closest('.lang-btn') : null;
    if (lb) {
      var l = lb.getAttribute('data-lang');
      if (l !== lang) { applyLang(l); track('lang_switch', { to: l }); }
      return;
    }
    if (e.target.closest && e.target.closest('#share')) { shareDoc(); }
  });

  $('print').addEventListener('click', function () {
    track('print', {});
    toast(ui('printstart'));
    setTimeout(function () { window.print(); }, 350);
  });

  $('json-save').addEventListener('click', function () {
    var name = (state.meta.number || 'invoice').replace(/[^\w\-]+/g, '_');
    var blob = new Blob([JSON.stringify({ v: 1, state: state }, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'swiftinvoice-' + name + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    track('json_save', {});
  });

  $('json-load').addEventListener('click', function () { $('json-file').click(); });
  $('json-file').addEventListener('change', function () {
    var f = this.files && this.files[0];
    this.value = '';
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result));
        if (!data || !data.state || typeof data.state !== 'object') throw new Error('shape');
        state = normalize(data.state);
        renderAll();
        save();
        toast(ui('loadsaved'));
        track('json_load', {});
      } catch (err) {
        toast(ui('loadbad'));
      }
    };
    reader.readAsText(f);
  });

  $('new-doc').addEventListener('click', function () {
    if (!window.confirm(ui('newask'))) return;
    state = defaultState(true);
    state.docType = 'invoice';
    state.docLang = lang === 'ko' ? 'ko' : 'en';
    renderAll();
    try { localStorage.removeItem(STORE); } catch (e) { /* ignore */ }
    $('save-state').textContent = '';
    toast(ui('newdone'));
    track('new_document', {});
  });

  function shareDoc() {
    var url = location.origin + location.pathname + (lang === 'ko' ? '?lang=ko' : '');
    var text = lang === 'ko' ? '브라우저에서 바로 인보이스·견적서를 만드는 무료 도구' : 'A free invoice and quote builder that runs in the browser';
    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) && navigator.share) {
      navigator.share({ title: document.title, text: text, url: url }).then(function () {
        track('share_tool', { method: 'native' });
      }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        track('share_tool', { method: 'clipboard' });
        toast(ui('copied'));
      }, function () { window.prompt('Copy this link:', url); });
    } else {
      window.prompt('Copy this link:', url);
    }
  }

  /* ---------- paper fit ---------- */

  function fitPaper() {
    var wrap = $('paper-wrap'), sheet = $('sheet');
    if (!wrap || !sheet) return;
    if (window.matchMedia && window.matchMedia('print').matches) return;
    var avail = wrap.clientWidth;
    if (!avail) return;
    sheet.style.transform = 'none';
    var w = sheet.offsetWidth || 794;
    var scale = Math.min(1, (avail - 2) / w);
    sheet.style.transform = 'scale(' + scale + ')';
    wrap.style.height = Math.ceil(sheet.offsetHeight * scale) + 'px';
  }

  var resizeId = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeId);
    resizeId = setTimeout(fitPaper, 120);
  });
  window.addEventListener('beforeprint', function () {
    $('sheet').style.transform = 'none';
  });
  window.addEventListener('afterprint', function () { fitPaper(); });

  /* ---------- toast ---------- */

  function toast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._id);
    toast._id = setTimeout(function () { el.hidden = true; }, 3000);
  }

  /* ---------- boot ---------- */

  var params = new URLSearchParams(location.search);
  var restored = load();
  state = restored || defaultState(false);
  lang = params.get('lang') === 'ko' ? 'ko' : 'en';
  if (!restored) {
    state.docLang = lang;
    state.currency = lang === 'ko' ? 'KRW' : 'USD';
    if (lang === 'ko') state.meta.number = 'INV-' + new Date().getFullYear() + '-001';
  }
  applyLang(lang);
  bindFields();
  bindItems();
  renderAll();
  if (restored) {
    $('save-state').textContent = ui('restored');
  }
  track('tool_view', { ref: document.referrer ? 'external' : 'direct' });
})();
