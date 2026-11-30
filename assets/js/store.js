// store.js — Penyedia data dummy statis dan validasi form simulasi front-end Vitalis

var DEMO_DB = null;
function getDb() {
  if (!DEMO_DB) DEMO_DB = window.VITALIS_DATA.createSeed(new Date());
  return DEMO_DB;
}

function findById(list, id) {
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}

function toYMD(date) {
  var d = date instanceof Date ? date : new Date(date);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function hariDariTanggal(ymd) {
  var p = String(ymd || '').split('-');
  if (p.length !== 3) return NaN;
  var d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
  return isNaN(d.getTime()) ? NaN : d.getDay();
}

function hariPraktikTerdekat(now) {
  var d = now instanceof Date ? new Date(now.getFullYear(), now.getMonth(), now.getDate()) : new Date();
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return toYMD(d);
}

function maskNik(nik) {
  var s = String(nik || '');
  return s.length < 10 ? s : s.slice(0, 6) + '******' + s.slice(-4);
}

function getSlots(jadwalId) {
  var jad = findById(getDb().jadwal, jadwalId);
  if (!jad) return [];
  var p1 = jad.mulai.split(':'), p2 = jad.selesai.split(':');
  var start = parseInt(p1[0], 10) * 60 + parseInt(p1[1], 10);
  var end = parseInt(p2[0], 10) * 60 + parseInt(p2[1], 10);
  var slots = [];
  for (var m = start; m < end; m += 30) {
    slots.push({ jam: String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), lewat: false });
  }
  return slots;
}

function getJadwalView(f) {
  var db = getDb(); f = f || {};
  var targetHari = f.tanggal ? hariDariTanggal(f.tanggal) : null;
  var q = String(f.q || '').trim().toLowerCase();
  return db.jadwal.map(function (j) {
    var dok = findById(db.dokter, j.dokterId) || { id: '', nama: '-', spesialis: '', poliId: '', aktif: true };
    var poli = findById(db.poli, dok.poliId) || { id: '', nama: '-' };
    var faskes = findById(db.faskes, j.faskesId) || { id: '', nama: '-' };
    return {
      id: j.id, jadwalId: j.id, dokterId: j.dokterId, faskesId: j.faskesId, hari: j.hari,
      mulai: j.mulai, selesai: j.selesai, kuota: j.kuota, tersisa: j.kuota - 1, penuh: false, tutup: false,
      dokter: dok, poli: poli, faskes: faskes,
    };
  }).filter(function (r) {
    if (targetHari && r.hari !== targetHari) return false;
    if (f.faskesId && r.faskesId !== f.faskesId) return false;
    if (f.poliId && r.dokter.poliId !== f.poliId) return false;
    if (q && (r.dokter.nama + ' ' + r.poli.nama + ' ' + r.faskes.nama).toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
}

function listJanjiView(f) {
  var db = getDb(); f = f || {};
  return db.janji.map(function (j) {
    var jad = findById(db.jadwal, j.jadwalId) || {};
    var dok = findById(db.dokter, jad.dokterId) || { nama: '-', poliId: '' };
    return {
      id: j.id, kode: j.kode, jadwalId: j.jadwalId, tanggal: j.tanggal, jam: j.jam,
      pasien: { nama: j.pasien.nama, nik: j.pasien.nik, nikMasked: maskNik(j.pasien.nik), hp: j.pasien.hp, jenis: j.pasien.jenis },
      keluhan: j.keluhan, status: j.status, alasan: j.alasan, lewat: false,
      dokter: dok, poli: findById(db.poli, dok.poliId) || { nama: '-' }, faskes: findById(db.faskes, jad.faskesId) || { id: '', nama: '-' },
    };
  }).filter(function (r) {
    if (f.status && r.status !== f.status) return false;
    if (f.faskesId && r.faskes.id !== f.faskesId) return false;
    if (f.dari && r.tanggal < f.dari) return false;
    if (f.sampai && r.tanggal > f.sampai) return false;
    return true;
  });
}

function validatePasien(pasien, keluhan) {
  pasien = pasien || {};
  var errors = {};
  var nama = String(pasien.nama || '').trim();
  var nik = String(pasien.nik || '').replace(/\s+/g, '');
  var hp = String(pasien.hp || '').replace(/[\s-]/g, '');
  var jenis = String(pasien.jenis || '').trim();
  if (nama.length < 3) errors.nama = 'Nama lengkap minimal 3 huruf.';
  if (!/^\d{16}$/.test(nik)) errors.nik = 'NIK harus 16 digit angka.';
  if (!/^(08|\+628)\d{8,12}$/.test(hp)) errors.hp = 'No. HP diawali 08 atau +628.';
  if (jenis !== 'BPJS' && jenis !== 'Umum') errors.jenis = 'Pilih BPJS atau Umum.';
  return { ok: Object.keys(errors).length === 0, errors: errors, normalized: { nama: nama, nik: nik, hp: hp, jenis: jenis, keluhan: String(keluhan || '').trim() } };
}

window.Store = {
  getPoli: function () { return getDb().poli; },
  getKabupatenList: function () { return ['Bangkalan', 'Sampang', 'Pamekasan', 'Sumenep']; },
  getFaskes: function (f) {
    return getDb().faskes.filter(function (x) {
      if (f && f.kabupaten && x.kabupaten !== f.kabupaten) return false;
      if (f && f.poliId && x.poliIds.indexOf(f.poliId) === -1) return false;
      return true;
    });
  },
  getDokter: function (f) {
    return getDb().dokter.filter(function (d) { return !f || !f.poliId || d.poliId === f.poliId; });
  },
  getJadwal: function (f) {
    return getDb().jadwal.filter(function (j) { return !f || !f.faskesId || j.faskesId === f.faskesId; });
  },
  getJadwalById: function (id) {
    var db = getDb(), j = findById(db.jadwal, id);
    if (!j) return null;
    var dok = findById(db.dokter, j.dokterId);
    return { id: j.id, dokterId: j.dokterId, faskesId: j.faskesId, hari: j.hari, mulai: j.mulai, selesai: j.selesai, kuota: j.kuota, dokter: dok, poli: findById(db.poli, dok.poliId), faskes: findById(db.faskes, j.faskesId) };
  },
  getArtikel: function (f) {
    var q = String((f && f.q) || '').trim().toLowerCase();
    return getDb().artikel.filter(function (a) {
      if (f && f.kategori && f.kategori !== 'Semua' && a.kategori !== f.kategori) return false;
      if (q && (a.judul + ' ' + a.ringkasan).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  },
  getJadwalView: getJadwalView,
  tersisa: function (jadwalId) { var j = findById(getDb().jadwal, jadwalId); return j ? j.kuota - 1 : 0; },
  getSlots: getSlots,
  getTanggalDokter: function (dokterId, faskesId) {
    var start = hariPraktikTerdekat(new Date()), p = start.split('-'), out = [];
    var jadList = getDb().jadwal.filter(function (j) { return j.dokterId === dokterId && (!faskesId || j.faskesId === faskesId); });
    for (var i = 0; i <= 13; i++) {
      var d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10) + i);
      var ymd = toYMD(d);
      jadList.forEach(function (j) { if (j.hari === d.getDay()) out.push({ jadwalId: j.id, tanggal: ymd, mulai: j.mulai, tersisa: j.kuota - 1, penuh: false, semuaLewat: false }); });
    }
    return out;
  },
  nextTanggalTersedia: function () { return null; },
  hariPraktikTerdekat: hariPraktikTerdekat,
  maskNik: maskNik,
  validatePasien: validatePasien,
  createJanji: function (p) {
    var kode = 'VTL-' + String(p.tanggal).replace(/-/g, '').slice(2) + '-' + Math.floor(1000 + Math.random() * 9000);
    return { ok: true, data: { kode: kode, jadwalId: p.jadwalId, tanggal: p.tanggal, jam: p.jam, pasien: p.pasien, status: 'menunggu' } };
  },
  setStatusJanji: function (id, statusBaru, alasan) {
    if (statusBaru === 'dibatalkan' && !String(alasan || '').trim()) return { ok: false, error: 'Alasan pembatalan wajib diisi.' };
    return { ok: true };
  },
  batalkanJanji: function (id, alasan) {
    return String(alasan || '').trim() ? { ok: true } : { ok: false, error: 'Alasan pembatalan wajib diisi.' };
  },
  listJanjiView: listJanjiView,
  cariJanji: function (kode, nik4) {
    var k = String(kode || '').trim().toUpperCase(), n4 = String(nik4 || '').trim();
    return listJanjiView().filter(function (r) { return r.kode.toUpperCase() === k && r.pasien.nik.slice(-4) === n4; })[0] || null;
  },
  groupJanji: function (rows) {
    return {
      akanDatang: rows.filter(function (r) { return r.status === 'menunggu' || r.status === 'terkonfirmasi'; }),
      riwayat: rows.filter(function (r) { return r.status === 'selesai' || r.status === 'dibatalkan'; }),
    };
  },
  ringkasanAdmin: function () {
    var db = getDb();
    return { dokterAktif: db.dokter.length, jumlahFaskes: db.faskes.length, janjiHariIni: 1, hariBukanPraktik: false, menungguKonfirmasi: 1 };
  },
  getDokterAdminView: function (f) {
    var db = getDb(), q = String((f && f.q) || '').trim().toLowerCase();
    return db.dokter.filter(function (d) {
      if (f && typeof f.aktif === 'boolean' && d.aktif !== f.aktif) return false;
      return !q || (d.nama + ' ' + d.spesialis).toLowerCase().indexOf(q) !== -1;
    }).map(function (d) { return { id: d.id, nama: d.nama, spesialis: d.spesialis, poliId: d.poliId, aktif: d.aktif, poli: findById(db.poli, d.poliId), jumlahJadwal: 2, janjiAktif: 1 }; });
  },
  getJadwalAdminView: function (f) {
    var db = getDb(), q = String((f && f.q) || '').trim().toLowerCase();
    return db.jadwal.filter(function (j) {
      if (f && f.faskesId && j.faskesId !== f.faskesId) return false;
      if (f && f.dokterId && j.dokterId !== f.dokterId) return false;
      var dok = findById(db.dokter, j.dokterId) || { nama: '' };
      return !q || dok.nama.toLowerCase().indexOf(q) !== -1;
    }).map(function (j) {
      var dok = findById(db.dokter, j.dokterId);
      return { id: j.id, dokterId: j.dokterId, faskesId: j.faskesId, hari: j.hari, mulai: j.mulai, selesai: j.selesai, kuota: j.kuota, dokter: dok, poli: findById(db.poli, dok.poliId), faskes: findById(db.faskes, j.faskesId), janjiAktif: 1 };
    });
  },
  getFaskesAdminView: function (f) {
    var q = String((f && f.q) || '').trim().toLowerCase();
    return getDb().faskes.filter(function (x) {
      if (f && f.jenis && x.jenis !== f.jenis) return false;
      if (f && f.kabupaten && x.kabupaten !== f.kabupaten) return false;
      return !q || x.nama.toLowerCase().indexOf(q) !== -1;
    }).map(function (x) { return { id: x.id, nama: x.nama, jenis: x.jenis, kabupaten: x.kabupaten, jamLayanan: x.jamLayanan, poliIds: x.poliIds, jumlahJadwal: 3 }; });
  },
  createDokter: function (p) { return String(p.nama || '').trim() ? { ok: true } : { ok: false, errors: { nama: 'Nama dokter wajib diisi.' } }; },
  updateDokter: function (id, p) { return (p && p.nama !== undefined && !String(p.nama).trim()) ? { ok: false, errors: { nama: 'Nama dokter wajib diisi.' } } : { ok: true }; },
  deleteDokter: function () { return { ok: true }; },
  createJadwal: function (p) { return p.dokterId && p.faskesId ? { ok: true } : { ok: false, error: 'Lengkapi pilihan dokter dan faskes.' }; },
  updateJadwal: function (id, p) { return p.dokterId && p.faskesId ? { ok: true } : { ok: false, error: 'Lengkapi pilihan dokter dan faskes.' }; },
  deleteJadwal: function () { return { ok: true }; },
  createFaskes: function (p) { return String(p.nama || '').trim() ? { ok: true } : { ok: false, errors: { nama: 'Nama faskes wajib diisi.' } }; },
  updateFaskes: function (id, p) { return String(p.nama || '').trim() ? { ok: true } : { ok: false, errors: { nama: 'Nama faskes wajib diisi.' } }; },
  deleteFaskes: function () { return { ok: true }; },
  mine: { list: function () { return []; }, add: function () {}, sync: function () { return listJanjiView(); } },
  reset: function () { DEMO_DB = null; },
  consumeStorageWarning: function () { return ''; },
};
