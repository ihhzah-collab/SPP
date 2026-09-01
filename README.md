# EduPay Sekolah - Sistem Pembayaran & Notifikasi Tagihan Otomatis

Aplikasi web modern untuk manajemen keuangan sekolah, administrasi SPP, tagihan non-rutin berskema angsuran, kasir POS, cetak kuitansi resmi, portal wali murid, dan integrasi notifikasi WhatsApp.

---

## ⚡ Panduan Deploy ke Vercel (Paling Cepat & Mudah)

Aplikasi ini sudah dilengkapi berkas `vercel.json` dan dikonfigurasi khusus untuk platform **Vercel** (SPA rewrite fallback & asset caching).

### Cara 1: Deploy Langsung via Dashboard Vercel (Rekomendasi)
1. Buka [https://vercel.com](https://vercel.com) dan login menggunakan akun GitHub Anda.
2. Klik tombol **"Add New..."** lalu pilih **"Project"**.
3. Pilih repository GitHub Anda (`ihhzah-collab/SPP` atau repository EduPay Anda) lalu klik **"Import"**.
4. Di bagian **Configure Project**:
   - **Framework Preset**: `Vite` (terdeteksi otomatis)
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `dist` (default)
   - **Install Command**: `npm install` (default)
5. Klik **"Deploy"**.
6. Selesai! Dalam hitungan detik, aplikasi Anda aktif di domain gratis Vercel seperti `https://edupay-sekolah.vercel.app` (atau nama kustom yang Anda tentukan).

---

### Cara 2: Deploy menggunakan Vercel CLI (Terminal)
Jika Anda menggunakan komputer lokal:
```bash
# 1. Install Vercel CLI secara global (jika belum)
npm install -g vercel

# 2. Login ke akun Vercel Anda
vercel login

# 3. Jalankan perintah deploy (langsung ke production)
vercel --prod
```

---

## 🚀 Panduan Deploy ke GitHub & GitHub Pages

### 1. Push / Export Repository ke GitHub
```bash
git init
git add .
git commit -m "Initial commit - EduPay Sekolah"
git branch -M main
git remote add origin https://github.com/USERNAME/REPOSITORY_NAME.git
git push -u origin main
```

### 2. GitHub Pages (Otomatis dengan GitHub Actions)
1. Buka repository Anda di **GitHub**.
2. Masuk ke **Settings** > **Pages**.
3. Di dropdown **Source**, pilih **GitHub Actions**.

---

## 💻 Menjalankan di Komputer Lokal (Localhost)

Pastikan telah terpasang **Node.js (v18+)**:

```bash
# 1. Install dependencies
npm install

# 2. Jalankan development server
npm run dev

# 3. Build untuk produksi (output di folder /dist)
npm run build

# 4. Preview hasil build produksi secara lokal
npm run preview
```
