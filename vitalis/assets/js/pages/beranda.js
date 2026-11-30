// beranda.js — Form cari, praktik hari ini, dan info kesehatan di halaman utama
function esc(s) { return window.VT.escapeHtml(s); }

// Parse YYYY-MM-DD secara lokal agar tidak tergeser zona waktu UTC
function parseYMD(ymd, tambah) {
  var p = ymd.split('-');
  return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10) + (tambah || 0));
}

function adaTersedia(rows) {
  for (var i = 0; i < rows.length; i++) { if (!rows[i].tutup && !rows[i].penuh) return true; }
  return false;
}

// Saring pilihan poli sesuai faskes terpilih agar filter tidak kosong
function isiPoli(faskesId) {
  var select = document.getElementById('beranda-poli');
  var sebelum = select.value;
  var poliIds = null;
  if (faskesId) {
    var faskes = window.Store.getFaskes();
    for (var i = 0; i < faskes.length; i++) { if (faskes[i].id === faskesId) { poliIds = faskes[i].poliIds; break; } }
  }
  var semua = window.Store.getPoli();
  var html = '<option value="">Semua poli</option>';
  var cocok = false;
  for (var j = 0; j < semua.length; j++) {
    if (poliIds && poliIds.indexOf(semua[j].id) === -1) continue;
    if (semua[j].id === sebelum) cocok = true;
    html += '<option value="' + esc(semua[j].id) + '">' + esc(semua[j].nama) + '</option>';
  }
  select.innerHTML = html;
  select.value = cocok ? sebelum : '';
}

function siapkanForm(now, todayYMD, batasYMD) {
  var faskesEl = document.getElementById('beranda-faskes');
  var faskes = window.Store.getFaskes();
  var fHtml = '<option value="">Semua faskes</option>';
  for (var i = 0; i < faskes.length; i++) fHtml += '<option value="' + esc(faskes[i].id) + '">' + esc(faskes[i].nama) + '</option>';
  faskesEl.innerHTML = fHtml;
  isiPoli('');
  // Isi hari Senin-Sabtu dalam rentang 14 hari yang diterima halaman jadwal-dokter
  var mulai = window.Store.hariPraktikTerdekat(now);
  var hHtml = '<option value="">Pilih hari</option>';
  for (var j = 0; j <= 14; j++) {
    var ymd = window.VT.toYMD(parseYMD(mulai, j));
    if (ymd > batasYMD) break;
    if (window.VT.hariDariTanggal(ymd) === 0) continue;
    var label = parseYMD(ymd, 0).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
    hHtml += '<option value="' + esc(ymd) + '">' + esc(label + (ymd === todayYMD ? ' (Hari ini)' : '')) + '</option>';
  }
  document.getElementById('beranda-hari').innerHTML = hHtml;
  faskesEl.addEventListener('change', function () { isiPoli(faskesEl.value); });
  document.getElementById('beranda-cari-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var p = new URLSearchParams();
    var poli = document.getElementById('beranda-poli').value;
    var hari = document.getElementById('beranda-hari').value;
    if (faskesEl.value) p.set('faskes', faskesEl.value);
    if (poli) p.set('poli', poli);
    if (hari) p.set('tanggal', hari);
    window.location.href = 'pages/jadwal-dokter.html' + (p.toString() ? '?' + p.toString() : '');
  });
}

function renderPraktik(now, todayYMD, batasYMD) {
  var targetYMD = window.Store.hariPraktikTerdekat(now);
  var rows = window.Store.getJadwalView({ tanggal: targetYMD, sekarang: now });
  var bergeser = false;
  if (!adaTersedia(rows)) {
    for (var i = 1; i <= 14; i++) {
      var cand = window.VT.toYMD(parseYMD(targetYMD, i));
      if (cand > batasYMD) break;
      if (window.VT.hariDariTanggal(cand) === 0) continue;
      var candRows = window.Store.getJadwalView({ tanggal: cand, sekarang: now });
      if (adaTersedia(candRows)) { targetYMD = cand; rows = candRows; bergeser = true; break; }
    }
  }
  var d = parseYMD(targetYMD, 0);
  var hari = d.toLocaleDateString('id-ID', { weekday: 'long' });
  var tgl = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long' });
  document.getElementById('beranda-praktik-judul').textContent = targetYMD === todayYMD ? 'Praktik hari ini, ' + hari + ' ' + tgl : 'Praktik ' + hari + ', ' + tgl;
  var catatanEl = document.getElementById('beranda-praktik-catatan');
  var catatan = '';
  if (now.getDay() === 0) catatan = 'Hari ini Minggu, tidak ada praktik. Jadwal praktik terdekat tersedia pada ' + window.VT.formatTanggal(targetYMD) + '.';
  else if (bergeser) catatan = 'Semua jadwal hari ini sudah tutup atau penuh. Menampilkan jadwal pada ' + window.VT.formatTanggal(targetYMD) + '.';
  catatanEl.textContent = catatan;
  catatanEl.hidden = catatan === '';
  var listEl = document.getElementById('beranda-praktik-list');
  var emptyEl = document.getElementById('beranda-praktik-empty');
  if (rows.length === 0) {
    listEl.hidden = true; emptyEl.hidden = false;
    emptyEl.innerHTML = '<div class="vt-empty__icon"><i class="bi bi-calendar-x" style="font-size:2rem" aria-hidden="true"></i></div><h3 class="vt-empty__title">Belum ada jadwal tersedia</h3><p class="vt-empty__desc">Tidak ada jadwal praktik aktif saat ini.</p><a href="pages/jadwal-dokter.html" class="btn btn-outline-primary btn-sm">Lihat semua jadwal</a>';
    return;
  }
  // Dahulukan jadwal tersedia sebelum baris penuh atau sudah tutup
  var urut = [];
  for (var j = 0; j < rows.length; j++) if (!rows[j].tutup && !rows[j].penuh) urut.push(rows[j]);
  for (var m = 0; m < rows.length; m++) if (rows[m].tutup || rows[m].penuh) urut.push(rows[m]);
  var html = '';
  for (var k = 0; k < urut.length && k < 6; k++) {
    var r = urut[k];
    var aksi = '<span class="vt-chip-status vt-chip-status--netral"><i class="bi bi-slash-circle" aria-hidden="true"></i> ' + (r.tutup ? 'Sudah tutup' : 'Penuh') + '</span>';
    if (!r.tutup && !r.penuh) aksi = '<span class="vt-muted small vt-tabular-nums vt-col-nowrap">Sisa ' + esc(r.tersisa) + '</span><a class="btn btn-outline-primary btn-sm vt-col-nowrap" href="pages/buat-janji.html?jadwal=' + encodeURIComponent(r.jadwalId) + '&amp;tanggal=' + encodeURIComponent(targetYMD) + '">Pilih jadwal</a>';
    html += '<div class="vt-jadwal__item"><div class="vt-jadwal__jam">' + esc(r.mulai) + ' – ' + esc(r.selesai) + '</div><div class="vt-jadwal__info"><div class="fw-medium">' + esc(r.dokter.nama) + '</div><div class="vt-muted small">' + esc(r.poli.nama) + ', ' + esc(r.faskes.nama) + '</div></div><div class="vt-jadwal__aksi">' + aksi + '</div></div>';
  }
  emptyEl.hidden = true; listEl.hidden = false; listEl.innerHTML = html;
}

function metaArtikel(a) {
  return '<div class="d-flex flex-wrap align-items-center gap-3"><span class="badge">' + esc(a.kategori) + '</span><span class="vt-muted small vt-tabular-nums"><i class="bi bi-clock me-1" aria-hidden="true"></i>' + esc(a.bacaMenit) + ' menit baca</span></div>';
}

function renderArtikel() {
  var list = window.Store.getArtikel();
  var unggulan = document.getElementById('beranda-artikel-unggulan');
  var daftar = document.getElementById('beranda-artikel-daftar');
  if (list.length === 0) { unggulan.hidden = true; daftar.hidden = true; return; }
  unggulan.innerHTML = '<article class="card position-relative"><div class="card-body p-4"><h3 class="card-title h4 mb-2"><a class="vt-artikel__btn text-decoration-none stretched-link" href="pages/informasi-kesehatan.html">' + esc(list[0].judul) + '</a></h3><p class="card-text vt-muted vt-prose mb-3">' + esc(list[0].ringkasan) + '</p>' + metaArtikel(list[0]) + '</div></article>';
  var html = '';
  for (var i = 1; i < list.length && i < 4; i++) {
    html += '<article class="vt-artikel__item position-relative py-3 px-3 px-md-4"><h3 class="h5 mb-1"><a class="vt-artikel__btn text-decoration-none stretched-link" href="pages/informasi-kesehatan.html">' + esc(list[i].judul) + '</a></h3><p class="vt-muted vt-artikel__ringkasan mb-2">' + esc(list[i].ringkasan) + '</p>' + metaArtikel(list[i]) + '</article>';
  }
  daftar.hidden = html === ''; daftar.innerHTML = html;
}

document.addEventListener('DOMContentLoaded', function () {
  var now = new Date();
  var todayYMD = window.VT.toYMD(now);
  var batasYMD = window.VT.toYMD(parseYMD(todayYMD, 14));
  siapkanForm(now, todayYMD, batasYMD);
  renderPraktik(now, todayYMD, batasYMD);
  renderArtikel();
});
