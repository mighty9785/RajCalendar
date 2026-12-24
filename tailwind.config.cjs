// Only the tools, guides and articles need Tailwind. Ship static utilities.
module.exports = {
  content: ['./pages/*.html','./articles/*.html','./js/{articles,qr-code-generator}.js'],
  theme: {extend:{
    fontFamily:{sans:['system-ui','sans-serif'],hindi:['Noto Sans Devanagari','sans-serif']},
    colors:{raj:{sand:'#f7f8fc',gold:'#d4af37',pink:'#b31c48',royal:'#493ccc',stone:'#78350f'}}
  }}
};
