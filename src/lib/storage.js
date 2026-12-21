/**
 * Penyimpanan data SIKAA.
 * localStorage tetap dipakai UI secara sinkron; perubahan dicerminkan ke
 * database lokal melalui jembatan di localDb.js (jika server lokal aktif).
 */

import { registerStorageBridge, scheduleDbSync } from './localDb.js';

const STORAGE_KEYS = {
  TRANSACTIONS: 'sikaa_transactions_v2',
  SETTINGS: 'sikaa_settings_v2',
  ASSETS: 'sikaa_assets_v2',
  OFFICERS: 'sikaa_officers_v2',
  JUMAT_SCHEDULE: 'sikaa_jumat_schedule_v2',
  AGENDA: 'sikaa_agenda_v2',
  DAILY_OFFICERS: 'sikaa_daily_officers_v2'
};

const DEFAULT_SETTINGS = {
  mosqueName: 'Masjid Baitul Rahmat',
  mosqueAddress: 'Jl. Raya Baitul Rahmat No. 1',
  // Logo masjid (data URL hasil upload di Pengaturan / Setup Awal).
  logoDataUrl: '',
  cityName: 'Jakarta (DKI Jakarta)',
  lat: -6.2088,
  lng: 106.8456,
  runningText: 'Selamat Datang di Masjid Baitul Rahmat • Harap Menikmati Suasana Ibadah dengan Khusyu • Jagalah Kebersihan & Matikan HP Saat Sholat Berjamaah.',
  // Teks pengumuman manual (digabung ke running text saat mode auto aktif)
  runningTextManual: 'Harap menjaga kebersihan & matikan HP saat sholat berjamaah.',
  // Pengaturan konten yang tampil di running text / LED / layar publik
  ledContent: {
    autoCompose: true,
    showPrayerSchedule: true,
    showCashSummary: true,
    showJumat: true,
    showDailyOfficers: true,
    showAgenda: true,
    showManual: true
  },
  iqamahWaitMinutes: {
    subuh: 12,
    dzuhur: 10,
    ashar: 10,
    maghrib: 8,
    isya: 10
  },
  prayerOffsets: {
    subuh: 0,
    terbit: 0,
    dzuhur: 2,
    ashar: 2,
    maghrib: 2,
    isya: 2
  },
  audioSettings: {
    selectedTarhimId: 'tarhim_subuh',
    autoPlayBeforeAdhan: true,
    autoPlayMinutes: 10,
    volume: 80,
    preAdhanBeep: true
  },
  bankAccounts: [
    { bank: 'Bank Syariah Indonesia (BSI)', accountNumber: '777-0000-111', accountName: 'Masjid Baitul Rahmat' }
  ],
  // Dukungan pengembang: isi dengan link Sociabuzz / Saweria / Ko-fi.
  // Bisa diubah lewat menu "Pengaturan Masjid & File Data".
  donationUrl: 'https://sociabuzz.com/kongme/tribe',
  donationLabel: 'Traktir Kopi Pengembang',
  // Kredensial admin lokal (disimpan di perangkat). Ganti setelah instalasi.
  auth: {
    pin: '123456',
    username: 'admin',
    password: 'admin123'
  }
};

const DEFAULT_TRANSACTIONS = [];
const DEFAULT_ASSETS = [];
const DEFAULT_OFFICERS = [];
const DEFAULT_JUMAT_SCHEDULE = [];
const DEFAULT_AGENDA = [];
const DEFAULT_DAILY_OFFICERS = [];

export function getStoredData(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch (err) {
    console.error(`Error reading ${key} from localStorage:`, err);
    return fallback;
  }
}

export function setStoredData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    scheduleDbSync();
  } catch (err) {
    console.error(`Error writing ${key} to localStorage:`, err);
  }
}

const SNAPSHOT_FIELDS = {
  settings: STORAGE_KEYS.SETTINGS,
  transactions: STORAGE_KEYS.TRANSACTIONS,
  assets: STORAGE_KEYS.ASSETS,
  officers: STORAGE_KEYS.OFFICERS,
  jumatSchedule: STORAGE_KEYS.JUMAT_SCHEDULE,
  agenda: STORAGE_KEYS.AGENDA,
  dailyOfficers: STORAGE_KEYS.DAILY_OFFICERS
};

/** Ambil seluruh data aplikasi dari localStorage untuk dikirim ke database. */
export function buildSnapshot() {
  const snapshot = {};
  for (const [name, key] of Object.entries(SNAPSHOT_FIELDS)) {
    try {
      const raw = localStorage.getItem(key);
      snapshot[name] = raw ? JSON.parse(raw) : null;
    } catch {
      snapshot[name] = null;
    }
  }
  return snapshot;
}

/** Terapkan data dari database ke localStorage (dipakai saat startup). */
export function applySnapshotToLocalStorage(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return;
  for (const [name, key] of Object.entries(SNAPSHOT_FIELDS)) {
    const value = snapshot[name];
    if (value === null || value === undefined) continue;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.error(`Error applying ${name} to localStorage:`, err);
    }
  }
}

registerStorageBridge({ buildSnapshot, applySnapshot: applySnapshotToLocalStorage });

function mergeSettings(stored) {
  if (!stored || typeof stored !== 'object') return { ...DEFAULT_SETTINGS };
  const merged = {
    ...DEFAULT_SETTINGS,
    ...stored,
    iqamahWaitMinutes: {
      ...DEFAULT_SETTINGS.iqamahWaitMinutes,
      ...(stored.iqamahWaitMinutes || {})
    },
    prayerOffsets: {
      ...DEFAULT_SETTINGS.prayerOffsets,
      ...(stored.prayerOffsets || {})
    },
    audioSettings: {
      ...DEFAULT_SETTINGS.audioSettings,
      ...(stored.audioSettings || {})
    },
    ledContent: {
      ...DEFAULT_SETTINGS.ledContent,
      ...(stored.ledContent || {})
    },
    auth: {
      ...DEFAULT_SETTINGS.auth,
      ...(stored.auth || {})
    },
    bankAccounts: Array.isArray(stored.bankAccounts) ? stored.bankAccounts : DEFAULT_SETTINGS.bankAccounts
  };

  // Migrasi: jika instalasi lama punya runningText tapi belum punya runningTextManual,
  // pakai runningText lama sebagai teks pengumuman manual.
  if (!cleanString(stored.runningTextManual) && cleanString(stored.runningText)) {
    merged.runningTextManual = String(stored.runningText);
  }

  return merged;
}

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function loadAllInitialData() {
  return {
    // Default digabung agar pengaturan lama tetap kompatibel saat ada field baru.
    settings: mergeSettings(getStoredData(STORAGE_KEYS.SETTINGS, null)),
    transactions: getStoredData(STORAGE_KEYS.TRANSACTIONS, DEFAULT_TRANSACTIONS),
    assets: getStoredData(STORAGE_KEYS.ASSETS, DEFAULT_ASSETS),
    officers: getStoredData(STORAGE_KEYS.OFFICERS, DEFAULT_OFFICERS),
    jumatSchedule: getStoredData(STORAGE_KEYS.JUMAT_SCHEDULE, DEFAULT_JUMAT_SCHEDULE),
    agenda: getStoredData(STORAGE_KEYS.AGENDA, DEFAULT_AGENDA),
    dailyOfficers: getStoredData(STORAGE_KEYS.DAILY_OFFICERS, DEFAULT_DAILY_OFFICERS)
  };
}

export { STORAGE_KEYS, DEFAULT_SETTINGS };
