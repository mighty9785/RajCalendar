/**
 * ads.js – Centralized Google AdSense injection
 *
 * Loads on every page. Handles:
 * 1. AdSense library loading (idempotent)
 * 2. Waiting for async header load, then injecting ads
 * 3. Lazy-loading ALL ad slots via IntersectionObserver
 *
 * On index.html: only provides lazy-loading for existing manual ads.
 * On all other pages: injects leaderboard + in-content + anchor ads.
 */
(function () {
  'use strict';

  var PUB_ID = 'ca-pub-7563457181497151';

  var AD_SLOTS = {
    leaderboard: '6813732034',
    inContent:   '9469603971',
    anchor:      '3884316366'
  };

  /* ── Helpers ── */

  function isIndexPage() {
    var p = window.location.pathname.replace(/\\/g, '/');
    return p === '/' || p === '/index.html';
  }

  function ensureAdSense() {
    if (document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) return;
    var s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + PUB_ID;
    document.head.appendChild(s);
  }

  function pushAd(ins) {
    if (!ins || ins.dataset.adPushed) return;
    ins.dataset.adPushed = '1';
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) { /* AdSense not ready yet */ }
  }

  function makeIns(format, layout, slotId) {
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.setAttribute('data-ad-client', PUB_ID);
    ins.setAttribute('data-ad-slot', slotId);
    ins.setAttribute('data-ad-format', format);
    ins.setAttribute('data-full-width-responsive', 'true');
    if (layout) ins.setAttribute('data-ad-layout', layout);
    ins.style.display = 'block';
    if (format === 'auto' || layout === 'in-article') ins.style.textAlign = 'center';
    return ins;
  }

  /* ── Lazy-load all ad slots ── */
  var lazyObserver = null;

  function loadSlot(el) {
    var ins = el.querySelector('ins.adsbygoogle');
    if (ins) pushAd(ins);
  }

  function observeSlot(el) {
    if (!lazyObserver) {
      if (!('IntersectionObserver' in window)) {
        // Fallback: load everything now
        document.querySelectorAll('[data-lazy-ad]').forEach(loadSlot);
        return;
      }
      lazyObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            loadSlot(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, { rootMargin: '300px 0px' });
    }
    lazyObserver.observe(el);
  }

  function scanAndObserveLazyAds() {
    document.querySelectorAll('[data-lazy-ad]').forEach(function (el) {
      if (el.dataset.adObserved) return;
      el.dataset.adObserved = '1';
      observeSlot(el);
    });
  }

  /* ── Inject ad styles ── */
  function injectStyles() {
    if (document.getElementById('raj-ad-styles')) return;
    var s = document.createElement('style');
    s.id = 'raj-ad-styles';
    s.textContent =
      '.ad-slot{margin:16px auto;text-align:center;overflow:hidden}' +
      '.ad-leaderboard{max-width:728px;margin:0 auto;padding:8px 0}' +
      '.ad-in-content{max-width:728px;margin:24px auto;padding:0 16px}' +
      '.ad-anchor-fixed{position:fixed;bottom:0;left:0;right:0;z-index:9999;background:#fff;border-top:1px solid #e5e7eb;padding:4px 0;text-align:center}';
    document.head.appendChild(s);
  }

  /* ── Inject leaderboard after header ── */
  function injectLeaderboard() {
    var header = document.getElementById('header-container');
    if (!header) return false;
    if (header.parentElement.querySelector('.ad-leaderboard')) return true;

    var ins = makeIns('auto', null, AD_SLOTS.leaderboard);
    var wrapper = document.createElement('div');
    wrapper.className = 'ad-slot ad-leaderboard';
    wrapper.setAttribute('data-lazy-ad', '');
    wrapper.appendChild(ins);

    header.insertAdjacentElement('afterend', wrapper);
    return true;
  }

  /* ── Inject in-content ad after first content block ── */
  function injectInContent() {
    if (document.querySelector('.ad-in-content')) return;

    var main = document.querySelector('main');
    if (!main) return;

    var ins = makeIns('fluid', 'in-article', AD_SLOTS.inContent);
    var wrapper = document.createElement('div');
    wrapper.className = 'ad-slot ad-in-content';
    wrapper.setAttribute('data-lazy-ad', '');
    wrapper.appendChild(ins);

    // Insert right after <main>'s first child (guarantees it's early in content)
    var firstChild = main.firstElementChild;
    if (firstChild) {
      firstChild.insertAdjacentElement('afterend', wrapper);
    } else {
      main.appendChild(wrapper);
    }
  }

  /* ── Inject anchor ad (mobile) ── */
  function injectAnchor() {
    if (document.getElementById('anchor-ad-fixed')) return;

    var ins = makeIns('auto', null, AD_SLOTS.anchor);
    var wrapper = document.createElement('div');
    wrapper.id = 'anchor-ad-fixed';
    wrapper.className = 'ad-slot ad-anchor-fixed';
    wrapper.style.display = 'none';
    wrapper.appendChild(ins);

    document.body.appendChild(wrapper);

    function check() {
      var show = window.innerWidth < 768;
      wrapper.style.display = show ? 'block' : 'none';
      // Push ad once when first shown
      if (show && !wrapper.dataset.anchorPushed) {
        wrapper.dataset.anchorPushed = '1';
        setTimeout(function () { pushAd(ins); }, 500);
      }
    }
    check();
    window.addEventListener('resize', check);
  }

  /* ── Wait for header content, then inject ── */
  function waitForHeaderAndInject(callback) {
    var header = document.getElementById('header-container');
    if (!header) { callback(); return; }

    // Header already has content
    if (header.innerHTML.trim().length > 0) {
      callback();
      return;
    }

    // Watch for header to be populated
    var attempts = 0;
    var maxAttempts = 50; // 50 × 200ms = 10s max
    var timer = setInterval(function () {
      attempts++;
      if (header.innerHTML.trim().length > 0 || attempts >= maxAttempts) {
        clearInterval(timer);
        callback();
      }
    }, 200);
  }

  /* ── Main init ── */
  function init() {
    ensureAdSense();
    injectStyles();

    if (isIndexPage()) {
      // Index page has its own manual ads – just observe them
      scanAndObserveLazyAds();
      return;
    }

    // Sub-pages: wait for header, then inject + observe
    waitForHeaderAndInject(function () {
      injectLeaderboard();
      injectInContent();
      injectAnchor();
      // Observe all lazy ads (both injected and any pre-existing)
      scanAndObserveLazyAds();
    });
  }

  /* ── Boot ── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
