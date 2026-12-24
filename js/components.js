(function () {
  const pagePath = window.location.pathname.replace(/\\/g, '/');
  const pageDir = pagePath.substring(0, pagePath.lastIndexOf('/')) || '/';
  const isNestedPage = pageDir === '/pages' || pageDir === '/articles' || pageDir === '/calendar' || pageDir.startsWith('/pages/') || pageDir.startsWith('/articles/') || pageDir.startsWith('/calendar/');
  const rootPrefix = isNestedPage ? '../'.repeat(pageDir.split('/').filter(Boolean).length) : './';

  function getCurrentPagePath() {
    return pagePath === '/' ? '/index.html' : pagePath;
  }

  function resolvePath(value) {
    if (!value || value.startsWith('#') || value.startsWith('http://') || value.startsWith('https://') || value.startsWith('mailto:') || value.startsWith('tel:') || value.startsWith('data:')) {
      return value;
    }

    const cleanValue = value.replace(/\\/g, '/');
    const [pathPart, hashPart] = cleanValue.split('#');
    const [pathOnly] = pathPart.split('?');
    const normalizedPath = pathOnly.replace(/^\/+/, '');
    const hashSuffix = hashPart ? `#${hashPart}` : '';

    if (!normalizedPath || normalizedPath === '/' || normalizedPath === 'index.html') {
      return rootPrefix + 'index.html' + hashSuffix;
    }

    if (normalizedPath.startsWith('pages/') || normalizedPath.startsWith('articles/') || normalizedPath.startsWith('calendar/')) {
      return rootPrefix + normalizedPath + hashSuffix;
    }

    if (['components/', 'assets/', 'Pdf/', 'js/'].some((prefix) => normalizedPath.startsWith(prefix))) {
      return rootPrefix + normalizedPath + hashSuffix;
    }

    return normalizedPath + hashSuffix;
  }

  function rewritePaths(container) {
    container.querySelectorAll('[href],[src]').forEach((element) => {
      const attrName = element.hasAttribute('href') ? 'href' : 'src';
      const value = element.getAttribute(attrName);
      const resolvedValue = resolvePath(value);
      if (resolvedValue !== value) {
        element.setAttribute(attrName, resolvedValue);
      }
    });
  }

  function applyActiveState() {
    const currentPage = getCurrentPagePath();
    document.querySelectorAll('[data-nav-link]').forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (!href || href.startsWith('#')) {
        return;
      }

      const resolvedHref = new URL(href, window.location.href).pathname;
      const hasHash = href.includes('#');
      const isCurrent = !hasHash && (resolvedHref === currentPage || (resolvedHref.endsWith('/index.html') && currentPage === '/index.html'));
      if (isCurrent) {
        link.classList.add('text-raj-pink');
        link.classList.remove('text-gray-600');
      } else {
        link.classList.remove('text-raj-pink');
        link.classList.add('text-gray-600');
      }
    });
  }

  async function loadComponent(targetId, filePath) {
    const container = document.getElementById(targetId);
    if (!container) {
      return;
    }

    try {
      const response = await fetch(filePath, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Failed to load ${filePath}`);
      }

      const html = await response.text();
      container.innerHTML = html;
      rewritePaths(container);
      applyActiveState();

      if (typeof lucide !== 'undefined' && lucide.createIcons) {
        lucide.createIcons();
      }

      if (targetId === 'header-container') {
        const btn = document.getElementById('mobile-menu-btn');
        const menu = document.getElementById('mobile-menu');
        if (btn && menu) {
          btn.addEventListener('click', () => {
            menu.classList.toggle('hidden');
          });
        }

        initExamPapersDropdown();
        initExamPapersAccordion();
      }
    } catch (error) {
      container.innerHTML = '<div class="p-4 text-sm text-red-600">Unable to load navigation. Please refresh the page.</div>';
      console.error(error);
    }
  }

  function initExamPapersDropdown() {
    var wrapper = document.getElementById('desktop-papers-dropdown');
    var btn = document.getElementById('desktop-papers-btn');
    var menu = document.getElementById('desktop-papers-menu');
    var chevron = document.getElementById('desktop-papers-chevron');
    if (!wrapper || !btn || !menu || !chevron) return;

    var closeTimer = null;

    function openMenu() {
      clearTimeout(closeTimer);
      menu.classList.remove('hidden');
      chevron.style.transform = 'rotate(180deg)';
    }
    function closeMenu() {
      menu.classList.add('hidden');
      chevron.style.transform = '';
    }
    function scheduleClose() {
      closeTimer = setTimeout(closeMenu, 180);
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (menu.classList.contains('hidden')) openMenu(); else closeMenu();
    });

    btn.addEventListener('mouseenter', openMenu);
    btn.addEventListener('mouseleave', scheduleClose);

    menu.addEventListener('mouseenter', openMenu);
    menu.addEventListener('mouseleave', scheduleClose);

    document.addEventListener('click', function (e) {
      if (!wrapper.contains(e.target)) closeMenu();
    });
  }

  function initExamPapersAccordion() {
    var btn = document.getElementById('mobile-papers-btn');
    var submenu = document.getElementById('mobile-papers-submenu');
    var chevron = document.getElementById('mobile-papers-chevron');
    if (!btn || !submenu || !chevron) return;

    btn.addEventListener('click', function () {
      var isOpen = !submenu.classList.contains('hidden');
      submenu.classList.toggle('hidden');
      chevron.style.transform = isOpen ? '' : 'rotate(180deg)';
    });

    var currentPath = window.location.pathname;
    if (currentPath.indexOf('rpsc-old-exam-papers') !== -1 || currentPath.indexOf('rssb-old-exam-papers') !== -1) {
      submenu.classList.remove('hidden');
      chevron.style.transform = 'rotate(180deg)';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const headerTarget = document.getElementById('header-container');
    const footerTarget = document.getElementById('footer-container');

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register(rootPrefix + 'sw.js').catch((error) => {
        console.error('Service worker registration failed:', error);
      });
    }

    if (headerTarget) {
      loadComponent('header-container', rootPrefix + 'components/header.html');
    }
    if (footerTarget) {
      loadComponent('footer-container', rootPrefix + 'components/footer.html');
    }
  });
})();
