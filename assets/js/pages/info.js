// info.js — Pengendali filter kategori, pencarian, artikel unggulan, dan modal Informasi Kesehatan
// Memakai Store.getArtikel agar halaman tidak menyentuh localStorage langsung.

var kategoriAktif = 'Semua';
var kataCari = '';
var jumlahSebelumnya = -1;
var tombolTerakhir = null;
var pewaktuCari = null;

// Bangun chip kategori dari daftar kategori unik di seed data agar selalu cocok dengan data
function renderChipKategori() {
  var semua = window.Store.getArtikel();
  var daftar = ['Semua'];
  for (var i = 0; i < semua.length; i++) {
    if (daftar.indexOf(semua[i].kategori) === -1) daftar.push(semua[i].kategori);
  }
  var esc = window.VT.escapeHtml;
  var html = '';
  for (var j = 0; j < daftar.length; j++) {
    var id = 'info-kat-' + j;
    var checked = daftar[j] === kategoriAktif ? ' checked' : '';
    html += '<input type="radio" class="btn-check" name="info-kategori" id="' + id + '" value="' + esc(daftar[j]) + '" autocomplete="off"' + checked + '>' +
      '<label class="btn btn-outline-primary rounded-pill" for="' + id + '">' + esc(daftar[j]) + '</label>';
  }
  document.getElementById('info-kategori').innerHTML = html;
}

// Pakai satu helper metadata agar Card unggulan, daftar artikel, dan modal tampil seragam
function buatHtmlMeta(artikel) {
  var esc = window.VT.escapeHtml;
  return '<div class="d-flex flex-wrap align-items-center gap-3">' +
    '<span class="badge">' + esc(artikel.kategori) + '</span>' +
    '<span class="vt-muted small vt-tabular-nums">' +
    '<i class="bi bi-clock me-1" aria-hidden="true"></i>' + esc(artikel.bacaMenit) + ' menit baca</span></div>';
}

// Satu tombol per artikel ada pada judul (.stretched-link) agar tidak ada tombol bersarang
function buatHtmlArtikel(artikel, unggulan) {
  var esc = window.VT.escapeHtml;
  var clsBox = unggulan ? 'card position-relative' : 'vt-artikel__item position-relative py-3 px-3 px-md-4';
  var clsJudul = unggulan ? 'card-title h3 mb-2' : 'h5 mb-1';
  var clsRingkas = unggulan ? 'card-text vt-muted vt-prose mb-3' : 'vt-muted vt-artikel__ringkasan mb-2';
  var isi = '<h4 class="' + clsJudul + '">' +
    '<button type="button" class="vt-artikel__btn stretched-link text-start" data-artikel-id="' + esc(artikel.id) + '">' + esc(artikel.judul) + '</button>' +
    '</h4><p class="' + clsRingkas + '">' + esc(artikel.ringkasan) + '</p>' + buatHtmlMeta(artikel);
  return '<article class="' + clsBox + '">' + (unggulan ? '<div class="card-body p-4">' + isi + '</div>' : isi) + '</article>';
}

// Perbarui daftar artikel; unggulan hanya tampil saat tanpa filter agar hasil cari seragam
function tampilkanArtikel() {
  var hasil = window.Store.getArtikel({ kategori: kategoriAktif, q: kataCari });
  var adaFilter = kategoriAktif !== 'Semua' || kataCari.trim() !== '';

  // Umumkan jumlah hasil lewat aria-live hanya saat angkanya berubah
  if (hasil.length !== jumlahSebelumnya) {
    document.getElementById('info-jumlah').textContent = hasil.length + ' artikel ditemukan';
    jumlahSebelumnya = hasil.length;
  }
  document.getElementById('info-reset-atas').hidden = !adaFilter;
  document.getElementById('info-empty').hidden = hasil.length > 0;
  document.getElementById('info-unggulan-wrap').hidden = adaFilter || hasil.length === 0;

  if (hasil.length === 0) {
    document.getElementById('info-daftar-wrap').hidden = true;
    return;
  }

  document.getElementById('info-unggulan').innerHTML = adaFilter ? '' : buatHtmlArtikel(hasil[0], true);
  var daftar = adaFilter ? hasil : hasil.slice(1);
  document.getElementById('info-daftar-judul').textContent = adaFilter ? 'Hasil filter' : 'Artikel lainnya';
  document.getElementById('info-daftar-wrap').hidden = daftar.length === 0;
  var html = '';
  for (var i = 0; i < daftar.length; i++) html += buatHtmlArtikel(daftar[i], false);
  document.getElementById('info-daftar').innerHTML = html;
}

function bukaModalArtikel(id, tombol) {
  var semua = window.Store.getArtikel();
  var artikel = null;
  for (var i = 0; i < semua.length; i++) {
    if (semua[i].id === id) { artikel = semua[i]; break; }
  }
  if (!artikel) return;

  tombolTerakhir = tombol || null;
  var esc = window.VT.escapeHtml;
  document.getElementById('info-modal-judul').textContent = artikel.judul;
  var isiHtml = '<div class="mb-3">' + buatHtmlMeta(artikel) + '</div>';
  for (var j = 0; j < artikel.isi.length; j++) {
    isiHtml += '<p class="vt-prose">' + esc(artikel.isi[j]) + '</p>';
  }
  isiHtml += '<hr class="vt-divider my-3">' +
    '<p class="vt-muted small mb-1"><strong>Sumber bacaan:</strong> ' + esc(artikel.sumber) + '</p>' +
    '<p class="vt-muted small mb-0">Konten contoh untuk tugas kuliah, bukan nasihat medis.</p>';
  document.getElementById('info-modal-body').innerHTML = isiHtml;
  window.bootstrap.Modal.getOrCreateInstance(document.getElementById('info-modal')).show();
}

function hapusFilter() {
  kategoriAktif = 'Semua';
  kataCari = '';
  document.getElementById('info-cari').value = '';
  var radioSemua = document.querySelector('#info-kategori input[value="Semua"]');
  if (radioSemua) radioSemua.checked = true;
  tampilkanArtikel();
  document.getElementById('info-hasil-judul').focus();
}

function mulaiInfo() {
  renderChipKategori();
  tampilkanArtikel();

  document.getElementById('info-kategori').addEventListener('change', function (e) {
    if (e.target && e.target.name === 'info-kategori') {
      kategoriAktif = e.target.value;
      tampilkanArtikel();
    }
  });
  document.getElementById('info-filter-form').addEventListener('submit', function (e) {
    e.preventDefault();
    clearTimeout(pewaktuCari);
    kataCari = document.getElementById('info-cari').value;
    tampilkanArtikel();
  });
  // Debounce 200 ms agar pembaca layar tidak mengumumkan hasil di tiap ketukan huruf
  document.getElementById('info-cari').addEventListener('input', function (e) {
    clearTimeout(pewaktuCari);
    pewaktuCari = setTimeout(function () {
      kataCari = e.target.value;
      tampilkanArtikel();
    }, 200);
  });
  document.getElementById('main').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-artikel-id]');
    if (btn) bukaModalArtikel(btn.dataset.artikelId, btn);
  });
  document.getElementById('info-reset-atas').addEventListener('click', hapusFilter);
  document.getElementById('info-reset-btn').addEventListener('click', hapusFilter);

  // Kembalikan fokus ke tombol artikel yang dibuka, atau ke judul hasil bila tombol hilang
  document.getElementById('info-modal').addEventListener('hidden.bs.modal', function () {
    if (tombolTerakhir && document.body.contains(tombolTerakhir)) tombolTerakhir.focus();
    else document.getElementById('info-hasil-judul').focus();
    tombolTerakhir = null;
  });
}

document.addEventListener('DOMContentLoaded', mulaiInfo);
