const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  downloadMediaMessage
} = require('@whiskeysockets/baileys');
const pino = require('pino');
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');
const botEngine = require('./botEngine');

const AUTH_DIR = path.join(__dirname, 'data', 'auth_baileys');

class WhatsAppService {
  constructor() {
    this.sock = null;
    this.connectionStatus = 'DISCONNECTED'; // DISCONNECTED, CONNECTING, SCAN_QR, CONNECTED
    this.qrCodeDataUrl = null;
    this.connectedUser = null;
    this.broadcastCallback = null;
    this.sentBotMessageIds = new Set();
    this.reconnectTimer = null;
    this.isManualLogout = false;
  }

  setBroadcastCallback(fn) {
    this.broadcastCallback = fn;
  }

  emit(type, payload) {
    if (this.broadcastCallback) {
      this.broadcastCallback(type, payload);
    }
  }

  getStatus() {
    return {
      status: this.connectionStatus,
      qr: this.qrCodeDataUrl,
      user: this.connectedUser
    };
  }

  async start() {
    if (this.sock && this.connectionStatus === 'CONNECTED') {
      return this.getStatus();
    }

    // Clear any pending reconnect timer
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.isManualLogout = false;

    try {
      this.connectionStatus = 'CONNECTING';
      this.emit('WA_STATUS', this.getStatus());

      if (!fs.existsSync(AUTH_DIR)) {
        fs.mkdirSync(AUTH_DIR, { recursive: true });
      }

      const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
      const { version } = await fetchLatestBaileysVersion().catch(() => ({ version: [2, 3000, 1015901307] }));

      this.sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        browser: ['SIPATEN Seberida', 'Desktop', '1.0.0'],
        syncFullHistory: false, // Don't download entire chat history to keep it ultra lightweight
        connectTimeoutMs: 60000,
        defaultQueryTimeoutMs: 60000,
        keepAliveIntervalMs: 30000
      });

      this.sock.ev.on('creds.update', saveCreds);

      this.sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
          try {
            this.qrCodeDataUrl = await QRCode.toDataURL(qr, { width: 320, margin: 2 });
            this.connectionStatus = 'SCAN_QR';
            this.emit('WA_STATUS', this.getStatus());
          } catch (err) {}
        }

        if (connection === 'open') {
          this.connectionStatus = 'CONNECTED';
          this.qrCodeDataUrl = null;
          const phone = this.sock.user?.id ? this.sock.user.id.split(':')[0] : 'Aktif';
          this.connectedUser = {
            id: this.sock.user?.id,
            phone: phone,
            name: this.sock.user?.name || 'Nomor Resmi SIPATEN'
          };
          console.log(`====================================================`);
          console.log(`[INFO] WhatsApp Terhubung: +${phone}`);
          console.log(`[INFO] Chatbot SIPATEN siap membalas pesan warga secara instan`);
          console.log(`====================================================`);
          this.emit('WA_STATUS', this.getStatus());
        }

        if (connection === 'close') {
          const statusCode = lastDisconnect?.error?.output?.statusCode;
          const shouldReconnect = !this.isManualLogout && (statusCode !== DisconnectReason.loggedOut);

          console.log(`[INFO] Status koneksi WhatsApp: closed (Code: ${statusCode}, Reconnect: ${shouldReconnect})`);

          if (this.isManualLogout || statusCode === DisconnectReason.loggedOut) {
            this.connectionStatus = 'DISCONNECTED';
            this.connectedUser = null;
            this.qrCodeDataUrl = null;
            this.sock = null;
            try {
              fs.rmSync(AUTH_DIR, { recursive: true, force: true });
            } catch (e) {}
            this.emit('WA_STATUS', this.getStatus());
          } else if (shouldReconnect) {
            // Reconnect gracefully after 5 seconds
            this.connectionStatus = 'CONNECTING';
            this.emit('WA_STATUS', this.getStatus());
            this.reconnectTimer = setTimeout(() => {
              this.start();
            }, 5000);
          }
        }
      });

      // Handle Incoming WhatsApp Messages
      this.sock.ev.on('messages.upsert', async ({ messages }) => {
        if (!messages || messages.length === 0) return;

        for (const msg of messages) {
          if (!msg.message) continue;

          // Ignore messages sent by bot
          if (msg.key.id && this.sentBotMessageIds.has(msg.key.id)) {
            continue;
          }

          const remoteJid = msg.key.remoteJid;
          if (!remoteJid || remoteJid.endsWith('@g.us') || remoteJid.includes('broadcast')) {
            continue;
          }

          // Unwrap ephemeral / viewOnce containers
          let content = msg.message;
          if (content.ephemeralMessage?.message) content = content.ephemeralMessage.message;
          if (content.viewOnceMessage?.message) content = content.viewOnceMessage.message;
          if (content.viewOnceMessageV2?.message) content = content.viewOnceMessageV2.message;

          // Extract text
          let incomingText = content.conversation ||
            content.extendedTextMessage?.text ||
            content.imageMessage?.caption ||
            content.documentMessage?.caption ||
            content.buttonsResponseMessage?.selectedButtonId ||
            content.listResponseMessage?.singleSelectReply?.selectedRowId ||
            content.templateButtonReplyMessage?.selectedId ||
            '';

          const hasMedia = !!(content.imageMessage || content.documentMessage);
          let attachment = null;

          if (hasMedia) {
            try {
              const buffer = await downloadMediaMessage(
                msg,
                'buffer',
                {},
                {
                  logger: pino({ level: 'silent' }),
                  reuploadRequest: this.sock.updateMediaMessage
                }
              );

              const isImage = !!content.imageMessage;
              const ext = isImage ? 'jpg' : (content.documentMessage?.fileName?.split('.').pop() || 'pdf');
              const filename = `berkas_wa_${Date.now()}_${Math.floor(Math.random() * 1000)}.${ext}`;
              const uploadDir = path.join(__dirname, 'public', 'uploads');
              if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
              }
              const uploadPath = path.join(uploadDir, filename);
              fs.writeFileSync(uploadPath, buffer);

              attachment = {
                name: content.documentMessage?.fileName || (isImage ? `Foto_KTP_${Date.now().toString().slice(-4)}.jpg` : `Dokumen_Syarat.pdf`),
                type: isImage ? 'ktp' : 'pengantar',
                url: `/uploads/${filename}`
              };
              console.log(`[INFO] Media WhatsApp berhasil diunduh: /uploads/${filename} (${buffer.length} bytes)`);

              if (!incomingText.trim()) {
                incomingText = "Lampirkan Dokumen";
              }
            } catch (mediaErr) {
              console.error('Gagal mengunduh media dari WhatsApp:', mediaErr.message);
              if (!incomingText.trim()) {
                incomingText = "Lampirkan Dokumen";
              }
            }
          }

          if (!incomingText.trim()) continue;

          const myPhone = this.connectedUser?.phone || (this.sock.user?.id ? this.sock.user.id.split(':')[0] : '');
          const isSelfChat = remoteJid.includes(myPhone) || remoteJid.includes('@lid');

          // If from me and NOT self-chat, skip
          if (msg.key.fromMe && !isSelfChat) {
            continue;
          }

          // In self-chat, ignore bot's own text keywords to prevent any loop
          if (msg.key.fromMe && isSelfChat) {
            if (incomingText.startsWith('🏛️') || incomingText.startsWith('📝') || 
                incomingText.startsWith('📋') || incomingText.startsWith('🎉') || 
                incomingText.startsWith('🔔') || incomingText.startsWith('📜') || 
                incomingText.startsWith('⏰') || incomingText.startsWith('📍') ||
                incomingText.startsWith('🔍') || incomingText.startsWith('ℹ️') ||
                incomingText.startsWith('✅')) {
              continue;
            }
          }

          const senderPhone = remoteJid.replace('@s.whatsapp.net', '').replace('@lid', '').split(':')[0];
          console.log(`[INFO] Pesan WhatsApp Masuk dari: ${remoteJid} | Teks: "${incomingText}"`);

          // Process message through SIPATEN Bot Engine
          const botResult = botEngine.processMessage({
            phone: senderPhone,
            message: incomingText,
            attachment: attachment
          });

          // Send bot replies back to the sender
          if (botResult.replies && botResult.replies.length > 0) {
            for (const reply of botResult.replies) {
              await new Promise(r => setTimeout(r, 500));
              try {
                const sentMsg = await this.sock.sendMessage(remoteJid, { text: reply.text });
                if (sentMsg?.key?.id) {
                  this.sentBotMessageIds.add(sentMsg.key.id);
                  if (this.sentBotMessageIds.size > 200) {
                    const first = this.sentBotMessageIds.values().next().value;
                    this.sentBotMessageIds.delete(first);
                  }
                }
                console.log(`[INFO] Balasan WhatsApp terkirim ke: ${remoteJid}`);
              } catch (sendErr) {
                console.error(`Gagal mengirim balasan ke ${remoteJid}:`, sendErr.message);
              }
            }
          }

          // Broadcast to Web Portal
          this.emit('REAL_WA_MESSAGE', {
            phone: senderPhone,
            incoming: incomingText,
            replies: botResult.replies,
            application: botResult.createdApplication || null
          });
        }
      });

      return this.getStatus();

    } catch (err) {
      console.error('Error starting WhatsApp service:', err);
      this.connectionStatus = 'DISCONNECTED';
      this.emit('WA_STATUS', this.getStatus());
      return this.getStatus();
    }
  }

  async sendNotification(phone, text) {
    if (!this.sock || this.connectionStatus !== 'CONNECTED') {
      return false;
    }

    try {
      let cleanPhone = phone.replace(/\D/g, '');
      if (cleanPhone.startsWith('0')) {
        cleanPhone = '62' + cleanPhone.substring(1);
      }
      const remoteJid = `${cleanPhone}@s.whatsapp.net`;
      const sentMsg = await this.sock.sendMessage(remoteJid, { text });
      if (sentMsg?.key?.id) {
        this.sentBotMessageIds.add(sentMsg.key.id);
      }
      console.log(`[INFO] Notifikasi WhatsApp terkirim ke +${cleanPhone}`);
      return true;
    } catch (err) {
      console.error(`Gagal mengirim WhatsApp ke ${phone}:`, err);
      return false;
    }
  }

  async logout() {
    this.isManualLogout = true;

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    try {
      if (this.sock) {
        try {
          await this.sock.logout();
        } catch (e) {}
        try {
          this.sock.end();
        } catch (e) {}
        this.sock = null;
      }
    } catch (err) {}

    this.connectionStatus = 'DISCONNECTED';
    this.connectedUser = null;
    this.qrCodeDataUrl = null;

    try {
      if (fs.existsSync(AUTH_DIR)) {
        fs.rmSync(AUTH_DIR, { recursive: true, force: true });
      }
    } catch (e) {}

    console.log(`[INFO] WhatsApp berhasil diputuskan / Logout.`);
    this.emit('WA_STATUS', this.getStatus());
    return true;
  }
}

module.exports = new WhatsAppService();
