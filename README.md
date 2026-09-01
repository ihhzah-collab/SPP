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

## 💾 Penyimpanan Data Otomatis & Keamanan Data (Persistence)

1. **Penyimpanan Otomatis (Auto-Save Local Storage):**
   - Setiap kali Anda menambah siswa, mencetak kuitansi, mengubah tarif SPP, menginput pembayaran kasir, atau memperbarui pengaturan sekolah, **semua perubahan langsung otomatis tersimpan** di penyimpanan lokal browser (*LocalStorage Engine v2*).
   - Perubahan data **tidak akan hilang** meskipun aplikasi di-refresh, browser ditutup, atau aplikasi di-redeploy ke versi baru pada domain yang sama.

2. **Pencadangan & Pemindahan Data Antar Perangkat / Domain:**
   - Untuk memindahkan database ke laptop lain atau domain baru:
     - Buka menu **Pengaturan** > **Cadangkan & Pulihkan (Backup & Restore)** atau klik tombol **"Cadangkan Data"** di bagian atas navbar.
     - Klik **"Unduh Cadangan JSON"**.
     - Di domain/perangkat baru, unggah berkas `.json` tersebut melalui menu **Pulihkan Data**.

3. **Menyimpan Perubahan Kode ke Repositori (Git & Deployment):**
   Setiap kali melakukan pembaruan kode dan ingin mengunggahnya ke hosting / GitHub Actions / Vercel:
   ```bash
   # 1. Tandai semua berkas perubahan
   git add .

   # 2. Buat catatan commit
   git commit -m "feat: simpan perubahan terbaru dan update konfigurasi"

   # 3. Kirim (push) ke GitHub untuk memicu auto-deploy
   git push origin main
   ```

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
