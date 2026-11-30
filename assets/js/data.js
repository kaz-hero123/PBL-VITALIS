// data.js — Data dummy ringkas simulasi tampilan portal Vitalis

var ADMIN_DEMO = { username: 'admin', password: 'vitalis123' };

var POLI_SEED = [
  { id: 'poli-umum', nama: 'Poli Umum' },
  { id: 'poli-anak', nama: 'Poli Anak' },
  { id: 'poli-gigi', nama: 'Poli Gigi' },
];

var FASKES_SEED = [
  { id: 'faskes-anwar',     nama: 'RSUD Dr. H. Moh. Anwar Sumenep', jenis: 'RSUD',      kabupaten: 'Sumenep', jamLayanan: '07:30–14:00', poliIds: ['poli-umum', 'poli-anak', 'poli-gigi'] },
  { id: 'faskes-kalianget', nama: 'Puskesmas Kalianget',             jenis: 'Puskesmas', kabupaten: 'Sumenep', jamLayanan: '07:30–13:30', poliIds: ['poli-umum', 'poli-anak', 'poli-gigi'] },
];

var DOKTER_SEED = [
  { id: 'dokter-1', nama: 'dr. Ratih Permata',  spesialis: 'Dokter Umum',    poliId: 'poli-umum', aktif: true },
  { id: 'dokter-2', nama: 'dr. Arif Sulistyo',  spesialis: 'Spesialis Anak', poliId: 'poli-anak', aktif: true },
  { id: 'dokter-3', nama: 'drg. Hendra Wijaya', spesialis: 'Dokter Gigi',    poliId: 'poli-gigi', aktif: true },
];

var JADWAL_SEED = [
  { id: 'jadwal-1', dokterId: 'dokter-1', faskesId: 'faskes-kalianget', hari: 1, mulai: '08:00', selesai: '12:00', kuota: 20 },
  { id: 'jadwal-2', dokterId: 'dokter-2', faskesId: 'faskes-anwar',     hari: 2, mulai: '08:00', selesai: '12:00', kuota: 15 },
  { id: 'jadwal-3', dokterId: 'dokter-3', faskesId: 'faskes-kalianget', hari: 3, mulai: '08:30', selesai: '12:30', kuota: 12 },
  { id: 'jadwal-4', dokterId: 'dokter-1', faskesId: 'faskes-anwar',     hari: 4, mulai: '08:00', selesai: '12:00', kuota: 20 },
  { id: 'jadwal-5', dokterId: 'dokter-2', faskesId: 'faskes-kalianget', hari: 5, mulai: '07:30', selesai: '11:30', kuota: 15 },
  { id: 'jadwal-6', dokterId: 'dokter-3', faskesId: 'faskes-anwar',     hari: 6, mulai: '08:00', selesai: '12:00', kuota: 12 },
];

var ARTIKEL_SEED = [
  {
    id: 'artikel-1', kategori: 'Umum', bacaMenit: 3, sumber: 'Kementerian Kesehatan RI',
    judul: 'Cuci tangan pakai sabun enam langkah sebelum makan',
    ringkasan: 'Mencuci tangan dengan air mengalir dan sabun selama 20 detik membantu mencegah penularan kuman penyebab diare dan ISPA.',
    isi: [
      'Lakukan enam langkah cuci tangan secara berurutan: telapak tangan, punggung tangan, sela jari, buku jari, ibu jari, dan ujung kuku.',
      'Biasakan mencuci tangan sebelum makan, sebelum menyiapkan makanan, dan setelah beraktivitas di luar rumah.',
    ],
  },
  {
    id: 'artikel-2', kategori: 'Anak', bacaMenit: 4, sumber: 'WHO',
    judul: 'Pentingnya ASI eksklusif selama enam bulan pertama',
    ringkasan: 'Air Susu Ibu memenuhi kebutuhan gizi bayi hingga usia enam bulan sekaligus memperkuat daya tahan tubuh alami.',
    isi: [
      'Pada enam bulan pertama kehidupan, bayi cukup diberikan ASI saja tanpa tambahan air putih atau makanan lain.',
      'Setelah usia enam bulan, lanjutkan ASI hingga dua tahun disertai makanan pendamping ASI bergizi seimbang.',
    ],
  },
  {
    id: 'artikel-3', kategori: 'Gaya hidup', bacaMenit: 3, sumber: 'WHO',
    judul: 'Aktivitas fisik 30 menit setiap hari untuk menjaga kebugaran',
    ringkasan: 'Jalan cepat, bersepeda santai, atau peregangan ringan selama 30 menit sehari menjaga kebugaran jantung dan kualitas tidur.',
    isi: [
      'Aktivitas fisik rutin minimal 30 menit sehari tidak harus olahraga berat; jalan kaki pagi atau sore sudah sangat bermanfaat.',
      'Jika banyak bekerja sambil duduk, lakukan peregangan ringan setiap satu hingga dua jam agar otot tidak kaku.',
    ],
  },
];

function createSeed(nowDate) {
  var d = nowDate instanceof Date ? new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()) : new Date();
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  var tgl1 = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  var d2 = new Date(d); d2.setDate(d2.getDate() + (d2.getDay() === 6 ? 2 : 1));
  var tgl2 = d2.getFullYear() + '-' + String(d2.getMonth() + 1).padStart(2, '0') + '-' + String(d2.getDate()).padStart(2, '0');

  var jad1 = JADWAL_SEED.filter(function (j) { return j.hari === d.getDay(); })[0] || JADWAL_SEED[0];
  var jad2 = JADWAL_SEED.filter(function (j) { return j.hari === d2.getDay(); })[0] || JADWAL_SEED[1];

  return {
    poli: POLI_SEED.slice(),
    faskes: FASKES_SEED.slice(),
    dokter: DOKTER_SEED.slice(),
    jadwal: JADWAL_SEED.slice(),
    artikel: ARTIKEL_SEED.slice(),
    janji: [
      { id: 'janji-1', kode: 'VTL-' + tgl1.replace(/-/g, '').slice(2) + '-1001', jadwalId: jad1.id, tanggal: tgl1, jam: '08:30', pasien: { nama: 'Ahmad Fauzi', nik: '3529011204910001', hp: '081234560101', jenis: 'BPJS' }, keluhan: 'Demam dan batuk sejak dua hari', status: 'menunggu', alasan: '' },
      { id: 'janji-2', kode: 'VTL-' + tgl2.replace(/-/g, '').slice(2) + '-1002', jadwalId: jad2.id, tanggal: tgl2, jam: '09:00', pasien: { nama: 'Siti Maisarah', nik: '3529024506940002', hp: '085233440202', jenis: 'Umum' }, keluhan: 'Kontrol rutin kesehatan anak', status: 'terkonfirmasi', alasan: '' },
    ],
  };
}

window.VITALIS_DATA = { ADMIN_DEMO: ADMIN_DEMO, createSeed: createSeed };
