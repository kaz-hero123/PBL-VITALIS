// ui.js — Komponen navbar, footer, toast, dan utilitas tanggal/teks Vitalis

var VT_NAV_LINKS = [
  { path: 'pages/jadwal-dokter.html', label: 'Jadwal Dokter' },
  { path: 'pages/buat-janji.html', label: 'Buat Janji' },
  { path: 'pages/janji-saya.html', label: 'Janji Saya' },
  { path: 'pages/informasi-kesehatan.html', label: 'Info Kesehatan' },
];

function vtHref(path) {
  return (document.body.dataset.root || '') + path;
}

function escapeHtml(text) {
  return String(text == null ? '' : text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderNavbar(activePage) {
  var el = document.getElementById('vt-navbar');
  if (!el) return;

  if (!activePage) {
    var loc = window.location.pathname.replace(/\\/g, '/');
    for (var i = 0; i < VT_NAV_LINKS.length; i++) {
      var file = VT_NAV_LINKS[i].path.split('/').pop();
      if (loc.slice(-file.length) === file) { activePage = VT_NAV_LINKS[i].path; break; }
    }
  }

  var linksHtml = '';
  for (var j = 0; j < VT_NAV_LINKS.length; j++) {
    var item = VT_NAV_LINKS[j];
    var current = activePage === item.path ? ' aria-current="page"' : '';
    linksHtml += '<li class="nav-item"><a class="nav-link" href="' + vtHref(item.path) + '"' + current + '>' + item.label + '</a></li>';
  }

  el.innerHTML =
    '<nav class="navbar navbar-expand-md vt-navbar" aria-label="Navigasi utama">' +
      '<div class="container-xl">' +
        '<a class="vt-logo" href="' + vtHref('index.html') + '" aria-label="Vitalis — Beranda">' +
          '<span class="vt-logo__mark" aria-hidden="true"></span><span class="vt-logo__name">Vitalis</span>' +
        '</a>' +
        '<button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#nav-collapse-main" aria-controls="nav-collapse-main" aria-expanded="false" aria-label="Buka menu navigasi">' +
          '<span class="navbar-toggler-icon"></span>' +
        '</button>' +
        '<div class="collapse navbar-collapse" id="nav-collapse-main"><ul class="navbar-nav ms-auto mb-2 mb-md-0">' + linksHtml + '</ul></div>' +
      '</div>' +
    '</nav>';
}

function renderFooter() {
  var el = document.getElementById('vt-footer');
  if (!el) return;

  var navHtml = '';
  for (var i = 0; i < VT_NAV_LINKS.length; i++) {
    navHtml += '<li class="mb-2"><a href="' + vtHref(VT_NAV_LINKS[i].path) + '">' + VT_NAV_LINKS[i].label + '</a></li>';
  }

  el.innerHTML =
    '<footer class="vt-footer"><div class="container-xl"><div class="row g-4">' +
      '<div class="col-12 col-md-4">' +
        '<a class="vt-logo d-inline-flex mb-2" href="' + vtHref('index.html') + '" aria-label="Vitalis — Beranda">' +
          '<span class="vt-logo__mark" aria-hidden="true"></span><span class="vt-logo__name" style="color:#fff">Vitalis</span>' +
        '</a>' +
        '<p class="vt-footer__tagline">Sehat Lebih Dekat</p>' +
      '</div>' +
      '<div class="col-6 col-md-2"><p class="vt-footer__heading">Layanan</p><ul class="list-unstyled mb-0" style="font-size:.9375rem">' + navHtml + '</ul></div>' +
      '<div class="col-6 col-md-3"><p class="vt-footer__heading">Faskes contoh</p><ul class="list-unstyled mb-0" style="font-size:.8125rem;line-height:1.6">' +
        '<li class="mb-1">RSUD Dr. H. Moh. Anwar Sumenep</li><li class="mb-1">RSUD Mohammad Noer Pamekasan</li>' +
        '<li class="mb-1">Puskesmas Kalianget</li><li class="mb-1">Puskesmas Bangkalan Kota</li>' +
      '</ul></div>' +
      '<div class="col-12 col-md-3"><p class="vt-footer__heading">Lainnya</p><ul class="list-unstyled mb-0" style="font-size:.9375rem">' +
        '<li class="mb-2"><a href="' + vtHref('pages/admin/login.html') + '">Panel petugas</a></li>' +
        '<li class="mb-2"><a href="' + vtHref('pages/informasi-kesehatan.html') + '">Info kesehatan</a></li>' +
      '</ul></div>' +
    '</div>' +
    '<p class="vt-footer__disclaimer mb-0">Vitalis adalah prototipe proyek PBL Workshop Desain Web, PENS. Data dokter, jadwal, dan janji hanya simulasi di browser ini.</p>' +
    '</div></footer>';
}

function showToast(message, type) {
  type = type || 'info';
  var box = document.getElementById('vt-toast-container');
  if (!box) {
    box = document.createElement('div');
    box.id = 'vt-toast-container';
    box.className = 'toast-container vt-toast-container';
    document.body.appendChild(box);
  }
  var icon = type === 'success' ? 'bi-check-circle' : (type === 'error' ? 'bi-exclamation-circle' : 'bi-info-circle');
  var cls = 'vt-toast--' + (type === 'success' || type === 'error' ? type : 'info');

  var toastEl = document.createElement('div');
  toastEl.className = 'toast align-items-center border-0 shadow-sm vt-toast ' + cls;
  toastEl.setAttribute('role', type === 'error' ? 'alert' : 'status');
  toastEl.innerHTML = '<div class="d-flex align-items-center gap-2 p-3">' +
    '<i class="bi ' + icon + ' vt-toast__icon" aria-hidden="true"></i>' +
    '<span class="flex-grow-1" style="font-size:.9375rem">' + escapeHtml(message) + '</span>' +
    '<button type="button" class="btn-close ms-2" data-bs-dismiss="toast" aria-label="Tutup"></button>' +
  '</div>';
  box.appendChild(toastEl);
  new bootstrap.Toast(toastEl, { autohide: true, delay: 4500 }).show();
  toastEl.addEventListener('hidden.bs.toast', function () { toastEl.remove(); });
}

function toYMD(date) {
  var d = date instanceof Date ? date : new Date(date);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function formatTanggal(ymd) {
  var p = String(ymd).split('-');
  var d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
  return d.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function hariDariTanggal(ymd) {
  if (ymd instanceof Date) return ymd.getDay();
  var p = String(ymd).split('-');
  if (p.length !== 3) return NaN;
  var d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
  return isNaN(d.getTime()) ? NaN : d.getDay();
}

function avatarColor(id) {
  var str = String(id || '');
  var sum = 0;
  for (var i = 0; i < str.length; i++) sum += str.charCodeAt(i);
  return (sum % 5) + 1;
}

function printTicket() {
  document.body.classList.add('vt-print-ticket');
  window.addEventListener('afterprint', function () { document.body.classList.remove('vt-print-ticket'); }, { once: true });
  window.print();
}

document.addEventListener('DOMContentLoaded', function () {
  renderNavbar();
  renderFooter();
  if (window.Store && typeof window.Store.consumeStorageWarning === 'function') {
    var warn = window.Store.consumeStorageWarning();
    if (warn) showToast(warn, 'error');
  }
});

window.VT = {
  renderNavbar: renderNavbar,
  renderFooter: renderFooter,
  escapeHtml: escapeHtml,
  showToast: showToast,
  toYMD: toYMD,
  formatTanggal: formatTanggal,
  hariDariTanggal: hariDariTanggal,
  avatarColor: avatarColor,
  printTicket: printTicket,
};
