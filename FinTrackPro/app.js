/* ============================================================
   FINTRACK PRO — app.js
   All logic: Auth, Transactions, Chart, Settings, Theme
   ============================================================ */

const App = (() => {

  /* ---- Keys ---- */
  const KEYS = {
    users:        'ftp_users',
    session:      'ftp_session',
    transactions: (u) => `ftp_tx_${u}`,
    settings:     (u) => `ftp_settings_${u}`,
  };

  /* ---- State ---- */
  let currentUser = null;
  let transactions = [];
  let settings = { name: '', currency: '₹', dark: false };
  let activeFilter = 'all';
  let activeType = 'income';
  let chart = null;

  /* ============================================================
     STORAGE HELPERS
  ============================================================ */
  const store = {
    get:    (key)        => JSON.parse(localStorage.getItem(key)),
    set:    (key, val)   => localStorage.setItem(key, JSON.stringify(val)),
    remove: (key)        => localStorage.removeItem(key),
  };

  /* ============================================================
     AUTH
  ============================================================ */
  function login() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const errEl    = document.getElementById('loginError');
    errEl.textContent = '';

    if (!username || !password) { errEl.textContent = 'Please fill in all fields.'; return; }

    const users = store.get(KEYS.users) || {};
    if (!users[username] || users[username].password !== password) {
      errEl.textContent = 'Invalid username or password.'; return;
    }

    store.set(KEYS.session, username);
    currentUser = username;
    loadUserData();
    showMain();
  }

  function register() {
    const name     = document.getElementById('regName').value.trim();
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value.trim();
    const errEl    = document.getElementById('registerError');
    errEl.textContent = '';

    if (!name || !username || !password) { errEl.textContent = 'Please fill in all fields.'; return; }
    if (password.length < 4)             { errEl.textContent = 'Password must be at least 4 characters.'; return; }

    const users = store.get(KEYS.users) || {};
    if (users[username])                 { errEl.textContent = 'Username already taken.'; return; }

    users[username] = { name, password };
    store.set(KEYS.users, users);

    // pre-fill name in settings
    const s = store.get(KEYS.settings(username)) || {};
    s.name = name;
    store.set(KEYS.settings(username), s);

    store.set(KEYS.session, username);
    currentUser = username;
    loadUserData();
    showMain();
  }

  function logout() {
    store.remove(KEYS.session);
    currentUser = null;
    transactions = [];
    settings = { name: '', currency: '₹', dark: false };
    activeFilter = 'all';
    if (chart) { chart.destroy(); chart = null; }
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';
    showLogin();
  }

  function showLogin()    { hide('registerPage'); hide('mainApp'); show('loginPage'); }
  function showRegister() { hide('loginPage');    hide('mainApp'); show('registerPage'); }
  function showMain()     { hide('loginPage');    hide('registerPage'); show('mainApp'); }

  /* ============================================================
     USER DATA
  ============================================================ */
  function loadUserData() {
    transactions = store.get(KEYS.transactions(currentUser)) || [];
    const saved  = store.get(KEYS.settings(currentUser)) || {};
    settings = { name: '', currency: '₹', dark: false, ...saved };

    // Apply theme
    applyTheme(settings.dark);

    // Populate settings page
    const nameEl = document.getElementById('profileName');
    if (nameEl) nameEl.value = settings.name;
    const currEl = document.getElementById('currencySelect');
    if (currEl) currEl.value = settings.currency;
    const darkToggle = document.getElementById('darkToggle');
    if (darkToggle) darkToggle.checked = settings.dark;

    setGreeting();
    masterRefresh();
  }

  function saveUserSettings() {
    store.set(KEYS.settings(currentUser), settings);
  }

  /* ============================================================
     TRANSACTIONS
  ============================================================ */
  function saveTransaction() {
    const desc    = document.getElementById('txDesc').value.trim();
    const amount  = parseFloat(document.getElementById('txAmount').value);
    const date    = document.getElementById('txDate').value;
    const cat     = document.getElementById('txCategory').value;
    const errEl   = document.getElementById('modalError');
    errEl.textContent = '';

    if (!desc)        { errEl.textContent = 'Description is required.'; return; }
    if (!amount || amount <= 0) { errEl.textContent = 'Enter a valid amount.'; return; }
    if (!date)        { errEl.textContent = 'Date is required.'; return; }
    if (!cat)         { errEl.textContent = 'Please select a category.'; return; }

    const tx = {
      id: Date.now(),
      type: activeType,
      desc,
      amount,
      date,
      category: cat,
    };

    transactions.push(tx);
    store.set(KEYS.transactions(currentUser), transactions);
    closeModal();
    masterRefresh();
  }

  function deleteTransaction(id) {
    transactions = transactions.filter(tx => tx.id !== id);
    store.set(KEYS.transactions(currentUser), transactions);
    masterRefresh();
  }

  /* ============================================================
     CALCULATIONS
  ============================================================ */
  function calcTotals() {
    let income = 0, expense = 0;
    transactions.forEach(tx => {
      if (tx.type === 'income')  income  += tx.amount;
      if (tx.type === 'expense') expense += tx.amount;
    });
    const balance = income - expense;
    const savings = income > 0 ? Math.round((balance / income) * 100) : 0;
    return { income, expense, balance, savings };
  }

  /* ============================================================
     MASTER REFRESH
  ============================================================ */
  function masterRefresh() {
    updateCards();
    renderTable();
    renderChart();
    updateBadge();
  }

  /* ============================================================
     CARDS
  ============================================================ */
  function updateCards() {
    const { income, expense, balance, savings } = calcTotals();
    const sym = settings.currency;

    document.getElementById('balanceVal').textContent  = fmt(balance, sym);
    document.getElementById('incomeVal').textContent   = fmt(income, sym);
    document.getElementById('expenseVal').textContent  = fmt(expense, sym);
    document.getElementById('savingsVal').textContent  = savings + '%';

    const trend = document.getElementById('balanceTrend');
    if (trend) {
      if (balance > 0)      trend.textContent = '↑ Positive balance';
      else if (balance < 0) trend.textContent = '↓ Negative balance';
      else                  trend.textContent = 'No data yet';
    }
  }

  function fmt(amount, sym) {
    return sym + Math.abs(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /* ============================================================
     TABLE
  ============================================================ */
  function renderTable() {
    const tbody   = document.getElementById('txBody');
    const empty   = document.getElementById('emptyState');
    const sym     = settings.currency;

    let filtered = transactions;
    if (activeFilter === 'income')  filtered = transactions.filter(t => t.type === 'income');
    if (activeFilter === 'expense') filtered = transactions.filter(t => t.type === 'expense');

    tbody.innerHTML = '';

    if (filtered.length === 0) {
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');

    // Sort newest first
    [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(tx => {
      const tr = document.createElement('tr');
      const amtClass = tx.type === 'income' ? 'tx-amount-income' : 'tx-amount-expense';
      const prefix   = tx.type === 'income' ? '+' : '-';
      const dateStr  = new Date(tx.date + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

      tr.innerHTML = `
        <td>${dateStr}</td>
        <td>${tx.desc}</td>
        <td><span class="category-tag">${tx.category}</span></td>
        <td class="${amtClass}">${prefix}${fmt(tx.amount, sym)}</td>
        <td><button class="btn-delete" onclick="App.deleteTransaction(${tx.id})">Delete</button></td>
      `;
      tbody.appendChild(tr);
    });
  }

  /* ============================================================
     CHART
  ============================================================ */
  function renderChart() {
    const canvas = document.getElementById('cashFlowChart');
    if (!canvas) return;

    // Group by date
    const grouped = {};
    transactions.forEach(tx => {
      if (!grouped[tx.date]) grouped[tx.date] = { income: 0, expense: 0 };
      grouped[tx.date][tx.type] += tx.amount;
    });

    const labels   = Object.keys(grouped).sort();
    const incomes  = labels.map(d => grouped[d].income);
    const expenses = labels.map(d => grouped[d].expense);

    if (chart) { chart.destroy(); chart = null; }

    const isDark = settings.dark;
    const gridColor  = isDark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)';
    const tickColor  = isDark ? '#8b949e' : '#94a3b8';

    chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels.map(d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })),
        datasets: [
          {
            label: 'Income',
            data: incomes,
            backgroundColor: 'rgba(16,185,129,.75)',
            borderRadius: 6,
            borderSkipped: false,
          },
          {
            label: 'Expense',
            data: expenses,
            backgroundColor: 'rgba(239,68,68,.75)',
            borderRadius: 6,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => ` ${settings.currency}${ctx.parsed.y.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
            },
          },
        },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: tickColor, font: { size: 12 } },
          },
          y: {
            grid: { color: gridColor },
            ticks: { color: tickColor, font: { size: 12 }, callback: v => settings.currency + v.toLocaleString('en-IN') },
          },
        },
      },
    });
  }

  /* ============================================================
     SETTINGS
  ============================================================ */
  function saveProfile() {
    settings.name = document.getElementById('profileName').value.trim();
    saveUserSettings();
    setGreeting();
    showToast('Profile saved!');
  }

  function saveCurrency() {
    settings.currency = document.getElementById('currencySelect').value;
    saveUserSettings();
    masterRefresh();
    showToast('Currency updated!');
  }

  function resetAll() {
    if (!confirm('This will delete ALL your transactions. Are you sure?')) return;
    transactions = [];
    store.remove(KEYS.transactions(currentUser));
    activeFilter = 'all';
    masterRefresh();
    showToast('All data cleared.');
  }

  /* ============================================================
     DARK MODE / THEME
  ============================================================ */
  function toggleTheme() {
    settings.dark = !settings.dark;
    applyTheme(settings.dark);
    saveUserSettings();

    // sync toggle in settings page
    const darkToggle = document.getElementById('darkToggle');
    if (darkToggle) darkToggle.checked = settings.dark;

    // Re-render chart for color update
    if (chart) renderChart();
  }

  function applyTheme(dark) {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    const icon = document.getElementById('themeIcon');
    if (icon) icon.textContent = dark ? '☀️' : '🌙';
    const darkToggle = document.getElementById('darkToggle');
    if (darkToggle) darkToggle.checked = dark;
  }

  /* ============================================================
     NAVIGATION
  ============================================================ */
  function showPage(page, linkEl) {
    const sections = ['dashboardSection', 'settingsSection'];
    sections.forEach(id => document.getElementById(id)?.classList.add('hidden'));
    document.getElementById(page + 'Section')?.classList.remove('hidden');

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
    if (linkEl) linkEl.classList.add('active');
  }

  /* ============================================================
     MODAL
  ============================================================ */
  function openModal() {
    document.getElementById('txDesc').value    = '';
    document.getElementById('txAmount').value  = '';
    document.getElementById('txDate').value    = new Date().toISOString().split('T')[0];
    document.getElementById('txCategory').value = '';
    document.getElementById('modalError').textContent = '';
    setType('income');
    show('modalOverlay');
  }

  function closeModal()              { hide('modalOverlay'); }
  function closeModalOutside(e)      { if (e.target.id === 'modalOverlay') closeModal(); }

  function setType(type) {
    activeType = type;
    document.getElementById('typeIncome').classList.toggle('active', type === 'income');
    document.getElementById('typeExpense').classList.toggle('active', type === 'expense');
  }

  /* ============================================================
     FILTER
  ============================================================ */
  function setFilter(filter, btn) {
    activeFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderTable();
  }

  /* ============================================================
     MOBILE MENU
  ============================================================ */
  function toggleMobileMenu() {
    document.getElementById('mobileMenu').classList.toggle('hidden');
  }
  function closeMobileMenu() {
    document.getElementById('mobileMenu').classList.add('hidden');
  }

  /* ============================================================
     MISC HELPERS
  ============================================================ */
  function updateBadge() {
    const badge = document.getElementById('txCountBadge');
    if (badge) badge.textContent = `${transactions.length} transaction${transactions.length !== 1 ? 's' : ''}`;
  }

  function setGreeting() {
    const hour = new Date().getHours();
    let greet = 'Good morning';
    if (hour >= 12 && hour < 17) greet = 'Good afternoon';
    else if (hour >= 17)          greet = 'Good evening';
    const name = settings.name || currentUser || '';
    const el = document.getElementById('greetingText');
    if (el) el.textContent = `${greet}, ${name} 👋`;
  }

  function showToast(msg) {
    const old = document.getElementById('toast');
    if (old) old.remove();
    const t = document.createElement('div');
    t.id = 'toast';
    t.textContent = msg;
    Object.assign(t.style, {
      position: 'fixed', bottom: '24px', right: '24px',
      background: 'var(--indigo)', color: '#fff',
      padding: '12px 20px', borderRadius: '10px',
      fontSize: '14px', fontWeight: '600',
      boxShadow: '0 4px 16px rgba(0,0,0,.2)',
      zIndex: 999,
      animation: 'slideUp .25s ease',
      fontFamily: 'Inter, sans-serif',
    });
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2500);
  }

  function show(id) { document.getElementById(id)?.classList.remove('hidden'); }
  function hide(id) { document.getElementById(id)?.classList.add('hidden'); }

  /* ============================================================
     INIT
  ============================================================ */
  function init() {
    const session = store.get(KEYS.session);
    if (session) {
      currentUser = session;
      loadUserData();
      showMain();
    } else {
      showLogin();
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  /* ---- Public API ---- */
  return {
    login, register, logout,
    showLogin, showRegister,
    saveTransaction, deleteTransaction,
    saveProfile, saveCurrency, resetAll,
    toggleTheme,
    showPage,
    openModal, closeModal, closeModalOutside,
    setType,
    setFilter,
    toggleMobileMenu, closeMobileMenu,
  };

})();
