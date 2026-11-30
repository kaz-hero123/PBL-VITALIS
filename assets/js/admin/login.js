// login.js — Logika form login simulasi panel petugas Vitalis

function loginGetRoot() {
  return (document.body && document.body.dataset && document.body.dataset.root) || '../../';
}

document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('adm-login-form');
  var inputUser = document.getElementById('adm-login-user');
  var inputPass = document.getElementById('adm-login-pass');
  var errorEl = document.getElementById('adm-login-error');
  if (!form || !inputUser || !inputPass || !errorEl) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var user = inputUser.value.trim();
    var pass = inputPass.value;
    var demo = window.VITALIS_DATA && window.VITALIS_DATA.ADMIN_DEMO;

    if (!demo || user !== demo.username || pass !== demo.password) {
      errorEl.textContent = 'Nama pengguna atau kata sandi salah.';
      errorEl.hidden = false;
      inputUser.focus();
      return;
    }

    errorEl.hidden = true;
    errorEl.textContent = '';
    if (window.AdminGuard) window.AdminGuard.login();
    window.location.replace(loginGetRoot() + 'pages/admin/dashboard.html');
  });

  inputUser.addEventListener('input', function () { errorEl.hidden = true; });
  inputPass.addEventListener('input', function () { errorEl.hidden = true; });
});
