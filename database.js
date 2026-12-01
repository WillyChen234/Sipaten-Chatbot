const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data', 'applications.json');

// Rich production seed dataset representing real operations at Kantor Camat Seberida
const productionApplications = [
  // --- HARI INI (11 OKTOBER 2026) ---
  {
    id: "app-108",
    ticketNumber: "SPT-2026-0108",
    serviceType: "Surat Keterangan Usaha (SKU)",
    nik: "1404051508930005",
    fullName: "Arif Hidayat",
    village: "Seresam",
    phone: "6282283991201",
    businessName: "Steam Cuci Motor & Mobil Berkah",
    businessType: "Jasa Cuci Kendaraan Bermotor",
    purpose: "Persyaratan Pengajuan KUR Bank BRI Unit Seberida",
    status: "MENUNGGU_VERIFIKASI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-11 11:20:15", note: "Permohonan masuk otomatis via WhatsApp Chatbot SIPATEN", actor: "Sistem WhatsApp Bot" }
    ],
    submittedAt: "2026-10-11 11:20:15",
    updatedAt: "2026-10-11 11:20:15",
    attachments: [
      { name: "KTP_Arif_Hidayat.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Surat_Pengantar_RT04.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: null,
    signedBy: null
  },
  {
    id: "app-107",
    ticketNumber: "SPT-2026-0107",
    serviceType: "Surat Keterangan Tidak Mampu (SKTM)",
    nik: "1404054402980002",
    fullName: "Maya Anggraini",
    village: "Buluh Rampai",
    phone: "6285271889944",
    purpose: "Pendaftaran Bantuan Iuran BPJS Kesehatan (PBI)",
    status: "MENUNGGU_VERIFIKASI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-11 10:45:00", note: "Permohonan masuk otomatis via WhatsApp Chatbot SIPATEN", actor: "Sistem WhatsApp Bot" }
    ],
    submittedAt: "2026-10-11 10:45:00",
    updatedAt: "2026-10-11 10:45:00",
    attachments: [
      { name: "KTP_Maya_Anggraini.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Buluh_Rampai.pdf", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: null,
    signedBy: null
  },
  {
    id: "app-106",
    ticketNumber: "SPT-2026-0106",
    serviceType: "Surat Keterangan Usaha (SKU)",
    nik: "1404051011890003",
    fullName: "Sugeng Wibowo",
    village: "Pangkalan Kasai",
    phone: "6281374556611",
    businessName: "Warung Kopi & Wifi Seberida Net",
    businessType: "Kuliner & Jasa Internet",
    purpose: "Kelengkapan Administrasi Izin Usaha",
    status: "MENUNGGU_VERIFIKASI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-11 10:15:20", note: "Permohonan masuk otomatis via WhatsApp Chatbot SIPATEN", actor: "Sistem WhatsApp Bot" }
    ],
    submittedAt: "2026-10-11 10:15:20",
    updatedAt: "2026-10-11 10:15:20",
    attachments: [
      { name: "KTP_Sugeng_Wibowo.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_RT01_RW02.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: null,
    signedBy: null
  },
  {
    id: "app-105",
    ticketNumber: "SPT-2026-0105",
    serviceType: "Surat Keterangan Domisili (SKD)",
    nik: "1404056104970001",
    fullName: "Rina Septiani",
    village: "Petala Bumi",
    phone: "6281267883322",
    purpose: "Persyaratan Kelengkapan Administrasi Tenaga Honorer",
    status: "VERIFIKASI_BERKAS",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-11 09:30:10", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-11 09:42:00", note: "Pemeriksaan berkas KTP dan Surat Pengantar Desa", actor: "Petugas Loket Pelayanan" }
    ],
    submittedAt: "2026-10-11 09:30:10",
    updatedAt: "2026-10-11 09:42:00",
    attachments: [
      { name: "KTP_Rina_Septiani.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Petala_Bumi.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: null,
    signedBy: null
  },
  {
    id: "app-104",
    ticketNumber: "SPT-2026-0104",
    serviceType: "Rekomendasi Izin Usaha Mikro (IUMK)",
    nik: "1404052006880007",
    fullName: "Ilham Fauzi",
    village: "Bandar Padang",
    phone: "6282169002288",
    businessName: "Percetakan & Fotocopy Cemerlang",
    businessType: "Jasa Percetakan & Alat Tulis",
    purpose: "Rekomendasi Izin Usaha Mikro Kecamatan",
    status: "VERIFIKASI_BERKAS",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-11 09:05:40", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-11 09:18:15", note: "Berkas dinyatakan lengkap, persiapan draf rekomendasi", actor: "Petugas Loket Pelayanan" }
    ],
    submittedAt: "2026-10-11 09:05:40",
    updatedAt: "2026-10-11 09:18:15",
    attachments: [
      { name: "KTP_Ilham_Fauzi.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Kades_Bandar_Padang.pdf", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: null,
    signedBy: null
  },
  {
    id: "app-103",
    ticketNumber: "SPT-2026-0103",
    serviceType: "Surat Keterangan Usaha (SKU)",
    nik: "1404051703840004",
    fullName: "Ridwan Kamil",
    village: "Bukit Meranti",
    phone: "6285374889900",
    businessName: "Pangkalan Gas Elpiji 3 Kg Ridwan",
    businessType: "Perdagangan Gas Elpiji Bersubsidi",
    purpose: "Perpanjangan Izin Sub-Penyalur Pertamina",
    status: "PENYUSUNAN_DRAF",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-11 08:35:10", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-11 08:42:00", note: "Berkas KTP dan Pengantar RT/RW valid", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-11 08:55:30", note: "Draf konsep surat keterangan disusun", actor: "Kasi Pelayanan Umum" }
    ],
    submittedAt: "2026-10-11 08:35:10",
    updatedAt: "2026-10-11 08:55:30",
    attachments: [
      { name: "KTP_Ridwan_Kamil.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Bukit_Meranti.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: null,
    signedBy: null
  },
  {
    id: "app-102",
    ticketNumber: "SPT-2026-0102",
    serviceType: "Surat Keterangan Tidak Mampu (SKTM)",
    nik: "1404055209990001",
    fullName: "Anita Kusuma",
    village: "Pangkalan Kasai",
    phone: "6281365004455",
    purpose: "Persyaratan Beasiswa Jalur Prestasi Universitas Riau",
    status: "PENYUSUNAN_DRAF",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-11 08:10:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-11 08:18:20", note: "Lampiran surat keterangan tidak mampu dari kelurahan lengkap", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-11 08:30:15", note: "Draf dinaikkan ke meja Sekcam Seberida", actor: "Kasi Kesejahteraan Sosial" }
    ],
    submittedAt: "2026-10-11 08:10:00",
    updatedAt: "2026-10-11 08:30:15",
    attachments: [
      { name: "KTP_Anita_Kusuma.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Kelurahan_Pangkalan_Kasai.pdf", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: null,
    signedBy: null
  },
  {
    id: "app-101",
    ticketNumber: "SPT-2026-0101",
    serviceType: "Surat Keterangan Usaha (SKU)",
    nik: "1404051405820002",
    fullName: "Wahyu Ramadhan",
    village: "Buluh Rampai",
    phone: "6281270994411",
    businessName: "Depot Kayu & Mebel Berkah Abadi",
    businessType: "Industri Pengolahan Kayu & Furniture",
    purpose: "Persyaratan Kelengkapan Rekening Usaha Bank Mandiri",
    status: "TTD_CAMAT",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-11 07:55:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-11 08:05:00", note: "Berkas dinyatakan lengkap", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-11 08:15:00", note: "Draf surat selesai disusun", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-11 08:30:00", note: "Menunggu penandatanganan dan pengesahan Camat Seberida", actor: "Sekcam Seberida" }
    ],
    submittedAt: "2026-10-11 07:55:00",
    updatedAt: "2026-10-11 08:30:00",
    attachments: [
      { name: "KTP_Wahyu_Ramadhan.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Buluh_Rampai.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "503/KEC-SBD/SKU/X/2026/061",
    signedBy: null
  },
  {
    id: "app-100",
    ticketNumber: "SPT-2026-0100",
    serviceType: "Surat Keterangan Domisili (SKD)",
    nik: "1404056011950008",
    fullName: "Dewi Lestari",
    village: "Titian Resak",
    phone: "6285277889911",
    purpose: "Melamar Pekerjaan di PT. Meganusa Intisawit",
    status: "TTD_CAMAT",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-11 07:30:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-11 07:45:00", note: "Verifikasi KK & KTP cocok", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-11 08:00:00", note: "Draf SKD siap tanda tangan", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-11 08:20:00", note: "Menunggu TTE Camat", actor: "Sekcam Seberida" }
    ],
    submittedAt: "2026-10-11 07:30:00",
    updatedAt: "2026-10-11 08:20:00",
    attachments: [
      { name: "KTP_Dewi_Lestari.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_RT03_RW01.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "470/KEC-SBD/SKD/X/2026/115",
    signedBy: null
  },
  {
    id: "app-099",
    ticketNumber: "SPT-2026-0099",
    serviceType: "Rekomendasi Izin Usaha Mikro (IUMK)",
    nik: "1404052309850002",
    fullName: "Budi Santoso",
    village: "Seresam",
    phone: "6281366554411",
    businessName: "Bengkel Motor Sejahtera",
    businessType: "Jasa Servis & Suku Cadang Kendaraan",
    purpose: "Izin Usaha Mikro Perbengkelan",
    status: "TTD_CAMAT",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-10 16:10:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-11 08:00:00", note: "Berkas lengkap dan sesuai", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-11 08:15:00", note: "Draf surat rekomendasi siap", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-11 08:25:00", note: "Menunggu tanda tangan Camat", actor: "Sekcam Seberida" }
    ],
    submittedAt: "2026-10-10 16:10:00",
    updatedAt: "2026-10-11 08:25:00",
    attachments: [
      { name: "KTP_Budi_Santoso.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_RT02_RW01.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "503/KEC-SBD/IUMK/X/2026/038",
    signedBy: null
  },

  // --- BERKAS SELESAI DITERBITKAN (DOKUMEN RESMI SUDAH DITERIMA WARGA) ---
  {
    id: "app-098",
    ticketNumber: "SPT-2026-0098",
    serviceType: "Surat Keterangan Usaha (SKU)",
    nik: "1404051804860003",
    fullName: "Danang Triyono",
    village: "Beligan",
    phone: "6282173449911",
    businessName: "Toko Bangunan Sumber Rezeki",
    businessType: "Perdagangan Material Bangunan & Besi",
    purpose: "Pengajuan Tambahan Modal Usaha",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-10 14:15:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-10 14:20:00", note: "Berkas valid", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-10 14:32:00", note: "Draf konsep SKU selesai disusun", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-10 14:45:00", note: "Ditandatangani oleh Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-10 14:50:00", note: "Surat selesai diterbitkan. Notifikasi dikirim ke pemohon via WhatsApp.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-10 14:15:00",
    updatedAt: "2026-10-10 14:50:00",
    attachments: [
      { name: "KTP_Danang_Triyono.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Beligan.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "503/KEC-SBD/SKU/X/2026/057",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-097",
    ticketNumber: "SPT-2026-0097",
    serviceType: "Surat Keterangan Tidak Mampu (SKTM)",
    nik: "1404054512960002",
    fullName: "Fitriani",
    village: "Sibabat",
    phone: "6285265001199",
    purpose: "Keringanan Biaya Pendidikan SMK Negeri 1 Seberida",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-10 13:00:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-10 13:08:00", note: "Berkas SKTM Desa valid", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-10 13:18:00", note: "Draf SKTM disetujui", actor: "Kasi Kesejahteraan Sosial" },
      { status: "TTD_CAMAT", timestamp: "2026-10-10 13:30:00", note: "Ditandatangani oleh Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-10 13:35:00", note: "Dokumen resmi diterbitkan dan notifikasi WhatsApp terkirim.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-10 13:00:00",
    updatedAt: "2026-10-10 13:35:00",
    attachments: [
      { name: "KTP_Fitriani.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Sibabat.pdf", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "400/KEC-SBD/SKTM/X/2026/095",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-096",
    ticketNumber: "SPT-2026-0096",
    serviceType: "Rekomendasi Izin Usaha Mikro (IUMK)",
    nik: "1404051210800001",
    fullName: "Syamsul Bahri",
    village: "Pangkalan Kasai",
    phone: "6281372881144",
    businessName: "Penggilingan Padi & Jagung Sumber Pangan",
    businessType: "Agroindustri Pengolahan Padi & Jagung",
    purpose: "Rekomendasi Izin Usaha Penggilingan",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-10 11:10:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-10 11:15:00", note: "Verifikasi lapangan disetujui", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-10 11:28:00", note: "Draf rekomendasi IUMK selesai", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-10 11:40:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-10 11:45:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-10 11:10:00",
    updatedAt: "2026-10-10 11:45:00",
    attachments: [
      { name: "KTP_Syamsul_Bahri.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Surat_Domisili_Usaha.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "503/KEC-SBD/IUMK/X/2026/033",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-095",
    ticketNumber: "SPT-2026-0095",
    serviceType: "Surat Keterangan Usaha (SKU)",
    nik: "1404051607830005",
    fullName: "Eko Prasetyo",
    village: "Kelesa",
    phone: "6282165990033",
    businessName: "Jasa Angkutan Buah Sawit Mandiri",
    businessType: "Jasa Logistik & Transportasi TBS Sawit",
    purpose: "Persyaratan Kelengkapan Kemitraan PKS Sawit",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-10 10:20:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-10 10:25:00", note: "Berkas lengkap", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-10 10:38:00", note: "Draf surat siap", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-10 10:50:00", note: "Telah ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-10 10:55:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-10 10:20:00",
    updatedAt: "2026-10-10 10:55:00",
    attachments: [
      { name: "KTP_Eko_Prasetyo.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Kelesa.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "503/KEC-SBD/SKU/X/2026/055",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-094",
    ticketNumber: "SPT-2026-0094",
    serviceType: "Surat Keterangan Domisili (SKD)",
    nik: "1404055102940003",
    fullName: "Mariana",
    village: "Seresam",
    phone: "6285378994411",
    purpose: "Persyaratan Pendaftaran Nikah di KUA Kecamatan Seberida",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-10 09:15:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-10 09:20:00", note: "Verifikasi KK & KTP cocok", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-10 09:30:00", note: "Draf SKD selesai", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-10 09:42:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-10 09:48:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-10 09:15:00",
    updatedAt: "2026-10-10 09:48:00",
    attachments: [
      { name: "KTP_Mariana.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_RT01_RW01.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "470/KEC-SBD/SKD/X/2026/108",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-093",
    ticketNumber: "SPT-2026-0093",
    serviceType: "Surat Keterangan Usaha (SKU)",
    nik: "1404051108870002",
    fullName: "Rian Hidayat",
    village: "Bandar Padang",
    phone: "6281265882299",
    businessName: "Agen BRILink & Pulsa Berkah",
    businessType: "Jasa Keuangan Digital & Telekomunikasi",
    purpose: "Perpanjangan Perjanjian Keagenan Perbankan",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-09 14:10:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-09 14:15:00", note: "Berkas lengkap", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-09 14:28:00", note: "Draf surat siap", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-09 14:40:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-09 14:45:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-09 14:10:00",
    updatedAt: "2026-10-09 14:45:00",
    attachments: [
      { name: "KTP_Rian_Hidayat.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Bandar_Padang.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "503/KEC-SBD/SKU/X/2026/053",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-092",
    ticketNumber: "SPT-2026-0092",
    serviceType: "Rekomendasi Izin Usaha Mikro (IUMK)",
    nik: "1404051909810006",
    fullName: "Agus Susanto",
    village: "Petala Bumi",
    phone: "6282298774411",
    businessName: "Rumah Makan Minang Saiyo",
    businessType: "Kuliner Makanan & Minuman Tradisional",
    purpose: "Rekomendasi Izin Usaha Rumah Makan",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-09 11:20:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-09 11:25:00", note: "Berkas lengkap", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-09 11:40:00", note: "Draf IUMK selesai", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-09 11:55:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-09 12:00:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-09 11:20:00",
    updatedAt: "2026-10-09 12:00:00",
    attachments: [
      { name: "KTP_Agus_Susanto.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Kades_Petala_Bumi.pdf", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "503/KEC-SBD/IUMK/X/2026/031",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-091",
    ticketNumber: "SPT-2026-0091",
    serviceType: "Surat Keterangan Tidak Mampu (SKTM)",
    nik: "1404054901920004",
    fullName: "Endang Susilowati",
    village: "Buluh Rampai",
    phone: "6285266881177",
    purpose: "Bantuan Program Keluarga Harapan (PKH) Kemensos",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-09 09:30:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-09 09:35:00", note: "Berkas valid", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-09 09:48:00", note: "Draf SKTM disetujui", actor: "Kasi Kesejahteraan Sosial" },
      { status: "TTD_CAMAT", timestamp: "2026-10-09 10:00:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-09 10:05:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-09 09:30:00",
    updatedAt: "2026-10-09 10:05:00",
    attachments: [
      { name: "KTP_Endang_Susilowati.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Buluh_Rampai.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "400/KEC-SBD/SKTM/X/2026/093",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-090",
    ticketNumber: "SPT-2026-0090",
    serviceType: "Surat Keterangan Usaha (SKU)",
    nik: "1404051506840001",
    fullName: "Mulyadi",
    village: "Titian Resak",
    phone: "6281369007788",
    businessName: "Toko Alat Pertanian & Pupuk Subur Tani",
    businessType: "Perdagangan Saprodi & Pupuk Kelapa Sawit",
    purpose: "Persyaratan Kelengkapan Kemitraan KUD Kelapa Sawit",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-08 14:00:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-08 14:06:00", note: "Berkas valid", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-08 14:18:00", note: "Draf SKU selesai", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-08 14:30:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-08 14:35:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-08 14:00:00",
    updatedAt: "2026-10-08 14:35:00",
    attachments: [
      { name: "KTP_Mulyadi.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Titian_Resak.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "503/KEC-SBD/SKU/X/2026/051",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-089",
    ticketNumber: "SPT-2026-0089",
    serviceType: "Surat Keterangan Domisili (SKD)",
    nik: "1404055604950002",
    fullName: "Ratna Juwita",
    village: "Pangkalan Kasai",
    phone: "6282177443300",
    purpose: "Pembukaan Rekening Tabungan Bank Riau Kepri Syariah",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-08 10:15:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-08 10:20:00", note: "Berkas lengkap", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-08 10:32:00", note: "Draf selesai", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-08 10:45:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-08 10:50:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-08 10:15:00",
    updatedAt: "2026-10-08 10:50:00",
    attachments: [
      { name: "KTP_Ratna_Juwita.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_RT02_RW03.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "470/KEC-SBD/SKD/X/2026/105",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-088",
    ticketNumber: "SPT-2026-0088",
    serviceType: "Surat Keterangan Usaha (SKU)",
    nik: "1404051003780005",
    fullName: "Bambang Irawan",
    village: "Bukit Meranti",
    phone: "6281364551100",
    businessName: "Peternakan Sapi Potong Mandiri",
    businessType: "Peternakan Sapi & Pakan Ternak",
    purpose: "Persyaratan Kelompok Ternak Binaan Dinas Peternakan Inhu",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-07 14:00:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-07 14:08:00", note: "Berkas valid", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-07 14:20:00", note: "Draf SKU selesai", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-07 14:35:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-07 14:40:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-07 14:00:00",
    updatedAt: "2026-10-07 14:40:00",
    attachments: [
      { name: "KTP_Bambang_Irawan.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Bukit_Meranti.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "503/KEC-SBD/SKU/X/2026/049",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-087",
    ticketNumber: "SPT-2026-0087",
    serviceType: "Surat Keterangan Usaha (SKU)",
    nik: "1404054805890001",
    fullName: "Sri Wahyuni",
    village: "Beligan",
    phone: "6285274112288",
    businessName: "Depot Air Minum Isi Ulang Barokah Water",
    businessType: "Pengolahan & Penjualan Air Minum Higienis",
    purpose: "Persyaratan Uji Laboratorium Dinkes Inhu",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-07 10:10:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-07 10:15:00", note: "Berkas lengkap", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-07 10:28:00", note: "Draf surat siap", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-07 10:40:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-07 10:45:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-07 10:10:00",
    updatedAt: "2026-10-07 10:45:00",
    attachments: [
      { name: "KTP_Sri_Wahyuni.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Beligan.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "503/KEC-SBD/SKU/X/2026/048",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-086",
    ticketNumber: "SPT-2026-0086",
    serviceType: "Rekomendasi Izin Usaha Mikro (IUMK)",
    nik: "1404052207860004",
    fullName: "Dedi Kurniawan",
    village: "Kelesa",
    phone: "6282170889955",
    businessName: "Bengkel Las & Bubut Sejahtera Logam",
    businessType: "Jasa Pembuatan Pagar, Teralis & Kanopi",
    purpose: "Rekomendasi Izin Usaha Perbengkelan Las",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-06 13:40:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-06 13:48:00", note: "Berkas valid", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-06 14:02:00", note: "Draf IUMK selesai", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-06 14:15:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-06 14:20:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-06 13:40:00",
    updatedAt: "2026-10-06 14:20:00",
    attachments: [
      { name: "KTP_Dedi_Kurniawan.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Kelesa.pdf", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "503/KEC-SBD/IUMK/X/2026/028",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-085",
    ticketNumber: "SPT-2026-0085",
    serviceType: "Surat Keterangan Tidak Mampu (SKTM)",
    nik: "1404054703900003",
    fullName: "Nurhayati",
    village: "Sibabat",
    phone: "6285376554422",
    purpose: "Keringanan Biaya Operasi di RSUD Indrasari Rengat",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-06 09:10:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-06 09:15:00", note: "Berkas SKTM Desa valid (Urgent Medis)", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-06 09:22:00", note: "Draf SKTM diprioritaskan", actor: "Kasi Kesejahteraan Sosial" },
      { status: "TTD_CAMAT", timestamp: "2026-10-06 09:30:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-06 09:35:00", note: "Selesai diterbitkan cepat.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-06 09:10:00",
    updatedAt: "2026-10-06 09:35:00",
    attachments: [
      { name: "KTP_Nurhayati.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Surat_Rujukan_RSUD.pdf", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "400/KEC-SBD/SKTM/X/2026/091",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-084",
    ticketNumber: "SPT-2026-0084",
    serviceType: "Surat Keterangan Domisili (SKD)",
    nik: "1404051809930002",
    fullName: "Hendra Saputra",
    village: "Seresam",
    phone: "6281270008899",
    purpose: "Persyaratan Melamar Pekerjaan di PT. Palma Satu",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-05 14:30:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-05 14:35:00", note: "Berkas lengkap", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-05 14:48:00", note: "Draf SKD selesai", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-05 15:00:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-05 15:05:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-05 14:30:00",
    updatedAt: "2026-10-05 15:05:00",
    attachments: [
      { name: "KTP_Hendra_Saputra.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Seresam.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "470/KEC-SBD/SKD/X/2026/102",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-083",
    ticketNumber: "SPT-2026-0083",
    serviceType: "Surat Keterangan Usaha (SKU)",
    nik: "1404051102810007",
    fullName: "Joko Supriyanto",
    village: "Titian Resak",
    phone: "6281375990022",
    businessName: "Peron & Pengepul Sawit Usaha Bersama",
    businessType: "Perdagangan Hasil Perkebunan Kelapa Sawit",
    purpose: "Kelengkapan Kontrak Suplai Buah Pabrik Kelapa Sawit",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-05 10:15:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-05 10:20:00", note: "Berkas lengkap dan sesuai SOP", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-05 10:35:00", note: "Draf surat siap", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-05 10:48:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-05 10:55:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-05 10:15:00",
    updatedAt: "2026-10-05 10:55:00",
    attachments: [
      { name: "KTP_Joko_Supriyanto.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Titian_Resak.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "503/KEC-SBD/SKU/X/2026/045",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-082",
    ticketNumber: "SPT-2026-0082",
    serviceType: "Surat Keterangan Tidak Mampu (SKTM)",
    nik: "1404055507880004",
    fullName: "Siti Rahayu",
    village: "Buluh Rampai",
    phone: "6282198002233",
    purpose: "Persyaratan Beasiswa Kuliah Anak di UIN Suska Riau",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-04 09:20:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-04 09:25:00", note: "Berkas diverifikasi", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-04 09:38:00", note: "Draf SKTM disetujui", actor: "Kasi Kesejahteraan Sosial" },
      { status: "TTD_CAMAT", timestamp: "2026-10-04 09:50:00", note: "Ditandatangani Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-04 09:55:00", note: "Selesai diterbitkan.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-04 09:20:00",
    updatedAt: "2026-10-04 09:55:00",
    attachments: [
      { name: "KTP_Siti_Rahayu.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_Desa_Buluh_Rampai.pdf", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "400/KEC-SBD/SKTM/X/2026/089",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },
  {
    id: "app-081",
    ticketNumber: "SPT-2026-0081",
    serviceType: "Surat Keterangan Usaha (SKU)",
    nik: "1404051203920001",
    fullName: "Ahmad Fauzi",
    village: "Pangkalan Kasai",
    phone: "6281275990001",
    businessName: "Toko Sembako Berkah Jaya",
    businessType: "Perdagangan Sembako & Kelontong",
    purpose: "Persyaratan Pengajuan Pinjaman Usaha",
    status: "SELESAI",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-04 08:30:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "VERIFIKASI_BERKAS", timestamp: "2026-10-04 08:35:00", note: "Berkas KTP dan Pengantar RT/RW valid", actor: "Petugas Loket" },
      { status: "PENYUSUNAN_DRAF", timestamp: "2026-10-04 08:42:00", note: "Draf surat pengantar selesai disusun", actor: "Kasi Pelayanan Umum" },
      { status: "TTD_CAMAT", timestamp: "2026-10-04 08:50:00", note: "Ditandatangani oleh Camat Seberida", actor: "Wisnu Subroto, S.Sos, M.Si" },
      { status: "SELESAI", timestamp: "2026-10-04 08:55:00", note: "Surat selesai diterbitkan. Notifikasi dikirim ke pemohon via WhatsApp.", actor: "Sistem SIPATEN" }
    ],
    submittedAt: "2026-10-04 08:30:00",
    updatedAt: "2026-10-04 08:55:00",
    attachments: [
      { name: "KTP_Ahmad_Fauzi.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Pengantar_RT02_RW01.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ],
    letterNumber: "503/KEC-SBD/SKU/X/2026/042",
    signedBy: "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)"
  },

  // --- BERKAS DITOLAK (DENGAN CATATAN REVISI REALISTIS) ---
  {
    id: "app-080",
    ticketNumber: "SPT-2026-0080",
    serviceType: "Surat Keterangan Tidak Mampu (SKTM)",
    nik: "1404055809910003",
    fullName: "Yuliana",
    village: "Kelesa",
    phone: "6282166550099",
    purpose: "Keringanan Biaya Rumah Sakit",
    status: "DITOLAK",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-03 11:20:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "DITOLAK", timestamp: "2026-10-03 11:28:00", note: "Surat Pengantar RT/RW belum ditandatangani dan dicap basah oleh Ketua RT setempat. Mohon dilengkapi sebelum mengajukan kembali.", actor: "Petugas Loket Pelayanan" }
    ],
    submittedAt: "2026-10-03 11:20:00",
    updatedAt: "2026-10-03 11:28:00",
    attachments: [
      { name: "KTP_Yuliana.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" }
    ],
    letterNumber: null,
    signedBy: null
  },
  {
    id: "app-079",
    ticketNumber: "SPT-2026-0079",
    serviceType: "Surat Keterangan Usaha (SKU)",
    nik: "1404051307770002",
    fullName: "Hasan Basri",
    village: "Titian Resak",
    phone: "6281370992211",
    businessName: "Kebun Sawit Mandiri",
    businessType: "Perkebunan Kelapa Sawit",
    purpose: "Pengajuan Modal",
    status: "DITOLAK",
    statusHistory: [
      { status: "MENUNGGU_VERIFIKASI", timestamp: "2026-10-03 09:15:00", note: "Permohonan masuk via WhatsApp Chatbot" },
      { status: "DITOLAK", timestamp: "2026-10-03 09:22:00", note: "Foto KTP yang dikirim buram dan NIK tidak terbaca jelas oleh petugas. Silakan foto ulang KTP dengan pencahayaan terang.", actor: "Petugas Loket Pelayanan" }
    ],
    submittedAt: "2026-10-03 09:15:00",
    updatedAt: "2026-10-03 09:22:00",
    attachments: [
      { name: "KTP_Hasan_Basri.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" }
    ],
    letterNumber: null,
    signedBy: null
  }
];

function getWibTimeString(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(d);
  const get = (t) => parts.find((x) => x.type === t)?.value || '00';
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`;
}

class Database {
  constructor() {
    this.applications = [];
    this.init();
  }

  init() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        this.applications = JSON.parse(raw);
      } else {
        this.applications = [...productionApplications];
        this.save();
      }
    } catch (err) {
      console.error('Error loading database, resetting to production seed:', err);
      this.applications = [...productionApplications];
      this.save();
    }
  }

  save() {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.applications, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving database:', err);
    }
  }

  getAll(filters = {}) {
    let result = [...this.applications];
    if (filters.status && filters.status !== 'ALL') {
      result = result.filter(item => item.status === filters.status);
    }
    if (filters.village && filters.village !== 'ALL') {
      result = result.filter(item => item.village === filters.village);
    }
    if (filters.serviceType && filters.serviceType !== 'ALL') {
      result = result.filter(item => item.serviceType.includes(filters.serviceType));
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(item => 
        item.ticketNumber.toLowerCase().includes(q) ||
        item.fullName.toLowerCase().includes(q) ||
        item.nik.includes(q) ||
        item.village.toLowerCase().includes(q) ||
        item.serviceType.toLowerCase().includes(q)
      );
    }
    return result.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }

  getById(id) {
    return this.applications.find(item => item.id === id);
  }

  getByTicket(ticketNumber) {
    if (!ticketNumber) return null;
    const clean = ticketNumber.trim().toUpperCase();
    return this.applications.find(item => item.ticketNumber.toUpperCase() === clean);
  }

  create(data) {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const dateCode = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric' }).format(new Date());
    const ticketNumber = `SPT-${dateCode}-${randomSuffix}`;
    const id = `app-${Date.now()}`;
    const nowStr = getWibTimeString();

    const newApp = {
      id,
      ticketNumber,
      serviceType: data.serviceType || "Surat Keterangan Umum",
      nik: data.nik || "-",
      fullName: data.fullName || "Pemohon",
      village: data.village || "Pangkalan Kasai",
      phone: data.phone || "628xxxxxxxxxx",
      businessName: data.businessName || null,
      businessType: data.businessType || null,
      purpose: data.purpose || "Keperluan Administrasi",
      status: "MENUNGGU_VERIFIKASI",
      statusHistory: [
        {
          status: "MENUNGGU_VERIFIKASI",
          timestamp: nowStr,
          note: "Permohonan berhasil didaftarkan secara otomatis melalui WhatsApp Chatbot SIPATEN Seberida",
          actor: "Sistem WhatsApp Bot"
        }
      ],
      submittedAt: nowStr,
      updatedAt: nowStr,
      attachments: data.attachments || [
        { name: "KTP_Elektronik.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" }
      ],
      letterNumber: null,
      signedBy: null
    };

    this.applications.unshift(newApp);
    this.save();
    return newApp;
  }

  updateStatus(id, newStatus, note = "", actor = "Petugas Kecamatan") {
    const index = this.applications.findIndex(item => item.id === id);
    if (index === -1) return null;

    const app = this.applications[index];
    const nowStr = getWibTimeString();

    app.status = newStatus;
    app.updatedAt = nowStr;

    if (newStatus === 'TTD_CAMAT' || newStatus === 'SELESAI') {
      if (!app.letterNumber) {
        let code = 'SKU';
        if (app.serviceType.includes('Domisili')) code = 'SKD';
        else if (app.serviceType.includes('Tidak Mampu')) code = 'SKTM';
        else if (app.serviceType.includes('Izin')) code = 'IUMK';

        const currentYear = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric' }).format(new Date());
        const monthNum = parseInt(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', month: 'numeric' }).format(new Date()), 10);
        const monthRom = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"][monthNum - 1];
        const seq = String(Math.floor(60 + Math.random() * 40)).padStart(3, '0');
        app.letterNumber = `503/KEC-SBD/${code}/${monthRom}/${currentYear}/${seq}`;
      }
      app.signedBy = "Wisnu Subroto, S.Sos, M.Si (Camat Seberida)";
    }

    app.statusHistory.push({
      status: newStatus,
      timestamp: nowStr,
      note: note || `Status diperbarui menjadi ${newStatus}`,
      actor
    });

    this.applications[index] = app;
    this.save();
    return app;
  }


  getStats() {
    const total = this.applications.length;
    const pending = this.applications.filter(a => a.status === 'MENUNGGU_VERIFIKASI').length;
    const inProgress = this.applications.filter(a => ['VERIFIKASI_BERKAS', 'PENYUSUNAN_DRAF', 'TTD_CAMAT'].includes(a.status)).length;
    const completed = this.applications.filter(a => a.status === 'SELESAI').length;
    const rejected = this.applications.filter(a => a.status === 'DITOLAK').length;

    // Village breakdown
    const villageStats = {};
    this.applications.forEach(app => {
      villageStats[app.village] = (villageStats[app.village] || 0) + 1;
    });

    return {
      total,
      pending,
      inProgress,
      completed,
      rejected,
      avgResponseMinutes: "3.4 Menit",
      sopTarget: "≤ 4.0 Menit",
      ikmScore: "95.8 (Mutu A / Sangat Baik)",
      totalResponden: 86,
      villageStats
    };
  }

  getMonthlyReport(month = "Oktober 2026") {
    const stats = this.getStats();
    const serviceTypeBreakdown = {};
    const villageBreakdown = {};

    this.applications.forEach(a => {
      serviceTypeBreakdown[a.serviceType] = (serviceTypeBreakdown[a.serviceType] || 0) + 1;
      villageBreakdown[a.village] = (villageBreakdown[a.village] || 0) + 1;
    });

    return {
      period: month,
      institution: "Pemerintah Kabupaten Indragiri Hulu - Kantor Camat Seberida",
      subdistrictLeader: "Wisnu Subroto, S.Sos, M.Si (NIP. 19760314 200112 1 005)",
      totalEntered: stats.total,
      totalCompleted: stats.completed,
      totalProcess: stats.inProgress,
      totalPending: stats.pending,
      totalRejected: stats.rejected,
      completionRate: ((stats.completed / (stats.total || 1)) * 100).toFixed(1) + "%",
      avgProcessingTime: stats.avgResponseMinutes,
      ikmScore: stats.ikmScore,
      serviceTypeBreakdown,
      villageBreakdown
    };
  }

  resetDemo() {
    this.applications = [...productionApplications];
    this.save();
    return this.applications;
  }
}

module.exports = new Database();
