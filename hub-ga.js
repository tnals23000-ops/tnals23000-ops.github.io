/* HandyfulTools — Google Analytics 4 page-view measurement (G-CRRRHXYT9K).
 *
 * Loaded by every tool page copy as a same-origin file script, so those pages can
 * keep a strict Content-Security-Policy (script-src 'self' without 'unsafe-inline')
 * and still report page views. scripts/patch-tool-page.py inserts the two tags.
 *
 * What is sent: the page path and title, the referrer, browser/OS, language, and
 * an approximate city derived from the IP — as described in /privacy/ §2.
 * What is never sent: photo or file contents, file names, or the names and lists
 * typed into a tool. Those stay in the browser tab.
 */
(function () {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', 'G-CRRRHXYT9K', {
    send_page_view: true,
    page_title: document.title,
    lp: location.pathname.split('/')[1] || 'home'
  });
})();
