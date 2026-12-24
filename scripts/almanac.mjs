// Transcribed from the monthly sheets in calendar-years.json.
// Holiday records are [date, English, Hindi]. An asterisk denotes moon sighting.
const holidays = {
  newYear: ['New Year’s Day', 'क्रिश्चियन नव वर्ष दिवस'],
  lohri: ['Lohri', 'लोहड़ी पर्व'],
  republic: ['Republic Day', 'गणतंत्र दिवस'],
  dev: ['Devnarayan Jayanti', 'देवनारायण जयन्ती'],
  vish: ['Vishwakarma Jayanti', 'विश्वकर्मा जयन्ती'],
  ramcharan: ['Swami Ramcharan Jayanti', 'स्वामी रामचरण जयन्ती'],
  ravi: ['Guru Ravidas Jayanti', 'गुरु रविदास जयन्ती'],
  shab: ['Shab-e-Barat', 'शब-ए-बारात'],
  dayanand: ['Maharishi Dayanand Jayanti', 'महर्षि दयानन्द सरस्वती जयन्ती'],
  gadge: ['Gadge Maharaj Jayanti', 'गाडगे महाराज जयन्ती'],
  shiva: ['Maha Shivratri', 'महाशिवरात्रि'],
  holika: ['Holika Dahan', 'होलिका दहन'],
  holi: ['Dhulandi (Holi)', 'धूलण्डी'],
  cheti: ['Cheti Chand', 'चेटीचण्ड'],
  juma: ['Jumu’at al-Wida', 'जुमातुलविदा'],
  eid: ['Eid al-Fitr*', 'ईदुलफितर (चाँद से)'],
  ram: ['Ram Navami', 'रामनवमी'],
  mahavir: ['Mahavir Jayanti', 'महावीर जयन्ती (महावीर जन्म कल्याणक)'],
  friday: ['Good Friday', 'गुड फ्राइडे'],
  phule: ['Mahatma Jyotiba Phule Jayanti', 'महात्मा ज्योतिबा फुले जयन्ती'],
  ambedkar: ['Dr Ambedkar Jayanti', 'डॉ. अम्बेडकर जयन्ती'],
  vaisakhi: ['Vaisakhi', 'बैशाखी'],
  sen: ['Sen Jayanti', 'सेन जयन्ती'],
  parshuram: ['Parashuram Jayanti', 'परशुराम जयन्ती'],
  buddha: ['Buddha Purnima', 'बुद्ध पूर्णिमा'],
  bakrid: ['Eid al-Adha (Bakrid)*', 'ईदुलजुहा (चाँद से)'],
  pratap: ['Maharana Pratap Jayanti', 'महाराणा प्रताप जयन्ती'],
  muharram: ['Muharram*', 'मोहर्रम (ताजिया) चाँद से'],
  guru: ['Guru Purnima', 'गुरु पूर्णिमा'],
  tribal: ['World Tribal Day', 'विश्व आदिवासी दिवस'],
  independence: ['Independence Day', 'स्वतन्त्रता दिवस'],
  barawafat: ['Barawafat*', 'बारावफात (चाँद से)'],
  rakhi: ['Raksha Bandhan', 'रक्षाबंधन'],
  thadri: ['Thadri', 'थदड़ी'],
  krishna: ['Krishna Janmashtami', 'श्रीकृष्ण जन्माष्टमी'],
  ganesh: ['Ganesh Chaturthi', 'गणेश चतुर्थी'],
  samvatsari: ['Samvatsari', 'संवत्सरी'],
  ramdev: ['Ramdev Jayanti, Teja Dashami & Khejarli Martyrs’ Day', 'रामदेव जयन्ती, तेजा दशमी एवं खेजड़ली शहीद दिवस'],
  anant: ['Anant Chaturdashi', 'अनन्त चतुर्दशी'],
  gandhi: ['Gandhi Jayanti', 'महात्मा गाँधी जयन्ती'],
  navratri: ['Navratri Sthapana & Maharaja Agrasen Jayanti', 'नवरात्रा स्थापना एवं महाराजा अग्रसेन जयन्ती'],
  durga: ['Durga Ashtami', 'दुर्गाष्टमी'],
  navami: ['Maha Navami', 'महानवमी'],
  dussehra: ['Vijayadashami (Dussehra)', 'विजयादशमी'],
  karwa: ['Karwa Chauth', 'करवाचौथ'],
  diwali: ['Diwali', 'दीपावली'],
  govardhan: ['Govardhan Puja', 'गोवर्धन पूजा'],
  bhai: ['Bhai Dooj', 'भाई दूज'],
  nanak: ['Guru Nanak Jayanti', 'गुरुनानक जयन्ती'],
  christmas: ['Christmas Day', 'क्रिसमस डे'],
  gobind: ['Guru Gobind Singh Jayanti', 'गुरु गोविन्द सिंह जयन्ती'],
  parshva: ['Parshvanath Jayanti', 'पार्श्वनाथ जयन्ती']
};
const dates = {
  // Public and optional holidays, by month. Keep multiple entries on the same date.
  2026: [
    ['25 dev 26 republic','1 newYear 13 lohri 31 vish 31 ramcharan'],
    ['15 shiva','1 ravi 3 shab 12 dayanand 23 gadge'],
    ['2 holika 3 holi 20 cheti 21 eid 26 ram 31 mahavir','20 juma'],
    ['3 friday 11 phule 14 ambedkar 19 parshuram','14 vaisakhi 14 sen'],
    ['28 bakrid','1 buddha'], ['17 pratap 26 muharram',''], ['', '29 guru'],
    ['9 tribal 15 independence 26 barawafat 28 rakhi',''],
    ['4 krishna 21 ramdev','3 thadri 14 ganesh 16 samvatsari 25 anant'],
    ['2 gandhi 11 navratri 19 durga 20 dussehra','20 navami 29 karwa'],
    ['8 diwali 9 govardhan 11 bhai 24 nanak',''], ['25 christmas','']
  ],
  2027: [
    ['15 gobind 26 republic','1 newYear 2 parshva 13 lohri 23 shab'],
    ['13 dev','19 vish 20 ramcharan 20 ravi 23 gadge'],
    ['6 shiva 10 eid 22 holika 23 holi 26 friday','2 dayanand 5 juma'],
    ['7 cheti 11 phule 14 ambedkar 15 ram 19 mahavir','14 vaisakhi'],
    ['8 parshuram 17 bakrid','3 sen 20 buddha'], ['7 pratap 16 muharram',''], ['', '18 guru'],
    ['9 tribal 15 independence 15 barawafat 17 rakhi 25 krishna','24 thadri'],
    ['4 ganesh 10 ramdev 30 navratri','5 samvatsari 14 anant'],
    ['2 gandhi 7 durga 9 dussehra 29 diwali 30 govardhan 31 bhai','8 navami 18 karwa'],
    ['14 nanak',''], ['25 christmas','22 parshva']
  ]
};

// Lower corner of each printed day. A = new moon, P = full moon.
const tithis = {
  2026: [
    '13 14 P 1 2 3-4 5 6 7 7 8 9 10 11 12 13 14 A 1 2 3 4 5 6 7 8 9 10 11 12 13-14',
    'P 1 2 3 4 5 6 7 8 8 9 10 11 12 13 14 A 1 2 3 4 5 6 7-8 9 10 11 12',
    '13 14 P 1 2 3 4 5 6 7 8 9 10 10 11 12 13 14 A 2 3 4 5 6 7 8 9 10 11 12 13',
    '14 P 1 2 3 4 5 6 7 8 9 10 11 12 13 14 A 1 2 3-4 5 6 7 8 9 10 11 12 13 14',
    'P 1 2 3 4 4 5 6 7 8 9 10 11 12 13-14 A 1 2 3 4 5 6-7 8 9 10 11 11 12 13 14 P',
    '1 2 3 4 5 6 7 8 9 10 11 12 13 14 A1 2 3 4 5 6 7 8 9 10 11 12 13 14 P 1',
    '1 2 3 4 5 6 7 8 9 10-11 12 13 14 A 1 2 3-4 5 6 7 8 9 9 10 11 12 13 14 P 1 2',
    '3 4 5 6 7 8 9 10 11 12-13 14 A 1 2 3 4 5 6 7 8 9 10 11 12 12 13 14 P 1 2 3',
    '4 5-6 7 8 9 10 11 12 13 14 A 1 2 3 4 5 6 7 8 9 10 11 12 13 14 P 1 2 3 4',
    '5 6 7-8 9 10 11 12 13 14 A 1 2 3 4 5 6 7 7 8 9 10 11 12 13 14 P 1-2 3 4 5 6',
    '7 8 9 10 11 12 13 14 A 1 2 3 4 5 6 7 8 9 9 10-11 12 13 14 P 1 2 3-4 5 6 7',
    '8 9 10 11 12 13 14 A 1 1 2 3 4 5 6 7 8 9 10 11 12 13 14P 1 2 3 4 5 6 7 8'
  ],
  2027: [
    '9 10 11 12 13 14 A 1 2 3 3 4 5 6 7 8 9 10 11-12 13 14 P 1 2 3-4 5 6 7 8 9 10',
    '10 11 12 13 14 A 1 2 3 4 5 6 7 8 9 10 11 12 13 14P 1 2 3 4 5 6 7 8',
    '9 10 11 11 12 13 14 A 1 2 3 4 5 6 7 8 9-10 11 12 13 14 P 1 2 3 4 5 6 7 8 9',
    '10 11 12 13 14 A 1 2 3 4 5 6 7 8 9 10 11 12 13-14 P 1 2 3 4 5 5 6 7 8 9',
    '10 11 12 13 14 A 1 2 3 4-5 6 7 8 9 10 11 12 13 14 P 1 2 3 4 5 6 7 7 8 9 10',
    '11 12 13-14 A 1 2 3 4 5 6-7 8 9 10 11 12 13 14 P P 1 2 3 4 5 6 7 8 9 10 11',
    '12 13 14 A 2 3 4 5 6 7 8 9 10 11 12 13 14 P 1 2 3 4 4 5 6 7 8 9 10-11 12 13',
    '14 A 1 2-3 4 5 6 7 8 9 10 11 12 13 13 14 P 1 2 3 4 5 6 7 8 9 10 11 12 13-14 A',
    '1 2 3 4 5 6 7 8 9 10 11 12 13 14 P 1 2 2 3 4 5-6 7 8 9 10 11 12 13 14 A',
    '2 3 4 5 6 7 8 8 9 10 11 12 13 14 P 1 2 3 4 5 6 7 8 9-10 11 12 13 14 A 1 2',
    '3 4 5 6 7 8 9 10 10 11 12 13 14 P 1 3 4 5 6 7 8 9 10 11 12 13 14 A 1 2',
    '3 4 5 6 7 8 9 10 11 12 13 14 P 1 2 3 4 5-6 7 8 9 10 11 12 13 14 A 1 2 3 3'
  ]
};

// These headings vary at month boundaries and on repeated tithis. Use
// the exact dates from the printed edition instead of inferring the phase.
const captions = {
  2026: [
    {4:'माघ कृष्ण',19:'माघ शुक्ल'}, {2:'फाल्गुन कृष्ण',18:'फाल्गुन शुक्ल'},
    {4:'चैत्र कृष्ण',19:'चैत्र शु. 1 वि.सं. 2083'}, {3:'वैशाख कृष्ण',18:'वैशाख शुक्ल'},
    {2:'प्रथम ज्येष्ठ कृष्ण',17:'प्रथम ज्येष्ठ शुक्ल'},
    {1:'द्वितीय ज्येष्ठ कृष्ण',15:'द्वितीय ज्येष्ठ शुक्ल',30:'आषाढ़ कृष्ण'},
    {15:'आषाढ़ शुक्ल',30:'श्रावण कृष्ण'}, {13:'श्रावण शुक्ल',29:'भाद्रपद कृष्ण'},
    {12:'भाद्रपद शुक्ल',27:'आश्विन कृष्ण'}, {11:'आश्विन शुक्ल',27:'कार्तिक कृष्ण'},
    {10:'कार्तिक शुक्ल',25:'मार्गशीर्ष कृष्ण'}, {9:'मार्गशीर्ष शुक्ल',24:'पौष कृष्ण'}
  ],
  2027: [
    {8:'पौष शुक्ल',23:'माघ कृष्ण'}, {7:'माघ शुक्ल',21:'फाल्गुन कृष्ण'},
    {9:'फाल्गुन शुक्ल',23:'चैत्र कृष्ण'}, {7:'चैत्र शु. 1 वि.सं. 2084',21:'वैशाख कृष्ण'},
    {7:'वैशाख शुक्ल'}, {20:'आषाढ़ कृष्ण'},
    {19:'श्रावण कृष्ण'}, {3:'श्रावण शुक्ल',18:'भाद्रपद कृष्ण'},
    {1:'भाद्रपद शुक्ल',16:'आश्विन कृष्ण'}, {16:'कार्तिक कृष्ण',30:'कार्तिक शुक्ल'},
    {15:'मार्गशीर्ष कृष्ण',29:'मार्गशीर्ष शुक्ल'}, {14:'पौष कृष्ण',28:'पौष शुक्ल'}
  ]
};

export const hindi = 'जनवरी फरवरी मार्च अप्रैल मई जून जुलाई अगस्त सितम्बर अक्टूबर नवम्बर दिसम्बर'.split(' ');
export const months = 'January February March April May June July August September October November December'.split(' ');

export function almanac(year, i) {
  const length = new Date(Date.UTC(year,i+1,0)).getUTCDate();
  const tithi = tithis[year][i];
  if (tithi.split(' ').length !== length) throw Error('Check lunar dates for ' + months[i] + year);
  const events = dates[year][i].flatMap((entries, optional) => {
    if (!entries) return [];
    const fields = entries.split(' ');
    const list = [];
    for (let n=0; n<fields.length; n+=2) {
      const day = Number(fields[n]);
      if (!(day >= 1 && day <= length)) throw Error('Check holiday date');
      list.push([day,optional,...holidays[fields[n+1]]]);
    }
    return list;
  }).sort((a,b) => a[0]-b[0]);
  return {events,tithi,captions:captions[year][i]};
}
