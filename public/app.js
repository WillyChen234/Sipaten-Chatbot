// SIPATEN Kecamatan Seberida - Front-end Application Controller

const state = {
  applications: [],
  selectedApp: null,
  filterStatus: 'ALL',
  filterVillage: 'ALL',
  searchQuery: '',
  audioEnabled: true,
  activePhone: '6281275990005', // Default citizen phone for simulator
  currentView: 'split'
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  initChatbot();
  loadStats();
  loadApplications();
  setupSSE();
  setupInputListeners();
});

// View Switcher (Split / Citizen / Admin)
function switchView(viewName) {
  state.currentView = viewName;
  const container = document.getElementById('mainContainer');
  container.className = `main-layout view-${viewName}`;

  document.getElementById('viewBtnSplit').classList.toggle('active', viewName === 'split');
  document.getElementById('viewBtnCitizen').classList.toggle('active', viewName === 'citizen');
  document.getElementById('viewBtnAdmin').classList.toggle('active', viewName === 'admin');
}

function toggleAudio() {
  state.audioEnabled = !state.audioEnabled;
  const icon = document.getElementById('audioIcon');
  icon.textContent = state.audioEnabled ? '🔔' : '🔕';
}

function playNotificationSound() {
  if (!state.audioEnabled) return;
  try {
    const audio = document.getElementById('audioDing');
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
  } catch (e) {}
}

// ============================================================================
// Real-time SSE Connection
// ============================================================================
function setupSSE() {
  const eventSource = new EventSource('/api/events');

  eventSource.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      console.log('SSE Event Received:', payload);

      if (payload.type === 'NEW_APPLICATION') {
        loadStats();
        loadApplications();
      } else if (payload.type === 'STATUS_UPDATED') {
        loadStats();
        loadApplications();

        // If detail modal is open for this application, refresh its view
        if (state.selectedApp && state.selectedApp.id === payload.data.application.id) {
          state.selectedApp = payload.data.application;
          renderModalDetails(state.selectedApp);
        }

        // Show push notification in WhatsApp Simulator!
        if (payload.data.pushMessage) {
          showPushBanner(payload.data.pushMessage);
          addBotMessage(payload.data.pushMessage, ["STATUS " + payload.data.application.ticketNumber, "0️⃣ Menu Utama"]);
          playNotificationSound();
        }
      } else if (payload.type === 'DATA_RESET') {
        loadStats();
        loadApplications();
      } else if (payload.type === 'WA_STATUS') {
        updateWaUIStatus(payload.data);
      } else if (payload.type === 'REAL_WA_MESSAGE') {
        loadStats();
        loadApplications();
        showPushBanner(`Pesan WhatsApp dari +${payload.data.phone}: "${payload.data.incoming}"`);
        playNotificationSound();
      }
    } catch (e) {
      console.error('Error handling SSE event:', e);
    }
  };

  eventSource.onerror = () => {
    console.warn('SSE connection disconnected. Will retry automatically.');
  };
}

function showPushBanner(text) {
  const banner = document.getElementById('waPushBanner');
  const content = document.getElementById('waPushContent');
  if (banner && content) {
    content.textContent = text.split('\n')[0] || "Notifikasi Baru dari Kecamatan";
    banner.style.display = 'flex';
    setTimeout(() => {
      banner.style.display = 'none';
    }, 6000);
  }
}

function hidePushBanner() {
  const banner = document.getElementById('waPushBanner');
  if (banner) banner.style.display = 'none';
}

// ============================================================================
// WhatsApp Citizen Chatbot Simulator
// ============================================================================
function initChatbot() {
  // Request initial welcome menu
  sendToChatbot('menu', false);
}

function setupInputListeners() {
  const input = document.getElementById('waInputMessage');
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      sendMessageFromInput();
    }
  });
}

function sendMessageFromInput() {
  const input = document.getElementById('waInputMessage');
  const message = input.value.trim();
  if (!message) return;

  // Render citizen outgoing bubble
  addCitizenMessage(message);
  input.value = '';

  // Process via Chatbot
  sendToChatbot(message);
}

function sendQuickMessage(text) {
  addCitizenMessage(text);
  sendToChatbot(text);
}

function addCitizenMessage(text) {
  const list = document.getElementById('waMessagesList');
  const time = getCurrentTimeString();

  const msgEl = document.createElement('div');
  msgEl.className = 'wa-msg out';
  msgEl.innerHTML = `
    <div>${escapeHtml(text)}</div>
    <div class="wa-msg-meta">
      <span>${time}</span>
      <span class="wa-ticks">✓✓</span>
    </div>
  `;
  list.appendChild(msgEl);
  scrollChatToBottom();
}

function addBotMessage(text, quickReplies = []) {
  const list = document.getElementById('waMessagesList');
  const time = getCurrentTimeString();

  const msgEl = document.createElement('div');
  msgEl.className = 'wa-msg in';
  msgEl.innerHTML = `
    <div>${formatWhatsAppMarkdown(text)}</div>
    <div class="wa-msg-meta">
      <span>${time}</span>
    </div>
  `;
  list.appendChild(msgEl);
  scrollChatToBottom();

  // Render quick chips
  renderQuickChips(quickReplies);
  playNotificationSound();
}

function showTyping(show = true) {
  const typing = document.getElementById('waTypingIndicator');
  if (typing) {
    typing.style.display = show ? 'flex' : 'none';
    scrollChatToBottom();
  }
}

function scrollChatToBottom() {
  const chatBody = document.getElementById('waChatBody');
  if (chatBody) {
    setTimeout(() => {
      chatBody.scrollTop = chatBody.scrollHeight;
    }, 50);
  }
}

function renderQuickChips(chips = []) {
  const container = document.getElementById('waQuickChips');
  if (!container) return;
  container.innerHTML = '';

  if (!chips || chips.length === 0) return;

  chips.forEach(chip => {
    const btn = document.createElement('button');
    btn.className = 'chip-btn';
    btn.textContent = chip;
    btn.onclick = () => {
      // Strip leading emoji numbers if helpful or send full text
      let sendText = chip;
      if (chip.startsWith('1️⃣')) sendText = '1';
      else if (chip.startsWith('2️⃣')) sendText = '2';
      else if (chip.startsWith('3️⃣')) sendText = '3';
      else if (chip.startsWith('4️⃣')) sendText = '4';
      else if (chip.startsWith('5️⃣')) sendText = '5';
      else if (chip.startsWith('0️⃣')) sendText = 'menu';
      else if (chip.startsWith('✅ YA')) sendText = 'YA';
      else if (chip.startsWith('❌ Batal') || chip.startsWith('❌ BATAL')) sendText = 'BATAL';
      else if (chip.startsWith('📎')) sendText = 'Lampirkan Dokumen';

      sendQuickMessage(sendText);
    };
    container.appendChild(btn);
  });
}

async function sendToChatbot(message, showUserBubble = false) {
  showTyping(true);

  try {
    const res = await fetch('/api/chatbot/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: state.activePhone,
        message: message
      })
    });
    const result = await res.json();

    // Artificial slight delay for realistic chatbot response feeling
    setTimeout(() => {
      showTyping(false);
      if (result.success && result.replies) {
        result.replies.forEach((rep, idx) => {
          setTimeout(() => {
            addBotMessage(rep.text, idx === result.replies.length - 1 ? result.quickReplies : []);
          }, idx * 250);
        });

        if (result.createdApplication) {
          // If a new ticket was created, update admin table
          loadStats();
          loadApplications();
        }
      }
    }, 400);

  } catch (err) {
    console.error('Chatbot error:', err);
    showTyping(false);
    addBotMessage("⚠️ Terjadi gangguan koneksi ke server SIPATEN. Silakan coba sesaat lagi.");
  }
}

function triggerAttachment() {
  sendQuickMessage('Lampirkan Dokumen');
}

function insertEmoji(em) {
  const input = document.getElementById('waInputMessage');
  input.value += em;
  input.focus();
}

function showBotGuide() {
  sendQuickMessage('5');
}

// Format WhatsApp markdown (bold *text*, italic _text_, newlines)
function formatWhatsAppMarkdown(text) {
  if (!text) return '';
  let escaped = escapeHtml(text);
  // Bold: *text*
  escaped = escaped.replace(/\*(.*?)\*/g, '<strong>$1</strong>');
  // Italic: _text_
  escaped = escaped.replace(/_(.*?)_/g, '<em>$1</em>');
  // Linebreaks
  escaped = escaped.replace(/\n/g, '<br>');
  return escaped;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.innerText = str;
  return div.innerHTML;
}

function getCurrentTimeString() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

// Preset Test Scenarios
async function runScenario(scenario) {
  const select = document.getElementById('quickScenarioSelect');
  if (!scenario) return;

  if (scenario === 'reset_chat') {
    await fetch('/api/chatbot/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: state.activePhone })
    });
    document.getElementById('waMessagesList').innerHTML = '';
    initChatbot();
    select.value = '';
    return;
  }

  if (scenario === 'cek_tiket') {
    sendQuickMessage('SPT-2026-0101');
    select.value = '';
    return;
  }

  if (scenario === 'tanya_syarat') {
    sendQuickMessage('syarat bikin surat usaha');
    select.value = '';
    return;
  }

  if (scenario === 'tanya_jam') {
    sendQuickMessage('kantor camat buka jam berapa?');
    select.value = '';
    return;
  }

  if (scenario === 'ajukan_sku') {
    // Automated multi-step sequence demo
    select.value = '';
    const steps = [
      { text: '1', delay: 300 },
      { text: '1', delay: 1200 },
      { text: '1404051203920005', delay: 2200 },
      { text: 'Hendra Saputra', delay: 3200 },
      { text: '1', delay: 4200 },
      { text: 'Toko Kelontong Berkah Sejahtera', delay: 5200 },
      { text: 'Lampirkan Dokumen', delay: 6200 },
      { text: 'YA', delay: 7200 }
    ];

    steps.forEach(step => {
      setTimeout(() => {
        sendQuickMessage(step.text);
      }, step.delay);
    });
  }
}

// ============================================================================
// Admin & Camat Portal Functionality
// ============================================================================
async function loadStats() {
  try {
    const res = await fetch('/api/stats');
    const json = await res.json();
    if (json.success) {
      const d = json.data;
      document.getElementById('statTotal').textContent = d.total;
      document.getElementById('statPending').textContent = d.pending;
      document.getElementById('statInProgress').textContent = d.inProgress;
      document.getElementById('statCompleted').textContent = d.completed;
      if (document.getElementById('statAvgTime')) {
        document.getElementById('statAvgTime').innerHTML = `${d.avgResponseMinutes} <span class="unit">Mnt</span>`;
      }
      if (document.getElementById('statIkm')) {
        document.getElementById('statIkm').innerHTML = `95.8 <span class="unit">/100</span>`;
      }
    }
  } catch (err) {
    console.error('Failed to load stats:', err);
  }
}

async function loadApplications() {
  try {
    const url = `/api/applications?status=${encodeURIComponent(state.filterStatus)}&village=${encodeURIComponent(state.filterVillage)}&search=${encodeURIComponent(state.searchQuery)}`;
    const res = await fetch(url);
    const json = await res.json();
    if (json.success) {
      state.applications = json.data;
      renderTable(state.applications);
    }
  } catch (err) {
    console.error('Failed to load applications:', err);
  }
}

function filterApplications(status) {
  state.filterStatus = status;

  // Update tabs active state
  document.querySelectorAll('#statusFilterTabs .filter-tab').forEach(tab => {
    tab.classList.toggle('active', tab.getAttribute('data-status') === status);
  });

  loadApplications();
}

function filterVillage(village) {
  state.filterVillage = village;
  loadApplications();
}

function handleSearch(val) {
  state.searchQuery = val.trim();
  loadApplications();
}

// Monthly Report Modal & Print
async function openMonthlyReportModal() {
  try {
    const res = await fetch('/api/reports/monthly?month=Oktober 2026');
    const json = await res.json();
    if (json.success) {
      const rep = json.data;
      document.getElementById('repTotal').textContent = `${rep.totalEntered} Berkas`;
      document.getElementById('repCompleted').textContent = `${rep.totalCompleted} Berkas`;

      const tbody = document.getElementById('reportVillageTableBody');
      tbody.innerHTML = '';

      const villages = [
        "Pangkalan Kasai", "Buluh Rampai", "Seresam", "Titian Resak",
        "Sibabat", "Kelesa", "Beligan", "Bukit Meranti", "Petala Bumi", "Bandar Padang"
      ];

      villages.forEach((vil, idx) => {
        const appsInVil = state.applications.filter(a => a.village === vil);
        const countSku = appsInVil.filter(a => a.serviceType.includes('SKU')).length;
        const countSkd = appsInVil.filter(a => a.serviceType.includes('SKD')).length;
        const countSktm = appsInVil.filter(a => a.serviceType.includes('SKTM')).length;
        const countIumk = appsInVil.filter(a => a.serviceType.includes('IUMK')).length;
        const totalVil = appsInVil.length;

        const tr = document.createElement('tr');
        tr.style.borderBottom = '1px solid #cbd5e1';
        tr.innerHTML = `
          <td style="padding: 4px 8px; border: 1px solid #000; text-align: center;">${idx + 1}</td>
          <td style="padding: 4px 8px; border: 1px solid #000; font-weight: bold;">Desa ${vil}</td>
          <td style="padding: 4px 8px; border: 1px solid #000; text-align: center;">${countSku}</td>
          <td style="padding: 4px 8px; border: 1px solid #000; text-align: center;">${countSkd}</td>
          <td style="padding: 4px 8px; border: 1px solid #000; text-align: center;">${countSktm}</td>
          <td style="padding: 4px 8px; border: 1px solid #000; text-align: center;">${countIumk}</td>
          <td style="padding: 4px 8px; border: 1px solid #000; text-align: center; font-weight: bold;">${totalVil}</td>
        `;
        tbody.appendChild(tr);
      });

      document.getElementById('monthlyReportModal').style.display = 'flex';
    }
  } catch (err) {
    console.error('Failed to load monthly report:', err);
  }
}

function closeMonthlyReportModal() {
  document.getElementById('monthlyReportModal').style.display = 'none';
}

function printMonthlyReport() {
  window.print();
}

function renderTable(apps) {
  const tbody = document.getElementById('applicationsTableBody');
  tbody.innerHTML = '';

  if (!apps || apps.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 2rem; color: #64748b;">
          Tidak ada data permohonan yang sesuai kriteria filter.
        </td>
      </tr>
    `;
    return;
  }

  const statusLabels = {
    MENUNGGU_VERIFIKASI: "⏳ Menunggu Verifikasi",
    VERIFIKASI_BERKAS: "🔎 Verifikasi Berkas",
    PENYUSUNAN_DRAF: "📝 Penyusunan Draf",
    TTD_CAMAT: "✍️ TTD Camat",
    SELESAI: "✅ Selesai (Terbit)",
    DITOLAK: "❌ Ditolak"
  };

  apps.forEach(app => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="ticket-cell">${app.ticketNumber}</td>
      <td style="font-size: 0.75rem; color: #64748b;">${app.submittedAt.substring(11, 16)} WIB<br>${app.submittedAt.substring(0, 10)}</td>
      <td class="person-cell">
        <span class="person-name">${escapeHtml(app.fullName)}</span>
        <span class="person-nik font-mono">NIK: ${app.nik}</span>
      </td>
      <td><strong>Desa ${escapeHtml(app.village)}</strong></td>
      <td>${escapeHtml(app.serviceType)}</td>
      <td>
        <span class="status-tag ${app.status}">
          ${statusLabels[app.status] || app.status}
        </span>
      </td>
      <td>
        <div class="action-btns-cell">
          <button class="btn-table-action" onclick="openDetailModal('${app.id}')">
            Tinjau Berkas
          </button>
          <button class="btn-table-print" onclick="openPrintModalById('${app.id}')" title="Cetak Draf Surat">
            🖨️
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ============================================================================
// Modal: Detail Permohonan & Workflow Actions
// ============================================================================
async function openDetailModal(appId) {
  try {
    const res = await fetch(`/api/applications/${appId}`);
    const json = await res.json();
    if (json.success) {
      state.selectedApp = json.data;
      renderModalDetails(state.selectedApp);
      document.getElementById('detailModal').style.display = 'flex';
    }
  } catch (err) {
    console.error('Error fetching application detail:', err);
  }
}

function renderModalDetails(app) {
  document.getElementById('modalTicketBadge').textContent = app.ticketNumber;
  document.getElementById('modalServiceTitle').textContent = app.serviceType;
  document.getElementById('modalFullName').textContent = app.fullName;
  document.getElementById('modalNik').textContent = app.nik;
  document.getElementById('modalVillage').textContent = `Desa ${app.village}`;
  document.getElementById('modalPhone').textContent = app.phone;
  document.getElementById('modalPurpose').textContent = app.purpose || '-';
  document.getElementById('modalSubmittedAt').textContent = `${app.submittedAt} WIB`;

  const businessRow = document.getElementById('modalBusinessRow');
  if (app.businessName) {
    businessRow.style.display = 'flex';
    document.getElementById('modalBusinessName').textContent = app.businessName;
  } else {
    businessRow.style.display = 'none';
  }

  // Attachments preview thumbnails
  const attachList = document.getElementById('modalAttachmentsList');
  attachList.innerHTML = '';
  if (app.attachments && app.attachments.length > 0) {
    app.attachments.forEach(att => {
      const card = document.createElement('div');
      card.className = 'attachment-card';
      card.onclick = () => openLightbox(att.url, att.name);
      card.innerHTML = `
        <img src="${att.url}" alt="${att.name}" class="attachment-thumb">
        <span class="attachment-name">📄 ${escapeHtml(att.name)}</span>
      `;
      attachList.appendChild(card);
    });
  } else {
    attachList.innerHTML = '<span style="font-size: 0.75rem; color: #64748b;">Tidak ada lampiran berkas</span>';
  }

  // Status text
  const statusLabels = {
    MENUNGGU_VERIFIKASI: "⏳ Menunggu Verifikasi Berkas",
    VERIFIKASI_BERKAS: "🔎 Sedang Diverifikasi Petugas Loket",
    PENYUSUNAN_DRAF: "📝 Penyusunan Draf Surat (Kasi)",
    TTD_CAMAT: "✍️ Menunggu Tanda Tangan Camat",
    SELESAI: "✅ Selesai Diterbitkan",
    DITOLAK: "❌ Berkas Ditolak"
  };
  document.getElementById('modalCurrentStatusText').textContent = statusLabels[app.status] || app.status;

  // Timeline logs
  const timelineLog = document.getElementById('modalTimelineLog');
  timelineLog.innerHTML = '';
  if (app.statusHistory && app.statusHistory.length > 0) {
    app.statusHistory.forEach(h => {
      const item = document.createElement('div');
      item.className = 'timeline-item';
      item.innerHTML = `
        <div class="timeline-bullet"></div>
        <div class="timeline-content">
          <div class="timeline-time">${h.timestamp} WIB • ${h.actor || 'Sistem'}</div>
          <div class="timeline-title">${h.status}</div>
          <div class="timeline-note">${h.note}</div>
        </div>
      `;
      timelineLog.appendChild(item);
    });
  }

  // Hide reject form by default
  document.getElementById('rejectForm').style.display = 'none';
  document.getElementById('rejectReason').value = '';
}

function closeDetailModal() {
  document.getElementById('detailModal').style.display = 'none';
  state.selectedApp = null;
}

async function updateCurrentAppStatus(newStatus, note) {
  if (!state.selectedApp) return;

  try {
    const res = await fetch(`/api/applications/${state.selectedApp.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: newStatus,
        note: note,
        actor: 'Wisnu Subroto, S.Sos, M.Si (Camat Seberida)'
      })
    });
    const json = await res.json();
    if (json.success) {
      state.selectedApp = json.data;
      renderModalDetails(state.selectedApp);
      loadStats();
      loadApplications();
    }
  } catch (err) {
    console.error('Failed to update status:', err);
  }
}

function toggleRejectForm() {
  const form = document.getElementById('rejectForm');
  form.style.display = form.style.display === 'none' ? 'block' : 'none';
}

function submitRejection() {
  const reason = document.getElementById('rejectReason').value.trim();
  if (!reason) {
    alert('Mohon tuliskan alasan penolakan berkas agar warga mengetahui apa yang harus diperbaiki.');
    return;
  }
  updateCurrentAppStatus('DITOLAK', reason);
}

// ============================================================================
// Official Letter Document Preview & Print
// ============================================================================
function openPrintPreview() {
  if (!state.selectedApp) return;
  populateLetterContent(state.selectedApp);
  document.getElementById('printModal').style.display = 'flex';
}

function openPrintModalById(appId) {
  const app = state.applications.find(a => a.id === appId);
  if (app) {
    state.selectedApp = app;
    populateLetterContent(app);
    document.getElementById('printModal').style.display = 'flex';
  }
}

function populateLetterContent(app) {
  document.getElementById('letterTitleText').textContent = app.serviceType.toUpperCase();
  document.getElementById('letterNumberText').textContent = app.letterNumber ? `Nomor: ${app.letterNumber}` : 'Nomor: 503/KEC-SBD/SKU/X/2026/DRAF';
  document.getElementById('printName').textContent = app.fullName;
  document.getElementById('printNik').textContent = app.nik;
  document.getElementById('printVillage').textContent = `Desa ${app.village}`;

  const bRow = document.getElementById('printBusinessRow');
  if (app.businessName) {
    bRow.style.display = 'table-row';
    document.getElementById('printBusinessName').textContent = app.businessName;
  } else {
    bRow.style.display = 'none';
  }

  document.getElementById('printPurpose').textContent = app.purpose || `Keperluan penerbitan ${app.serviceType}`;
  
  const today = new Date();
  const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  document.getElementById('printDate').textContent = `${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;
}

function closePrintPreview() {
  document.getElementById('printModal').style.display = 'none';
}

function printOfficialDoc() {
  window.print();
}

// Lightbox
function openLightbox(url, caption) {
  document.getElementById('lightboxImg').src = url;
  document.getElementById('lightboxCaption').textContent = caption;
  document.getElementById('imageLightbox').style.display = 'flex';
}

function closeLightbox() {
  document.getElementById('imageLightbox').style.display = 'none';
}

// Reset Demo Data
async function resetDemoData() {
  if (!confirm('Apakah Anda ingin mengembalikan data permohonan ke setelan demo awal?')) return;
  try {
    const res = await fetch('/api/reset-demo', { method: 'POST' });
    const json = await res.json();
    if (json.success) {
      loadStats();
      loadApplications();
      alert('Data simulasi berhasil di-reset!');
    }
  } catch (err) {
    console.error('Failed to reset demo:', err);
  }
}

// ============================================================================
// Real WhatsApp Multi-Device Connection Logic
// ============================================================================
async function fetchWaStatus() {
  try {
    const res = await fetch('/api/whatsapp/status');
    const data = await res.json();
    if (data.success) {
      updateWaUIStatus(data);
    }
  } catch (err) {
    console.error('Error fetching WA status:', err);
  }
}

function updateWaUIStatus(data) {
  const navDot = document.getElementById('waNavDot');
  const navText = document.getElementById('waNavText');
  const navBtn = document.getElementById('btnRealWaConnect');

  const modalDot = document.getElementById('waModalDot');
  const modalText = document.getElementById('waModalStatusText');
  const qrImg = document.getElementById('waQrImg');
  const qrPlaceholder = document.getElementById('waQrPlaceholder');
  const btnGen = document.getElementById('btnGenerateQr');
  const btnLogout = document.getElementById('btnLogoutWa');

  if (data.status === 'CONNECTED') {
    const phone = data.user?.phone || 'Aktif';
    if (navDot) navDot.style.background = '#10b981';
    if (navText) navText.textContent = `🟢 WA Terhubung (+${phone})`;
    if (navBtn) navBtn.classList.add('connected');

    if (modalDot) {
      modalDot.className = 'status-badge-dot connected';
    }
    if (modalText) {
      modalText.innerHTML = `✅ Terhubung ke WhatsApp: <strong>+${phone}</strong>`;
    }
    if (qrImg) qrImg.style.display = 'none';
    if (qrPlaceholder) {
      qrPlaceholder.style.display = 'block';
      qrPlaceholder.innerHTML = `
        <div class="qr-icon-big" style="color: #10b981;">✅</div>
        <p><strong>Nomor WhatsApp Terhubung!</strong><br>Bot SIPATEN Seberida aktif membalas setiap pesan warga yang masuk ke nomor <strong>+${phone}</strong>.</p>
      `;
    }
    if (btnGen) btnGen.style.display = 'none';
    if (btnLogout) btnLogout.style.display = 'block';

  } else if (data.status === 'SCAN_QR') {
    if (navDot) navDot.style.background = '#f59e0b';
    if (navText) navText.textContent = `🟡 Scan QR WhatsApp`;
    if (navBtn) navBtn.classList.remove('connected');

    if (modalDot) modalDot.className = 'status-badge-dot scan';
    if (modalText) modalText.textContent = 'Silakan Scan QR Code di bawah dengan WhatsApp HP Anda';

    if (data.qr && qrImg) {
      qrImg.src = data.qr;
      qrImg.style.display = 'block';
      if (qrPlaceholder) qrPlaceholder.style.display = 'none';
    }
    if (btnGen) {
      btnGen.style.display = 'block';
      btnGen.textContent = '🔄 Perbarui QR Code';
    }
    if (btnLogout) btnLogout.style.display = 'none';

  } else if (data.status === 'CONNECTING') {
    if (navDot) navDot.style.background = '#3b82f6';
    if (navText) navText.textContent = `⏳ Menghubungkan...`;
    if (modalDot) modalDot.className = 'status-badge-dot scan';
    if (modalText) modalText.textContent = 'Sedang menyiapkan koneksi ke WhatsApp server...';
    if (qrPlaceholder) {
      qrPlaceholder.style.display = 'block';
      qrPlaceholder.innerHTML = `<div class="qr-icon-big">⏳</div><p>Menyiapkan QR Code WhatsApp...</p>`;
    }
    if (qrImg) qrImg.style.display = 'none';

  } else {
    // DISCONNECTED
    if (navDot) navDot.style.background = '#dc2626';
    if (navText) navText.textContent = `📲 Hubungkan WhatsApp Asli`;
    if (navBtn) navBtn.classList.remove('connected');

    if (modalDot) modalDot.className = 'status-badge-dot';
    if (modalText) modalText.textContent = 'Belum terhubung ke nomor WhatsApp fisik';

    if (qrImg) qrImg.style.display = 'none';
    if (qrPlaceholder) {
      qrPlaceholder.style.display = 'block';
      qrPlaceholder.innerHTML = `
        <div class="qr-icon-big">📲</div>
        <p>Klik tombol di bawah untuk menghasilkan QR Code dan menghubungkan nomor WhatsApp Anda.</p>
      `;
    }
    if (btnGen) {
      btnGen.style.display = 'block';
      btnGen.textContent = '⚡ Mulai & Tampilkan QR Code';
    }
    if (btnLogout) btnLogout.style.display = 'none';
  }
}

function openWaConnectModal() {
  document.getElementById('waConnectModal').style.display = 'flex';
  fetchWaStatus();
}

function closeWaConnectModal() {
  document.getElementById('waConnectModal').style.display = 'none';
}

async function startWhatsAppConnection() {
  const btn = document.getElementById('btnGenerateQr');
  if (btn) btn.textContent = '⏳ Menghubungkan ke WhatsApp...';

  try {
    const res = await fetch('/api/whatsapp/start', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      updateWaUIStatus(data);
    }
  } catch (err) {
    console.error('Error starting WA:', err);
    alert('Gagal memulai koneksi WhatsApp. Pastikan server aktif.');
  }
}

async function logoutWhatsAppConnection() {
  if (!confirm('Putuskan tautan WhatsApp dari sistem SIPATEN?')) return;
  try {
    const res = await fetch('/api/whatsapp/logout', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      fetchWaStatus();
    }
  } catch (err) {
    console.error('Error logging out WA:', err);
  }
}

