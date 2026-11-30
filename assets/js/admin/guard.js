// guard.js — Penjaga sesi simulasi panel petugas (berbasis sessionStorage)

var GUARD_SESSION_KEY = 'vitalis_admin_session';
var guardScript = document.currentScript;
var GUARD_ROOT_FALLBACK = (guardScript && guardScript.getAttribute('data-root')) || '../../';

// Sembunyikan halaman sesaat sebelum cek sesi agar tidak berkedip saat redirect
document.documentElement.style.visibility = 'hidden';

function guardGetRoot() {
  return (document.body && document.body.dataset && document.body.dataset.root) || GUARD_ROOT_FALLBACK;
}

function guardSudahLogin() {
  try {
    return window.sessionStorage.getItem(GUARD_SESSION_KEY) === '1';
  } catch (err) {
    return false;
  }
}

function guardIsLoginPage() {
  var path = window.location.pathname.replace(/\\/g, '/');
  return /\/login\.html$/i.test(path);
}

function guardPeriksaSesi() {
  var masuk = guardSudahLogin();
  if (guardIsLoginPage()) {
    if (masuk) {
      document.documentElement.style.visibility = 'hidden';
      window.location.replace(guardGetRoot() + 'pages/admin/dashboard.html');
      return false;
    }
    document.documentElement.style.visibility = '';
    return true;
  }

  if (!masuk) {
    document.documentElement.style.visibility = 'hidden';
    window.location.replace(guardGetRoot() + 'pages/admin/login.html');
    return false;
  }
  document.documentElement.style.visibility = '';
  return true;
}

guardPeriksaSesi();
window.addEventListener('pageshow', guardPeriksaSesi);

window.AdminGuard = {
  SESSION_KEY: GUARD_SESSION_KEY,
  sudahLogin: guardSudahLogin,
  login: function () {
    try { window.sessionStorage.setItem(GUARD_SESSION_KEY, '1'); } catch (err) {}
  },
  logout: function () {
    try { window.sessionStorage.removeItem(GUARD_SESSION_KEY); } catch (err) {}
    document.documentElement.style.visibility = 'hidden';
    window.location.replace(guardGetRoot() + 'pages/admin/login.html');
  },
};
