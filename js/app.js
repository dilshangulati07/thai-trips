// app.js - Thai Trips: place search, results and the ads for our other sites.
import { plan, fmtTime, fmtDur, nextDay } from './plan.js';
import { PHOTOS } from './photos.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const METRO = 'https://metro-buddy.pages.dev';
const KAFE = 'https://kafe-thailand.pages.dev';
const STAY = 'https://stay-thailand.pages.dev';
// Hotels on Stay Thailand, by province (from its data, 10 Dec 2026)
const STAY_COUNT = {"bangkok":693,"chiang-mai":456,"phuket":285,"krabi":264,"surat-thani":349,"chonburi":272,"prachuap-khiri-khan":139,"kanchanaburi":36,"samut-songkhram":13,"nan":17,"phang-nga":93,"nakhon-ratchasima":54,"chiang-rai":74,"chachoengsao":1,"mae-hong-son":48,"samut-prakan":18,"satun":5,"nakhon-sawan":9,"phetchaburi":39,"lampang":7,"phatthalung":4,"nong-khai":3,"trang":4,"pathum-thani":5,"songkhla":10,"phayao":3,"sukhothai":22,"trat":67,"rayong":41,"khon-kaen":15,"ayutthaya":17,"chumphon":11,"ubon-ratchathani":13,"udon-thani":19,"nong-bua-lamphu":1,"nonthaburi":15,"phitsanulok":9,"chanthaburi":15,"nakhon-si-thammarat":11,"ranong":7,"surin":4,"lopburi":2,"buriram":8,"ratchaburi":10,"loei":4,"tak":3,"mukdahan":3,"bueng-kan":1,"prachinburi":5,"nakhon-phanom":2,"kalasin":1,"sakon-nakhon":1,"narathiwat":1,"sisaket":2,"nakhon-pathom":3,"sa-kaeo":3,"saraburi":2,"nakhon-nayok":2,"chaiyaphum":1,"phetchabun":1,"phrae":1,"suphan-buri":1,"kamphaeng-phet":2};
// Metro Buddy places for Bangkok's terminals and stations
const METRO_PLACE = {
  mochit: 'pt:13.81240,100.54800,Mo%20Chit%202%20Bus%20Terminal',
  ekkamai: 'ekkamai',
  south: 'pt:13.78340,100.42710,Southern%20Bus%20Terminal',
  'Bangkok (Krung Thep Aphiwat)': 'krung-thep-aphiwat',
  'Bangkok (Hua Lamphong)': 'hua-lamphong',
  'Don Mueang': 'don-mueang',
};
const BKK_AREA = new Set(['bangkok', 'nonthaburi', 'pathum-thani', 'samut-prakan']);

// Places people search for that are inside a province
const ALIASES = {
  'prachuap-khiri-khan': ['Hua Hin', 'Pranburi', 'Sam Roi Yot', 'หัวหิน', 'ปราณบุรี'],
  chonburi: ['Pattaya', 'Jomtien', 'Bang Saen', 'Bangsaen', 'Si Racha', 'Sriracha', 'Ko Lan', 'Koh Larn', 'Ko Si Chang', 'Sattahip', 'Bang Lamung', 'Na Kluea', 'พัทยา', 'จอมเทียน', 'บางแสน', 'ศรีราชา', 'เกาะล้าน', 'เกาะสีชัง', 'สัตหีบ'],
  'surat-thani': ['Koh Samui', 'Ko Samui', 'Samui', 'Koh Phangan', 'Ko Pha Ngan', 'Koh Tao', 'Ko Tao', 'Khao Sok', 'เกาะสมุย', 'เกาะพะงัน', 'เกาะเต่า', 'เขาสก'],
  songkhla: ['Hat Yai', 'Hatyai', 'หาดใหญ่'],
  'nakhon-ratchasima': ['Khao Yai', 'Pak Chong', 'Korat', 'Khorat', 'เขาใหญ่', 'ปากช่อง', 'โคราช'],
  krabi: ['Ao Nang', 'Railay', 'Koh Lanta', 'Ko Lanta', 'Koh Phi Phi', 'Phi Phi', 'อ่าวนาง', 'ไร่เลย์', 'เกาะลันตา', 'พีพี'],
  'phang-nga': ['Khao Lak', 'Koh Yao', 'เขาหลัก', 'เกาะยาว'],
  phuket: ['Patong', 'Kata', 'Karon', 'Old Town', 'ป่าตอง', 'กะตะ'],
  trat: ['Koh Chang', 'Ko Chang', 'Koh Kood', 'Koh Mak', 'เกาะช้าง', 'เกาะกูด'],
  rayong: ['Koh Samet', 'Ko Samet', 'เกาะเสม็ด'],
  'mae-hong-son': ['Pai', 'ปาย'],
  'chiang-mai': ['Doi Inthanon', 'Chiang Dao', 'Nimman', 'ดอยอินทนนท์', 'เชียงดาว'],
  'chiang-rai': ['Golden Triangle', 'Mae Sai', 'Chiang Saen', 'สามเหลี่ยมทองคำ', 'แม่สาย'],
  kanchanaburi: ['River Kwai', 'Erawan', 'Sai Yok', 'แม่น้ำแคว', 'เอราวัณ', 'ไทรโยค'],
  ayutthaya: ['Ayuthaya', 'อยุธยา'],
  phetchaburi: ['Cha-am', 'Cha Am', 'ชะอำ'],
  bangkok: ['Krung Thep', 'BKK', 'Suvarnabhumi', 'Don Mueang', 'Khao San', 'สุวรรณภูมิ', 'ดอนเมือง', 'ข้าวสาร'],
  loei: ['Chiang Khan', 'Phu Kradueng', 'เชียงคาน', 'ภูกระดึง'],
  'nong-khai': ['Vientiane border', 'Friendship Bridge'],
  sukhothai: ['Sukhothai Historical Park', 'Old Sukhothai'],
  satun: ['Koh Lipe', 'Ko Lipe', 'เกาะหลีเป๊ะ'],
  trang: ['Koh Kradan', 'Koh Mook', 'เกาะกระดาน', 'เกาะมุก'],
  'nakhon-pathom': ['Phra Pathom Chedi'],
  'samut-songkhram': ['Amphawa', 'Maeklong', 'อัมพวา', 'แม่กลอง'],
  ratchaburi: ['Damnoen Saduak', 'ดำเนินสะดวก'],
};

const ICON = {
  train: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M8 2.5h8A3.5 3.5 0 0 1 19.5 6v9a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 15V6A3.5 3.5 0 0 1 8 2.5Zm-1.5 4v4h11v-4h-11Zm1.8 6.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Zm7.4 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"/><path d="M8.2 19 6.8 21.5M15.8 19l1.4 2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  bus: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M3.5 5h15.2c1 0 1.9.6 2.3 1.5l1.4 3.4c.4.9.6 1.9.6 2.9V16a1 1 0 0 1-1 1h-1.2a2.5 2.5 0 0 0-4.9 0H9.1a2.5 2.5 0 0 0-4.9 0h-.7A1.5 1.5 0 0 1 2 15.5v-9A1.5 1.5 0 0 1 3.5 5ZM4 7v3.5h3.2V7H4Zm4.4 0v3.5h3.2V7H8.4Zm4.4 0v3.5H16V7h-3.2Zm4.4 0v3.5h3.7l-1.1-2.8a1.1 1.1 0 0 0-1-.7h-1.6Z"/><circle cx="6.65" cy="17.4" r="1.75"/><circle cx="16.85" cy="17.4" r="1.75"/></svg>',
  minivan: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M3.5 6h11.3c.8 0 1.5.4 1.9 1l2.9 4.1 1.6.6c.5.2.8.7.8 1.2V16a1 1 0 0 1-1 1h-1.1a2.5 2.5 0 0 0-4.9 0H9.1a2.5 2.5 0 0 0-4.9 0h-.7A1.5 1.5 0 0 1 2 15.5v-8A1.5 1.5 0 0 1 3.5 6ZM4 8v3h3.5V8H4Zm4.9 0v3h3.6V8H8.9Zm5 0v3h3.6l-1.9-2.6a.9.9 0 0 0-.7-.4h-1Z"/><circle cx="6.65" cy="17.4" r="1.75"/><circle cx="16.45" cy="17.4" r="1.75"/></svg>',
  shuttle: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M3.5 8h11.3c.8 0 1.5.4 1.9 1l2.4 3.3 2.1.7c.5.2.8.7.8 1.2V16a1 1 0 0 1-1 1h-1.1a2.5 2.5 0 0 0-4.9 0H9.1a2.5 2.5 0 0 0-4.9 0h-.7A1.5 1.5 0 0 1 2 15.5v-6A1.5 1.5 0 0 1 3.5 8ZM4 10v2.4h3.5V10H4Zm4.9 0v2.4h3.6V10H8.9Zm5 0v2.4h3.2l-1.5-2a.9.9 0 0 0-.7-.4h-1Z"/><circle cx="6.65" cy="17.4" r="1.75"/><circle cx="16.45" cy="17.4" r="1.75"/><path d="M19 1a2.4 2.4 0 0 0-2.4 2.4c0 1.7 2.4 3.6 2.4 3.6s2.4-1.9 2.4-3.6A2.4 2.4 0 0 0 19 1Zm0 1.6a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z" fill-rule="evenodd"/></svg>',
  private: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M6.2 8.2c.4-.8 1.2-1.2 2-1.2h6.2c.8 0 1.5.4 2 1l2 2.6 2.4.6c.7.2 1.2.8 1.2 1.6V16a1 1 0 0 1-1 1h-1a2.5 2.5 0 0 0-4.9 0H9.1a2.5 2.5 0 0 0-4.9 0H3a1 1 0 0 1-1-1v-2.6c0-.8.5-1.5 1.3-1.7l1.6-.5 1.3-3ZM8.5 9l-1 2h4.2V9H8.5Zm4.7 0v2h4l-1.3-1.6a1 1 0 0 0-.8-.4h-1.9Z"/><circle cx="6.65" cy="17.4" r="1.75"/><circle cx="16.85" cy="17.4" r="1.75"/></svg>',
  boat: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 13h14.5c1.6 0 3.2-.6 4.4-1.7L22 10.3l-.6 2.3a6 6 0 0 1-5.8 4.4H6.2A4.2 4.2 0 0 1 2 13Z"/><path d="M6 12V9.5C6 8.7 6.7 8 7.5 8h6c.8 0 1.5.7 1.5 1.5V12h-1.6V9.6H7.6V12H6Z"/><path d="M2 20.2c1.4 0 1.4-1 2.9-1s1.5 1 2.9 1 1.4-1 2.9-1 1.5 1 2.9 1 1.4-1 2.9-1 1.5 1 2.9 1" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
};
const COLOR = { train: 'var(--train)', bus: 'var(--bus)', minivan: 'var(--van)', shuttle: 'var(--shuttle)', private: 'var(--private)', boat: 'var(--boat)' };
const MODES = ['train', 'bus', 'minivan', 'shuttle', 'private', 'boat'];
const cvar = (m) => `style="--c:${COLOR[m]}"`;

// "Daily", "Sat,Sun", "Mon,Tue,Wed,Thu,Fri" -> words people read at a glance
const DAY_KEYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_NAMES = {
  en: { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' },
  th: { Mon: 'จันทร์', Tue: 'อังคาร', Wed: 'พุธ', Thu: 'พฤหัสบดี', Fri: 'ศุกร์', Sat: 'เสาร์', Sun: 'อาทิตย์' },
};
function dayText(d, l) {
  const list = !d || /daily/i.test(d) ? DAY_KEYS : d.split(',').map((x) => x.trim()).filter((x) => DAY_KEYS.includes(x));
  if (list.length === 7) return l === 'th' ? 'ทุกวัน' : 'Every day';
  if (list.join() === 'Mon,Tue,Wed,Thu,Fri') return l === 'th' ? 'จันทร์-ศุกร์เท่านั้น' : 'Monday to Friday only';
  if (list.join() === 'Sat,Sun') return l === 'th' ? 'เสาร์-อาทิตย์เท่านั้น' : 'Saturday and Sunday only';
  const names = list.map((x) => DAY_NAMES[l][x]);
  return l === 'th' ? `เฉพาะวัน${names.join(' ')}` : `${names.join(', ')} only`;
}
const isDaily = (d) => !d || /daily/i.test(d) || d.split(',').length === 7;
const dayChip = (d, extra = '') => `<span class="days${isDaily(d) ? '' : ' days--some'}">${CAL}${esc(t('days')(d))}${extra ? ` ${esc(extra)}` : ''}</span>`;
const CAL = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2 7h12M5.5 1.5v3M10.5 1.5v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

const STR = {
  en: {
    langSwitch: 'ไทย', searchLabel: 'Plan a trip', swap: 'Swap from and to',
    kicker: '77 provinces · trains, buses, vans, boats', title: 'Every way across Thailand.', lead: 'Real timetables and prices for the night train to Chiang Mai, the 7 a.m. van to Hua Hin and the boat to Koh Samui.', photos: 'Photos from Wikimedia Commons; each one links to its author and licence.', photoBy: (place, a, l) => `${place} · photo ${a}, ${l}`,
    from: 'From', to: 'To', fromPh: 'City, beach or island', toPh: 'Chiang Mai, Hua Hin, Koh Samui…', go: 'Search trips',
    searchingMap: 'Searching all of Thailand…', inside: (a, p) => `${a} is in ${p}.`, insideNote: 'Road times and prices are worked out to the exact place; trains use the province\'s stations.', kind: { d: 'District', t: 'Town', s: 'Sub-district', i: 'Island', b: 'Beach' },
    popular: 'Popular right now', noMatch: 'No place found. Check the spelling, or try the nearest town.', pickBoth: 'Choose where you start and where you\'re going.', same: 'Pick two different places.',
    head: (road) => `about ${road} km by road`,
    best: { fast: 'Fastest', cheap: 'Cheapest', comfy: 'Most comfortable' },
    all: 'All', mode: { train: 'Train', bus: 'Bus', minivan: 'Minivan', shuttle: 'Shuttle', private: 'Private car', boat: 'Bus + boat' },
    sec: { train: 'Trains', bus: 'Buses with times', classes: 'Every bus class', minivan: 'Minivan', shuttle: 'Shared shuttle', private: 'Private car or van', boat: 'Bus + boat to the islands', via: 'Change in Bangkok' },
    note: {
      train: 'State Railway of Thailand timetable. Fares for each class are worked out from the distance.',
      bus: 'Times and prices published by each company. Check before you go.',
      classes: { frequent: 'Buses run about every 30 to 60 minutes, early morning to evening.', daily: 'Several buses a day, mornings and evenings.', night: 'Most leave in the evening and run overnight; a few leave in the morning.' },
      classesFrom: (t) => ` From Bangkok they leave from ${t}.`,
      minivan: 'Vans with 13 to 15 seats that leave when full. Quick and cheap, but little room for big bags.',
      shuttle: 'A shared van or coach from your hotel (or a set pick-up point) to your hotel. Book a day ahead.',
      private: 'A car or van with a driver, only for you. Leave whenever you like, door to door. Tolls and fuel usually included.',
      boat: 'One ticket: the bus to the pier and the boat to the island.',
    },
    cls: { seat3: '3rd class', seat2fan: '2nd fan', seat2ac: '2nd air-con', sleep2: '2nd sleeper', sleep1: '1st sleeper', bus2: '2nd class', bus1: '1st class', vip32: 'VIP 32 / Gold', vip24: 'VIP 24 / First' },
    clsHelp: { bus2: 'Air-con, stops on the way', bus1: 'Air-con, few stops, toilet', vip32: 'Wider seats, snack and water', vip24: '3 seats a row, almost flat' },
    vehicle: { car: 'Car', suv: 'SUV', van: 'Van' }, seats: { car: 'up to 3 people', suv: 'up to 4 people', van: 'up to 8 people' },
    types: { 'Special Exp.': 'Special Express', Express: 'Express', Rapid: 'Rapid', Ordinary: 'Ordinary', Excursion: 'Weekend excursion' },
    days: (d) => dayText(d, 'en'), anyDay: 'Any day, any time you book', holidays: 'and some public holidays',
    trainNo: (n) => `Train ${n}`, night: 'Night train', overnight: 'overnight', direct: 'Direct',
    baht: (n) => `฿${n.toLocaleString('en')}`, range: (a, b) => (a === b ? `฿${a.toLocaleString('en')}` : `฿${a.toLocaleString('en')}–${b.toLocaleString('en')}`),
    about: 'about', perPerson: 'per person', perCar: 'per vehicle', anyTime: 'Any time', leaves: 'Leaves when full',
    stops: (n) => `All ${n} stops`, book: 'Book on D-Ticket', bookBus: 'Book with BKS', source: 'Source',
    busFirst: (a, b, d) => `Bus from ${a} to ${b} first, about ${d}.`,
    busThen: (a, b, d) => `Then a bus from ${a} to ${b}, about ${d}.`,
    reverse: 'Runs this way too; check times with the company.',
    viaBangkok: (a, b, d) => `No direct link. Bus to Bangkok (${a}), then on (${b}): about ${d} in all, plus the change.`,
    city: 'Both places are in greater Bangkok: the Red and Purple lines and city buses are quicker.',
    none: 'Nothing found for this pair yet. Try a nearby place.',
    sponsored: 'From our sites',
    mbOut: (p) => `Getting to ${p}?`, mbOutText: 'Metro Buddy finds the quickest BTS, MRT and Airport Link route from anywhere in Bangkok, like Siam or Terminal 21.',
    mbIn: (p) => `Arriving at ${p}?`, mbInText: 'Metro Buddy shows your BTS and MRT route on to the hotel, with fares and walking times.',
    mbCta: 'Open Metro Buddy',
    kfTitle: (n, p) => `${n} cafés in <em>${p}</em>`, kfTitleFew: (p) => `Cafés in <em>${p}</em>`,
    kfText: 'Kafé Thailand matches you with a café for your mood, from quiet work spots to garden and river views.',
    kfCta: 'Find a café', kfCtaNear: 'Cafés near you',
    stTitle: (n, place) => `${n.toLocaleString('en')} ${n === 1 ? 'hotel' : 'hotels'} in ${place}`, stText: 'River, garden or sea view, pool, budget: Stay Thailand matches a room to your trip.', stCta: 'Find a hotel', stShort: 'Hotels by view, pool, floor and budget',
    footNote: 'Train times from the State Railway of Thailand timetable. Named buses, vans and boats show the operator\'s published times and prices; prices marked "about" are worked out from the road distance. Check before you travel.',
    family: 'More from us', mbShort: 'Bangkok BTS, MRT and ARL routes', kfShort: 'Cafés for every mood, all over Thailand',
    ideaNote: { 'bangkok|chiang-mai': 'Night train or VIP bus', 'bangkok|chonburi': 'Buses every hour', 'bangkok|prachuap-khiri-khan': 'Van, bus or train', 'bangkok|surat-thani': 'Bus + boat to Koh Samui', 'bangkok|phuket': 'Overnight VIP bus', 'bangkok|krabi': 'Bus or train + bus', 'bangkok|kanchanaburi': 'Train over the River Kwai', 'chiang-mai|chiang-rai': 'GreenBus all day', 'bangkok|ayutthaya': '1-2 hours by train or van', 'bangkok|nakhon-ratchasima': 'Khao Yai and Korat', 'bangkok|songkhla': 'Night train to Hat Yai', 'bangkok|mae-hong-son': 'Pai via Chiang Mai' },
  },
  th: {
    langSwitch: 'EN', searchLabel: 'วางแผนการเดินทาง', swap: 'สลับต้นทางและปลายทาง',
    kicker: '77 จังหวัด · รถไฟ รถทัวร์ รถตู้ เรือ', title: 'ทุกวิธีเดินทางทั่วไทย', lead: 'ตารางเวลาและราคาจริง ตั้งแต่รถไฟนอนไปเชียงใหม่ รถตู้เช้าไปหัวหิน ถึงเรือไปเกาะสมุย', photos: 'ภาพจาก Wikimedia Commons แต่ละภาพลิงก์ไปยังผู้ถ่ายและสัญญาอนุญาต', photoBy: (place, a, l) => `${place} · ภาพโดย ${a}, ${l}`,
    from: 'ต้นทาง', to: 'ปลายทาง', fromPh: 'เมือง ชายหาด หรือเกาะ', toPh: 'เช่น เชียงใหม่ หัวหิน เกาะสมุย', go: 'ค้นหาการเดินทาง',
    searchingMap: 'กำลังค้นหาทั่วไทย…', inside: (a, p) => `${a} อยู่ใน${p}`, insideNote: 'เวลาและราคาทางถนนคำนวณถึงที่นั้นจริง รถไฟใช้สถานีของจังหวัด', kind: { d: 'อำเภอ', t: 'เทศบาล', s: 'ตำบล', i: 'เกาะ', b: 'ชายหาด' },
    popular: 'เส้นทางยอดนิยม', noMatch: 'ไม่พบสถานที่ ลองพิมพ์ชื่อเมือง ชายหาด หรือเกาะ', pickBoth: 'เลือกต้นทางและปลายทาง', same: 'เลือก 2 ที่ที่ต่างกัน',
    head: (road) => `ทางถนนประมาณ ${road} กม.`,
    best: { fast: 'เร็วที่สุด', cheap: 'ถูกที่สุด', comfy: 'สบายที่สุด' },
    all: 'ทั้งหมด', mode: { train: 'รถไฟ', bus: 'รถทัวร์', minivan: 'รถตู้', shuttle: 'รถรับส่ง', private: 'รถส่วนตัว', boat: 'รถ + เรือ' },
    sec: { train: 'รถไฟ', bus: 'รถทัวร์พร้อมเวลา', classes: 'รถทัวร์ทุกชั้น', minivan: 'รถตู้โดยสาร', shuttle: 'รถรับส่งร่วม', private: 'รถยนต์หรือรถตู้ส่วนตัว', boat: 'รถ + เรือไปเกาะ', via: 'ต่อรถที่กรุงเทพฯ' },
    note: {
      train: 'ตารางเดินรถของการรถไฟแห่งประเทศไทย ค่าโดยสารแต่ละชั้นคำนวณจากระยะทาง',
      bus: 'เวลาและราคาตามที่บริษัทประกาศ โปรดตรวจสอบก่อนเดินทาง',
      classes: { frequent: 'มีรถประมาณทุก 30-60 นาที ตั้งแต่เช้าถึงเย็น', daily: 'มีหลายเที่ยวต่อวัน ทั้งรอบเช้าและรอบเย็น', night: 'ส่วนใหญ่ออกตอนเย็นและวิ่งข้ามคืน มีรอบเช้าบ้าง' },
      classesFrom: (t) => ` จากกรุงเทพฯ ออกที่${t}`,
      minivan: 'รถตู้ 13-15 ที่นั่ง ออกเมื่อคนเต็ม เร็วและถูก แต่ที่วางกระเป๋าใหญ่มีน้อย',
      shuttle: 'รถตู้หรือรถบัสร่วม รับจากโรงแรม (หรือจุดนัด) ส่งถึงโรงแรม ควรจองล่วงหน้า 1 วัน',
      private: 'รถพร้อมคนขับสำหรับคุณเท่านั้น ออกได้ทุกเวลา รับส่งถึงที่ ปกติรวมค่าทางด่วนและน้ำมัน',
      boat: 'ตั๋วเดียว รวมรถไปท่าเรือและเรือไปเกาะ',
    },
    cls: { seat3: 'ชั้น 3', seat2fan: 'ชั้น 2 พัดลม', seat2ac: 'ชั้น 2 แอร์', sleep2: 'นอนชั้น 2', sleep1: 'นอนชั้น 1', bus2: 'ป.2', bus1: 'ป.1', vip32: 'VIP 32 / Gold', vip24: 'VIP 24 / First' },
    clsHelp: { bus2: 'รถแอร์ จอดรายทาง', bus1: 'รถแอร์ จอดน้อย มีห้องน้ำ', vip32: 'ที่นั่งกว้าง มีขนมและน้ำ', vip24: 'แถวละ 3 ที่นั่ง เอนเกือบราบ' },
    vehicle: { car: 'รถเก๋ง', suv: 'SUV', van: 'รถตู้' }, seats: { car: 'ไม่เกิน 3 คน', suv: 'ไม่เกิน 4 คน', van: 'ไม่เกิน 8 คน' },
    types: { 'Special Exp.': 'ด่วนพิเศษ', Express: 'ด่วน', Rapid: 'เร็ว', Ordinary: 'ธรรมดา', Excursion: 'รถไฟนำเที่ยวสุดสัปดาห์' },
    days: (d) => dayText(d, 'th'), anyDay: 'ทุกวัน จองเวลาไหนก็ได้', holidays: 'และวันหยุดนักขัตฤกษ์บางวัน',
    trainNo: (n) => `ขบวน ${n}`, night: 'รถไฟกลางคืน', overnight: 'ข้ามคืน', direct: 'ตรง',
    baht: (n) => `${n.toLocaleString('th')} บาท`, range: (a, b) => (a === b ? `${a.toLocaleString('th')} บาท` : `${a.toLocaleString('th')}–${b.toLocaleString('th')} บาท`),
    about: 'ประมาณ', perPerson: 'ต่อคน', perCar: 'ต่อคัน', anyTime: 'ทุกเวลา', leaves: 'ออกเมื่อคนเต็ม',
    stops: (n) => `ทุกสถานี (${n})`, book: 'จองตั๋ว D-Ticket', bookBus: 'จองกับ บขส.', source: 'แหล่งข้อมูล',
    busFirst: (a, b, d) => `นั่งรถทัวร์จาก${a}ไป${b}ก่อน ประมาณ ${d}`,
    busThen: (a, b, d) => `แล้วต่อรถทัวร์จาก${a}ไป${b} ประมาณ ${d}`,
    reverse: 'มีเที่ยวกลับด้วย โปรดสอบถามเวลากับบริษัท',
    viaBangkok: (a, b, d) => `ไม่มีรถตรง นั่งรถเข้ากรุงเทพฯ (${a}) แล้วต่ออีกเที่ยว (${b}) รวมประมาณ ${d} ไม่รวมเวลาต่อรถ`,
    city: 'ทั้งสองที่อยู่ในกรุงเทพฯ และปริมณฑล รถไฟฟ้าสายสีแดง สีม่วง และรถเมล์จะเร็วกว่า',
    none: 'ยังไม่มีข้อมูลสำหรับเส้นทางนี้ ลองที่ใกล้เคียง',
    sponsored: 'จากเว็บของเรา',
    mbOut: (p) => `จะไป${p}?`, mbOutText: 'Metro Buddy หาเส้นทาง BTS MRT และแอร์พอร์ตลิงก์ที่เร็วที่สุดจากทุกที่ในกรุงเทพฯ เช่น สยาม หรือเทอร์มินอล 21',
    mbIn: (p) => `ถึง${p}แล้ว?`, mbInText: 'Metro Buddy บอกเส้นทาง BTS และ MRT ต่อไปโรงแรม พร้อมค่าโดยสารและเวลาเดิน',
    mbCta: 'เปิด Metro Buddy',
    kfTitle: (n, p) => `คาเฟ่ ${n} ร้านใน<em>${p}</em>`, kfTitleFew: (p) => `คาเฟ่ใน<em>${p}</em>`,
    kfText: 'Kafé Thailand จับคู่คาเฟ่ให้ตรงกับอารมณ์ของคุณ ตั้งแต่มุมทำงานเงียบ ๆ ถึงสวนและริมน้ำ',
    kfCta: 'หาคาเฟ่', kfCtaNear: 'คาเฟ่ใกล้คุณ',
    stTitle: (n, place) => `โรงแรม ${n.toLocaleString('th')} แห่งใน${place}`, stText: 'วิวแม่น้ำ สวน หรือทะเล สระว่ายน้ำ และงบประมาณ Stay Thailand ช่วยหาห้องที่ใช่สำหรับทริปนี้', stCta: 'หาโรงแรม', stShort: 'โรงแรมตามวิว สระว่ายน้ำ ชั้น และงบ',
    footNote: 'เวลารถไฟจากตารางเดินรถของการรถไฟแห่งประเทศไทย รถทัวร์ รถตู้ และเรือที่ระบุชื่อ แสดงเวลาและราคาตามที่บริษัทประกาศ ราคาที่ระบุ "ประมาณ" คำนวณจากระยะทาง โปรดตรวจสอบก่อนเดินทาง',
    family: 'เว็บอื่นของเรา', mbShort: 'เส้นทาง BTS MRT ARL ในกรุงเทพฯ', kfShort: 'คาเฟ่สำหรับทุกอารมณ์ ทั่วไทย',
    ideaNote: { 'bangkok|chiang-mai': 'รถไฟนอนหรือรถ VIP', 'bangkok|chonburi': 'รถทุกชั่วโมง', 'bangkok|prachuap-khiri-khan': 'รถตู้ รถทัวร์ หรือรถไฟ', 'bangkok|surat-thani': 'รถ + เรือไปเกาะสมุย', 'bangkok|phuket': 'รถ VIP ข้ามคืน', 'bangkok|krabi': 'รถทัวร์ หรือรถไฟ + รถ', 'bangkok|kanchanaburi': 'รถไฟข้ามแม่น้ำแคว', 'chiang-mai|chiang-rai': 'กรีนบัสทั้งวัน', 'bangkok|ayutthaya': 'รถไฟหรือรถตู้ 1-2 ชั่วโมง', 'bangkok|nakhon-ratchasima': 'เขาใหญ่และโคราช', 'bangkok|songkhla': 'รถไฟนอนไปหาดใหญ่', 'bangkok|mae-hong-son': 'ไปปายผ่านเชียงใหม่' },
  },
};
const IDEAS = [['bangkok', 'chiang-mai', 'train'], ['bangkok', 'surat-thani', 'boat'], ['bangkok', 'chonburi', 'bus'], ['bangkok', 'prachuap-khiri-khan', 'minivan'], ['bangkok', 'phuket', 'bus'], ['bangkok', 'kanchanaburi', 'train'], ['chiang-mai', 'chiang-rai', 'bus'], ['bangkok', 'ayutthaya', 'train'], ['bangkok', 'krabi', 'bus'], ['bangkok', 'nakhon-ratchasima', 'private'], ['bangkok', 'songkhla', 'train'], ['bangkok', 'mae-hong-son', 'minivan']];

let lang = 'en';
let data = null;
let byId = new Map();
let mode = 'all';
const picked = { from: null, to: null };
const pickedLabel = { from: null, to: null };
const BASE_TITLE = document.title;
const pickedPoint = { from: null, to: null }; // {lat, lng} of that town, beach or island
let PLACES = []; // [name_en, name_th, province id, lat, lng, kind] from data/places.json // "Bang Saen" when the place is inside a province
const t = (k) => STR[lang][k];
const pname = (p) => (lang === 'th' ? p.name_th : p.name_en);
const sname = (n) => (lang === 'th' && data.stations[n]?.th) || n;
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9฀-๿]+/g, ' ').trim();
function store(k, v) { try { localStorage.setItem(`thaitrips.${k}`, JSON.stringify(v)); } catch { /* private mode */ } }
function load(k, d) { try { const v = localStorage.getItem(`thaitrips.${k}`); return v ? JSON.parse(v) : d; } catch { return d; } }

init();

async function init() {
  lang = load('lang', null) || ((navigator.language || '').toLowerCase().startsWith('th') ? 'th' : 'en');
  try { data = await (await fetch('/data/trips.json')).json(); } catch { $('#status').textContent = 'Could not load the timetable. Please reload.'; return; }
  byId = new Map(data.provinces.map((p) => [p.id, p]));
  fetch('/data/places.json').then((r) => r.json()).then((rows) => {
    PLACES = rows.map((r) => ({ en: r[0], th: r[1], id: r[2], lat: r[3], lng: r[4], kind: r[5], fen: fold(r[0] || ''), fth: fold(r[1] || '') }));
  }).catch(() => {});
  applyLang();
  for (const end of ['from', 'to']) setupPlace(end);
  $('#trip-form').addEventListener('submit', (e) => { e.preventDefault(); go(); });
  $('#swap').addEventListener('click', () => { [picked.from, picked.to] = [picked.to, picked.from]; [pickedLabel.from, pickedLabel.to] = [pickedLabel.to, pickedLabel.from]; [pickedPoint.from, pickedPoint.to] = [pickedPoint.to, pickedPoint.from]; showPicked(); if (picked.from && picked.to) go(); });
  $('#popular').addEventListener('click', (e) => { const b = e.target.closest('[data-pair]'); if (!b) return; [picked.from, picked.to] = b.dataset.pair.split('|'); pickedLabel.from = null; pickedLabel.to = null; pickedPoint.from = null; pickedPoint.to = null; showPicked(); hideResult(); $('.go').focus(); $('.search').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); });
  $('#lang-toggle').addEventListener('click', () => { lang = lang === 'en' ? 'th' : 'en'; store('lang', lang); applyLang(); showPicked(); if (!$('#result').hidden) render(); });
  $('#result').addEventListener('click', (e) => { const b = e.target.closest('[data-mode]'); if (!b) return; mode = b.dataset.mode; render(); });
  window.addEventListener('hashchange', readHash);
  if (!readHash()) { picked.from = 'bangkok'; showPicked(); }
}

function applyLang() {
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach((n) => { const v = t(n.dataset.i18n); if (typeof v === 'string') n.textContent = v; });
  $$('[data-i18n-ph]').forEach((n) => { n.placeholder = t(n.dataset.i18nPh); });
  $$('[data-i18n-aria]').forEach((n) => n.setAttribute('aria-label', t(n.dataset.i18nAria)));
  $('#lang-toggle').textContent = t('langSwitch');
  $('#lang-toggle').lang = lang === 'en' ? 'th' : 'en';
  $('#popular').innerHTML = IDEAS.map(([a, b, m]) => {
    const ph = PHOTOS[b];
    return `<li><button class="idea" type="button" data-pair="${a}|${b}" ${cvar(m)}>
      <span class="idea__img">${ph ? `<img src="${esc(ph.src)}" alt="${esc(ph.place)}" loading="lazy" width="480" height="300">` : ''}<span class="idea__mode">${ICON[m]}${esc(t('mode')[m])}</span></span>
      <span class="idea__text"><b>${esc(short(byId.get(a)))} → ${esc(short(byId.get(b)))}</b><span>${esc(t('ideaNote')[`${a}|${b}`] || '')}</span></span>
    </button></li>`;
  }).join('');
  const hero = PHOTOS.hero;
  $('.hero__credit').textContent = t('photoBy')(hero.place, hero.author, hero.license);
  const m = data.meta;
  $('#sources').innerHTML = [m.trainsSource, m.faresSource, m.busSource].filter(Boolean).map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a></li>`).join('');
}
// "Prachuap Khiri Khan (Hua Hin)" -> "Hua Hin" for compact labels
const short = (p) => (lang === 'th' ? p.name_th : (p.name_en.match(/\(([^)]+)\)/)?.[1] || p.name_en));

/* ---------- Place search ---------- */

function searchPlaces(q) {
  const f = fold(q);
  const hits = [];
  for (const p of data.provinces) {
    const names = [p.name_en, p.name_th, ...(ALIASES[p.id] || [])];
    let best = 0; let via = '';
    for (const n of names) {
      const fn = fold(n);
      if (!f) { best = 1; break; }
      const score = fn === f ? 100 : fn.startsWith(f) ? 80 : fn.split(' ').some((w) => w.startsWith(f)) ? 60 : fn.includes(f) ? 40 : 0;
      if (score > best) { best = score; via = n !== p.name_en && n !== p.name_th ? n : ''; }
    }
    if (best) hits.push({ p, score: best, via });
  }
  if (!f) return hits.filter(({ p }) => IDEAS.some(([a, b]) => a === p.id || b === p.id)).slice(0, 10);
  // Every district, town, island and beach
  const score = (fn) => (!fn ? 0 : fn === f ? 95 : fn.startsWith(f) ? 75 : fn.split(' ').some((w) => w.startsWith(f)) ? 55 : f.length > 3 && fn.includes(f) ? 35 : 0);
  if (f.length >= 2) {
    for (const pl of PLACES) {
      const sc = Math.max(score(pl.fen), score(pl.fth)) + (pl.kind === 't' ? 3 : pl.kind === 'i' || pl.kind === 'b' ? 2 : 0);
      if (sc < 35) continue;
      const p = byId.get(pl.id);
      const name = (lang === 'th' ? pl.th || pl.en : pl.en || pl.th);
      if (!p || fold(name) === fold(pname(p))) continue;
      hits.push({ p, score: sc, via: name, area: t('kind')[pl.kind], point: { lat: pl.lat, lng: pl.lng } });
    }
  }
  // A shortcut name (Bang Saen, Pattaya…) takes the exact spot when the list has it
  for (const h of hits) {
    if (h.point || !h.via) continue;
    const fv = fold(h.via);
    const pl = PLACES.find((x) => x.id === h.p.id && (x.fen === fv || x.fth === fv || x.fen === `${fv} beach`));
    if (pl) h.point = { lat: pl.lat, lng: pl.lng };
  }
  const seen = new Set();
  return hits.sort((a, b) => b.score - a.score || pname(a.p).localeCompare(pname(b.p)))
    .filter((h) => { const k = `${fold(h.via || '')}|${h.p.id}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .slice(0, 10);
}

// Any other place in Thailand: ask OpenStreetMap (Nominatim) and use the
// province it is in. Results are cached; requests wait for a typing pause.
const PROV_KEY = (name) => name.toLowerCase().replace(/\(.*?\)/g, '').replace(/province|changwat/g, '').replace(/[^a-z]/g, '');
const EXTRA_KEYS = { phranakhonsiayutthaya: 'ayutthaya', krungthepmahanakhon: 'bangkok', bangkokmetropolis: 'bangkok' };
let provByKey = null;
function provinceFromName(name) {
  if (!name) return null;
  if (!provByKey) {
    provByKey = { ...EXTRA_KEYS };
    for (const p of data.provinces) { provByKey[PROV_KEY(p.name_en)] = p.id; provByKey[p.id.replace(/-/g, '')] = p.id; }
  }
  return provByKey[PROV_KEY(name)] || null;
}
const mapCache = new Map();
async function searchMap(q) {
  const key = fold(q);
  if (mapCache.has(key)) return mapCache.get(key);
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=th&addressdetails=1&namedetails=1&limit=8&accept-language=en&q=${encodeURIComponent(q)}`;
  const rows = await (await fetch(url)).json();
  const out = [];
  for (const r of rows) {
    const a = r.address || {};
    const id = provinceFromName(a.province) || provinceFromName(a.state) || provinceFromName(a.city) || (a['ISO3166-2-lvl4'] === 'TH-10' ? 'bangkok' : null);
    if (!id) continue;
    const nd = r.namedetails || {};
    const label = (lang === 'th' ? nd['name:th'] || nd.name : nd['name:en'] || r.name || nd.name) || r.display_name.split(',')[0];
    const area = [a.town || a.city_district || a.suburb || a.county || a.municipality].filter(Boolean)[0];
    if (out.some((h) => h.via === label && h.p.id === id)) continue;
    out.push({ p: byId.get(id), via: label, area: area && area !== label ? area : '', map: true, point: { lat: +r.lat, lng: +r.lon } });
  }
  mapCache.set(key, out);
  return out;
}

function setupPlace(end) {
  const input = $(`#${end}-input`);
  const list = $(`#${end}-list`);
  const clear = $(`[data-clear="${end}"]`);
  let active = -1;
  let hits = [];
  let timer = 0;
  let asked = '';
  const row = ({ p, via, area, map }, i) => `<li role="option" id="${end}-opt-${i}" data-i="${i}" aria-selected="${i === active}"><b>${esc(via || pname(p))}</b><small>${esc(via ? `${area ? `${area}, ` : ''}${pname(p)}` : regionName(p.region))}${map ? ' ·  🗺' : ''}</small></li>`;
  const draw = (searching) => {
    active = hits.length ? Math.max(0, Math.min(active, hits.length - 1)) : -1;
    list.innerHTML = hits.length ? hits.map(row).join('') + (searching ? `<li class="empty">${esc(t('searchingMap'))}</li>` : '')
      : `<li class="empty">${esc(searching ? t('searchingMap') : t('noMatch'))}</li>`;
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    input.setAttribute('aria-activedescendant', active >= 0 ? `${end}-opt-${active}` : '');
  };
  const open = () => {
    const q = input.value.trim();
    hits = searchPlaces(q);
    active = 0;
    clearTimeout(timer);
    // Few good matches from our own list: also look the place up on the map
    const strong = hits.filter((h) => h.score >= 60).length;
    if (q.length >= 3 && strong < 2) {
      draw(true);
      asked = q;
      timer = setTimeout(async () => {
        try {
          const found = await searchMap(q);
          if (asked !== q || input.value.trim() !== q) return;
          const seen = new Set(hits.map((h) => `${h.via || ''}|${h.p.id}`));
          hits = [...hits.filter((h) => h.score >= 60), ...found.filter((h) => !seen.has(`${h.via}|${h.p.id}`)), ...hits.filter((h) => h.score < 60)].slice(0, 10);
          draw(false);
        } catch { draw(false); }
      }, 450);
    } else draw(false);
  };
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); };
  const choose = (h) => {
    picked[end] = h.p.id;
    pickedLabel[end] = h.via && h.via !== pname(h.p) ? h.via : null;
    pickedPoint[end] = pickedLabel[end] && h.point ? h.point : null;
    showPicked();
    close();
    if (end === 'from' && !picked.to) $('#to-input').focus();
    else if (picked.from && picked.to) $('.go').focus();
  };
  const move = (d) => {
    if (!hits.length) return;
    active = (active + d + hits.length) % hits.length;
    $$('li[data-i]', list).forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
    input.setAttribute('aria-activedescendant', `${end}-opt-${active}`);
    $(`#${end}-opt-${active}`)?.scrollIntoView({ block: 'nearest' });
  };
  input.addEventListener('focus', () => { input.select(); open(); });
  input.addEventListener('input', () => { hideResult(); picked[end] = null; pickedLabel[end] = null; pickedPoint[end] = null; clear.hidden = !input.value; open(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) open(); else move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter' && !list.hidden && hits[active]) { e.preventDefault(); choose(hits[active]); }
    else if (e.key === 'Escape') close();
  });
  input.addEventListener('blur', () => setTimeout(() => {
    close();
    if (!picked[end] && input.value && hits[0]) choose(hits[0]);
  }, 180));
  list.addEventListener('mousedown', (e) => { const li = e.target.closest('[data-i]'); if (li) { e.preventDefault(); choose(hits[+li.dataset.i]); } });
  clear.addEventListener('click', () => { picked[end] = null; pickedLabel[end] = null; pickedPoint[end] = null; input.value = ''; clear.hidden = true; input.focus(); });
}
const REGIONS = {
  en: { central: 'Central', north: 'North', northeast: 'Northeast (Isan)', east: 'East', west: 'West', south: 'South' },
  th: { central: 'ภาคกลาง', north: 'ภาคเหนือ', northeast: 'ภาคอีสาน', east: 'ภาคตะวันออก', west: 'ภาคตะวันตก', south: 'ภาคใต้' },
};
const regionName = (r) => REGIONS[lang][r] || r;

function hideResult() {
  const r = $('#result');
  if (r.hidden) return;
  r.hidden = true;
  if (location.hash) history.replaceState(null, '', location.pathname);
  document.title = BASE_TITLE;
}

function showPicked() {
  for (const end of ['from', 'to']) {
    const p = picked[end] && byId.get(picked[end]);
    $(`#${end}-input`).value = p ? (pickedLabel[end] ? `${pickedLabel[end]}, ${short(p)}` : pname(p)) : '';
    $(`[data-clear="${end}"]`).hidden = !p;
  }
}

function go() {
  if (!picked.from || !picked.to) { $('#status').textContent = t('pickBoth'); return; }
  if (picked.from === picked.to && !pickedPoint.from && !pickedPoint.to) { $('#status').textContent = t('same'); return; }
  $('#status').textContent = '';
  const hash = `#from=${picked.from}&to=${picked.to}${pickedLabel.from ? `&fn=${encodeURIComponent(pickedLabel.from)}` : ''}${pickedLabel.to ? `&tn=${encodeURIComponent(pickedLabel.to)}` : ''}${pickedPoint.from ? `&fp=${pickedPoint.from.lat.toFixed(4)},${pickedPoint.from.lng.toFixed(4)}` : ''}${pickedPoint.to ? `&tp=${pickedPoint.to.lat.toFixed(4)},${pickedPoint.to.lng.toFixed(4)}` : ''}`;
  if (location.hash !== hash) history.replaceState(null, '', hash);
  mode = 'all';
  render();
  $('#result').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

function readHash() {
  const q = new URLSearchParams(location.hash.slice(1));
  const a = q.get('from'); const b = q.get('to');
  pickedLabel.from = q.get('fn'); pickedLabel.to = q.get('tn');
  const pt = (v) => { const [la, ln] = (v || '').split(',').map(Number); return Number.isFinite(la) && Number.isFinite(ln) ? { lat: la, lng: ln } : null; };
  pickedPoint.from = pt(q.get('fp')); pickedPoint.to = pt(q.get('tp'));
  if (a && b && byId.has(a) && byId.has(b)) { picked.from = a; picked.to = b; showPicked(); render(); return true; }
  // Only a start (links from Metro Buddy): fill it in and ask where to
  if (a && byId.has(a)) { picked.from = a; picked.to = b && byId.has(b) ? b : null; showPicked(); return true; }
  if (b && byId.has(b)) { picked.to = b; picked.from = picked.from || 'bangkok'; showPicked(); return true; }
  return false;
}

/* ---------- Results ---------- */

const about = (s) => `<span class="about">${esc(t('about'))}</span>${s}`;

function render() {
  const res = plan(data, picked.from, picked.to, { from: pickedPoint.from, to: pickedPoint.to });
  const box = $('#result');
  box.hidden = false;
  if (!res) { box.innerHTML = `<p class="note">${esc(t('none'))}</p>`; return; }
  const { road } = res;
  const trains = res.options.filter((o) => o.kind === 'train' || o.kind === 'train+bus');
  const via = res.options.find((o) => o.kind === 'via-bangkok');
  const city = res.options.some((o) => o.kind === 'city');
  const svc = (m) => road.services.filter((s) => s.mode === m);
  const counts = {
    train: trains.length,
    bus: svc('bus').length + road.buses.length + (via ? 1 : 0),
    minivan: svc('minivan').length + (road.minivan ? 1 : 0),
    shuttle: svc('shuttle').length + (road.shuttle ? 1 : 0),
    private: svc('private').length + (road.private ? 3 : 0),
    boat: svc('boat').length,
  };
  if (mode !== 'all' && !counts[mode]) mode = 'all';
  const show = (m) => (mode === 'all' || mode === m) && counts[m] > 0;

  const sections = [];
  if (show('boat')) sections.push(section('boat', t('sec').boat, t('note').boat, `<ul class="stack">${svc('boat').map(seaCard).join('')}</ul>`));
  if (show('train')) sections.push(section('train', t('sec').train, t('note').train, `<ul class="stack">${trains.map((o) => trainCard(o, res)).join('')}</ul>`));
  if (show('bus')) {
    if (svc('bus').length) sections.push(section('bus', t('sec').bus, t('note').bus, board(svc('bus'))));
    if (road.buses.length) {
      const term = road.terminal && TERMINAL[lang][road.terminal];
      const note = t('note').classes[road.pattern] + (term ? t('note').classesFrom(term) : '');
      const tiles = road.buses.map((b) => tile('bus', t('cls')[b.cls], t('clsHelp')[b.cls], b.minutes, about(esc(t('baht')(b.amount))))).join('');
      sections.push(section('bus', t('sec').classes, note, `<div class="tiles">${tiles}</div><p style="margin:12px 0 0"><a class="btn" href="https://www.transport.co.th/" rel="noopener" target="_blank">${esc(t('bookBus'))}</a></p>`));
    }
    if (via) sections.push(section('bus', t('sec').via, '', `<p class="via">${esc(t('viaBangkok')(fmtDur(via.first.minutes), fmtDur(via.second.minutes), fmtDur(via.minutes)))}</p>`));
  }
  if (show('minivan')) {
    const est = road.minivan ? tile('minivan', t('mode').minivan, t('leaves'), road.minivan.minutes, about(esc(t('baht')(road.minivan.amount)))) : '';
    sections.push(section('minivan', t('sec').minivan, t('note').minivan, `${svc('minivan').length ? board(svc('minivan')) : ''}${est ? `<div class="tiles" style="margin-top:12px">${est}</div>` : ''}`));
  }
  if (show('shuttle')) {
    const est = road.shuttle ? tile('shuttle', t('mode').shuttle, t('note').shuttle.split('.')[0], road.shuttle.minutes, about(esc(t('baht')(road.shuttle.amount)))) : '';
    sections.push(section('shuttle', t('sec').shuttle, t('note').shuttle, `${svc('shuttle').length ? board(svc('shuttle')) : ''}${est ? `<div class="tiles" style="margin-top:12px">${est}</div>` : ''}`));
  }
  if (show('private')) {
    const p = road.private;
    const tiles = p ? ['car', 'suv', 'van'].map((v) => tile('private', t('vehicle')[v], t('seats')[v], p.minutes, `${about(esc(t('baht')(p[v])))}`, false, t('perCar'))).join('') : '';
    sections.push(section('private', t('sec').private, t('note').private, `${svc('private').length ? board(svc('private')) : ''}${tiles ? `<div class="tiles" style="margin-top:12px">${tiles}</div>` : ''}`));
  }

  // Our other sites, placed between the results like small ads
  const metro = metroAd(res, trains);
  const kafe = kafeAd(res.to);
  if (metro) sections.splice(Math.min(1, sections.length), 0, metro);
  if (kafe) sections.splice(Math.min(metro ? 3 : 2, sections.length), 0, kafe);
  const stay = stayAd(res.to);
  if (stay) sections.push(stay);

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const tabs = `<ul class="tabs" role="list">${[['all', t('all'), total], ...MODES.filter((m) => counts[m]).map((m) => [m, t('mode')[m], counts[m]])]
    .map(([k, l, n]) => `<li><button type="button" data-mode="${k}" aria-pressed="${mode === k}" ${k !== 'all' ? cvar(k) : ''}>${k !== 'all' ? ICON[k] : ''}${esc(l)} <span class="count">${n}</span></button></li>`).join('')}</ul>`;

  box.innerHTML = `
    ${banner(res)}
    ${city ? `<p class="note">${esc(t('city'))}</p>` : ''}
    ${mode === 'all' ? bestRow(res, trains) : ''}
    ${tabs}
    ${sections.join('') || `<p class="note">${esc(t('none'))}</p>`}`;
  document.title = `${pickedLabel.from || short(res.from)} → ${pickedLabel.to || short(res.to)} · Thai Trips`;
}

function banner(res) {
  const ph = PHOTOS[res.to.id];
  const fromName = pickedLabel.from || short(res.from);
  const toName = pickedLabel.to || short(res.to);
  const inside = [pickedLabel.from && t('inside')(pickedLabel.from, pname(res.from)), pickedLabel.to && t('inside')(pickedLabel.to, pname(res.to)), (pickedLabel.from || pickedLabel.to) && t('insideNote')].filter(Boolean).join(' ');
  const text = `<div class="banner__text"><h2>${esc(fromName)}<span class="arrow">→</span>${esc(toName)}</h2><p>${esc(t('head')(res.road.km))}${inside ? `<br><small>${esc(inside)}</small>` : ''}</p></div>`;
  if (!ph) return `<div class="banner banner--plain">${text}</div>`;
  return `<div class="banner"><img src="${esc(ph.src)}" alt="${esc(ph.place)}"><a class="banner__credit" href="${esc(ph.page)}" rel="noopener" target="_blank">${esc(t('photoBy')(ph.place, ph.author, ph.license))}</a>${text}</div>`;
}

const TERMINAL = {
  en: { mochit: 'Mo Chit 2', ekkamai: 'Ekkamai (Eastern terminal)', south: 'Sai Tai Mai (Southern terminal)' },
  th: { mochit: 'หมอชิต 2', ekkamai: 'เอกมัย (ขนส่งตะวันออก)', south: 'สายใต้ใหม่' },
};

function section(m, title, note, body) {
  return `<section class="section" ${cvar(m)}><div class="section__head"><span class="section__icon">${ICON[m]}</span><h3>${esc(title)}</h3></div>${note ? `<p class="section__note">${esc(note)}</p>` : ''}${body}</section>`;
}

function trainCard(o, res) {
  const { leg } = o;
  const tr = leg.train;
  const stops = tr.stops.map(([n, m]) => `<li class="${n === leg.from || n === leg.to ? 'on' : ''}">${fmtTime(m)} ${esc(sname(n))}</li>`).join('');
  const extra = [
    o.busBefore && t('busFirst')(short(res.from), sname(leg.from), fmtDur(o.busBefore.minutes)),
    o.busAfter && t('busThen')(sname(leg.to), short(res.to), fmtDur(o.busAfter.minutes)),
  ].filter(Boolean);
  const fares = o.fares.map((f) => `<div class="fare"><span>${esc(t('cls')[f.cls])}</span><b>${about(esc(t('baht')(f.amount + o.extraFare)))}</b></div>`).join('');
  return `<li class="ticket" ${cvar('train')}>
    <div class="ticket__main">
      <div class="ticket__top"><span class="tag" ${cvar('train')}>${esc(o.overnight ? t('night') : t('types')[tr.type] || tr.type)}</span><span class="ticket__name">${esc(t('trainNo')(tr.no))}</span>${dayChip(tr.days, tr.type === 'Excursion' ? t('holidays') : '')}</div>
      <div class="leg">
        <div class="leg__end"><b>${fmtTime(leg.dep)}</b><span>${esc(sname(leg.from))}</span></div>
        <div class="leg__line"><span>${esc(fmtDur(o.minutes))}</span></div>
        <div class="leg__end"><b>${fmtTime(leg.arr)}${nextDay(leg) ? '<sup>+1</sup>' : ''}</b><span>${esc(sname(leg.to))}</span></div>
      </div>
      ${extra.length ? `<p class="ticket__extra">${extra.map(esc).join(' ')}</p>` : ''}
      <details><summary>${esc(t('stops')(tr.stops.length))}</summary><ol class="stops">${stops}</ol></details>
    </div>
    <div class="ticket__stub">${fares}<a class="btn" href="https://dticket.railway.co.th/" rel="noopener" target="_blank">${esc(t('book'))}</a></div>
  </li>`;
}

function board(list) {
  return `<div class="board">${list.map((s) => {
    let host = ''; try { host = new URL(s.source).hostname.replace(/^www\./, ''); } catch { /* bad url */ }
    const times = s.times.length ? s.times.map((x) => `<li>${esc(x)}</li>`).join('') : `<li class="text">${esc(s.reversed ? t('reverse') : s.when || t('anyTime'))}</li>`;
    const extra = s.times.length && s.when ? `<li class="text">${esc(s.when)}</li>` : '';
    return `<div class="board__row">
      <div class="board__op"><b>${esc(s.operator)}</b><span>${esc(s.cls)}</span>${dayChip(s.days)}</div>
      <ul class="board__times">${times}${extra}</ul>
      <div class="board__dur">${esc(fmtDur(s.minutes))}</div>
      <div class="board__price"><b>${esc(t('range')(s.low, s.high))}</b><small>${esc(s.mode === 'private' ? t('perCar') : t('perPerson'))}</small></div>
      <div class="board__stops">${esc(s.fromStop)} → ${esc(s.toStop)} · <span class="board__src">${esc(t('source'))}: <a href="${esc(s.source)}" rel="noopener" target="_blank">${esc(host)}</a></span></div>
    </div>`;
  }).join('')}</div>`;
}

function seaCard(s) {
  let host = ''; try { host = new URL(s.source).hostname.replace(/^www\./, ''); } catch { /* bad url */ }
  const times = s.times.length ? `<ul class="board__times">${s.times.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(t('reverse'))}</p>`;
  return `<li class="sea"><div><b>${esc(s.cls)}</b><p>${esc(s.operator)} · ${esc(s.fromStop)} → ${esc(s.toStop)} · ${esc(fmtDur(s.minutes))}</p>${dayChip(s.days)}${times}</div>
    <div class="sea__price"><b>${esc(t('range')(s.low, s.high))}</b><small>${esc(t('perPerson'))}</small></div>
    <span class="src">${esc(t('source'))}: <a href="${esc(s.source)}" rel="noopener" target="_blank">${esc(host)}</a></span></li>`;
}

function tile(m, name, desc, minutes, priceHtml, highlight = false, per = t('perPerson')) {
  const when = m === 'private' ? `<span class="days">${CAL}${esc(t('anyDay'))}</span>` : dayChip('Daily');
  return `<div class="tile${highlight ? ' tile--best' : ''}" ${cvar(m)}>
    <div class="tile__name">${ICON[m]}${esc(name)}</div>
    <p class="tile__desc">${esc(desc)}</p>
    ${when}
    <div class="tile__nums"><span>${esc(fmtDur(minutes))}</span><b>${priceHtml}</b></div>
    <p class="tile__per">${esc(per)}</p>
  </div>`;
}

/* The three highlight cards: fastest, cheapest and most comfortable public option */
function bestRow(res, trains) {
  const { road } = res;
  const c = [];
  for (const o of trains) {
    const cheapest = Math.min(...o.fares.map((f) => f.amount)) + o.extraFare;
    const top = o.fares.find((f) => f.cls === 'sleep1') || o.fares.find((f) => f.cls === 'sleep2');
    const comfy = top?.cls === 'sleep1' ? 5 : top ? 4.5 : 2;
    const label = `${t('trainNo')(o.leg.train.no)}${o.overnight ? ` (${t('overnight')})` : ''}`;
    c.push({ m: 'train', label, minutes: o.minutes, price: cheapest, comfy, est: true,
      comfyLabel: top ? `${label}, ${t('cls')[top.cls]}` : label, comfyPrice: top ? top.amount + o.extraFare : cheapest });
  }
  for (const s of road.services) {
    if (s.mode === 'private') continue;
    const comfy = /VIP 24|First/i.test(s.cls) ? 4 : /VIP|Gold/i.test(s.cls) ? 3 : s.mode === 'shuttle' ? 2.5 : 2;
    c.push({ m: s.mode, label: `${s.operator}, ${s.cls.split(/[,(]/)[0].trim()}`, minutes: s.minutes, price: s.low, comfy });
  }
  for (const b of road.buses) c.push({ m: 'bus', label: `${t('mode').bus} ${t('cls')[b.cls]}`, minutes: b.minutes, price: b.amount, comfy: { bus2: 1, bus1: 2, vip32: 3, vip24: 4 }[b.cls], est: true });
  if (road.minivan) c.push({ m: 'minivan', label: t('mode').minivan, minutes: road.minivan.minutes, price: road.minivan.amount, comfy: 1, est: true });
  if (road.shuttle) c.push({ m: 'shuttle', label: t('mode').shuttle, minutes: road.shuttle.minutes, price: road.shuttle.amount, comfy: 2.5, est: true });
  if (!c.length) return '';
  const fast = [...c].sort((a, b) => a.minutes - b.minutes)[0];
  const cheap = [...c].sort((a, b) => a.price - b.price || a.minutes - b.minutes)[0];
  const comfy = [...c].sort((a, b) => b.comfy - a.comfy || a.minutes - b.minutes)[0];
  const card = (key, x, label = x.label, price = x.price) => `<div class="best__card" ${cvar(x.m)}><span class="best__label">${esc(t('best')[key])}</span><span class="best__what">${ICON[x.m]}${esc(label)}</span><span class="best__nums">${esc(fmtDur(x.minutes))} <span>·</span> ${x.est ? about(esc(t('baht')(price))) : esc(t('baht')(price))}</span></div>`;
  return `<div class="best">${card('fast', fast)}${card('cheap', cheap)}${card('comfy', comfy, comfy.comfyLabel || comfy.label, comfy.comfyPrice ?? comfy.price)}</div>`;
}

/* ---------- Ads for Metro Buddy and Kafé Thailand ---------- */

function metroAd(res, trains) {
  const fromBkk = BKK_AREA.has(res.from.id);
  const toBkk = BKK_AREA.has(res.to.id);
  if (fromBkk === toBkk) return '';
  // The Bangkok end of the trip: a station of the first train, or the bus terminal
  const other = fromBkk ? res.to : res.from;
  const train = trains.find((o) => o.leg && METRO_PLACE[fromBkk ? o.leg.from : o.leg.to]);
  const key = train ? (fromBkk ? train.leg.from : train.leg.to) : other.terminal && METRO_PLACE[other.terminal] ? other.terminal : null;
  if (!key) return '';
  const name = TERMINAL[lang][key] || sname(key);
  const href = `${METRO}/#${fromBkk ? 'to' : 'from'}=${METRO_PLACE[key]}`;
  return `<aside class="ad ad--metro" aria-label="Metro Buddy">
    <span class="ad__badge">${esc(t('sponsored'))}</span>
    <span class="ad__logo"><svg viewBox="0 0 34 34" aria-hidden="true"><rect x="6" y="5" width="22" height="20" rx="6" fill="#0F1B33"/><rect x="10" y="9" width="14" height="7" rx="2" fill="#7AB800"/><circle cx="12" cy="20" r="1.8" fill="#7AB800"/><circle cx="22" cy="20" r="1.8" fill="#7AB800"/><path d="M11 30l3-5M23 30l-3-5" stroke="#0F1B33" stroke-width="2.4" stroke-linecap="round"/></svg></span>
    <div><h3>${esc(fromBkk ? t('mbOut')(name) : t('mbIn')(name))}</h3><p>${esc(fromBkk ? t('mbOutText') : t('mbInText'))}</p>
      <div class="ad__lines" aria-hidden="true"><i style="background:#7AC143"></i><i style="background:#007A33"></i><i style="background:#1E4F9C"></i><i style="background:#8E4A9E"></i><i style="background:#D7263D"></i></div></div>
    <a class="ad__cta" href="${href}">${esc(t('mbCta'))}</a>
  </aside>`;
}

function stayAd(p) {
  const n = STAY_COUNT[p.id];
  if (!n) return '';
  const href = `${STAY}/#p=${p.id}`;
  return `<aside class="ad ad--stay" aria-label="Stay Thailand">
    <span class="ad__badge">${esc(t('sponsored'))}</span>
    <span class="ad__logo" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M6 8h18a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H6z" fill="#E4C27A"/><circle cx="12" cy="20" r="3.2" fill="#1D2340"/><path d="M30 20h7" stroke="#E4C27A" stroke-width="3" stroke-linecap="round"/></svg></span>
    <div><h3>${esc(t('stTitle')(n, short(p)))}</h3><p>${esc(t('stText'))}</p></div>
    <a class="ad__cta" href="${href}">${esc(t('stCta'))}</a>
  </aside>`;
}

function kafeAd(p) {
  const info = data.cafes?.[p.id];
  if (!info || !info.picks.length) return '';
  const name = short(p);
  const href = `${KAFE}/${info.zone ? `#z=${info.zone}` : ''}`;
  const picks = info.picks.slice(0, 4).map(([n, area, , , url]) => `<li><a href="${esc(url)}" rel="noopener" target="_blank"><b>${esc(n)}</b><span>${esc(area)}</span></a></li>`).join('');
  const title = info.n >= 10 ? t('kfTitle')(info.n, esc(name)) : t('kfTitleFew')(esc(name));
  return `<aside class="ad ad--kafe" aria-label="Kafé Thailand">
    <span class="ad__badge">${esc(t('sponsored'))}</span>
    <span class="ad__logo" aria-hidden="true">K</span>
    <div><h3>${title}</h3><p>${esc(t('kfText'))}</p></div>
    <a class="ad__cta" href="${href}">${esc(BKK_AREA.has(p.id) ? t('kfCtaNear') : t('kfCta'))}</a>
    <ul class="ad__cafes">${picks}</ul>
  </aside>`;
}
