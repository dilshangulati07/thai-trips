// node tests/run.mjs - checks the planner against the data.
import { readFileSync } from 'node:fs';
import { plan, busClasses, minivan, privateCar } from '../js/plan.js';

const data = JSON.parse(readFileSync(new URL('../data/trips.json', import.meta.url), 'utf8'));
let pass = 0; let fail = 0;
const check = (name, ok) => { if (ok) pass += 1; else { fail += 1; console.log(`  FAIL ${name}`); } };

check('77 provinces', data.provinces.length === 77);
check('every province can be planned from Bangkok', data.provinces.filter((p) => p.id !== 'bangkok').every((p) => plan(data, 'bangkok', p.id)));
check('every province has a private car price from Bangkok', data.provinces.filter((p) => p.id !== 'bangkok').every((p) => plan(data, 'bangkok', p.id).road.private));
const cm = plan(data, 'bangkok', 'chiang-mai');
check('Bangkok-Chiang Mai has trains', cm.options.filter((o) => o.kind === 'train').length >= 4);
check('Bangkok-Chiang Mai has named buses', cm.road.services.filter((s) => s.mode === 'bus').length >= 5);
check('Bangkok-Chiang Mai has 4 bus classes, cheapest first', cm.road.buses.length === 4 && cm.road.buses[0].amount < cm.road.buses[3].amount);
check('VIP 24 estimate is near the real ~950-1,016 baht', cm.road.buses[3].amount > 850 && cm.road.buses[3].amount < 1150);
check('no minivan for 696 km', !cm.road.minivan);
const hh = plan(data, 'bangkok', 'prachuap-khiri-khan');
check('Bangkok-Hua Hin has a minivan estimate and a named minivan', hh.road.minivan && hh.road.services.some((s) => s.mode === 'minivan'));
check('Bangkok-Hua Hin has a shuttle estimate', hh.road.shuttle);
const back = plan(data, 'chiang-mai', 'bangkok');
check('services that run both ways show the other way', back.road.services.some((s) => s.operator === 'Nakhonchai Air' && s.reversed));
const sm = plan(data, 'bangkok', 'surat-thani');
check('Bangkok-Surat Thani has 3 bus + boat tickets', sm.road.services.filter((s) => s.mode === 'boat').length === 3);
check('Pattaya-Hua Hin has the Roong Reuang bus', plan(data, 'chonburi', 'prachuap-khiri-khan').road.services.some((s) => s.operator === 'Roong Reuang Coach'));
check('minivans for short and middle trips only', minivan(15) === null && minivan(30).amount > 0 && minivan(400) === null && minivan(200).amount > 0);
check('private car about 3,000 for 300 km', privateCar(300).car >= 2800 && privateCar(300).car <= 3300);
check('bus fares never under 60', busClasses(20).every((b) => b.amount >= 60));
check('city provinces skip intercity buses', plan(data, 'bangkok', 'nonthaburi').road.buses.length === 0);
check('every service has a source link', data.services.every((s) => /^https:\/\//.test(s.source)));
check('far pairs go via Bangkok', plan(data, 'phuket', 'chiang-rai').options.some((o) => o.kind === 'via-bangkok'));

check('Bang Saen to Cha-am goes round the gulf', plan(data, 'chonburi', 'phetchaburi', { from: { lat: 13.2667, lng: 100.9333 }, to: { lat: 12.7997, lng: 99.9669 } }).road.km > 200);

console.log(`${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
