# SIKAA — Sistem Informasi Kegiatan & Administrasi Masjid

Aplikasi web **gratis & open-source** untuk membantu administrasi masjid: dashboard, pencatatan keuangan, jadwal/waktu sholat, data pengurus, agenda, dan tampilan TV.

> Status: **MVP / siap dipakai**.  
> Data bisa disimpan di **database lokal (SQLite) di komputer masjid**. Build statis tetap bisa dipakai sebagai demo dengan fallback `localStorage`.

## Fitur utama
- **Dashboard** ringkasan informasi masjid.
- **Keuangan**: pencatatan pemasukan/pengeluaran dan ringkasan.
- **Jadwal & waktu sholat** (termasuk tarhim/adzan) yang bisa disesuaikan.
- **Manajemen/pengurus** masjid.
- **Agenda** kegiatan.
- **Tampilan TV** (mode layar untuk masjid), termasuk mode kiosk (`?kiosk=1`).
- **Pengaturan masjid**: nama, alamat, kota (untuk jadwal sholat), logo, rekening, dan keamanan login lokal.
- **Wizard setup awal** saat pertama kali dibuka di perangkat baru.
- **Database lokal**: data tersimpan otomatis di file SQLite di komputer masjid (bukan cloud).
- **Import/export data** (backup/restore) berbasis file JSON.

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
- **Penyimpanan**: SQLite lokal lewat server Node bawaan (fallback `localStorage` untuk build statis)
- **Server**: `node:http` + `node:sqlite` (tanpa dependensi backend tambahan; pada Node lama otomatis fallback ke file JSON)

## Menjalankan dengan database lokal (direkomendasikan)

Satu masjid = satu komputer = satu file database. Tidak perlu internet atau akun cloud.

```bash
npm install
npm run build      # sekali saat instalasi / setelah update kode
npm start          # buka http://localhost:3000
```

File database dibuat otomatis di `data/sikaa.db`. Untuk membackup, cukup salin file itu (atau unduh JSON lewat tombol export di aplikasi).

Cara paling mudah di Windows: klik dua kali `jalankan.bat`. Di Linux/Mac: `bash jalankan.sh`.

### Akses dari perangkat lain dalam masjid (opsional)
Server hanya bisa diakses dari komputer itu sendiri secara default. Kalau mau diakses dari HP/PC lain lewat WiFi yang sama:

```bash
HOST=0.0.0.0 npm start
```

Lalu buka `http://<alamat-IP-komputer>:3000` dari perangkat lain.

### Development
```bash
npm run dev:db     # menjalankan API (port 3001) + Vite (port 5173) sekaligus
```
Atau dua terminal terpisah: `npm run api` lalu `npm run dev`.

## Deploy statis / demo
Hasil `dist/` juga tetap bisa di-hosting statis apa pun (Netlify, GitHub Pages, dll). Mode ini memakai `localStorage` karena tidak ada server API.

Rilis file siap pakai:

```bash
bash scripts/build-release.sh 1.0.0
```

Hasilnya: `release/sikaa-v1.0.0.zip` — bisa diunggah ke GitHub Releases.

## Catatan penting (harap dibaca)
1. **Satu database per masjid**: data disimpan di `data/sikaa.db` pada komputer yang menjalankan server. Ui browser memakai `localStorage` sebagai cache dan menyalin perubahan ke database otomatis.
2. **Sinkron antar perangkat**: jika server diakses dari beberapa perangkat, perubahan terakhir yang menang. Untuk pemakaian satu komputer tidak ada masalah.
3. **Bukan keamanan tingkat server**: status login/PIN masih disimpan di `localStorage`. Cukup untuk pembatasan sederhana, **bukan** untuk data sangat sensitif.
4. **Ganti kredensial default sebelum dipakai**:
   - PIN default: `123456`
   - Akun default: `admin / admin123`
   - Ganti lewat menu **Pengaturan Masjid & File Data → Keamanan Login Admin**.
5. **Logo** disimpan sebagai data URL di dalam database/localStorage (tidak butuh upload server).
6. Saat pertama dibuka, muncul **wizard identitas masjid** (nama, alamat, kota jadwal sholat, logo).
7. Status penyimpanan (SQLite / localStorage) bisa dilihat di menu **Pengaturan Masjid → Penyimpanan Data**.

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
