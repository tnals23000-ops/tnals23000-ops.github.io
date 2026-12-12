/* SignForge — signature maker + document signer.
 *
 * Everything runs in this browser tab: strokes are drawn on a canvas, a typed
 * name is set in a self-hosted script face, a seal is drawn with canvas paths,
 * and a photo or PDF of the document is read, signed and saved here.
 * The only network requests are the page's own files, the two fonts and, when a
 * PDF is opened, the bundled pdf.js. No document, name or signature is uploaded.
 */
(function () {
  'use strict';

  var LP = 'signature-maker';
  var PAD = { w: 1200, h: 420 };
  var SEAL = { w: 720, h: 720 };
  var SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif';
  var KR = '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","Helvetica Neue",Arial,sans-serif';
  var SEALFONT = '"AppleMyungjo","Nanum Myeongjo","Batang","Apple SD Gothic Neo","Malgun Gothic","Noto Serif KR",serif';

  /* ------------------------------------------------------------------ i18n */
  var EN = {
    'nav.badge': 'Free · no signup · nothing uploaded',
    'hero.eyebrow': 'Signatures · seals',
    'hero.title': 'A signature in 30 seconds. Then straight onto the contract.',
    'hero.lead': 'Draw, type or seal a signature, then save it as a transparent PNG or SVG — or put it on a PDF or photo of the document here and keep the finished page. No signup, nothing uploaded.',
    'chip.png': 'Transparent PNG', 'chip.svg': 'SVG', 'chip.seal': 'Korean seal', 'chip.doc': 'PDF · photo',
    'make.title': 'Make the signature',
    'make.sub': 'Pick a way to make it. Everything is drawn in this tab — nothing is sent anywhere.',
    'mode.draw': '✍️ Draw', 'mode.type': 'Aa Type name', 'mode.stamp': '◎ Korean seal',
    'empty.draw': 'Draw your signature here with a finger, mouse or stylus.',
    'empty.type': 'Type your name above — it appears here in the face you pick.',
    'empty.stamp': 'Type the name for the seal. Two to four characters look best.',
    'ink.label': 'Ink', 'pen.label': 'Pen',
    'btn.undo': 'Undo', 'btn.clear': 'Clear',
    'type.label': 'Your name', 'type.ph': 'Hong Gildong',
    'type.style.label': 'Typeface', 'style.script': 'Elegant', 'style.hand': 'Handwritten', 'style.clean': 'Clean',
    'type.hint': 'A Korean name falls back to a clean system face, which is what most Korean documents expect.',
    'stamp.label': 'Name on the seal', 'stamp.ph': 'Lee Sumin',
    'stamp.shape.label': 'Shape', 'shape.circle': 'Round', 'shape.square': 'Square',
    'stamp.layout.label': 'Reading', 'layout.vertical': 'Down', 'layout.horizontal': 'Across',
    'stamp.hint': 'Korean seal style — name characters stacked inside a round or square border, in stamp red by default.',
    'btn.png': 'Save transparent PNG', 'btn.svg': 'SVG', 'btn.doc': 'Put it on a document ↓',
    'doc.title': 'Put it on the document',
    'doc.sub': 'Most free makers stop at the PNG. Here the signature goes straight onto the page — a photo, a PDF, or one of the samples — and comes back out as the finished sheet.',
    'doc.choose': 'Photo or PDF', 'doc.sample.contract': 'Sample contract', 'doc.sample.invoice': 'Sample invoice',
    'doc.empty': 'Choose a photo or PDF above, or load a sample to try it.',
    'doc.hint': 'Drag the signature onto the line; pull the corner handle to size it.',
    'doc.remove': 'Remove the signature',
    'doc.save': 'Save the signed page', 'doc.reset': 'Back to the line',
    'why.kicker': 'Why this one',
    'why.title': 'Three things the free generators usually leave you to do yourself.',
    'why.1t': 'It finishes on the page',
    'why.1b': 'A transparent PNG is a means, not the end. Load the contract, drag the signature onto the line, size it, save the page — no image editor, no second app.',
    'why.2t': 'A Korean seal, not a doodle',
    'why.2b': 'Korean paperwork often wants a 도장 or 인감: characters stacked inside a round or square border. That is a mode here, not a workaround.',
    'why.3t': 'Nothing to sign up for',
    'why.3b': 'No account, no 14-day trial, no upload. Your name and your contract are read inside this tab and are never sent to a server — there is no server to send them to.',
    'faq.kicker': 'Questions',
    'faq.title': 'Before you sign something with it.',
    'faq.q1': 'Is my document uploaded?',
    'faq.a1': 'No. The photo or PDF is opened by the browser in this tab, the signature is drawn over it on a canvas, and the finished page is saved from that canvas. There is no upload step and no account; the only network request is the page-view measurement.',
    'faq.q2': 'How do I save the PNG on my phone?',
    'faq.a2': 'Tap Save and the share sheet opens with the image — choose “Save Image” for Photos, or “Save to Files”. If the share sheet is not available, a preview opens: press and hold the image and pick “Save to Photos”.',
    'faq.q3': 'Is a signature made here legally binding?',
    'faq.a3': 'A drawn signature image is what most everyday documents expect — a contract copy, a delivery note, a consent form. It is not a certified electronic signature and carries no identity check or audit trail; for those you need a signing service. Check what the other side requires before you rely on it.',
    'faq.q4': 'What happens to a multi-page PDF?',
    'faq.a4': 'Pages are shown one at a time. Place the signature on the page that has the line and save that page as an image. The other pages stay untouched in your original file — this tool does not rewrite the PDF.',
    'faq.q5': 'Does the signature keep a transparent background?',
    'faq.a5': 'Yes — the PNG has an alpha channel, so it drops onto any document without a white box behind it. The checkerboard in the pad is only the page behind it, and it is not part of the file.',
    'faq.q6': 'How big is the file, and where do I put it?',
    'faq.a6': 'The signature PNG is 1200 × 420 px (a seal is 720 × 720 px), which is sharp at print size and small enough for any form. When it is placed on a document it is scaled to the page, so the file you send keeps the resolution of the document, not of the signature.',
    'faq.q7': 'Can I edit the signature afterwards?',
    'faq.a7': 'The SVG is vector: strokes stay editable in Figma, Illustrator or Inkscape. The PNG is flat. For a typed signature the SVG keeps the text and embeds the script font, so it looks the same on another machine; a Korean seal keeps its text in your device’s Korean face.',
    'faq.q8': 'Which files can I load?',
    'faq.a8': 'JPEG, PNG, WebP and PDF. Phone photos are fine. HEIC from an iPhone camera roll is not — export it as JPEG first (Photos → share → Save as JPEG, or use the image compressor next door).',
    'footer.disclaimer': 'A signature image is not a certified electronic signature. What a document needs differs by country and by counterparty — check before you send it.',
    'share.label': 'Share this tool', 'footer.more': 'More free tools',
    'footer.fine': 'No signup · no payment · nothing you make is sent anywhere',
    'modal.title': 'Your image is ready',
    'modal.hold': 'Press and hold the image to save it to Photos, or use one of the buttons.',
    'modal.share': 'Save / share', 'modal.download': 'Download', 'modal.close': 'Close',
    'info.size': '{w} × {h} px · transparent PNG',
    'info.seal': '{w} × {h} px · transparent PNG · seal',
    'doc.info': '{name} · {w} × {h} px',
    'doc.info.pdf': '{name} · page {p} of {n} · {w} × {h} px',
    'toast.saved': 'Saved.',
    'toast.signFirst': 'Make a signature first.',
    'toast.docFirst': 'Load a document first.',
    'toast.pdfBusy': 'Opening the PDF…',
    'toast.loadFail': 'That file could not be opened. Try a JPEG, PNG or PDF.',
    'toast.onePage': 'Only the signed page is saved as an image.',
    'toast.copied': 'Link copied.'
  };

  var KO = {
    'nav.badge': '무료 · 가입 없음 · 업로드 없음',
    'hero.eyebrow': '서명 · 도장',
    'hero.title': '서명 30초. 그리고 바로 계약서 위에.',
    'hero.lead': '그리거나, 이름을 입력하거나, 한국식 도장을 만들어 투명 PNG·SVG로 저장하세요. 여기에서 바로 PDF·서류 사진 위에 얹어 완성본까지. 가입 없이, 서류는 이 탭 밖으로 나가지 않습니다.',
    'chip.png': '투명 PNG', 'chip.svg': 'SVG', 'chip.seal': '한국식 도장', 'chip.doc': 'PDF · 사진',
    'make.title': '서명 만들기',
    'make.sub': '방식을 고르세요. 모두 이 탭 안에서 그려지고, 어디로도 전송되지 않습니다.',
    'mode.draw': '✍️ 그리기', 'mode.type': 'Aa 이름 입력', 'mode.stamp': '◎ 한국식 도장',
    'empty.draw': '손가락이나 마우스, 펜으로 여기에 서명해 주세요.',
    'empty.type': '위에 이름을 입력하면 고른 서체로 여기에 나타납니다.',
    'empty.stamp': '도장에 새길 이름을 입력하세요. 두세 글자가 가장 자연스럽습니다.',
    'ink.label': '잉크', 'pen.label': '굵기',
    'btn.undo': '되돌리기', 'btn.clear': '지우기',
    'type.label': '이름', 'type.ph': '홍길동',
    'type.style.label': '서체', 'style.script': '우아하게', 'style.hand': '손글씨', 'style.clean': '깔끔하게',
    'type.hint': '한글 이름은 기기 기본 서체로 깔끔하게 표시됩니다. 대부분의 국내 서류에 맞는 모양입니다.',
    'stamp.label': '도장에 새길 이름', 'stamp.ph': '이수민',
    'stamp.shape.label': '모양', 'shape.circle': '원형', 'shape.square': '사각',
    'stamp.layout.label': '글자 방향', 'layout.vertical': '세로', 'layout.horizontal': '가로',
    'stamp.hint': '한국식 인감 스타일 — 이름 글자를 원형·사각 테두리 안에 세로 또는 가로로 배치합니다. 기본은 인주 빨강입니다.',
    'btn.png': '투명 PNG 저장', 'btn.svg': 'SVG 저장', 'btn.doc': '서류에 얹기 ↓',
    'doc.title': '서류에 얹기',
    'doc.sub': '대부분의 무료 생성기는 PNG에서 끝납니다. 여기서는 서류 사진·PDF·샘플 위에 서명을 바로 얹고, 완성된 페이지를 그대로 저장합니다.',
    'doc.choose': '사진 · PDF 선택', 'doc.sample.contract': '샘플 계약서', 'doc.sample.invoice': '샘플 인보이스',
    'doc.empty': '위에서 사진이나 PDF를 고르거나, 샘플을 불러와 보세요.',
    'doc.hint': '서명을 끌어 서명란에 맞추고, 오른쪽 아래 손잡이로 크기를 조절하세요.',
    'doc.remove': '서명 빼기',
    'doc.save': '완성본 저장', 'doc.reset': '서명란 위치로',
    'why.kicker': '왜 이 도구인가',
    'why.title': '무료 생성기가 보통 사용자에게 남겨 두는 세 가지를 여기서 끝냅니다.',
    'why.1t': '서류 위에서 끝납니다',
    'why.1b': '투명 PNG는 수단이지 끝이 아닙니다. 계약서를 불러와 서명을 서명란에 끌어 놓고 크기만 맞추면, 완성된 페이지가 바로 나옵니다. 이미지 편집기도, 두 번째 앱도 필요 없습니다.',
    'why.2t': '낙서가 아닌 도장',
    'why.2b': '국내 서류는 도장이나 인감을 요구할 때가 많습니다. 글자를 원형·사각 테두리 안에 세워 넣는 방식을 별도 모드로 넣었습니다.',
    'why.3t': '가입할 것이 없습니다',
    'why.3b': '계정도, 14일 체험도, 업로드도 없습니다. 이름과 계약서는 이 탭 안에서만 읽히고 서버로 가지 않습니다 — 보낼 서버가 없습니다.',
    'faq.kicker': '자주 묻는 질문',
    'faq.title': '이걸로 서명하기 전에.',
    'faq.q1': '서류가 업로드되나요?',
    'faq.a1': '아니요. 사진이나 PDF는 브라우저가 이 탭에서 열고, 서명은 그 위에 캔버스로 얹히며, 완성본도 그 캔버스에서 저장됩니다. 업로드 단계도 계정도 없습니다. 유일한 외부 통신은 페이지 조회수 측정입니다.',
    'faq.q2': '폰에서 PNG는 어떻게 저장하나요?',
    'faq.a2': '저장을 누르면 이미지와 함께 공유 시트가 열립니다. 사진 앱에 넣으려면 사진에 저장, 파일로 받으려면 파일에 저장을 고르세요. 공유 시트가 없으면 미리보기가 뜨는데, 이미지를 길게 눌러 사진에 저장하면 됩니다.',
    'faq.q3': '여기서 만든 서명은 법적 효력이 있나요?',
    'faq.a3': '일상 서류(계약서 사본, 인수증, 동의서)가 기대하는 것은 이런 서명 이미지입니다. 다만 공인전자서명이 아니고 본인 확인이나 감사 추적도 없습니다. 그런 게 필요하면 전자서명 서비스를 써야 합니다. 상대방이 무엇을 요구하는지 먼저 확인하세요.',
    'faq.q4': '여러 장짜리 PDF는 어떻게 되나요?',
    'faq.a4': 'PDF는 한 장씩 보여 줍니다. 서명란이 있는 장에 서명을 얹고 그 장을 이미지로 저장하세요. 나머지 장은 원본 파일에 그대로 남습니다 — 이 도구는 PDF 파일 자체를 고쳐 쓰지 않습니다.',
    'faq.q5': '서명 배경이 투명하게 유지되나요?',
    'faq.a5': '네. PNG에 알파 채널이 있어 어떤 서류 위에 올려도 흰 박스가 생기지 않습니다. 작업대의 체크무늬는 뒤에 깔린 배경일 뿐 파일에는 들어가지 않습니다.',
    'faq.q6': '파일 크기와 해상도는 어느 정도인가요?',
    'faq.a6': '서명 PNG는 1200 × 420 px, 도장은 720 × 720 px입니다. 인쇄 크기에서도 선명하고 어떤 양식에도 넣기 좋은 크기입니다. 서류에 얹으면 서류 해상도 기준으로 그려지므로, 보내는 파일은 서명이 아니라 서류의 해상도를 따릅니다.',
    'faq.q7': '나중에 서명을 수정할 수 있나요?',
    'faq.a7': 'SVG는 벡터라서 Figma·Illustrator·Inkscape에서 획을 그대로 고칠 수 있습니다. PNG는 평면 이미지입니다. 이름 입력으로 만든 서명의 SVG는 텍스트와 서체를 함께 담아 다른 기기에서도 같게 보이고, 도장 SVG는 기기의 한글 서체로 표시됩니다.',
    'faq.q8': '어떤 파일을 불러올 수 있나요?',
    'faq.a8': 'JPEG, PNG, WebP, PDF를 지원합니다. 폰 사진은 그대로 되고, 아이폰 사진첩의 HEIC는 안 됩니다. 먼저 JPEG로 내보내세요(사진 → 공유 → JPEG로 저장, 또는 옆의 이미지 압축기 사용).',
    'footer.disclaimer': '서명 이미지는 공인전자서명이 아닙니다. 서류에 무엇이 필요한지는 국가와 상대방에 따라 다르니 보내기 전에 확인하세요.',
    'share.label': '이 도구 공유하기', 'footer.more': '다른 무료 도구',
    'footer.fine': '가입 없음 · 결제 없음 · 만든 것은 어디로도 전송되지 않습니다',
    'modal.title': '이미지가 준비됐습니다',
    'modal.hold': '이미지를 길게 눌러 사진첩에 저장하거나, 아래 버튼을 사용하세요.',
    'modal.share': '저장 / 공유', 'modal.download': '내려받기', 'modal.close': '닫기',
    'info.size': '{w} × {h} px · 투명 PNG',
    'info.seal': '{w} × {h} px · 투명 PNG · 도장',
    'doc.info': '{name} · {w} × {h} px',
    'doc.info.pdf': '{name} · {p}/{n}쪽 · {w} × {h} px',
    'toast.saved': '저장했습니다.',
    'toast.signFirst': '먼저 서명을 만들어 주세요.',
    'toast.docFirst': '먼저 서류를 불러와 주세요.',
    'toast.pdfBusy': 'PDF를 여는 중…',
    'toast.loadFail': '이 파일은 열 수 없습니다. JPEG, PNG, PDF로 시도해 주세요.',
    'toast.onePage': '서명한 그 페이지만 이미지로 저장됩니다.',
    'toast.copied': '링크를 복사했습니다.'
  };

  var lang = 'en';
  function t(key, vars) {
    var s = (DICT[lang] && DICT[lang][key] !== undefined) ? DICT[lang][key] : DICT.en[key];
    if (s === undefined) s = key;
    if (vars) {
      Object.keys(vars).forEach(function (k) { s = s.replace('{' + k + '}', vars[k]); });
    }
    return s;
  }
  var DICT = { en: EN, ko: KO };

  /* ------------------------------------------------------------------- dom */
  function $(id) { return document.getElementById(id); }
  var pad = $('pad'), pctx = pad.getContext('2d');
  var stage = $('stage'), stageEmpty = $('stage-empty');
  var savePng = $('save-png'), saveSvg = $('save-svg'), toDoc = $('to-doc');
  var sigInfo = $('sig-info'), undoBtn = $('undo'), clearBtn = $('clear');
  var docCanvas = $('doc-canvas'), sigbox = $('sigbox'), sigImg = $('sigbox-img');
  var docStage = $('docstage'), docEmpty = $('doc-empty'), docSave = $('doc-save');
  var docReset = $('doc-reset'), docInfo = $('doc-info'), pager = $('pager');
  var pgLabel = $('pg-label'), pgPrev = $('pg-prev'), pgNext = $('pg-next');
  var sigRemove = $('sig-remove');

  /* ----------------------------------------------------------------- state */
  var state = {
    mode: 'draw',
    ink: { draw: '#101318', type: '#101318', stamp: '#c62828' },
    pen: 7,
    strokes: [],
    type: { text: '', style: 'script' },
    stamp: { text: '', shape: 'circle', layout: 'vertical' },
    rect: { x: 0.6, y: 0.78, w: 0.26 },
    area: null,
    hasSig: false,
    sigURL: null,
    sigHidden: false
  };
  var doc = { canvas: null, pdf: null, pages: 0, page: 1, kind: '', name: '', baseName: '' };
  var typeMetrics = null, stampMetrics = null;
  var dragStroke = null, dragBox = null;
  var fontPromise = null;

  /* -------------------------------------------------------------- utilities */
  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function hasSig() {
    if (state.mode === 'draw') return state.strokes.length > 0;
    if (state.mode === 'type') return state.type.text.trim().length > 0;
    return state.stamp.text.trim().length > 0;
  }
  function sigRatio() { return pad.height / pad.width; }
  function roundRect(ctx, x, y, w, h, r) {
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); return; }
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function track(name, params) {
    var payload = { lp: LP, lang: lang, mode: state.mode };
    if (params) Object.keys(params).forEach(function (k) { payload[k] = params[k]; });
    if (typeof window.gtag === 'function') window.gtag('event', name, payload);
    else (window.dataLayer = window.dataLayer || []).push({ event: name, lp: LP, lang: lang });
  }
  var fontsReady = function () {
    if (fontPromise) return fontPromise;
    var load = (document.fonts && document.fonts.load) ? document.fonts.load.bind(document.fonts) : null;
    fontPromise = load
      ? Promise.all([
          load('600 100px "SignForgeScript"'),
          load('600 100px "SignForgeHand"')
        ]).catch(function () {})
      : Promise.resolve();
    return fontPromise;
  };

  /* ------------------------------------------------------------- the pad */
  function sizePad() {
    var m = state.mode === 'stamp' ? SEAL : PAD;
    if (pad.width !== m.w || pad.height !== m.h) {
      pad.width = m.w;
      pad.height = m.h;
    }
  }

  function drawDot(p, s) {
    pctx.save();
    pctx.fillStyle = s.color;
    pctx.beginPath();
    pctx.arc(p.x, p.y, Math.max(s.w / 2, 0.6), 0, Math.PI * 2);
    pctx.fill();
    pctx.restore();
  }

  function drawSegment(a, b, s) {
    pctx.save();
    pctx.strokeStyle = s.color;
    pctx.lineWidth = s.w;
    pctx.lineCap = 'round';
    pctx.lineJoin = 'round';
    pctx.beginPath();
    pctx.moveTo(a.x, a.y);
    pctx.lineTo(b.x, b.y);
    pctx.stroke();
    pctx.restore();
  }

  function mid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }

  function strokePath(ctx, s) {
    var p = s.pts;
    ctx.save();
    ctx.strokeStyle = s.color;
    ctx.fillStyle = s.color;
    ctx.lineWidth = s.w;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (p.length === 1) {
      ctx.beginPath();
      ctx.arc(p[0].x, p[0].y, Math.max(s.w / 2, 0.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(p[0].x, p[0].y);
    for (var i = 1; i < p.length - 1; i++) {
      var m = mid(p[i], p[i + 1]);
      ctx.quadraticCurveTo(p[i].x, p[i].y, m.x, m.y);
    }
    var last = p[p.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
    ctx.restore();
  }

  function drawType() {
    typeMetrics = null;
    var text = state.type.text.replace(/\s+$/, '');
    if (!text.trim()) return;
    var f = typeFont();
    var W = pad.width, H = pad.height;
    var size = H * 0.54;
    var stack = f.stack;
    pctx.font = f.weight + ' ' + size + 'px ' + stack;
    var m = pctx.measureText(text);
    var maxW = W * 0.84, maxH = H * 0.66;
    if (m.width > maxW) {
      size = size * (maxW / m.width);
      pctx.font = f.weight + ' ' + size + 'px ' + stack;
      m = pctx.measureText(text);
    }
    var asc = m.actualBoundingBoxAscent || size * 0.72;
    var desc = m.actualBoundingBoxDescent || size * 0.2;
    if (asc + desc > maxH) {
      size = size * (maxH / (asc + desc));
      pctx.font = f.weight + ' ' + size + 'px ' + stack;
      m = pctx.measureText(text);
      asc = m.actualBoundingBoxAscent || size * 0.72;
      desc = m.actualBoundingBoxDescent || size * 0.2;
    }
    var y = H / 2 + (asc - desc) / 2;
    pctx.save();
    pctx.fillStyle = state.ink.type;
    pctx.textAlign = 'center';
    pctx.textBaseline = 'alphabetic';
    pctx.fillText(text, W / 2, y);
    pctx.restore();
    typeMetrics = {
      text: text, size: size, y: y, x: W / 2, width: m.width,
      stack: stack, weight: f.weight, file: f.file, family: f.family
    };
  }

  function typeFont() {
    var s = state.type.style;
    if (s === 'script') {
      return {
        stack: '"SignForgeScript","Dancing Script","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",cursive,sans-serif',
        weight: 600, file: 'dancing-script-600-latin.woff', family: 'SFEmb'
      };
    }
    if (s === 'hand') {
      return {
        stack: '"SignForgeHand","Caveat","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",cursive,sans-serif',
        weight: 600, file: 'caveat-600-latin.woff', family: 'SFEmb'
      };
    }
    return {
      stack: '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","Helvetica Neue",Helvetica,Arial,sans-serif',
      weight: 500, file: null, family: null
    };
  }

  function drawStamp() {
    stampMetrics = null;
    var text = state.stamp.text.trim();
    if (!text) return;
    var chars = Array.prototype.slice.call(text).slice(0, 6);
    var S = pad.width;
    var color = state.ink.stamp;
    var box = S * 0.84;
    var ox = (S - box) / 2, oy = ox;
    var lw = Math.round(S * 0.038);
    pctx.save();
    pctx.strokeStyle = color;
    pctx.fillStyle = color;
    pctx.lineWidth = lw;
    if (state.stamp.shape === 'circle') {
      pctx.beginPath();
      pctx.arc(S / 2, S / 2, box / 2 - lw / 2, 0, Math.PI * 2);
      pctx.stroke();
    } else {
      var rr = S * 0.05;
      roundRect(pctx, ox + lw / 2, oy + lw / 2, box - lw, box - lw, rr);
      pctx.stroke();
    }
    var inner = box - 2 * S * 0.085;
    var out = { shape: state.stamp.shape, box: box, ox: ox, oy: oy, lw: lw, chars: [], layout: state.stamp.layout, color: color, size: S };
    pctx.textAlign = 'center';
    if (state.stamp.layout === 'vertical') {
      var n = chars.length;
      var cell = inner / n;
      var fs = Math.min(cell * 0.9, box * 0.3);
      pctx.textBaseline = 'middle';
      pctx.font = '700 ' + Math.round(fs) + 'px ' + SEALFONT;
      for (var j = 0; j < n; j++) {
        var cy = S / 2 - inner / 2 + cell * (j + 0.5);
        pctx.fillText(chars[j], S / 2, cy + fs * 0.02);
        out.chars.push({ ch: chars[j], x: S / 2, y: cy + fs * 0.02, size: fs });
      }
    } else {
      var str = chars.join('');
      var fs2 = box * 0.38;
      pctx.font = '700 ' + Math.round(fs2) + 'px ' + SEALFONT;
      var m = pctx.measureText(str);
      if (m.width > inner) {
        fs2 = fs2 * (inner / m.width);
        pctx.font = '700 ' + Math.round(fs2) + 'px ' + SEALFONT;
      }
      pctx.textBaseline = 'middle';
      pctx.fillText(str, S / 2, S / 2 + fs2 * 0.02);
      out.chars.push({ ch: str, x: S / 2, y: S / 2 + fs2 * 0.02, size: fs2 });
    }
    pctx.restore();
    stampMetrics = out;
  }

  function redraw() {
    pctx.clearRect(0, 0, pad.width, pad.height);
    if (state.mode === 'draw') {
      for (var i = 0; i < state.strokes.length; i++) strokePath(pctx, state.strokes[i]);
    } else if (state.mode === 'type') {
      drawType();
    } else {
      drawStamp();
    }
  }

  function setEmptyText() {
    var key = state.mode === 'draw' ? 'empty.draw' : (state.mode === 'type' ? 'empty.type' : 'empty.stamp');
    stageEmpty.setAttribute('data-i18n', key);
    /* keep data-en in step too, or the English text would fall back to the
       first hint this element ever showed */
    stageEmpty.setAttribute('data-en', EN[key]);
    stageEmpty.textContent = t(key);
  }

  /* keeps buttons, hint, cached PNG and the document overlay in step */
  function syncSig() {
    var ok = hasSig();
    state.hasSig = ok;
    savePng.disabled = !ok;
    saveSvg.disabled = !ok;
    toDoc.disabled = !ok;
    stageEmpty.hidden = ok;
    undoBtn.disabled = state.mode !== 'draw' || state.strokes.length === 0;
    clearBtn.disabled = state.mode !== 'draw' || state.strokes.length === 0;
    if (ok) {
      state.sigURL = pad.toDataURL('image/png');
      if (sigInfo) {
        var key = state.mode === 'stamp' ? 'info.seal' : 'info.size';
        sigInfo.textContent = t(key, { w: pad.width, h: pad.height });
      }
    } else {
      state.sigURL = null;
      if (sigInfo) sigInfo.textContent = '';
    }
    updateSigBox();
  }

  /* --------------------------------------------------------- mode switching */
  function setMode(mode) {
    if (mode !== 'draw' && mode !== 'type' && mode !== 'stamp') return;
    state.mode = mode;
    stage.setAttribute('data-mode', mode);
    var btns = document.querySelectorAll('.seg.modes .seg-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-mode') === mode;
      btns[i].classList.toggle('on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    document.querySelector('.pane-draw').hidden = mode !== 'draw';
    document.querySelector('.pane-type').hidden = mode !== 'type';
    document.querySelector('.pane-stamp').hidden = mode !== 'stamp';
    sizePad();
    setEmptyText();
    if (mode === 'type' || mode === 'stamp') {
      fontsReady().then(function () {
        if (state.mode === mode) { redraw(); syncSig(); }
      });
    }
    redraw();
    syncSig();
    syncInkSwatches();
    track('mode_switch', { to: mode });
  }

  function syncInkSwatches() {
    var sets = document.querySelectorAll('[data-ink-set]');
    for (var i = 0; i < sets.length; i++) {
      var key = sets[i].getAttribute('data-ink-set');
      var inked = state.ink[key];
      var btns = sets[i].querySelectorAll('.ink');
      for (var j = 0; j < btns.length; j++) {
        var on = btns[j].getAttribute('data-ink') === inked;
        btns[j].classList.toggle('on', on);
        btns[j].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
  }

  /* ------------------------------------------------------------- draw input */
  function padPos(e) {
    var r = pad.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (pad.width / r.width),
      y: (e.clientY - r.top) * (pad.height / r.height)
    };
  }

  pad.addEventListener('pointerdown', function (e) {
    if (state.mode !== 'draw') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    try { pad.setPointerCapture(e.pointerId); } catch (err) {}
    var p = padPos(e);
    var s = { color: state.ink.draw, w: state.pen, pts: [p] };
    state.strokes.push(s);
    dragStroke = { id: e.pointerId, stroke: s };
    drawDot(p, s);
    stageEmpty.hidden = true;
    savePng.disabled = false; saveSvg.disabled = false; toDoc.disabled = false;
    undoBtn.disabled = false; clearBtn.disabled = false;
  });

  pad.addEventListener('pointermove', function (e) {
    if (!dragStroke || dragStroke.id !== e.pointerId) return;
    e.preventDefault();
    var p = padPos(e);
    var s = dragStroke.stroke;
    var prev = s.pts[s.pts.length - 1];
    var dx = p.x - prev.x, dy = p.y - prev.y;
    if (dx * dx + dy * dy < 1.2) return;
    s.pts.push(p);
    drawSegment(prev, p, s);
  });

  function endStroke(e) {
    if (!dragStroke || (e && dragStroke.id !== e.pointerId)) return;
    if (dragStroke) {
      var s = dragStroke.stroke;
      dragStroke = null;
      redraw();
      if (s.pts.length === 1) drawDot(s.pts[0], s);
      syncSig();
    }
  }
  pad.addEventListener('pointerup', endStroke);
  pad.addEventListener('pointercancel', endStroke);

  undoBtn.addEventListener('click', function () {
    if (!state.strokes.length) return;
    state.strokes.pop();
    redraw();
    syncSig();
  });
  clearBtn.addEventListener('click', function () {
    if (!state.strokes.length) return;
    state.strokes = [];
    redraw();
    syncSig();
  });

  $('pen').addEventListener('input', function () {
    state.pen = parseInt(this.value, 10) || 7;
    var dot = $('pen-dot');
    dot.style.width = Math.max(4, state.pen * 1.4) + 'px';
    dot.style.height = Math.max(4, state.pen * 1.4) + 'px';
  });

  document.querySelectorAll('.ink').forEach(function (b) {
    b.addEventListener('click', function () {
      var set = b.closest('[data-ink-set]');
      var key = set ? set.getAttribute('data-ink-set') : null;
      if (key !== 'draw' && key !== 'type' && key !== 'stamp') return;
      state.ink[key] = b.getAttribute('data-ink');
      if (key === 'draw') state.ink.type = state.ink.draw;
      syncInkSwatches();
      redraw();
      syncSig();
    });
  });

  document.querySelectorAll('.seg.modes .seg-btn').forEach(function (b) {
    b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
  });

  /* ------------------------------------------------------------ type inputs */
  $('type-text').addEventListener('input', function () {
    state.type.text = this.value;
    redraw();
    syncSig();
  });
  document.querySelectorAll('[data-style]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.type.style = b.getAttribute('data-style');
      markSeg(b);
      fontsReady().then(function () { redraw(); syncSig(); });
      redraw();
      syncSig();
    });
  });
  function markSeg(btn) {
    var group = btn.parentNode;
    var kids = group.querySelectorAll('.seg-btn');
    for (var i = 0; i < kids.length; i++) {
      var on = kids[i] === btn;
      kids[i].classList.toggle('on', on);
      kids[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  $('stamp-text').addEventListener('input', function () {
    state.stamp.text = this.value;
    redraw();
    syncSig();
  });
  document.querySelectorAll('[data-shape]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.stamp.shape = b.getAttribute('data-shape');
      markSeg(b);
      redraw(); syncSig();
    });
  });
  document.querySelectorAll('[data-layout]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.stamp.layout = b.getAttribute('data-layout');
      markSeg(b);
      redraw(); syncSig();
    });
  });

  /* ------------------------------------------------------------------ save */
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
    var url = URL.createObjectURL(blob);
    a.href = url;
    a.download = name;
    /* keep the anchor out of the flow: a focused element at the end of the
       body would scroll the page down when the save starts */
    a.style.position = 'fixed';
    a.style.left = '0';
    a.style.top = '0';
    a.style.width = '1px';
    a.style.height = '1px';
    a.style.opacity = '0';
    a.setAttribute('aria-hidden', 'true');
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 6000);
  }

  /* one path for every save: share sheet on a phone, preview modal if the
     share sheet is missing, plain download on a desktop */
  function deliver(dataUrl, name, mime) {
    var blob = dataURLToBlob(dataUrl);
    var file;
    try { file = new File([blob], name, { type: mime }); }
    catch (e) { file = blob; file.name = name; }

    if (isMobile() && canShareFile(file)) {
      try {
        var p = navigator.share({ files: [file], title: 'SignForge' });
        if (p && p.catch) {
          p.catch(function (err) {
            if (err && err.name === 'AbortError') return;
            showModal(dataUrl, name, blob.size);
          });
        }
        return;
      } catch (e) { /* fall through */ }
    }
    if (isMobile()) {
      showModal(dataUrl, name, blob.size);
      return;
    }
    download(blob, name);
  }

  function showModal(dataUrl, name, size) {
    var modal = $('modal');
    if (!modal) return;
    $('modal-img').src = dataUrl;
    $('modal-meta').textContent = name + ' · ' + Math.round(size / 1024) + ' KB';
    modal.hidden = false;
    modalFile = { dataUrl: dataUrl, name: name };
  }
  var modalFile = null;
  function closeModal() {
    var modal = $('modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    modalFile = null;
  }
  $('modal-close').addEventListener('click', closeModal);
  $('modal').addEventListener('click', function (e) { if (e.target === $('modal')) closeModal(); });
  $('modal-download').addEventListener('click', function () {
    if (!modalFile) return;
    download(dataURLToBlob(modalFile.dataUrl), modalFile.name);
    track('modal_download', { name: modalFile.name });
  });
  $('modal-share').addEventListener('click', function () {
    if (!modalFile) return;
    var blob = dataURLToBlob(modalFile.dataUrl);
    var file;
    try { file = new File([blob], modalFile.name, { type: blob.type }); } catch (e) { file = blob; }
    if (canShareFile(file)) {
      navigator.share({ files: [file], title: 'SignForge' }).catch(function () {});
    } else {
      download(blob, modalFile.name);
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  function sigFileName(ext) {
    var base = state.mode === 'stamp' ? 'seal' : 'signature';
    return base + '-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '.' + ext;
  }

  savePng.addEventListener('click', function () {
    if (!hasSig()) { toast(t('toast.signFirst')); return; }
    var url = pad.toDataURL('image/png');
    deliver(url, sigFileName('png'), 'image/png');
    track('png_saved', { source: 'signature', w: pad.width, h: pad.height });
    toast(t('toast.saved'));
  });

  /* ------------------------------------------------------------------- SVG */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  function num(n) { return Math.round(n * 100) / 100; }

  function pathD(pts) {
    if (!pts.length) return '';
    var d = 'M' + num(pts[0].x) + ' ' + num(pts[0].y);
    if (pts.length === 1) return d + 'l0.01 0';
    for (var i = 1; i < pts.length - 1; i++) {
      var m = mid(pts[i], pts[i + 1]);
      d += 'Q' + num(pts[i].x) + ' ' + num(pts[i].y) + ' ' + num(m.x) + ' ' + num(m.y);
    }
    var last = pts[pts.length - 1];
    return d + 'L' + num(last.x) + ' ' + num(last.y);
  }

  var b64cache = {};
  function fileBase64(path) {
    if (b64cache[path]) return Promise.resolve(b64cache[path]);
    return fetch(path).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
      var bytes = new Uint8Array(buf);
      var bin = '', CH = 0x8000;
      for (var i = 0; i < bytes.length; i += CH) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
      }
      var b = btoa(bin);
      b64cache[path] = b;
      return b;
    });
  }

  function buildSVG() {
    var W = pad.width, H = pad.height;
    var head = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H +
      '" viewBox="0 0 ' + W + ' ' + H + '"><title>SignForge signature</title>';
    if (state.mode === 'draw') {
      if (!state.strokes.length) return Promise.resolve(null);
      var body = state.strokes.map(function (s) {
        return '<path d="' + pathD(s.pts) + '" fill="none" stroke="' + s.color +
          '" stroke-width="' + s.w + '" stroke-linecap="round" stroke-linejoin="round"/>';
      }).join('');
      return Promise.resolve(head + body + '</svg>');
    }
    if (state.mode === 'type') {
      var tm = typeMetrics;
      if (!tm) return Promise.resolve(null);
      var textEl = '<text x="' + num(tm.x) + '" y="' + num(tm.y) + '" text-anchor="middle" ' +
        'font-family="' + (tm.family ? tm.family + ', ' : '') + 'Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, sans-serif" ' +
        'font-size="' + num(tm.size) + '" font-weight="' + tm.weight + '" fill="' + state.ink.type + '">' +
        esc(tm.text) + '</text>';
      if (!tm.file) return Promise.resolve(head + textEl + '</svg>');
      return fileBase64('assets/fonts/' + tm.file).then(function (b64) {
        var style = '<defs><style><![CDATA[@font-face{font-family:"' + tm.family +
          '";src:url(data:font/woff;base64,' + b64 + ') format("woff");}]]></style></defs>';
        return head + style + textEl + '</svg>';
      }).catch(function () {
        return head + textEl + '</svg>';
      });
    }
    var sm = stampMetrics;
    if (!sm) return Promise.resolve(null);
    var S = sm.size;
    var border = sm.shape === 'circle'
      ? '<circle cx="' + num(S / 2) + '" cy="' + num(S / 2) + '" r="' + num(sm.box / 2 - sm.lw / 2) +
        '" fill="none" stroke="' + sm.color + '" stroke-width="' + sm.lw + '"/>'
      : '<rect x="' + num(sm.ox + sm.lw / 2) + '" y="' + num(sm.oy + sm.lw / 2) + '" width="' +
        num(sm.box - sm.lw) + '" height="' + num(sm.box - sm.lw) + '" rx="' + num(S * 0.05) +
        '" fill="none" stroke="' + sm.color + '" stroke-width="' + sm.lw + '"/>';
    var text = sm.chars.map(function (c) {
      return '<text x="' + num(c.x) + '" y="' + num(c.y) + '" text-anchor="middle" ' +
        'dominant-baseline="central" font-family="AppleMyungjo, Nanum Myeongjo, Batang, Apple SD Gothic Neo, Malgun Gothic, serif" ' +
        'font-size="' + num(c.size) + '" font-weight="700" fill="' + sm.color + '">' + esc(c.ch) + '</text>';
    }).join('');
    return Promise.resolve(head + border + text + '</svg>');
  }

  saveSvg.addEventListener('click', function () {
    if (!hasSig()) { toast(t('toast.signFirst')); return; }
    buildSVG().then(function (svg) {
      if (!svg) { toast(t('toast.signFirst')); return; }
      var blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      var name = sigFileName('svg');
      if (isMobile() && canShareFile(new File([blob], name, { type: blob.type }))) {
        try {
          navigator.share({ files: [new File([blob], name, { type: blob.type })], title: 'SignForge' });
          track('svg_saved', { source: 'signature' });
          return;
        } catch (e) { /* download */ }
      }
      download(blob, name);
      track('svg_saved', { source: 'signature' });
      toast(t('toast.saved'));
    }).catch(function () {
      download(new Blob(['<svg xmlns="http://www.w3.org/2000/svg"/>'], { type: 'image/svg+xml' }), sigFileName('svg'));
    });
  });

  /* ------------------------------------------------------------- document */
  function setDoc(canvas, kind, name, baseName) {
    doc.canvas = canvas;
    doc.kind = kind;
    doc.name = name || 'document';
    doc.baseName = baseName || 'document';
    docCanvas.width = canvas.width;
    docCanvas.height = canvas.height;
    docCanvas.getContext('2d').drawImage(canvas, 0, 0);
    docEmpty.hidden = true;
    state.sigHidden = false;
    state.rect = rectFromArea();
    updateDocInfo();
    updateSigBox();
    docReset.disabled = false;
    docSave.disabled = !hasSig();
  }

  /* a sample knows where its signature line is: keep the bottom edge on it and
     let the signature or seal grow upward, whatever its shape */
  function rectFromArea() {
    var ar = state.area;
    if (!ar || !doc.canvas) ar = { x: 0.55, bottom: 0.80, w: 0.24 };
    var w = ar.w;
    var hf = w * (doc.canvas.width / doc.canvas.height) * sigRatio();
    var bottom = (ar.bottom !== undefined) ? ar.bottom : 0.80;
    return { x: ar.x, y: clamp(bottom - hf, 0.01, 0.98), w: w };
  }

  function updateDocInfo() {
    if (!doc.canvas) { docInfo.textContent = ''; return; }
    var vars = { name: doc.name, w: doc.canvas.width, h: doc.canvas.height };
    if (doc.kind === 'pdf') {
      vars.p = doc.page; vars.n = doc.pages;
      docInfo.textContent = t('doc.info.pdf', vars);
    } else {
      docInfo.textContent = t('doc.info', vars);
    }
  }

  function sigRectH(rect) {
    var cw = doc.canvas ? doc.canvas.width : 1;
    var ch = doc.canvas ? doc.canvas.height : 1;
    return rect.w * (cw / ch) * sigRatio();
  }

  function updateSigBox() {
    if (!doc.canvas) { sigbox.hidden = true; sigRemove.hidden = true; docSave.disabled = true; return; }
    if (!hasSig() || state.sigHidden) {
      sigbox.hidden = true;
      sigRemove.hidden = true;
      docSave.disabled = !hasSig() || state.sigHidden;
      return;
    }
    sigbox.hidden = false;
    sigRemove.hidden = false;
    docSave.disabled = false;
    if (state.sigURL) sigImg.src = state.sigURL;
    var cr = docCanvas.getBoundingClientRect();
    var sr = docStage.getBoundingClientRect();
    if (!cr.width) return;
    var left = cr.left - sr.left;
    var top = cr.top - sr.top;
    var w = state.rect.w * cr.width;
    var h = w * sigRatio();
    sigbox.style.left = (left + state.rect.x * cr.width) + 'px';
    sigbox.style.top = (top + state.rect.y * cr.height) + 'px';
    sigbox.style.width = w + 'px';
    sigbox.style.height = h + 'px';
  }

  sigbox.addEventListener('pointerdown', function (e) {
    if (!doc.canvas) return;
    e.preventDefault();
    var cr = docCanvas.getBoundingClientRect();
    dragBox = {
      id: e.pointerId,
      mode: (e.target === $('grip')) ? 'resize' : 'move',
      x: e.clientX, y: e.clientY,
      rect: { x: state.rect.x, y: state.rect.y, w: state.rect.w },
      cw: cr.width, ch: cr.height
    };
    try { sigbox.setPointerCapture(e.pointerId); } catch (err) {}
    sigbox.classList.add('dragging');
  });

  window.addEventListener('pointermove', function (e) {
    if (!dragBox || dragBox.id !== e.pointerId) return;
    if (!dragBox.cw) return;
    var dx = (e.clientX - dragBox.x) / dragBox.cw;
    var dy = (e.clientY - dragBox.y) / dragBox.ch;
    if (dragBox.mode === 'move') {
      state.rect.x = clamp(dragBox.rect.x + dx, -0.15, 0.98);
      state.rect.y = clamp(dragBox.rect.y + dy, -0.1, 0.98);
    } else {
      state.rect.w = clamp(dragBox.rect.w + dx, 0.04, 0.95);
      state.rect.x = clamp(state.rect.x, -0.15, 0.99);
      state.rect.y = clamp(state.rect.y, -0.1, 0.99);
    }
    updateSigBox();
  }, { passive: false });

  window.addEventListener('pointerup', function () {
    if (!dragBox) return;
    dragBox = null;
    sigbox.classList.remove('dragging');
  });

  sigRemove.addEventListener('click', function () {
    state.sigHidden = true;
    sigbox.hidden = true;
    sigRemove.hidden = true;
    docSave.disabled = true;
    toast(t('doc.remove'));
  });

  docReset.addEventListener('click', function () {
    if (!doc.canvas) return;
    state.sigHidden = false;
    state.rect = rectFromArea();
    updateSigBox();
  });

  docSave.addEventListener('click', function () {
    if (!doc.canvas) { toast(t('toast.docFirst')); return; }
    if (!hasSig()) { toast(t('toast.signFirst')); return; }
    var W = doc.canvas.width, H = doc.canvas.height;
    var c = makeCanvas(W, H);
    var x = c.getContext('2d');
    x.drawImage(doc.canvas, 0, 0);
    if (!sigbox.hidden) {
      var dw = state.rect.w * W;
      var dh = dw * sigRatio();
      x.drawImage(pad, state.rect.x * W, state.rect.y * H, dw, dh);
    }
    var name = (doc.baseName || 'document').replace(/\.[^.]+$/, '') + '-signed.png';
    deliver(c.toDataURL('image/png'), name, 'image/png');
    track('doc_saved', { kind: doc.kind, page: doc.page });
    toast(doc.kind === 'pdf' ? t('toast.onePage') : t('toast.saved'));
  });

  /* ---- samples ---------------------------------------------------------- */
  function wrapText(ctx, text, maxW) {
    var words = text.split(' ');
    var lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function watermark(ctx, W, H) {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-Math.PI / 7);
    ctx.font = '700 96px ' + SANS;
    ctx.fillStyle = 'rgba(16,19,24,.05)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SAMPLE', 0, 0);
    ctx.restore();
  }

  function sampleContract() {
    var W = 900, H = 1273, S = 2;
    var c = makeCanvas(W * S, H * S);
    var x = c.getContext('2d');
    x.scale(S, S);
    x.fillStyle = '#fff';
    x.fillRect(0, 0, W, H);
    x.fillStyle = '#14171c';
    x.textAlign = 'left';
    x.font = '600 11px ' + KR;
    x.fillStyle = '#7b838f';
    x.fillText('계약번호 2026-1201', 70, 62);
    x.textAlign = 'right';
    x.fillText('SAMPLE · 샘플 문서', W - 70, 62);

    x.textAlign = 'center';
    x.fillStyle = '#14171c';
    x.font = '700 30px ' + KR;
    x.fillText('용 역 계 약 서', W / 2, 146);

    x.textAlign = 'left';
    x.font = '400 13px ' + KR;
    x.fillStyle = '#2c3138';
    var y = 208;
    var paras = [
      '주식회사 ○○(이하 “갑”이라 한다)과 이수민(이하 “을”이라 한다)은 아래와 같이 용역 계약을 체결한다.',
      '',
      '제1조 (목적) 본 계약은 “갑”이 “을”에게 의뢰하는 용역의 범위와 대금, 기간을 정함을 목적으로 한다.',
      '제2조 (용역의 범위) “을”은 상품 기획 및 판매 채널 운영 지원, 재고·매출 데이터 정리 업무를 수행한다.',
      '제3조 (대금) “갑”은 “을”에게 월 금 ○,○○○,○○○원(부가세 별도)을 지급하며, 지급일은 매월 말일로 한다.',
      '제4조 (기간) 본 계약의 기간은 2026년 12월 1일부터 2027년 11월 30일까지로 한다.',
      '제5조 (비밀유지) 양 당사자는 본 계약으로 알게 된 상대방의 업무상 비밀을 제3자에게 누설하지 않는다.',
      '제6조 (해지) 일방이 본 계약을 위반한 경우 상대방은 14일의 최고 후 계약을 해지할 수 있다.',
      '제7조 (관할) 본 계약에 관한 분쟁은 서울중앙지방법원을 제1심 관할 법원으로 한다.',
      '제8조 (손해배상) 일방의 귀책사유로 상대방에게 손해가 발생한 경우 그 손해를 배상한다.',
      '제9조 (기타) 본 계약에 정하지 않은 사항은 양 당사자가 협의하여 정한다.',
      '',
      '본 계약의 성립을 증명하기 위하여 계약서 2부를 작성하고, 각 당사자가 서명·날인한 후 각 1부씩 보관한다.'
    ];
    for (var i = 0; i < paras.length; i++) {
      if (!paras[i]) { y += 12; continue; }
      var lines = wrapText(x, paras[i], W - 140);
      for (var j = 0; j < lines.length; j++) {
        x.fillText(lines[j], 70, y);
        y += 24;
      }
      y += 4;
    }

    /* scope table — enough ink that the page reads like a real contract */
    var ty0 = 700, rows = [
      ['구분', '내용', '비고'],
      ['업무 범위', '상품 기획, 판매 채널 운영 지원', '주 3회'],
      ['산출물', '재고·매출 데이터 정리 보고서', '월 1회'],
      ['대금', '월 ○,○○○,○○○원 (부가세 별도)', '말일 지급'],
      ['기간', '2026. 12. 01 ~ 2027. 11. 30', '12개월']
    ];
    var colX = [70, 250, 700], rowH = 40, tableW = W - 140;
    x.fillStyle = '#f4f5f7';
    x.fillRect(70, ty0, tableW, rowH);
    x.strokeStyle = '#c9ced6';
    x.lineWidth = 1;
    x.strokeRect(70, ty0, tableW, rowH * rows.length);
    for (var r = 1; r < rows.length; r++) {
      x.beginPath(); x.moveTo(70, ty0 + rowH * r); x.lineTo(70 + tableW, ty0 + rowH * r); x.stroke();
    }
    x.beginPath(); x.moveTo(colX[1], ty0); x.lineTo(colX[1], ty0 + rowH * rows.length); x.stroke();
    x.beginPath(); x.moveTo(colX[2], ty0); x.lineTo(colX[2], ty0 + rowH * rows.length); x.stroke();
    x.font = '400 12.5px ' + KR;
    for (var ri = 0; ri < rows.length; ri++) {
      x.fillStyle = ri === 0 ? '#5b626d' : '#2c3138';
      x.font = (ri === 0 ? '600 12px ' : '400 12.5px ') + KR;
      for (var ci = 0; ci < 3; ci++) {
        x.fillText(rows[ri][ci], colX[ci] + 14, ty0 + rowH * ri + 25);
      }
    }

    /* date */
    x.textAlign = 'center';
    x.fillStyle = '#14171c';
    x.font = '400 14px ' + KR;
    x.fillText('2026년 12월 12일', W / 2, 1100);

    /* 갑 — with an empty box for a corporate seal */
    x.textAlign = 'left';
    x.font = '400 13px ' + KR;
    x.fillText('갑', 90, 1176);
    x.fillText('주식회사 ○○', 118, 1176);
    x.fillStyle = '#7b838f';
    x.font = '400 12px ' + KR;
    x.fillText('대표이사 김○○', 118, 1200);
    x.strokeStyle = '#c3c8cf';
    x.lineWidth = 1;
    x.strokeRect(300, 1150, 58, 58);
    x.fillStyle = '#a3a9b2';
    x.font = '400 10px ' + KR;
    x.fillText('(인)', 364, 1184);

    /* 을 — the line the signature goes on */
    x.fillStyle = '#14171c';
    x.font = '400 13px ' + KR;
    x.fillText('을', 520, 1210);
    x.strokeStyle = '#14171c';
    x.beginPath();
    x.moveTo(546, 1214);
    x.lineTo(790, 1214);
    x.stroke();
    x.fillStyle = '#7b838f';
    x.font = '400 10px ' + KR;
    x.fillText('(서명 또는 인)', 546, 1232);

    watermark(x, W, H);
    return { canvas: c, area: { x: 546 / W, bottom: 1206 / H, w: 214 / W } };
  }

  function sampleInvoice() {
    var W = 900, H = 1273, S = 2;
    var c = makeCanvas(W * S, H * S);
    var x = c.getContext('2d');
    x.scale(S, S);
    x.fillStyle = '#fff';
    x.fillRect(0, 0, W, H);

    x.fillStyle = '#14171c';
    x.font = '700 20px ' + SANS;
    x.fillText('Northwind Atelier', 70, 96);
    x.font = '400 11px ' + SANS;
    x.fillStyle = '#5b626d';
    x.fillText('12 Yeonmujang-gil, Seongdong-gu, Seoul', 70, 116);
    x.fillText('hello@northwind.example · +82 2 000 0000', 70, 132);

    x.textAlign = 'right';
    x.fillStyle = '#14171c';
    x.font = '700 34px ' + SANS;
    x.fillText('INVOICE', W - 70, 104);
    x.font = '400 11px ' + SANS;
    x.fillStyle = '#5b626d';
    x.fillText('No. INV-2026-104', W - 70, 126);
    x.fillText('Issued 2026-12-12 · Due 2026-12-26', W - 70, 142);

    x.textAlign = 'left';
    x.fillStyle = '#7b838f';
    x.font = '700 9px ' + SANS;
    x.fillText('BILL TO', 70, 210);
    x.fillStyle = '#14171c';
    x.font = '600 13px ' + SANS;
    x.fillText('Studio Hanul', 70, 230);
    x.font = '400 11px ' + SANS;
    x.fillStyle = '#5b626d';
    x.fillText('7 Dosan-daero 45-gil, Gangnam-gu, Seoul', 70, 248);
    x.fillText('billing@studiohanul.example', 70, 264);

    /* table */
    var top = 320;
    x.fillStyle = '#7b838f';
    x.font = '700 9px ' + SANS;
    x.fillText('DESCRIPTION', 70, top);
    x.textAlign = 'right';
    x.fillText('QTY', 620, top);
    x.fillText('UNIT', 710, top);
    x.fillText('AMOUNT', W - 70, top);
    x.textAlign = 'left';
    x.strokeStyle = '#14171c';
    x.lineWidth = 1;
    x.beginPath(); x.moveTo(70, top + 10); x.lineTo(W - 70, top + 10); x.stroke();

    var items = [
      ['Signature design — set of 3', '1', '₩450,000', '₩450,000'],
      ['Letterhead layout, A4', '2', '₩180,000', '₩360,000'],
      ['Delivery of source files', '1', '₩90,000', '₩90,000']
    ];
    var ry = top + 44;
    x.font = '400 12px ' + SANS;
    items.forEach(function (it) {
      x.fillStyle = '#14171c';
      x.fillText(it[0], 70, ry);
      x.fillStyle = '#49505b';
      x.textAlign = 'right';
      x.fillText(it[1], 620, ry);
      x.fillText(it[2], 710, ry);
      x.fillText(it[3], W - 70, ry);
      x.textAlign = 'left';
      x.strokeStyle = '#e6e9ee';
      x.beginPath(); x.moveTo(70, ry + 14); x.lineTo(W - 70, ry + 14); x.stroke();
      ry += 44;
    });

    x.font = '400 12px ' + SANS;
    x.fillStyle = '#49505b';
    x.textAlign = 'right';
    x.fillText('Subtotal', 620, ry + 24);
    x.fillText('₩900,000', W - 70, ry + 24);
    x.fillText('VAT 10%', 620, ry + 46);
    x.fillText('₩90,000', W - 70, ry + 46);
    x.fillStyle = '#14171c';
    x.font = '700 15px ' + SANS;
    x.fillText('Total', 620, ry + 78);
    x.fillText('₩990,000', W - 70, ry + 78);
    x.strokeStyle = '#14171c';
    x.beginPath(); x.moveTo(620, ry + 62); x.lineTo(W - 70, ry + 62); x.stroke();

    x.textAlign = 'left';
    x.fillStyle = '#7b838f';
    x.font = '400 10px ' + SANS;
    x.fillText('Payment within 14 days · KB 123-456-789012 · Thank you.', 70, 1010);

    /* signature line — the label sits under it so a seal has room above */
    x.strokeStyle = '#14171c';
    x.beginPath(); x.moveTo(560, 1196); x.lineTo(790, 1196); x.stroke();
    x.fillStyle = '#7b838f';
    x.font = '400 9px ' + SANS;
    x.fillText('Authorized signature · name / title / date', 560, 1216);

    watermark(x, W, H);
    return { canvas: c, area: { x: 562 / W, bottom: 1188 / H, w: 224 / W } };
  }

  $('sample-contract').addEventListener('click', function () {
    var s = sampleContract();
    state.area = s.area;
    setDoc(s.canvas, 'sample', 'sample-contract.png', 'sample-contract');
    pager.hidden = true;
    track('doc_loaded', { kind: 'sample-contract' });
    if (!hasSig()) toast(t('toast.signFirst'));
  });

  $('sample-invoice').addEventListener('click', function () {
    var s = sampleInvoice();
    state.area = s.area;
    setDoc(s.canvas, 'sample', 'sample-invoice.png', 'sample-invoice');
    pager.hidden = true;
    track('doc_loaded', { kind: 'sample-invoice' });
    if (!hasSig()) toast(t('toast.signFirst'));
  });

  /* ---- uploaded photo --------------------------------------------------- */
  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var maxW = 2400;
        var scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
        var c = makeCanvas(img.naturalWidth * scale, img.naturalHeight * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c);
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('image'));
      };
      img.src = url;
    });
  }

  /* ---- pdf -------------------------------------------------------------- */
  var pdfLib = null;
  function ensurePdf() {
    if (pdfLib) return Promise.resolve(pdfLib);
    var base = new URL('assets/vendor/', document.baseURI).href;
    return import(base + 'pdf.min.mjs').then(function (mod) {
      pdfLib = mod;
      if (pdfLib.GlobalWorkerOptions) {
        pdfLib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs';
      }
      return pdfLib;
    });
  }

  function renderPdfPage() {
    return doc.pdf.getPage(doc.page).then(function (page) {
      var base = page.getViewport({ scale: 1 });
      var scale = Math.min(3, 1700 / base.width);
      var vp = page.getViewport({ scale: scale });
      var c = makeCanvas(vp.width, vp.height);
      return page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.then(function () {
        return c;
      });
    });
  }

  function showPdfPage(resetArea) {
    return renderPdfPage().then(function (c) {
      if (resetArea) state.area = null;
      setDoc(c, 'pdf', doc.name, doc.baseName);
      pager.hidden = doc.pages <= 1;
      pgLabel.textContent = doc.page + ' / ' + doc.pages;
      pgPrev.disabled = doc.page <= 1;
      pgNext.disabled = doc.page >= doc.pages;
      updateDocInfo();
      track('pdf_page', { page: doc.page, of: doc.pages });
    });
  }

  function loadPdf(file) {
    toast(t('toast.pdfBusy'));
    var name = file.name || 'document.pdf';
    ensurePdf().then(function (lib) {
      return file.arrayBuffer().then(function (buf) {
        return lib.getDocument({
          data: new Uint8Array(buf),
          isEvalSupported: false,
          standardFontDataUrl: new URL('assets/vendor/standard_fonts/', document.baseURI).href
        }).promise;
      });
    }).then(function (pdf) {
      doc.pdf = pdf;
      doc.pages = pdf.numPages;
      doc.page = 1;
      doc.name = name;
      doc.baseName = name;
      state.area = null;
      return showPdfPage(true);
    }).catch(function (err) {
      if (window.console && console.warn) console.warn('pdf', err);
      toast(t('toast.loadFail'));
    });
  }

  $('doc-file').addEventListener('change', function () {
    var f = this.files && this.files[0];
    this.value = '';
    if (!f) return;
    var isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
    if (isPdf) {
      doc.kind = 'pdf';
      track('doc_loaded', { kind: 'pdf' });
      loadPdf(f);
      return;
    }
    track('doc_loaded', { kind: 'image' });
    loadImage(f).then(function (c) {
      doc.pdf = null;
      state.area = null;
      setDoc(c, 'image', f.name, f.name);
      pager.hidden = true;
      updateDocInfo();
    }).catch(function () {
      toast(t('toast.loadFail'));
    });
  });

  pgPrev.addEventListener('click', function () {
    if (!doc.pdf || doc.page <= 1) return;
    doc.page--;
    showPdfPage(false);
  });
  pgNext.addEventListener('click', function () {
    if (!doc.pdf || doc.page >= doc.pages) return;
    doc.page++;
    showPdfPage(false);
  });

  toDoc.addEventListener('click', function () {
    if (!hasSig()) { toast(t('toast.signFirst')); return; }
    var target = $('docsec');
    if (!doc.canvas) {
      var s = sampleContract();
      state.area = s.area;
      setDoc(s.canvas, 'sample', 'sample-contract.png', 'sample-contract');
      pager.hidden = true;
      track('doc_loaded', { kind: 'sample-contract', auto: true });
    } else {
      updateSigBox();
    }
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    track('to_doc');
  });

  /* --------------------------------------------------------------- sharing */
  $('share').addEventListener('click', function () {
    var url = location.origin + location.pathname + (lang === 'ko' ? '?lang=ko' : '');
    var text = lang === 'ko'
      ? '서명 만들고 바로 서류에 얹기 — 무료, 가입 없음'
      : 'Make a signature and put it on the document — free, no signup';
    if (isMobile() && navigator.share) {
      navigator.share({ title: 'SignForge', text: text, url: url })
        .then(function () { track('share_tool', { method: 'native' }); })
        .catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        toast(t('toast.copied'));
        track('share_tool', { method: 'clipboard' });
      }).catch(function () {});
    }
  });

  /* ------------------------------------------------------------- toast */
  var toastTimer = null;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  /* ---------------------------------------------------------------- language */
  var TITLE_EN = 'SignForge — a signature in 30 seconds, then straight onto the contract';
  var TITLE_KO = 'SignForge — 서명 30초, 그리고 바로 계약서 위에';
  var DESC_EN = 'Draw, type or seal a signature and save it as a transparent PNG or SVG — then drop it on a PDF or photo of your contract right here and keep the finished page. Free, no signup, nothing uploaded.';
  var DESC_KO = '손가락으로 그리거나, 이름을 입력하거나, 한국식 도장을 만들어 투명 PNG·SVG로 저장하고 — 같은 화면에서 PDF나 서류 사진 위에 얹어 완성본까지. 무료, 가입 없음, 업로드 없음.';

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
    var phs = document.querySelectorAll('[data-i18n-ph]');
    for (var j = 0; j < phs.length; j++) {
      var p = phs[j];
      if (!p.hasAttribute('data-en-ph')) p.setAttribute('data-en-ph', p.getAttribute('placeholder') || '');
      var pk = p.getAttribute('data-i18n-ph');
      p.setAttribute('placeholder', (lang === 'ko' && KO[pk] !== undefined) ? KO[pk] : p.getAttribute('data-en-ph'));
    }
    var btns = document.querySelectorAll('.lang-btn');
    for (var k = 0; k < btns.length; k++) {
      var on = btns[k].getAttribute('data-lang') === lang;
      btns[k].classList.toggle('on', on);
      btns[k].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    document.title = lang === 'ko' ? TITLE_KO : TITLE_EN;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', lang === 'ko' ? DESC_KO : DESC_EN);
    try {
      var url = new URL(location.href);
      if (lang === 'ko') url.searchParams.set('lang', 'ko');
      else url.searchParams.delete('lang');
      history.replaceState(null, '', url.pathname + (url.search || '') + url.hash);
    } catch (e) { /* ignore */ }

    setEmptyText();
    updateDocInfo();
    if (hasSig() && sigInfo) {
      sigInfo.textContent = t(state.mode === 'stamp' ? 'info.seal' : 'info.size', { w: pad.width, h: pad.height });
    }
    updateSigBox();
  }

  document.querySelectorAll('.lang-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = b.getAttribute('data-lang');
      if (next === lang) return;
      applyLang(next);
      track('lang_switch', { to: next });
    });
  });

  /* ---------------------------------------------------------------- keys */
  document.addEventListener('keydown', function (e) {
    if (state.mode !== 'draw') return;
    var meta = e.metaKey || e.ctrlKey;
    if (meta && (e.key === 'z' || e.key === 'Z')) {
      if (state.strokes.length) {
        e.preventDefault();
        state.strokes.pop();
        redraw();
        syncSig();
      }
    }
  });

  /* ---------------------------------------------------------------- start */
  window.addEventListener('resize', function () { updateSigBox(); });
  if (window.ResizeObserver) {
    try { new ResizeObserver(function () { updateSigBox(); }).observe(docStage); } catch (e) {}
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (state.mode === 'type') { redraw(); syncSig(); }
    });
  }

  var params = new URLSearchParams(location.search);
  applyLang(params.get('lang') === 'ko' ? 'ko' : 'en');
  sizePad();
  setEmptyText();
  syncSig();
  fontsReady();
})();
