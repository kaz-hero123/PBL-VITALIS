// laporan.js — Mengelola filter, ringkasan, tabel, dan cetak Laporan Pasien admin

// Isi pilihan faskes dari Store agar selalu sesuai data terbaru
function isiPilihanFaskes() {
  var pilih = document.getElementById('lap-faskes');
  var daftarFaskes = window.Store.getFaskes();
  var html = '<option value="">Semua faskes</option>';
  for (var i = 0; i < daftarFaskes.length; i++) {
    html += '<option value="' + window.VT.escapeHtml(daftarFaskes[i].id) + '">' +
      window.VT.escapeHtml(daftarFaskes[i].nama) + '</option>';
  }
  pilih.innerHTML = html;
}

// Buat badge status dengan ikon dan teks
function buatChipStatus(status) {
  if (status === 'terkonfirmasi') return '<span class="vt-chip-status vt-chip-status--terkonfirmasi"><i class="bi bi-check-circle" aria-hidden="true"></i> Terkonfirmasi</span>';
  if (status === 'selesai') return '<span class="vt-chip-status vt-chip-status--selesai"><i class="bi bi-check2-all" aria-hidden="true"></i> Selesai</span>';
  if (status === 'dibatalkan') return '<span class="vt-chip-status vt-chip-status--dibatalkan"><i class="bi bi-x-circle" aria-hidden="true"></i> Dibatalkan</span>';
  return '<span class="vt-chip-status vt-chip-status--menunggu"><i class="bi bi-hourglass-split" aria-hidden="true"></i> Menunggu</span>';
}

// Ambil filter, validasi tanggal, lalu tampilkan ringkasan dan tabel janji
function tampilkanLaporan() {
  var elDari = document.getElementById('lap-dari');
  var elSampai = document.getElementById('lap-sampai');
  var elError = document.getElementById('lap-error');
  var elRingkasan = document.getElementById('lap-ringkasan');
  var elEmpty = document.getElementById('lap-empty');
  var elWrap = document.getElementById('lap-table-wrap');
  var elTbody = document.getElementById('lap-tbody');
  var dari = elDari.value;
  var sampai = elSampai.value;

  // Tolak jika tanggal awal lebih besar dari tanggal akhir
  if (dari !== '' && sampai !== '' && dari > sampai) {
    elError.textContent = 'Tanggal dari tidak boleh lebih besar dari tanggal sampai. Ubah salah satu tanggal atau kosongkan untuk melihat semua.';
    elError.hidden = false;
    elDari.classList.add('is-invalid');
    elSampai.classList.add('is-invalid');
    elRingkasan.textContent = 'Periksa rentang tanggal filter.';
    elWrap.hidden = true;
    elEmpty.hidden = true;
    return;
  }

  elError.hidden = true;
  elDari.classList.remove('is-invalid');
  elSampai.classList.remove('is-invalid');

  var filter = {};
  if (dari) filter.dari = dari;
  if (sampai) filter.sampai = sampai;
  if (document.getElementById('lap-faskes').value) filter.faskesId = document.getElementById('lap-faskes').value;
  if (document.getElementById('lap-status').value) filter.status = document.getElementById('lap-status').value;

  var daftar = window.Store.listJanjiView(filter);
  var esc = window.VT.escapeHtml;
  var menunggu = 0, terkonfirmasi = 0, selesai = 0, dibatalkan = 0;
  var barisHtml = '';

  for (var i = 0; i < daftar.length; i++) {
    var row = daftar[i];
    if (row.status === 'menunggu') menunggu++;
    else if (row.status === 'terkonfirmasi') terkonfirmasi++;
    else if (row.status === 'selesai') selesai++;
    else if (row.status === 'dibatalkan') dibatalkan++;

    barisHtml += '<tr>' +
      '<td class="vt-col-nowrap"><strong class="vt-tabular-nums">' + esc(row.kode) + '</strong></td>' +
      '<td data-label="Pasien"><div><div>' + esc(row.pasien.nama) + '</div>' +
        '<div class="vt-muted small vt-tabular-nums">NIK ' + esc(row.pasien.nikMasked) + '</div></div></td>' +
      '<td data-label="Dokter"><div><div>' + esc(row.dokter.nama) + '</div>' +
        '<div class="vt-muted small">' + esc(row.poli.nama) + '</div></div></td>' +
      '<td data-label="Faskes">' + esc(row.faskes.nama) + '</td>' +
      '<td data-label="Tanggal &amp; jam" class="vt-col-nowrap"><div><div>' + esc(window.VT.formatTanggal(row.tanggal)) + '</div>' +
        '<div class="vt-muted small vt-tabular-nums">' + esc(row.jam) + '</div></div></td>' +
      '<td data-label="Status" class="vt-col-nowrap"><div>' + buatChipStatus(row.status) + '</div></td>' +
    '</tr>';
  }

  elRingkasan.textContent = 'Total: ' + daftar.length + ' janji (Menunggu: ' + menunggu +
    ', Terkonfirmasi: ' + terkonfirmasi + ', Selesai: ' + selesai + ', Dibatalkan: ' + dibatalkan + ')';
  elWrap.hidden = daftar.length === 0;
  elEmpty.hidden = daftar.length !== 0;
  elTbody.innerHTML = barisHtml;
}

// Kosongkan semua filter lalu muat ulang tabel laporan
function hapusFilterLaporan() {
  var ids = ['lap-dari', 'lap-sampai', 'lap-faskes', 'lap-status'];
  for (var i = 0; i < ids.length; i++) {
    document.getElementById(ids[i]).value = '';
  }
  tampilkanLaporan();
}

// Inisialisasi shell admin, baca parameter URL ?status=, dan pasang event filter
function mulaiLaporan() {
  window.AdminShell.render();
  document.getElementById('vt-admin-content').innerHTML = document.getElementById('lap-tpl').innerHTML;
  window.AdminShell.reloadContent = function () {
    isiPilihanFaskes();
    tampilkanLaporan();
  };
  isiPilihanFaskes();

  var statusUrl = new URLSearchParams(window.location.search).get('status');
  if (statusUrl === 'menunggu' || statusUrl === 'terkonfirmasi' || statusUrl === 'selesai' || statusUrl === 'dibatalkan') {
    document.getElementById('lap-status').value = statusUrl;
  }

  var filterIds = ['lap-dari', 'lap-sampai', 'lap-faskes', 'lap-status'];
  for (var i = 0; i < filterIds.length; i++) {
    document.getElementById(filterIds[i]).addEventListener('change', tampilkanLaporan);
  }
  document.getElementById('lap-reset-filter').addEventListener('click', hapusFilterLaporan);
  document.getElementById('lap-cetak').addEventListener('click', function () { window.print(); });
  tampilkanLaporan();
}

document.addEventListener('DOMContentLoaded', mulaiLaporan);
