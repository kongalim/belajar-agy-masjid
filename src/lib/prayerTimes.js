/**
 * Precise Prayer Times Calculator for Indonesian Coordinates (Kemenag RI Standard)
 * Supports custom location (lat/lng), manual prayer time offsets (+/- minutes),
 * and live next prayer detection with countdown.
 */

// Mathematical Helper Functions
const dtr = (d) => (d * Math.PI) / 180;
const rtd = (r) => (r * 180) / Math.PI;
const sin = (d) => Math.sin(dtr(d));
const cos = (d) => Math.cos(dtr(d));
const tan = (d) => Math.tan(dtr(d));
const asin = (x) => rtd(Math.asin(x));
const acos = (x) => rtd(Math.acos(x));
const atan = (x) => rtd(Math.atan(x));
const atan2 = (y, x) => rtd(Math.atan2(y, x));

function fixAngle(a) {
  a = a - 360 * Math.floor(a / 360);
  return a < 0 ? a + 360 : a;
}

function fixHour(a) {
  a = a - 24 * Math.floor(a / 24);
  return a < 0 ? a + 24 : a;
}

function getJulianDate(year, month, day) {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}

function getSunPosition(jd) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * sin(g) + 0.02 * sin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = atan2(cos(e) * sin(L), cos(L)) / 15;
  const Dcl = asin(sin(e) * sin(L));
  const EqT = q / 15 - fixHour(RA);
  return { declination: Dcl, eqTime: EqT };
}

function computeTime(G, lat, dec, dir = -1) {
  const S = sin(G);
  const L = sin(lat);
  const D = sin(dec);
  const cosH = (S - L * D) / (cos(lat) * cos(dec));
  if (cosH > 1 || cosH < -1) return null;
  const H = acos(cosH) / 15;
  return dir === -1 ? -H : H;
}

function computeAsrTime(shadowFactor, lat, dec) {
  const phi = Math.abs(lat - dec);
  const G = -atan(1 / (shadowFactor + tan(phi)));
  const cosH = (sin(G) - sin(lat) * sin(dec)) / (cos(lat) * cos(dec));
  if (cosH > 1 || cosH < -1) return null;
  return acos(cosH) / 15;
}

/**
 * Calculates raw prayer times for a given date, lat, lng, and timezone offset
 */
export function calculateRawPrayerTimes(date = new Date(), lat = -6.2088, lng = 106.8456, timezoneOffset = 7) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const jd = getJulianDate(year, month, day) - lng / (15 * 24);
  const sun = getSunPosition(jd);

  // Kemenag Indonesia standard angles: Subuh = 20°, Isya = 18°
  const fajrAngle = 20;
  const ishaAngle = 18;

  const noon = fixHour(12 + timezoneOffset - lng / 15 - sun.eqTime);

  const tFajr = computeTime(-fajrAngle, lat, sun.declination, -1);
  const tSunrise = computeTime(-0.833, lat, sun.declination, -1);
  const tSunset = computeTime(-0.833, lat, sun.declination, 1);
  const tIsha = computeTime(-ishaAngle, lat, sun.declination, 1);
  const tAsr = computeAsrTime(1, lat, sun.declination);

  const subuhHour = noon + (tFajr !== null ? tFajr : -2);
  const terbitHour = noon + (tSunrise !== null ? tSunrise : -1.8);
  const dzuhurHour = noon + 2 / 60; // 2 mins safety buffer
  const asharHour = noon + (tAsr !== null ? tAsr : 2.5);
  const maghribHour = noon + (tSunset !== null ? tSunset : 6);
  const isyaHour = noon + (tIsha !== null ? tIsha : 7.2);
  const imsakHour = subuhHour - 10 / 60;
  const dhuhaHour = terbitHour + 20 / 60;

  return {
    imsak: formatHourToTime(imsakHour),
    subuh: formatHourToTime(subuhHour),
    terbit: formatHourToTime(terbitHour),
    dhuha: formatHourToTime(dhuhaHour),
    dzuhur: formatHourToTime(dzuhurHour),
    ashar: formatHourToTime(asharHour),
    maghrib: formatHourToTime(maghribHour),
    isya: formatHourToTime(isyaHour),
    rawHours: {
      imsak: imsakHour,
      subuh: subuhHour,
      terbit: terbitHour,
      dhuha: dhuhaHour,
      dzuhur: dzuhurHour,
      ashar: asharHour,
      maghrib: maghribHour,
      isya: isyaHour
    }
  };
}

function formatHourToTime(decimalHour) {
  let h = Math.floor(fixHour(decimalHour));
  let m = Math.floor((fixHour(decimalHour) - h) * 60);
  if (m === 60) {
    h += 1;
    m = 0;
  }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function parseTimeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

export function applyOffsets(times, offsets = {}) {
  const result = { ...times };
  const keys = ['imsak', 'subuh', 'terbit', 'dhuha', 'dzuhur', 'ashar', 'maghrib', 'isya'];

  keys.forEach((key) => {
    if (result[key] && typeof result[key] === 'string') {
      const offsetMins = Number(offsets[key] || 0);
      if (offsetMins !== 0) {
        let totalMins = parseTimeToMinutes(result[key]) + offsetMins;
        if (totalMins < 0) totalMins += 1440;
        if (totalMins >= 1440) totalMins -= 1440;
        const hh = Math.floor(totalMins / 60);
        const mm = totalMins % 60;
        result[key] = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
      }
    }
  });

  return result;
}

/**
 * Find current and next prayer relative to current local time
 */
export function getNextPrayer(prayerTimes) {
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();

  const mainPrayers = [
    { key: 'subuh', name: 'Subuh', icon: 'SunDim' },
    { key: 'dzuhur', name: 'Dzuhur', icon: 'Sun' },
    { key: 'ashar', name: 'Ashar', icon: 'SunMedium' },
    { key: 'maghrib', name: 'Maghrib', icon: 'Sunset' },
    { key: 'isya', name: 'Isya', icon: 'Moon' }
  ];

  let next = null;
  let prev = null;

  for (let i = 0; i < mainPrayers.length; i++) {
    const p = mainPrayers[i];
    const pMins = parseTimeToMinutes(prayerTimes[p.key]);
    if (currentMins < pMins) {
      next = { ...p, time: prayerTimes[p.key], mins: pMins };
      prev = i > 0 ? { ...mainPrayers[i - 1], time: prayerTimes[mainPrayers[i - 1].key] } : { ...mainPrayers[mainPrayers.length - 1], time: prayerTimes[mainPrayers[mainPrayers.length - 1].key] };
      break;
    }
  }

  // If past Isya, next is Subuh tomorrow
  if (!next) {
    next = { ...mainPrayers[0], time: prayerTimes['subuh'], mins: parseTimeToMinutes(prayerTimes['subuh']) + 1440 };
    prev = { ...mainPrayers[mainPrayers.length - 1], time: prayerTimes['isya'] };
  }

  // Calculate remaining seconds
  const targetTime = new Date();
  const [nH, nM] = next.time.split(':').map(Number);
  targetTime.setHours(nH, nM, 0, 0);

  if (targetTime < now) {
    targetTime.setDate(targetTime.getDate() + 1);
  }

  const diffMs = Math.max(0, targetTime.getTime() - now.getTime());
  const diffSecs = Math.floor(diffMs / 1000);

  const hoursLeft = Math.floor(diffSecs / 3600);
  const minsLeft = Math.floor((diffSecs % 3600) / 60);
  const secsLeft = diffSecs % 60;

  const countdownFormatted = `${String(hoursLeft).padStart(2, '0')}:${String(minsLeft).padStart(2, '0')}:${String(secsLeft).padStart(2, '0')}`;

  return {
    current: prev,
    next,
    countdownFormatted,
    secondsLeft: diffSecs
  };
}
