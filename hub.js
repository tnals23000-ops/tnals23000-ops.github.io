/* HandyfulTools hub — language toggle (English is the default and lives in the HTML).
   Each page defines window.HUB_I18N = { ko: { key: "…" } }; English text is read
   from the DOM at start, so the page still reads correctly without JavaScript. */
(function () {
  var STORE = 'toolbox-lang';
  var nodes = [];
  var english = {};

  function all() {
    if (!nodes.length) {
      nodes = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
    }
    return nodes;
  }

  function remember() {
    all().forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (!(key in english)) english[key] = el.innerHTML;
    });
  }

  function params() {
    try { return new URLSearchParams(location.search); } catch (e) { return null; }
  }

  function stored() {
    try { return localStorage.getItem(STORE); } catch (e) { return null; }
  }

  function save(lang) {
    try { localStorage.setItem(STORE, lang); } catch (e) {}
  }

  function apply(lang) {
    var dict = (window.HUB_I18N && window.HUB_I18N.ko) || {};
    var ko = lang === 'ko';
    all().forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var text = ko ? dict[key] : english[key];
      if (typeof text === 'string') el.innerHTML = text;
    });
    document.documentElement.lang = ko ? 'ko' : 'en';
    Array.prototype.forEach.call(document.querySelectorAll('.lang-btn'), function (btn) {
      var on = btn.getAttribute('data-lang') === (ko ? 'ko' : 'en');
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var title = ko && dict['page.title'] ? dict['page.title'] : english.__title;
    if (title) document.title = title;
  }

  function start() {
    remember();
    english.__title = document.title;
    var q = params();
    var pick = (q && q.get('lang')) || stored() || 'en';
    Array.prototype.forEach.call(document.querySelectorAll('.lang-btn'), function (btn) {
      btn.addEventListener('click', function () {
        var lang = btn.getAttribute('data-lang');
        save(lang);
        apply(lang);
      });
    });
    apply(pick === 'ko' ? 'ko' : 'en');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
