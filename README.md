# IPStory WA - Zero-Gallery WhatsApp Story Video Optimizer (storywanoblur)

Aplikasi web modern (*Single-Page Application*) berbasis **React 18**, **Tailwind CSS**, dan **FFmpeg.wasm** single-threaded yang dirancang khusus untuk mengoptimalkan video rekaman kamera iPhone (`.MOV`, 4K, 60fps, HDR / Dolby Vision) agar jernih maksimal di WhatsApp Story, dan langsung membagikannya via iOS Share Sheet **tanpa perlu mengunduh atau menyimpan file ke Galeri iPhone**.

---

## 🌟 Fitur Utama (Zero-Gallery / Direct Share Flow)

1. **Zero-Gallery Storage Clutter:**
   - Video diproses 100% secara lokal di memori browser (RAM Safari iOS) tanpa server backend.
   - Hasil optimasi tidak perlu diunduh manual ke galeri; langsung dipanggil melalui `navigator.share({ files: [outputFile] })` menggunakan objek `new File([blob], 'story-wa.mp4', { type: 'video/mp4' })`.
   - Native iOS Share Sheet terbuka & pengguna cukup mengetuk ikon **WhatsApp** &rarr; **Status Saya**.
2. **Anti-Buram & Anti-Overexposed (HDR to SDR Tone Mapping):**
   - iPhone secara bawaan merekam dalam format 10-bit HDR (HLG / Dolby Vision). Ketika diunggah langsung ke WhatsApp, video tampak putih silau dan pecah.
   - Aplikasi ini otomatis mengubah ruang warna ke standar **SDR BT.709 (`format=yuv420p`)** sehingga warna tetap natural dan kontras tajam.
3. **Parameter Encoding Sesuai Spesifikasi WhatsApp:**
   - **Skala Resolusi:** Lebar maksimal 720px dengan rasio aspek terjaga (`scale=720:-2`).
   - **Video Codec:** `libx264`, `-profile:v main`, `-preset fast`, `-crf 23`, `-maxrate 2800k`, `-bufsize 5600k`, `-r 30`.
   - **Audio Codec:** `aac`, `-b:a 128k`.
   - **Container:** `-movflags +faststart` (video dapat langsung diputar tanpa menunggu buffering penuh).
   - **Target Ukuran:** < 16MB agar server WhatsApp tidak melakukan kompresi ulang yang merusak kualitas.
4. **Stabilitas RAM Safari iOS:**
   - Menggunakan `@ffmpeg/ffmpeg` dan `@ffmpeg/core` versi single-threaded dari CDN (unpkg / jsDelivr) agar tidak melebihi batas alokasi memori WebProcess Safari (~1.4GB).
   - Pembersihan otomatis file virtual di MEMFS (`deleteFile`) setelah proses selesai.
5. **In-App Browser Auto-Detector:**
   - Mendeteksi secara cerdas jika tautan dibuka dari dalam aplikasi Instagram, TikTok, Facebook, LINE, dll.
   - Memberikan panduan visual untuk membuka tautan di browser Safari asli agar Web Share API dapat bekerja normal.

---

## 📁 Struktur Proyek

```text
d:\ipstory\
├── _headers                 # Header COOP/COEP untuk Cloudflare Pages & Netlify
├── vercel.json              # Konfigurasi header COOP/COEP untuk Vercel
├── standalone.html          # Versi mandiri (Single-File) tanpa build step
├── index.html               # Entry point HTML untuk Vite React SPA
├── package.json             # Manifest dependensi & script build
├── vite.config.ts           # Konfigurasi Vite & dev server header
├── tailwind.config.js       # Konfigurasi warna WhatsApp & font Tailwind
├── postcss.config.js
├── tsconfig.json
├── public/
│   ├── _headers             # Diikutsertakan saat build ke dist/
│   ├── vercel.json          # Diikutsertakan saat build ke dist/
│   └── favicon.svg
└── src/
    ├── main.tsx             # React DOM root entry
    ├── App.tsx              # State management & controller utama
    ├── index.css            # Tailwind directives & iOS notch styling
    ├── types/
    │   └── index.ts         # TypeScript interfaces & types
    ├── utils/
    │   ├── browserDetect.ts # Deteksi iOS, Safari, & In-App Browser
    │   └── formatters.ts    # Format byte, durasi, & kalkulasi persen hemat
    ├── services/
    │   └── ffmpegService.ts # Engine FFmpeg.wasm single-threaded & kompresi
    └── components/
        ├── Header.tsx             # Brand & status badge
        ├── InAppBrowserBanner.tsx # Peringatan browser in-app (Instagram/TikTok)
        ├── VideoUploader.tsx      # Picker video kamera iPhone (.MOV)
        ├── ProcessingView.tsx     # Progress bar real-time & live terminal log
        ├── ResultView.tsx         # Preview, komparasi MB, & tombol hijau WA
        └── TipsCard.tsx           # Edukasi teknis kompresi WhatsApp
```

---

## 🚀 Panduan Menjalankan Secara Lokal

### Prasyarat:
- Node.js versi 18+ atau 20+ / 22+

### Menjalankan Development Server:
```bash
npm run dev
```
Akses di browser Anda di `http://localhost:5173`.

> **Catatan Pengujian di iPhone:**
> Untuk menguji langsung di iPhone fisik pada jaringan Wi-Fi yang sama, jalankan dengan `npm run dev -- --host`, lalu buka alamat IP lokal komputer Anda di Safari iPhone (contoh: `http://192.168.1.10:5173`).

### Membangun untuk Produksi:
```bash
npm run build
```
Hasil build produksi siap saji akan berada di folder `dist/`.

---

## 🌐 Panduan Deploy ke Hosting (Vercel / Netlify / Cloudflare Pages)

Engine WebAssembly membutuhkan dua header keamanan HTTP pada server hosting:
1. `Cross-Origin-Opener-Policy: same-origin`
2. `Cross-Origin-Embedder-Policy: require-corp`

Semua file konfigurasi telah disertakan dan siap langsung dideploy:

### 1. Deploy ke Jagoan Hosting (cPanel / DirectAdmin)
Aplikasi ini **100% kompatibel dan sangat hemat resource** di Jagoan Hosting (bahkan di paket Shared Hosting termurah sekalipun), karena pemrosesan video berjalan di browser pengguna (RAM iPhone), bukan di server hosting.

Langkah-langkah:
1. Pastikan domain Anda sudah mengaktifkan **SSL / HTTPS** (Gratis via cPanel > *SSL/TLS Status* > *Run AutoSSL*). **HTTPS wajib aktif** agar fitur Web Share Sheet iOS dan WebAssembly dapat berjalan.
2. Jalankan `npm run build` di komputer lokal Anda (file konfigurasi `.htaccess` sudah otomatis ter-generate ke dalam folder `dist/`).
3. Buka **cPanel Jagoan Hosting** &rarr; masuk ke **File Manager** &rarr; buka folder `public_html/`.
4. Unggah seluruh isi di dalam folder `dist/` (termasuk berkas `.htaccess`, `index.html`, dan folder `assets/`).
5. Selesai! Web app langsung aktif dan siap digunakan pengunjung dari iPhone.

### 2. Deploy ke Vercel
- Proyek ini sudah dilengkapi dengan file `vercel.json` di root direktori.
- Anda cukup menghubungkan repository GitHub ke Vercel atau menjalankan perintah CLI:
  ```bash
  npx vercel
  ```
  Vercel akan otomatis mengenali Vite dan menerapkan header COOP/COEP.

### 3. Deploy ke Cloudflare Pages atau Netlify
- Proyek ini sudah dilengkapi dengan file `_headers` di root dan `public/_headers`.
- Pada pengaturan Build Cloudflare Pages / Netlify:
  - **Build command:** `npm run build`
  - **Build output directory:** `dist`

---

## 📱 Panduan Alur Pengguna di iPhone

1. Buka situs di **Safari iOS**.
2. Ketuk area **"Pilih Video Kamera iPhone"** dan pilih video dari Galeri (bisa berformat `.MOV`, 4K, atau HDR).
3. Ketuk **"Mulai Optimalkan untuk WhatsApp Story"**.
4. Tunggu progress bar selesai (sekitar 15-45 detik tergantung durasi dan tipe prosesor iPhone Bionic/A-series).
5. Layar hasil akan menampilkan perbandingan ukuran (misalnya dari **120 MB** menjadi **8 MB**).
6. Ketuk tombol besar berwarna hijau: **"Bagikan Langsung ke WhatsApp"**.
7. Lembar berbagi (iOS Share Sheet) akan muncul secara instan.
8. Ketuk ikon **WhatsApp** &rarr; pilih **"Status Saya"** &rarr; ketuk **Kirim**.
9. Selesai! Video Anda tampil tajam tanpa pecah dan memori galeri iPhone tetap bersih.

---

## ⚖️ Hak Cipta & Lisensi

Hak Cipta © 2026 atas nama **rfdeveloper**.
Situs Web Resmi: [www.rfdeveloper.cloud](https://www.rfdeveloper.cloud)
Seluruh hak cipta dilindungi undang-undang.
