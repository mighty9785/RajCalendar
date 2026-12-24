
const en = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const hi = ['रविवार','सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार'];
const solar = 'पौष माघ फाल्गुन चैत्र वैशाख ज्येष्ठ आषाढ़ श्रावण भाद्रपद आश्विन कार्तिक अग्रहायण पौष'.split(' ');
const names = 'Pausa Magha Phalguna Chaitra Vaisakha Jyaistha Asadha Sravana Bhadrapad Asvina Kartika Agrahayana Pausa'.split(' ');
const devanagari = value => String(value).replace(/\d/g, n => '०१२३४५६७८९'[n]);
const pad = n => String(n).padStart(2,'0');

function heading(year,i,vikram) {
  const number = year + (vikram?56:-79) + Number(i>=3);
  const label = vikram ? ['वि.सं.','V.S.'] : ['शाके','Saka'];
  const pair = [i,i+1].map(n => {
    if (vikram && n===11) return ['मार्गशीर्ष','Margsirsh'];
    if (vikram && n===5) return i===4?['प्रथम ज्येष्ठ','Ist Jyaistha']:['द्वितीय ज्येष्ठ','IInd Jyaistha'];
    return [solar[n],names[n]];
  });
  const line = (h,e,y) => `${h} ${label[0]} ${y}<br><span lang="en">${e} ${label[1]} ${y}</span>`;
  return i===2 ? line(...pair[0],number)+'<br>'+line(...pair[1],number+1) :
    line(pair[0][0]+'–'+pair[1][0],pair[0][1]+'-'+pair[1][1],number);
}

function list(events,optional) {
  const entries = events.filter(e=>e[1]===optional);
  if (!entries.length) return '';
  return `<div class="print-list"><u>${optional?'✷ ऐच्छिक अवकाश':'अवकाश'}</u>
    ${entries.map(([day,,,name])=>`<div>${pad(day)} ${name}</div>`).join('')}</div>`;
}

// The sheet is always five weeks wide. In six-week months the last
// Sunday (and sometimes Monday) replaces a previous-month filler.
export function calendarTable(year,index,{month,hi:monthHi,events,tithi,captions},today) {
  const first = new Date(Date.UTC(year,index,1)).getUTCDay();
  const prev = new Date(Date.UTC(year,index,0)).getUTCDate();
  const lunar = tithi.split(' ');
  const last = lunar.length;
  const solarStart = [11,12,10,11,11,11,10,10,10,9,10,10][index];
  const solarEnd = [30,30,30,30,31,31,31,31,31,31,30,30][index];
  const rows = en.map((name,row)=>{
    let cells = '';
    for (let col=0;col<5;col++) {
      let day = row+7*col-first+1;
      if (day<1 && day+35<=last) day+=35;
      const adjacent = day<1 || day>last;
      const number = day<1?prev+day:day>last?day-last:day;
      const date = new Date(Date.UTC(year,index,day));
      const current = today.toISOString().slice(0,10)===date.toISOString().slice(0,10);
      const entries = events.filter(e=>e[0]===day);
      const star = entries.some(e=>e[1]);
      const red = !row || row===6 || entries.some(e=>!e[1]);
      const saka = (day+solarStart-2+solarEnd)%solarEnd+1;
      const moon = lunar[day-1];
      const marker = index===0 && day===30?'@':star?'✷':'';
      const corner = day===1 ? solar[index] : saka===1 ? solar[index+1] : '';
      const phase = captions[day];
      const full = {A:'अमावस्या',P:'पूर्णिमा','14P':'14–पूर्णिमा',A1:'अमावस्या'}[moon];
      const caption = phase?.includes('वि.सं.') ? '' : full || (moon==='A1'?'1':moon);
      cells += `<td class="${red?'red':star?'blue':''} ${adjacent?'filler':''}">
        <b class="symbol ${star?'blue':''}">${marker}</b><small>${corner}</small><sup>${devanagari(saka)}</sup>
        <time datetime="${date.toISOString().slice(0,10)}" ${current?'aria-current="date"':''}>${number}</time>
        <sub>${phase?'<span>'+phase+'</span>':''}${caption||''}</sub></td>`;
    }
    return `<tr><th scope="row">${hi[row]}<span lang="en">${name}</span></th>${cells}</tr>`;
  }).join('');
  const result = document.createElement('div');
  result.className = 'sheet';
  result.lang = 'hi';
  result.innerHTML = `
    <div class="print-head">
      <div>${heading(year,index,true)}${list(events,0)}
        ${index===0?'<div class="silence"><b class="red">@</b> दिनांक 30 जनवरी को पूर्वाह्न<br> 11 बजे 2 मिनट मौन रखें।</div>':''}</div>
      <div class="government"><img alt="भारत का राजचिह्न" width="87" height="128" src="/assets/previews/emblem.webp">
        राजस्थान सरकार<span lang="en">Government of Rajasthan</span><strong>${monthHi}, ${year} <span lang="en">${month.toUpperCase()}</span></strong></div>
      <div>${heading(year,index,false)}${list(events,1)}</div>
    </div>
    <table aria-label="${month} ${year} Rajasthan calendar"><tbody>${rows}</tbody></table>
    <div class="print-bottom"></div>`;
  // Do not hold the date grid back for the supplementary Panch Gaurav panel.
  import('./panels.js').then(({default:panels}) => {
    const [alt,title,text,slogan] = panels[index];
    result.querySelector('.print-bottom').innerHTML = `<div class="print-panel">
      <img loading="lazy" src="/assets/previews/${month.slice(0,3)}.webp" width="212" height="135" alt="${alt}">
      <div><strong>${title}</strong>${text}</div>
    </div>
    <div class="print-credit"><span>${slogan}</span><img loading="lazy" src="/assets/previews/mark.webp" width="112" height="60" alt=""><span>बढ़ता राजस्थान – हमारा राजस्थान</span></div>`;
  }).catch(() => {}); // Calendar is still usable without the feature panel.
  return result;
}
