// Admin passcode gate — Orders/Products/Calculator only after unlock
const DEFAULT_ADMIN_PIN = 'printforge';

function getAdminPin() {
  return localStorage.getItem('printforge_admin_pin') || DEFAULT_ADMIN_PIN;
}
function setAdminPin(pin) {
  localStorage.setItem('printforge_admin_pin', pin);
}
function isAdminUnlocked() {
  return sessionStorage.getItem('printforge_admin_ok') === '1';
}
function unlockAdmin() {
  sessionStorage.setItem('printforge_admin_ok', '1');
}
function lockAdmin() {
  sessionStorage.removeItem('printforge_admin_ok');
}

function showPasscodeModal() {
  const modal = document.getElementById('passcodeModal');
  const input = document.getElementById('passcodeInput');
  const err = document.getElementById('passcodeError');
  if (!modal) return;
  if (err) err.classList.add('hidden');
  if (input) input.value = '';
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  setTimeout(() => input && input.focus(), 50);
}
function hidePasscodeModal() {
  const modal = document.getElementById('passcodeModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function forceCustomerShell() {
  document.getElementById('customerView')?.classList.remove('hidden');
  document.getElementById('adminView')?.classList.add('hidden');
  document.getElementById('navCustomer')?.classList.remove('hidden');
  document.getElementById('navAdmin')?.classList.add('hidden');
  document.getElementById('cartBtn')?.classList.remove('hidden');
  document.title = 'PrintForge — Shop';
  if (typeof renderProducts === 'function') renderProducts();
}

function requestAdminAccess(targetHash) {
  if (isAdminUnlocked()) {
    location.hash = targetHash || '#admin';
    if (typeof applyView === 'function') applyView();
    return;
  }
  // Remember where they wanted to go after unlock
  window.__pfPendingAdminHash = targetHash || '#admin';
  showPasscodeModal();
}

function installApplyViewGuard() {
  if (typeof applyView !== 'function') return false;
  if (applyView.__pfGuarded) return true;
  const original = applyView;
  function guardedApplyView() {
    const h = (location.hash || '#shop').replace('#', '');
    if (h.startsWith('admin') && !isAdminUnlocked()) {
      forceCustomerShell();
      // Keep URL from staying on admin without auth
      if (location.hash && location.hash.replace('#', '').startsWith('admin')) {
        history.replaceState(null, '', '#shop');
      }
      showPasscodeModal();
      return;
    }
    // Extra safety: never show admin nav if locked
    if (!isAdminUnlocked()) {
      document.getElementById('navAdmin')?.classList.add('hidden');
    }
    return original();
  }
  guardedApplyView.__pfGuarded = true;
  applyView = guardedApplyView;
  return true;
}

function interceptAdminLinks() {
  if (document.documentElement.__pfLinkGuard) return;
  document.documentElement.__pfLinkGuard = true;
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (!href.startsWith('#admin')) return;
    if (isAdminUnlocked()) return; // allow
    e.preventDefault();
    e.stopPropagation();
    requestAdminAccess(href);
  }, true);
}

function wireAdminAuth() {
  installApplyViewGuard();
  interceptAdminLinks();

  const form = document.getElementById('passcodeForm');
  if (form && !form.__pfWired) {
    form.__pfWired = true;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('passcodeInput').value;
      const err = document.getElementById('passcodeError');
      if (val === getAdminPin()) {
        unlockAdmin();
        hidePasscodeModal();
        const dest = window.__pfPendingAdminHash || '#admin';
        window.__pfPendingAdminHash = null;
        location.hash = dest;
        installApplyViewGuard();
        if (typeof applyView === 'function') applyView();
        if (typeof showToast === 'function') showToast('Admin unlocked');
      } else {
        if (err) err.classList.remove('hidden');
        const input = document.getElementById('passcodeInput');
        if (input) { input.value = ''; input.focus(); }
      }
    });
  }

  document.getElementById('passcodeCancel')?.addEventListener('click', () => {
    hidePasscodeModal();
    window.__pfPendingAdminHash = null;
    if ((location.hash || '').replace('#', '').startsWith('admin')) {
      location.hash = '#shop';
    }
  });
  document.getElementById('passcodeBackdrop')?.addEventListener('click', () => {
    hidePasscodeModal();
    window.__pfPendingAdminHash = null;
    if ((location.hash || '').replace('#', '').startsWith('admin')) {
      location.hash = '#shop';
    }
  });

  document.getElementById('logoutAdminBtn')?.addEventListener('click', () => {
    lockAdmin();
    location.hash = '#shop';
    forceCustomerShell();
    if (typeof applyView === 'function') applyView();
    if (typeof showToast === 'function') showToast('Logged out of admin');
  });

  const changePin = document.getElementById('changePinForm');
  if (changePin && !changePin.__pfWired) {
    changePin.__pfWired = true;
    changePin.addEventListener('submit', (e) => {
      e.preventDefault();
      const cur = document.getElementById('pinCurrent').value;
      const next = document.getElementById('pinNew').value;
      if (cur !== getAdminPin()) {
        if (typeof showToast === 'function') showToast('Current passcode is wrong');
        return;
      }
      if (!next || next.length < 4) {
        if (typeof showToast === 'function') showToast('New passcode must be at least 4 characters');
        return;
      }
      setAdminPin(next);
      changePin.reset();
      if (typeof showToast === 'function') showToast('Passcode updated');
    });
  }

  let logoClicks = 0, logoTimer = null;
  const logo = document.getElementById('logoBtn');
  if (logo && !logo.__pfWired) {
    logo.__pfWired = true;
    logo.addEventListener('click', (e) => {
      logoClicks += 1;
      clearTimeout(logoTimer);
      logoTimer = setTimeout(() => { logoClicks = 0; }, 800);
      if (logoClicks >= 3) {
        e.preventDefault();
        logoClicks = 0;
        requestAdminAccess('#admin');
      }
    });
  }
}

// Start as early as possible: hide admin chrome if locked
(function earlyLock() {
  if (!isAdminUnlocked()) {
    document.getElementById('navAdmin')?.classList.add('hidden');
    document.getElementById('adminView')?.classList.add('hidden');
  }
})();

(function waitForApp() {
  let n = 0;
  const t = setInterval(() => {
    n += 1;
    if (installApplyViewGuard() || n > 60) {
      clearInterval(t);
      wireAdminAuth();
      // If landing on #admin* without unlock, kick back to shop + modal
      const h = (location.hash || '').replace('#', '');
      if (h.startsWith('admin') && !isAdminUnlocked()) {
        history.replaceState(null, '', '#shop');
        forceCustomerShell();
        showPasscodeModal();
      } else if (typeof applyView === 'function') {
        applyView();
      }
    }
  }, 40);
})();
