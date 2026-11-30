// jadwal.js — Filter dan tabel jadwal praktik dokter

var AVATAR_CLASSES = ['vt-avatar--1', 'vt-avatar--2', 'vt-avatar--3', 'vt-avatar--4', 'vt-avatar--5'];
var todayDate = new Date();
var todayYMD = window.VT.toYMD(todayDate);
var defaultYMD = window.Store.hariPraktikTerdekat(todayDate);

function tambahHariYMD(ymd, days) {
  var p = String(ymd).split('-');
  return window.VT.toYMD(new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10) + days));
}
var maxYMD = tambahHariYMD(todayYMD, 14);

var state = { faskes: '', poli: '', tanggal: defaultYMD, q: '' };
function esc(s) { return window.VT.escapeHtml(s); }

function ambilInisial(nama) {
  var bersih = String(nama || '').replace(/^(drg?\.|prof\.?)\s+/i, '').trim();
  var kata = bersih.split(/\s+/);
  return kata.length >= 2 ? (kata[0][0] + kata[1][0]).toUpperCase() : (bersih.slice(0, 2).toUpperCase() || 'DR');
}

function isiPilihanFaskes() {
  var list = window.Store.getFaskes();
  var html = '<option value="">Semua faskes</option>';
  for (var i = 0; i < list.length; i++) {
    html += '<option value="' + esc(list[i].id) + '">' + esc(list[i].nama) + '</option>';
  }
  document.getElementById('filter-faskes').innerHTML = html;
}

function perbaruiPilihanPoli() {
  var semua = window.Store.getPoli();
  var poliIds = null;
  if (state.faskes) {
    var fl = window.Store.getFaskes();
    for (var i = 0; i < fl.length; i++) if (fl[i].id === state.faskes) { poliIds = fl[i].poliIds; break; }
  }
  var html = '<option value="">Semua poli</option>';
  var cocok = false;
  for (var j = 0; j < semua.length; j++) {
    if (poliIds && poliIds.indexOf(semua[j].id) === -1) continue;
    if (semua[j].id === state.poli) cocok = true;
    html += '<option value="' + esc(semua[j].id) + '">' + esc(semua[j].nama) + '</option>';
  }
  var elPoli = document.getElementById('filter-poli');
  elPoli.innerHTML = html;
  state.poli = cocok ? state.poli : '';
  elPoli.value = state.poli;
}

function tampilkanKosong(icon, title, desc, btnLabel, btnAction) {
  document.getElementById('jadwal-table').hidden = true;
  document.getElementById('jadwal-pagination-nav').hidden = true;
  var el = document.getElementById('jadwal-empty');
  el.hidden = false;
  el.innerHTML =
    '<div class="vt-empty__icon"><i class="bi ' + icon + '" style="font-size:2.5rem" aria-hidden="true"></i></div>' +
    '<h2 class="vt-empty__title">' + esc(title) + '</h2>' +
    '<p class="vt-empty__desc">' + esc(desc) + '</p>' +
    '<button type="button" class="btn btn-primary btn-sm" data-empty-action="' + btnAction + '">' + esc(btnLabel) + '</button>';
}

function renderJadwal() {
  document.getElementById('jadwal-pagination-nav').hidden = true;
  document.getElementById('jadwal-reset-top').hidden = !(state.faskes || state.poli || state.q.trim() || state.tanggal !== defaultYMD);

  var tglInput = document.getElementById('filter-tanggal');
  var tglErr = document.getElementById('filter-tanggal-error');
  var errMsg = '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(state.tanggal) || isNaN(window.VT.hariDariTanggal(state.tanggal))) errMsg = 'Format tanggal tidak valid.';
  else if (state.tanggal < todayYMD) errMsg = 'Tanggal tidak boleh sebelum hari ini.';
  else if (state.tanggal > maxYMD) errMsg = 'Tanggal maksimal 14 hari ke depan.';

  if (errMsg) {
    tglInput.classList.add('is-invalid');
    tglErr.textContent = errMsg;
    document.getElementById('jadwal-count').textContent = 'Periksa tanggal yang dipilih.';
    tampilkanKosong('bi-calendar-x', 'Tanggal di luar rentang', errMsg, 'Kembali ke hari terdekat', 'reset-date');
    return;
  }
  tglInput.classList.remove('is-invalid');
  tglErr.textContent = '';

  if (window.VT.hariDariTanggal(state.tanggal) === 0) {
    document.getElementById('jadwal-count').textContent = '0 jadwal pada hari Minggu';
    tampilkanKosong('bi-calendar-heart', 'Tidak ada praktik di hari Minggu', 'Puskesmas dan poliklinik beroperasi Senin sampai Sabtu.', 'Lihat jadwal terdekat', 'next-day');
    return;
  }

  var rows = window.Store.getJadwalView({ tanggal: state.tanggal, faskesId: state.faskes, poliId: state.poli, q: state.q });
  document.getElementById('jadwal-count').textContent = 'Menampilkan ' + rows.length + ' jadwal untuk ' + window.VT.formatTanggal(state.tanggal);
  if (rows.length === 0) {
    tampilkanKosong('bi-search', 'Tidak ada jadwal yang cocok', 'Coba ubah filter faskes, poli, tanggal, atau kata kunci.', 'Hapus filter', 'clear-filter');
    return;
  }

  document.getElementById('jadwal-empty').hidden = true;
  document.getElementById('jadwal-table').hidden = false;
  var html = '';
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var avCls = AVATAR_CLASSES[window.VT.avatarColor(r.dokter.id) - 1] || AVATAR_CLASSES[0];
    var statusHtml = '', aksiHtml = '';
    if (r.tutup || r.penuh) {
      var next = window.Store.nextTanggalTersedia(r.jadwalId, state.tanggal);
      statusHtml = '<span class="vt-chip-status vt-chip-status--netral"><i class="bi bi-slash-circle" aria-hidden="true"></i> ' + (r.tutup ? 'Sudah tutup' : 'Penuh') + '</span>' +
        (next ? '<a href="#" class="d-block mt-1 small" data-next-date="' + esc(next) + '">Terdekat: ' + esc(window.VT.formatTanggal(next)) + '</a>' : '');
      aksiHtml = '<button type="button" class="btn btn-outline-primary btn-sm vt-col-nowrap" disabled>Pilih jadwal</button>';
    } else {
      statusHtml = '<span class="vt-col-nowrap vt-tabular-nums">Sisa ' + r.tersisa + ' dari ' + r.kuota + '</span>';
      aksiHtml = '<a class="btn btn-primary btn-sm vt-col-nowrap" href="buat-janji.html?jadwal=' + encodeURIComponent(r.jadwalId) + '&tanggal=' + encodeURIComponent(state.tanggal) + '">Pilih jadwal</a>';
    }

    html += '<tr>' +
      '<td><div class="d-flex align-items-center gap-2">' +
        '<span class="vt-avatar ' + avCls + '" aria-hidden="true">' + esc(ambilInisial(r.dokter.nama)) + '</span>' +
        '<div><div class="fw-medium">' + esc(r.dokter.nama) + '</div><div class="vt-muted small">' + esc(r.dokter.spesialis) + '</div></div>' +
      '</div></td>' +
      '<td data-label="Poli">' + esc(r.poli.nama) + '</td>' +
      '<td data-label="Faskes">' + esc(r.faskes.nama) + '</td>' +
      '<td data-label="Jam praktik" class="vt-col-nowrap vt-tabular-nums">' + esc(r.mulai) + ' – ' + esc(r.selesai) + '</td>' +
      '<td data-label="Sisa kuota" class="vt-col-nowrap">' + statusHtml + '</td>' +
      '<td class="vt-col-nowrap text-md-end">' + aksiHtml + '</td>' +
    '</tr>';
  }
  document.getElementById('jadwal-tbody').innerHTML = html;
}

document.addEventListener('DOMContentLoaded', function () {
  isiPilihanFaskes();
  var params = new URLSearchParams(window.location.search);
  if (params.get('faskes')) state.faskes = params.get('faskes');
  if (params.get('poli')) state.poli = params.get('poli');
  if (params.get('tanggal')) state.tanggal = params.get('tanggal');
  if (params.get('q')) state.q = params.get('q');

  var elTgl = document.getElementById('filter-tanggal');
  elTgl.min = todayYMD; elTgl.max = maxYMD; elTgl.value = state.tanggal;
  document.getElementById('filter-faskes').value = state.faskes;
  document.getElementById('filter-q').value = state.q;
  perbaruiPilihanPoli();
  renderJadwal();

  document.getElementById('filter-faskes').addEventListener('change', function () { state.faskes = this.value; perbaruiPilihanPoli(); renderJadwal(); });
  document.getElementById('filter-poli').addEventListener('change', function () { state.poli = this.value; renderJadwal(); });
  document.getElementById('filter-tanggal').addEventListener('change', function () { state.tanggal = this.value || defaultYMD; renderJadwal(); });
  document.getElementById('filter-q').addEventListener('input', function () { state.q = this.value; renderJadwal(); });
  document.getElementById('jadwal-filter-form').addEventListener('submit', function (e) { e.preventDefault(); renderJadwal(); });

  function resetSemua() {
    state = { faskes: '', poli: '', tanggal: defaultYMD, q: '' };
    document.getElementById('filter-faskes').value = '';
    document.getElementById('filter-q').value = '';
    document.getElementById('filter-tanggal').value = defaultYMD;
    perbaruiPilihanPoli();
    renderJadwal();
  }
  document.getElementById('jadwal-reset-top').addEventListener('click', resetSemua);
  document.getElementById('jadwal-empty').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-empty-action]');
    if (!btn) return;
    var act = btn.getAttribute('data-empty-action');
    if (act === 'clear-filter') resetSemua();
    else {
      state.tanggal = act === 'next-day' ? tambahHariYMD(state.tanggal, 1) : defaultYMD;
      document.getElementById('filter-tanggal').value = state.tanggal;
      renderJadwal();
    }
  });
  document.getElementById('jadwal-tbody').addEventListener('click', function (e) {
    var link = e.target.closest('[data-next-date]');
    if (!link) return;
    e.preventDefault();
    state.tanggal = link.getAttribute('data-next-date');
    document.getElementById('filter-tanggal').value = state.tanggal;
    renderJadwal();
  });
});
