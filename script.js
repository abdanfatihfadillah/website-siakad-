const STORAGE_KEY = 'siakad_selisih_state_v1';

const defaultState = {
  isLoggedIn: false,
  isPaid: false,
  txId: '',
  paidAt: '',
  method: 'Transfer Bank (SIMULASI)',
  history: []
};

let appState = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    return { ...defaultState, ...JSON.parse(raw) };
  } catch (e) {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function formatDateID(dateObj) {
  return dateObj.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }) + ' WIB';
}

function generateTxId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `SIM-${y}${m}${d}-${rand}`;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  const text = document.getElementById('toast-text');
  text.textContent = message;
  toast.classList.remove('hidden');
  setTimeout(() => {
    toast.classList.add('hidden');
  }, 3000);
}

// Sidebar Mobile Drawer
function openSidebar() {
  document.getElementById('sidebar').classList.remove('-translate-x-full');
  document.getElementById('sidebar-backdrop').classList.remove('hidden');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.add('-translate-x-full');
  document.getElementById('sidebar-backdrop').classList.add('hidden');
}

// Animasi Splash / Loading Screen sebelum masuk halaman Login
function runSplashScreen(callback) {
  const splash = document.getElementById('splash-screen');
  const bar = document.getElementById('splash-progress-bar');
  const statusText = document.getElementById('splash-status-text');

  if (!splash) {
    if (callback) callback();
    return;
  }

  splash.classList.remove('hidden', 'opacity-0');
  bar.style.width = '15%';
  statusText.textContent = 'Menghubungkan ke server akademik...';

  setTimeout(() => {
    bar.style.width = '50%';
    statusText.textContent = 'Memuat data sistem SIAKAD...';
  }, 600);

  setTimeout(() => {
    bar.style.width = '85%';
    statusText.textContent = 'Menyiapkan halaman masuk...';
  }, 1300);

  setTimeout(() => {
    bar.style.width = '100%';
    statusText.textContent = 'Selesai';
  }, 1800);

  setTimeout(() => {
    splash.classList.add('opacity-0');
    setTimeout(() => {
      splash.classList.add('hidden');
      if (callback) callback();
    }, 450);
  }, 2050);
}

// Navigasi Halaman
function navigateTo(page) {
  const pages = ['dashboard', 'billing', 'history', 'receipt'];
  const titles = {
    dashboard: 'Dashboard Mahasiswa',
    billing: 'Tagihan UKT',
    history: 'Riwayat Pembayaran',
    receipt: 'Bukti Pembayaran (Simulasi)'
  };

  pages.forEach((p) => {
    const el = document.getElementById(`page-${p}`);
    if (el) el.classList.toggle('hidden', p !== page);
  });

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === page);
  });

  document.getElementById('topbar-title').textContent = titles[page] || 'SIAKAD';
  closeSidebar();
  lucide.createIcons();
}

// Sinkronisasi UI sesuai status pembayaran
function renderState() {
  const loginView = document.getElementById('login-view');
  const appView = document.getElementById('app-view');

  loginView.classList.toggle('hidden', appState.isLoggedIn);
  appView.classList.toggle('hidden', !appState.isLoggedIn);

  const dashStatus = document.getElementById('dash-payment-status');
  const dashSub = document.getElementById('dash-payment-sub');
  const dashIconWrap = document.getElementById('dash-status-icon-wrap');
  const dashHeaderBadge = document.getElementById('dashboard-header-badge');

  const billingPill = document.getElementById('billing-status-pill');
  const billingTableStatus = document.getElementById('billing-table-status');
  const btnOpenDetail = document.getElementById('btn-open-detail');
  const btnViewReceiptBilling = document.getElementById('btn-view-receipt-from-billing');
  const btnTableAction = document.getElementById('btn-table-action');

  const sidebarDot = document.getElementById('sidebar-bill-dot');
  const notifBadge = document.getElementById('notif-badge');
  const navReceiptBtn = document.getElementById('nav-receipt-btn');

  if (appState.isPaid) {
    dashStatus.textContent = 'LUNAS';
    dashStatus.className = 'text-2xl font-bold text-emerald-700';
    dashSub.textContent = 'Pembayaran UKT Semester 1 terverifikasi';
    dashIconWrap.className = 'w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center';
    dashIconWrap.innerHTML = '<i data-lucide="check-circle-2" class="w-4 h-4"></i>';
    dashHeaderBadge.className = 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-emerald-500/20 text-emerald-100 border border-emerald-300/30';
    dashHeaderBadge.innerHTML = '<i data-lucide="check-circle-2" class="w-4 h-4"></i> UKT Lunas';

    billingPill.textContent = 'LUNAS';
    billingPill.className = 'self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800';
    billingTableStatus.innerHTML = '<span class="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">LUNAS</span>';

    btnOpenDetail.classList.add('hidden');
    btnViewReceiptBilling.classList.remove('hidden');
    btnTableAction.textContent = 'Lihat Bukti Pembayaran';

    sidebarDot.classList.add('hidden');
    notifBadge.classList.add('hidden');
    navReceiptBtn.classList.remove('hidden');

    document.getElementById('rcpt-tx-id').textContent = appState.txId;
    document.getElementById('rcpt-method').textContent = appState.method;
    document.getElementById('rcpt-date').textContent = appState.paidAt;
  } else {
    dashStatus.textContent = 'BELUM DIBAYAR';
    dashStatus.className = 'text-2xl font-bold text-red-600';
    dashSub.textContent = 'Segera lakukan pembayaran UKT';
    dashIconWrap.className = 'w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center';
    dashIconWrap.innerHTML = '<i data-lucide="clock" class="w-4 h-4"></i>';
    dashHeaderBadge.className = 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-red-500/20 text-red-100 border border-red-300/30';
    dashHeaderBadge.innerHTML = '<i data-lucide="alert-circle" class="w-4 h-4"></i> UKT Belum Dibayar';

    billingPill.textContent = 'BELUM DIBAYAR';
    billingPill.className = 'self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-red-100 text-red-700';
    billingTableStatus.innerHTML = '<span class="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">BELUM DIBAYAR</span>';

    btnOpenDetail.classList.remove('hidden');
    btnViewReceiptBilling.classList.add('hidden');
    btnTableAction.textContent = 'Lihat Detail Tagihan';

    sidebarDot.classList.remove('hidden');
    notifBadge.classList.remove('hidden');
    navReceiptBtn.classList.add('hidden');
  }

  const tbody = document.getElementById('history-tbody');
  if (appState.history.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="px-5 sm:px-6 py-10 text-center text-slate-500 text-sm">
          Belum ada riwayat pembayaran yang tercatat.
        </td>
      </tr>
    `;
  } else {
    tbody.innerHTML = appState.history.map((item) => `
      <tr class="hover:bg-slate-50">
        <td class="px-5 sm:px-6 py-4 text-slate-700">${item.date}</td>
        <td class="px-5 sm:px-6 py-4 font-semibold text-slate-900">${item.type}</td>
        <td class="px-5 sm:px-6 py-4 font-bold text-navy-900">${item.amount}</td>
        <td class="px-5 sm:px-6 py-4 text-slate-600">${item.method}</td>
        <td class="px-5 sm:px-6 py-4">
          <span class="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">${item.status}</span>
        </td>
      </tr>
    `).join('');
  }

  lucide.createIcons();
}

// Modal Kontrol
function openPaymentModal() {
  document.getElementById('modal-form-step').classList.remove('hidden');
  document.getElementById('modal-loading-step').classList.add('hidden');
  document.getElementById('payment-modal').classList.remove('hidden');
}

function closePaymentModal() {
  document.getElementById('payment-modal').classList.add('hidden');
}

// Reset Simulasi untuk retake syuting
function resetSimulation() {
  appState = {
    ...defaultState,
    isLoggedIn: true
  };
  saveState();
  renderState();
  navigateTo('billing');
  showToast('Simulasi direset ke status BELUM DIBAYAR.');
}

// Inisialisasi Event
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();

  runSplashScreen(() => {
    renderState();
    if (appState.isLoggedIn) navigateTo('dashboard');
  });

  // Sidebar Mobile
  document.getElementById('btn-open-sidebar').addEventListener('click', openSidebar);
  document.getElementById('btn-close-sidebar').addEventListener('click', closeSidebar);
  document.getElementById('sidebar-backdrop').addEventListener('click', closeSidebar);

  // Login
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    appState.isLoggedIn = true;
    saveState();
    renderState();
    navigateTo('dashboard');
  });

  // Logout
  document.getElementById('btn-logout').addEventListener('click', () => {
    appState.isLoggedIn = false;
    saveState();
    closeSidebar();
    renderState();
  });

  // Navigasi Sidebar
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.nav) navigateTo(btn.dataset.nav);
    });
  });

  // Tombol Buka Detail / Lihat Bukti
  document.getElementById('btn-open-detail').addEventListener('click', openPaymentModal);
  document.getElementById('btn-view-receipt-from-billing').addEventListener('click', () => navigateTo('receipt'));
  document.getElementById('btn-table-action').addEventListener('click', () => {
    if (appState.isPaid) navigateTo('receipt');
    else openPaymentModal();
  });

  // Modal
  document.getElementById('btn-close-modal').addEventListener('click', closePaymentModal);
  document.getElementById('btn-confirm-payment').addEventListener('click', () => {
    const selectedMethod = document.querySelector('input[name="pay-method"]:checked')?.value || 'Transfer Bank (SIMULASI)';
    document.getElementById('modal-form-step').classList.add('hidden');
    document.getElementById('modal-loading-step').classList.remove('hidden');

    setTimeout(() => {
      const paidDate = formatDateID(new Date());
      const txId = generateTxId();

      appState.isPaid = true;
      appState.txId = txId;
      appState.paidAt = paidDate;
      appState.method = selectedMethod;
      appState.history = [
        {
          date: paidDate,
          type: 'UKT Semester 1 (2026/2027)',
          amount: 'Rp2.000.000',
          method: selectedMethod,
          status: 'LUNAS'
        }
      ];

      saveState();
      closePaymentModal();
      renderState();
      navigateTo('receipt');
      showToast('Pembayaran simulasi berhasil! Status: LUNAS.');
    }, 1200);
  });

  // Tombol Reset Simulasi
  document.getElementById('btn-reset-sidebar').addEventListener('click', resetSimulation);
  document.getElementById('btn-reset-topbar').addEventListener('click', resetSimulation);
});