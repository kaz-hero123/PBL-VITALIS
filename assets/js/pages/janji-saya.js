// janji-saya.js — Daftar janji pasien di browser ini dan pencarian dengan kode

var jsState = { filter: 'Semua', mineRows: [], cariQuery: null, cariRow: null, cancelId: '' };
var modalKartu = null, modalBatal = null;
function esc(s) { return window.VT.escapeHtml(s); }

function buatChipStatus(row) {
  var st = row.status;
  if (st === 'terkonfirmasi') return '<span class="vt-chip-status vt-chip-status--terkonfirmasi"><i class="bi bi-check-circle" aria-hidden="true"></i> Terkonfirmasi</span>';
  if (st === 'selesai') return '<span class="vt-chip-status vt-chip-status--selesai"><i class="bi bi-check2-all" aria-hidden="true"></i> Selesai</span>';
  if (st === 'dibatalkan') return '<span class="vt-chip-status vt-chip-status--dibatalkan"><i class="bi bi-x-circle" aria-hidden="true"></i> Dibatalkan</span>';
  return '<span class="vt-chip-status vt-chip-status--menunggu"><i class="bi bi-hourglass-split" aria-hidden="true"></i> Menunggu</span>';
}

function tampilkanPetunjukDemo() {
  var all = window.Store.listJanjiView();
  var demoHint = document.getElementById('js-demo-hint');
  if (!all.length) { demoHint.hidden = true; return; }
  var sample = all[0];
  document.getElementById('js-demo-hint-body').innerHTML =
    '<span class="fw-bold">Untuk mencoba di prototipe:</span> gunakan contoh kode <strong>' + esc(sample.kode) +
    '</strong> (4 digit akhir NIK: <strong class="vt-tabular-nums">' + esc(sample.pasien.nikMasked.slice(-4)) + '</strong>) pada tab Cari dengan kode.';
  demoHint.hidden = false;
}

function renderBarisTabel(tbodyEl, rows) {
  var html = '';
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var bisaBatal = (r.status === 'menunggu' || r.status === 'terkonfirmasi') && !r.lewat;
    html += '<tr>' +
      '<td class="vt-col-nowrap"><strong class="vt-tabular-nums">' + esc(r.kode) + '</strong></td>' +
      '<td data-label="Dokter"><div><div class="fw-medium">' + esc(r.dokter.nama) + '</div><div class="vt-muted small">' + esc(r.poli.nama) + '</div></div></td>' +
      '<td data-label="Faskes">' + esc(r.faskes.nama) + '</td>' +
      '<td data-label="Tanggal &amp; jam" class="vt-col-nowrap"><div><div>' + esc(window.VT.formatTanggal(r.tanggal)) + '</div><div class="vt-muted small vt-tabular-nums">' + esc(r.jam) + '</div></div></td>' +
      '<td data-label="Status"><div><div>' + buatChipStatus(r) + '</div>' + (r.alasan ? '<div class="vt-muted small mt-1">Alasan: ' + esc(r.alasan) + '</div>' : '') + '</div></td>' +
      '<td class="text-md-end vt-col-nowrap"><div class="d-flex flex-column flex-md-row justify-content-md-end gap-2">' +
        '<button type="button" class="btn btn-outline-primary btn-sm" data-action="kartu" data-id="' + esc(r.id) + '">Lihat Kartu</button>' +
        (bisaBatal ? '<button type="button" class="btn btn-outline-primary btn-sm" data-action="batal" data-id="' + esc(r.id) + '">Batalkan janji</button>' : '') +
      '</div></td>' +
    '</tr>';
  }
  tbodyEl.innerHTML = html;
}

function renderTabPerangkatIni() {
  var rows = jsState.mineRows;
  var filterWrap = document.getElementById('js-filter-wrap'), sections = document.getElementById('js-mine-sections'), empty = document.getElementById('js-mine-empty');

  if (!rows.length) {
    filterWrap.hidden = true; sections.hidden = true; empty.hidden = false;
    empty.innerHTML = '<div class="vt-empty__icon"><i class="bi bi-calendar-plus" style="font-size:2.5rem" aria-hidden="true"></i></div>' +
      '<h2 class="vt-empty__title">Belum ada janji di perangkat ini</h2>' +
      '<p class="vt-empty__desc">Janji yang kamu buat dari browser ini akan tampil otomatis di sini.</p>' +
      '<a href="buat-janji.html" class="btn btn-primary btn-sm">Buat janji kunjungan</a>';
    return;
  }

  filterWrap.hidden = false;
  var statuses = [['Semua', 'Semua'], ['menunggu', 'Menunggu'], ['terkonfirmasi', 'Terkonfirmasi'], ['selesai', 'Selesai'], ['dibatalkan', 'Dibatalkan']];
  var chipHtml = '';
  for (var i = 0; i < statuses.length; i++) {
    var val = statuses[i][0], count = val === 'Semua' ? rows.length : rows.filter(function (x) { return x.status === val; }).length;
    chipHtml += '<input type="radio" class="btn-check" name="js-status-filter" id="js-f-' + i + '" value="' + val + '"' + (jsState.filter === val ? ' checked' : '') + '>' +
      '<label class="btn btn-outline-primary rounded-pill vt-tabular-nums" for="js-f-' + i + '">' + statuses[i][1] + ' (' + count + ')</label>';
  }
  document.getElementById('js-status-filter').innerHTML = chipHtml;

  var filtered = jsState.filter === 'Semua' ? rows : rows.filter(function (x) { return x.status === jsState.filter; });
  if (!filtered.length) {
    sections.hidden = true; empty.hidden = false;
    empty.innerHTML = '<div class="vt-empty__icon"><i class="bi bi-funnel" style="font-size:2.5rem"></i></div><h2 class="vt-empty__title">Tidak ada janji dengan status ini</h2>' +
      '<button type="button" class="btn btn-outline-primary btn-sm" id="js-reset-filter-btn">Tampilkan semua status</button>';
    return;
  }

  empty.hidden = true; sections.hidden = false;
  var grouped = window.Store.groupJanji(filtered);
  document.getElementById('js-section-upcoming').hidden = grouped.akanDatang.length === 0;
  document.getElementById('js-section-history').hidden = grouped.riwayat.length === 0;
  if (grouped.akanDatang.length) renderBarisTabel(document.getElementById('js-tbody-upcoming'), grouped.akanDatang);
  if (grouped.riwayat.length) renderBarisTabel(document.getElementById('js-tbody-history'), grouped.riwayat);
}

function sinkronData() {
  jsState.mineRows = window.Store.mine.sync();
  renderTabPerangkatIni();
  if (jsState.cariQuery) {
    jsState.cariRow = window.Store.cariJanji(jsState.cariQuery.kode, jsState.cariQuery.nik4);
    if (jsState.cariRow) {
      document.getElementById('js-cari-result').hidden = false;
      document.getElementById('js-cari-group-label').textContent = (jsState.cariRow.status === 'menunggu' || jsState.cariRow.status === 'terkonfirmasi') ? 'Akan datang' : 'Riwayat kunjungan';
      renderBarisTabel(document.getElementById('js-cari-tbody'), [jsState.cariRow]);
    }
  }
}

function cariBaris(id) {
  for (var i = 0; i < jsState.mineRows.length; i++) if (jsState.mineRows[i].id === id) return jsState.mineRows[i];
  return (jsState.cariRow && jsState.cariRow.id === id) ? jsState.cariRow : null;
}

document.addEventListener('DOMContentLoaded', function () {
  modalKartu = new window.bootstrap.Modal(document.getElementById('js-modal-kartu'));
  modalBatal = new window.bootstrap.Modal(document.getElementById('js-modal-batal'));
  tampilkanPetunjukDemo();
  sinkronData();

  document.getElementById('js-status-filter').addEventListener('change', function (e) {
    if (e.target.name === 'js-status-filter') { jsState.filter = e.target.value; renderTabPerangkatIni(); }
  });
  document.getElementById('js-mine-empty').addEventListener('click', function (e) {
    if (e.target.id === 'js-reset-filter-btn') { jsState.filter = 'Semua'; renderTabPerangkatIni(); }
  });

  function klikAksiTabel(e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var row = cariBaris(btn.getAttribute('data-id'));
    if (!row) return;

    if (btn.getAttribute('data-action') === 'kartu') {
      document.getElementById('js-modal-kartu-body').innerHTML =
        '<div class="vt-ticket-wrap vt-ticket-print-target"><article class="vt-ticket">' +
          '<div class="vt-ticket__head"><span class="vt-ticket__label">Kode janji</span><p class="vt-ticket__code">' + esc(row.kode) + '</p></div>' +
          '<div class="vt-ticket__tear" aria-hidden="true"><div class="vt-ticket__tearline"></div></div>' +
          '<div class="vt-ticket__body">' +
            '<div class="vt-ticket__row"><span class="vt-ticket__row-label">Dokter</span><span class="vt-ticket__row-val">' + esc(row.dokter.nama) + '</span></div>' +
            '<div class="vt-ticket__row"><span class="vt-ticket__row-label">Poli</span><span class="vt-ticket__row-val">' + esc(row.poli.nama) + '</span></div>' +
            '<div class="vt-ticket__row"><span class="vt-ticket__row-label">Faskes</span><span class="vt-ticket__row-val">' + esc(row.faskes.nama) + '</span></div>' +
            '<div class="vt-ticket__row"><span class="vt-ticket__row-label">Tanggal</span><span class="vt-ticket__row-val">' + esc(window.VT.formatTanggal(row.tanggal)) + ' (' + esc(row.jam) + ')</span></div>' +
            '<div class="vt-ticket__row"><span class="vt-ticket__row-label">Pasien</span><span class="vt-ticket__row-val">' + esc(row.pasien.nama) + ' (NIK ' + esc(row.pasien.nikMasked) + ')</span></div>' +
            '<div class="vt-ticket__row"><span class="vt-ticket__row-label">Status</span><span class="vt-ticket__row-val">' + buatChipStatus(row) + '</span></div>' +
          '</div>' +
          '<div class="vt-ticket__footer">Tunjukkan kode ini di loket pendaftaran.</div>' +
        '</article></div>';
      modalKartu.show();
    } else if (btn.getAttribute('data-action') === 'batal') {
      jsState.cancelId = row.id;
      document.getElementById('js-batal-error').hidden = true;
      document.getElementById('js-batal-alasan').value = '';
      document.getElementById('js-batal-summary').innerHTML = 'Janji <strong>' + esc(row.kode) + '</strong> dengan <strong>' + esc(row.dokter.nama) + '</strong> akan dibatalkan.';
      modalBatal.show();
    }
  }
  document.getElementById('js-mine-sections').addEventListener('click', klikAksiTabel);
  document.getElementById('js-cari-result').addEventListener('click', klikAksiTabel);
  document.getElementById('js-modal-print-btn').addEventListener('click', window.VT.printTicket);

  document.getElementById('js-cari-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var kode = document.getElementById('js-cari-kode').value.trim();
    var nik4 = document.getElementById('js-cari-nik4').value.trim();
    var found = window.Store.cariJanji(kode, nik4);
    var errEl = document.getElementById('js-cari-error'), resEl = document.getElementById('js-cari-result'), emptyEl = document.getElementById('js-cari-empty');

    if (!found) {
      jsState.cariQuery = null; jsState.cariRow = null; resEl.hidden = true;
      errEl.hidden = false; errEl.textContent = 'Kode atau 4 digit terakhir NIK tidak cocok.';
      emptyEl.hidden = false;
      emptyEl.innerHTML = '<div class="vt-empty__icon"><i class="bi bi-search" style="font-size:2.5rem"></i></div><h2 class="vt-empty__title">Janji tidak ditemukan</h2><p class="vt-empty__desc">Periksa kembali kode janji dan 4 digit akhir NIK.</p>';
      return;
    }
    errEl.hidden = true; emptyEl.hidden = true;
    jsState.cariQuery = { kode: kode, nik4: nik4 };
    sinkronData();
  });

  document.getElementById('js-batal-confirm').addEventListener('click', function () {
    var alasan = document.getElementById('js-batal-alasan').value;
    var res = window.Store.batalkanJanji(jsState.cancelId, alasan);
    var errEl = document.getElementById('js-batal-error');
    if (!res.ok) { errEl.hidden = false; errEl.textContent = res.error; return; }
    modalBatal.hide();
    sinkronData();
    window.VT.showToast('Janji berhasil dibatalkan (simulasi).', 'success');
  });
});
