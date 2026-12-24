(() => {
  const header = document.querySelector('.rc-head');
  const menu = document.querySelector('#rc-menu');
  if (!header || !menu) return;
  const nav = header.querySelector('nav');
  const expanded = () => menu.getAttribute('aria-expanded') === 'true';
  const openMenu = () => nav.querySelector('details[open]');
  function close() {
    menu.setAttribute('aria-expanded', 'false');
    const group = openMenu();
    if (group) group.open = false;
  }

  menu.addEventListener('click', () => {
    if (expanded()) close();
    else {
      menu.setAttribute('aria-expanded', 'true');
      // On small screens the visual order puts the toggle ahead of the links.
      nav.querySelector('a').focus({preventScroll:true});
    }
  });
  for (const link of nav.querySelectorAll('a')) {
    if (!link.hash && link.pathname === location.pathname.replace(/index\.html$/, '')) {
      link.setAttribute('aria-current', 'page');
      link.closest('details')?.classList.add('current');
    }
  }
  document.addEventListener('click', event => {
    if (!header.contains(event.target) || event.target.closest('a')) close();
    else if (openMenu() && !openMenu().contains(event.target)) openMenu().open = false;
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) close();
    else if (openMenu() && !openMenu().contains(event.target)) openMenu().open = false;
  });
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const group = openMenu();
    if (group) {
      group.open = false;
      group.querySelector('summary').focus();
    } else if (expanded()) {
      close();
      menu.focus();
    }
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
})();
