# MASHLE — Aplikasi Edukasi Workout Pemula

Aplikasi mobile full-stack edukasi olahraga fisik untuk pemula bergaya game dengan sistem XP, streak harian, nyawa (hearts), peta belajar zig-zag, animasi gerakan SVG 60fps, peta recovery otot interaktif, nutrisi lokal Indonesia, dan kalkulator kebugaran.

> **Catatan Edukasi & Keselamatan:** Seluruh konten di MASHLE bersifat edukasi umum, bukan saran medis. Hentikan latihan jika merasakan nyeri tajam atau pusing, dan konsultasikan ke tenaga kesehatan profesional bila memiliki kondisi kesehatan tertentu.

---

## Struktur Monorepo

```text
/backend   -> Node.js + Express + TypeScript + PostgreSQL (Neon)
/mobile    -> React Native + Expo SDK 58 + Expo Router + Reanimated 4 + SVG
```

---

## 1. Setup Database Neon (Serverless PostgreSQL)

1. Daftar / login ke [Neon](https://neon.tech) dan buat project baru (misal `mashle`).
2. Salin **Connection String** (format: `postgresql://USER:PASSWORD@ep-xxxx.aws.neon.tech/neondb?sslmode=require`).
3. Masuk ke folder `backend` dan salin `.env.example` menjadi `.env`:
   ```bash
   cd backend
   cp .env.example .env
   ```
4. Isi `DATABASE_URL` dengan connection string Neon kamu dan ubah `JWT_SECRET` menjadi string acak minimal 32 karakter.
5. Instal dependensi, jalankan migrasi SQL, dan isi data seed (6 unit × 3 level × 6 soal = 108 soal, 28 gerakan, 11 kelompok otot, 10 makanan lokal, 8 badge):
   ```bash
   npm install
   npm run migrate
   npm run seed
   ```

---

## 2. Menjalankan Backend Secara Lokal

```bash
cd backend
npm run dev
```

Server akan berjalan di `http://localhost:4000` (health check: `GET http://localhost:4000/health`).

Menjalankan unit & integration test backend (menggunakan PostgreSQL in-memory `PGlite` sehingga tidak mengubah database Neon):
```bash
cd backend
npm test
npm run typecheck
```

---

## 3. Menjalankan Aplikasi Mobile di Expo Go

1. Masuk ke folder `mobile` dan salin `.env.example` menjadi `.env`:
   ```bash
   cd mobile
   cp .env.example .env
   ```
2. Atur `EXPO_PUBLIC_API_URL`:
   - **Android Emulator**: `http://10.0.2.2:4000`
   - **Expo Go di HP fisik (satu Wi-Fi dengan PC)**: ganti ke IP lokal PC, misal `http://192.168.1.15:4000`
3. Instal dependensi & jalankan Expo:
   ```bash
   npm install
   npx expo start
   ```
4. Scan QR code dengan aplikasi **Expo Go** (Android/iOS) atau tekan `a` untuk Android Emulator.

---

## 4. Deploy Backend Gratis (Vercel / Render / Railway)

### Opsi A: Vercel (Gratis Tanpa Kartu Kredit — Direkomendasikan)
1. Push repository ke GitHub.
2. Buka [Vercel](https://vercel.com), klik **Add New -> Project**, pilih repo ini.
3. Atur **Root Directory** ke `backend` (file `backend/vercel.json` dan `backend/api/index.ts` sudah siap).
4. Tambahkan Environment Variables: `DATABASE_URL` (Neon), `JWT_SECRET`, `NODE_ENV=production`.
5. Klik **Deploy** — backend akan aktif 24 jam tanpa perlu laptop menyala (`GET https://<project>.vercel.app/health`).

### Opsi B: Render.com
1. Push repository ke GitHub.
2. Buat **Web Service** baru di Render, pilih **Root Directory**: `backend`.
3. **Build Command**: `npm install && npm run build`
4. **Start Command**: `npm start`
5. Tambahkan Environment Variables: `DATABASE_URL` (Neon), `JWT_SECRET`, `NODE_ENV=production`.

### Opsi C: Railway.app
1. Buat project baru -> Deploy from GitHub repo -> atur root directory `/backend`.
2. Tambahkan variables `DATABASE_URL` dan `JWT_SECRET`.
3. Railway otomatis menjalankan `npm run build` dan `npm start`.

---

## 5. Build APK Android via EAS Build

1. Pastikan `EXPO_PUBLIC_API_URL` di `mobile/.env` (atau EAS Secrets) mengarah ke URL backend publik (misal URL Render/Railway).
2. Login ke akun Expo & konfigurasi project EAS:
   ```bash
   cd mobile
   npm install -g eas-cli
   eas login
   eas build:configure
   ```
3. Build APK siap instal (`preview` profile di `eas.json`):
   ```bash
   eas build -p android --profile preview
   ```
4. Setelah selesai, unduh file `.apk` dari tautan yang diberikan EAS dan instal langsung di perangkat Android.
