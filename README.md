# SIPATEN KECAMATAN SEBERIDA - WHATSAPP CHATBOT & PORTAL PELAYANAN
**Sistem Informasi Pelayanan Administrasi Terpadu Kecamatan Berbasis Otomasi WhatsApp & Portal Digital 2026**
*Pemerintah Kabupaten Indragiri Hulu - Kantor Camat Seberida*

---

## 📌 Latar Belakang Inovasi
Pada dokumen proposal awal Kecamatan Seberida, pelayanan administrasi berbasis WhatsApp masih dioperasikan secara **manual** oleh petugas/admin loket. Hal tersebut menimbulkan kendala:
1. **Human Bottleneck:** Seluruh pesan masuk ditangani 1 orang admin secara berurutan sehingga terjadi keterlambatan respon saat antrean membludak.
2. **Format Data Tidak Standar:** Format pesan masyarakat tidak seragam sehingga admin harus berulang kali menanyakan NIK, nama, dan berkas. Risiko salah input data tinggi.
3. **Keterbatasan Jam Kerja:** Pelayanan manual hanya aktif pukul 08.00–16.00 WIB. Pesan di luar jam kerja tidak tertangani.
4. **Pelacakan Status Lambat:** Warga harus mengirim pesan manual untuk menanyakan status surat, dan petugas harus membongkar arsip manual.

Dengan dikembangkannya **SIPATEN WhatsApp Chatbot & Portal Terintegrasi**, seluruh proses pengajuan awal, validasi format NIK 16 digit, pembuatan nomor tiket otomatis, dan pelacakan status berjalan secara otomatis **24/7 tanpa antre**.

---

## 🌟 Fitur Utama Sistem

### 1. WhatsApp Chatbot Warga (Mobile View Simulator)
- **Menu Layanan Interaktif:**
  - 1️⃣ Pengajuan Surat Administrasi Baru (SKU, SKD, SKTM, Rekomendasi IUMK)
  - 2️⃣ Cek Status Permohonan (Pelacakan Tiket Realtime)
  - 3️⃣ Informasi Syarat & Jenis Layanan
  - 4️⃣ Jam Operasional & Lokasi Kantor Camat
  - 5️⃣ Panduan & Bantuan
- **Validasi Otomatis:**
  - Pengecekan 16 digit NIK secara otomatis dengan feedback interaktif.
  - Pilihan desa/kelurahan di Kecamatan Seberida (Pangkalan Kasai, Buluh Rampai, Seresam, Titian Resak, Sibabat, Kelesa, Beligan, Bukit Meranti).
  - Lampiran dokumen otomatis (KTP dan Surat Pengantar RT/RW).
- **Nomor Registrasi Unik:** Menghasilkan nomor tiket unik (contoh: `SPT-2026-0101`) yang tersimpan langsung ke database.
- **Smart Natural Language (FAQ):** Menjawab pertanyaan bebas seperti *"kantor camat buka jam berapa?"*, *"syarat bikin surat usaha apa ya"*, *"dimana kantor kecamatan seberida"*.

### 2. Portal Administrasi Kecamatan (Operator & Camat)
- **KPI Real-time:** Menampilkan total permohonan, antrean menunggu verifikasi, sedang diproses, dan selesai diterbitkan.
- **Tabel Antrean Permohonan:** Filter status, pencarian instan berdasarkan NIK / Nama / Tiket / Desa.
- **Modal Alur Verifikasi Sesuai SOP:**
  - Tahap 1: Verifikasi & Validasi Berkas (Loket Pelayanan)
  - Tahap 2: Konsep & Draf Surat (Kasi Pelayanan)
  - Tahap 3: Naikkan Tanda Tangan Camat (Sekcam & Camat Wisnu Subroto, S.Sos, M.Si)
  - Tahap 4: Terbitkan Dokumen & Kirim Notifikasi WhatsApp Selesai
  - Opsi: Tolak / Minta Perbaikan Berkas dengan alasan catatan perbaikan.
- **Live Push Notification WhatsApp:** Ketika petugas memperbarui status di portal, sistem otomatis mengirimkan notifikasi resmi ke WhatsApp pemohon.
- **Cetak Dokumen Resmi:** Pratinjau draf surat dengan **Kop Resmi Pemerintah Kabupaten Indragiri Hulu, Kecamatan Seberida**, Tanda Tangan Elektronik Camat, dan QR Code verifikasi dokumen.

### 3. Integrasi WhatsApp Gateway Nyata (API / Webhook Ready)
Sistem telah dilengkapi endpoint `/api/webhook/whatsapp` yang kompatibel dengan penyedia WhatsApp Gateway (Fonnte, Wablas, atau Meta WhatsApp Cloud API).

---

## 🚀 Cara Menjalankan Proyek

1. Masuk ke direktori proyek:
   ```powershell
   cd "C:\Users\LENOVO LOQ\.gemini\antigravity-ide\scratch\sipaten-chatbot"
   ```

2. Jalankan server:
   ```powershell
   npm start
   ```

3. Buka peramban (browser) di alamat:
   ```
   http://localhost:3000
   ```

---

## 📂 Struktur Berkas
```
sipaten-chatbot/
├── data/
│   └── applications.json       # Database penyimpanan permohonan surat
├── public/
│   ├── assets/
│   │   ├── sipaten_logo.jpg    # Lambang resmi SIPATEN Seberida
│   │   ├── sipaten_avatar.jpg  # Avatar petugas virtual WhatsApp Bot
│   │   ├── sample_ktp.jpg      # Contoh spesimen e-KTP
│   │   └── sample_surat.jpg    # Contoh spesimen surat pengantar RT/RW
│   ├── app.js                  # Logika interaktif frontend & SSE real-time
│   ├── index.html              # Tampilan dual-view WhatsApp + Admin Portal
│   └── style.css               # Desain CSS modern & WhatsApp layout
├── botEngine.js                # State machine & percakapan chatbot
├── database.js                 # Handler data & filter pencarian
├── package.json                # Konfigurasi dependensi Node.js
├── server.js                   # REST API Express, SSE event bus, & WA Webhook
└── README.md                   # Dokumentasi lengkap proyek
```
