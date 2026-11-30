// dashboard.js — Ringkasan metrik dan konfirmasi antrean janji panel admin

var dashModalState = { id: '', mode: 'tolak' };
function esc(s) { return window.VT.escapeHtml(s); }

function renderDashboard() {
  var info = window.Store.ringkasanAdmin(new Date());
  var terdekat = window.Store.hariPraktikTerdekat(new Date());
  var menunggu = window.Store.listJanjiView({ status: 'menunggu' });
  var terkonfirmasi = window.Store.listJanjiView({ status: 'terkonfirmasi', tanggal: terdekat });

  var menungguHtml = !menunggu.length
    ? '<div class="vt-empty"><p class="vt-empty__title">Tidak ada janji menunggu konfirmasi</p><p class="vt-empty__desc mb-0">Semua permintaan kunjungan sudah diproses.</p></div>'
    : '<div class="table-responsive"><table class="table vt-table-stack align-middle mb-0">' +
        '<thead><tr><th>Pasien</th><th>Dokter &amp; faskes</th><th>Tanggal &amp; jam</th><th class="text-md-end"><span class="visually-hidden">Aksi</span></th></tr></thead><tbody>' +
        menunggu.map(function (r) {
          return '<tr>' +
            '<td><div class="fw-medium">' + esc(r.pasien.nama) + '</div><div class="vt-muted small vt-tabular-nums">NIK ' + esc(r.pasien.nikMasked) + ' · ' + esc(r.kode) + '</div></td>' +
            '<td data-label="Dokter &amp; faskes"><div>' + esc(r.dokter.nama) + '</div><div class="vt-muted small">' + esc(r.faskes.nama) + '</div></td>' +
            '<td data-label="Jadwal" class="vt-col-nowrap"><div>' + esc(window.VT.formatTanggal(r.tanggal)) + '</div><div class="vt-muted small vt-tabular-nums">' + esc(r.jam) + '</div></td>' +
            '<td class="text-md-end vt-col-nowrap"><div class="d-flex flex-column flex-md-row justify-content-md-end gap-2">' +
              (r.lewat ? '' : '<button type="button" class="btn btn-primary" data-dash-action="konfirmasi" data-id="' + esc(r.id) + '">Konfirmasi</button>') +
              '<button type="button" class="btn btn-outline-danger" data-dash-action="tolak" data-id="' + esc(r.id) + '">Tolak</button>' +
            '</div></td></tr>';
        }).join('') + '</tbody></table></div>';

  var terdekatHtml = !terkonfirmasi.length
    ? '<div class="vt-empty"><p class="vt-empty__title">Belum ada janji terkonfirmasi</p><p class="vt-empty__desc mb-0">Belum ada janji terkonfirmasi pada hari praktik terdekat.</p></div>'
    : '<div class="table-responsive"><table class="table vt-table-stack align-middle mb-0">' +
        '<thead><tr><th>Pasien</th><th>Dokter &amp; faskes</th><th>Jam</th><th class="text-md-end"><span class="visually-hidden">Aksi</span></th></tr></thead><tbody>' +
        terkonfirmasi.map(function (r) {
          return '<tr>' +
            '<td><div class="fw-medium">' + esc(r.pasien.nama) + '</div><div class="vt-muted small vt-tabular-nums">NIK ' + esc(r.pasien.nikMasked) + ' · ' + esc(r.kode) + '</div></td>' +
            '<td data-label="Dokter &amp; faskes"><div>' + esc(r.dokter.nama) + '</div><div class="vt-muted small">' + esc(r.faskes.nama) + '</div></td>' +
            '<td data-label="Jam" class="vt-col-nowrap vt-tabular-nums">' + esc(r.jam) + '</td>' +
            '<td class="text-md-end vt-col-nowrap"><div class="d-flex flex-column flex-md-row justify-content-md-end gap-2">' +
              '<button type="button" class="btn btn-primary" data-dash-action="selesai" data-id="' + esc(r.id) + '">Tandai selesai</button>' +
              '<button type="button" class="btn btn-outline-danger" data-dash-action="batalkan" data-id="' + esc(r.id) + '">Batalkan</button>' +
            '</div></td></tr>';
        }).join('') + '</tbody></table></div>';

  document.getElementById('vt-admin-content').innerHTML =
    '<section aria-label="Ringkasan operasional" class="mb-4"><div class="vt-stat-row">' +
      '<a href="dokter.html" class="vt-stat-row__item"><span class="vt-stat-row__label">Dokter aktif</span><span class="vt-stat-row__num">' + info.dokterAktif + '</span></a>' +
      '<a href="fasilitas.html" class="vt-stat-row__item"><span class="vt-stat-row__label">Faskes</span><span class="vt-stat-row__num">' + info.jumlahFaskes + '</span></a>' +
      '<a href="laporan.html" class="vt-stat-row__item"><span class="vt-stat-row__label">Janji hari ini</span><span class="vt-stat-row__num">' + info.janjiHariIni + '</span>' +
        (info.hariBukanPraktik ? '<span class="vt-stat-row__note">Hari ini tidak ada praktik</span>' : '') + '</a>' +
      '<a href="#sek-menunggu" class="vt-stat-row__item"><span class="vt-stat-row__label">Menunggu konfirmasi</span><span class="vt-stat-row__num">' + info.menungguKonfirmasi + '</span></a>' +
    '</div></section>' +
    '<section id="sek-menunggu" class="mb-4">' +
      '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3"><h2 class="h5 mb-0">Menunggu konfirmasi</h2><a href="laporan.html?status=menunggu">Lihat semua di Laporan</a></div>' +
      '<div class="vt-panel p-0 overflow-hidden">' + menungguHtml + '</div>' +
    '</section>' +
    '<section id="sek-terdekat" class="mb-4">' +
      '<h2 class="h5 mb-3">Janji hari praktik terdekat (' + esc(window.VT.formatTanggal(terdekat)) + ')</h2>' +
      '<div class="vt-panel p-0 overflow-hidden">' + terdekatHtml + '</div>' +
    '</section>';
}

function pasangModalAlasan() {
  if (document.getElementById('adm-modal-alasan')) return;
  document.body.insertAdjacentHTML('beforeend',
    '<div class="modal fade" id="adm-modal-alasan" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content">' +
      '<form id="adm-alasan-form" novalidate>' +
        '<div class="modal-header border-0 pb-0"><h2 class="modal-title h5" id="adm-modal-alasan-label">Tolak janji</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button></div>' +
        '<div class="modal-body pt-2"><p id="adm-alasan-desc" class="vt-muted small mb-3"></p>' +
          '<label for="adm-alasan-input" class="form-label">Alasan pembatalan (wajib)</label>' +
          '<textarea id="adm-alasan-input" class="form-control" rows="3" required></textarea>' +
          '<div id="adm-alasan-error" class="invalid-feedback" hidden>Alasan wajib diisi.</div></div>' +
        '<div class="modal-footer border-0 pt-0"><button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button><button type="submit" id="adm-alasan-submit" class="btn btn-danger">Simpan</button></div>' +
      '</form>' +
    '</div></div></div>');

  document.getElementById('adm-alasan-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var alasan = document.getElementById('adm-alasan-input').value.trim();
    var res = window.Store.setStatusJanji(dashModalState.id, 'dibatalkan', alasan);
    if (!res.ok) {
      document.getElementById('adm-alasan-input').classList.add('is-invalid');
      var errEl = document.getElementById('adm-alasan-error');
      errEl.textContent = res.error; errEl.hidden = false;
      return;
    }
    window.bootstrap.Modal.getOrCreateInstance(document.getElementById('adm-modal-alasan')).hide();
    renderDashboard();
    window.AdminShell.notify(dashModalState.mode === 'tolak' ? 'Janji berhasil ditolak (simulasi).' : 'Janji berhasil dibatalkan (simulasi).', 'success');
  });
}

document.addEventListener('DOMContentLoaded', function () {
  window.AdminShell.render();
  window.AdminShell.reloadContent = renderDashboard;
  pasangModalAlasan();
  renderDashboard();

  document.getElementById('vt-admin-content').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-dash-action]');
    if (!btn) return;
    var act = btn.getAttribute('data-dash-action'), id = btn.getAttribute('data-id');

    if (act === 'konfirmasi' || act === 'selesai') {
      var res = window.Store.setStatusJanji(id, act === 'konfirmasi' ? 'terkonfirmasi' : 'selesai');
      window.AdminShell.notify(res.ok ? 'Status janji berhasil diperbarui (simulasi).' : res.error, res.ok ? 'success' : 'error');
      if (res.ok) renderDashboard();
    } else {
      dashModalState = { id: id, mode: act };
      document.getElementById('adm-modal-alasan-label').textContent = act === 'tolak' ? 'Tolak janji kunjungan' : 'Batalkan janji';
      document.getElementById('adm-alasan-submit').textContent = act === 'tolak' ? 'Tolak janji' : 'Batalkan janji';
      document.getElementById('adm-alasan-input').value = '';
      document.getElementById('adm-alasan-input').classList.remove('is-invalid');
      document.getElementById('adm-alasan-error').hidden = true;
      window.bootstrap.Modal.getOrCreateInstance(document.getElementById('adm-modal-alasan')).show();
    }
  });
});
