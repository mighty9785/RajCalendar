// Regenerate static pages, navigation and sitemap before deploying to GitHub Pages.
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { buildCalendars, base, years, escape, json } from './build-calendar.mjs';

const read = path => readFileSync(path,'utf8');
const fill = (source,values) => source.replace(/{{([A-Z]+)}}/g,(_,key)=>{
  if (!(key in values)) throw Error('Missing template value: '+key);
  return values[key];
});

function articlePages() {
  const template = read('components/article-template.html');
  const articles = JSON.parse(read('articles/articles.json'));
  const cards = [];
  for (const article of articles) {
    const {slug,title,category,author,date,excerpt,readingTime,popular} = article;
    const preview = '/assets/previews/' + article.image.split('/').pop()
      .replace('bci.png','bci.webp').replace('rajasthan-ras-exam-2026-complete-guide.jpg','ras.webp')
      .replace('.jpg','-small.webp');
    const image = existsSync('.'+preview) ? preview : new URL(article.image,base+'/articles/').pathname;
    const url = '/articles/'+slug+'.html';
    const schema = {'@context':'https://schema.org','@type':'Article',headline:title,
      description:excerpt,image:base+image,author:{'@type':'Person',name:author},
      datePublished:date,mainEntityOfPage:base+url};
    // articles.json is trusted editorial HTML. Drop editor-only attributes,
    // and reserve the single H1 for the article title.
    const content = article.content.replace(/ data-(?:start|end|section-id)="[^"]*"/g,'')
      .replace(/\r/g,'').replace(/<(\/?)h1\b/g,'<$1h2');
    const meta = escape([category,readingTime,date].join(' · '));
    const related = articles.filter(a=>a.slug!==slug)
      .sort((a,b)=>Number(b.category===category)-Number(a.category===category)).slice(0,2)
      .map(a=>`<a href="/articles/${a.slug}.html" class="block rounded-2xl border bg-white p-5 shadow-sm hover:shadow-md">
        <h3 class="font-semibold">${escape(a.title)}</h3><p class="mt-2 text-sm">${escape(a.excerpt)}</p></a>`).join('\n');
    writeFileSync(url.slice(1),fill(template,{
      TITLE:escape(title),SLUG:slug,DESCRIPTION:escape(excerpt),IMAGE:image,DATE:date,AUTHOR:escape(author),
      SCHEMA:json(schema),META:meta,CONTENT:content,RELATED:related,
      BREADCRUMBS:'<a href="/">Home</a> / <a href="/articles/">Articles</a> / '+escape(category)
    }));
    cards.push(`<a class="article-card bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
      data-category="${escape(category)}" data-date="${date}" data-popular="${Number(popular)}" href="${url}">
      <img src="${image}" loading="lazy" alt="" width="640" height="300" class="w-full object-cover h-48">
      <article class="p-6"><p class="text-sm text-raj-royal font-semibold">${meta}</p>
      <h2 class="mt-3 text-xl font-bold">${escape(title)}</h2>
      <p class="mt-3 text-gray-600">${escape(excerpt)}</p><p class="mt-4 text-sm">By ${escape(author)}</p></article>
    </a>`);
  }
  const index = 'articles/index.html';
  writeFileSync(index,read(index).replace(/(<div id="articles-grid"[^>]*>)[\s\S]*?<\/div>/,
    (_,open)=>open+'\n'+cards.join('\n')+'\n      </div>'));
}

function insertShared(file,html) {
  const selected = years.find(y=>file==='calendar/'+y.year+'/index.html') || years[0];
  const values = {
    PDF:'/'+selected.pdf,
    ACTION:file==='index.html' || file.startsWith('calendar/') ? 'Download' : 'Calendar',
    CALENDARS:years.map(y=>`<a href="/calendar/${y.year}/">Calendar ${y.year}</a>`).join('\n        '),
    HOLIDAYS:years.map(y=>`<a href="/calendar/${y.year}/#holidays">${y.year} holiday list</a>`).join('\n        ')
  };
  const noScript = '<noscript><style>#rc-menu{display:none}.rc-head #site-nav{display:block;position:static;max-height:none;box-shadow:none}</style></noscript>';
  if (!html.includes(noScript)) html=html.replace('</head>', noScript+'\n</head>');
  const target = html.match(/<main[^>]*\bid="([^"]+)"/)?.[1] || 'content';
  if (target==='content' && !html.includes('id="content"')) html=html.replace('<main ','<main id="content" ');
  for (const part of ['header','footer']) {
    const shell = fill(read('components/'+part+'.html'),values).replace('href="#content"', 'href="#'+target+'"');
    const start = '<div id="'+part+'-container">';
    const end = '<!-- end shared '+part+' -->';
    const i = html.indexOf(start);
    if (i===-1) throw Error('Missing '+part+' in '+file);
    const j = html.includes(end) ? html.indexOf(end)+end.length : i+start.length+'</div>'.length;
    html = html.slice(0,i)+start+'\n'+shell+'</div>'+end+html.slice(j);
  }
  return html;
}

buildCalendars();
articlePages();
const urls = ['/', ...years.map(y=>'/calendar/'+y.year+'/')];
for (const dir of ['articles','pages']) {
  for (const name of readdirSync(dir).sort()) {
    if (name.endsWith('.html') && name!=='article.html') urls.push('/'+dir+'/'+name.replace(/^index\.html$/,''));
  }
}
for (const url of urls) {
  const file = url.slice(1)+(url.endsWith('/')?'index.html':'');
  const raw = read(file);
  const html = insertShared(file,raw.replaceAll('\r\n','\n')).replace(/^ +$/gm,'');
  writeFileSync(file,html.replace(/[ \t]+$/gm,''));
}
const items = urls.filter(url=>url!=='/pages/about-us.html').map(url=>{
  const cal = years.find(y=>url==='/calendar/'+y.year+'/');
  const pictures = cal ? (cal.images || ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(code=>cal.assets+'/'+cal.imagePrefix+code+'.jpg')) : [];
  return '  <url>\n    <loc>'+base+url+'</loc>\n'+pictures.map(path=>
    '    <image:image><image:loc>'+base+'/'+path+'</image:loc></image:image>\n').join('')+'  </url>';
});
writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+items.join('\n')+'\n</urlset>\n');
