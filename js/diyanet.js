/* SHAM PRO — Diyanet table for Turkish cities
   For a Turkish city the times shown are Diyanet's own published table, not our
   astronomy: the table is fetched once, kept in localStorage, refreshed at most
   once a day, and served from the cache when there is no connection. Cities with
   no district in the table fall back to the computed times and say so. */

const MAP_URL = 'data/diyanet-tr.json';
const CACHE_KEY = 'shampro.diyanet.v1';
const MAX_AGE = 24 * 3600 * 1000;
const API = 'https://ezanvakti.emushaf.net/vakitler/';

let MAP = null;
let CACHE = null;
let loading = null;

function loadCache() {
  if (CACHE) return CACHE;
  try { CACHE = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {}; } catch (e) { CACHE = {}; }
  return CACHE;
}

function saveCache() {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(CACHE || {})); } catch (e) { /* quota: keep memory copy */ }
}

export function ensureMap() {
  if (MAP) return Promise.resolve(MAP);
  if (!loading) {
    loading = fetch(MAP_URL)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { MAP = j; return j; })
      .catch(() => { loading = null; return null; });
  }
  return loading;
}

export const mapReady = () => !!MAP;

export function districtFor(loc) {
  if (!MAP || !loc || loc.lat == null || loc.lng == null) return null;
  if (loc.cc !== 'TR') return null;
  const key = Number(loc.lat).toFixed(4) + ',' + Number(loc.lng).toFixed(4);
  return MAP.byCoord[key] || null;
}

export function tableOf(id) {
  const c = loadCache()[id];
  return c && c.days ? c : null;
}

const hh = (s) => { const p = String(s).split(':'); return Number(p[0]) + Number(p[1]) / 60; };

/* the table row for one day, as prayer hours, or null */
export function dayHours(id, dayKey) {
  const t = tableOf(id);
  const row = t && t.days[dayKey];
  if (!row || row.length < 6) return null;
  return { fajr: hh(row[0]), sunrise: hh(row[1]), dhuhr: hh(row[2]), asr: hh(row[3]), maghrib: hh(row[4]), isha: hh(row[5]) };
}

export function isStale(id) {
  const t = tableOf(id);
  return !t || (Date.now() - (t.fetchedAt || 0)) > MAX_AGE;
}

export async function refresh(id, force) {
  if (!id) return null;
  if (!force && !isStale(id)) return tableOf(id);
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return tableOf(id);
  try {
    const r = await fetch(API + id, { cache: 'no-store' });
    if (!r.ok) throw new Error('diyanet ' + r.status);
    const rows = await r.json();
    const days = {};
    for (const x of rows) {
      const [d, m, y] = String(x['MiladiTarihKisa']).split('.');
      days[y + '-' + m + '-' + d] = [x['Imsak'], x['Gunes'], x['Ogle'], x['Ikindi'], x['Aksam'], x['Yatsi']];
    }
    const c = loadCache();
    c[id] = { fetchedAt: Date.now(), days };
    saveCache();
    return c[id];
  } catch (e) {
    return tableOf(id); /* network failed: keep the cached table */
  }
}

/* what the screen should say the times come from */
export function source(loc, dayKey) {
  const d = districtFor(loc);
  if (!d) return { kind: 'computed', label: '', tr: !!(loc && loc.cc === 'TR') };
  if (dayHours(d.id, dayKey)) return { kind: 'diyanet', label: d.d, province: d.p };
  return { kind: 'computed', label: d.d };
}

export const cacheBytes = () => {
  try { return (localStorage.getItem(CACHE_KEY) || '').length; } catch (e) { return 0; }
};
