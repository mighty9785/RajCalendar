import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { almanac, months, hindi } from './almanac.mjs';

export const base = 'https://rajcalendar.in';
export const years = JSON.parse(readFileSync('calendar-years.json')).years.sort((a,b) => b.year - a.year);
export const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
export const json = value => JSON.stringify(value).replaceAll('<','\\u003c');

const paths = {
  left:'M15 6l-6 6 6 6', right:'M9 6l6 6-6 6', down:'M6 9l6 6 6-6',
  expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4m8-4v4M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',
  flag:'M5 21V4c5-5 9 5 15 0v10c-6 5-10-5-15 0',
  image:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M3 17l6-6 6 6m-2-2 3-3 5 5M15 8h.01',
  external:'M7 17 17 7m-9 0h9v9', close:'M6 6l12 12M6 18 18 6',
  list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
  arrow:'M4 12h16m-6-6 6 6-6 6'
};
const icon = name => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`;

const calendars = years.map(({year,pdf,images,assets,imagePrefix}) => {
  if (!existsSync(pdf)) throw Error(pdf);
  const sheets = months.map((month,i) => {
    const file = images?.[i] ?? assets + '/' + imagePrefix + month.slice(0,3) + '.jpg';
    const preview = 'assets/previews/' + file.split('/').pop().replace('.jpg','');
    for (const path of [file, preview + '.webp', preview + '-small.webp']) {
      if (!existsSync(path)) throw Error(path);
    }
    return {month,hi:hindi[i],file:'/'+file, ...almanac(year,i)};
  });
  return {year,pdf:'/'+pdf,sheets};
});

function metadata(calendar,home) {
  const {year,pdf,sheets} = calendar;
  const url = home ? base+'/' : base+'/calendar/'+year+'/';
  const title = home ? 'Rajasthan Calendar | Government Holidays & Yearly PDFs' :
    `Rajasthan Government Calendar ${year} | Holidays & PDF`;
  const description = home ?
    `See this month’s Rajasthan calendar in Hindi and English. Check government holidays and download monthly images or full-year PDFs for ${years.map(y=>y.year).join(' and ')}.` :
    `Browse the Rajasthan Government Calendar ${year} in Hindi and English. Check public and optional holidays by month, save a JPG or download the full ${year} PDF.`;
  const website = {'@type':'WebSite','@id':base+'/#site',name:'RajGov Calendar',url:base+'/'};
  const page = {
    '@type':home?'WebPage':'CollectionPage','@id':url+'#page',
    name:title,description,url,inLanguage:['en-IN','hi-IN'],isPartOf:{'@id':website['@id']},
    about:{'@type':'AdministrativeArea',name:'Rajasthan, India'},
    primaryImageOfPage:{'@type':'ImageObject',contentUrl:base+sheets[0].file}
  };
  if (home) {
    page.hasPart = years.map(y=>({'@type':'CollectionPage',name:'Rajasthan Calendar '+y.year,url:base+'/calendar/'+y.year+'/'}));
  } else {
    page.breadcrumb = {'@type':'BreadcrumbList',itemListElement:[
      {'@type':'ListItem',position:1,name:'Home',item:base+'/'},
      {'@type':'ListItem',position:2,name:'Rajasthan Calendar '+year,item:url}
    ]};
    page.hasPart = {'@type':'DigitalDocument',name:'Rajasthan Government Calendar '+year,url:base+pdf,encodingFormat:'application/pdf'};
    page.mainEntity = {'@type':'ItemList',itemListElement:sheets.map(({month,file},i)=>({
      '@type':'ListItem',position:i+1,item:{'@type':'ImageObject',name:`${month} ${year} Rajasthan calendar`,contentUrl:base+file}
    }))};
  }
  return `<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="RajGov Calendar">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${base+sheets[0].file}">
<meta property="og:image:alt" content="January ${year} Rajasthan government calendar with Hindi holiday dates">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${json({'@context':'https://schema.org','@graph':[website,page]})}</script>`;
}

function directory({year,pdf,sheets}) {
  const pad = n=>String(n).padStart(2,'0');
  return `<section class="rc-section" id="holidays">
  <div class="rc-row"><h2>Rajasthan government holidays ${year}</h2>
    <label class="rc-filter">Show <select id="filter"><option value="all">All holidays</option><option value="public">Public only</option><option value="optional">Optional only</option></select></label>
  </div>
  <p lang="hi">राजस्थान राजकीय कैलेंडर ${year} — सार्वजनिक और ऐच्छिक अवकाश</p>
  <p>${year===2027?'In 2027, Dhulandi (Holi) falls on Tuesday, 23 March, Raksha Bandhan on Tuesday, 17 August and Diwali on Friday, 29 October. ':''}Dates below come from the <a href="${pdf}">printed calendar</a>. Dates with * depend on moon sighting. Confirm closures with your school, bank or employer.</p>
  <div class="rc-directory">${sheets.map(({month,hi,file,events},i)=>`
    <article>
      <h3><a href="#month-${i}">${month} ${year} <span lang="hi">${hi}</span> ${icon('arrow')}</a></h3>
      <ul>${events.map(([day,optional,en,hn])=>{
        const date = `${year}-${pad(i+1)}-${pad(day)}`;
        return `<li data-kind="${optional?'optional':'public'}"><time datetime="${date}">${pad(day)} ${month.slice(0,3)}<span>${new Date(date).toLocaleDateString('en-IN',{weekday:'short',timeZone:'UTC'})}</span></time><div>${escape(en)} <span lang="hi">${hn}</span></div><small>${optional?'Optional':'Public'}</small></li>`;
      }).join('\n          ')}</ul>
      <a href="${file}" download>Download ${month} ${year} JPG ${icon('download')}</a>
    </article>`).join('')}
  </div>
  <p id="empty" hidden role="status">No matching holidays.</p>
</section>`;
}

function homeLinks() {
  return `<section class="rc-section" id="holidays">
  <h2>Rajasthan holiday calendars</h2>
  <p>Check public holidays, optional holidays and festivals by month. Each year includes a Hindi holiday list and the full calendar PDF.</p>
  <div class="rc-directory">${calendars.map(({year,pdf})=>`<article>
    <h3><a href="/calendar/${year}/">Rajasthan Calendar ${year} ${icon('arrow')}</a></h3>
    <a href="/calendar/${year}/#holidays">${year} holiday list</a> · <a href="${pdf}" download>Download ${year} PDF</a>
  </article>`).join('')}</div>
</section>`;
}

function render(calendar,home) {
  const {year,pdf,sheets} = calendar;
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${metadata(calendar,home)}
<link rel="icon" href="/assets/calendar.svg">
<link rel="stylesheet" href="/site.css">
<link rel="stylesheet" href="/calendar/calendar.css">
<script src="/js/components.js" defer></script>
<script src="/js/calendar.js" defer></script>
${home ? '<meta name="google-adsense-account" content="ca-pub-7563457181497151">':''}
</head>
<body class="calendar-page" data-calendar-year="${home?'':year}">
<div id="header-container"></div>
<main id="content">
  <div class="rc-hero">
    <div class="rc-wrap">
      <h1>Rajasthan Calendar <span data-year>${home?'':year}</span></h1>
      <div class="rc-hero-links">
        <nav aria-label="Calendar year">${[...years].reverse().map(y=>`<a href="/calendar/${y.year}/" data-edition="${y.year}" ${!home&&y.year===year?'aria-current="page"':''}>${y.year}</a>`).join('')}</nav>
        <a href="#holidays" data-holidays>${icon('list')} Holiday list</a>
        <a href="${pdf}" data-pdf id="year-pdf">View PDF ${icon('external')}</a>
      </div>
    </div>
  </div>
  <div class="rc-wrap">
    <div class="rc-layout" id="slider-section">
      <section class="rc-card rc-view" aria-label="Monthly calendar">
        <div class="rc-toolbar">
          <button id="previous" aria-label="Previous month">${icon('left')}</button>
          <label class="rc-month"><span id="selected" aria-live="polite"></span>${icon('down')}
            <select aria-label="Select month" id="month">${months.map((m,i)=>`<option value="${i}">${m} · ${hindi[i]}</option>`).join('')}</select>
          </label>
          <button id="next" aria-label="Next month">${icon('right')}</button>
          <label class="rc-mode" title="Calendar display">${icon('image')}<span id="mode-label">Auto</span>${icon('down')}
            <select id="mode" aria-label="Display mode"><option value="auto">Auto (connection speed)</option><option value="image">Calendar image</option><option value="html">Lightweight HTML</option></select>
          </label>
          <a id="save" href="${sheets[0].file}" aria-label="Download month JPG" title="Download month JPG" download>${icon('download')}</a>
          <button id="expand" aria-label="Enlarge calendar" title="Enlarge calendar">${icon('expand')}</button>
        </div>
        <div id="poster" tabindex="0" aria-label="Calendar. Use left and right arrows to change months."></div>
        <p id="mode-status" role="status" hidden></p>
      </section>
      <aside>
        <nav class="rc-card rc-browse" id="calendar-grid" aria-label="Jump to month">
          <div class="rc-row"><h2>${icon('calendar')} Browse months</h2><a id="today" href="/#slider-section">Today</a></div>
          <div id="months">${months.map((m,i)=>`<a href="#month-${i}" title="${m}"><abbr title="${m}">${m.slice(0,3)}</abbr></a>`).join('')}</div>
        </nav>
        <section class="rc-card rc-events">
          <h2>${icon('flag')} <span id="event-title" aria-live="polite">Monthly holidays</span></h2>
          <div class="legend"><span>Public holiday</span><span>Optional</span></div>
          <ul id="event-list"></ul>
          <a href="#holidays" class="all-link" data-holidays>View all <span data-year>${year}</span> holidays ${icon('arrow')}</a>
        </section>
      </aside>
    </div>
    <noscript><style>.rc-layout,.rc-filter{display:none!important}</style>
      <p>Choose a month to open the Rajasthan calendar image or use the PDF links below.</p>
      ${(home?calendars:[calendar]).map(y=>`<p>${y.year} · ${y.sheets.map(s=>`<a href="${s.file}">${s.month}</a>`).join(' · ')}</p>`).join('')}
    </noscript>
    ${home?'<div class="ad-slot" data-lazy-ad><ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-7563457181497151" data-ad-slot="6813732034" data-ad-format="auto" data-full-width-responsive="true"></ins></div>':''}
    ${home?homeLinks():directory(calendar)}
    <section class="rc-section" id="faq">
      <h2>Using the Rajasthan Government Calendar${home?'':' '+year}</h2>
      <details><summary>How do I read the monthly calendar?</summary>
        <p>Weekdays run down the left in Hindi and English. Read each week from Sunday to Saturday. Smaller dates belong to the adjacent month. Weekends and public holidays are red. A blue star marks an optional holiday.</p>
      </details>
      <details><summary>Where can I get the printable ${home?'':year+' '}calendar?</summary>
        <p>Use <a data-pdf href="${pdf}" download>Download PDF</a> for all twelve months. For a single sheet, select a month and use the download icon above the calendar to save the original JPG.</p>
      </details>
      <details><summary>What is an optional holiday?</summary>
        <p>Optional or restricted holidays are subject to your department’s leave rules. They do not mean every office closes. See the <a href="/pages/holidays-guide.html">holiday guide</a> for examples.</p>
      </details>
      <details><summary>Can I use the calendar on a slow connection?</summary>
        <p>Auto switches to an HTML calendar on slow connections. You can also choose Image or HTML above the calendar. The original scan and yearly PDF remain available in both modes.</p>
      </details>
    </section>
    ${home?'<div class="ad-slot" data-lazy-ad><ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-7563457181497151" data-ad-slot="9469603971" data-ad-format="autorelaxed"></ins></div>':''}
  </div>
</main>
<dialog id="zoom" aria-label="Enlarged calendar">
  <form method="dialog"><strong id="zoom-title"></strong><button aria-label="Close enlarged calendar">${icon('close')}</button></form>
  <div id="zoom-body"></div>
</dialog>
<div id="footer-container"></div>
<script type="application/json" id="calendar-data">${json(home?calendars:[calendar])}</script>
</body>
</html>
`;
}

export function buildCalendars() {
  for (const cal of calendars) {
    mkdirSync('calendar/'+cal.year,{recursive:true});
    writeFileSync('calendar/'+cal.year+'/index.html',render(cal,false));
  }
  writeFileSync('index.html',render(calendars[0],true));
}
