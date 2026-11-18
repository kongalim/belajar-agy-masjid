/**
 * Type definitions & Constants for Mosque Management Application
 */

export const TRANSACTION_TYPES = {
  INCOME: 'infaq_masuk',
  EXPENSE: 'pengeluaran'
};

export const FINANCE_CATEGORIES = [
  { id: 'infaq_jumat', name: 'Infaq Kotak Jum\'at', icon: 'Coins', type: 'infaq_masuk' },
  { id: 'infaq_subuh', name: 'Infaq Subuh / Harian', icon: 'Sun', type: 'infaq_masuk' },
  { id: 'zakat_infaq', name: 'Zakat, Infaq & Shadaqah (ZIS)', icon: 'HeartHandshake', type: 'infaq_masuk' },
  { id: 'donasi_terikat', name: 'Donasi Renovasi / Pembangunan', icon: 'Building', type: 'infaq_masuk' },
  { id: 'operasional', name: 'Operasional (PLN, PDAM, Internet)', icon: 'Zap', type: 'pengeluaran' },
  { id: 'honor_marbot', name: 'Honor Marbot & Imam', icon: 'UserCheck', type: 'pengeluaran' },
  { id: 'kajian_dakwah', name: 'Kajian & Kegiatan Dakwah', icon: 'BookOpen', type: 'pengeluaran' },
  { id: 'pemeliharaan', name: 'Pemeliharaan & Kebersihan', icon: 'Wrench', type: 'pengeluaran' },
  { id: 'sosial_santunan', name: 'Santunan Anak Yatim & Dhuafa', icon: 'Users', type: 'pengeluaran' }
];

export const CASH_ACCOUNTS = [
  { id: 'kas_utama', name: 'Kas Utama Masjid', color: '#10b981' },
  { id: 'kas_pembangunan', name: 'Kas Pembangunan & Renovasi', color: '#f59e0b' },
  { id: 'kas_yatim', name: 'Kas Yatim & Sosial', color: '#6366f1' },
  { id: 'kas_zakat', name: 'Kas Zakat Fitrah & Maal', color: '#ec4899' }
];

export const CITIES_INDONESIA = [
  { name: 'Jakarta (DKI Jakarta)', lat: -6.2088, lng: 106.8456 },
  { name: 'Bandung (Jawa Barat)', lat: -6.9175, lng: 107.6191 },
  { name: 'Surabaya (Jawa Timur)', lat: -7.2575, lng: 112.7521 },
  { name: 'Yogyakarta (DIY)', lat: -7.7956, lng: 110.3695 },
  { name: 'Semarang (Jawa Tengah)', lat: -6.9667, lng: 110.4167 },
  { name: 'Medan (Sumatera Utara)', lat: 3.5952, lng: 98.6722 },
  { name: 'Makassar (Sulawesi Selatan)', lat: -5.1477, lng: 119.4327 },
  { name: 'Palembang (Sumatera Selatan)', lat: -2.9761, lng: 104.7754 },
  { name: 'Denpasar (Bali)', lat: -8.6705, lng: 115.2126 },
  { name: 'Banda Aceh (Aceh)', lat: 5.5483, lng: 95.3238 }
];

export const TARHIM_AUDIO_LIST = [
  {
    id: 'tarhim_subuh',
    name: 'Sholawat Tarhim Subuh (Al-Hussary)',
    artist: 'Syaikh Mahmoud Khalil Al-Hussary',
    duration: '04:15',
    url: 'https://cdn.islamicfinder.org/audio/tarhim.mp3',
    fallbackType: 'tarhim_subuh'
  },
  {
    id: 'tarhim_murottal_kahfi',
    name: 'Murottal Surat Al-Kahfi (Ayat 1-10)',
    artist: 'Misyari Rasyid Al-Afasy',
    duration: '03:40',
    url: 'https://server8.mp3quran.net/afs/018.mp3',
    fallbackType: 'murottal'
  },
  {
    id: 'sholawat_nariyah',
    name: 'Sholawat Nariyah & Asyghil',
    artist: 'Majlis Sholawat Masjid',
    duration: '05:10',
    url: 'https://cdn.islamicfinder.org/audio/sholawat.mp3',
    fallbackType: 'sholawat'
  }
];
