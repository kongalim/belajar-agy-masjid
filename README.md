# SIKAA — Sistem Informasi Kegiatan & Administrasi Masjid

> Nama folder proyek: `belajar-agy-masjid`

Aplikasi web untuk masjid: dashboard, pencatatan keuangan, jadwal & waktu sholat (tarhim/adzan), data pengurus, agenda, dan tampilan TV.

## Teknologi

- **Frontend**: Svelte 5 + Vite + Tailwind CSS
- **Dependensi**: `@lucide/svelte` (ikon)
- **Penyimpanan**: `localStorage` browser (belum ada server/database)

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # hasil build di folder dist/
npm run preview    # melihat hasil build
```

## Membagikan / menjual aplikasi

Aplikasi ini murni statis. Untuk menyerahkan ke pemakai:

```bash
bash scripts/build-release.sh 1.0.0
```

Hasilnya: `release/belajar-agy-v1.0.0.zip` — tinggal diekstrak ke web server atau hosting statis apa pun.

## Alur kode & update (GitHub)

- Cabang **`master`** = kode produksi / "master" yang dipakai untuk rilis.
- Perubahan dibuat di cabang lain, misalnya `fitur/laporan-baru`, lalu digabung ke `master`.
- Setiap rilis diberi tag: `git tag -a v1.0.0 -m "Rilis 1.0.0"` lalu `git push origin master --tags`.
- File rilis (`release/*.zip`) diunggah ke **GitHub Releases** agar pembeli bisa mengunduh versi terbaru.
- Repo disarankan **private** bila kode ingin dijual.

## Catatan penting sebelum dipakai di masjid lain

1. Saat pertama kali dibuka di perangkat baru, muncul **wizard identitas masjid** (nama, alamat, kota untuk jadwal sholat, dan logo). Semua bisa diubah lagi lewat menu **Pengaturan Masjid** (perlu login admin). Logo disimpan di `localStorage` sebagai data URL, jadi tidak perlu file atau server tambahan.
2. Nama/alamat masjid dan rekening default ada di `src/lib/storage.js` (`DEFAULT_SETTINGS`). Ganti atau isi lewat menu **Pengaturan** saat pertama kali dipakai.
3. Data tersimpan **per browser/perangkat** di `localStorage`. Belum ada sinkronisasi antarperangkat dan belum ada database bersama.
4. Status login juga disimpan di `localStorage`, jadi ini **bukan pengamanan tingkat server**. Jangan dipakai untuk data sensitif tanpa tambahan backend/auth yang proper.
5. PIN default **123456** dan akun **admin / admin123** dipakai saat awal. **Ganti segera** lewat menu **Pengaturan Masjid & File Data → Keamanan Login Admin** sebelum dibagikan ke masjid lain.
6. File contoh di `public/data/` bisa dipakai sebagai referensi format data.

## Lisensi

Lihat `LICENSE` dan `EULA.md`. Kode ini bersifat **proprietary**: tidak boleh disalin, dipakai ulang, atau dijual kembali tanpa izin tertulis pemilik.
