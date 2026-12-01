const db = require('./database');

// In-memory session store
const userSessions = new Map();

const VILLAGES_SEBERIDA = [
  "Pangkalan Kasai",
  "Buluh Rampai",
  "Seresam",
  "Titian Resak",
  "Sibabat",
  "Kelesa",
  "Beligan",
  "Bukit Meranti"
];

const SERVICE_TYPES = [
  { id: "1", code: "SKU", name: "Surat Keterangan Usaha (SKU)", reqs: "1. KTP Pemohon\n2. Surat Pengantar RT/RW\n3. Foto Tempat/Objek Usaha" },
  { id: "2", code: "SKD", name: "Surat Keterangan Domisili (SKD)", reqs: "1. KTP & Kartu Keluarga (KK)\n2. Surat Pengantar RT/RW" },
  { id: "3", code: "SKTM", name: "Surat Keterangan Tidak Mampu (SKTM)", reqs: "1. KTP & KK Pemohon\n2. Surat Keterangan Tidak Mampu dari Desa/Kelurahan\n3. Surat Pengantar RT/RW" },
  { id: "4", code: "IUMK", name: "Rekomendasi Izin Usaha Mikro (IUMK)", reqs: "1. KTP Pemohon\n2. Surat Pengantar RT/RW\n3. Rincian Modal Usaha & Foto Lokasi Usaha" }
];

function getOrCreateSession(phone = '6281200000000') {
  if (!userSessions.has(phone)) {
    userSessions.set(phone, {
      phone,
      state: 'MAIN_MENU',
      data: {}
    });
  }
  return userSessions.get(phone);
}

function resetSession(phone) {
  const session = {
    phone,
    state: 'MAIN_MENU',
    data: {}
  };
  userSessions.set(phone, session);
  return session;
}

function formatStatusMessage(app) {
  const statusLabels = {
    MENUNGGU_VERIFIKASI: "⏳ Menunggu Verifikasi Berkas (Petugas Loket)",
    VERIFIKASI_BERKAS: "🔎 Sedang Diverifikasi & Divalidasi Berkas",
    PENYUSUNAN_DRAF: "📝 Penyusunan Draf Surat (Kasi/Sekcam)",
    TTD_CAMAT: "✍️ Proses Tanda Tangan Camat Seberida",
    SELESAI: "✅ Selesai - Surat Resmi Selesai & Siap Diambil di Kantor Camat",
    DITOLAK: "❌ Berkas Ditolak / Perlu Perbaikan"
  };

  let timeline = "";
  if (app.statusHistory && app.statusHistory.length > 0) {
    timeline = "\n*Riwayat Proses Pelayanan:*\n" + app.statusHistory.map((h, i) => {
      return `${i + 1}. [${h.timestamp.substring(11, 16)} WIB] *${h.status}*\n   _${h.note}_ (${h.actor || 'Sistem'})`;
    }).join("\n");
  }

  let docInfo = "";
  if (app.status === 'SELESAI') {
    docInfo = `\n\n📄 *Nomor Surat Resmi:* ${app.letterNumber || '-'}\n✍️ *Ditandatangani:* ${app.signedBy || 'Camat Seberida'}\n📌 *Pengambilan Dokumen:* Surat fisik resmi telah selesai diproses dan ditandatangani. Silakan datang langsung ke *Loket SIPATEN Kantor Camat Seberida* pada jam kerja untuk pengambilan dokumen asli.`;
  }

  return `📋 *INFORMASI STATUS PERMOHONAN SIPATEN*
----------------------------------------
🎟️ *No. Tiket:* *${app.ticketNumber}*
📂 *Jenis Layanan:* ${app.serviceType}
👤 *Nama Pemohon:* ${app.fullName}
🆔 *NIK:* ${app.nik}
🏡 *Desa/Kelurahan:* ${app.village}
📅 *Waktu Masuk:* ${app.submittedAt} WIB

📊 *Status Terkini:*
*${statusLabels[app.status] || app.status}*
${timeline}
${docInfo}
----------------------------------------
_Ketik *MENU* untuk kembali ke menu utama._`;
}

function processMessage({ phone = '6281200000000', message = '', attachment = null }) {
  const text = message.trim();
  const lower = text.toLowerCase();
  const session = getOrCreateSession(phone);

  // Global escape commands
  if (['menu', 'batal', 'ulang', 'restart', 'help', 'kembali', 'batalin'].includes(lower)) {
    resetSession(phone);
    return getWelcomeResponse(session);
  }

  // Direct Ticket Tracking match (e.g., SPT-2026-0101 or "status spt-2026-0101")
  const ticketRegex = /spt-\d{4}-\d{4}/i;
  const ticketMatch = text.match(ticketRegex);
  if (ticketMatch) {
    const foundTicket = ticketMatch[0].toUpperCase();
    const app = db.getByTicket(foundTicket);
    if (app) {
      return {
        replies: [
          { text: formatStatusMessage(app) }
        ],
        quickReplies: ["1️⃣ Ajukan Surat Baru", "2️⃣ Cek Tiket Lain", "0️⃣ Menu Utama"]
      };
    } else {
      return {
        replies: [
          { text: `⚠️ Maaf, Nomor Tiket *${foundTicket}* tidak ditemukan dalam database SIPATEN Kecamatan Seberida.\n\nPastikan nomor tiket yang Anda masukkan benar (contoh: *SPT-2026-0101*).\n\nKetik *MENU* untuk kembali ke menu utama.` }
        ],
        quickReplies: ["Cek Tiket Lain", "0️⃣ Menu Utama"]
      };
    }
  }

  // FAQ Quick Intelligence Matches
  if (lower.includes('jam kerja') || lower.includes('jam buka') || lower.includes('operasional')) {
    return {
      replies: [
        {
          text: `⏰ *JADWAL PELAYANAN KANTOR CAMAT SEBERIDA:*\n\n` +
            `• *Senin s/d Kamis:* Pukul 08.00 s/d 16.00 WIB\n` +
            `• *Jumat:* Pukul 08.00 s/d 16.30 WIB\n` +
            `• *Sabtu, Minggu & Hari Libur Nasional:* Libur\n\n` +
            `💡 *Layanan WhatsApp Chatbot SIPATEN aktif 24 Jam Non-Stop!* Anda dapat mengajukan berkas dan memantau status kapan saja.`
        }
      ],
      quickReplies: ["1️⃣ Ajukan Surat Baru", "2️⃣ Cek Status Tiket", "0️⃣ Menu Utama"]
    };
  }

  if (lower.includes('alamat') || lower.includes('lokasi') || lower.includes('dimana kantor')) {
    return {
      replies: [
        {
          text: `📍 *LOKASI KANTOR CAMAT SEBERIDA:*\n\n` +
            `Kantor Kecamatan Seberida beralamat di:\n` +
            `Jl. Lintas Timur, Kelurahan/Desa Pangkalan Kasai, Kec. Seberida, Kab. Indragiri Hulu, Riau.\n\n` +
            `Pimpinan Camat: *Wisnu Subroto, S.Sos, M.Si*`
        }
      ],
      quickReplies: ["1️⃣ Ajukan Surat Baru", "3️⃣ Info Persyaratan", "0️⃣ Menu Utama"]
    };
  }

  if (lower.includes('syarat') && (lower.includes('sku') || lower.includes('usaha'))) {
    return {
      replies: [
        {
          text: `📜 *PERSYARATAN SURAT KETERANGAN USAHA (SKU):*\n\n` +
            `1. Foto KTP Asli Pemohon (Kecamatan Seberida)\n` +
            `2. Foto Surat Pengantar dari RT/RW setempat\n` +
            `3. Foto Tempat/Fisik Usaha\n` +
            `4. Keterangan jenis dan nama usaha\n\n` +
            `Ingin langsung mengajukan permohonan sekarang?`
        }
      ],
      quickReplies: ["1️⃣ Ajukan SKU Sekarang", "0️⃣ Menu Utama"]
    };
  }

  // State Machine Routing
  switch (session.state) {
    case 'MAIN_MENU':
      return handleMainMenu(session, text, lower);

    case 'PILIH_SURAT':
      return handlePilihSurat(session, text);

    case 'INPUT_NIK':
      return handleInputNik(session, text);

    case 'INPUT_NAMA':
      return handleInputNama(session, text);

    case 'INPUT_DESA':
      return handleInputDesa(session, text);

    case 'INPUT_DETAIL':
      return handleInputDetail(session, text);

    case 'UPLOAD_BERKAS':
      return handleUploadBerkas(session, text, attachment);

    case 'KONFIRMASI_DATA':
      return handleKonfirmasiData(session, text);

    case 'INPUT_CEK_TIKET':
      return handleInputCekTiket(session, text);

    default:
      resetSession(phone);
      return getWelcomeResponse(session);
  }
}

function getWelcomeResponse(session) {
  session.state = 'MAIN_MENU';
  return {
    replies: [
      {
        text: `🏛️ *SELAMAT DATANG DI SIPATEN KECAMATAN SEBERIDA*\n` +
          `_(Sistem Informasi Pelayanan Administrasi Terpadu Kecamatan)_\n` +
          `Kabupaten Indragiri Hulu - Inovasi Pelayanan Publik Digital 2026\n\n` +
          `Halo! Saya *SIPATEN Bot*, asisten virtual resmi pelayanan administrasi Kecamatan Seberida. Saya siap melayani permohonan surat administrasi Anda secara cepat, transparan, dan tanpa antre!\n\n` +
          `Silakan ketik angka atau klik menu berikut:\n` +
          `1️⃣ *Ajukan Surat Administrasi Baru*\n` +
          `2️⃣ *Cek Status Permohonan (Tracking Tiket)*\n` +
          `3️⃣ *Informasi Syarat & Jenis Layanan*\n` +
          `4️⃣ *Jam Operasional & Lokasi Kantor*\n` +
          `5️⃣ *Bantuan & Petunjuk Penggunaan*`
      }
    ],
    quickReplies: ["1️⃣ Ajukan Surat", "2️⃣ Cek Status Tiket", "3️⃣ Info Syarat", "4️⃣ Info Kantor"]
  };
}

function handleMainMenu(session, text, lower) {
  if (text === '1' || lower.includes('ajukan') || lower.includes('buat surat')) {
    session.state = 'PILIH_SURAT';
    return {
      replies: [
        {
          text: `📝 *PILIH JENIS LAYANAN SURAT SIPATEN:*\n\n` +
            `Silakan pilih nomor layanan yang ingin diajukan:\n` +
            `1️⃣ *Surat Keterangan Usaha (SKU)*\n` +
            `2️⃣ *Surat Keterangan Domisili (SKD)*\n` +
            `3️⃣ *Surat Keterangan Tidak Mampu (SKTM)*\n` +
            `4️⃣ *Rekomendasi Izin Usaha Mikro (IUMK)*\n\n` +
            `_Ketik angka 1 - 4, atau ketik *BATAL* untuk kembali._`
        }
      ],
      quickReplies: ["1️⃣ SKU", "2️⃣ SKD", "3️⃣ SKTM", "4️⃣ IUMK", "❌ Batal"]
    };
  }

  if (text === '2' || lower.includes('status') || lower.includes('cek tiket') || lower.includes('lacak')) {
    session.state = 'INPUT_CEK_TIKET';
    return {
      replies: [
        {
          text: `🔍 *LACAK STATUS PERMOHONAN BERKAS*\n\n` +
            `Silakan ketik *Nomor Tiket Permohonan* Anda.\n` +
            `_Contoh: **SPT-2026-0101** atau **SPT-2026-0104**_\n\n` +
            `_Ketik *BATAL* jika ingin kembali ke menu utama._`
        }
      ],
      quickReplies: ["SPT-2026-0101", "SPT-2026-0102", "SPT-2026-0103", "❌ Batal"]
    };
  }

  if (text === '3' || lower.includes('syarat') || lower.includes('layanan')) {
    let reqText = `📚 *DAFTAR PERSYARATAN LAYANAN SIPATEN KECAMATAN SEBERIDA:*\n\n`;
    SERVICE_TYPES.forEach((st, idx) => {
      reqText += `*${idx + 1}. ${st.name}*\n${st.reqs}\n\n`;
    });
    reqText += `_Siapkan berkas di atas dalam bentuk foto/scan yang jelas._\n\nKetik *1* untuk langsung mulai pengajuan, atau *MENU* untuk kembali.`;

    return {
      replies: [{ text: reqText }],
      quickReplies: ["1️⃣ Ajukan Surat", "0️⃣ Menu Utama"]
    };
  }

  if (text === '4' || lower.includes('jam') || lower.includes('kantor')) {
    return {
      replies: [
        {
          text: `🏢 *INFORMASI KANTOR KECAMATAN SEBERIDA*\n\n` +
            `📍 *Alamat:* Jl. Lintas Timur, Pangkalan Kasai, Kec. Seberida, Kab. Indragiri Hulu, Riau.\n` +
            `⏰ *Jam Pelayanan Loket:* \n` +
            `   - Senin s/d Kamis: 08.00 - 16.00 WIB\n` +
            `   - Jumat: 08.00 - 16.30 WIB\n` +
            `🤖 *WhatsApp Chatbot SIPATEN:* Aktif 24 Jam Non-Stop\n` +
            `👤 *Camat:* Wisnu Subroto, S.Sos, M.Si (Pembina Tk. I - IV/b)`
        }
      ],
      quickReplies: ["1️⃣ Ajukan Surat", "2️⃣ Cek Status Tiket", "0️⃣ Menu Utama"]
    };
  }

  if (text === '5' || lower.includes('bantuan') || lower.includes('panduan')) {
    return {
      replies: [
        {
          text: `ℹ️ *PANDUAN PENGGUNAAN SIPATEN CHATBOT:*\n\n` +
            `1. Pilih *Ajukan Surat* untuk membuat permohonan baru.\n` +
            `2. Masukkan NIK (16 digit), Nama, dan Desa tempat tinggal Anda.\n` +
            `3. Unggah foto berkas persyaratan (KTP & Pengantar RT/RW).\n` +
            `4. Anda akan otomatis menerima *Kode Tiket SPT-2026-XXXX*.\n` +
            `5. Pantau status berkas secara realtime hingga surat selesai ditandatangani Camat Seberida.\n\n` +
            `_Perlu bantuan langsung dari operator kecamatan? Hubungi Loket Pelayanan pada jam kerja._`
        }
      ],
      quickReplies: ["1️⃣ Mulai Pengajuan", "0️⃣ Menu Utama"]
    };
  }

  // Unrecognized
  return {
    replies: [
      {
        text: `Mohon maaf, pesan belum dikenali. Silakan pilih salah satu menu di bawah atau ketik *MENU*:`
      }
    ],
    quickReplies: ["1️⃣ Ajukan Surat", "2️⃣ Cek Status Tiket", "3️⃣ Info Syarat", "4️⃣ Info Kantor"]
  };
}

function handlePilihSurat(session, text) {
  let matched = null;
  const t = text.trim();

  if (t === '1' || t.toUpperCase().includes('SKU') || t.toLowerCase().includes('usaha')) {
    matched = SERVICE_TYPES[0];
  } else if (t === '2' || t.toUpperCase().includes('SKD') || t.toLowerCase().includes('domisili')) {
    matched = SERVICE_TYPES[1];
  } else if (t === '3' || t.toUpperCase().includes('SKTM') || t.toLowerCase().includes('mampu')) {
    matched = SERVICE_TYPES[2];
  } else if (t === '4' || t.toUpperCase().includes('IUMK') || t.toLowerCase().includes('izin usaha')) {
    matched = SERVICE_TYPES[3];
  }

  if (!matched) {
    return {
      replies: [
        { text: `⚠️ Pilihan nomor tidak valid. Silakan pilih angka *1*, *2*, *3*, atau *4*:\n1. SKU\n2. SKD\n3. SKTM\n4. IUMK\n\nAtau ketik *BATAL*.` }
      ],
      quickReplies: ["1️⃣ SKU", "2️⃣ SKD", "3️⃣ SKTM", "4️⃣ IUMK", "❌ Batal"]
    };
  }

  session.data.serviceType = matched.name;
  session.data.serviceCode = matched.code;
  session.state = 'INPUT_NIK';

  return {
    replies: [
      {
        text: `✅ Anda memilih layanan: *${matched.name}*\n\n` +
          `📌 *Langkah 1/5:* Masukkan *Nomor Induk Kependudukan (NIK)* Anda (16 digit angka sesuai KTP):\n\n` +
          `_Contoh: 1404051203920001_`
      }
    ],
    quickReplies: ["1404051203920005", "1404052309850009", "❌ Batal"]
  };
}

function handleInputNik(session, text) {
  const cleanNik = text.replace(/\D/g, '');
  if (cleanNik.length !== 16) {
    return {
      replies: [
        {
          text: `⚠️ *Format NIK Tidak Valid!*\nNIK harus terdiri dari tepat *16 digit angka*.\nJumlah digit yang Anda masukkan: ${cleanNik.length} digit.\n\nSilakan masukkan kembali 16 digit NIK Anda (atau ketik *BATAL*):`
        }
      ],
      quickReplies: ["1404051203920005", "❌ Batal"]
    };
  }

  session.data.nik = cleanNik;
  session.state = 'INPUT_NAMA';

  return {
    replies: [
      {
        text: `✅ NIK terverifikasi: *${cleanNik}*\n\n` +
          `📌 *Langkah 2/5:* Masukkan *Nama Lengkap* Anda sesuai dengan yang tertera di KTP:\n\n` +
          `_Contoh: Rian Hidayat_`
      }
    ],
    quickReplies: ["Rian Hidayat", "Nurul Aini", "Hendra Saputra"]
  };
}

function handleInputNama(session, text) {
  if (text.length < 3) {
    return {
      replies: [{ text: `⚠️ Nama terlalu pendek. Mohon ketik nama lengkap Anda sesuai KTP:` }]
    };
  }

  session.data.fullName = text.trim();
  session.state = 'INPUT_DESA';

  const villageOptions = VILLAGES_SEBERIDA.map((v, i) => `${i + 1}. Desa ${v}`).join("\n");

  return {
    replies: [
      {
        text: `✅ Nama pemohon: *${session.data.fullName}*\n\n` +
          `📌 *Langkah 3/5:* Pilih *Desa / Kelurahan* tempat domisili Anda di Kecamatan Seberida:\n\n` +
          `${villageOptions}\n\n` +
          `_Ketik angka 1 - 8 atau ketik nama desa langsung._`
      }
    ],
    quickReplies: ["1. Pangkalan Kasai", "2. Buluh Rampai", "3. Seresam", "4. Titian Resak"]
  };
}

function handleInputDesa(session, text) {
  let matchedVillage = null;
  const num = parseInt(text.trim(), 10);
  if (!isNaN(num) && num >= 1 && num <= VILLAGES_SEBERIDA.length) {
    matchedVillage = VILLAGES_SEBERIDA[num - 1];
  } else {
    matchedVillage = VILLAGES_SEBERIDA.find(v => v.toLowerCase().includes(text.trim().toLowerCase()));
  }

  if (!matchedVillage) {
    matchedVillage = text.trim(); // Allow custom entry if in Seberida
  }

  session.data.village = matchedVillage;

  // Determine next step based on service type
  if (session.data.serviceCode === 'SKU' || session.data.serviceCode === 'IUMK') {
    session.state = 'INPUT_DETAIL';
    return {
      replies: [
        {
          text: `✅ Desa domisili: *${matchedVillage}*\n\n` +
            `📌 *Langkah 4/5:* Masukkan *Nama Usaha & Jenis Usaha* Anda:\n\n` +
            `_Contoh: Toko Berkah / Perdagangan Sembako_`
        }
      ],
      quickReplies: ["Toko Kelontong Berkah", "Warung Makan Barokah", "Jasa Bengkel Motor"]
    };
  } else {
    session.state = 'INPUT_DETAIL';
    return {
      replies: [
        {
          text: `✅ Desa domisili: *${matchedVillage}*\n\n` +
            `📌 *Langkah 4/5:* Tuliskan *Keperluan / Tujuan* pembuatan surat ini:\n\n` +
            `_Contoh: Persyaratan Pendaftaran Kuliah / Bantuan Beasiswa / Melamar Kerja_`
        }
      ],
      quickReplies: ["Persyaratan Melamar Pekerjaan", "Persyaratan Beasiswa", "Administrasi Perbankan"]
    };
  }
}

function handleInputDetail(session, text) {
  if (session.data.serviceCode === 'SKU' || session.data.serviceCode === 'IUMK') {
    session.data.businessName = text.trim();
    session.data.purpose = `Penerbitan ${session.data.serviceType} untuk kegiatan usaha ${text.trim()}`;
  } else {
    session.data.purpose = text.trim();
  }

  session.state = 'UPLOAD_BERKAS';

  return {
    replies: [
      {
        text: `✅ Rincian keperluan dicatat: *${text.trim()}*\n\n` +
          `📌 *Langkah 5/5: Unggah Dokumen Kelengkapan*\n` +
          `Silakan kirimkan foto/gambar *KTP Asli* dan *Surat Pengantar RT/RW* Anda.\n\n` +
          `_Di simulator ini, Anda dapat klik tombol "Lampirkan Dokumen KTP & Surat" di bawah atau unggah gambar berkas._`
      }
    ],
    quickReplies: ["📎 Lampirkan Dokumen Syarat (Auto)", "❌ Batal"]
  };
}

function handleUploadBerkas(session, text, attachment) {
  if (!session.data.attachments) {
    session.data.attachments = [];
  }

  if (attachment) {
    session.data.attachments.push(attachment);
  } else if (!session.data.attachments.length) {
    // Fallback if triggered via simulator button without actual file
    session.data.attachments = [
      { name: "KTP_Elektronik_Pemohon.jpg", type: "ktp", url: "/assets/sample_ktp.jpg" },
      { name: "Surat_Pengantar_RT_RW.jpg", type: "pengantar", url: "/assets/sample_surat.jpg" }
    ];
  }

  session.state = 'KONFIRMASI_DATA';

  const countFiles = session.data.attachments.length;
  const fileNames = session.data.attachments.map(a => a.name).join(', ');

  return {
    replies: [
      {
        text: `📎 *Berkas Persyaratan Asli Berhasil Diterima!* (${countFiles} Dokumen terunggah: _${fileNames}_)\n\n` +
          `🔍 *RINGKASAN FORMULIR PERMOHONAN:*
----------------------------------------
📂 *Layanan:* ${session.data.serviceType}
🆔 *NIK:* ${session.data.nik}
👤 *Nama:* ${session.data.fullName}
🏡 *Desa:* ${session.data.village}
🎯 *Keperluan:* ${session.data.purpose}
📎 *Lampiran:* ${countFiles} Berkas Foto/Dokumen Asli
----------------------------------------
Ketik *YA* (atau angka 1) untuk mengirim permohonan ke Kantor Camat Seberida, atau ketik *BATAL* untuk membatalkan.`
      }
    ],
    quickReplies: ["✅ YA, Kirim Permohonan", "❌ BATAL"]
  };
}

function handleKonfirmasiData(session, text) {
  const lower = text.toLowerCase();
  if (text === '1' || lower.includes('ya') || lower.includes('kirim') || lower.includes('setuju')) {
    // Save to Database!
    const newApp = db.create({
      serviceType: session.data.serviceType,
      nik: session.data.nik,
      fullName: session.data.fullName,
      village: session.data.village,
      phone: session.phone,
      businessName: session.data.businessName || null,
      purpose: session.data.purpose,
      attachments: session.data.attachments
    });

    const ticketNumber = newApp.ticketNumber;
    resetSession(session.phone);

    return {
      createdApplication: newApp,
      soundNotification: true,
      replies: [
        {
          text: `🎉 *PERMOHONAN BERHASIL DISAMPAIKAN!*\n\n` +
            `Nomor Tiket Anda: *${ticketNumber}*\n\n` +
            `Data Anda telah otomatis terdaftar ke dalam *Sistem Informasi Pelayanan Administrasi Terpadu Kecamatan (SIPATEN) Seberida* dan telah diteruskan ke meja Petugas Loket Pelayanan.\n\n` +
            `⏱️ *Standar Waktu Verifikasi (SOP):* ± 3 - 5 Menit pada jam dinas.\n\n` +
            `🔔 Anda akan mendapatkan notifikasi WhatsApp otomatis saat berkas selesai diverifikasi dan ditandatangani oleh *Camat Seberida*.\n\n` +
            `Anda juga dapat memantau status kapan saja dengan mengetik:\n*STATUS ${ticketNumber}*`
        }
      ],
      quickReplies: [`STATUS ${ticketNumber}`, "1️⃣ Ajukan Surat Lain", "0️⃣ Menu Utama"]
    };
  } else {
    resetSession(session.phone);
    return {
      replies: [
        { text: `❌ Pengajuan permohonan dibatalkan. Ketik *MENU* jika ingin memulai kembali.` }
      ],
      quickReplies: ["0️⃣ Menu Utama"]
    };
  }
}

function handleInputCekTiket(session, text) {
  const t = text.trim().toUpperCase();
  const app = db.getByTicket(t);

  if (app) {
    session.state = 'MAIN_MENU';
    return {
      replies: [
        { text: formatStatusMessage(app) }
      ],
      quickReplies: ["1️⃣ Ajukan Surat Baru", "2️⃣ Cek Tiket Lain", "0️⃣ Menu Utama"]
    };
  } else {
    return {
      replies: [
        {
          text: `⚠️ Nomor Tiket *${t}* tidak ditemukan dalam database SIPATEN Seberida.\n` +
            `Contoh nomor tiket yang tersedia untuk uji coba:\n` +
            `• *SPT-2026-0101*\n• *SPT-2026-0102*\n• *SPT-2026-0103*\n• *SPT-2026-0104*\n\n` +
            `Silakan ketik ulang nomor tiket Anda atau ketik *BATAL*:`
        }
      ],
      quickReplies: ["SPT-2026-0101", "SPT-2026-0102", "SPT-2026-0103", "❌ Batal"]
    };
  }
}

module.exports = {
  processMessage,
  resetSession,
  formatStatusMessage
};
