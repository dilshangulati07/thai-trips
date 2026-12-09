// plan.js - every way to get from one Thai province to another: trains, buses of
// each class, minivans, shared shuttles, private cars and bus + boat tickets.
// Pure functions (no DOM, no fetch) so the tests can run them in Node.
//
// What it returns, best first:
//   train         a direct SRT train between the two provinces
//   train+bus     a train to the nearest station, then a bus (Phuket, Krabi, Chiang Rai...)
//   bus           an intercity bus (from a Bangkok terminal, or between provinces)
//   via Bangkok   only when nothing direct exists
//
// Times come from the SRT timetable. Fares and bus times are estimates
// worked out from distance and checked against published fares; the UI
// always says "about" for them.

const R = 6371;
// Roads can't cross the Gulf of Thailand: a trip from the east coast (Pattaya,
// Bang Saen) to the west coast (Hua Hin, Cha-am) goes round through Bangkok.
const GULF_TOP = { lat: 13.62, lng: 100.55 };
const eastCoast = (p) => p.lat < 13.5 && p.lng > 100.75;
const westCoast = (p) => p.lat < 13.5 && p.lng < 100.3;
export function roadAround(a, b) {
  if ((eastCoast(a) && westCoast(b)) || (westCoast(a) && eastCoast(b))) {
    return (straightKm(a, GULF_TOP) + straightKm(GULF_TOP, b)) * ROAD_DETOUR;
  }
  return straightKm(a, b) * ROAD_DETOUR;
}

export function straightKm(a, b) {
  const r = (d) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const RAIL_DETOUR = 1.28; // Bangkok-Chiang Mai: 586 km straight, 751 km by rail
const ROAD_DETOUR = 1.25;

/** Road km between two provinces: the highway figure from Bangkok, else an estimate. */
export function roadKm(a, b) {
  if (a.id === 'bangkok') return b.km;
  if (b.id === 'bangkok') return a.km;
  return Math.round(straightKm(a, b) * ROAD_DETOUR);
}

const round5 = (n) => Math.max(5, Math.round(n / 5) * 5);

/**
 * Bus fare and time from road distance. Transport Co. (BKS) 1st-class fares
 * run at about 0.84 baht per km (Bangkok-Nong Khai 614 km = 515 baht,
 * Bangkok-Ubon 649 km = 544, Bangkok-Nan 677 km = 567); VIP 24-seat
 * coaches cost about 30% more.
 */
export function busEstimate(km) {
  const first = round5(km * 0.84);
  return {
    km,
    minutes: Math.round((km / 62 + 0.3) * 60),
    fares: [
      { cls: 'bus1', amount: first },
      { cls: 'busVip', amount: round5(first * 1.3) },
    ],
  };
}

// Baht per rail km by train type and class, from the checked Bangkok-Chiang
// Mai fares (751 km): e.g. train 13, 2nd-class sleeper lower 838, 3rd class 310.
const RATES = {
  'Special Exp.': { day: [['seat2ac', 0.74]], night: [['sleep1', 2.06], ['sleep2', 1.25], ['seat2fan', 0.62], ['seat3', 0.41]] },
  Express: { day: [['seat2ac', 0.57], ['seat3', 0.36]], night: [['sleep2', 1.06], ['seat2ac', 0.57], ['seat3', 0.36]] },
  Rapid: { day: [['seat2fan', 0.52], ['seat3', 0.31]], night: [['sleep2', 1.01], ['seat2fan', 0.52], ['seat3', 0.31]] },
  Ordinary: { day: [['seat3', 0.15]], night: [['seat3', 0.15]] },
  // Weekend excursions: about 120-170 in air-con 2nd class (rail-thailand / SRT)
  Excursion: { day: [['seat2ac', 0.9], ['seat3', 0.42]], night: [['seat2ac', 0.9]] },
};

export function trainFares(type, railKm, overnight) {
  const rates = (RATES[type] || RATES.Rapid)[overnight ? 'night' : 'day'];
  // SRT has minimum fares; short hops never cost less than about 20 baht.
  return rates.map(([cls, rate]) => ({ cls, amount: Math.max(20, round5(railKm * rate)) }));
}

function provinceOfStation(data, name) {
  return data.stations[name]?.province || null;
}

/** Stations a province can be reached from by rail: its own, or the one buses connect to. */
function railAccess(p) {
  if (p.stations.length) return { stations: new Set(p.stations), busKm: 0, via: null };
  if (p.via) return { stations: new Set([p.via.station]), busKm: p.via.km, via: p.via.station };
  return null;
}

/**
 * Every train that calls at one of `fromSet` and later at one of `toSet`.
 * `fromMain` / `toMain` are the stations to prefer when a train calls at
 * several in the same province (Khon Kaen, not Ban Phai).
 */
export function trainsBetween(data, fromSet, toSet, fromMain = null, toMain = null) {
  const out = [];
  for (const t of data.trains) {
    const names = t.stops.map(([n]) => n);
    const fromIdx = names.map((n, i) => (fromSet.has(n) ? i : -1)).filter((i) => i >= 0);
    if (!fromIdx.length) continue;
    const board = names.indexOf(fromMain) >= 0 ? names.indexOf(fromMain) : fromIdx[0];
    const toIdx = names.map((n, i) => (i > board && toSet.has(n) ? i : -1)).filter((i) => i >= 0);
    if (!toIdx.length) continue;
    const main = names.indexOf(toMain);
    const alight = main > board ? main : toIdx[0];
    const [fromName, dep] = t.stops[board];
    const [toName, arr] = t.stops[alight];
    out.push({ train: t, from: fromName, to: toName, dep, arr, minutes: arr - dep });
  }
  return out.sort((a, b) => (a.dep % 1440) - (b.dep % 1440));
}

// A night train: it runs past midnight, or leaves in the evening for a long trip.
const isOvernight = (leg) => Math.floor(leg.dep / 1440) !== Math.floor(leg.arr / 1440)
  || ((leg.dep % 1440) >= 17 * 60 && leg.minutes > 6 * 60);


/* ---------- Road options ----------
   Estimates by class, calibrated on published fares (Dec 2026):
   Bangkok-Chiang Mai (696 km): Express/1st class about 600-690 baht,
   Gold/VIP 32 about 743, VIP 24 about 950-1,016, so per km roughly
   2nd class 0.62, 1st class 0.84, VIP 32 1.05, VIP 24 1.45.
   Minivans: Bangkok-Hua Hin 230 baht for 240 km, Kanchanaburi 120-240 for 130 km.
   Private car: Pattaya-Hua Hin (330 km) about 3,000 baht for a car,
   4,600 for a minivan, so about 500 + 8.5 baht a km. */
export const BUS_CLASSES = [
  { cls: 'bus2', rate: 0.62, speed: 0.85 },
  { cls: 'bus1', rate: 0.84, speed: 1 },
  { cls: 'vip32', rate: 1.05, speed: 1.03 },
  { cls: 'vip24', rate: 1.45, speed: 1.05 },
];
const round10 = (n) => Math.round(n / 10) * 10;
const round100 = (n) => Math.round(n / 100) * 100;

export function busClasses(km) {
  const base = (km / 62 + 0.3) * 60;
  // A small fixed part plus a rate per km: Ekkamai-Pattaya (147 km) is about 137-150 baht
  return BUS_CLASSES.map(({ cls, rate, speed }) => ({ cls, amount: round10(Math.max(60, 25 + km * rate)), minutes: Math.round(base / speed) }));
}

/** How often buses run, from the distance: 'frequent' | 'daily' | 'night' */
export const busPattern = (km) => (km < 250 ? 'frequent' : km < 500 ? 'daily' : 'night');

export function minivan(km) {
  if (km < 20 || km > 350) return null;
  return { amount: round10(Math.max(50, 20 + km * 1.1)), minutes: Math.round((km / 70) * 60 + 30) };
}
export function shuttle(km) {
  if (km < 25 || km > 600) return null;
  return { amount: round10(150 + km * 1.3), minutes: Math.round((km / 65) * 60 + 45) };
}
export function privateCar(km) {
  if (km > 1300) return null;
  const car = round100(500 + km * 8.5);
  return { minutes: Math.round((km / 75) * 60 + 20), car, suv: round100(car * 1.25), van: round100(car * 1.55) };
}

/** Named services for this pair (and ones that run both ways). */
export function servicesFor(data, fromId, toId) {
  return (data.services || [])
    .filter((s) => (s.from === fromId && s.to === toId) || (s.both && s.from === toId && s.to === fromId))
    .map((s) => (s.from === fromId ? s : { ...s, from: fromId, to: toId, fromStop: s.toStop, toStop: s.fromStop, times: [], when: 'reverse', reversed: true }));
}

/** Main entry. Returns { from, to, options: [...] } or null for unknown provinces.
 *  points: optional { from: {lat, lng}, to: {lat, lng} } for a town or beach
 *  inside the province; road distances, buses, vans and cars use it. */
export function plan(data, fromId, toId, points = {}) {
  const byId = new Map(data.provinces.map((p) => [p.id, p]));
  const from = byId.get(fromId);
  const to = byId.get(toId);
  if (!from || !to) return null;
  const exact = points.from || points.to;
  if (from === to && !exact) return null;
  if (from === to) return localPlan(data, from, points);

  const straight = straightKm(from, to);
  const railKmFor = (a, b) => Math.max(20, Math.round(straightKm(a, b) * RAIL_DETOUR));
  const options = [];

  // 1. Trains, direct or with a bus at either end.
  const fa = railAccess(from);
  const ta = railAccess(to);
  if (fa && ta) {
    const legs = trainsBetween(data, fa.stations, ta.stations, from.stations[0] || fa.via, to.stations[0] || ta.via);
    for (const leg of legs) {
      const fp = byId.get(provinceOfStation(data, leg.from)) || from;
      const tp = byId.get(provinceOfStation(data, leg.to)) || to;
      const overnight = isOvernight(leg);
      const railKm = railKmFor(fp, tp);
      const busBefore = fa.busKm ? busEstimate(fa.busKm) : null;
      const busAfter = ta.busKm ? busEstimate(ta.busKm) : null;
      const busFare = (b) => (b ? b.fares[0].amount : 0);
      options.push({
        kind: busBefore || busAfter ? 'train+bus' : 'train',
        leg, overnight, railKm,
        fares: trainFares(leg.train.type, railKm, overnight),
        busBefore, busAfter,
        extraFare: busFare(busBefore) + busFare(busAfter),
        minutes: leg.minutes + (busBefore ? busBefore.minutes + 30 : 0) + (busAfter ? busAfter.minutes + 30 : 0),
      });
    }
  }

  // 2. Bus. From Bangkok: BKS from the right terminal. Elsewhere: a direct
  //    regional bus is common within ~600 km; further than that, via Bangkok.
  const bangkokEnd = from.id === 'bangkok' || to.id === 'bangkok';
  const other = from.id === 'bangkok' ? to : from;
  if (bangkokEnd && other.terminal === 'city') {
    options.push({ kind: 'city' }); // Nonthaburi, Samut Prakan...: Metro Buddy covers these
  } else if (bangkokEnd) {
    options.push({ kind: 'bus', terminal: other.terminal, ...busEstimate(other.km) });
  } else if (!bangkokEnd && straight * ROAD_DETOUR <= 650) {
    options.push({ kind: 'bus', terminal: null, regional: true, ...busEstimate(roadKm(from, to)) });
  } else if (!bangkokEnd) {
    const a = busEstimate(from.km);
    const b = busEstimate(to.km);
    options.push({
      kind: 'via-bangkok', first: { province: from, ...a }, second: { province: to, ...b },
      minutes: a.minutes + b.minutes + 90, fares: [{ cls: 'bus1', amount: a.fares[0].amount + b.fares[0].amount }],
    });
  }

  // 3. Every road option: named services, bus classes, minivan, shuttle, private.
  //    A chosen town or beach changes the distance; Bangkok means the city centre.
  const exactKm = exact ? Math.round(roadAround(points.from || from, points.to || to)) : null;
  const km = exactKm ?? (bangkokEnd ? other.km : roadKm(from, to));
  const road = {
    km,
    services: servicesFor(data, fromId, toId),
    buses: km >= 40 && !(bangkokEnd && other.terminal === 'city') && km <= 1300 ? busClasses(km) : [],
    pattern: busPattern(km),
    terminal: bangkokEnd ? other.terminal : null,
    minivan: bangkokEnd && other.terminal === 'city' ? null : minivan(km),
    shuttle: shuttle(km),
    private: privateCar(km),
  };

  // Trains first (fastest of each kind), then the rest; keep it readable.
  const trainsOnly = options.filter((o) => o.kind === 'train' || o.kind === 'train+bus');
  const others = options.filter((o) => !(o.kind === 'train' || o.kind === 'train+bus'));
  return {
    from, to,
    straightKm: Math.round(straight),
    options: [...trainsOnly, ...others],
    road,
    city: from.terminal === 'city' || to.terminal === 'city',
  };
}

/** Two places in the same province (Pattaya to Bang Saen): road options only. */
function localPlan(data, p, points) {
  const km = Math.max(3, Math.round(roadAround(points.from || p, points.to || p)));
  const road = {
    km, services: [], buses: km >= 40 ? busClasses(km) : [], pattern: busPattern(km), terminal: null,
    minivan: minivan(km), shuttle: shuttle(km), private: privateCar(km),
  };
  return { from: p, to: p, straightKm: Math.round(km / ROAD_DETOUR), options: [], road, city: false, local: true };
}

export const fmtTime = (min) => {
  const m = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
export const fmtDur = (min) => `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`;
export const nextDay = (leg) => Math.floor(leg.arr / 1440) - Math.floor(leg.dep / 1440);
