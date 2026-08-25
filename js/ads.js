/**
 * ads.js – Centralized Google AdSense injection
 *
 * Load this script on EVERY page. It will:
 * 1. Ensure the AdSense library is loaded (idempotent)
 * 2. Inject a leaderboard (728×90) right after the header
 * 3. Inject an in-content ad after the first <main> or <section>
 * 4. Lazy-load all below-the-fold ads via IntersectionObserver
 *
 * Ad slot IDs are configured in AD_SLOTS below.
 * Swap them with your real AdSense slot IDs when ready.
 */
(function () {
  'use strict';

  /* ── Your AdSense publisher ID ── */
  var PUB_ID = 'ca-pub-7563457181497151';

  /* ── Slot IDs (replace placeholders with real IDs) ── */
  var AD_SLOTS = {
    leaderboard:   '6813732034',   // top banner – every page
    inContent:     '9469603971',   // in-article – content pages
    anchor:        '3884316366'    // mobile sticky anchor
  };

  /* ── 1. Ensure AdSense library is loaded ── */
  function ensureAdSense() {
    if (document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) return;
    var s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + PUB_ID;
    document.head.appendChild(s);
  }

  /* ── 2. Push an ad unit into the adsbygoogle queue ── */
  function pushAd(ins) {
    if (!ins || ins.dataset.loaded) return;
    ins.dataset.loaded = 'true';
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }

  /* ── 3. Create an <ins> element for a given format ── */
  function makeIns(format, layout, slotId, extra) {
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.setAttribute('data-ad-client', PUB_ID);
    ins.setAttribute('data-ad-slot', slotId);
    ins.setAttribute('data-ad-format', format);
    ins.setAttribute('data-full-width-responsive', 'true');
    if (layout) ins.setAttribute('data-ad-layout', layout);
    if (extra) ins.setAttribute('data-ad-layout-style', extra);

    var style = 'display:block;';
    if (format === 'auto') style += 'text-align:center;';
    if (layout === 'in-article') style += 'text-align:center;';
    ins.style.cssText = style;

    return ins;
  }

  /* ── 4. Wrap an <ins> in a styled container ── */
  function makeAdContainer(ins, className, lazy) {
    var wrapper = document.createElement('div');
    wrapper.className = className || 'ad-slot';
    if (lazy) wrapper.setAttribute('data-lazy-ad', '');
    wrapper.appendChild(ins);
    return wrapper;
  }

  /* ── 5. Inject leaderboard ad after header ── */
  function injectLeaderboard() {
    var header = document.getElementById('header-container');
    if (!header) return;
    var existing = header.parentElement.querySelector('.ad-leaderboard');
    if (existing) return; // already injected

    var ins = makeIns('auto', null, AD_SLOTS.leaderboard);
    var container = makeAdContainer(ins, 'ad-slot ad-leaderboard', true);
    container.style.cssText = 'max-width:728px;margin:0 auto;padding:12px 16px;';

    header.insertAdjacentElement('afterend', container);
    return container;
  }

  /* ── 6. Inject in-content ad after first <main> or first big section ── */
  function injectInContent() {
    // Don't inject on index.html (it has its own manual ads)
    var path = window.location.pathname.replace(/\\/g, '/');
    if (path === '/' || path.endsWith('/index.html') && !path.includes('/articles/') && !path.includes('/pages/')) {
      return;
    }

    var main = document.querySelector('main');
    if (!main) return;
    var existing = main.parentElement.querySelector('.ad-in-content');
    if (existing) return;

    var ins = makeIns('fluid', 'in-article', AD_SLOTS.inContent);
    var container = makeAdContainer(ins, 'ad-slot ad-slot--in-article ad-in-content', true);
    container.style.cssText = 'max-width:728px;margin:24px auto;padding:0 16px;';

    // Insert after <main> opening content, or after first child section
    var firstSection = main.querySelector('section, .max-w-7xl, .max-w-6xl, .max-w-4xl');
    if (firstSection && firstSection.nextElementSibling) {
      firstSection.insertAdjacentElement('afterend', container);
    } else {
      main.insertAdjacentElement('afterend', container);
    }
    return container;
  }

  /* ── 7. Inject anchor ad for mobile ── */
  function injectAnchor() {
    var existing = document.getElementById('anchor-ad-container');
    if (existing) return;

    var ins = makeIns('auto', null, AD_SLOTS.anchor);
    var container = makeAdContainer(ins, 'ad-slot ad-anchor-fixed');
    container.id = 'anchor-ad-container';
    container.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:9999;display:none;text-align:center;background:#fff;border-top:1px solid #e5e7eb;padding:4px 0;';

    document.body.appendChild(container);

    // Show only on mobile (< 768px)
    function checkWidth() {
      container.style.display = window.innerWidth < 768 ? 'block' : 'none';
    }
    checkWidth();
    window.addEventListener('resize', checkWidth);

    return container;
  }

  /* ── 8. Lazy-load observer for all [data-lazy-ad] elements ── */
  function initLazyAds() {
    var slots = document.querySelectorAll('[data-lazy-ad]');
    if (!slots.length) return;

    function loadSlot(el) {
      var ins = el.querySelector('ins.adsbygoogle');
      if (ins) pushAd(ins);
    }

    if (!('IntersectionObserver' in window)) {
      slots.forEach(loadSlot);
      return;
    }

    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          loadSlot(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '200px 0px' });

    slots.forEach(function (el) { io.observe(el); });
  }

  /* ── 9. Add global ad styles (once) ── */
  function injectStyles() {
    if (document.getElementById('raj-ad-styles')) return;
    var style = document.createElement('style');
    style.id = 'raj-ad-styles';
    style.textContent =
      '.ad-slot{margin:16px auto;text-align:center;}' +
      '.ad-slot--in-article{margin:32px auto;}' +
      '.ad-leaderboard ins,.ad-anchor-fixed ins{margin:0 auto;}';
    document.head.appendChild(style);
  }

  /* ── Main entry point ── */
  function init() {
    ensureAdSense();
    injectStyles();
    injectLeaderboard();
    injectInContent();
    injectAnchor();
    initLazyAds();
  }

  // Run after DOM is ready (components.js loads header async)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      // Small delay to let components.js load header first
      setTimeout(init, 300);
    });
  } else {
    setTimeout(init, 300);
  }
})();
