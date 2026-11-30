// store.js — Pengelola data simulasi Vitalis di localStorage (CRUD & antrian janji)

var DB_KEY = 'vitalis_db_v1';
var MINE_KEY = 'vitalis_mine_v1';
var storageWarning = '';

function loadDb() {
  try {
    var raw = window.localStorage.getItem(DB_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.poli && parsed.faskes && parsed.dokter && parsed.jadwal && parsed.janji) {
        return parsed;
      }
    }
  } catch (e) {}
  var seed = window.VITALIS_DATA.createSeed(new Date());
  saveDb(seed);
  return seed;
}

function saveDb(db) {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
    return true;
  } catch (e) {
    storageWarning = 'Penyimpanan browser tidak tersedia atau penuh. Perubahan mungkin tidak tersimpan.';
    return false;
  }
}

function findById(list, id) {
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) return list[i];
  }
  return null;
}

function toYMD(date) {
  var d = date instanceof Date ? date : new Date(date);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function addDaysYMD(ymd, days) {
  var p = ymd.split('-');
  return toYMD(new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10) + days));
}

function toMinutes(hhmm) {
  var p = String(hhmm || '').split(':');
  return p.length === 2 ? parseInt(p[0], 10) * 60 + parseInt(p[1], 10) : NaN;
}

function hariDariTanggal(ymd) {
  var p = String(ymd || '').split('-');
  if (p.length !== 3) return NaN;
  var y = parseInt(p[0], 10), m = parseInt(p[1], 10), dd = parseInt(p[2], 10);
  var d = new Date(y, m - 1, dd);
  return (d.getFullYear() === y && d.getMonth() === m - 1 && d.getDate() === dd) ? d.getDay() : NaN;
}

function hariPraktikTerdekat(now) {
  var base = now instanceof Date ? now : new Date();
  var d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return toYMD(d);
}

function maskNik(nik) {
  var s = String(nik || '');
  return s.length < 10 ? s : s.slice(0, 6) + '******' + s.slice(-4);
}

function tersisa(jadwalId, tanggal) {
  var db = loadDb();
  var jad = findById(db.jadwal, jadwalId);
  if (!jad) return 0;
  var terisi = 0;
  for (var i = 0; i < db.janji.length; i++) {
    var j = db.janji[i];
    if (j.jadwalId === jadwalId && j.tanggal === tanggal && j.status !== 'dibatalkan') terisi++;
  }
  return Math.max(0, jad.kuota - terisi);
}

function getSlots(jadwalId, tanggal, now) {
  var db = loadDb();
  var jad = findById(db.jadwal, jadwalId);
  if (!jad) return [];
  var start = toMinutes(jad.mulai), end = toMinutes(jad.selesai);
  var curr = now instanceof Date ? now : new Date();
  var todayYMD = toYMD(curr);
  var nowMin = curr.getHours() * 60 + curr.getMinutes();
  var sisaJadwal = tersisa(jadwalId, tanggal);

  var slots = [];
  for (var m = start; m < end; m += 30) {
    var hhmm = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    slots.push({
      jam: hhmm,
      tersisa: sisaJadwal,
      lewat: tanggal === todayYMD && m <= nowMin,
    });
  }
  return slots;
}

function getJadwalById(id) {
  var db = loadDb();
  var j = findById(db.jadwal, id);
  if (!j) return null;
  var dok = findById(db.dokter, j.dokterId) || null;
  var poli = dok ? findById(db.poli, dok.poliId) : null;
  var faskes = findById(db.faskes, j.faskesId) || null;
  return {
    id: j.id, dokterId: j.dokterId, faskesId: j.faskesId, hari: j.hari, mulai: j.mulai, selesai: j.selesai, kuota: j.kuota,
    dokter: dok, poli: poli, faskes: faskes,
  };
}

function getJadwalView(filter) {
  var db = loadDb();
  filter = filter || {};
  var now = filter.sekarang instanceof Date ? filter.sekarang : new Date();
  var todayYMD = toYMD(now);
  var nowMin = now.getHours() * 60 + now.getMinutes();
  var targetHari = filter.tanggal ? hariDariTanggal(filter.tanggal) : null;
  var q = String(filter.q || '').trim().toLowerCase();
  var rows = [];

  for (var i = 0; i < db.jadwal.length; i++) {
    var j = db.jadwal[i];
    if (targetHari !== null && !isNaN(targetHari) && j.hari !== targetHari) continue;
    if (filter.faskesId && j.faskesId !== filter.faskesId) continue;

    var dok = findById(db.dokter, j.dokterId);
    if (!dok || !dok.aktif) continue;
    if (filter.poliId && dok.poliId !== filter.poliId) continue;

    var poli = findById(db.poli, dok.poliId) || { id: dok.poliId, nama: '-' };
    var faskes = findById(db.faskes, j.faskesId) || { id: j.faskesId, nama: '-' };
    if (q) {
      var gabung = (dok.nama + ' ' + dok.spesialis + ' ' + poli.nama + ' ' + faskes.nama).toLowerCase();
      if (gabung.indexOf(q) === -1) continue;
    }

    var sisa = filter.tanggal ? tersisa(j.id, filter.tanggal) : j.kuota;
    var tutup = Boolean(filter.tanggal && filter.tanggal === todayYMD && nowMin >= toMinutes(j.selesai));
    rows.push({
      id: j.id, jadwalId: j.id, dokterId: j.dokterId, faskesId: j.faskesId, hari: j.hari, mulai: j.mulai, selesai: j.selesai, kuota: j.kuota,
      dokter: dok, poli: poli, faskes: faskes,
      tersisa: sisa, penuh: sisa <= 0, tutup: tutup,
    });
  }
  rows.sort(function (a, b) {
    return a.mulai !== b.mulai ? a.mulai.localeCompare(b.mulai) : a.dokter.nama.localeCompare(b.dokter.nama);
  });
  return rows;
}

function getTanggalDokter(dokterId, faskesId) {
  var db = loadDb();
  var jadDok = db.jadwal.filter(function (j) {
    return j.dokterId === dokterId && (!faskesId || j.faskesId === faskesId);
  });
  var now = new Date();
  var start = hariPraktikTerdekat(now);
  var hasil = [];
  for (var i = 0; i <= 14; i++) {
    var ymd = addDaysYMD(start, i);
    var hari = hariDariTanggal(ymd);
    if (hari === 0) continue;
    for (var k = 0; k < jadDok.length; k++) {
      var j = jadDok[k];
      if (j.hari !== hari) continue;
      var sisa = tersisa(j.id, ymd);
      var slots = getSlots(j.id, ymd, now);
      var semuaLewat = slots.length > 0 && slots.every(function (s) { return s.lewat; });
      hasil.push({
        jadwalId: j.id, tanggal: ymd, hari: hari, mulai: j.mulai, selesai: j.selesai,
        kuota: j.kuota, tersisa: sisa, penuh: sisa <= 0, semuaLewat: semuaLewat,
      });
    }
  }
  return hasil;
}

function nextTanggalTersedia(jadwalId, dariYMD) {
  var db = loadDb();
  var jad = findById(db.jadwal, jadwalId);
  if (!jad) return null;
  var start = dariYMD || hariPraktikTerdekat(new Date());
  for (var i = 1; i <= 14; i++) {
    var ymd = addDaysYMD(start, i);
    if (hariDariTanggal(ymd) === jad.hari && tersisa(jadwalId, ymd) > 0) return ymd;
  }
  return null;
}

function validatePasien(pasien, keluhan) {
  pasien = pasien || {};
  var errors = {};
  var nama = String(pasien.nama || '').trim();
  var nik = String(pasien.nik || '').replace(/\s+/g, '');
  var hp = String(pasien.hp || '').replace(/[\s-]/g, '');
  var jenis = String(pasien.jenis || '').trim();
  var kel = String(keluhan || '').trim();

  if (nama.length < 3) errors.nama = 'Nama lengkap minimal 3 huruf.';
  if (!/^\d{16}$/.test(nik)) errors.nik = 'NIK harus 16 digit angka.';
  if (!/^(08|\+628)\d{8,12}$/.test(hp)) errors.hp = 'No. HP harus diawali 08 atau +628 (10–14 digit).';
  if (jenis !== 'BPJS' && jenis !== 'Umum') errors.jenis = 'Pilih jenis kunjungan (BPJS atau Umum).';
  if (kel.length > 300) errors.keluhan = 'Keluhan maksimal 300 karakter.';

  var keys = Object.keys(errors);
  return {
    ok: keys.length === 0,
    errors: errors,
    error: keys.length ? errors[keys[0]] : '',
    normalized: { nama: nama, nik: nik, hp: hp, jenis: jenis, keluhan: kel },
  };
}

function createJanji(payload) {
  var db = loadDb();
  var jad = findById(db.jadwal, payload.jadwalId);
  var dok = jad ? findById(db.dokter, jad.dokterId) : null;
  if (!jad || !dok || !dok.aktif) return { ok: false, error: 'Jadwal dokter tidak ditemukan atau sedang nonaktif.' };

  var todayYMD = toYMD(new Date());
  var maxYMD = addDaysYMD(hariPraktikTerdekat(new Date()), 14);
  if (!payload.tanggal || payload.tanggal < todayYMD || payload.tanggal > maxYMD || hariDariTanggal(payload.tanggal) !== jad.hari) {
    return { ok: false, error: 'Tanggal kunjungan tidak sesuai jadwal praktik (maksimal 14 hari ke depan).' };
  }
  if (!payload.jam) return { ok: false, error: 'Pilih jam kedatangan terlebih dahulu.' };
  if (tersisa(jad.id, payload.tanggal) <= 0) return { ok: false, error: 'Maaf, kuota jadwal pada tanggal tersebut sudah penuh.' };

  var val = validatePasien(payload.pasien, payload.keluhan);
  if (!val.ok) return { ok: false, error: val.error, errors: val.errors };

  for (var i = 0; i < db.janji.length; i++) {
    var ex = db.janji[i];
    if (ex.jadwalId === jad.id && ex.tanggal === payload.tanggal && ex.pasien.nik === val.normalized.nik && ex.status !== 'dibatalkan') {
      return { ok: false, error: 'NIK ini sudah terdaftar pada jadwal dan tanggal yang sama.' };
    }
  }

  var yyMMdd = payload.tanggal.replace(/-/g, '').slice(2);
  var kode = 'VTL-' + yyMMdd + '-' + String(Math.floor(1000 + Math.random() * 9000));
  var baru = {
    id: 'janji-' + Date.now(),
    kode: kode,
    jadwalId: jad.id,
    tanggal: payload.tanggal,
    jam: payload.jam,
    pasien: { nama: val.normalized.nama, nik: val.normalized.nik, hp: val.normalized.hp, jenis: val.normalized.jenis },
    keluhan: val.normalized.keluhan,
    status: 'menunggu',
    alasan: '',
    dibuat: new Date().toISOString(),
  };
  db.janji.push(baru);
  saveDb(db);
  return { ok: true, data: baru };
}

function setStatusJanji(id, statusBaru, alasan) {
  var db = loadDb();
  var item = findById(db.janji, id);
  if (!item) return { ok: false, error: 'Janji tidak ditemukan.' };
  if (statusBaru === 'dibatalkan' && String(alasan || '').trim() === '') {
    return { ok: false, error: 'Alasan pembatalan wajib diisi.' };
  }
  item.status = statusBaru;
  item.alasan = statusBaru === 'dibatalkan' ? String(alasan || '').trim() : '';
  saveDb(db);
  return { ok: true, data: item };
}

function listJanjiView(filter) {
  var db = loadDb();
  filter = filter || {};
  var hasil = [];
  for (var i = 0; i < db.janji.length; i++) {
    var j = db.janji[i];
    var jad = findById(db.jadwal, j.jadwalId) || {};
    var dok = findById(db.dokter, jad.dokterId) || { id: '', nama: '-', spesialis: '', poliId: '' };
    var poli = findById(db.poli, dok.poliId) || { id: '', nama: '-' };
    var faskes = findById(db.faskes, jad.faskesId) || { id: '', nama: '-' };

    if (filter.status && j.status !== filter.status) continue;
    if (filter.tanggal && j.tanggal !== filter.tanggal) continue;
    if (filter.dari && j.tanggal < filter.dari) continue;
    if (filter.sampai && j.tanggal > filter.sampai) continue;
    if (filter.faskesId && faskes.id !== filter.faskesId) continue;

    var todayYMD = toYMD(new Date());
    hasil.push({
      id: j.id, kode: j.kode, jadwalId: j.jadwalId, tanggal: j.tanggal, jam: j.jam,
      pasien: { nama: j.pasien.nama, nik: j.pasien.nik, nikMasked: maskNik(j.pasien.nik), hp: j.pasien.hp, jenis: j.pasien.jenis },
      keluhan: j.keluhan, status: j.status, alasan: j.alasan || '', dibuat: j.dibuat,
      lewat: j.tanggal < todayYMD,
      dokter: dok, poli: poli, faskes: faskes,
    });
  }
  hasil.sort(function (a, b) {
    return a.tanggal !== b.tanggal ? b.tanggal.localeCompare(a.tanggal) : b.jam.localeCompare(a.jam);
  });
  return hasil;
}

function cariJanji(kode, nik4) {
  var semua = listJanjiView();
  var k = String(kode || '').trim().toUpperCase();
  var n4 = String(nik4 || '').trim();
  if (!k || !/^\d{4}$/.test(n4)) return null;

  for (var i = 0; i < semua.length; i++) {
    var r = semua[i];
    if (r.kode.toUpperCase() === k && String(r.pasien.nik).slice(-4) === n4) return r;
  }
  return null;
}

function groupJanji(rows) {
  var akanDatang = [], riwayat = [];
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].status === 'menunggu' || rows[i].status === 'terkonfirmasi') akanDatang.push(rows[i]);
    else riwayat.push(rows[i]);
  }
  akanDatang.sort(function (a, b) { return (a.tanggal + a.jam).localeCompare(b.tanggal + b.jam); });
  riwayat.sort(function (a, b) { return (b.tanggal + b.jam).localeCompare(a.tanggal + a.jam); });
  return { akanDatang: akanDatang, riwayat: riwayat };
}

function ringkasanAdmin(now) {
  var db = loadDb();
  var todayYMD = toYMD(now instanceof Date ? now : new Date());
  var dokterAktif = db.dokter.filter(function (d) { return d.aktif; }).length;
  var janjiHariIni = db.janji.filter(function (j) { return j.tanggal === todayYMD && j.status !== 'dibatalkan'; }).length;
  var menungguKonfirmasi = db.janji.filter(function (j) { return j.status === 'menunggu'; }).length;
  return {
    dokterAktif: dokterAktif,
    jumlahFaskes: db.faskes.length,
    janjiHariIni: janjiHariIni,
    hariBukanPraktik: hariDariTanggal(todayYMD) === 0,
    menungguKonfirmasi: menungguKonfirmasi,
  };
}

// CRUD Admin Dokter, Jadwal, dan Faskes
function createDokter(p) {
  var db = loadDb();
  var errors = {};
  if (!String(p.nama || '').trim()) errors.nama = 'Nama dokter wajib diisi.';
  if (!String(p.spesialis || '').trim()) errors.spesialis = 'Spesialis wajib diisi.';
  if (!findById(db.poli, p.poliId)) errors.poliId = 'Pilih poli yang valid.';
  if (Object.keys(errors).length) return { ok: false, errors: errors };

  var item = { id: 'dokter-' + Date.now(), nama: p.nama.trim(), spesialis: p.spesialis.trim(), poliId: p.poliId, aktif: p.aktif !== false };
  db.dokter.push(item);
  saveDb(db);
  return { ok: true, data: item };
}

function updateDokter(id, patch) {
  var db = loadDb();
  var item = findById(db.dokter, id);
  if (!item) return { ok: false, error: 'Dokter tidak ditemukan.' };
  if (patch.nama !== undefined && !String(patch.nama).trim()) return { ok: false, errors: { nama: 'Nama dokter wajib diisi.' } };
  if (patch.spesialis !== undefined && !String(patch.spesialis).trim()) return { ok: false, errors: { spesialis: 'Spesialis wajib diisi.' } };

  if (patch.nama !== undefined) item.nama = patch.nama.trim();
  if (patch.spesialis !== undefined) item.spesialis = patch.spesialis.trim();
  if (patch.poliId !== undefined) item.poliId = patch.poliId;
  if (patch.aktif !== undefined) item.aktif = Boolean(patch.aktif);
  saveDb(db);
  return { ok: true, data: item };
}

function deleteDokter(id) {
  var db = loadDb();
  if (db.jadwal.some(function (j) { return j.dokterId === id; })) {
    return { ok: false, error: 'Dokter tidak dapat dihapus karena masih memiliki jadwal praktik.' };
  }
  db.dokter = db.dokter.filter(function (d) { return d.id !== id; });
  saveDb(db);
  return { ok: true };
}

function createJadwal(p) { return saveJadwal(null, p); }
function updateJadwal(id, p) { return saveJadwal(id, p); }

function saveJadwal(id, p) {
  var db = loadDb();
  var errors = {};
  var dok = findById(db.dokter, p.dokterId);
  var fas = findById(db.faskes, p.faskesId);
  var hari = parseInt(p.hari, 10);
  var kuota = parseInt(p.kuota, 10);
  if (!dok) errors.dokterId = 'Pilih dokter.';
  if (!fas) errors.faskesId = 'Pilih fasilitas kesehatan.';
  if (dok && fas && fas.poliIds.indexOf(dok.poliId) === -1) errors.faskesId = 'Faskes ini belum menyediakan poli dokter tersebut.';
  if (isNaN(hari) || hari < 1 || hari > 6) errors.hari = 'Pilih hari Senin–Sabtu.';
  if (!p.mulai || !p.selesai || toMinutes(p.mulai) >= toMinutes(p.selesai)) errors.selesai = 'Jam selesai harus setelah jam mulai.';
  if (isNaN(kuota) || kuota < 1 || kuota > 100) errors.kuota = 'Kuota harus antara 1 sampai 100.';
  if (Object.keys(errors).length) return { ok: false, errors: errors };

  var item = id ? findById(db.jadwal, id) : { id: 'jadwal-' + Date.now() };
  if (!item) return { ok: false, error: 'Jadwal tidak ditemukan.' };
  item.dokterId = p.dokterId; item.faskesId = p.faskesId; item.hari = hari;
  item.mulai = p.mulai; item.selesai = p.selesai; item.kuota = kuota;
  if (!id) db.jadwal.push(item);
  saveDb(db);
  return { ok: true, data: item };
}

function deleteJadwal(id) {
  var db = loadDb();
  var adaJanji = db.janji.some(function (j) { return j.jadwalId === id && j.status !== 'dibatalkan'; });
  if (adaJanji) return { ok: false, error: 'Jadwal tidak dapat dihapus karena masih memiliki janji aktif.' };
  db.jadwal = db.jadwal.filter(function (j) { return j.id !== id; });
  saveDb(db);
  return { ok: true };
}

function createFaskes(p) { return saveFaskes(null, p); }
function updateFaskes(id, p) { return saveFaskes(id, p); }

function saveFaskes(id, p) {
  var db = loadDb();
  var errors = {};
  if (!String(p.nama || '').trim()) errors.nama = 'Nama faskes wajib diisi.';
  if (p.jenis !== 'RSUD' && p.jenis !== 'Puskesmas') errors.jenis = 'Pilih jenis faskes.';
  if (!String(p.kabupaten || '').trim()) errors.kabupaten = 'Kabupaten wajib diisi.';
  if (!p.poliIds || p.poliIds.length === 0) errors.poliIds = 'Pilih minimal satu layanan poli.';
  if (Object.keys(errors).length) return { ok: false, errors: errors };

  var item = id ? findById(db.faskes, id) : { id: 'faskes-' + Date.now() };
  if (!item) return { ok: false, error: 'Faskes tidak ditemukan.' };
  item.nama = p.nama.trim();
  item.jenis = p.jenis;
  item.kabupaten = p.kabupaten.trim();
  item.jamLayanan = (p.buka || '07:30') + '–' + (p.tutup || '14:00');
  item.poliIds = p.poliIds.slice();
  if (!id) db.faskes.push(item);
  saveDb(db);
  return { ok: true, data: item };
}

function deleteFaskes(id) {
  var db = loadDb();
  if (db.jadwal.some(function (j) { return j.faskesId === id; })) {
    return { ok: false, error: 'Faskes tidak dapat dihapus karena masih memiliki jadwal praktik.' };
  }
  db.faskes = db.faskes.filter(function (f) { return f.id !== id; });
  saveDb(db);
  return { ok: true };
}

function getMineList() {
  try {
    var list = JSON.parse(window.localStorage.getItem(MINE_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch (e) { return []; }
}

window.Store = {
  getPoli: function () { return loadDb().poli; },
  getKabupatenList: function () { return ['Bangkalan', 'Sampang', 'Pamekasan', 'Sumenep']; },
  getFaskes: function (f) {
    return loadDb().faskes.filter(function (x) {
      if (f && f.kabupaten && x.kabupaten !== f.kabupaten) return false;
      if (f && f.poliId && x.poliIds.indexOf(f.poliId) === -1) return false;
      return true;
    });
  },
  getDokter: function (f) {
    var list = loadDb().dokter;
    return list.filter(function (d) {
      if (f && f.aktifOnly && !d.aktif) return false;
      if (f && f.poliId && d.poliId !== f.poliId) return false;
      return true;
    });
  },
  getJadwal: function (f) {
    return loadDb().jadwal.filter(function (j) {
      if (f && f.dokterId && j.dokterId !== f.dokterId) return false;
      if (f && f.faskesId && j.faskesId !== f.faskesId) return false;
      return true;
    });
  },
  getJadwalById: getJadwalById,
  getArtikel: function (f) {
    var list = loadDb().artikel || [];
    var q = String((f && f.q) || '').trim().toLowerCase();
    return list.filter(function (a) {
      if (f && f.kategori && f.kategori !== 'Semua' && a.kategori !== f.kategori) return false;
      if (q && (a.judul + ' ' + a.ringkasan + ' ' + a.kategori).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  },
  getJadwalView: getJadwalView,
  tersisa: tersisa,
  getSlots: getSlots,
  getTanggalDokter: getTanggalDokter,
  nextTanggalTersedia: nextTanggalTersedia,
  hariPraktikTerdekat: hariPraktikTerdekat,
  maskNik: maskNik,
  validatePasien: validatePasien,
  createJanji: createJanji,
  setStatusJanji: setStatusJanji,
  batalkanJanji: function (id, alasan) { return setStatusJanji(id, 'dibatalkan', alasan); },
  listJanjiView: listJanjiView,
  cariJanji: cariJanji,
  groupJanji: groupJanji,
  ringkasanAdmin: ringkasanAdmin,
  getDokterAdminView: function (f) {
    var db = loadDb(), q = String((f && f.q) || '').trim().toLowerCase();
    return db.dokter.filter(function (d) {
      if (f && f.poliId && d.poliId !== f.poliId) return false;
      if (f && typeof f.aktif === 'boolean' && d.aktif !== f.aktif) return false;
      var poli = findById(db.poli, d.poliId) || { nama: '' };
      if (q && (d.nama + ' ' + d.spesialis + ' ' + poli.nama).toLowerCase().indexOf(q) === -1) return false;
      return true;
    }).map(function (d) {
      var jadIds = db.jadwal.filter(function (j) { return j.dokterId === d.id; }).map(function (j) { return j.id; });
      return {
        id: d.id, nama: d.nama, spesialis: d.spesialis, poliId: d.poliId, aktif: d.aktif,
        poli: findById(db.poli, d.poliId) || { nama: '-' },
        jumlahJadwal: jadIds.length,
        janjiAktif: db.janji.filter(function (x) { return jadIds.indexOf(x.jadwalId) !== -1 && (x.status === 'menunggu' || x.status === 'terkonfirmasi'); }).length,
      };
    });
  },
  getJadwalAdminView: function (f) {
    var db = loadDb(), q = String((f && f.q) || '').trim().toLowerCase();
    var HARI_NAMA = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    return db.jadwal.filter(function (j) {
      if (f && f.faskesId && j.faskesId !== f.faskesId) return false;
      if (f && f.dokterId && j.dokterId !== f.dokterId) return false;
      if (f && f.hari && String(j.hari) !== String(f.hari)) return false;
      if (q) {
        var dok = findById(db.dokter, j.dokterId) || { nama: '' };
        var fas = findById(db.faskes, j.faskesId) || { nama: '' };
        if ((dok.nama + ' ' + fas.nama + ' ' + (HARI_NAMA[j.hari] || '')).toLowerCase().indexOf(q) === -1) return false;
      }
      return true;
    }).map(function (j) {
      var dok = findById(db.dokter, j.dokterId) || { nama: '-', poliId: '' };
      return {
        id: j.id, dokterId: j.dokterId, faskesId: j.faskesId, hari: j.hari, mulai: j.mulai, selesai: j.selesai, kuota: j.kuota,
        dokter: dok,
        poli: findById(db.poli, dok.poliId) || { nama: '-' },
        faskes: findById(db.faskes, j.faskesId) || { nama: '-' },
        janjiAktif: db.janji.filter(function (x) { return x.jadwalId === j.id && (x.status === 'menunggu' || x.status === 'terkonfirmasi'); }).length,
      };
    });
  },
  getFaskesAdminView: function (f) {
    var db = loadDb(), q = String((f && f.q) || '').trim().toLowerCase();
    return db.faskes.filter(function (x) {
      if (f && f.jenis && x.jenis !== f.jenis) return false;
      if (f && f.kabupaten && x.kabupaten !== f.kabupaten) return false;
      if (q && (x.nama + ' ' + x.kabupaten).toLowerCase().indexOf(q) === -1) return false;
      return true;
    }).map(function (x) {
      return {
        id: x.id, nama: x.nama, jenis: x.jenis, kabupaten: x.kabupaten, jamLayanan: x.jamLayanan, poliIds: x.poliIds,
        jumlahJadwal: db.jadwal.filter(function (j) { return j.faskesId === x.id; }).length,
      };
    });
  },
  createDokter: createDokter, updateDokter: updateDokter, deleteDokter: deleteDokter,
  createJadwal: createJadwal, updateJadwal: updateJadwal, deleteJadwal: deleteJadwal,
  createFaskes: createFaskes, updateFaskes: updateFaskes, deleteFaskes: deleteFaskes,
  mine: {
    list: getMineList,
    add: function (kode) {
      var list = getMineList();
      if (kode && list.indexOf(kode) === -1) {
        list.unshift(kode);
        try { window.localStorage.setItem(MINE_KEY, JSON.stringify(list)); } catch (e) {}
      }
    },
    sync: function () {
      var codes = getMineList();
      return listJanjiView().filter(function (r) { return codes.indexOf(r.kode) !== -1; });
    },
  },
  reset: function () {
    var fresh = window.VITALIS_DATA.createSeed(new Date());
    saveDb(fresh);
    try { window.localStorage.removeItem(MINE_KEY); } catch (e) {}
  },
  consumeStorageWarning: function () {
    var w = storageWarning;
    storageWarning = '';
    return w;
  },
};
