// dokter.js — Manajemen data dokter panel admin

var AVATAR_CLASSES = ['vt-avatar--1', 'vt-avatar--2', 'vt-avatar--3', 'vt-avatar--4', 'vt-avatar--5'];
var dokState = { q: '', aktif: 'semua', editingId: null };
function esc(s) { return window.VT.escapeHtml(s); }

function ambilInisial(nama) {
  var bersih = String(nama || '').replace(/^(drg?\.|dr\.|prof\.?)\s+/i, '').trim();
  var kata = bersih.split(/\s+/);
  return kata.length >= 2 ? (kata[0][0] + kata[1][0]).toUpperCase() : (bersih.slice(0, 2).toUpperCase() || 'DR');
}

function isiPilihanPoli(selectedId) {
  var html = '<option value="">Pilih poli</option>';
  window.Store.getPoli().forEach(function (p) { html += '<option value="' + esc(p.id) + '">' + esc(p.nama) + '</option>'; });
  var el = document.getElementById('dok-poli');
  el.innerHTML = html;
  el.value = selectedId || '';
}

function renderTabelDokter() {
  var filter = { q: dokState.q.trim() };
  if (dokState.aktif === 'aktif') filter.aktif = true;
  else if (dokState.aktif === 'nonaktif') filter.aktif = false;

  var rows = window.Store.getDokterAdminView(filter);
  document.getElementById('dok-count').textContent = rows.length + ' dokter ditemukan';
  var wrap = document.getElementById('dok-table-wrap'), emptyEl = document.getElementById('dok-empty');

  if (!rows.length) {
    wrap.hidden = true; emptyEl.hidden = false;
    emptyEl.innerHTML = '<div class="vt-empty__icon"><i class="bi bi-search" style="font-size:2.5rem"></i></div>' +
      '<h3 class="vt-empty__title">Tidak ada dokter ditemukan</h3>' +
      '<button type="button" class="btn btn-primary" data-dok-empty="reset">Hapus filter</button>';
    return;
  }
  emptyEl.hidden = true; wrap.hidden = false;

  document.getElementById('dok-tbody').innerHTML = rows.map(function (row) {
    var avCls = AVATAR_CLASSES[window.VT.avatarColor(row.id) - 1] || AVATAR_CLASSES[0];
    var statusHtml = row.aktif
      ? '<span class="vt-chip-status vt-chip-status--terkonfirmasi"><i class="bi bi-check-circle" aria-hidden="true"></i> Aktif</span>'
      : '<span class="vt-chip-status vt-chip-status--netral"><i class="bi bi-pause-circle" aria-hidden="true"></i> Nonaktif</span>';

    return '<tr>' +
      '<td><div class="d-flex align-items-center gap-2">' +
        '<span class="vt-avatar ' + avCls + '" aria-hidden="true">' + esc(ambilInisial(row.nama)) + '</span>' +
        '<div><div class="fw-medium">' + esc(row.nama) + '</div><div class="vt-muted small">' + esc(row.spesialis) + '</div></div>' +
      '</div></td>' +
      '<td data-label="Poli">' + esc(row.poli.nama) + '</td>' +
      '<td data-label="Jadwal" class="vt-tabular-nums">' + row.jumlahJadwal + '</td>' +
      '<td data-label="Janji aktif" class="vt-tabular-nums">' + row.janjiAktif + '</td>' +
      '<td data-label="Status">' + statusHtml + '</td>' +
      '<td class="text-md-end vt-col-nowrap"><div class="d-flex flex-wrap justify-content-md-end gap-2">' +
        '<button type="button" class="btn btn-outline-primary" data-dok-action="edit" data-id="' + esc(row.id) + '">Ubah</button>' +
        '<button type="button" class="btn btn-outline-secondary" data-dok-action="toggle" data-id="' + esc(row.id) + '">' + (row.aktif ? 'Nonaktifkan' : 'Aktifkan') + '</button>' +
        '<button type="button" class="btn btn-outline-danger" data-dok-action="hapus" data-id="' + esc(row.id) + '">Hapus</button>' +
      '</div></td></tr>';
  }).join('');
}

function bukaModalDokter(row) {
  dokState.editingId = row ? row.id : null;
  window.AdminShell.clearErrors(document.getElementById('dok-form'), document.getElementById('dok-form-alert'));
  document.getElementById('dok-modal-title').textContent = row ? 'Ubah dokter' : 'Tambah dokter';
  document.getElementById('dok-submit').textContent = row ? 'Simpan perubahan' : 'Simpan dokter';
  document.getElementById('dok-nama').value = row ? row.nama : '';
  document.getElementById('dok-spesialis').value = row ? row.spesialis : '';
  isiPilihanPoli(row ? row.poliId : '');
  document.getElementById('dok-aktif').checked = row ? row.aktif : true;
  window.bootstrap.Modal.getOrCreateInstance(document.getElementById('adm-modal-dokter')).show();
}

document.addEventListener('DOMContentLoaded', function () {
  window.AdminShell.render();
  document.getElementById('vt-admin-content').innerHTML =
    '<div class="vt-panel mb-3 p-3"><div class="row g-2 align-items-end">' +
      '<div class="col-12 col-md-5"><label for="dok-search" class="form-label mb-1">Cari dokter</label><input type="search" id="dok-search" class="form-control" placeholder="Nama dokter, spesialis, atau poli"></div>' +
      '<div class="col-12 col-sm-6 col-md-4"><label for="dok-filter-status" class="form-label mb-1">Status praktik</label>' +
        '<select id="dok-filter-status" class="form-select"><option value="semua">Semua status</option><option value="aktif">Aktif</option><option value="nonaktif">Nonaktif</option></select></div>' +
      '<div class="col-12 col-sm-6 col-md-3 d-grid d-md-flex justify-content-md-end"><button type="button" id="dok-btn-add" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Tambah dokter</button></div>' +
    '</div></div>' +
    '<section><div class="d-flex justify-content-between align-items-center mb-2"><h2 class="h5 mb-0">Daftar dokter</h2><p id="dok-count" class="vt-muted small mb-0 vt-tabular-nums"></p></div>' +
    '<div class="vt-panel p-0 overflow-hidden"><div id="dok-empty" class="vt-empty" hidden></div>' +
    '<div id="dok-table-wrap" class="table-responsive"><table class="table vt-table-stack align-middle mb-0">' +
      '<thead><tr><th>Dokter</th><th>Poli</th><th>Jadwal</th><th>Janji aktif</th><th>Status</th><th class="text-md-end"><span class="visually-hidden">Aksi</span></th></tr></thead>' +
      '<tbody id="dok-tbody"></tbody></table></div></div></section>';

  window.AdminShell.reloadContent = renderTabelDokter;
  renderTabelDokter();

  document.getElementById('dok-search').addEventListener('input', function () { dokState.q = this.value; renderTabelDokter(); });
  document.getElementById('dok-filter-status').addEventListener('change', function () { dokState.aktif = this.value; renderTabelDokter(); });
  document.getElementById('dok-btn-add').addEventListener('click', function () { bukaModalDokter(null); });
  document.getElementById('dok-empty').addEventListener('click', function (e) {
    if (e.target.closest('[data-dok-empty]')) {
      dokState.q = ''; dokState.aktif = 'semua';
      document.getElementById('dok-search').value = '';
      document.getElementById('dok-filter-status').value = 'semua';
      renderTabelDokter();
    }
  });

  document.getElementById('dok-tbody').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-dok-action]');
    if (!btn) return;
    var act = btn.getAttribute('data-dok-action'), id = btn.getAttribute('data-id');
    var row = window.Store.getDokterAdminView().filter(function (d) { return d.id === id; })[0];
    if (!row) return;

    if (act === 'edit') bukaModalDokter(row);
    else if (act === 'toggle') {
      var resT = window.Store.updateDokter(id, { aktif: !row.aktif });
      if (resT.ok) { window.AdminShell.notify('Status dokter berhasil diperbarui (simulasi).', 'success'); renderTabelDokter(); }
    } else if (act === 'hapus') {
      if (!window.confirm('Hapus dokter ' + row.nama + '?')) return;
      var resD = window.Store.deleteDokter(id);
      window.AdminShell.notify(resD.ok ? 'Dokter berhasil dihapus (simulasi).' : resD.error, resD.ok ? 'success' : 'error');
      if (resD.ok) renderTabelDokter();
    }
  });

  document.getElementById('dok-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var payload = {
      nama: document.getElementById('dok-nama').value,
      spesialis: document.getElementById('dok-spesialis').value,
      poliId: document.getElementById('dok-poli').value,
      aktif: document.getElementById('dok-aktif').checked,
    };
    var res = dokState.editingId ? window.Store.updateDokter(dokState.editingId, payload) : window.Store.createDokter(payload);
    if (!res.ok) { window.AdminShell.showErrors(this, document.getElementById('dok-form-alert'), res); return; }
    window.bootstrap.Modal.getOrCreateInstance(document.getElementById('adm-modal-dokter')).hide();
    window.AdminShell.notify(dokState.editingId ? 'Data dokter berhasil diperbarui (simulasi).' : 'Dokter berhasil ditambahkan (simulasi).', 'success');
    renderTabelDokter();
  });
});
