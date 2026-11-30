// fasilitas.js — Manajemen fasilitas kesehatan panel admin

var fasState = { q: '', kabupaten: '', jenis: '', editingId: null };
function esc(s) { return window.VT.escapeHtml(s); }

function isiSelectKabupaten(el, defaultLabel, selected) {
  var html = '<option value="">' + esc(defaultLabel) + '</option>';
  window.Store.getKabupatenList().forEach(function (k) { html += '<option value="' + esc(k) + '">' + esc(k) + '</option>'; });
  el.innerHTML = html;
  el.value = selected || '';
}

function isiPilihanJamFaskes() {
  var html = '<option value="">Pilih jam</option>';
  for (var m = 360; m <= 1320; m += 30) {
    var val = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    html += '<option value="' + val + '">' + val + '</option>';
  }
  document.getElementById('fas-buka').innerHTML = html;
  document.getElementById('fas-tutup').innerHTML = html;
}

function renderTabelFasilitas() {
  var rows = window.Store.getFaskesAdminView({ q: fasState.q.trim(), kabupaten: fasState.kabupaten, jenis: fasState.jenis });
  document.getElementById('fas-count').textContent = rows.length + ' fasilitas kesehatan ditemukan';
  var wrap = document.getElementById('fas-table-wrap'), emptyEl = document.getElementById('fas-empty');

  if (!rows.length) {
    wrap.hidden = true; emptyEl.hidden = false;
    emptyEl.innerHTML = '<div class="vt-empty__icon"><i class="bi bi-search" style="font-size:2.5rem"></i></div>' +
      '<h3 class="vt-empty__title">Tidak ada faskes ditemukan</h3>' +
      '<button type="button" class="btn btn-primary" data-fas-empty="reset">Hapus filter</button>';
    return;
  }
  emptyEl.hidden = true; wrap.hidden = false;

  var poliAll = window.Store.getPoli();
  document.getElementById('fas-tbody').innerHTML = rows.map(function (r) {
    var poliNames = r.poliIds.map(function (pid) {
      var p = poliAll.filter(function (x) { return x.id === pid; })[0];
      return p ? p.nama : pid;
    }).join(', ');
    return '<tr>' +
      '<td><div class="fw-medium">' + esc(r.nama) + '</div><div class="vt-muted small">' + esc(r.jenis) + '</div></td>' +
      '<td data-label="Kabupaten">' + esc(r.kabupaten) + '</td>' +
      '<td data-label="Jam layanan" class="vt-col-nowrap vt-tabular-nums">' + esc(r.jamLayanan) + '</td>' +
      '<td data-label="Poli tersedia"><span class="small">' + esc(poliNames) + '</span></td>' +
      '<td data-label="Jadwal" class="vt-tabular-nums">' + r.jumlahJadwal + '</td>' +
      '<td class="text-md-end vt-col-nowrap"><div class="d-flex flex-wrap justify-content-md-end gap-2">' +
        '<button type="button" class="btn btn-outline-primary" data-fas-action="edit" data-id="' + esc(r.id) + '">Ubah</button>' +
        '<button type="button" class="btn btn-outline-danger" data-fas-action="hapus" data-id="' + esc(r.id) + '">Hapus</button>' +
      '</div></td></tr>';
  }).join('');
}

function bukaModalFasilitas(row) {
  fasState.editingId = row ? row.id : null;
  window.AdminShell.clearErrors(document.getElementById('fas-form'), document.getElementById('fas-form-alert'));
  document.getElementById('fas-modal-title').textContent = row ? 'Ubah fasilitas kesehatan' : 'Tambah fasilitas kesehatan';
  document.getElementById('fas-submit').textContent = row ? 'Simpan perubahan' : 'Simpan faskes';
  document.getElementById('fas-nama').value = row ? row.nama : '';
  document.getElementById('fas-jenis').value = row ? row.jenis : '';
  isiSelectKabupaten(document.getElementById('fas-kabupaten'), 'Pilih kabupaten', row ? row.kabupaten : '');

  var jam = String((row && row.jamLayanan) || '07:30–14:00').split(/[–-]/);
  document.getElementById('fas-buka').value = (jam[0] || '07:30').trim();
  document.getElementById('fas-tutup').value = (jam[1] || '14:00').trim();

  var selected = row ? row.poliIds : [];
  document.getElementById('fas-poli-list').innerHTML = window.Store.getPoli().map(function (p) {
    var chk = selected.indexOf(p.id) !== -1 ? ' checked' : '';
    return '<div class="col-6"><div class="form-check"><input class="form-check-input" type="checkbox" name="fasPoliIds" value="' +
      esc(p.id) + '" id="fas-poli-' + esc(p.id) + '"' + chk + '><label class="form-check-label" for="fas-poli-' + esc(p.id) + '">' + esc(p.nama) + '</label></div></div>';
  }).join('');
  window.bootstrap.Modal.getOrCreateInstance(document.getElementById('adm-modal-fasilitas')).show();
}

document.addEventListener('DOMContentLoaded', function () {
  window.AdminShell.render();
  document.getElementById('vt-admin-content').innerHTML =
    '<div class="vt-panel mb-3 p-3"><div class="row g-2 align-items-end">' +
      '<div class="col-12 col-md-4"><label for="fas-search" class="form-label mb-1">Cari faskes</label><input type="search" id="fas-search" class="form-control" placeholder="Nama faskes atau kabupaten"></div>' +
      '<div class="col-12 col-sm-6 col-md-3"><label for="fas-filter-kab" class="form-label mb-1">Kabupaten</label><select id="fas-filter-kab" class="form-select"></select></div>' +
      '<div class="col-12 col-sm-6 col-md-2"><label for="fas-filter-jenis" class="form-label mb-1">Jenis</label><select id="fas-filter-jenis" class="form-select"><option value="">Semua jenis</option><option value="Puskesmas">Puskesmas</option><option value="RSUD">RSUD</option></select></div>' +
      '<div class="col-12 col-md-3 d-grid d-md-flex justify-content-md-end"><button type="button" id="fas-btn-add" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Tambah faskes</button></div>' +
    '</div></div>' +
    '<section><div class="d-flex justify-content-between align-items-center mb-2"><h2 class="h5 mb-0">Daftar fasilitas kesehatan</h2><p id="fas-count" class="vt-muted small mb-0 vt-tabular-nums"></p></div>' +
    '<div class="vt-panel p-0 overflow-hidden"><div id="fas-empty" class="vt-empty" hidden></div>' +
    '<div id="fas-table-wrap" class="table-responsive"><table class="table vt-table-stack align-middle mb-0">' +
      '<thead><tr><th>Fasilitas kesehatan</th><th>Kabupaten</th><th>Jam layanan</th><th>Poli tersedia</th><th>Jadwal</th><th class="text-md-end"><span class="visually-hidden">Aksi</span></th></tr></thead>' +
      '<tbody id="fas-tbody"></tbody></table></div></div></section>';

  isiPilihanJamFaskes();
  isiSelectKabupaten(document.getElementById('fas-filter-kab'), 'Semua kabupaten', '');
  window.AdminShell.reloadContent = renderTabelFasilitas;
  renderTabelFasilitas();

  document.getElementById('fas-search').addEventListener('input', function () { fasState.q = this.value; renderTabelFasilitas(); });
  document.getElementById('fas-filter-kab').addEventListener('change', function () { fasState.kabupaten = this.value; renderTabelFasilitas(); });
  document.getElementById('fas-filter-jenis').addEventListener('change', function () { fasState.jenis = this.value; renderTabelFasilitas(); });
  document.getElementById('fas-btn-add').addEventListener('click', function () { bukaModalFasilitas(null); });
  document.getElementById('fas-empty').addEventListener('click', function () {
    fasState = { q: '', kabupaten: '', jenis: '', editingId: null };
    document.getElementById('fas-search').value = '';
    document.getElementById('fas-filter-kab').value = '';
    document.getElementById('fas-filter-jenis').value = '';
    renderTabelFasilitas();
  });

  document.getElementById('fas-tbody').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-fas-action]');
    if (!btn) return;
    var act = btn.getAttribute('data-fas-action'), id = btn.getAttribute('data-id');
    var row = window.Store.getFaskesAdminView().filter(function (f) { return f.id === id; })[0];
    if (!row) return;
    if (act === 'edit') bukaModalFasilitas(row);
    else if (act === 'hapus') {
      if (!window.confirm('Hapus fasilitas ' + row.nama + '?')) return;
      var resD = window.Store.deleteFaskes(id);
      window.AdminShell.notify(resD.ok ? 'Faskes berhasil dihapus (simulasi).' : resD.error, resD.ok ? 'success' : 'error');
      if (resD.ok) renderTabelFasilitas();
    }
  });

  document.getElementById('fas-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var poliIds = [];
    this.querySelectorAll('input[name="fasPoliIds"]:checked').forEach(function (c) { poliIds.push(c.value); });
    var payload = {
      nama: document.getElementById('fas-nama').value,
      jenis: document.getElementById('fas-jenis').value,
      kabupaten: document.getElementById('fas-kabupaten').value,
      buka: document.getElementById('fas-buka').value,
      tutup: document.getElementById('fas-tutup').value,
      poliIds: poliIds,
    };
    var res = fasState.editingId ? window.Store.updateFaskes(fasState.editingId, payload) : window.Store.createFaskes(payload);
    if (!res.ok) { window.AdminShell.showErrors(this, document.getElementById('fas-form-alert'), res); return; }
    window.bootstrap.Modal.getOrCreateInstance(document.getElementById('adm-modal-fasilitas')).hide();
    window.AdminShell.notify(fasState.editingId ? 'Data faskes berhasil diperbarui (simulasi).' : 'Faskes berhasil ditambahkan (simulasi).', 'success');
    renderTabelFasilitas();
  });
});
