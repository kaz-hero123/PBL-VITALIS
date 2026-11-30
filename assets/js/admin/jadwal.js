// jadwal.js — Manajemen jadwal praktik dokter panel admin

var HARI_LABEL = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
var jadState = { q: '', faskesId: '', dokterId: '', editingId: null };
function esc(s) { return window.VT.escapeHtml(s); }

function isiSelectOpsi(el, list, defaultLabel, selected) {
  var html = defaultLabel ? '<option value="">' + esc(defaultLabel) + '</option>' : '';
  list.forEach(function (it) { html += '<option value="' + esc(it.id) + '">' + esc(it.nama) + '</option>'; });
  el.innerHTML = html;
  el.value = selected || '';
}

function isiPilihanJam() {
  var html = '<option value="">Pilih jam</option>';
  for (var m = 360; m <= 1260; m += 30) {
    var val = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    html += '<option value="' + val + '">' + val + '</option>';
  }
  document.getElementById('jad-mulai').innerHTML = html;
  document.getElementById('jad-selesai').innerHTML = html;
}

function isiModalFaskes(dokterId, selectedFaskes) {
  var dok = window.Store.getDokter().filter(function (d) { return d.id === dokterId; })[0];
  var el = document.getElementById('jad-faskes');
  if (!dok) { el.innerHTML = '<option value="">Pilih dokter dulu</option>'; el.disabled = true; return; }
  el.disabled = false;
  isiSelectOpsi(el, window.Store.getFaskes({ poliId: dok.poliId }), 'Pilih fasilitas kesehatan', selectedFaskes);
}

function renderTabelJadwal() {
  var rows = window.Store.getJadwalAdminView({ q: jadState.q.trim(), faskesId: jadState.faskesId, dokterId: jadState.dokterId });
  document.getElementById('jad-count').textContent = rows.length + ' jadwal ditemukan';
  var wrap = document.getElementById('jad-table-wrap'), emptyEl = document.getElementById('jad-empty');

  if (!rows.length) {
    wrap.hidden = true; emptyEl.hidden = false;
    emptyEl.innerHTML = '<div class="vt-empty__icon"><i class="bi bi-search" style="font-size:2.5rem"></i></div>' +
      '<h3 class="vt-empty__title">Tidak ada jadwal ditemukan</h3>' +
      '<button type="button" class="btn btn-primary" data-jad-empty="reset">Hapus filter</button>';
    return;
  }
  emptyEl.hidden = true; wrap.hidden = false;

  document.getElementById('jad-tbody').innerHTML = rows.map(function (r) {
    return '<tr>' +
      '<td><div class="fw-medium">' + esc(HARI_LABEL[r.hari] || '-') + '</div><div class="vt-muted small vt-tabular-nums">' + esc(r.mulai) + ' – ' + esc(r.selesai) + '</div></td>' +
      '<td data-label="Dokter"><div>' + esc(r.dokter.nama) + '</div><div class="vt-muted small">' + esc(r.poli.nama) + '</div></td>' +
      '<td data-label="Faskes">' + esc(r.faskes.nama) + '</td>' +
      '<td data-label="Kuota" class="vt-tabular-nums">' + r.kuota + ' pasien</td>' +
      '<td data-label="Janji aktif" class="vt-tabular-nums">' + r.janjiAktif + '</td>' +
      '<td class="text-md-end vt-col-nowrap"><div class="d-flex flex-wrap justify-content-md-end gap-2">' +
        '<button type="button" class="btn btn-outline-primary" data-jad-action="edit" data-id="' + esc(r.id) + '">Ubah</button>' +
        '<button type="button" class="btn btn-outline-danger" data-jad-action="hapus" data-id="' + esc(r.id) + '">Hapus</button>' +
      '</div></td></tr>';
  }).join('');
}

function bukaModalJadwal(row) {
  jadState.editingId = row ? row.id : null;
  window.AdminShell.clearErrors(document.getElementById('jad-form'), document.getElementById('jad-form-alert'));
  document.getElementById('jad-modal-title').textContent = row ? 'Ubah jadwal praktik' : 'Tambah jadwal praktik';
  document.getElementById('jad-submit').textContent = row ? 'Simpan perubahan' : 'Simpan jadwal';
  isiSelectOpsi(document.getElementById('jad-dokter'), window.Store.getDokter(), 'Pilih dokter', row ? row.dokterId : '');
  isiModalFaskes(row ? row.dokterId : '', row ? row.faskesId : '');
  document.getElementById('jad-hari').value = row ? String(row.hari) : '';
  document.getElementById('jad-mulai').value = row ? row.mulai : '08:00';
  document.getElementById('jad-selesai').value = row ? row.selesai : '12:00';
  document.getElementById('jad-kuota').value = row ? row.kuota : 20;
  window.bootstrap.Modal.getOrCreateInstance(document.getElementById('adm-modal-jadwal')).show();
}

document.addEventListener('DOMContentLoaded', function () {
  window.AdminShell.render();
  document.getElementById('vt-admin-content').innerHTML =
    '<div class="vt-panel mb-3 p-3"><div class="row g-2 align-items-end">' +
      '<div class="col-12 col-md-3"><label for="jad-search" class="form-label mb-1">Cari jadwal</label><input type="search" id="jad-search" class="form-control" placeholder="Dokter, faskes, atau hari"></div>' +
      '<div class="col-12 col-sm-6 col-md-3"><label for="jad-filter-faskes" class="form-label mb-1">Fasilitas kesehatan</label><select id="jad-filter-faskes" class="form-select"></select></div>' +
      '<div class="col-12 col-sm-6 col-md-3"><label for="jad-filter-dokter" class="form-label mb-1">Dokter</label><select id="jad-filter-dokter" class="form-select"></select></div>' +
      '<div class="col-12 col-md-3 d-grid d-md-flex justify-content-md-end"><button type="button" id="jad-btn-add" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Tambah jadwal</button></div>' +
    '</div></div>' +
    '<section><div class="d-flex justify-content-between align-items-center mb-2"><h2 class="h5 mb-0">Daftar jadwal praktik</h2><p id="jad-count" class="vt-muted small mb-0 vt-tabular-nums"></p></div>' +
    '<div class="vt-panel p-0 overflow-hidden"><div id="jad-empty" class="vt-empty" hidden></div>' +
    '<div id="jad-table-wrap" class="table-responsive"><table class="table vt-table-stack align-middle mb-0">' +
      '<thead><tr><th>Hari &amp; jam</th><th>Dokter</th><th>Faskes</th><th>Kuota</th><th>Janji aktif</th><th class="text-md-end"><span class="visually-hidden">Aksi</span></th></tr></thead>' +
      '<tbody id="jad-tbody"></tbody></table></div></div></section>';

  isiPilihanJam();
  isiSelectOpsi(document.getElementById('jad-filter-faskes'), window.Store.getFaskes(), 'Semua faskes', '');
  isiSelectOpsi(document.getElementById('jad-filter-dokter'), window.Store.getDokter(), 'Semua dokter', '');

  window.AdminShell.reloadContent = renderTabelJadwal;
  renderTabelJadwal();

  document.getElementById('jad-search').addEventListener('input', function () { jadState.q = this.value; renderTabelJadwal(); });
  document.getElementById('jad-filter-faskes').addEventListener('change', function () { jadState.faskesId = this.value; renderTabelJadwal(); });
  document.getElementById('jad-filter-dokter').addEventListener('change', function () { jadState.dokterId = this.value; renderTabelJadwal(); });
  document.getElementById('jad-btn-add').addEventListener('click', function () { bukaModalJadwal(null); });
  document.getElementById('jad-dokter').addEventListener('change', function () { isiModalFaskes(this.value, ''); });
  document.getElementById('jad-empty').addEventListener('click', function () {
    jadState = { q: '', faskesId: '', dokterId: '', editingId: null };
    document.getElementById('jad-search').value = '';
    document.getElementById('jad-filter-faskes').value = '';
    document.getElementById('jad-filter-dokter').value = '';
    renderTabelJadwal();
  });

  document.getElementById('jad-tbody').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-jad-action]');
    if (!btn) return;
    var act = btn.getAttribute('data-jad-action'), id = btn.getAttribute('data-id');
    var row = window.Store.getJadwalAdminView().filter(function (j) { return j.id === id; })[0];
    if (!row) return;
    if (act === 'edit') bukaModalJadwal(row);
    else if (act === 'hapus') {
      if (!window.confirm('Hapus jadwal praktik ' + row.dokter.nama + '?')) return;
      var resD = window.Store.deleteJadwal(id);
      window.AdminShell.notify(resD.ok ? 'Jadwal berhasil dihapus (simulasi).' : resD.error, resD.ok ? 'success' : 'error');
      if (resD.ok) renderTabelJadwal();
    }
  });

  document.getElementById('jad-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var payload = {
      dokterId: document.getElementById('jad-dokter').value,
      faskesId: document.getElementById('jad-faskes').value,
      hari: document.getElementById('jad-hari').value,
      mulai: document.getElementById('jad-mulai').value,
      selesai: document.getElementById('jad-selesai').value,
      kuota: document.getElementById('jad-kuota').value,
    };
    var res = jadState.editingId ? window.Store.updateJadwal(jadState.editingId, payload) : window.Store.createJadwal(payload);
    if (!res.ok) { window.AdminShell.showErrors(this, document.getElementById('jad-form-alert'), res); return; }
    window.bootstrap.Modal.getOrCreateInstance(document.getElementById('adm-modal-jadwal')).hide();
    window.AdminShell.notify(jadState.editingId ? 'Jadwal berhasil diperbarui (simulasi).' : 'Jadwal berhasil ditambahkan (simulasi).', 'success');
    renderTabelJadwal();
  });
});
