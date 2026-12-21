// Admin passcode gate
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
  err.classList.add('hidden');
  input.value = '';
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  setTimeout(() => input.focus(), 50);
}
function hidePasscodeModal() {
  const modal = document.getElementById('passcodeModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}
function requestAdminAccess() {
  if (isAdminUnlocked()) {
    location.hash = '#admin';
    return;
  }
  showPasscodeModal();
}
function wireAdminAuth() {
  const form = document.getElementById('passcodeForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('passcodeInput').value;
    const err = document.getElementById('passcodeError');
    if (val === getAdminPin()) {
      unlockAdmin();
      hidePasscodeModal();
      location.hash = '#admin';
      if (typeof applyView === 'function') applyView();
      if (typeof showToast === 'function') showToast('Admin unlocked');
    } else {
      err.classList.remove('hidden');
      document.getElementById('passcodeInput').value = '';
      document.getElementById('passcodeInput').focus();
    }
  });
  document.getElementById('passcodeCancel').addEventListener('click', () => {
    hidePasscodeModal();
    if ((location.hash || '').startsWith('#admin')) location.hash = '#shop';
  });
  document.getElementById('passcodeBackdrop').addEventListener('click', () => {
    hidePasscodeModal();
    if ((location.hash || '').startsWith('#admin')) location.hash = '#shop';
  });
  const logout = document.getElementById('logoutAdminBtn');
  if (logout) logout.addEventListener('click', () => {
    lockAdmin();
    location.hash = '#shop';
    if (typeof showToast === 'function') showToast('Logged out of admin');
  });
  const changePin = document.getElementById('changePinForm');
  if (changePin) changePin.addEventListener('submit', (e) => {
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
  let logoClicks = 0, logoTimer = null;
  const logo = document.getElementById('logoBtn');
  if (logo) logo.addEventListener('click', (e) => {
    logoClicks += 1;
    clearTimeout(logoTimer);
    logoTimer = setTimeout(() => { logoClicks = 0; }, 800);
    if (logoClicks >= 3) {
      e.preventDefault();
      logoClicks = 0;
      requestAdminAccess();
    }
  });
}
