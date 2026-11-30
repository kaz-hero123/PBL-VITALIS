// data.js — Data awal (seed) simulasi portal Vitalis untuk kebutuhan demo PBL

var ADMIN_DEMO = { username: 'admin', password: 'vitalis123' };

var POLI_SEED = [
  { id: 'poli-umum',  nama: 'Poli Umum' },
  { id: 'poli-anak',  nama: 'Poli Anak' },
  { id: 'poli-gigi',  nama: 'Poli Gigi' },
  { id: 'poli-kia',   nama: 'Poli KIA' },
  { id: 'poli-dalam', nama: 'Poli Penyakit Dalam' },
  { id: 'poli-mata',  nama: 'Poli Mata' },
];

var FASKES_SEED = [
  { id: 'faskes-anwar',     nama: 'RSUD Dr. H. Moh. Anwar Sumenep', jenis: 'RSUD',      kabupaten: 'Sumenep',   jamLayanan: '07:30–14:00', poliIds: ['poli-umum', 'poli-anak', 'poli-gigi', 'poli-kia', 'poli-dalam', 'poli-mata'] },
  { id: 'faskes-noer',      nama: 'RSUD Mohammad Noer Pamekasan',    jenis: 'RSUD',      kabupaten: 'Pamekasan', jamLayanan: '07:30–14:00', poliIds: ['poli-umum', 'poli-anak', 'poli-gigi', 'poli-dalam', 'poli-mata'] },
  { id: 'faskes-kalianget', nama: 'Puskesmas Kalianget',             jenis: 'Puskesmas', kabupaten: 'Sumenep',   jamLayanan: '07:30–13:30', poliIds: ['poli-umum', 'poli-anak', 'poli-gigi', 'poli-kia'] },
  { id: 'faskes-bangkalan', nama: 'Puskesmas Bangkalan Kota',        jenis: 'Puskesmas', kabupaten: 'Bangkalan', jamLayanan: '07:30–13:30', poliIds: ['poli-umum', 'poli-anak', 'poli-gigi', 'poli-kia'] },
];

var DOKTER_SEED = [
  { id: 'dokter-1',  nama: 'dr. Arif Sulistyo',   spesialis: 'Spesialis Anak',           poliId: 'poli-anak',  aktif: true },
  { id: 'dokter-2',  nama: 'dr. Ratih Permata',   spesialis: 'Dokter Umum',              poliId: 'poli-umum',  aktif: true },
  { id: 'dokter-3',  nama: 'drg. Hendra Wijaya',  spesialis: 'Dokter Gigi',              poliId: 'poli-gigi',  aktif: true },
  { id: 'dokter-4',  nama: 'dr. Nurul Fatimah',   spesialis: 'Spesialis Kandungan',      poliId: 'poli-kia',   aktif: true },
  { id: 'dokter-5',  nama: 'dr. Budi Santosa',    spesialis: 'Spesialis Penyakit Dalam', poliId: 'poli-dalam', aktif: true },
  { id: 'dokter-6',  nama: 'dr. Siti Aminah',     spesialis: 'Dokter Umum',              poliId: 'poli-umum',  aktif: true },
  { id: 'dokter-7',  nama: 'dr. Fajar Maulana',   spesialis: 'Spesialis Mata',           poliId: 'poli-mata',  aktif: true },
  { id: 'dokter-8',  nama: 'drg. Dewi Anggraini', spesialis: 'Dokter Gigi',              poliId: 'poli-gigi',  aktif: true },
  { id: 'dokter-9',  nama: 'dr. Rahmat Hidayat',  spesialis: 'Spesialis Anak',           poliId: 'poli-anak',  aktif: true },
  { id: 'dokter-10', nama: 'dr. Lestari Wahyuni', spesialis: 'Spesialis Penyakit Dalam', poliId: 'poli-dalam', aktif: true },
];

var JADWAL_SEED = [
  { id: 'jadwal-1',  dokterId: 'dokter-1',  faskesId: 'faskes-anwar',     hari: 1, mulai: '08:00', selesai: '12:00', kuota: 20 },
  { id: 'jadwal-2',  dokterId: 'dokter-2',  faskesId: 'faskes-kalianget', hari: 1, mulai: '07:30', selesai: '12:00', kuota: 25 },
  { id: 'jadwal-3',  dokterId: 'dokter-3',  faskesId: 'faskes-noer',      hari: 1, mulai: '09:00', selesai: '13:00', kuota: 15 },
  { id: 'jadwal-4',  dokterId: 'dokter-4',  faskesId: 'faskes-bangkalan', hari: 2, mulai: '08:00', selesai: '12:00', kuota: 20 },
  { id: 'jadwal-5',  dokterId: 'dokter-5',  faskesId: 'faskes-anwar',     hari: 2, mulai: '08:30', selesai: '13:00', kuota: 18 },
  { id: 'jadwal-6',  dokterId: 'dokter-6',  faskesId: 'faskes-bangkalan', hari: 2, mulai: '07:30', selesai: '12:30', kuota: 25 },
  { id: 'jadwal-7',  dokterId: 'dokter-7',  faskesId: 'faskes-noer',      hari: 3, mulai: '08:00', selesai: '12:00', kuota: 16 },
  { id: 'jadwal-8',  dokterId: 'dokter-8',  faskesId: 'faskes-kalianget', hari: 3, mulai: '08:30', selesai: '12:30', kuota: 12 },
  { id: 'jadwal-9',  dokterId: 'dokter-9',  faskesId: 'faskes-noer',      hari: 3, mulai: '09:00', selesai: '13:00', kuota: 20 },
  { id: 'jadwal-10', dokterId: 'dokter-1',  faskesId: 'faskes-anwar',     hari: 4, mulai: '08:00', selesai: '12:00', kuota: 20 },
  { id: 'jadwal-11', dokterId: 'dokter-10', faskesId: 'faskes-noer',      hari: 4, mulai: '08:30', selesai: '13:00', kuota: 15 },
  { id: 'jadwal-12', dokterId: 'dokter-2',  faskesId: 'faskes-kalianget', hari: 4, mulai: '07:30', selesai: '12:00', kuota: 25 },
  { id: 'jadwal-13', dokterId: 'dokter-4',  faskesId: 'faskes-anwar',     hari: 5, mulai: '08:00', selesai: '11:30', kuota: 18 },
  { id: 'jadwal-14', dokterId: 'dokter-6',  faskesId: 'faskes-bangkalan', hari: 5, mulai: '07:30', selesai: '11:30', kuota: 20 },
  { id: 'jadwal-15', dokterId: 'dokter-3',  faskesId: 'faskes-kalianget', hari: 6, mulai: '08:00', selesai: '12:00', kuota: 12 },
  { id: 'jadwal-16', dokterId: 'dokter-7',  faskesId: 'faskes-anwar',     hari: 6, mulai: '08:30', selesai: '12:30', kuota: 14 },
];

var ARTIKEL_SEED = [
  {
    id: 'artikel-1', kategori: 'Umum', bacaMenit: 3, sumber: 'Kementerian Kesehatan RI',
    judul: 'Cuci tangan pakai sabun enam langkah sebelum makan',
    ringkasan: 'Mencuci tangan dengan air mengalir dan sabun selama minimal 20 detik membantu memutus penularan kuman penyebab diare dan ISPA.',
    isi: [
      'Lakukan enam langkah cuci tangan secara berurutan: gosok telapak tangan, punggung tangan, sela jari, buku-buku jari, ibu jari secara memutar, serta ujung kuku.',
      'Waktu penting cuci tangan meliputi sebelum makan, sebelum menyiapkan makanan, setelah dari kamar mandi, dan setelah beraktivitas di luar rumah.',
    ],
  },
  {
    id: 'artikel-2', kategori: 'Anak', bacaMenit: 4, sumber: 'WHO',
    judul: 'Pentingnya ASI eksklusif selama enam bulan pertama',
    ringkasan: 'Air Susu Ibu memenuhi seluruh kebutuhan cairan dan zat gizi bayi hingga usia enam bulan sekaligus memperkuat daya tahan tubuh alami.',
    isi: [
      'Pada enam bulan pertama kehidupan, bayi cukup diberikan ASI saja tanpa tambahan air putih atau makanan pendamping karena antibodi alami ASI menjaga kesehatan bayi.',
      'Setelah usia enam bulan, lanjutkan ASI hingga dua tahun disertai makanan pendamping ASI yang bergizi seimbang sesuai usia.',
    ],
  },
  {
    id: 'artikel-3', kategori: 'Ibu hamil', bacaMenit: 4, sumber: 'Kementerian Kesehatan RI',
    judul: 'Pemeriksaan kehamilan rutin untuk memantau ibu dan janin',
    ringkasan: 'Kunjungan pemeriksaan kehamilan berkala di Puskesmas membantu memantau tekanan darah ibu, pertumbuhan janin, dan tanda bahaya.',
    isi: [
      'Ibu hamil dianjurkan memeriksakan kehamilan secara berkala sejak trimester pertama untuk memantau berat badan, tekanan darah, dan denyut jantung janin.',
      'Segera periksa ke fasilitas kesehatan apabila muncul perdarahan, sakit kepala hebat disertai pandangan kabur, atau berkurangnya gerak janin.',
    ],
  },
  {
    id: 'artikel-4', kategori: 'Gizi', bacaMenit: 3, sumber: 'Kementerian Kesehatan RI',
    judul: 'Mengatur porsi makan seimbang dengan panduan Isi Piringku',
    ringkasan: 'Separuh piring untuk sayur dan buah serta separuh lainnya untuk makanan pokok dan lauk pauk menjaga asupan gizi harian tetap seimbang.',
    isi: [
      'Panduan Isi Piringku membagi satu kali porsi makan menjadi setengah bagian sayur dan buah, serta setengah bagian makanan pokok dan lauk berprotein.',
      'Imbangi dengan membatasi gula, garam, serta lemak berlebih dan minum air putih sekitar delapan gelas per hari.',
    ],
  },
  {
    id: 'artikel-5', kategori: 'Penyakit', bacaMenit: 4, sumber: 'Kementerian Kesehatan RI',
    judul: 'Mencegah demam berdarah di rumah dengan gerakan 3M Plus',
    ringkasan: 'Menguras, menutup, dan mendaur ulang barang bekas yang menampung air menjadi langkah utama memutus perkembangbiakan nyamuk DBD.',
    isi: [
      'Terapkan gerakan 3M setiap pekan: kuras tempat penampungan air, tutup rapat wadah air bersih, serta daur ulang barang bekas penampung hujan.',
      'Lengkapi dengan memasang kawat kasa ventilasi, memakai kelambu saat tidur, dan menjaga pencahayaan rumah.',
    ],
  },
  {
    id: 'artikel-6', kategori: 'Penyakit', bacaMenit: 3, sumber: 'WHO',
    judul: 'Cek tekanan darah berkala untuk menjaga pembuluh darah',
    ringkasan: 'Tekanan darah tinggi sering tidak menimbulkan gejala awal sehingga pemeriksaan berkala membantu deteksi lebih cepat.',
    isi: [
      'Duduk tenang lima menit sebelum pengukuran tekanan darah di posyandu atau Puskesmas agar hasil pemeriksaan lebih akurat.',
      'Menjaga berat badan ideal, mengurangi makanan tinggi garam, rutin bergerak, dan mengelola stres membantu menjaga tekanan darah stabil.',
    ],
  },
  {
    id: 'artikel-7', kategori: 'Anak', bacaMenit: 4, sumber: 'Kementerian Kesehatan RI',
    judul: 'Jadwal imunisasi dasar lengkap untuk melindungi anak',
    ringkasan: 'Imunisasi dasar membantu tubuh anak membangun kekebalan terhadap penyakit menular berbahaya sejak dini.',
    isi: [
      'Imunisasi dasar diberikan bertahap melalui posyandu, Puskesmas, atau rumah sakit. Selalu bawa buku KIA agar petugas mudah mencatat jadwal berikutnya.',
      'Apabila anak mengalami demam ringan setelah imunisasi, pantau kondisi anak dan ikuti arahan petugas kesehatan.',
    ],
  },
  {
    id: 'artikel-8', kategori: 'Gaya hidup', bacaMenit: 3, sumber: 'WHO',
    judul: 'Aktivitas fisik 30 menit setiap hari untuk menjaga kebugaran',
    ringkasan: 'Jalan cepat, bersepeda santai, atau peregangan ringan selama 30 menit sehari membantu menjaga kebugaran jantung dan kualitas tidur.',
    isi: [
      'Aktivitas fisik rutin minimal 30 menit sehari tidak harus berat; jalan kaki di pagi atau sore hari sudah memberi manfaat nyata bagi tubuh.',
      'Bagi yang banyak duduk saat bekerja, lakukan peregangan ringan setiap satu hingga dua jam agar otot tidak kaku.',
    ],
  },
];

var PASIEN_CONTOH = [
  { nama: 'Ahmad Fauzi',       nik: '3529011204910001', hp: '081234560101', jenis: 'BPJS', keluhan: 'Demam dan batuk sejak dua hari lalu', status: 'menunggu',      alasan: '' },
  { nama: 'Siti Maisarah',     nik: '3529024506940002', hp: '085233440202', jenis: 'Umum', keluhan: 'Kontrol rutin kesehatan anak',        status: 'terkonfirmasi', alasan: '' },
  { nama: 'Moh. Zainal',       nik: '3528031807850003', hp: '081331220303', jenis: 'BPJS', keluhan: 'Sakit gigi geraham kanan bawah',      status: 'menunggu',      alasan: '' },
  { nama: 'Halimatus Sadiyah', nik: '3526046109960004', hp: '087851230404', jenis: 'BPJS', keluhan: 'Pemeriksaan kehamilan trimester dua', status: 'selesai',       alasan: '' },
  { nama: 'Slamet Riyadi',     nik: '3529050503780005', hp: '081934560505', jenis: 'Umum', keluhan: 'Kontrol tekanan darah bulanan',       status: 'terkonfirmasi', alasan: '' },
  { nama: 'Rukmini Wati',      nik: '3526065411890006', hp: '082141110606', jenis: 'BPJS', keluhan: 'Pusing dan lemas sejak kemarin',      status: 'dibatalkan',    alasan: 'Dialihkan atas permintaan pasien' },
  { nama: 'Hendra Kusuma',     nik: '3528072208920007', hp: '085730220707', jenis: 'Umum', keluhan: 'Mata terasa perih dan berair',        status: 'menunggu',      alasan: '' },
  { nama: 'Maimunah',          nik: '3529086601870008', hp: '081252330808', jenis: 'BPJS', keluhan: 'Tambal gigi yang berlubang',          status: 'terkonfirmasi', alasan: '' },
];

function dataClone(x) { return JSON.parse(JSON.stringify(x)); }

function dataToYMD(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function dataTambahMenit(hhmm, mnt) {
  var p = hhmm.split(':');
  var total = parseInt(p[0], 10) * 60 + parseInt(p[1], 10) + mnt;
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}

function createSeed(nowDate) {
  var base = nowDate instanceof Date ? nowDate : new Date();
  var d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);

  var hariPraktik = [];
  while (hariPraktik.length < 4) {
    if (d.getDay() !== 0) hariPraktik.push({ ymd: dataToYMD(d), hari: d.getDay() });
    d.setDate(d.getDate() + 1);
  }

  var jadwal = dataClone(JADWAL_SEED);
  var janji = [];
  for (var i = 0; i < PASIEN_CONTOH.length; i++) {
    var info = hariPraktik[Math.floor(i / 2)];
    var cocok = jadwal.filter(function (j) { return j.hari === info.hari; });
    var jad = cocok[i % cocok.length];
    var p = PASIEN_CONTOH[i];
    janji.push({
      id: 'janji-seed-' + (i + 1),
      kode: 'VTL-' + info.ymd.replace(/-/g, '').slice(2) + '-' + String(1000 + (i + 1) * 137).slice(-4),
      jadwalId: jad.id,
      tanggal: info.ymd,
      jam: dataTambahMenit(jad.mulai, (i % 2) * 30),
      pasien: { nama: p.nama, nik: p.nik, hp: p.hp, jenis: p.jenis },
      keluhan: p.keluhan,
      status: p.status,
      alasan: p.alasan,
      dibuat: new Date(base.getTime() - (8 - i) * 3600000).toISOString(),
    });
  }

  // Jadikan 1 jadwal di hari terdekat penuh (kuota 3) untuk demo tampilan kuota habis
  var hari0 = hariPraktik[0];
  var jadwalHari0 = jadwal.filter(function (j) { return j.hari === hari0.hari; });
  var penuhJad = jadwalHari0[jadwalHari0.length - 1];
  if (penuhJad) {
    penuhJad.kuota = 3;
    for (var k = 0; k < 3; k++) {
      var pc = PASIEN_CONTOH[(k + 2) % PASIEN_CONTOH.length];
      janji.push({
        id: 'janji-seed-10' + k,
        kode: 'VTL-' + hari0.ymd.replace(/-/g, '').slice(2) + '-' + (2100 + k),
        jadwalId: penuhJad.id,
        tanggal: hari0.ymd,
        jam: dataTambahMenit(penuhJad.mulai, k * 30),
        pasien: { nama: pc.nama, nik: '352999010190000' + (k + 1), hp: pc.hp, jenis: pc.jenis },
        keluhan: pc.keluhan,
        status: k === 0 ? 'terkonfirmasi' : 'menunggu',
        alasan: '',
        dibuat: new Date(base.getTime() - (k + 1) * 1800000).toISOString(),
      });
    }
  }

  return {
    poli: dataClone(POLI_SEED),
    faskes: dataClone(FASKES_SEED),
    dokter: dataClone(DOKTER_SEED),
    jadwal: jadwal,
    janji: janji,
    artikel: dataClone(ARTIKEL_SEED),
  };
}

window.VITALIS_DATA = { ADMIN_DEMO: ADMIN_DEMO, createSeed: createSeed };
