/**
 * Merangkai teks berjalan (running text) untuk TV/LED dari data masjid.
 * Semua bagian bersifat opsional agar cocok untuk tampilan publik.
 */

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function clean(value) {
  return String(value || '').trim();
}

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function normalizeDate(value) {
  const raw = clean(value);
  if (!raw) return '';
  // Accept YYYY-MM-DD or ISO datetime
  const m = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${mo}-${day}`;
}

function formatDateIndo(isoDate) {
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function pickNearestUpcoming(items, dateField = 'date') {
  const today = todayISO();
  const normalized = (items || [])
    .map((item) => ({ item, date: normalizeDate(item?.[dateField]) }))
    .filter((x) => x.date);

  const upcoming = normalized
    .filter((x) => x.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (upcoming.length > 0) return upcoming[0].item;

  // Fallback: latest past item
  const past = normalized.sort((a, b) => b.date.localeCompare(a.date));
  return past[0]?.item || null;
}

function buildPrayerPart(prayerTimes) {
  if (!prayerTimes || typeof prayerTimes !== 'object') return '';
  const order = [
    ['subuh', 'Subuh'],
    ['dzuhur', 'Dzuhur'],
    ['ashar', 'Ashar'],
    ['maghrib', 'Maghrib'],
    ['isya', 'Isya']
  ];
  const parts = order
    .map(([key, label]) => {
      const t = clean(prayerTimes[key]);
      return t ? `${label} ${t}` : null;
    })
    .filter(Boolean);
  return parts.length ? `Jadwal Sholat: ${parts.join(' • ')}` : '';
}

function buildCashPart(transactions) {
  const list = Array.isArray(transactions) ? transactions : [];
  let income = 0;
  let expense = 0;
  let incomeMonth = 0;
  let expenseMonth = 0;
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();

  for (const tx of list) {
    const amount = Number(tx?.amount) || 0;
    const type = clean(tx?.type);
    const isIncome = type === 'infaq_masuk';
    if (isIncome) income += amount;
    else expense += amount;

    const d = tx?.date ? new Date(tx.date) : null;
    if (d && !Number.isNaN(d.getTime()) && d.getMonth() === month && d.getFullYear() === year) {
      if (isIncome) incomeMonth += amount;
      else expenseMonth += amount;
    }
  }

  const balance = income - expense;
  return `Info Kas: Saldo ${formatRupiah(balance)} • Pemasukan bulan ini ${formatRupiah(incomeMonth)} • Pengeluaran bulan ini ${formatRupiah(expenseMonth)}`;
}

function buildJumatPart(jumatSchedule) {
  const next = pickNearestUpcoming(jumatSchedule, 'date');
  if (!next) return '';
  const date = normalizeDate(next.date);
  const dateLabel = date ? formatDateIndo(date) : '';
  const bits = [];
  if (next.khotib) bits.push(`Khotib: ${clean(next.khotib)}`);
  if (next.imam) bits.push(`Imam: ${clean(next.imam)}`);
  if (next.muadzin) bits.push(`Muadzin: ${clean(next.muadzin)}`);
  if (next.bilal) bits.push(`Bilal: ${clean(next.bilal)}`);
  const title = next.topic ? `Tema: ${clean(next.topic)}` : '';
  const who = bits.length ? bits.join(' • ') : '';
  const body = [title, who].filter(Boolean).join(' • ');
  const prefix = dateLabel ? `Petugas Jumat (${dateLabel})` : 'Petugas Jumat';
  return body ? `${prefix}: ${body}` : prefix;
}

function buildDailyOfficersPart(dailyOfficers) {
  const next = pickNearestUpcoming(dailyOfficers, 'date');
  if (!next) return '';
  const date = normalizeDate(next.date);
  const dateLabel = date ? formatDateIndo(date) : '';
  const roles = [
    ['Subuh', next.imamSubuh, next.muadzinSubuh],
    ['Dzuhur', next.imamDzuhur, next.muadzinDzuhur],
    ['Ashar', next.imamAshar, next.muadzinAshar],
    ['Maghrib', next.imamMaghrib, next.muadzinMaghrib],
    ['Isya', next.imamIsya, next.muadzinIsya]
  ];
  const parts = roles
    .map(([label, imam, muadzin]) => {
      const i = clean(imam);
      const m = clean(muadzin);
      if (!i && !m) return null;
      if (i && m) return `${label} (Imam ${i}, Muadzin ${m})`;
      if (i) return `${label} (Imam ${i})`;
      return `${label} (Muadzin ${m})`;
    })
    .filter(Boolean);

  const prefix = dateLabel ? `Petugas Harian (${dateLabel})` : 'Petugas Harian';
  return parts.length ? `${prefix}: ${parts.join(' • ')}` : '';
}

function buildAgendaPart(agenda) {
  const list = Array.isArray(agenda) ? agenda : [];
  if (!list.length) return '';

  const today = todayISO();
  const normalized = list
    .map((item) => ({ item, date: normalizeDate(item?.date) }))
    .filter((x) => clean(x.item?.title));

  const upcoming = normalized.filter((x) => x.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const chosen = (upcoming.length ? upcoming : normalized.sort((a, b) => b.date.localeCompare(a.date))).slice(0, 3);

  if (!chosen.length) return '';
  const parts = chosen.map(({ item, date }) => {
    const title = clean(item.title);
    const speaker = clean(item.speaker);
    const time = clean(item.time);
    const where = clean(item.location);
    const when = [date ? formatDateIndo(date) : '', time].filter(Boolean).join(' ');
    const meta = [when, speaker ? `Pengisi: ${speaker}` : '', where].filter(Boolean).join(' • ');
    return meta ? `${title} (${meta})` : title;
  });

  return `Agenda & Pengajian Rutin: ${parts.join(' | ')}`;
}

export function buildRunningText({
  settings = {},
  transactions = [],
  prayerTimes = {},
  jumatSchedule = [],
  dailyOfficers = [],
  agenda = []
} = {}) {
  const led = settings.ledContent || {};
  const auto = led.autoCompose !== false; // default true
  const segments = [];

  const mosqueName = clean(settings.mosqueName);
  if (mosqueName) segments.push(`Selamat datang di ${mosqueName}`);

  if (auto) {
    if (led.showPrayerSchedule !== false) {
      const part = buildPrayerPart(prayerTimes);
      if (part) segments.push(part);
    }
    if (led.showCashSummary !== false) {
      segments.push(buildCashPart(transactions));
    }
    if (led.showJumat !== false) {
      const part = buildJumatPart(jumatSchedule);
      if (part) segments.push(part);
    }
    if (led.showDailyOfficers !== false) {
      const part = buildDailyOfficersPart(dailyOfficers);
      if (part) segments.push(part);
    }
    if (led.showAgenda !== false) {
      const part = buildAgendaPart(agenda);
      if (part) segments.push(part);
    }
    if (led.showManual !== false) {
      const manual = clean(settings.runningTextManual || settings.runningText);
      if (manual) segments.push(manual);
    }
  } else {
    const manual = clean(settings.runningTextManual || settings.runningText);
    if (manual) segments.push(manual);
  }

  const out = segments.filter(Boolean).join('   •   ').trim();
  return out || 'Selamat datang di Masjid • Jaga kebersihan dan kekhusyukan jamaah.';
}
