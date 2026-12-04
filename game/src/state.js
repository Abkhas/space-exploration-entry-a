// HELIOFALL — save state + star-chart data. One source of truth: every shot,
// the HUD and the ledger all read these numbers, so the four screenshots can
// never disagree with each other. Sums are computed, never hand-typed twice.

export const SAVE = Object.freeze({
  ship: 'SS HALCYON',
  day: 3,
  time: '14:22',
  fuel: 68,
  fuelMax: 100,
  hull: 71,
  salvage: 1240,
  sitesVisited: 31,
  sitesTotal: 42,
  anomalies: 24,
  derelicts: 18,
  relics: 6,
  score: 24760,
  best: 28940,
  collapse: '04:12', // red giant KARTHA collapses in 4m 12s of ship time
});

// The nine systems of the HELIOFALL chart. Outer systems are richer and
// riskier: salvage per site climbs as you fly further from the collapse.
// visited + total must sum to 31 / 42; salvage must sum to 1,240.
export const SYSTEMS = Object.freeze([
  { name: 'HALCYON REACH',  dist: 1, sites: 6, sitesTotal: 6, salvage: 210, anomalies: 5, derelicts: 4, risk: 'CALM',    note: 'Home water. Picked clean.' },
  { name: 'VESK',           dist: 2, sites: 5, sitesTotal: 6, salvage: 185, anomalies: 4, derelicts: 3, risk: 'BANDS',   note: 'Gas giant. Ice moons hide caches.' },
  { name: 'KARTHA BELT',    dist: 3, sites: 4, sitesTotal: 5, salvage: 240, anomalies: 4, derelicts: 3, risk: 'CORONA',  note: 'Debris ring of the dying star.' },
  { name: 'ORPHEUS DRIFT',  dist: 4, sites: 4, sitesTotal: 5, salvage: 165, anomalies: 3, derelicts: 2, risk: 'SIGNALS', note: 'Ghost broadcasts. Something answers.' },
  { name: 'TALLOW GATE',    dist: 5, sites: 3, sitesTotal: 5, salvage: 130, anomalies: 2, derelicts: 2, risk: 'GATE',    note: 'Old toll station, still armed.' },
  { name: 'MERIDIAN DEEP',  dist: 6, sites: 3, sitesTotal: 4, salvage: 120, anomalies: 2, derelicts: 1, risk: 'DEEP',    note: 'Dark water. Rich wrecks.' },
  { name: 'CINDER WAKE',    dist: 7, sites: 2, sitesTotal: 4, salvage: 95,  anomalies: 2, derelicts: 1, risk: 'EMBER',   note: 'Burning hulks, still warm.' },
  { name: 'AURELIA SHALLOWS', dist: 8, sites: 2, sitesTotal: 3, salvage: 60, anomalies: 1, derelicts: 1, risk: 'SHALLOW', note: 'Reef of broken sails.' },
  { name: 'THE FAR LIGHT',  dist: 9, sites: 2, sitesTotal: 4, salvage: 35,  anomalies: 1, derelicts: 1, risk: 'FAR',     note: 'Last light before the dark.' },
]);

export const RELICS = Object.freeze([
  'THE HELIO CHART',
  "KARTHA'S TEAR",
  'THE QUIET COMPASS',
  'ORPHEUS LENS',
  'MERIDIAN KEY',
  'CINDER CROWN',
]);

// The slingshot decision, priced in the open. BURN is fast and costs fuel;
// RIDE is free and slow, and it skims the corona (hull risk).
export const DECISION = Object.freeze({
  target: 'VESK',
  burn:  { label: 'BURN 12 FUEL',  sub: 'DIRECT TO VESK',  fuel: -12, time: '+0s',  hull: '—',   key: '1' },
  ride:  { label: 'RIDE THE WELL', sub: '0 FUEL · SKIM THE CORONA', fuel: 0, time: '+40s', hull: '−3% HULL', key: '2' },
});

// The ship's log: what was found, when. Newest first.
export const LOG = Object.freeze([
  { t: '14:19', text: 'SCAN VESK-3 — ICE MOON, +40 SALVAGE' },
  { t: '14:14', text: 'BOARDED DERELICT K-7 — RELIC: THE HELIO CHART' },
  { t: '14:07', text: 'SLINGSHOT KARTHA — SAVED 12 FUEL' },
  { t: '13:58', text: 'ANOMALY ORPHEUS — SIGNAL CACHE +85' },
  { t: '13:41', text: 'SITE 31/42 CHARTED — CINDER WAKE' },
]);

export function sum(key) {
  return SYSTEMS.reduce((a, s) => a + s[key], 0);
}

// Sanity: the ledger must add up. If a number ever drifts, fail loudly here
// in dev instead of shipping a proof screen that does not sum.
export function checkLedger() {
  const bad = [];
  if (sum('sites') !== SAVE.sitesVisited) bad.push(`sites ${sum('sites')} != ${SAVE.sitesVisited}`);
  if (sum('sitesTotal') !== SAVE.sitesTotal) bad.push(`sitesTotal ${sum('sitesTotal')} != ${SAVE.sitesTotal}`);
  if (sum('salvage') !== SAVE.salvage) bad.push(`salvage ${sum('salvage')} != ${SAVE.salvage}`);
  if (sum('anomalies') !== SAVE.anomalies) bad.push(`anomalies ${sum('anomalies')} != ${SAVE.anomalies}`);
  if (sum('derelicts') !== SAVE.derelicts) bad.push(`derelicts ${sum('derelicts')} != ${SAVE.derelicts}`);
  if (RELICS.length !== SAVE.relics) bad.push(`relics ${RELICS.length} != ${SAVE.relics}`);
  return bad;
}
