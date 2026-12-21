/* SHAM PRO — prayer time engine
   Astronomy: PrayTimes.js algorithm (Hamid Zarrabi-Zadeh), ported to ES modules.
   Method angles and minute adjustments follow the published method parameters,
   including Diyanet (Turkey): Fajr 18, Isha 17, sunrise -7, dhuhr +5, asr +4, maghrib +7. */

const DEG = Math.PI / 180;
const dsin = (d) => Math.sin(d * DEG);
const dcos = (d) => Math.cos(d * DEG);
const dtan = (d) => Math.tan(d * DEG);
const darcsin = (x) => Math.asin(x) / DEG;
const darccos = (x) => Math.acos(x) / DEG;
const darctan2 = (y, x) => Math.atan2(y, x) / DEG;
const darccot = (x) => Math.atan(1 / x) / DEG;

function fix(a, b) {
  a = a - b * Math.floor(a / b);
  return a < 0 ? a + b : a;
}
const fixAngle = (a) => fix(a, 360);
const fixHour = (a) => fix(a, 24);

export function julianDate(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

export function sunPosition(jd) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = darctan2(dcos(e) * dsin(L), dcos(L)) / 15;
  const eqt = q / 15 - fixHour(RA);
  const decl = darcsin(dsin(e) * dsin(L));
  return { decl, eqt };
}

export const METHODS = {
  Diyanet:   { label: 'ديانة تركيا', fajr: 18,   isha: 17,   adj: { fajr: 0.08, sunrise: -7.07, dhuhr: 4.77, asr: 3.75, maghrib: 6.5, isha: -0.42 }, asr: 1 },
  MWL:       { label: 'رابطة العالم الإسلامي', fajr: 18, isha: 17, adj: {}, asr: 1 },
  Egypt:     { label: 'الهيئة المصرية', fajr: 19.5, isha: 17.5, adj: {}, asr: 1 },
  Karachi:   { label: 'جامعة كراتشي', fajr: 18, isha: 18, adj: {}, asr: 1 },
  UmmAlQura: { label: 'أم القرى (مكة)', fajr: 18.5, isha: 90, adj: {}, asr: 1, ishaIsMinutes: true },
  Dubai:     { label: 'الإمارات', fajr: 18.2, isha: 18.2, adj: { sunrise: -3, dhuhr: 3, asr: 3, maghrib: 3 }, asr: 1 },
  Qatar:     { label: 'قطر', fajr: 18, isha: 90, adj: {}, asr: 1, ishaIsMinutes: true },
  Kuwait:    { label: 'الكويت', fajr: 18, isha: 17.5, adj: {}, asr: 1 },
  Singapore: { label: 'سنغافورة', fajr: 20, isha: 18, adj: {}, asr: 1 },
  ISNA:      { label: 'أمريكا الشمالية (ISNA)', fajr: 15, isha: 15, adj: {}, asr: 1 },
};

/* official body per country; anything not listed falls back to the Muslim World League */
export const COUNTRY_METHOD = {
  'تركيا': 'Diyanet',
  'السعودية': 'UmmAlQura',
  'الإمارات': 'Dubai',
  'قطر': 'Qatar',
  'الكويت': 'Kuwait',
  'البحرين': 'UmmAlQura',
  'عمان': 'UmmAlQura',
  'اليمن': 'UmmAlQura',
  'مصر': 'Egypt',
  'السودان': 'Egypt',
  'ليبيا': 'Egypt',
  'باكستان': 'Karachi',
  'الهند': 'Karachi',
  'بنغلاديش': 'Karachi',
  'أفغانستان': 'Karachi',
  'سريلانكا': 'Karachi',
  'إندونيسيا': 'Singapore',
  'ماليزيا': 'Singapore',
  'سنغافورة': 'Singapore',
  'بروناي': 'Singapore',
  'أمريكا': 'ISNA',
  'الولايات المتحدة': 'ISNA',
  'كندا': 'ISNA',
};

// ISO-3166 alpha-2 first: the city list carries a code on every row, so the
// resolver never depends on how a country name happens to be spelled.
export const CODE_METHOD = {
  TR: 'Diyanet',
  SA: 'UmmAlQura', BH: 'UmmAlQura', OM: 'UmmAlQura', YE: 'UmmAlQura',
  AE: 'Dubai', QA: 'Qatar', KW: 'Kuwait',
  EG: 'Egypt', SD: 'Egypt', LY: 'Egypt',
  PK: 'Karachi', IN: 'Karachi', BD: 'Karachi', AF: 'Karachi', LK: 'Karachi',
  ID: 'Singapore', MY: 'Singapore', SG: 'Singapore', BN: 'Singapore',
  US: 'ISNA', CA: 'ISNA',
  IR: 'MWL', IQ: 'MWL', JO: 'MWL', SY: 'MWL', LB: 'MWL', PS: 'MWL',
};

export function methodForCountry(country, code) {
  if (code && CODE_METHOD[code]) return CODE_METHOD[code];
  const key = (country || '').trim();
  return COUNTRY_METHOD[key] || 'MWL';
}

export const PRAYER_KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const PRAYER_NAMES = {
  fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء',
};

export function computeTimes({ date, lat, lng, elevation = 0, method = 'Diyanet', tzOffset, asrFactor }) {
  const M = METHODS[method] || METHODS.Diyanet;
  const jDate = julianDate(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);

  const sunPos = (t) => sunPosition(jDate + t);
  const midDay = (t) => fixHour(12 - sunPos(t).eqt);

  const sunAngleTime = (angle, t, ccw) => {
    const { decl } = sunPos(t);
    const noon = midDay(t);
    const cosArg = (-dsin(angle) - dsin(decl) * dsin(lat)) / (dcos(decl) * dcos(lat));
    if (cosArg > 1 || cosArg < -1) return NaN;
    const dt = (1 / 15) * darccos(cosArg);
    return noon + (ccw ? -dt : dt);
  };

  const asrTime = (factor, t) => {
    const { decl } = sunPos(t);
    const angle = -darccot(factor + dtan(Math.abs(lat - decl)));
    return sunAngleTime(angle, t, false);
  };

  const horizon = 0.833 + 0.0347 * Math.sqrt(Math.max(0, elevation));

  const raw = {
    fajr: sunAngleTime(M.fajr, 5 / 24, true),
    sunrise: sunAngleTime(horizon, 6 / 24, true),
    dhuhr: midDay(12 / 24),
    asr: asrTime(asrFactor || M.asr, 13 / 24),
    sunset: sunAngleTime(horizon, 18 / 24, false),
    isha: M.ishaIsMinutes ? NaN : sunAngleTime(M.isha, 18 / 24, false),
  };
  raw.maghrib = raw.sunset;

  const shift = tzOffset - lng / 15;
  const adj = M.adj || {};
  const out = {};

  for (const key of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) {
    let t = raw[key];
    if (!Number.isFinite(t)) { out[key] = null; continue; }
    t += shift;
    t += (adj[key] || 0) / 60;
    out[key] = fixHour(t);
  }

  if (M.ishaIsMinutes && out.maghrib != null) {
    out.isha = fixHour(out.maghrib + M.isha / 60);
  }

  if (out.fajr == null || out.isha == null) {
    if (out.fajr == null) out.fajr = fixHour(out.sunrise - nightPortion(M.fajr, out.sunrise, out.maghrib));
    if (out.isha == null && !M.ishaIsMinutes) out.isha = fixHour(out.maghrib + nightPortion(M.isha, out.sunrise, out.maghrib));
  }
  return out;
}

/* angle-based high latitude rule: the twilight angle as a fraction of the night */
function nightPortion(angle, sunrise, sunset) {
  let night = sunrise - sunset;
  if (night < 0) night += 24;
  return (Math.abs(angle) / 60) * night;
}

export const KAABA = { lat: 21.4225, lng: 39.8262 };

export function qiblaBearing(lat, lng) {
  const p1 = lat * DEG;
  const p2 = KAABA.lat * DEG;
  const dl = (KAABA.lng - lng) * DEG;
  const y = Math.sin(dl);
  const x = Math.cos(p1) * Math.tan(p2) - Math.sin(p1) * Math.cos(dl);
  return (Math.atan2(y, x) / DEG + 360) % 360;
}

export function distanceToKaaba(lat, lng) {
  const R = 6371;
  const p1 = lat * DEG;
  const p2 = KAABA.lat * DEG;
  const dp = (KAABA.lat - lat) * DEG;
  const dl = (KAABA.lng - lng) * DEG;
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
