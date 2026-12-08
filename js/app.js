// app.js - Thai Trips: the page around plan.js.
import { plan, fmtTime, fmtDur, nextDay, straightKm } from './plan.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const METRO = 'https://metro-buddy.pages.dev';
const KAFE = 'https://kafe-thailand.pages.dev';
// Where to go on Metro Buddy to reach each Bangkok terminal or station
const METRO_TO = {
  mochit: `${METRO}/#to=pt:13.81240,100.54800,Mo%20Chit%202%20Bus%20Terminal`,
  ekkamai: `${METRO}/#to=ekkamai`,
  south: `${METRO}/#to=pt:13.78340,100.42710,Southern%20Bus%20Terminal`,
  'Bangkok (Krung Thep Aphiwat)': `${METRO}/#to=krung-thep-aphiwat`,
  'Bangkok (Hua Lamphong)': `${METRO}/#to=hua-lamphong`,
  'Don Mueang': `${METRO}/#to=don-mueang`,
};
const MODES = ['train', 'bus', 'minivan', 'shuttle', 'private', 'boat'];
const COLOR = { train: 'var(--rail)', bus: 'var(--bus)', minivan: 'var(--van)', shuttle: 'var(--shuttle)', private: 'var(--private)', boat: 'var(--boat)' };

const STR = {
  en: {
    navTrips: 'Trips', navMetro: 'Bangkok metro', navKafe: 'Kafé Thailand', sitesLabel: 'Our sites', langSwitch: 'ภาษาไทย', swap: 'Swap from and to',
    title: 'Every way across Thailand',
    lead: 'Pick two of the 77 provinces. See the trains with their times, every bus class from 2nd class to VIP 24, minivans, shared shuttles, private cars, and bus + boat tickets to the islands, with prices.',
    from: 'From', to: 'To', go: 'Show every way', popular: 'Popular trips', pickTwo: 'Pick two different provinces.',
    regions: { central: 'Bangkok and central', north: 'North', northeast: 'Northeast (Isan)', east: 'East', west: 'West', south: 'South' },
    sum: (road, straight) => `about ${road} km by road, ${straight} km in a straight line`,
    all: 'All',
    mode: { train: 'Train', bus: 'Bus', minivan: 'Minivan', shuttle: 'Shuttle', private: 'Private car', boat: 'Bus + boat' },
    groups: {
      train: 'Trains', bus: 'Buses with times', busClasses: 'Every bus class', minivan: 'Minivan (rot tu)', shuttle: 'Shared shuttle, hotel pick-up', private: 'Private car or van', boat: 'Bus + boat to the islands', via: 'Via Bangkok',
    },
    notes: {
      train: 'State Railway of Thailand timetable. Fares per class are worked out from the rail distance.',
      busClasses: { frequent: 'Buses run often, about every 30 to 60 minutes from early morning to evening.', daily: 'Several buses a day, in the morning and the evening.', night: 'Most buses leave in the evening and run overnight; a few leave in the morning.' },
      busFrom: (t) => `From Bangkok they leave from ${t}.`,
      minivan: 'Vans with 13 to 15 seats. They leave when full, about every 30 to 60 minutes in the daytime. Little room for big bags.',
      shuttle: 'A shared van or coach that picks you up at your hotel (or a fixed point) and drops you at your hotel. Book a day ahead.',
      private: 'A car or van with a driver, just for you. Leave any time, door to door. Tolls and fuel are usually included.',
      boat: 'One ticket for the bus to the pier and the boat to the island.',
    },
    classes: {
      seat3: '3rd class seat', seat2fan: '2nd class seat, fan', seat2ac: '2nd class seat, air-con', sleep2: '2nd class sleeper', sleep1: '1st class sleeper',
      bus2: '2nd class (ป.2)', bus1: '1st class / Express (ป.1)', vip32: 'VIP 32 / Gold class', vip24: 'VIP 24 / First class',
    },
    classHelp: {
      bus2: 'Air-con bus with 40+ seats that stops along the way. Cheapest and slowest.',
      bus1: 'Air-con, about 40 seats, few stops. The usual choice; toilet on board.',
      vip32: 'Fewer, wider seats that lean back further, often a snack and water.',
      vip24: 'Three seats a row that almost lie flat. Best for overnight trips.',
    },
    car: 'Car, up to 3 people', suv: 'SUV, up to 4 people', van: 'Van, up to 8 people',
    types: { 'Special Exp.': 'Special Express', Express: 'Express', Rapid: 'Rapid', Ordinary: 'Ordinary' },
    trainNo: (n) => `Train ${n}`, night: 'Night train', overnight: 'Best overnight', time: 'Time',
    about: 'about', anyTime: 'Any time', baht: (n) => `฿${n.toLocaleString('en')}`, range: (a, b) => (a === b ? `฿${a.toLocaleString('en')}` : `฿${a.toLocaleString('en')}–${b.toLocaleString('en')}`),
    perPerson: 'per person', perCar: 'per vehicle',
    stops: (n) => `All ${n} stops`, bookTrain: 'Book on SRT D-Ticket', bookBus: 'Transport Co. (BKS)', source: 'Source',
    busThen: (from, to, d) => `Then a bus from ${from} to ${to}, about ${d}.`,
    busFirst: (from, to, d) => `First a bus from ${from} to ${to}, about ${d}.`,
    reverse: 'Also runs this way; times differ, check with the operator.',
    viaBangkok: (a, b, d) => `No direct link. Take a bus to Bangkok (${a}), then on to the next (${b}). About ${d} in all, plus the change.`,
    cityNote: 'This is inside greater Bangkok: the Red and Purple lines and city buses are quicker.',
    openMetro: 'Plan it on Metro Buddy', howTo: (t) => `How to get to ${t}`,
    cafesTitle: (p) => `Cafés to try in ${p}`, cafesIntro: 'Picked by Kafé Thailand. Tap one for Google Maps.', cafesLink: (p) => `More cafés in ${p} on Kafé Thailand`, cafesNone: (p) => `Kafé Thailand has no cafés for ${p} yet.`,
    none: 'Nothing found for this pair. Try a nearby province.',
    aboutTitle: 'Where the numbers come from',
    aboutTrains: 'Train times are the State Railway of Thailand timetable. Long-distance trains leave Bangkok from Krung Thep Aphiwat (Bang Sue); the Kanchanaburi line leaves from Thon Buri and the eastern line from Hua Lamphong.',
    aboutFares: 'Named buses, vans and boats show the operator\'s times and the prices on the linked page. Prices marked "about" are worked out from the road distance and checked against those. Check before you travel.',
    classTitle: 'Bus classes, in plain words', termTitle: 'Bangkok bus terminals',
    terminals: {
      mochit: ['Mo Chit 2 (Chatuchak)', 'North and Northeast, plus Sa Kaeo and Prachinburi. About 2 km from BTS Mo Chit: take a taxi or bus.'],
      ekkamai: ['Eastern (Ekkamai)', 'Pattaya, Rayong, Chanthaburi, Trat. Next to BTS Ekkamai.'],
      south: ['Southern (Sai Tai Mai)', 'West and South: Kanchanaburi, Hua Hin, Phuket, Krabi, Hat Yai. In Taling Chan: take a taxi.'],
    },
    termShort: { mochit: 'Mo Chit 2', ekkamai: 'Ekkamai', south: 'Sai Tai Mai (Southern terminal)' },
    footMetro: 'Metro Buddy: Bangkok BTS, MRT and ARL routes', footKafe: 'Kafé Thailand: cafés for every mood',
  },
  th: {
    navTrips: 'เที่ยวต่างจังหวัด', navMetro: 'รถไฟฟ้ากรุงเทพ', navKafe: 'Kafé Thailand', sitesLabel: 'เว็บของเรา', langSwitch: 'English', swap: 'สลับต้นทางและปลายทาง',
    title: 'ทุกวิธีเดินทางทั่วไทย',
    lead: 'เลือก 2 จังหวัดจาก 77 จังหวัด ดูรถไฟพร้อมเวลา รถทัวร์ทุกชั้นตั้งแต่ ป.2 ถึง VIP 24 รถตู้ รถรับส่งร่วม รถส่วนตัว และตั๋วรถ + เรือไปเกาะ พร้อมราคา',
    from: 'ต้นทาง', to: 'ปลายทาง', go: 'ดูทุกวิธีเดินทาง', popular: 'เส้นทางยอดนิยม', pickTwo: 'เลือก 2 จังหวัดที่ต่างกัน',
    regions: { central: 'กรุงเทพฯ และภาคกลาง', north: 'ภาคเหนือ', northeast: 'ภาคอีสาน', east: 'ภาคตะวันออก', west: 'ภาคตะวันตก', south: 'ภาคใต้' },
    sum: (road, straight) => `ทางถนนประมาณ ${road} กม. เส้นตรง ${straight} กม.`,
    all: 'ทั้งหมด',
    mode: { train: 'รถไฟ', bus: 'รถทัวร์', minivan: 'รถตู้', shuttle: 'รถรับส่ง', private: 'รถส่วนตัว', boat: 'รถ + เรือ' },
    groups: {
      train: 'รถไฟ', bus: 'รถทัวร์พร้อมเวลา', busClasses: 'รถทัวร์ทุกชั้น', minivan: 'รถตู้โดยสาร', shuttle: 'รถรับส่งร่วม รับถึงโรงแรม', private: 'รถยนต์หรือรถตู้ส่วนตัว', boat: 'รถ + เรือไปเกาะ', via: 'ผ่านกรุงเทพฯ',
    },
    notes: {
      train: 'ตารางเดินรถของการรถไฟแห่งประเทศไทย ค่าโดยสารแต่ละชั้นคำนวณจากระยะทาง',
      busClasses: { frequent: 'มีรถบ่อย ประมาณทุก 30-60 นาที ตั้งแต่เช้าถึงเย็น', daily: 'มีหลายเที่ยวต่อวัน ทั้งรอบเช้าและรอบเย็น', night: 'ส่วนใหญ่ออกตอนเย็นและวิ่งข้ามคืน มีรอบเช้าบ้าง' },
      busFrom: (t) => `จากกรุงเทพฯ ออกที่${t}`,
      minivan: 'รถตู้ 13-15 ที่นั่ง ออกเมื่อคนเต็ม ประมาณทุก 30-60 นาทีช่วงกลางวัน ที่วางกระเป๋าใหญ่มีน้อย',
      shuttle: 'รถตู้หรือรถบัสร่วม รับที่โรงแรม (หรือจุดนัด) และส่งถึงโรงแรม ควรจองล่วงหน้า 1 วัน',
      private: 'รถพร้อมคนขับสำหรับคุณเท่านั้น ออกได้ทุกเวลา รับส่งถึงที่ ปกติรวมค่าทางด่วนและน้ำมัน',
      boat: 'ตั๋วเดียว รวมรถไปท่าเรือและเรือไปเกาะ',
    },
    classes: {
      seat3: 'ชั้น 3', seat2fan: 'ชั้น 2 นั่ง พัดลม', seat2ac: 'ชั้น 2 นั่ง ปรับอากาศ', sleep2: 'ตู้นอนชั้น 2', sleep1: 'ตู้นอนชั้น 1',
      bus2: 'รถ ป.2', bus1: 'รถ ป.1 / ด่วน', vip32: 'VIP 32 / Gold class', vip24: 'VIP 24 / First class',
    },
    classHelp: {
      bus2: 'รถแอร์ 40 ที่นั่งขึ้นไป จอดรายทาง ถูกที่สุดและช้าที่สุด',
      bus1: 'รถแอร์ประมาณ 40 ที่นั่ง จอดน้อย มีห้องน้ำ เป็นตัวเลือกปกติ',
      vip32: 'ที่นั่งน้อยลง กว้างขึ้น เอนได้มากขึ้น มักมีขนมและน้ำ',
      vip24: 'แถวละ 3 ที่นั่ง เอนเกือบราบ เหมาะกับการเดินทางข้ามคืน',
    },
    car: 'รถเก๋ง ไม่เกิน 3 คน', suv: 'SUV ไม่เกิน 4 คน', van: 'รถตู้ ไม่เกิน 8 คน',
    types: { 'Special Exp.': 'ด่วนพิเศษ', Express: 'ด่วน', Rapid: 'เร็ว', Ordinary: 'ธรรมดา' },
    trainNo: (n) => `ขบวน ${n}`, night: 'รถไฟกลางคืน', overnight: 'เหมาะกับรอบกลางคืน', time: 'เวลา',
    about: 'ประมาณ', anyTime: 'ทุกเวลา', baht: (n) => `${n.toLocaleString('th')} บาท`, range: (a, b) => (a === b ? `${a.toLocaleString('th')} บาท` : `${a.toLocaleString('th')}–${b.toLocaleString('th')} บาท`),
    perPerson: 'ต่อคน', perCar: 'ต่อคัน',
    stops: (n) => `ทุกสถานี (${n})`, bookTrain: 'จองตั๋ว รฟท. (D-Ticket)', bookBus: 'บขส.', source: 'แหล่งข้อมูล',
    busThen: (from, to, d) => `แล้วต่อรถทัวร์จาก${from}ไป${to} ประมาณ ${d}`,
    busFirst: (from, to, d) => `นั่งรถทัวร์จาก${from}ไป${to}ก่อน ประมาณ ${d}`,
    reverse: 'มีเที่ยวกลับด้วย เวลาต่างกัน โปรดสอบถามผู้ให้บริการ',
    viaBangkok: (a, b, d) => `ไม่มีรถตรง นั่งรถทัวร์เข้ากรุงเทพฯ (${a}) แล้วต่อรถอีกเที่ยว (${b}) รวมประมาณ ${d} ไม่รวมเวลาต่อรถ`,
    cityNote: 'อยู่ในเขตกรุงเทพฯ และปริมณฑล รถไฟฟ้าสายสีแดง สีม่วง และรถเมล์จะเร็วกว่า',
    openMetro: 'วางแผนบน Metro Buddy', howTo: (t) => `วิธีไป${t}`,
    cafesTitle: (p) => `คาเฟ่น่าไปใน${p}`, cafesIntro: 'คัดโดย Kafé Thailand แตะเพื่อเปิด Google Maps', cafesLink: (p) => `ดูคาเฟ่ใน${p}เพิ่มเติมบน Kafé Thailand`, cafesNone: (p) => `Kafé Thailand ยังไม่มีคาเฟ่ใน${p}`,
    none: 'ไม่พบการเดินทางสำหรับเส้นทางนี้ ลองจังหวัดใกล้เคียง',
    aboutTitle: 'ข้อมูลมาจากไหน',
    aboutTrains: 'เวลารถไฟมาจากตารางเดินรถของการรถไฟแห่งประเทศไทย รถไฟทางไกลออกจากสถานีกลางกรุงเทพอภิวัฒน์ (บางซื่อ) สายกาญจนบุรีออกจากสถานีธนบุรี และสายตะวันออกออกจากหัวลำโพง',
    aboutFares: 'รถทัวร์ รถตู้ และเรือที่ระบุชื่อ แสดงเวลาและราคาตามหน้าที่ลิงก์ไว้ ราคาที่ระบุ "ประมาณ" คำนวณจากระยะทางถนน โปรดตรวจสอบก่อนเดินทาง',
    classTitle: 'รถทัวร์แต่ละชั้นต่างกันอย่างไร', termTitle: 'สถานีขนส่งในกรุงเทพฯ',
    terminals: {
      mochit: ['หมอชิต 2 (จตุจักร)', 'ภาคเหนือ ภาคอีสาน สระแก้ว ปราจีนบุรี ห่าง BTS หมอชิตประมาณ 2 กม. นั่งแท็กซี่หรือรถเมล์'],
      ekkamai: ['เอกมัย (ตะวันออก)', 'พัทยา ระยอง จันทบุรี ตราด ติด BTS เอกมัย'],
      south: ['สายใต้ใหม่', 'ภาคตะวันตกและภาคใต้ เช่น กาญจนบุรี หัวหิน ภูเก็ต กระบี่ หาดใหญ่ อยู่ตลิ่งชัน นั่งแท็กซี่'],
    },
    termShort: { mochit: 'หมอชิต 2', ekkamai: 'เอกมัย', south: 'สายใต้ใหม่' },
    footMetro: 'Metro Buddy: เส้นทาง BTS MRT ARL ในกรุงเทพฯ', footKafe: 'Kafé Thailand: คาเฟ่สำหรับทุกอารมณ์',
  },
};

const POPULAR = [
  ['bangkok', 'chiang-mai'], ['bangkok', 'chonburi'], ['bangkok', 'prachuap-khiri-khan'], ['bangkok', 'surat-thani'],
  ['bangkok', 'phuket'], ['bangkok', 'krabi'], ['bangkok', 'kanchanaburi'], ['chiang-mai', 'chiang-rai'],
  ['chonburi', 'prachuap-khiri-khan'], ['bangkok', 'khon-kaen'], ['bangkok', 'songkhla'], ['bangkok', 'nong-khai'],
];

let lang = 'en';
let data = null;
let mode = 'all';
const t = (k) => STR[lang][k];
const pname = (p) => (lang === 'th' ? p.name_th : p.name_en);
const sname = (n) => (lang === 'th' && data.stations[n]?.th) || n;

function store(key, value) { try { localStorage.setItem(`thaitrips.${key}`, JSON.stringify(value)); } catch { /* private mode */ } }
function load(key, fallback) { try { const v = localStorage.getItem(`thaitrips.${key}`); return v ? JSON.parse(v) : fallback; } catch { return fallback; } }

init();

async function init() {
  lang = load('lang', null) || ((navigator.language || '').toLowerCase().startsWith('th') ? 'th' : 'en');
  try {
    data = await (await fetch('/data/trips.json')).json();
  } catch {
    $('#status').textContent = 'Could not load the timetable. Please reload.';
    return;
  }
  applyLang();
  $('#trip-form').addEventListener('submit', (e) => { e.preventDefault(); go(); });
  $('#swap').addEventListener('click', () => { const a = $('#from').value; $('#from').value = $('#to').value; $('#to').value = a; go(); });
  $('#popular').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pair]');
    if (!b) return;
    const [a, c] = b.dataset.pair.split('|');
    $('#from').value = a; $('#to').value = c; go();
  });
  $('#lang-toggle').addEventListener('click', () => { lang = lang === 'en' ? 'th' : 'en'; store('lang', lang); applyLang(); if (!$('#result').hidden) render(); });
  $('#result').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mode]');
    if (!b) return;
    mode = b.dataset.mode;
    render();
  });
  window.addEventListener('hashchange', readHash);
  readHash();
}

function applyLang() {
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach((n) => { const v = t(n.dataset.i18n); if (typeof v === 'string') n.textContent = v; });
  $$('[data-i18n-aria]').forEach((n) => n.setAttribute('aria-label', t(n.dataset.i18nAria)));
  $('#lang-toggle').textContent = t('langSwitch');
  $('#lang-toggle').lang = lang === 'en' ? 'th' : 'en';
  const keep = [$('#from').value || 'bangkok', $('#to').value || 'chiang-mai'];
  for (const [i, sel] of [$('#from'), $('#to')].entries()) {
    sel.innerHTML = Object.keys(STR.en.regions).map((r) => `<optgroup label="${esc(t('regions')[r])}">${
      data.provinces.filter((p) => p.region === r).sort((a, b) => (a.id === 'bangkok' ? -1 : b.id === 'bangkok' ? 1 : pname(a).localeCompare(pname(b), lang)))
        .map((p) => `<option value="${p.id}">${esc(pname(p))}</option>`).join('')}</optgroup>`).join('');
    sel.value = keep[i];
  }
  const byId = new Map(data.provinces.map((p) => [p.id, p]));
  $('#popular').innerHTML = POPULAR.map(([a, b]) => `<li><button type="button" data-pair="${a}|${b}">${esc(pname(byId.get(a)))} → ${esc(pname(byId.get(b)))}</button></li>`).join('');
  $('#terminals').innerHTML = Object.entries(t('terminals')).map(([k, [name, text]]) => `<li><b>${esc(name)}</b>${esc(text)} <a href="${METRO_TO[k]}">${esc(t('howTo')(name))}</a></li>`).join('');
  $('#class-guide').innerHTML = ['bus2', 'bus1', 'vip32', 'vip24'].map((c) => `<dt>${esc(t('classes')[c])}</dt><dd>${esc(t('classHelp')[c])}</dd>`).join('');
  const m = data.meta;
  $('#sources').innerHTML = [m.trainsSource, m.faresSource, m.busSource].filter(Boolean).map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a></li>`).join('');
}

function go() {
  const from = $('#from').value;
  const to = $('#to').value;
  if (!from || !to || from === to) { $('#status').textContent = t('pickTwo'); return; }
  $('#status').textContent = '';
  const hash = `#from=${from}&to=${to}`;
  if (location.hash !== hash) history.replaceState(null, '', hash);
  mode = 'all';
  render();
  $('#result').scrollIntoView({ block: 'start' });
}

function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (p.get('from') && p.get('to')) {
    $('#from').value = p.get('from');
    $('#to').value = p.get('to');
    if ($('#from').value && $('#to').value) render();
  }
}

/* ---------- Cards ---------- */

const about = (s) => `<small>${esc(t('about'))}</small> ${s}`;
const style = (m) => `style="--c:${COLOR[m]}"`;

function trainCard(o) {
  const { leg } = o;
  const tr = leg.train;
  const plus = nextDay(leg);
  const stops = tr.stops.map(([n, m]) => `<li class="${n === leg.from || n === leg.to ? 'on' : ''}">${fmtTime(m)} ${esc(sname(n))}</li>`).join('');
  const busNote = (b, first) => {
    if (!b) return '';
    const st = sname(first ? leg.from : leg.to);
    return `<p class="opt__meta">${esc(first ? t('busFirst')(pname(o.fromP), st, fmtDur(b.minutes)) : t('busThen')(st, pname(o.toP), fmtDur(b.minutes)))}</p>`;
  };
  const fares = o.fares.map((f) => `<li><span>${esc(t('classes')[f.cls])}</span><b>${about(esc(t('baht')(f.amount + o.extraFare)))}</b></li>`).join('');
  const metro = METRO_TO[leg.from] ? `<a class="btn" href="${METRO_TO[leg.from]}">${esc(t('howTo')(sname(leg.from)))}</a>` : '';
  return `<li class="opt" ${style('train')}>
    <div class="opt__time"><div class="opt__clock">${fmtTime(leg.dep)} → ${fmtTime(leg.arr)}${plus ? '<sup>+1</sup>' : ''}</div><div class="opt__dur">${esc(fmtDur(o.minutes))}</div></div>
    <div class="opt__what">
      <div class="opt__name"><span class="tag" ${style('train')}>${esc(o.overnight ? t('night') : t('mode').train)}</span>${esc(t('trainNo')(tr.no))} · ${esc(t('types')[tr.type] || tr.type)}</div>
      <p class="opt__meta">${esc(sname(leg.from))} → ${esc(sname(leg.to))}</p>
      ${busNote(o.busBefore, true)}${busNote(o.busAfter, false)}
    </div>
    <ul class="fares">${fares}</ul>
    <details><summary>${esc(t('stops')(tr.stops.length))}</summary><ol class="stops">${stops}</ol></details>
    <div class="opt__more"><a class="btn" href="https://dticket.railway.co.th/" rel="noopener" target="_blank">${esc(t('bookTrain'))}</a>${metro}</div>
  </li>`;
}

function serviceCard(s) {
  const times = s.times.length ? `<ul class="chips">${s.times.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const when = s.reversed ? t('reverse') : s.when;
  const perWho = s.mode === 'private' ? t('perCar') : t('perPerson');
  let host = '';
  try { host = new URL(s.source).hostname.replace(/^www\./, ''); } catch { /* bad url */ }
  return `<li class="opt" ${style(s.mode)}>
    <div class="opt__time"><div class="opt__clock">${esc(fmtDur(s.minutes))}</div><div class="opt__dur">${esc(s.fromStop)} → ${esc(s.toStop)}</div></div>
    <div class="opt__what">
      <div class="opt__name"><span class="tag" ${style(s.mode)}>${esc(t('mode')[s.mode])}</span>${esc(s.operator)}</div>
      <p class="opt__meta">${esc(s.cls)}${when ? ` · ${esc(when)}` : ''}</p>
      ${times}
    </div>
    <div class="opt__price"><b>${esc(t('range')(s.low, s.high))}</b><small>${esc(perWho)}</small></div>
    <div class="opt__more"><span class="src">${esc(t('source'))}: <a href="${esc(s.source)}" rel="noopener" target="_blank">${esc(host)}</a></span></div>
  </li>`;
}

function estimateCard(m, name, minutes, priceHtml, note) {
  return `<li class="opt" ${style(m)}>
    <div class="opt__time"><div class="opt__clock">${esc(fmtDur(minutes))}</div><div class="opt__dur">${esc(t('about'))}</div></div>
    <div class="opt__what"><div class="opt__name"><span class="tag" ${style(m)}>${esc(t('mode')[m])}</span>${esc(name)}</div><p class="opt__meta">${esc(note)}</p></div>
    <div class="opt__price">${priceHtml}</div>
  </li>`;
}

const group = (m, key, body, note = '') => `<section class="group" ${style(m)}><h3 class="group__title">${esc(t('groups')[key])}</h3>${note ? `<p class="group__note">${note}</p>` : ''}${body}</section>`;

/* ---------- Results ---------- */

function render() {
  const res = plan(data, $('#from').value, $('#to').value);
  const box = $('#result-inner');
  $('#result').hidden = false;
  if (!res) { box.innerHTML = `<p class="group__note">${esc(t('pickTwo'))}</p>`; return; }
  for (const o of res.options) { o.fromP = res.from; o.toP = res.to; }
  const { road } = res;
  const trains = res.options.filter((o) => o.kind === 'train' || o.kind === 'train+bus');
  const via = res.options.find((o) => o.kind === 'via-bangkok');
  const city = res.options.some((o) => o.kind === 'city') || res.city;
  const svc = (m) => road.services.filter((s) => s.mode === m);
  const counts = {
    train: trains.length,
    bus: svc('bus').length + (road.buses.length ? 1 : 0) + (via ? 1 : 0),
    minivan: svc('minivan').length + (road.minivan ? 1 : 0),
    shuttle: svc('shuttle').length + (road.shuttle ? 1 : 0),
    private: svc('private').length + (road.private ? 1 : 0),
    boat: svc('boat').length,
  };
  const show = (m) => (mode === 'all' || mode === m) && counts[m] > 0;
  const parts = [];

  if (city) parts.push(`<p class="group__note">${esc(t('cityNote'))} <a href="${METRO}/">${esc(t('openMetro'))}</a></p>`);

  if (show('boat')) parts.push(group('boat', 'boat', `<ol class="list">${svc('boat').map(serviceCard).join('')}</ol>`, esc(t('notes').boat)));
  if (show('train')) parts.push(group('train', 'train', `<ol class="list">${trains.map(trainCard).join('')}</ol>`, esc(t('notes').train)));

  if (show('bus')) {
    if (svc('bus').length) parts.push(group('bus', 'bus', `<ol class="list">${svc('bus').map(serviceCard).join('')}</ol>`));
    if (road.buses.length) {
      const term = road.terminal && t('termShort')[road.terminal];
      const note = esc(t('notes').busClasses[road.pattern]) + (term ? ` ${esc(t('notes').busFrom(term))} <a href="${METRO_TO[road.terminal]}">${esc(t('howTo')(term))}</a>` : '');
      const rows = road.buses.map((b) => `<tr><td>${esc(t('classes')[b.cls])}<small>${esc(t('classHelp')[b.cls])}</small></td><td>${about(esc(t('baht')(b.amount)))}</td><td>${esc(fmtDur(b.minutes))}</td><td>${b.cls === 'vip24' && road.pattern !== 'frequent' ? esc(t('overnight')) : ''}</td></tr>`).join('');
      parts.push(group('bus', 'busClasses', `<table class="table"><thead><tr><th></th><th>${esc(t('perPerson'))}</th><th>${esc(t('time'))}</th><th></th></tr></thead><tbody>${rows}</tbody></table>
        <p class="group__note" style="margin-top:8px"><a class="btn" href="https://www.transport.co.th/" rel="noopener" target="_blank">${esc(t('bookBus'))}</a></p>`, note));
    }
    if (via) {
      parts.push(group('bus', 'via', `<p class="group__note">${esc(t('viaBangkok')(fmtDur(via.first.minutes), fmtDur(via.second.minutes), fmtDur(via.minutes)))}</p>`));
    }
  }

  if (show('minivan')) {
    const est = road.minivan ? estimateCard('minivan', t('mode').minivan, road.minivan.minutes, `<b>${about(esc(t('baht')(road.minivan.amount)))}</b><small>${esc(t('perPerson'))}</small>`, t('notes').minivan) : '';
    parts.push(group('minivan', 'minivan', `<ol class="list">${svc('minivan').map(serviceCard).join('')}${est}</ol>`));
  }
  if (show('shuttle')) {
    const est = road.shuttle ? estimateCard('shuttle', t('mode').shuttle, road.shuttle.minutes, `<b>${about(esc(t('baht')(road.shuttle.amount)))}</b><small>${esc(t('perPerson'))}</small>`, t('notes').shuttle) : '';
    parts.push(group('shuttle', 'shuttle', `<ol class="list">${svc('shuttle').map(serviceCard).join('')}${est}</ol>`));
  }
  if (show('private')) {
    const p = road.private;
    const est = p ? estimateCard('private', t('mode').private, p.minutes,
      `<ul class="fares"><li><span>${esc(t('car'))}</span><b>${about(esc(t('baht')(p.car)))}</b></li><li><span>${esc(t('suv'))}</span><b>${esc(t('baht')(p.suv))}</b></li><li><span>${esc(t('van'))}</span><b>${esc(t('baht')(p.van))}</b></li></ul>`,
      t('notes').private) : '';
    parts.push(group('private', 'private', `<ol class="list">${svc('private').map(serviceCard).join('')}${est}</ol>`));
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const tabs = `<ul class="modes" role="list">${[['all', t('all'), total], ...MODES.filter((m) => counts[m]).map((m) => [m, t('mode')[m], counts[m]])]
    .map(([k, l, n]) => `<li><button type="button" data-mode="${k}" aria-pressed="${mode === k}" ${k !== 'all' ? style(k) : ''}>${k !== 'all' ? '<span class="dot"></span>' : ''}${esc(l)} (${n})</button></li>`).join('')}</ul>`;

  box.innerHTML = `
    <div class="sum"><h2>${esc(pname(res.from))} → ${esc(pname(res.to))}</h2><p>${esc(t('sum')(road.km, res.straightKm))}</p></div>
    ${tabs}
    ${parts.join('') || `<p class="group__note">${esc(t('none'))}</p>`}
    ${cafesHtml(res.to)}`;
  document.title = `${pname(res.from)} → ${pname(res.to)} · Thai Trips`;
}

function cafesHtml(p) {
  const info = data.cafes?.[p.id];
  const name = pname(p);
  if (!info) return `<div class="cafes"><h3>${esc(t('cafesTitle')(name))}</h3><p>${esc(t('cafesNone')(name))}</p><a class="btn" href="${KAFE}/">${esc(t('navKafe'))}</a></div>`;
  const picks = info.picks
    .map(([cname, area, lat, lng, url]) => ({ cname, area, url, km: straightKm(p, { lat, lng }) }))
    .sort((a, b) => a.km - b.km).slice(0, 8);
  return `<div class="cafes">
    <h3>${esc(t('cafesTitle')(name))}</h3>
    ${picks.length ? `<p>${esc(t('cafesIntro'))}</p><ul>${picks.map((c) => `<li><a href="${esc(c.url)}" rel="noopener" target="_blank">${esc(c.cname)}</a><span>${esc(c.area)}</span></li>`).join('')}</ul>` : ''}
    <a class="btn" href="${KAFE}/${info.zone ? `#z=${info.zone}` : ''}">${esc(t('cafesLink')(name))}</a>
  </div>`;
}
