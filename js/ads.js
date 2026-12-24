// Queue ad units near the viewport, without blocking navigation or covering
// the page with a fixed panel. Keep data-saving visits free of ad downloads.
(() => {
  const connection = navigator.connection;
  if (connection?.saveData || connection?.downlink < 0.1) return;
  const client = 'ca-pub-7563457181497151';
  const slots = document.querySelectorAll('[data-lazy-ad]');
  const main = document.querySelector('main');
  if (!slots.length && main) {
    const add = (id, position, target) => {
      const slot = document.createElement('div');
      slot.className = 'ad-slot';
      slot.dataset.lazyAd = '';
      slot.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="${client}" data-ad-slot="${id}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
      target.insertAdjacentElement(position,slot);
    };
    // Keep the header and first content block stable while ads load.
    const section = main.querySelector('article,section');
    if (section) add('6813732034','afterend',section);
    add('9469603971','afterend',main);
  }

  function load() {
    if (!document.querySelector('script[src*="pagead/js/adsbygoogle.js"]')) {
      const tag = document.createElement('script');
      tag.async = true;
      tag.crossOrigin = 'anonymous';
      tag.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+client;
      document.head.append(tag);
    }
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      load();
    }
  }, {rootMargin:'160px'});
  for (const slot of document.querySelectorAll('[data-lazy-ad]')) {
    if (observer) observer.observe(slot);
    else load();
  }
})();
