# Aplikasi Sirine PAMSIMAS Desa (Android + Svelte)

Aplikasi sederhana untuk **mematikan/menyalakan sirine PAMSIMAS** dari HP Android. Dibuat dengan **Svelte + Vite** dan dibungkus menjadi aplikasi Android menggunakan **Capacitor**.

## Fitur

- Tombol besar **MATIKAN SIRINE** (perintah OFF)
- Tombol **Nyalakan Sirine** (perintah ON)
- Cek status sirine dari perangkat
- Pengaturan alamat perangkat (IP/URL), path endpoint, dan token opsional
- Konfigurasi tersimpan di HP (localStorage)
- Antarmuka Bahasa Indonesia, ramah layar HP

## Cara kerja

Aplikasi ini mengirim permintaan HTTP ke kontroler sirine (contoh: ESP8266/ESP32/relay web server) yang ada di jaringan yang sama.

Default endpoint:
- OFF: `GET http://IP-PERANGKAT/off`
- ON: `GET http://IP-PERANGKAT/on`
- STATUS: `GET http://IP-PERANGKAT/status`

> Sesuaikan alamat IP dan path dengan program di kontroler sirine Anda.

## Menjalankan di browser (uji coba)

```bash
cd pamsimas-siren
npm install
npm run dev
```

Buka alamat yang muncul (biasanya `http://localhost:5173`).

## Build menjadi aplikasi Android (APK)

### Syarat

- Node.js + npm
- Android Studio (SDK Android terpasang)
- Java/JDK sesuai kebutuhan Android Gradle Plugin

### Langkah

```bash
cd pamsimas-siren
npm install
npm run build

# inisialisasi Capacitor (sekali saja)
npx cap init PamsimasSiren id.desa.pamsimas.siren --web-dir=dist

# tambah platform Android (sekali saja)
npx cap add android

# sinkronkan file web ke proyek Android
npx cap sync android

# buka di Android Studio
npx cap open android
```

Lalu di Android Studio: **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

## Catatan penting untuk Android

1. **HTTP (non-HTTPS)**: jika kontroler memakai `http://` (IP lokal), aktifkan cleartext traffic di Android.
   Tambahkan pada `android/app/src/main/AndroidManifest.xml` di tag `<application ...>`:
   ```xml
   android:usesCleartextTraffic="true"
   ```
   Lalu jalankan `npx cap sync android` lagi.

2. **Izin internet**: pastikan ada permission di `AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.INTERNET" />
   ```

3. **Satu jaringan**: HP dan kontroler sirine harus terhubung ke jaringan Wi-Fi/LAN yang sama (atau kontroler punya IP yang bisa dijangkau dari HP).

4. **Format respons status**: aplikasi mengenali respons status yang mengandung `on/nyala/1/true` atau `off/mati/0/false`. Jika format perangkat Anda berbeda, sesuaikan logika di `src/App.svelte`.

## Struktur file

```
pamsimas-siren/
  index.html
  package.json
  vite.config.js
  svelte.config.js
  src/
    main.js
    app.css
    App.svelte
```

## Kustomisasi cepat

- Ubah endpoint default di `src/App.svelte` pada objek `defaultConfig`.
- Ubah nama paket Android (`id.desa.pamsimas.siren`) saat `cap init` sesuai kebutuhan desa.
