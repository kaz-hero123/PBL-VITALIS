// buat-janji.js — Alur 4 langkah pendaftaran janji berobat pasien

var bjState = { step: 1, faskesId: '', poliId: '', dokterId: '', jadwalId: '', tanggal: '', jam: '', pasien: {} };
function esc(s) { return window.VT.escapeHtml(s); }

function setFieldError(fieldId, errorId, msg) {
  var f = document.getElementById(fieldId);
  var e = document.getElementById(errorId);
  if (f) f.classList.toggle('is-invalid', Boolean(msg));
  if (e) e.textContent = msg || '';
}

function pindahLangkah(step) {
  bjState.step = step;
  for (var i = 1; i <= 4; i++) {
    document.getElementById('bj-step-' + i).hidden = i !== step;
    var li = document.querySelector('#bj-stepper .vt-stepper__item[data-step="' + i + '"]');
    if (li) {
      li.classList.toggle('is-active', i === step);
      li.classList.toggle('is-done', i < step);
    }
  }
  var judul = document.getElementById('bj-step-' + step + '-title');
  if (judul) judul.focus();
}

function isiFaskes() {
  var list = window.Store.getFaskes();
  var html = '<option value="">Pilih fasilitas kesehatan</option>';
  for (var i = 0; i < list.length; i++) html += '<option value="' + esc(list[i].id) + '">' + esc(list[i].nama) + '</option>';
  document.getElementById('bj-faskes').innerHTML = html;
}

function isiPoli() {
  var el = document.getElementById('bj-poli');
  if (!bjState.faskesId) { el.innerHTML = '<option value="">Pilih faskes dulu</option>'; el.disabled = true; return; }
  var fl = window.Store.getFaskes(), faskes = null;
  for (var i = 0; i < fl.length; i++) if (fl[i].id === bjState.faskesId) faskes = fl[i];
  var semua = window.Store.getPoli();
  var html = '<option value="">Pilih poli</option>';
  for (var j = 0; j < semua.length; j++) {
    if (!faskes || faskes.poliIds.indexOf(semua[j].id) !== -1) {
      html += '<option value="' + esc(semua[j].id) + '">' + esc(semua[j].nama) + '</option>';
    }
  }
  el.disabled = false; el.innerHTML = html; el.value = bjState.poliId;
}

function isiDokter() {
  var el = document.getElementById('bj-dokter');
  if (!bjState.faskesId || !bjState.poliId) { el.innerHTML = '<option value="">Pilih poli dulu</option>'; el.disabled = true; return; }
  var dokterList = window.Store.getDokter({ aktifOnly: true, poliId: bjState.poliId });
  var jadFaskes = window.Store.getJadwal({ faskesId: bjState.faskesId });
  var html = '<option value="">Pilih dokter</option>';
  for (var i = 0; i < dokterList.length; i++) {
    var ada = jadFaskes.some(function (j) { return j.dokterId === dokterList[i].id; });
    if (ada) html += '<option value="' + esc(dokterList[i].id) + '">' + esc(dokterList[i].nama) + ' (' + esc(dokterList[i].spesialis) + ')</option>';
  }
  el.disabled = false; el.innerHTML = html; el.value = bjState.dokterId;
}

function tampilkanSlotJam() {
  var wrap = document.getElementById('bj-slot-wrap'), slotsEl = document.getElementById('bj-slots');
  if (!bjState.jadwalId || !bjState.tanggal) { wrap.hidden = true; slotsEl.innerHTML = ''; bjState.jam = ''; return; }
  var detail = window.Store.getJadwalById(bjState.jadwalId);
  var sisa = window.Store.tersisa(bjState.jadwalId, bjState.tanggal);
  var slots = window.Store.getSlots(bjState.jadwalId, bjState.tanggal);
  wrap.hidden = false;
  document.getElementById('bj-slot-meta').textContent = 'Jam praktik ' + detail.mulai + ' – ' + detail.selesai + ', sisa kuota ' + sisa + ' dari ' + detail.kuota;

  var html = '';
  for (var i = 0; i < slots.length; i++) {
    var s = slots[i], id = 'bj-slot-' + i;
    html += '<div class="vt-slot"><input type="radio" name="bj-jam" id="' + id + '" value="' + esc(s.jam) + '"' +
      (s.lewat ? ' disabled' : '') + (s.jam === bjState.jam ? ' checked' : '') + '>' +
      '<label for="' + id + '">' + esc(s.jam + (s.lewat ? ' (lewat)' : '')) + '</label></div>';
  }
  slotsEl.innerHTML = html;
}

function isiTanggal() {
  var el = document.getElementById('bj-tanggal');
  var qWrap = document.getElementById('bj-quota-alert-wrap'), qAlert = document.getElementById('bj-quota-alert');
  qWrap.hidden = true;
  if (!bjState.faskesId || !bjState.dokterId) {
    el.innerHTML = '<option value="">Pilih dokter dulu</option>'; el.disabled = true;
    bjState.jadwalId = ''; bjState.tanggal = ''; tampilkanSlotJam(); return;
  }

  var entries = window.Store.getTanggalDokter(bjState.dokterId, bjState.faskesId);
  var html = '<option value="">Pilih tanggal praktik</option>';
  var pertama = null;
  for (var i = 0; i < entries.length; i++) {
    var e = entries[i];
    var disabled = e.penuh || e.semuaLewat;
    if (!disabled && !pertama) pertama = e;
    var ket = e.penuh ? ' (Penuh)' : (e.semuaLewat ? ' (Sesi berakhir)' : ' (Sisa ' + e.tersisa + ')');
    html += '<option value="' + esc(e.jadwalId + '|' + e.tanggal) + '"' + (disabled ? ' disabled' : '') + '>' +
      esc(window.VT.formatTanggal(e.tanggal) + ', ' + e.mulai + ket) + '</option>';
  }
  el.disabled = false; el.innerHTML = html;
  el.value = (bjState.jadwalId && bjState.tanggal) ? (bjState.jadwalId + '|' + bjState.tanggal) : '';
  if (!el.value) { bjState.jadwalId = ''; bjState.tanggal = ''; }

  if (entries.some(function (x) { return x.penuh; }) && pertama) {
    qWrap.hidden = false;
    qAlert.textContent = 'Sebagian tanggal penuh. Tanggal tersedia terdekat: ' + window.VT.formatTanggal(pertama.tanggal) + '.';
  }
  tampilkanSlotJam();
}

function validasiLangkah1() {
  var ok = true;
  if (!bjState.faskesId) { setFieldError('bj-faskes', 'bj-faskes-error', 'Pilih fasilitas kesehatan.'); ok = false; } else setFieldError('bj-faskes', 'bj-faskes-error', '');
  if (!bjState.poliId) { setFieldError('bj-poli', 'bj-poli-error', 'Pilih poli.'); ok = false; } else setFieldError('bj-poli', 'bj-poli-error', '');
  if (!bjState.dokterId) { setFieldError('bj-dokter', 'bj-dokter-error', 'Pilih dokter.'); ok = false; } else setFieldError('bj-dokter', 'bj-dokter-error', '');
  if (!bjState.jadwalId || !bjState.tanggal) { setFieldError('bj-tanggal', 'bj-tanggal-error', 'Pilih tanggal praktik.'); ok = false; } else setFieldError('bj-tanggal', 'bj-tanggal-error', '');

  var jamErr = document.getElementById('bj-jam-error');
  if (bjState.jadwalId && !bjState.jam) { jamErr.textContent = 'Pilih salah satu jam kedatangan.'; jamErr.style.display = 'block'; ok = false; }
  else { jamErr.textContent = ''; jamErr.style.display = ''; }
  return ok;
}

function validasiLangkah2() {
  var v = window.Store.validatePasien({
    nama: document.getElementById('bj-nama').value,
    nik: document.getElementById('bj-nik').value,
    hp: document.getElementById('bj-hp').value,
    jenis: document.getElementById('bj-jenis').value,
  }, document.getElementById('bj-keluhan').value);

  var fields = [['nama', 'bj-nama', 'bj-nama-error'], ['nik', 'bj-nik', 'bj-nik-error'], ['hp', 'bj-hp', 'bj-hp-error'], ['jenis', 'bj-jenis', 'bj-jenis-error'], ['keluhan', 'bj-keluhan', 'bj-keluhan-error']];
  for (var i = 0; i < fields.length; i++) setFieldError(fields[i][1], fields[i][2], v.errors[fields[i][0]] || '');
  if (v.ok) bjState.pasien = v.normalized;
  return v.ok;
}

function tampilkanRingkasan() {
  var d = window.Store.getJadwalById(bjState.jadwalId);
  function dl(items) {
    return items.map(function (r) { return '<dt class="col-12 col-sm-4 vt-muted fw-normal">' + esc(r[0]) + '</dt><dd class="col-12 col-sm-8 fw-medium mb-1">' + esc(r[1]) + '</dd>'; }).join('');
  }
  document.getElementById('bj-review-jadwal').innerHTML = dl([
    ['Fasilitas kesehatan', d.faskes.nama], ['Poli', d.poli.nama],
    ['Dokter', d.dokter.nama + ' (' + d.dokter.spesialis + ')'],
    ['Tanggal', window.VT.formatTanggal(bjState.tanggal)], ['Jam kunjungan', bjState.jam],
  ]);
  document.getElementById('bj-review-pasien').innerHTML = dl([
    ['Nama lengkap', bjState.pasien.nama], ['NIK', window.Store.maskNik(bjState.pasien.nik)],
    ['Nomor HP', bjState.pasien.hp], ['Jenis pasien', bjState.pasien.jenis],
    ['Keluhan', bjState.pasien.keluhan || 'Tidak ada keluhan tertulis'],
  ]);
}

function tampilkanKartu(janji) {
  var d = window.Store.getJadwalById(janji.jadwalId);
  document.getElementById('bj-ticket-host').innerHTML =
    '<div class="vt-ticket-wrap vt-ticket-print-target"><article class="vt-ticket" aria-label="Kartu Janji kunjungan">' +
      '<div class="vt-ticket__head"><span class="vt-ticket__label">Kode janji</span><p class="vt-ticket__code">' + esc(janji.kode) + '</p></div>' +
      '<div class="vt-ticket__tear" aria-hidden="true"><div class="vt-ticket__tearline"></div></div>' +
      '<div class="vt-ticket__body">' +
        '<div class="vt-ticket__row"><span class="vt-ticket__row-label">Dokter</span><span class="vt-ticket__row-val">' + esc(d.dokter.nama + ' (' + d.dokter.spesialis + ')') + '</span></div>' +
        '<div class="vt-ticket__row"><span class="vt-ticket__row-label">Poli</span><span class="vt-ticket__row-val">' + esc(d.poli.nama) + '</span></div>' +
        '<div class="vt-ticket__row"><span class="vt-ticket__row-label">Faskes</span><span class="vt-ticket__row-val">' + esc(d.faskes.nama) + '</span></div>' +
        '<div class="vt-ticket__row"><span class="vt-ticket__row-label">Tanggal</span><span class="vt-ticket__row-val vt-tabular-nums">' + esc(window.VT.formatTanggal(janji.tanggal)) + '</span></div>' +
        '<div class="vt-ticket__row"><span class="vt-ticket__row-label">Jam</span><span class="vt-ticket__row-val vt-tabular-nums">' + esc(janji.jam) + '</span></div>' +
        '<div class="vt-ticket__row"><span class="vt-ticket__row-label">Pasien</span><span class="vt-ticket__row-val">' + esc(janji.pasien.nama) + ' (NIK ' + esc(window.Store.maskNik(janji.pasien.nik)) + ', ' + esc(janji.pasien.jenis) + ')</span></div>' +
        '<div class="vt-ticket__row"><span class="vt-ticket__row-label">Status</span><span class="vt-ticket__row-val"><span class="vt-chip-status vt-chip-status--menunggu"><i class="bi bi-hourglass-split" aria-hidden="true"></i> Menunggu</span></span></div>' +
      '</div>' +
      '<div class="vt-ticket__footer">Tunjukkan kode ini di loket pendaftaran.</div>' +
      '<div class="vt-ticket__actions">' +
        '<button type="button" id="bj-print-btn" class="btn btn-primary btn-sm"><i class="bi bi-printer me-1" aria-hidden="true"></i>Cetak Kartu Janji</button>' +
        '<a href="janji-saya.html" class="btn btn-outline-primary btn-sm">Lihat di Janji Saya</a>' +
      '</div>' +
    '</article></div>';
  document.getElementById('bj-print-btn').addEventListener('click', window.VT.printTicket);
}

document.addEventListener('DOMContentLoaded', function () {
  isiFaskes();
  var params = new URLSearchParams(window.location.search);
  var qJadwal = params.get('jadwal') || '';
  var qTanggal = params.get('tanggal') || '';

  if (qJadwal) {
    var detail = window.Store.getJadwalById(qJadwal);
    if (!detail || !detail.dokter || !detail.dokter.aktif) {
      document.getElementById('bj-flow').hidden = true;
      document.getElementById('bj-stepper').parentElement.hidden = true;
      var empty = document.getElementById('bj-empty');
      empty.hidden = false;
      empty.innerHTML = '<div class="vt-empty__icon"><i class="bi bi-calendar-x" style="font-size:2.5rem"></i></div><h2 class="vt-empty__title">Jadwal tidak ditemukan</h2><a href="jadwal-dokter.html" class="btn btn-primary btn-sm">Kembali ke Jadwal Dokter</a>';
      return;
    }
    bjState.faskesId = detail.faskesId;
    bjState.poliId = detail.poli.id;
    bjState.dokterId = detail.dokterId;
    document.getElementById('bj-faskes').value = bjState.faskesId;
    if (qTanggal) { bjState.jadwalId = detail.id; bjState.tanggal = qTanggal; }
  }
  isiPoli(); isiDokter(); isiTanggal();

  document.getElementById('bj-faskes').addEventListener('change', function () {
    bjState.faskesId = this.value; bjState.poliId = ''; bjState.dokterId = ''; bjState.jadwalId = ''; bjState.tanggal = ''; bjState.jam = '';
    isiPoli(); isiDokter(); isiTanggal();
  });
  document.getElementById('bj-poli').addEventListener('change', function () {
    bjState.poliId = this.value; bjState.dokterId = ''; bjState.jadwalId = ''; bjState.tanggal = ''; bjState.jam = '';
    isiDokter(); isiTanggal();
  });
  document.getElementById('bj-dokter').addEventListener('change', function () {
    bjState.dokterId = this.value; bjState.jadwalId = ''; bjState.tanggal = ''; bjState.jam = '';
    isiTanggal();
  });
  document.getElementById('bj-tanggal').addEventListener('change', function () {
    var parts = this.value ? this.value.split('|') : ['', ''];
    bjState.jadwalId = parts[0]; bjState.tanggal = parts[1]; bjState.jam = '';
    tampilkanSlotJam();
  });
  document.getElementById('bj-slots').addEventListener('change', function (e) {
    if (e.target.name === 'bj-jam') { bjState.jam = e.target.value; document.getElementById('bj-jam-error').textContent = ''; }
  });
  document.getElementById('bj-keluhan').addEventListener('input', function () {
    document.getElementById('bj-keluhan-count').textContent = this.value.length + '/200 karakter';
  });

  document.getElementById('bj-form-step1').addEventListener('submit', function (e) {
    e.preventDefault();
    if (validasiLangkah1()) pindahLangkah(2);
  });
  document.getElementById('bj-back-1').addEventListener('click', function () { pindahLangkah(1); });
  document.getElementById('bj-form-step2').addEventListener('submit', function (e) {
    e.preventDefault();
    if (validasiLangkah2()) { tampilkanRingkasan(); pindahLangkah(3); }
  });
  document.getElementById('bj-back-2').addEventListener('click', function () { pindahLangkah(2); });

  document.getElementById('bj-submit').addEventListener('click', function () {
    if (!document.getElementById('bj-setuju').checked) {
      setFieldError('bj-setuju', 'bj-setuju-error', 'Centang pernyataan konfirmasi terlebih dahulu.');
      return;
    }
    setFieldError('bj-setuju', 'bj-setuju-error', '');
    var res = window.Store.createJanji({ jadwalId: bjState.jadwalId, tanggal: bjState.tanggal, jam: bjState.jam, pasien: bjState.pasien, keluhan: bjState.pasien.keluhan });
    var errBox = document.getElementById('bj-submit-error');
    if (!res.ok) { errBox.hidden = false; errBox.textContent = res.error; return; }
    errBox.hidden = true;
    window.Store.mine.add(res.data.kode);
    tampilkanKartu(res.data);
    pindahLangkah(4);
    window.VT.showToast('Janji berobat berhasil dibuat (simulasi).', 'success');
  });

  document.getElementById('bj-new-booking').addEventListener('click', function () {
    window.location.href = 'buat-janji.html';
  });
});
