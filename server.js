const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');
const botEngine = require('./botEngine');
const whatsappService = require('./whatsappService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Store SSE connections
const sseClients = new Set();

function broadcastEvent(eventType, data) {
  const payload = `data: ${JSON.stringify({ type: eventType, data, timestamp: new Date().toISOString() })}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch (e) {
      sseClients.delete(client);
    }
  }
}

// Connect WhatsApp Service broadcast to SSE stream
whatsappService.setBroadcastCallback((type, data) => {
  broadcastEvent(type, data);
});

// SSE stream for real-time sync between Admin Portal & WhatsApp Simulator & Real WA events
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  sseClients.add(res);

  // Send current WA status on connection
  res.write(`data: ${JSON.stringify({ type: 'WA_STATUS', data: whatsappService.getStatus(), timestamp: new Date().toISOString() })}\n\n`);

  req.on('close', () => {
    sseClients.delete(res);
  });
});

// Real WhatsApp Multi-Device Management APIs
app.get('/api/whatsapp/status', (req, res) => {
  res.json({ success: true, ...whatsappService.getStatus() });
});

app.post('/api/whatsapp/start', async (req, res) => {
  const status = await whatsappService.start();
  res.json({ success: true, ...status });
});

app.post('/api/whatsapp/logout', async (req, res) => {
  const success = await whatsappService.logout();
  res.json({ success });
});

// REST API for Applications
app.get('/api/applications', (req, res) => {
  const { status, village, serviceType, search } = req.query;
  const list = db.getAll({ status, village, serviceType, search });
  res.json({ success: true, count: list.length, data: list });
});

app.get('/api/reports/monthly', (req, res) => {
  const month = req.query.month || 'Oktober 2026';
  const report = db.getMonthlyReport(month);
  res.json({ success: true, data: report });
});

app.get('/api/applications/:id', (req, res) => {
  const appItem = db.getById(req.params.id);
  if (!appItem) return res.status(404).json({ success: false, message: 'Permohonan tidak ditemukan' });
  res.json({ success: true, data: appItem });
});

app.get('/api/applications/ticket/:ticket', (req, res) => {
  const appItem = db.getByTicket(req.params.ticket);
  if (!appItem) return res.status(404).json({ success: false, message: 'Tiket tidak ditemukan' });
  res.json({ success: true, data: appItem });
});

app.patch('/api/applications/:id/status', async (req, res) => {
  const { status, note, actor } = req.body;
  if (!status) return res.status(400).json({ success: false, message: 'Status wajib diisi' });

  const updated = db.updateStatus(req.params.id, status, note, actor || 'Petugas Kecamatan');
  if (!updated) return res.status(404).json({ success: false, message: 'Permohonan tidak ditemukan' });

  // Generate WhatsApp push message notification
  let pushMessage = "";
  if (status === 'VERIFIKASI_BERKAS') {
    pushMessage = `🔔 *SIPATEN NOTIFIKASI*\n\nHalo *${updated.fullName}*, berkas permohonan Anda (*${updated.ticketNumber}*) sedang dalam tahap *Pemeriksaan & Validasi* oleh Petugas Loket Pelayanan Kecamatan Seberida.`;
  } else if (status === 'PENYUSUNAN_DRAF') {
    pushMessage = `🔔 *SIPATEN NOTIFIKASI*\n\nHalo *${updated.fullName}*, berkas Anda (*${updated.ticketNumber}*) telah dinyatakan LENGKAP dan draf surat sedang disusun oleh Kasi Pelayanan.`;
  } else if (status === 'TTD_CAMAT') {
    pushMessage = `🔔 *SIPATEN NOTIFIKASI*\n\nHalo *${updated.fullName}*, draf surat Anda (*${updated.ticketNumber}*) sedang menunggu pengesahan & tanda tangan resmi dari *Camat Seberida (Wisnu Subroto, S.Sos, M.Si)*.`;
  } else if (status === 'SELESAI') {
    pushMessage = `🎉 *DOKUMEN RESMI TELAH SELESAI!*\n\nHalo *${updated.fullName}*, permohonan *${updated.serviceType}* Anda telah selesai diterbitkan dengan Nomor Surat: *${updated.letterNumber}*.\n\n📌 Dokumen fisik resmi dapat diambil langsung di *Loket SIPATEN Kantor Camat Seberida* pada jam kerja dinas (Senin–Jumat). Silakan tunjukkan nomor tiket (*${updated.ticketNumber}*) ini kepada petugas loket. Terima kasih!`;
  } else if (status === 'DITOLAK') {
    pushMessage = `⚠️ *PERMOHONAN MEMERLUKAN PERBAIKAN*\n\nHalo *${updated.fullName}*, mohon maaf permohonan Anda (*${updated.ticketNumber}*) belum dapat diproses karena:\n_${note || 'Berkas belum memenuhi kelengkapan'}_.\n\nSilakan ajukan permohonan ulang dengan melampirkan berkas perbaikan.`;
  }

  // 1. Send Real WhatsApp notification if WhatsApp device is connected!
  if (pushMessage && updated.phone) {
    whatsappService.sendNotification(updated.phone, pushMessage);
  }

  // 2. Broadcast to all active clients (Dashboard and WA simulator)
  broadcastEvent('STATUS_UPDATED', {
    application: updated,
    pushMessage,
    phone: updated.phone
  });

  res.json({ success: true, data: updated, pushMessage });
});

app.get('/api/stats', (req, res) => {
  res.json({ success: true, data: db.getStats() });
});

app.post('/api/reset-demo', (req, res) => {
  const resetList = db.resetDemo();
  broadcastEvent('DATA_RESET', {});
  res.json({ success: true, message: 'Database reset to demo default', count: resetList.length });
});

// Chatbot Interaction API (Simulator)
app.post('/api/chatbot/message', (req, res) => {
  const { phone, message, attachment } = req.body;
  const result = botEngine.processMessage({ phone, message, attachment });

  if (result.createdApplication) {
    broadcastEvent('NEW_APPLICATION', {
      application: result.createdApplication
    });
  }

  res.json({ success: true, ...result });
});

app.post('/api/chatbot/reset', (req, res) => {
  const { phone } = req.body;
  botEngine.resetSession(phone || '6281200000000');
  const result = botEngine.processMessage({ phone, message: 'menu' });
  res.json({ success: true, ...result });
});

// Webhook for External Gateways (Fonnte / Wablas / Meta Cloud API)
app.post('/api/webhook/whatsapp', (req, res) => {
  const sender = req.body.sender || req.body.phone || (req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.from);
  const message = req.body.message || (req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.text?.body) || '';

  if (!sender) {
    return res.status(200).json({ status: 'ignored', message: 'No sender found' });
  }

  const result = botEngine.processMessage({ phone: sender, message });

  const replyText = result.replies.map(r => r.text).join('\n\n');
  res.json({
    status: true,
    reply: replyText
  });
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`[INFO] Server SIPATEN Kecamatan Seberida Aktif`);
  console.log(`[INFO] Akses Aplikasi: http://localhost:${PORT}`);
  console.log(`[INFO] Fitur: WhatsApp Chatbot Warga + Dashboard SIPATEN`);
  console.log(`[INFO] Integrasi WhatsApp: Baileys Multi-Device Ready`);
  console.log(`====================================================`);

  // Auto start WhatsApp service on boot
  const authDir = path.join(__dirname, 'data', 'auth_baileys');
  const fs = require('fs');
  if (fs.existsSync(authDir) && fs.readdirSync(authDir).length > 0) {
    console.log('[INFO] Menyambungkan kembali sesi WhatsApp yang tersimpan...');
  } else {
    console.log('[INFO] Memulai integrasi WhatsApp Gateway (menyiapkan QR Code)...');
  }
  whatsappService.start();
});
