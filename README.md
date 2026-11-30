# Vitalis — Portal Layanan Kesehatan Online (Tugas PBL)

> **Catatan Simulasi / Proyek Belajar:** Website ini adalah prototipe **front-end statis** yang dibuat untuk keperluan belajar dan **Final Project (PBL)** mata kuliah **Workshop Desain Web**, Politeknik Elektronika Negeri Surabaya (PENS). Fokus utamanya pada desain antarmuka (HTML, CSS, Bootstrap) dan alur pengguna; seluruh data contoh (2 faskes, 3 dokter, 6 jadwal, 2 janji demo, dan 3 artikel) bersifat **dummy/simulasi tampilan** tanpa backend maupun penyimpanan database permanen.

---

## Tentang Proyek

**Vitalis (*Sehat Lebih Dekat*)** mengangkat topik #15: **"Website Layanan Kesehatan Online Berbasis E-Government"** — simulasi portal pendaftaran berobat dan informasi layanan Puskesmas/RSUD untuk warga dan petugas.

- **Mahasiswa:** Hilman Nidal Hamzi (`3126600002`)
- **Kelas / Prodi:** 1 IT A — D4 Teknik Informatika, PENS (2026)
- **Mata Kuliah:** Workshop Desain Web

---

## Fitur Utama

### Sisi Pengguna (Warga)
- **Beranda (`index.html`):** Pencarian cepat faskes/poli/hari, daftar jadwal praktik terdekat, alur pendaftaran, dan cuplikan info kesehatan.
- **Jadwal Dokter (`pages/jadwal-dokter.html`):** Filter berdasarkan fasilitas kesehatan, poli, tanggal (hingga 14 hari ke depan), serta kata kunci dokter/spesialis.
- **Buat Janji (`pages/buat-janji.html`):** Alur bertahap 4 langkah (*Jadwal → Data Pasien → Periksa → Selesai*) dengan slot waktu interval 30 menit, validasi NIK (16 digit) & nomor HP (`08`/`+628`), dan penerbitan **Kartu Janji** (`VTL-YYMMDD-XXXX`) siap cetak.
- **Janji Saya (`pages/janji-saya.html`):** Daftar riwayat janji di perangkat ini, pencarian menggunakan kode janji + 4 digit akhir NIK, lihat Kartu Janji, serta pembatalan janji.
- **Info Kesehatan (`pages/informasi-kesehatan.html`):** Kumpulan artikel edukasi kesehatan dasar dengan filter kategori, pencarian, dan tampilan baca lengkap.

### Sisi Admin / Petugas (`pages/admin/login.html`)
> **Akun Demo Simulasi:** username `admin` · password `vitalis123`

- **Ringkasan (`dashboard.html`):** Ringkasan metrik operasional serta konfirmasi/tolak/selesai/batal antrean janji pasien.
- **Manajemen Dokter (`dokter.html`):** Tambah, ubah, aktif/nonaktifkan, dan hapus data dokter.
- **Manajemen Jadwal (`jadwal.html`):** Atur jadwal praktik (Senin–Sabtu), jam layanan, dan kuota harian.
- **Manajemen Fasilitas (`fasilitas.html`):** Kelola daftar Puskesmas/RSUD, kabupaten, jam operasional, dan poli tersedia.
- **Laporan Pasien (`laporan.html`):** Filter laporan janji berdasarkan tanggal, faskes, dan status, lengkap dengan mode cetak dan tombol **Reset data demo**.

---

## Teknologi yang Digunakan

- **HTML5 & CSS3** (variabel tema & komponen `vt-*`)
- **Bootstrap 5.3.9** & **Bootstrap Icons 1.13.2** (melalui CDN)
- **Vanilla JavaScript** dengan penyimpanan lokal `localStorage` & `sessionStorage`

---

## Struktur Direktori

```text
vitalis/
├── index.html
├── README.md
├── assets/
│   ├── css/
│   │   ├── app.css
│   │   ├── print.css
│   │   └── theme.css
│   └── js/
│       ├── data.js
│       ├── store.js
│       ├── ui.js
│       ├── admin/
│       │   ├── dashboard.js
│       │   ├── dokter.js
│       │   ├── fasilitas.js
│       │   ├── guard.js
│       │   ├── jadwal.js
│       │   ├── laporan.js
│       │   ├── login.js
│       │   └── shell.js
│       └── pages/
│           ├── beranda.js
│           ├── buat-janji.js
│           ├── info.js
│           ├── jadwal.js
│           └── janji-saya.js
└── pages/
    ├── buat-janji.html
    ├── informasi-kesehatan.html
    ├── jadwal-dokter.html
    ├── janji-saya.html
    └── admin/
        ├── dashboard.html
        ├── dokter.html
        ├── fasilitas.html
        ├── jadwal.html
        ├── laporan.html
        └── login.html
```

---

## Cara Menjalankan & Hosting ke GitHub Pages

1. **Jalankan lokal:** buka `index.html` menggunakan **Live Server** (VS Code) atau server statis apa pun.
2. **Upload ke GitHub untuk hosting gratis (GitHub Pages):**
   - Buat repositori baru di GitHub.
   - Upload seluruh isi folder `vitalis/` ini ke root repositori (`index.html`, `README.md`, `assets/`, dan `pages/` berada langsung di folder paling atas repo).
   - Buka **Settings → Pages** di repositori GitHub tersebut.
   - Pada bagian **Build and deployment**, pilih **Deploy from a branch** → pilih branch `main` dan folder `/ (root)` → klik **Save**.
   - Tunggu 1–2 menit hingga tautan `https://<username>.github.io/<nama-repo>/` aktif.
