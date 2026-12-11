/* InstaGrid Cropper — app.js (v0.1.5)
   모든 처리는 브라우저 안에서만 (Canvas). 서버 전송 없음.
   그리드 칸(tiles[idx])마다 편집 상태(ratio·fit·bg·zoom·off)를 따로 가진다.
   → 한 칸을 고쳐도 다른 칸의 사진·설정은 그대로 남는다. */
(function () {
  'use strict';

  var OUT_W = 1080;          // 출력 폭 고정
  var PREV_W = 840;          // 미리보기 캔버스 논리 폭
  var CELL_PX = 300;         // 그리드 칸 캔버스 한 변
  var THUMB_W = 540;         // 칸 썸네일 계산용 임시 캔버스 폭

  /* active: 지금 위 편집기가 다루는 칸 번호(0~8).
     사용자 사진이 없는 칸(샘플·빈 칸)은 편집 대상이 아니므로 -1. */
  var state = {
    lang: 'ko',
    active: -1,
    ratio: 0.75,             // 새 칸의 기본 비율 · 편집기 현재 비율
    fit: 'crop',             // 'crop' | 'fit'
    bg: '#ffffff',
    zoom: 1,
    off: { x: 0, y: 0 },
    tiles: new Array(9).fill(null)
  };

  /* ---------------- i18n ---------------- */

  var I18N = {
    ko: {
      title: '인스타 3:4 크롭 · 3열 그리드 미리보기 | InstaGrid Cropper',
      desc: '인스타그램 피드 사진을 3:4·4:5·1:1로 바로 크롭하고, 3열 프로필 그리드에서 어떻게 보이는지 실시간으로 확인하세요. 잘리는 영역 % 표시, 1080px PNG·JPG 저장, 설치·로그인·서버 전송 없이 브라우저에서 끝납니다.',
      dropTitle: '사진을 끌어다 놓거나 눌러서 선택',
      dropSub: 'JPG · PNG · WebP · 서버로 보내지 않습니다',
      pick: '사진 선택',
      fillCrop: '꽉 채우기',
      fitPad: '여백 맞춤',
      hint: '드래그로 위치를 옮기고, 휠·두 손가락으로 확대하세요',
      zoom: '확대',
      lossLabel: '잘리는 영역',
      reset: '위치 초기화',
      change: '사진 바꾸기',
      gridTitle: '3열 그리드 미리보기',
      gridSub: '칸을 누르면 그 사진을 위에서 바로 변환·저장합니다',
      igSub: '게시물 · 프로필',
      addOthers: '다른 칸에 내 사진 넣기',
      samples: '샘플로 채우기',
      clear: '칸 비우기',
      gridNote: '내 사진이 들어있는 칸을 누르면 그 사진이 위 편집기로 올라와 위치·줌·비율·여백을 조절하고 바로 변환·저장할 수 있습니다. 빈 칸이나 샘플 칸을 누르면 그 자리에 사진을 넣습니다.',
      editNow: '{cell} 편집 중',
      saveTitle: '변환 · 저장',
      savePng: 'PNG 저장',
      saveJpg: 'JPG 저장',
      added: '{cell}에 사진을 넣었습니다. 위에서 위치·비율을 맞춘 뒤 저장하세요.',
      guideTitle: '사용법과 인스타 비율 안내',
      faqTitle: '자주 묻는 질문',
      footNote: '사진은 서버로 보내지 않습니다 · 익명 통계(GA)와 무료 운영을 위한 광고를 사용합니다',
      badType: '이미지 파일만 열 수 있습니다.',
      badDecode: '이 사진을 브라우저가 읽지 못했습니다. HEIC 같은 형식은 JPG·PNG로 변환해 올려 주세요.',
      saved: '저장했습니다',
      shareHint: '공유 시트에서 ‘이미지 저장’을 누르면 사진첩에 바로 저장됩니다.',
      fallbackHint: '공유 시트를 열지 못해 저장할 이미지를 화면에 띄웠습니다. 이미지를 길게 눌러 ‘사진에 저장’을 고르거나 파일로 다운로드하세요.',
      modalTitle: '이미지를 길게 눌러 저장하세요',
      modalHint: '아이폰은 위 이미지를 1~2초 길게 누른 뒤 ‘사진에 저장’을 고르면 사진첩에 들어갑니다. 안 되면 아래 버튼을 쓰세요.',
      modalShare: '공유 시트 열기',
      modalDownload: '파일로 다운로드',
      modalClose: '닫기'
    },
    en: {
      title: 'Instagram 3:4 & 4:5 Crop with 3-Column Grid Preview | InstaGrid Cropper',
      desc: 'Crop an Instagram photo to 3:4, 4:5 or 1:1 and see instantly how it looks in a 3-column profile grid. Shows how much is cropped away, saves 1080 px PNG or JPG, and runs entirely in your browser — no sign-up, no upload.',
      dropTitle: 'Drop a photo here or tap to choose',
      dropSub: 'JPG · PNG · WebP · never uploaded',
      pick: 'Choose photo',
      fillCrop: 'Fill (crop)',
      fitPad: 'Fit (pad)',
      hint: 'Drag to reposition, scroll or pinch to zoom',
      zoom: 'Zoom',
      lossLabel: 'Cropped away',
      reset: 'Reset position',
      change: 'Change photo',
      gridTitle: '3-column grid preview',
      gridSub: 'Tap a filled cell to edit and save that photo above',
      igSub: 'posts · profile',
      addOthers: 'Add my photos to other cells',
      samples: 'Fill with samples',
      clear: 'Clear cells',
      gridNote: 'Tap a cell with your own photo to bring it up to the editor above and adjust position, zoom, ratio or padding, then convert and save it. Tap an empty or sample cell to put a photo there.',
      editNow: 'Editing {cell}',
      saveTitle: 'Convert & save',
      savePng: 'Save PNG',
      saveJpg: 'Save JPG',
      added: 'Photo added to {cell}. Adjust it above, then save.',
      guideTitle: 'How to use it, and Instagram ratios',
      faqTitle: 'Questions',
      footNote: 'Photos never leave your browser · anonymous stats (GA) and ads that keep the tool free',
      badType: 'Only image files can be opened.',
      badDecode: 'This browser could not read that photo. Convert HEIC and similar formats to JPG or PNG first.',
      saved: 'Saved',
      shareHint: 'Tap “Save Image” in the share sheet to save straight to Photos.',
      fallbackHint: 'The share sheet could not open, so here is the image. Press and hold it and choose “Save to Photos”, or download the file below.',
      modalTitle: 'Press and hold the image to save',
      modalHint: 'On iPhone, press and hold the image above for a second, then choose “Save to Photos”. If that does not work, use a button below.',
      modalShare: 'Open share sheet',
      modalDownload: 'Download file',
      modalClose: 'Close'
    }
  };

  function t(key) {
    var pack = I18N[state.lang] || I18N.ko;
    return pack[key] || I18N.ko[key] || key;
  }

  function cellName(i) {
    return state.lang === 'en' ? 'cell ' + (i + 1) : (i + 1) + '번 칸';
  }

  function fmt(key, cell) {
    var pack = I18N[state.lang] || I18N.ko;
    var s = pack[key] || I18N.ko[key] || key;
    return s.replace('{cell}', cell);
  }

  /* ---------------- analytics (GA4 · 선택) ----------------
     index.html의 gtag.js 스니펫이 로드되지 않아도(광고 차단·오프라인) 서비스는 그대로 동작한다.
     window.gtag가 함수일 때만 보내고, 보내기 실패는 기능에 영향을 주지 않도록 조용히 넘긴다.
     보내는 이벤트: upload_image(count) · change_ratio(ratio) · save_image(format, ratio, method). */
  function ratioKey(r) {
    if (Math.abs(r - 1) < 1e-6) return '1:1';
    if (Math.abs(r - 0.8) < 1e-6) return '4:5';
    if (Math.abs(r - 0.75) < 1e-6) return '3:4';
    return String(r);
  }

  function track(name, params) {
    if (typeof window.gtag !== 'function') return;
    try { window.gtag('event', name, params || {}); } catch (err) { /* 계측 실패는 무시 */ }
  }

  function trackSave(format, ratio, method) {
    track('save_image', {
      format: format,
      ratio: ratioKey(typeof ratio === 'number' ? ratio : state.ratio),
      method: method
    });
  }

  /* ---------------- elements ---------------- */

  var $ = function (id) { return document.getElementById(id); };

  var dropEl, fileEl, stageEl, preview, lossEl, dimEl, zoomInput, hintEl;
  var gridEl, extraFiles, cellFile, changeFile, noticeEl, bgPicks;
  var stageCellEl, editNowEl, saveForEl;
  var cells = [];
  var tileCanvas = document.createElement('canvas');

  /* ---------------- samples ---------------- */

  var sampleCanvases = null;

  function buildSamples() {
    var palettes = [
      ['#ffd8a8', '#f76707', '#7c2d12'],
      ['#d0ebff', '#1c7ed6', '#0b3552'],
      ['#e5dbff', '#7048e8', '#241b52'],
      ['#d3f9d8', '#2f9e44', '#0b2f1a'],
      ['#ffe3e3', '#e03131', '#4d1010'],
      ['#fff3bf', '#f08c00', '#4a2c00'],
      ['#c5f6fa', '#0c8599', '#063e47'],
      ['#f3d9fa', '#ae3ec9', '#3a0f45']
    ];
    sampleCanvases = palettes.map(function (p, idx) {
      var c = document.createElement('canvas');
      c.width = c.height = 480;
      var x = c.getContext('2d');
      var g = x.createLinearGradient(0, 0, 480, 480);
      g.addColorStop(0, p[0]);
      g.addColorStop(1, p[1]);
      x.fillStyle = g;
      x.fillRect(0, 0, 480, 480);

      // 큰 원
      x.globalAlpha = 0.35;
      x.fillStyle = p[2];
      x.beginPath();
      x.arc(140 + (idx % 3) * 90, 180 + (idx % 2) * 120, 120, 0, Math.PI * 2);
      x.fill();

      // 대각 스트라이프
      x.globalAlpha = 0.18;
      x.strokeStyle = '#ffffff';
      x.lineWidth = 26;
      for (var i = -2; i < 8; i++) {
        x.beginPath();
        x.moveTo(i * 90, 480);
        x.lineTo(i * 90 + 480, 0);
        x.stroke();
      }

      // 하단 띠
      x.globalAlpha = 0.5;
      x.fillStyle = p[2];
      x.fillRect(0, 400, 480, 80);
      x.globalAlpha = 1;
      return c;
    });
  }

  function sampleTile(i) {
    return { kind: 'sample', canvas: sampleCanvases[i % sampleCanvases.length], order: 0 };
  }

  /* ---------------- geometry (칸마다 독립된 view) ---------------- */

  /* view = { img, ratio, fit, bg, zoom, off } — 한 칸의 편집 상태 묶음 */
  function outH(ratio) { return Math.round(OUT_W / ratio); }

  function scaleFor(v, W, H) {
    var base = v.fit === 'crop'
      ? Math.max(W / v.img.w, H / v.img.h)
      : Math.min(W / v.img.w, H / v.img.h);
    return base * v.zoom;
  }

  function clampOff(v) {
    var H = outH(v.ratio);
    var s = scaleFor(v, OUT_W, H);
    var dw = v.img.w * s;
    var dh = v.img.h * s;
    var mx = Math.abs(dw - OUT_W) / 2;
    var my = Math.abs(dh - H) / 2;
    var ox = Math.max(-mx, Math.min(mx, v.off.x));
    var oy = Math.max(-my, Math.min(my, v.off.y));
    var moved = ox !== v.off.x || oy !== v.off.y;
    v.off.x = ox;
    v.off.y = oy;
    return moved;
  }

  function drawView(ctx, W, H, v) {
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (v.fit === 'fit') {
      ctx.fillStyle = v.bg;
      ctx.fillRect(0, 0, W, H);
    }
    if (v.img) {
      var k = W / OUT_W;
      var s = scaleFor(v, W, H);
      var dw = v.img.w * s;
      var dh = v.img.h * s;
      var x = W / 2 + v.off.x * k - dw / 2;
      var y = H / 2 + v.off.y * k - dh / 2;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(v.img.el, x, y, dw, dh);
    }
    ctx.restore();
  }

  /* ---------------- active tile ---------------- */

  function currentTile() {
    var tile = state.active >= 0 ? state.tiles[state.active] : null;
    return tile && tile.kind === 'photo' ? tile : null;
  }

  function currentView() {
    var tile = currentTile();
    if (!tile) return null;
    return { img: tile, ratio: state.ratio, fit: state.fit, bg: state.bg, zoom: state.zoom, off: state.off };
  }

  function viewOf(tile) {
    var e = tile.edit;
    return { img: tile, ratio: e.ratio, fit: e.fit, bg: e.bg, zoom: e.zoom, off: e.off };
  }

  function firstPhotoIndex() {
    for (var i = 0; i < 9; i++) {
      if (state.tiles[i] && state.tiles[i].kind === 'photo') return i;
    }
    return -1;
  }

  /* 편집기 상태 → 현재 칸에 저장 (칸끼리 서로 영향을 주지 않는다) */
  function commitEdit() {
    var tile = currentTile();
    if (!tile) return;
    var e = tile.edit;
    e.ratio = state.ratio;
    e.fit = state.fit;
    e.bg = state.bg;
    e.zoom = state.zoom;
    e.off.x = state.off.x;
    e.off.y = state.off.y;
  }

  /* 현재 칸에 저장된 상태 → 편집기로 불러오기 */
  function loadEdit(tile) {
    var e = tile.edit;
    state.ratio = e.ratio;
    state.fit = e.fit;
    state.bg = e.bg;
    state.zoom = e.zoom;
    state.off = { x: e.off.x, y: e.off.y };
    syncControls();
  }

  function syncControls() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-ratio]'), function (b) {
      var on = Math.abs(parseFloat(b.dataset.ratio) - state.ratio) < 1e-6;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-fit]'), function (b) {
      var on = b.dataset.fit === state.fit;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-bg]'), function (b) {
      var on = b.dataset.bg.toLowerCase() === state.bg.toLowerCase();
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    bgPicks.hidden = state.fit !== 'fit';
    zoomInput.value = String(state.zoom);
  }

  /* ---------------- rendering ---------------- */

  function renderPreview(v) {
    var H = Math.round(PREV_W / v.ratio);
    if (preview.width !== PREV_W || preview.height !== H) {
      preview.width = PREV_W;
      preview.height = H;
    }
    var ctx = preview.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    drawView(ctx, preview.width, preview.height, v);
  }

  function renderStats(v) {
    var ratio = v ? v.ratio : state.ratio;
    var H = outH(ratio);
    var loss = 0;
    if (v) {
      var s = scaleFor(v, OUT_W, H);
      var dw = v.img.w * s;
      var dh = v.img.h * s;
      var visW = Math.min(OUT_W, dw) / dw;
      var visH = Math.min(H, dh) / dh;
      loss = (1 - visW * visH) * 100;
    }
    lossEl.textContent = loss < 0.05 ? '0%' : loss.toFixed(1) + '%';
    lossEl.style.color = loss >= 40 ? '#e8590c' : (loss >= 20 ? '#b8860b' : '');
    dimEl.textContent = '1080 × ' + H;
  }

  /* 칸 썸네일 — 그 칸의 비율·여백·줌·위치로 그린 결과를 가운데 정사각으로 잘라 보여준다
     (인스타 프로필 그리드는 게시물을 정사각으로 보여주기 때문) */
  function drawTile(i) {
    var tile = state.tiles[i];
    var cv = cells[i].cv;
    var ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (!tile) return;

    if (tile.kind === 'sample') {
      var src = tile.canvas;
      var s2 = Math.min(src.width, src.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(src, (src.width - s2) / 2, (src.height - s2) / 2, s2, s2, 0, 0, cv.width, cv.height);
      return;
    }

    var v = viewOf(tile);
    var W = THUMB_W;
    var H = Math.round(THUMB_W / v.ratio);
    if (tileCanvas.width !== W || tileCanvas.height !== H) {
      tileCanvas.width = W;
      tileCanvas.height = H;
    }
    var tctx = tileCanvas.getContext('2d');
    drawView(tctx, W, H, v);
    var side = Math.min(W, H);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(tileCanvas, (W - side) / 2, (H - side) / 2, side, side, 0, 0, cv.width, cv.height);
  }

  function renumber() {
    var n = 0;
    for (var i = 0; i < 9; i++) {
      var tile = state.tiles[i];
      if (tile && tile.kind === 'photo') {
        n += 1;
        tile.order = n;
      }
    }
  }

  function updateActiveLabels() {
    var tile = currentTile();
    var label = tile ? fmt('editNow', cellName(state.active)) : '';
    if (stageCellEl) {
      stageCellEl.hidden = !tile;
      stageCellEl.textContent = label;
    }
    if (editNowEl) {
      editNowEl.hidden = !tile;
      editNowEl.textContent = label;
    }
    if (saveForEl) saveForEl.textContent = tile ? cellName(state.active) + ' · ' : '';

    for (var i = 0; i < 9; i++) {
      var tl = state.tiles[i];
      var n = i + 1;
      var al;
      if (state.lang === 'en') {
        al = (tl && tl.kind === 'photo') ? 'Edit photo in cell ' + n : 'Add a photo to cell ' + n;
        if (i === state.active) al += ' (editing)';
      } else {
        al = (tl && tl.kind === 'photo') ? n + '번 칸 사진 편집' : n + '번 칸에 내 사진 넣기';
        if (i === state.active) al += ' (편집 중)';
      }
      cells[i].btn.setAttribute('aria-label', al);
    }
  }

  function refreshGrid() {
    commitEdit();
    renumber();
    for (var i = 0; i < 9; i++) {
      var tile = state.tiles[i];
      var c = cells[i];
      var isPhoto = !!tile && tile.kind === 'photo';
      c.btn.classList.toggle('empty', !tile);
      c.btn.classList.toggle('main', isPhoto && i === state.active);
      c.btn.classList.toggle('sample', !!tile && tile.kind === 'sample');
      if (isPhoto && tile.order) {
        c.badge.hidden = false;
        c.badge.textContent = String(tile.order);
      } else if (!tile && i === 0) {
        c.badge.hidden = false;
        c.badge.textContent = '1';
      } else {
        c.badge.hidden = true;
        c.badge.textContent = '';
      }
      c.rm.hidden = !isPhoto || i === 0;
      drawTile(i);
    }
    updateActiveLabels();
  }

  function render() {
    var v = currentView();
    if (!v) {
      renderStats(null);
      return;
    }
    clampOff(v);
    renderPreview(v);
    renderStats(v);
    commitEdit();
    drawTile(state.active);
    if (String(state.zoom) !== zoomInput.value) zoomInput.value = String(state.zoom);
  }

  /* ---------------- notice ---------------- */

  var noticeTimer = null;
  function setNotice(msg, ok, info) {
    noticeEl.textContent = msg;
    noticeEl.classList.toggle('ok', !!ok && !info);
    noticeEl.classList.toggle('info', !!info);
    noticeEl.hidden = !msg;
    if (noticeTimer) clearTimeout(noticeTimer);
    if (msg) noticeTimer = setTimeout(function () { noticeEl.hidden = true; }, 6000);
  }

  /* ---------------- file loading ---------------- */

  function readImage(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type || '')) {
        reject(new Error('type'));
        return;
      }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        if (!img.naturalWidth || !img.naturalHeight) { reject(new Error('decode')); return; }
        resolve({ el: img, w: img.naturalWidth, h: img.naturalHeight, name: file.name || 'photo' });
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('decode'));
      };
      img.src = url;
    });
  }

  function handleError(err) {
    var type = (err && err.message) || '';
    setNotice(type === 'type' ? t('badType') : t('badDecode'));
  }

  function makePhotoTile(info, ratio) {
    return {
      kind: 'photo',
      el: info.el,
      w: info.w,
      h: info.h,
      name: info.name,
      order: 0,
      /* 칸마다 따로 복사해 둔 편집 상태 — 다른 칸과 공유하지 않는다 */
      edit: {
        ratio: ratio || state.ratio,
        fit: 'crop',
        bg: '#ffffff',
        zoom: 1,
        off: { x: 0, y: 0 }
      }
    };
  }

  function showDrop() {
    state.active = -1;
    stageEl.hidden = true;
    dropEl.hidden = false;
    refreshGrid();
    renderStats(null);
  }

  function scrollStageToView() {
    if (!window.matchMedia || !window.matchMedia('(max-width: 919px)').matches) return;
    var target = stageEl.querySelector('.canvas-wrap');
    if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* 칸 활성화 — 그 칸의 사진과 편집 상태를 위 편집기로 올린다 */
  function activate(index, opts) {
    var tile = state.tiles[index];
    if (!tile || tile.kind !== 'photo') return false;
    if (state.active !== index) {
      commitEdit();               // 나가기 전에 이전 칸 상태 저장
      state.active = index;
      loadEdit(tile);             // 새 칸의 독립 상태 불러오기
    }
    dropEl.hidden = true;
    stageEl.hidden = false;
    refreshGrid();
    render();
    if (opts && opts.scroll) scrollStageToView();
    return true;
  }

  /* 첫 업로드 → 그리드 1번 칸에 사진을 넣고 바로 편집 대상으로 */
  function setMain(file) {
    readImage(file).then(function (info) {
      state.tiles[0] = makePhotoTile(info, state.ratio);
      state.active = -1;
      activate(0);
      setNotice('');
      track('upload_image', { count: 1 });
    }).catch(handleError);
  }

  /* 편집 중인 칸의 사진만 교체 (비율·여백 설정은 유지, 위치·줌은 초기화) */
  function replaceActivePhoto(file) {
    var index = state.active;
    if (index < 0) { setMain(file); return; }
    readImage(file).then(function (info) {
      var prev = state.tiles[index];
      var keep = prev && prev.edit
        ? { ratio: prev.edit.ratio, fit: prev.edit.fit, bg: prev.edit.bg }
        : { ratio: state.ratio, fit: state.fit, bg: state.bg };
      state.tiles[index] = makePhotoTile(info, keep.ratio);
      state.tiles[index].edit.fit = keep.fit;
      state.tiles[index].edit.bg = keep.bg;
      state.active = -1;
      activate(index, { scroll: true });
      setNotice('');
      track('upload_image', { count: 1 });
    }).catch(handleError);
  }

  function addPhotoToCell(file, index) {
    readImage(file).then(function (info) {
      state.tiles[index] = makePhotoTile(info, state.ratio);
      state.active = -1;
      activate(index, { scroll: true });
      setNotice(fmt('added', cellName(index)), true);
      track('upload_image', { count: 1 });
    }).catch(handleError);
  }

  // 빈 칸을 먼저 쓰고, 빈 칸이 없으면 샘플 자리를 내 사진으로 바꾼다.
  function nextTargetCell(from) {
    var i;
    for (i = from; i < 9; i++) {
      if (!state.tiles[i]) return i;
    }
    for (i = from; i < 9; i++) {
      if (state.tiles[i] && state.tiles[i].kind === 'sample') return i;
    }
    return -1;
  }

  function addPhotosStartingAt(files) {
    var list = Array.prototype.slice.call(files || []);
    var idx = 1;
    var firstAdded = -1;
    var added = 0;
    var queue = Promise.resolve();
    list.forEach(function (file) {
      var target = nextTargetCell(idx);
      if (target < 0) return;
      idx = target + 1;
      queue = queue.then(function () {
        return readImage(file).then(function (info) {
          state.tiles[target] = makePhotoTile(info, state.ratio);
          if (firstAdded < 0) firstAdded = target;
          added += 1;
          refreshGrid();
        }).catch(handleError);
      });
    });
    queue.then(function () {
      // 한 번에 여러 장을 고르면 실제로 들어간 장수만큼 합산해 1회로 보낸다.
      if (added > 0) track('upload_image', { count: added });
      if (firstAdded >= 0) {
        state.active = -1;
        activate(firstAdded, { scroll: true });
        setNotice(fmt('added', cellName(firstAdded)), true);
      }
    });
  }

  // iOS Safari: label(for)이나 DOM에 남아 있는 input.click()으로만 파일 선택기가 열린다.
  // 매번 createElement로 만든 input은 열리지 않으므로 #cellFile 하나를 재사용한다.
  var pendingCell = -1;

  function pickIntoCell(index) {
    pendingCell = index;
    cellFile.value = '';
    cellFile.click();
  }

  /* ---------------- grid cells ---------------- */

  function buildGrid() {
    for (var i = 0; i < 9; i++) {
      (function (idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cell';
        btn.dataset.index = String(idx);
        btn.setAttribute('aria-label', 'cell ' + (idx + 1));

        var cv = document.createElement('canvas');
        cv.width = CELL_PX;
        cv.height = CELL_PX;
        btn.appendChild(cv);

        var badge = document.createElement('span');
        badge.className = 'badge';
        badge.hidden = true;

        var rm = document.createElement('span');
        rm.className = 'rm';
        rm.textContent = '×';
        rm.hidden = true;
        rm.setAttribute('role', 'button');
        rm.setAttribute('aria-label', 'remove');

        btn.appendChild(badge);
        btn.appendChild(rm);
        gridEl.appendChild(btn);

        cells.push({ btn: btn, cv: cv, badge: badge, rm: rm });

        btn.addEventListener('click', function (e) {
          if (e.target === rm) return;
          var tile = state.tiles[idx];
          if (tile && tile.kind === 'photo') {
            /* 내 사진이 있는 칸 → 파일 선택기 대신 그 사진을 위 편집기로 올린다 */
            if (state.active !== idx) activate(idx, { scroll: true });
          } else {
            /* 빈 칸·샘플 칸 → 그 자리에 넣을 사진을 고른다 */
            pickIntoCell(idx);
          }
        });
        rm.addEventListener('click', function (e) {
          e.stopPropagation();
          if (idx === 0) return;
          state.tiles[idx] = null;
          if (state.active === idx) {
            state.active = -1;
            var next = firstPhotoIndex();
            if (next >= 0) { activate(next); return; }
            showDrop();
            return;
          }
          refreshGrid();
          if (state.active >= 0) render();
        });
      })(i);
    }
  }

  function fillSamples() {
    for (var i = 1; i < 9; i++) {
      if (!state.tiles[i]) state.tiles[i] = sampleTile(i);
    }
    refreshGrid();
    if (state.active >= 0) render();
  }

  function clearTiles() {
    for (var i = 1; i < 9; i++) state.tiles[i] = null;
    var keep = firstPhotoIndex();
    state.active = -1;
    if (keep >= 0) {
      activate(keep);
    } else {
      showDrop();
    }
  }

  /* ---------------- export ---------------- */

  function exportImage(type) {
    var v = currentView();
    if (!v) return;
    var W = OUT_W;
    var H = outH(v.ratio);
    var c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    var ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    drawView(ctx, W, H, v);

    var mime = type === 'jpeg' ? 'image/jpeg' : 'image/png';
    var ext = type === 'jpeg' ? 'jpg' : 'png';
    var label = Math.abs(v.ratio - 1) < 1e-6 ? '1x1' : (Math.abs(v.ratio - 0.8) < 1e-6 ? '4x5' : '3x4');
    var name = 'instagrid-' + label + '-' + W + 'x' + H + '.' + ext;
    var doneText = t('saved') + ' · ' + cellName(state.active) + ' · ' + W + ' × ' + H + ' ' + ext.toUpperCase();
    var done = function () { setNotice(doneText, true); };
    // 저장이 실제로 이뤄진 시점(공유 완료·다운로드 실행·미리보기 모달 표시)에만 1회 기록한다.
    var saved = function (method) { done(); trackSave(ext, v.ratio, method); };

    /* iOS Safari는 click 핸들러가 비동기 콜백(toBlob 등)으로 넘어가는 순간 user activation(사용자 제스처)을
       만료시킨다. 그러면 navigator.share()가 NotAllowedError로 거부되고 <a download>.click()도 막혀
       저장 버튼이 아무 반응이 없는 것처럼 보인다(실기기 v0.1.3 증상).
       → toBlob(callback) 대신 동기 toDataURL → 동기 디코딩으로 Blob·File을 만들고,
         같은 동기 call stack 안에서 navigator.share()까지 도달한다(1080×1440이면 수십 ms). */
    var dataUrl = '';
    try {
      dataUrl = c.toDataURL(mime, 0.92);
    } catch (err) {
      setNotice(t('badDecode'));
      return;
    }
    var blob = dataUrlToBlob(dataUrl);
    if (!blob) { setNotice(t('badDecode')); return; }

    var file = null;
    try {
      file = new File([blob], name, { type: mime });
    } catch (err) { file = null; }

    // iPhone·Android: 공유 시트에서 '이미지 저장' → 파일 앱이 아니라 사진첩(앨범)에 바로 저장된다.
    if (file && isMobileEnv()) {
      if (canShareFile(file)) {
        var shared = null;
        setNotice(t('shareHint'));
        try {
          shared = navigator.share({ files: [file], title: name });
        } catch (err) {
          if (err && err.name === 'AbortError') { setNotice(''); return; }
          showSaveFallback(dataUrl, blob, name, file, doneText, ext, v.ratio);
          return;
        }
        if (shared && typeof shared.then === 'function') {
          shared.then(function () { saved('share'); }, function (err) {
            // 사용자가 공유 시트를 닫음 — 오류로 처리하지 않고 조용히 끝낸다.
            if (err && err.name === 'AbortError') { setNotice(''); return; }
            // 공유 시트를 열지 못함(권한·인앱 브라우저 등): 다운로드 + 길게 눌러 저장할 미리보기 모달
            showSaveFallback(dataUrl, blob, name, file, doneText, ext, v.ratio);
          });
        } else {
          saved('share');
        }
        return;
      }
      // 모바일인데 공유 시트를 쓸 수 없음 → 같은 동기 흐름에서 다운로드하고, 미리보기 모달로 저장할 길을 남긴다.
      showSaveFallback(dataUrl, blob, name, null, doneText, ext, v.ratio);
      return;
    }

    downloadBlob(blob, name);
    saved('download');
  }

  // 동기 dataURL → Blob (atob + Uint8Array). 비동기 콜백 없이 같은 call stack에서 끝난다.
  function dataUrlToBlob(dataUrl) {
    try {
      var comma = String(dataUrl).indexOf(',');
      if (comma < 0) return null;
      var header = String(dataUrl).slice(0, comma);
      var body = String(dataUrl).slice(comma + 1);
      var m = /^data:([^;,]+)/.exec(header);
      var type = m ? m[1] : 'image/png';
      var bin = header.indexOf(';base64') >= 0 ? atob(body) : decodeURIComponent(body);
      var len = bin.length;
      var bytes = new Uint8Array(len);
      for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i) & 0xff;
      return new Blob([bytes], { type: type });
    } catch (err) {
      return null;
    }
  }

  // 터치 환경(pointer: coarse) 또는 모바일 UA — 공유 시트를 우선 쓰는 대상.
  function isMobileEnv() {
    var coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    var mobileUa = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '');
    return coarse || mobileUa;
  }

  // 위 모바일 환경이면서, 이 파일을 공유 시트로 넘길 수 있을 때만 true.
  function canShareFile(file) {
    if (!isMobileEnv()) return false;
    if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
    try {
      return !!navigator.canShare({ files: [file] });
    } catch (err) {
      return false;
    }
  }

  /* 공유 시트를 쓸 수 없거나 실패했을 때: 다운로드도 시도하고, 어떤 iOS 버전에서도 저장이
     막히지 않도록 결과 이미지를 띄우는 미리보기 모달을 연다(길게 눌러 '사진에 저장'). */
  function showSaveFallback(dataUrl, blob, name, file, doneText, format, ratio) {
    downloadBlob(blob, name);
    setNotice(t('fallbackHint'), false, true);
    showSaveModal({ dataUrl: dataUrl, name: name, file: file, doneText: doneText });
    trackSave(format, ratio, 'preview_modal');
  }

  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  /* ---------------- 저장 미리보기 모달 ---------------- */

  var saveModalEl, saveModalImg, saveModalShare, saveModalDownload, saveModalClose;
  var saveModalState = { name: '', file: null, doneText: '', focus: null };

  function showSaveModal(o) {
    if (!saveModalEl) return;
    saveModalState = { name: o.name || '', file: o.file || null, doneText: o.doneText || '', focus: document.activeElement };
    saveModalImg.src = o.dataUrl;
    saveModalImg.alt = o.name || '';
    saveModalDownload.href = o.dataUrl;
    saveModalDownload.download = o.name || 'instagrid.png';
    saveModalShare.hidden = !(saveModalState.file && canShareFile(saveModalState.file));
    saveModalEl.hidden = false;
    document.documentElement.classList.add('modal-open');
    try { saveModalClose.focus({ preventScroll: true }); } catch (err) { saveModalClose.focus(); }
  }

  function hideSaveModal() {
    if (!saveModalEl || saveModalEl.hidden) return;
    saveModalEl.hidden = true;
    saveModalImg.removeAttribute('src');
    document.documentElement.classList.remove('modal-open');
    var f = saveModalState.focus;
    saveModalState = { name: '', file: null, doneText: '', focus: null };
    if (f && typeof f.focus === 'function' && document.contains(f)) {
      try { f.focus({ preventScroll: true }); } catch (err) { f.focus(); }
    }
  }

  function initSaveModal() {
    saveModalEl = $('saveModal');
    if (!saveModalEl) return;
    saveModalImg = $('saveModalImg');
    saveModalShare = $('saveModalShare');
    saveModalDownload = $('saveModalDownload');
    saveModalClose = $('saveModalClose');

    saveModalClose.addEventListener('click', hideSaveModal);
    saveModalEl.addEventListener('click', function (e) {
      if (e.target === saveModalEl) hideSaveModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && saveModalEl && !saveModalEl.hidden) hideSaveModal();
    });
    // 모달 안의 버튼 클릭은 새 user activation이므로 공유 시트를 다시 여는 것도 동기 호출로 동작한다.
    saveModalShare.addEventListener('click', function () {
      if (!saveModalState.file) return;
      var p = null;
      try {
        p = navigator.share({ files: [saveModalState.file], title: saveModalState.name });
      } catch (err) { return; }
      var text = saveModalState.doneText;
      if (p && typeof p.then === 'function') {
        p.then(function () {
          hideSaveModal();
          if (text) setNotice(text, true);
        }, function () { /* 시트를 닫음 — 모달 유지 */ });
      }
    });
  }

  /* ---------------- controls ---------------- */

  function setRatio(r) {
    if (!currentTile()) return;
    var changed = Math.abs(state.ratio - r) > 1e-6;
    state.ratio = r;
    state.zoom = 1;
    state.off = { x: 0, y: 0 };
    syncControls();
    refreshGrid();
    render();
    if (changed) track('change_ratio', { ratio: ratioKey(r) });
  }

  function setFit(mode) {
    if (!currentTile()) return;
    state.fit = mode;
    state.zoom = 1;
    state.off = { x: 0, y: 0 };
    syncControls();
    refreshGrid();
    render();
  }

  function setBg(color) {
    if (!currentTile()) return;
    state.bg = color;
    syncControls();
    refreshGrid();
    render();
  }

  function resetPosition() {
    if (!currentTile()) return;
    state.zoom = 1;
    state.off = { x: 0, y: 0 };
    render();
  }

  /* ---------------- pointer interaction ---------------- */

  var pointers = new Map();
  var pinch = null;

  function pointerScale(v) {
    var rect = preview.getBoundingClientRect();
    return {
      x: OUT_W / rect.width,
      y: outH(v.ratio) / rect.height
    };
  }

  function onPointerDown(e) {
    if (!currentTile()) return;
    preview.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      var pts = Array.from(pointers.values());
      pinch = {
        dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
        zoom: state.zoom
      };
    }
  }

  function onPointerMove(e) {
    var p = pointers.get(e.pointerId);
    var v = currentView();
    if (!p || !v) return;
    var prevX = p.x, prevY = p.y;
    p.x = e.clientX;
    p.y = e.clientY;

    if (pointers.size === 1) {
      var s = pointerScale(v);
      state.off.x += (p.x - prevX) * s.x;
      state.off.y += (p.y - prevY) * s.y;
      render();
    } else if (pointers.size === 2 && pinch) {
      var pts = Array.from(pointers.values());
      var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinch.dist > 0) {
        state.zoom = Math.max(1, Math.min(3, pinch.zoom * (d / pinch.dist)));
        render();
      }
    }
  }

  function onPointerUp(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
  }

  function onWheel(e) {
    if (!currentTile()) return;
    e.preventDefault();
    var factor = Math.exp(-e.deltaY * 0.0015);
    state.zoom = Math.max(1, Math.min(3, state.zoom * factor));
    render();
  }

  /* ---------------- language ---------------- */

  function applyLang(lang) {
    state.lang = lang === 'en' ? 'en' : 'ko';
    document.documentElement.lang = state.lang;

    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      var key = el.getAttribute('data-i18n');
      var val = t(key);
      if (val) el.textContent = val;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang-block]'), function (el) {
      el.hidden = el.getAttribute('data-lang-block') !== state.lang;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang]'), function (b) {
      b.classList.toggle('on', b.dataset.lang === state.lang);
    });

    document.title = t('title');
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('desc'));
    var ogT = document.querySelector('meta[property="og:title"]');
    if (ogT) ogT.setAttribute('content', t('title'));
    var ogD = document.querySelector('meta[property="og:description"]');
    if (ogD) ogD.setAttribute('content', t('desc'));
    var ogL = document.querySelector('meta[property="og:locale"]');
    if (ogL) ogL.setAttribute('content', state.lang === 'en' ? 'en_US' : 'ko_KR');

    updateActiveLabels();
    try { localStorage.setItem('igc-lang', state.lang); } catch (err) { /* ignore */ }
  }

  /* ---------------- init ---------------- */

  function init() {
    dropEl = $('drop');
    fileEl = $('file');
    stageEl = $('stage');
    preview = $('preview');
    lossEl = $('loss');
    dimEl = $('dim');
    zoomInput = $('zoom');
    hintEl = $('hint');
    gridEl = $('grid');
    extraFiles = $('extraFiles');
    cellFile = $('cellFile');
    changeFile = $('changeFile');
    noticeEl = $('notice');
    bgPicks = $('bgPicks');
    stageCellEl = $('stageCell');
    editNowEl = $('editNow');
    saveForEl = $('saveFor');

    initSaveModal();
    buildSamples();
    buildGrid();
    for (var i = 1; i < 9; i++) state.tiles[i] = sampleTile(i);
    refreshGrid();
    syncControls();

    var saved = null;
    try { saved = localStorage.getItem('igc-lang'); } catch (err) { /* ignore */ }
    var initial = saved || ((navigator.language || 'ko').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en');
    applyLang(initial);

    // 업로드 — 파일 선택기는 DOM에 있는 input이 직접 받는다(JS click 강제 호출 없음)
    fileEl.addEventListener('change', function () {
      if (fileEl.files && fileEl.files[0]) setMain(fileEl.files[0]);
      fileEl.value = '';
    });

    ['dragenter', 'dragover'].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        e.preventDefault();
        if (!stageEl.hidden) dropEl.classList.remove('over');
        else dropEl.classList.add('over');
      });
    });
    document.addEventListener('dragleave', function (e) {
      if (e.relatedTarget === null) dropEl.classList.remove('over');
    });
    document.addEventListener('drop', function (e) {
      e.preventDefault();
      dropEl.classList.remove('over');
      var files = e.dataTransfer && e.dataTransfer.files;
      if (!files || !files.length) return;
      if (firstPhotoIndex() < 0) {
        setMain(files[0]);
        if (files.length > 1) addPhotosStartingAt(Array.prototype.slice.call(files, 1));
      } else {
        addPhotosStartingAt(files);
      }
    });

    // 비율·모드
    Array.prototype.forEach.call(document.querySelectorAll('[data-ratio]'), function (b) {
      b.addEventListener('click', function () { setRatio(parseFloat(b.dataset.ratio)); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-fit]'), function (b) {
      b.addEventListener('click', function () { setFit(b.dataset.fit); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-bg]'), function (b) {
      b.addEventListener('click', function () { setBg(b.dataset.bg); });
    });

    // 줌 슬라이더
    zoomInput.addEventListener('input', function () {
      if (!currentTile()) return;
      state.zoom = Math.max(1, Math.min(3, parseFloat(zoomInput.value) || 1));
      render();
    });

    $('resetBtn').addEventListener('click', resetPosition);
    // 사진 바꾸기 — <label for="changeFile"> 네이티브 트리거 · 편집 중인 칸의 사진만 교체
    changeFile.addEventListener('change', function () {
      if (changeFile.files && changeFile.files[0]) replaceActivePhoto(changeFile.files[0]);
      changeFile.value = '';
    });
    $('savePng').addEventListener('click', function () { exportImage('png'); });
    $('saveJpg').addEventListener('click', function () { exportImage('jpeg'); });

    // 그리드 패널 — "다른 칸에 넣기"는 <label for="extraFiles">가 직접 연다
    extraFiles.addEventListener('change', function () {
      if (extraFiles.files && extraFiles.files.length) addPhotosStartingAt(extraFiles.files);
      extraFiles.value = '';
    });
    cellFile.addEventListener('change', function () {
      var target = pendingCell;
      pendingCell = -1;
      if (target >= 0 && cellFile.files && cellFile.files[0]) addPhotoToCell(cellFile.files[0], target);
      cellFile.value = '';
    });
    $('fillSamples').addEventListener('click', fillSamples);
    $('clearTiles').addEventListener('click', clearTiles);

    // 포인터
    preview.addEventListener('pointerdown', onPointerDown);
    preview.addEventListener('pointermove', onPointerMove);
    preview.addEventListener('pointerup', onPointerUp);
    preview.addEventListener('pointercancel', onPointerUp);
    preview.addEventListener('wheel', onWheel, { passive: false });

    // 언어
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang]'), function (b) {
      b.addEventListener('click', function () { applyLang(b.dataset.lang); });
    });

    renderStats(null);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
