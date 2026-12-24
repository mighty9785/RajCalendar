(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const calendars = JSON.parse($('#calendar-data').textContent);
  const now = new Date(Date.now() + 330 * 60000); // Indian Standard Time
  const thisYear = now.getUTCFullYear();
  const {year,sheets,pdf} = calendars.find(item => item.year <= thisYear) || calendars.at(-1);
  const thisMonth = year === thisYear ? now.getUTCMonth() : 0;
  const home = !document.body.dataset.calendarYear;
  const month = $('#month');
  const mode = $('#mode');
  const poster = $('#poster');
  const status = $('#mode-status');
  const zoom = $('#zoom');
  const connection = navigator.connection;
  const weekdays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const formatDay = day => String(day).padStart(2,'0');

  document.querySelectorAll('[data-year]').forEach(el => el.textContent = year);
  document.querySelectorAll('[data-pdf]').forEach(link => {
    link.href = pdf;
    link.setAttribute('aria-label', (link.hasAttribute('download') ? 'Download PDF' : 'View PDF') + ' for ' + year);
  });
  document.querySelector('[data-edition="'+year+'"]').classList.add('active');
  if (home) document.querySelectorAll('[data-holidays]').forEach(link => link.href = '/calendar/'+year+'/#holidays');
  try { mode.value = localStorage.getItem('calendar-mode') || 'auto'; } catch {}
  if (!mode.value) mode.value = 'auto';

  // Network Information reports Mbps. Where unavailable, estimate from this
  // page's actual transfer, excluding DNS, server time, and cached responses.
  const limit = 100000;
  let measuredSlow = false;
  function useLightView() {
    if (mode.value !== 'auto') return mode.value === 'html';
    if (measuredSlow || connection?.saveData) return true;
    // Reported values are rounded, so check the measured throughput at
    // the threshold as well as on browsers with no usable downlink value.
    if (connection?.downlink > limit / 1e6) return false;
    if (connection?.downlink > 0 && connection.downlink < limit / 1e6) return true;
    if (connection?.downlink === 0 && connection.effectiveType !== '4g') return true;
    if (connection?.effectiveType === 'slow-2g') return true;
    const nav = performance.getEntriesByType('navigation')[0];
    if (!nav || !nav.encodedBodySize) return false;
    // Include CSS and scripts that shared the connection with the HTML.
    const transfers = performance.getEntriesByType('resource').filter(entry =>
      entry.transferSize && entry.responseStart >= nav.responseStart &&
      entry.responseStart < nav.responseEnd && entry.responseEnd > 0);
    const end = Math.max(nav.responseEnd, ...transfers.map(entry=>entry.responseEnd));
    const bytes = transfers.reduce((n,entry)=>n+entry.encodedBodySize, nav.encodedBodySize);
    const ms = end - nav.responseStart;
    return nav.transferSize > 0 && ms > 500 && bytes * 8000 / ms < limit;
  }

  // Limit a mistaken Auto download on browsers with absent/stale estimates.
  // Read the requested preview itself, never a separate speed-test asset.
  async function preview(url, signal) {
    const response = await fetch(url,{signal,priority:'high'});
    if (!response.ok) throw Error('Preview unavailable');
    if (!response.body || mode.value !== 'auto') return response.blob();
    const reader = response.body.getReader();
    const chunks = [];
    const start = performance.now();
    let bytes = 0;
    const watchdog = setInterval(() => {
      if (signal.aborted) return;
      if (bytes * 8000 / (performance.now()-start) < limit) {
        reader.cancel().catch(()=>{});
        measuredSlow = true;
      }
    }, 1800);
    try {
      while (true) {
        const {done,value} = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        chunks.push(value);
      }
      if (measuredSlow) throw Error('Slow transfer');
      return new Blob(chunks,{type:'image/webp'});
    } finally {
      clearInterval(watchdog);
    }
  }

  let request, objectUrl, servicesStarted = false;
  async function showSheet() {
    request?.abort();
    request = new AbortController();
    const {signal} = request;
    const i = month.selectedIndex;
    const sheet = sheets[i];
    const small = matchMedia('(max-width: 520px)').matches ||
      (window.devicePixelRatio <= 1 && matchMedia('(max-width: 1100px)').matches);
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    mode.closest('label').title = 'Choose image, HTML or automatic display';
    $('#mode-label').textContent = mode.selectedOptions[0].value === 'auto' ? 'Auto' : mode.value === 'html' ? 'HTML' : 'Image';
    $('#expand').disabled = true;
    poster.replaceChildren();
    poster.setAttribute('aria-busy','true');
    status.hidden = true;
    let light = useLightView();
    try {
      if (!light) {
        const file = sheet.file.split('/').pop().replace('.jpg',small?'-small.webp':'.webp');
        const blob = await preview('/assets/previews/'+file,signal);
        if (signal.aborted) return;
        const image = new Image(1060,1520);
        image.alt = sheet.month+' '+year+' Rajasthan government calendar in Hindi and English with public and optional holidays';
        image.src = objectUrl = URL.createObjectURL(blob);
        await image.decode();
        if (signal.aborted) return;
        poster.replaceChildren(image);
      }
    } catch {
      if (signal.aborted) return;
      light = true;
      if (!measuredSlow) {
        status.hidden = false;
        status.textContent = 'Image unavailable. Showing the HTML calendar.';
      }
    }
    if (light) {
      $('#mode-label').textContent = 'HTML';
      try {
        const {calendarTable} = await import('./light-calendar.js');
        if (signal.aborted) return;
        poster.replaceChildren(calendarTable(year,i,sheet,now));
        if (mode.value === 'auto' && status.hidden) {
          status.textContent = 'Using less data. Select Image above to load the full calendar scan.';
          status.hidden = false;
        }
      } catch {
        if (signal.aborted) return;
        poster.innerHTML = '<p>Calendar unavailable. <a href="'+sheet.file+'">Open the original image</a> or reload the page.</p>';
      }
    }
    poster.removeAttribute('aria-busy');
    $('#expand').disabled = false;
    if (home && !light && !servicesStarted) startHomeServices();
  }

  function holidays({month,events},index) {
    $('#event-title').textContent = month + ' holidays';
    const list = $('#event-list');
    list.replaceChildren();
    for (const [day,optional,en,hi] of events) {
      const li = document.createElement('li');
      li.className = optional ? 'optional' : 'public';
      const time = document.createElement('time');
      time.dateTime = year+'-'+formatDay(index+1)+'-'+formatDay(day);
      const weekday = weekdays[new Date(Date.UTC(year,index,day)).getUTCDay()];
      time.innerHTML = '<b>'+formatDay(day)+'</b>'+weekday.slice(0,3);
      const name = document.createElement('div');
      const hindi = document.createElement('span');
      hindi.lang = 'hi';
      hindi.textContent = hi;
      name.append(en,hindi);
      li.append(time,name);
      li.setAttribute('aria-label',day+' '+month+', '+weekday+', '+en+', '+(optional?'optional':'public')+' holiday');
      list.append(li);
    }
    if (!events.length) list.innerHTML = '<li>No listed holidays this month.</li>';
    if (events.some(e=>e[2].endsWith('*'))) list.insertAdjacentHTML('beforeend','<li class="moon">* Subject to moon sighting</li>');
  }

  function restore() {
    const hash = location.hash.match(/^#(?:month|slide)-(\d{1,2})$/);
    const i = hash && Number(hash[1]) < 12 ? Number(hash[1]) : thisMonth;
    const sheet = sheets[i];
    month.selectedIndex = i;
    $('#selected').textContent = sheet.month+' '+year;
    $('#save').href = sheet.file;
    $('#save').setAttribute('aria-label','Download '+sheet.month+' '+year+' JPG');
    document.querySelectorAll('#months a').forEach((link,n) => {
      if (n===i) link.setAttribute('aria-current','date');
      else link.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-edition]').forEach(a => {
      a.hash = hash ? 'month-'+i : '';
    });
    holidays(sheet,i);
    showSheet();
  }
  function change(index,scroll=false) {
    const i = (index+12)%12;
    history.replaceState(null,'','#month-'+i);
    restore();
    if (scroll) {
      poster.focus({preventScroll:true});
      $('#slider-section').scrollIntoView({block:'start'});
    }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#month-"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    change(Number(link.hash.slice(7)), !link.closest('#months') || matchMedia('(max-width:850px)').matches);
  });
  $('#previous').onclick = () => change(month.selectedIndex-1);
  $('#next').onclick = () => change(month.selectedIndex+1);
  month.onchange = () => change(month.selectedIndex);
  if (year===thisYear) $('#today').onclick = event => {event.preventDefault();change(thisMonth,true);};
  mode.onchange = () => {
    try { localStorage.setItem('calendar-mode',mode.value); } catch {}
    measuredSlow = false;
    showSheet();
  };
  connection?.addEventListener?.('change', () => {
    if (mode.value !== 'auto') return;
    if (measuredSlow && connection.downlink > limit / 1e6) measuredSlow = false;
    if (measuredSlow) return;
    const loading = poster.hasAttribute('aria-busy');
    if ((loading && useLightView()) || (!loading && !!poster.querySelector('table') !== useLightView())) showSheet();
  });
  $('#slider-section').addEventListener('keydown', event => {
    if (event.target.matches('select') || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target===poster && (event.key==='Enter' || event.key===' ')) {
      event.preventDefault();
      $('#expand').click();
    }
    if (event.key==='ArrowLeft' || event.key==='ArrowRight') {
      event.preventDefault();
      change(month.selectedIndex+(event.key==='ArrowLeft'?-1:1));
    }
  });
  let touch;
  poster.addEventListener('touchstart', e=>{touch=e.touches.length===1?e.touches[0]:null;},{passive:true});
  poster.addEventListener('touchend', e=>{
    if (!touch || e.touches.length || window.visualViewport?.scale > 1) return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*2) change(month.selectedIndex+(dx<0?1:-1));
    touch=null;
  },{passive:true});

  $('#expand').onclick = () => {
    $('#zoom-title').textContent = $('#selected').textContent;
    const copy = poster.firstElementChild.cloneNode(true);
    if (copy.tagName === 'IMG') {
      const fallback = copy.src;
      copy.addEventListener('error',()=>{ copy.src = fallback; },{once:true});
      copy.src = sheets[month.selectedIndex].file;
    }
    $('#zoom-body').replaceChildren(copy);
    zoom.showModal();
    $('#zoom-body').scrollTo(0,0);
  };
  zoom.addEventListener('close',()=>$('#zoom-body').replaceChildren());
  poster.addEventListener('click',()=>$('#expand').click());
  if ($('#filter')) $('#filter').onchange = ({target}) => {
    document.querySelectorAll('.rc-directory li').forEach(li => li.hidden = target.value!=='all' && li.dataset.kind!==target.value);
    document.querySelectorAll('.rc-directory article').forEach(card=>card.hidden = !card.querySelector('li:not([hidden])'));
    $('#empty').hidden = !!$('.rc-directory article:not([hidden])');
  };
  window.addEventListener('hashchange', () => {
    if (/^#(slide|month)-/.test(location.hash) || location.hash==='#slider-section' || !location.hash) restore();
  });
  restore();

  // The homepage retains analytics and lazy ads without blocking the calendar.
  function startHomeServices() {
    servicesStarted = true;
    const script = document.createElement('script');
    script.src = '/js/ads.js';
    document.head.append(script);
    window.dataLayer = window.dataLayer || [];
    function gtag(){window.dataLayer.push(arguments);}
    gtag('js',new Date());
    gtag('config','G-QB61NGTG6D');
    const tag = document.createElement('script');
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-QB61NGTG6D';
    document.head.append(tag);
  }
})();
