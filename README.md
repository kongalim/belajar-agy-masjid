# SIKAA — Sistem Informasi Kegiatan & Administrasi Masjid

Aplikasi web **gratis & open-source** untuk membantu administrasi masjid: dashboard, pencatatan keuangan, jadwal/waktu sholat, data pengurus, agenda, dan tampilan TV.

> Status: **MVP / siap dipakai untuk uji coba & pemakaian sederhana**.  
> Data disimpan lokal di browser (belum ada server/database).

## Fitur utama
- **Dashboard** ringkasan informasi masjid.
- **Keuangan**: pencatatan pemasukan/pengeluaran dan ringkasan.
- **Jadwal & waktu sholat** (termasuk tarhim/adzan) yang bisa disesuaikan.
- **Manajemen/pengurus** masjid.
- **Agenda** kegiatan.
- **Tampilan TV** (mode layar untuk masjid), termasuk mode kiosk (`?kiosk=1`).
- **Pengaturan masjid**: nama, alamat, kota (untuk jadwal sholat), logo, rekening, dan keamanan login lokal.
- **Wizard setup awal** saat pertama kali dibuka di perangkat baru.
- **Import/export data** (backup/restore) berbasis file.

## Screenshot
<!-- Tambahkan screenshot agar posting promosi lebih menarik -->
<!-- Contoh:
![Dashboard](docs/screenshot-dashboard.png)
![Keuangan](docs/screenshot-keuangan.png)
![Tampilan TV](docs/screenshot-tv.png)
-->

_Belum ada screenshot di repo. Tambahkan gambar ke folder `docs/` lalu tampilkan di bagian ini sebelum promosi._

## Teknologi
- **Frontend**: Svelte 5 + Vite + Tailwind CSS
- **Ikon**: `@lucide/svelte`
- **Penyimpanan**: `localStorage` browser (tanpa backend)

## Menjalankan secara lokal

```bash
npm install
npm run dev        # http://localhost:5173
```

Build produksi:

```bash
npm run build      # hasil di folder dist/
npm run preview    # pratinjau hasil build
```

## Deploy / bagikan
Aplikasi ini **statis** (hasil `dist/` bisa dipasang di hosting statis apa pun).

- **Hosting statis**: Netlify, Vercel, GitHub Pages, Cloudflare Pages, atau web server biasa.
- **Rilis file siap pakai**:

```bash
bash scripts/build-release.sh 1.0.0
```

Hasilnya: `release/sikaa-v1.0.0.zip` (isi folder `dist/`) — bisa diunggah ke GitHub Releases.

## Catatan penting (harap dibaca)
1. **Data lokal per perangkat**: data tersimpan di `localStorage` browser/perangkat. Belum ada sinkronisasi antar perangkat dan belum ada database bersama.
2. **Bukan keamanan tingkat server**: status login/PIN disimpan di `localStorage`. Cukup untuk pembatasan sederhana, **bukan** untuk data sensitif.
3. **Ganti kredensial default sebelum dipakai bersama**:
   - PIN default: `123456`
   - Akun default: `admin / admin123`
   - Ganti lewat menu **Pengaturan Masjid & File Data → Keamanan Login Admin**.
4. **Logo** disimpan sebagai data URL di `localStorage` (tidak butuh server upload).
5. Saat pertama dibuka di perangkat baru, akan muncul **wizard identitas masjid** (nama, alamat, kota jadwal sholat, logo).

## Format data contoh
Lihat folder `public/data/` untuk contoh format data (`keuangan.json`, `management.json`, `settings.json`).

## Kontribusi
Kontribusi, saran, dan perbaikan bug sangat welcome. Silakan buka *issue* atau *pull request*.

## Dukungan
Proyek ini dibagikan gratis. Kalau bermanfaat dan ingin traktir kopi, bisa lewat:

- Sociabuzz: https://sociabuzz.com/kongme/tribe
- Sociabuzz (support): https://sociabuzz.com/kongme

Terima kasih atas dukungannya 🙏

## Lisensi
[MIT](./LICENSE) — bebas dipakai dan dikembangkan. Lihat juga [EULA.md](./EULA.md) untuk catatan penggunaan.
