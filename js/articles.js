(() => {
  const grid = document.querySelector('#articles-grid');
  const cards = Array.from(grid.children);
  const category = document.querySelector('#category-filter');
  const sort = document.querySelector('#sort-filter');
  const search = document.querySelector('#article-search');
  const more = document.querySelector('#load-more-btn');
  let limit = 6;
  const fullText = new Map();
  // Keep the initial list static. Only fetch article bodies for keyword search.
  search.addEventListener('input', async () => {
    try {
      const response = await fetch('/articles/articles.json');
      if (!response.ok) return;
      for (const item of await response.json()) {
        fullText.set('/articles/'+item.slug+'.html',item.content.replace(/<[^>]+>/g,' ').toLowerCase());
      }
      render();
    } catch { /* The visible article summaries still work offline. */ }
  }, {once:true});
  for (const name of new Set(cards.map(card=>card.dataset.category))) {
    category.add(new Option(name,name));
  }
  function render() {
    const term = search.value.toLowerCase().trim();
    const matches = cards.filter(card =>
      (category.value==='all' || card.dataset.category===category.value)
      && (card.textContent.toLowerCase().includes(term) || fullText.get(card.pathname)?.includes(term)));
    matches.sort((a,b)=>{
      if (sort.value==='popular') return b.dataset.popular-a.dataset.popular;
      return (sort.value==='newest'?-1:1)*a.dataset.date.localeCompare(b.dataset.date);
    });
    grid.replaceChildren(...matches.slice(0,limit));
    more.hidden = matches.length<=limit;
    document.querySelector('#no-articles').hidden = matches.length>0;
  }
  for (const field of [category,search,sort]) field.oninput = ()=>{limit=6;render();};
  more.onclick = ()=>{limit+=6;render();};
  render();
})();
