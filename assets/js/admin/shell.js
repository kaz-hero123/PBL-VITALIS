// shell.js — Kerangka sidebar, topbar, Offcanvas mobile, dan reset demo panel admin

var ADMIN_NAV = [
  { path: 'pages/admin/dashboard.html', label: 'Ringkasan', icon: 'bi-grid' },
  { path: 'pages/admin/dokter.html',    label: 'Dokter',    icon: 'bi-person-badge' },
  { path: 'pages/admin/jadwal.html',    label: 'Jadwal',    icon: 'bi-calendar3' },
  { path: 'pages/admin/fasilitas.html', label: 'Fasilitas', icon: 'bi-building-fill-check' },
  { path: 'pages/admin/laporan.html',   label: 'Laporan',   icon: 'bi-clipboard-data' },
];

function adminEsc(s) { return window.VT ? window.VT.escapeHtml(s) : String(s || ''); }

function buildSidebarHtml(isOffcanvas) {
  var root = document.body.dataset.root || '../../';
  var loc = window.location.pathname.replace(/\\/g, '/');
  var navHtml = '';
  for (var i = 0; i < ADMIN_NAV.length; i++) {
    var it = ADMIN_NAV[i], file = it.path.split('/').pop();
    var aria = loc.slice(-file.length) === file ? ' aria-current="page"' : '';
    navHtml += '<li><a href="' + adminEsc(root + it.path) + '" class="nav-link"' + aria + '>' +
      '<i class="bi ' + it.icon + '" aria-hidden="true"></i>' + adminEsc(it.label) + '</a></li>';
  }
  return '<div class="vt-admin-sidebar__header d-flex align-items-center px-3 gap-2">' +
    (isOffcanvas ? '<h2 id="adm-offcanvas-label" class="visually-hidden">Menu navigasi admin</h2>' : '') +
    '<a class="vt-logo vt-logo--sm" href="' + adminEsc(root + 'index.html') + '" aria-label="Vitalis Beranda">' +
      '<span class="vt-logo__mark" aria-hidden="true"></span><span class="vt-logo__name">Vitalis</span></a>' +
    (isOffcanvas ? '<button type="button" class="btn-close ms-auto" data-bs-dismiss="offcanvas" aria-label="Tutup menu"></button>' : '') +
  '</div>' +
  '<nav aria-label="Navigasi admin" class="flex-grow-1 overflow-y-auto py-2"><ul class="nav vt-admin-nav flex-column mb-0">' + navHtml + '</ul></nav>' +
  '<div class="vt-admin-sidebar__footer">' +
    '<button type="button" class="btn btn-outline-secondary w-100" data-action="reset"><i class="bi bi-arrow-counterclockwise me-2" aria-hidden="true"></i>Reset data demo</button>' +
    '<a href="' + adminEsc(root + 'index.html') + '" class="btn btn-link p-1 justify-content-start"><i class="bi bi-arrow-left me-2" aria-hidden="true"></i>Kembali ke situs</a>' +
  '</div>';
}

function adminRenderShell() {
  var box = document.getElementById('adm-shell');
  if (!box) return;
  var title = document.body.dataset.pageTitle || 'Admin';

  box.innerHTML =
    '<aside class="vt-admin-sidebar vt-admin-sidebar--desktop d-none d-lg-flex" aria-label="Bilah samping admin">' + buildSidebarHtml(false) + '</aside>' +
    '<div class="vt-admin-main">' +
      '<header class="vt-admin-topbar">' +
        '<button id="adm-hamburger" class="btn btn-outline-secondary d-lg-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#adm-sidebar-mobile" aria-controls="adm-sidebar-mobile" aria-label="Buka menu navigasi">' +
          '<i class="bi bi-list fs-5" aria-hidden="true"></i></button>' +
        '<h1 class="vt-admin-topbar__title">' + adminEsc(title) + '</h1>' +
        '<span class="vt-admin-topbar__user d-none d-sm-inline">Admin Dinkes</span>' +
        '<button type="button" class="btn btn-outline-secondary" data-action="logout"><i class="bi bi-box-arrow-right me-1" aria-hidden="true"></i>Keluar</button>' +
      '</header>' +
      '<main class="vt-admin-content" id="vt-admin-content" tabindex="-1"></main>' +
    '</div>' +
    '<div class="offcanvas offcanvas-start vt-admin-sidebar" tabindex="-1" id="adm-sidebar-mobile" aria-labelledby="adm-offcanvas-label">' + buildSidebarHtml(true) + '</div>' +
    '<div class="modal fade" id="adm-modal-reset" tabindex="-1" aria-labelledby="adm-modal-reset-label" aria-hidden="true">' +
      '<div class="modal-dialog modal-dialog-centered"><div class="modal-content">' +
        '<div class="modal-header border-0 pb-0"><h2 class="modal-title h5" id="adm-modal-reset-label">Reset data demo?</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button></div>' +
        '<div class="modal-body pt-2"><p class="mb-0">Semua janji, dokter, jadwal, dan faskes dikembalikan ke data awal.</p></div>' +
        '<div class="modal-footer border-0 pt-0"><button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button><button type="button" class="btn btn-danger" data-action="reset-confirm">Ya, reset</button></div>' +
      '</div></div>' +
    '</div>';

  if (!box.dataset.bound) {
    box.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var act = btn.getAttribute('data-action');
      if (act === 'logout' && window.AdminGuard) window.AdminGuard.logout();
      else if (act === 'reset') window.bootstrap.Modal.getOrCreateInstance(document.getElementById('adm-modal-reset')).show();
      else if (act === 'reset-confirm' && window.Store) {
        window.Store.reset();
        window.bootstrap.Modal.getOrCreateInstance(document.getElementById('adm-modal-reset')).hide();
        if (typeof window.AdminShell.reloadContent === 'function') window.AdminShell.reloadContent();
        adminNotify('Data demo berhasil direset (simulasi).', 'success');
      }
    });
    box.dataset.bound = '1';
  }
}

function adminNotify(msg, type) {
  if (window.VT && window.VT.showToast) window.VT.showToast(msg, type || 'info');
}

function adminClearErrors(formEl, alertEl) {
  if (alertEl) { alertEl.hidden = true; alertEl.textContent = ''; }
  if (!formEl) return;
  formEl.querySelectorAll('.is-invalid').forEach(function (el) { el.classList.remove('is-invalid'); });
  formEl.querySelectorAll('[data-error-for]').forEach(function (el) { el.textContent = ''; });
}

function adminShowErrors(formEl, alertEl, res) {
  adminClearErrors(formEl, alertEl);
  var errs = (res && res.errors) || {};
  Object.keys(errs).forEach(function (k) {
    var inp = formEl && formEl.querySelector('[data-field="' + k + '"]');
    var fb = formEl && formEl.querySelector('[data-error-for="' + k + '"]');
    if (inp) inp.classList.add('is-invalid');
    if (fb) fb.textContent = errs[k];
  });
  if (alertEl && res && res.error) { alertEl.textContent = res.error; alertEl.hidden = false; }
}

window.AdminShell = {
  render: adminRenderShell,
  notify: adminNotify,
  clearErrors: adminClearErrors,
  showErrors: adminShowErrors,
  reloadContent: null,
};
