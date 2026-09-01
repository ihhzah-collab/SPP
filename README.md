# EduPay Sekolah - Sistem Pembayaran & Notifikasi Tagihan Otomatis

Aplikasi web modern untuk manajemen keuangan sekolah, administrasi SPP, tagihan non-rutin berskema angsuran, kasir POS, cetak kuitansi resmi, portal wali murid, dan integrasi notifikasi WhatsApp.

---

## 🚀 Panduan Deploy ke GitHub & GitHub Pages

### 1. Push / Export Repository ke GitHub
Jika Anda mengunduh file ZIP dari AI Studio atau menggunakan Git lokal:
```bash
# Inisialisasi Git (jika belum ada)
git init
git add .
git commit -m "Initial commit - EduPay Sekolah"
git branch -M main

# Hubungkan ke repository GitHub Anda
git remote add origin https://github.com/USERNAME/REPOSITORY_NAME.git
git push -u origin main
```

---

### 2. Cara Mengaktifkan GitHub Pages (Otomatis dengan GitHub Actions)

Proyek ini telah dikonfigurasi dengan alur kerja **GitHub Actions (`.github/workflows/deploy.yml`)** dan `base: './'` pada `vite.config.ts`.

Langkah-langkah di GitHub:
1. Buka repository Anda di **GitHub**.
2. Masuk ke menu **Settings** > **Pages** (di bilah menu sebelah kiri).
3. Pada bagian **Build and deployment**:
   - Di dropdown **Source**, pilih **GitHub Actions**.
4. Selesai! Setiap kali Anda melakukan `git push` ke branch `main`, GitHub Actions akan otomatis mem-build dan mempublikasikan aplikasi Anda ke:
   `https://USERNAME.github.io/REPOSITORY_NAME/`

---

### 3. Menjalankan di Komputer Lokal (Localhost)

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

---

### 4. Deploy ke Platform Lain (Vercel / Netlify)

- **Vercel**: Cukup import repository GitHub Anda ke Vercel. Framework preset akan otomatis terdeteksi sebagai **Vite**.
- **Netlify**: Hubungkan repository GitHub, atur *Build command* ke `npm run build` dan *Publish directory* ke `dist`.
