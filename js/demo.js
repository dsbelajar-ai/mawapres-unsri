/**
 * js/demo.js — Adaptor Demo / Pratinjau Lokal (dimuat HANYA bila CONFIG.USE_MOCK === true).
 * Meniru kontrak penuh backend GAS (batch, _sesudah, ms, v, cached, RBAC, R1-R5, WA CRM, Doc Engine).
 */
(function () {
  var PRODI_SAMPLE = [
    { id: 'REF-001', fakultas: 'Fakultas Ilmu Komputer', singkatan: 'FASILKOM', prodi: 'Teknik Informatika', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-002', fakultas: 'Fakultas Ilmu Komputer', singkatan: 'FASILKOM', prodi: 'Sistem Informasi', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-003', fakultas: 'Fakultas Ilmu Komputer', singkatan: 'FASILKOM', prodi: 'Sistem Komputer', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-004', fakultas: 'Fakultas Teknik', singkatan: 'FT', prodi: 'Teknik Elektro', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-005', fakultas: 'Fakultas Teknik', singkatan: 'FT', prodi: 'Teknik Sipil', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-006', fakultas: 'Fakultas Teknik', singkatan: 'FT', prodi: 'Teknik Kimia', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-007', fakultas: 'Fakultas Ekonomi', singkatan: 'EKONOMI', prodi: 'Manajemen', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-008', fakultas: 'Fakultas Ekonomi', singkatan: 'EKONOMI', prodi: 'Akuntansi', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-009', fakultas: 'Fakultas Kedokteran', singkatan: 'FK', prodi: 'Pendidikan Dokter', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-010', fakultas: 'Fakultas Keguruan dan Ilmu Pendidikan', singkatan: 'FKIP', prodi: 'Pendidikan Matematika', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-011', fakultas: 'Fakultas Hukum', singkatan: 'FH', prodi: 'Ilmu Hukum', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-012', fakultas: 'Fakultas Pertanian', singkatan: 'FP', prodi: 'Agribisnis', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-013', fakultas: 'Fakultas Matematika dan Ilmu Pengetahuan Alam', singkatan: 'FMIPA', prodi: 'Farmasi', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-014', fakultas: 'Fakultas Ilmu Sosial dan Ilmu Politik', singkatan: 'FISIP', prodi: 'Ilmu Komunikasi', jenjang: 'S1', statusAktif: 'Aktif' },
    { id: 'REF-015', fakultas: 'Fakultas Kesehatan Masyarakat', singkatan: 'FKM', prodi: 'Gizi', jenjang: 'S1', statusAktif: 'Aktif' }
  ];

  var STORE = {
    referensi: PRODI_SAMPLE.slice(),
    bobot: [
      { id: 'B-INT-1', tingkat: 'Internasional', capaian: 'Juara 1', nilai: 100 },
      { id: 'B-INT-2', tingkat: 'Internasional', capaian: 'Juara 2', nilai: 85 },
      { id: 'B-NAS-1', tingkat: 'Nasional', capaian: 'Juara 1', nilai: 75 },
      { id: 'B-NAS-2', tingkat: 'Nasional', capaian: 'Juara 2', nilai: 60 },
      { id: 'B-NAS-3', tingkat: 'Nasional', capaian: 'Juara 3', nilai: 50 },
      { id: 'B-PRV-1', tingkat: 'Provinsi/Wilayah', capaian: 'Juara 1', nilai: 45 }
    ],
    pengguna: [
      { id: 'superadmin@unsri.ac.id', email: 'superadmin@unsri.ac.id', nama: 'Dr. Ahmad Fauzi, M.Si.', peran: 'Superadmin', statusAktif: 'Aktif' },
      { id: 'admin.kmh@unsri.ac.id', email: 'admin.kmh@unsri.ac.id', nama: 'Rina Kartika, S.E.', peran: 'Admin', statusAktif: 'Aktif' },
      { id: 'petugas1@unsri.ac.id', email: 'petugas1@unsri.ac.id', nama: 'Budi Santoso, S.Kom.', peran: 'Petugas', statusAktif: 'Aktif' }
    ],
    mahasiswa: [
      { id: '09021282227045', nim: '09021282227045', nama: 'Nadia Putri Rahmawati', email: 'nadia@student.unsri.ac.id', noWa: '081234567890', fakultas: 'Fakultas Ilmu Komputer', prodi: 'Teknik Informatika', angkatan: '2022', statusAkun: 'Aktif' },
      { id: '03041182227012', nim: '03041182227012', nama: 'Muhammad Rizky Pratama', email: 'rizky@student.unsri.ac.id', noWa: '082298765432', fakultas: 'Fakultas Teknik', prodi: 'Teknik Elektro', angkatan: '2022', statusAkun: 'Aktif' }
    ],
    pengajuan: [
      {
        id: 'PR-2026-A102F1', nimKetua: '09021282227045', jenisKeikutsertaan: 'Kelompok', noRegKeberangkatan: '104',
        namaKetua: 'Nadia Putri Rahmawati', prodiKetua: 'Teknik Informatika', fakultasKetua: 'Fakultas Ilmu Komputer', singkatanFakultas: 'FASILKOM',
        nikKetua: '1671015204040001', noHpKetua: '081234567890', dosenPembimbing: 'Dr. Deris Stiawan, M.T.', nidnPembimbing: '0012047802',
        kategoriKegiatan: 'Nasional', bentukLomba: 'Luring', kategoriLomba: 'Pilmapres', sumberDana: 'Kemendikbudristek',
        jumlahNegara: '< 5', jumlahPt: '> 10', judulLomba: 'Sistem Deteksi Dini Kebakaran Lahan Gambut Berbasis IoT & AI',
        namaKegiatan: 'GEMASTIK XIX Tahun 2026', namaPenyelenggara: 'Balai Pengembangan Talenta Indonesia (BPTI)',
        namaCabang: 'Piranti Cerdas & IoT', lokasiLomba: 'Universitas Indonesia, Depok', tahunKegiatan: '2026', triwulan: '2',
        jumlahPeserta: '120', capaianPrestasi: 'Juara 1', tanggalMulai: '14/05/2026', tanggalSelesai: '17/05/2026',
        noRekening: '1120009876543', namaRekening: 'NADIA PUTRI RAHMAWATI', bankMitra: 'Bank Mandiri',
        urlBerita: 'https://unsri.ac.id/berita/gemastik-2026', jenisSuratTugas: 'Rektor', jenisSk: 'SK Rektor', noSk: '0412/UN9/SK.KMH/2026',
        status: 'Final', catatanPetugas: 'Berkas lengkap dan terverifikasi.', tanggalDiajukan: '2026-05-20 09:15',
        statusFinal: 'Final', tanggalFinal: '2026-05-25 14:10'
      },
      {
        id: 'PR-2026-B204C9', nimKetua: '03041182227012', jenisKeikutsertaan: 'Individu', noRegKeberangkatan: '215',
        namaKetua: 'Muhammad Rizky Pratama', prodiKetua: 'Teknik Elektro', fakultasKetua: 'Fakultas Teknik', singkatanFakultas: 'FT',
        nikKetua: '1671021808030005', noHpKetua: '082298765432', dosenPembimbing: 'Ir. H. Zainuddin Nawawi, Ph.D.', nidnPembimbing: '0003035901',
        kategoriKegiatan: 'Internasional', bentukLomba: 'Hibrida', kategoriLomba: 'KTI', sumberDana: 'Unsri',
        jumlahNegara: '> 5', jumlahPt: '> 10', judulLomba: 'Optimasi Panel Surya Hibrida untuk Wilayah Pesisir Sumatera',
        namaKegiatan: 'ASEAN Youth Innovation Competition 2026', namaPenyelenggara: 'Universiti Teknologi Malaysia',
        namaCabang: 'Renewable Energy', lokasiLomba: 'Johor Bahru, Malaysia', tahunKegiatan: '2026', triwulan: '1',
        jumlahPeserta: '85', capaianPrestasi: 'Juara 2', tanggalMulai: '10/03/2026', tanggalSelesai: '12/03/2026',
        noRekening: '00987654321', namaRekening: 'MUHAMMAD RIZKY PRATAMA', bankMitra: 'BNI',
        urlBerita: 'https://unsri.ac.id/berita/asean-innovation', jenisSuratTugas: 'Rektor', jenisSk: 'SK Rektor', noSk: '0188/UN9/SK.KMH/2026',
        status: 'Final', catatanPetugas: 'Valid.', tanggalDiajukan: '2026-03-18 11:00',
        statusFinal: 'Final', tanggalFinal: '2026-03-22 10:30'
      },
      {
        id: 'PR-2026-C309E4', nimKetua: '09021282227045', jenisKeikutsertaan: 'Individu', noRegKeberangkatan: '308',
        namaKetua: 'Nadia Putri Rahmawati', prodiKetua: 'Teknik Informatika', fakultasKetua: 'Fakultas Ilmu Komputer', singkatanFakultas: 'FASILKOM',
        nikKetua: '1671015204040001', noHpKetua: '081234567890', dosenPembimbing: 'Dr. Deris Stiawan, M.T.', nidnPembimbing: '0012047802',
        kategoriKegiatan: 'Nasional', bentukLomba: 'Daring', kategoriLomba: 'Essay', sumberDana: 'Unsri',
        jumlahNegara: '< 5', jumlahPt: '> 10', judulLomba: 'Transformasi Digital UMKM Palembang Berbasis PWA',
        namaKegiatan: 'Lomba Esai Nasional Sriwijaya TechFest 2026', namaPenyelenggara: 'HIMTI Unsri',
        namaCabang: 'Esai Ilmiah', lokasiLomba: 'Palembang', tahunKegiatan: '2026', triwulan: '3',
        jumlahPeserta: '64', capaianPrestasi: 'Juara 1', tanggalMulai: '05/08/2026', tanggalSelesai: '07/08/2026',
        noRekening: '1120009876543', namaRekening: 'NADIA PUTRI RAHMAWATI', bankMitra: 'Bank Mandiri',
        urlBerita: 'https://unsri.ac.id/techfest', jenisSuratTugas: 'Dekan', jenisSk: 'SK Dekan', noSk: '098/UN9.FASILKOM/2026',
        status: 'Diajukan', catatanPetugas: '', tanggalDiajukan: '2026-08-12 08:40', statusFinal: '', tanggalFinal: ''
      },
      {
        id: 'PR-2026-D412A7', nimKetua: '01011182227088', jenisKeikutsertaan: 'Kelompok', noRegKeberangkatan: '119',
        namaKetua: 'Alya Salsabila', prodiKetua: 'Manajemen', fakultasKetua: 'Fakultas Ekonomi', singkatanFakultas: 'EKONOMI',
        nikKetua: '1671054102040003', noHpKetua: '085211223344', dosenPembimbing: 'Prof. Dr. Mohamad Adam, S.E., M.E.', nidnPembimbing: '0024066701',
        kategoriKegiatan: 'Nasional', bentukLomba: 'Luring', kategoriLomba: 'P2MW', sumberDana: 'Kemendikbudristek',
        jumlahNegara: '< 5', jumlahPt: '> 10', judulLomba: 'Kopi Robusta Semendo Kemasan Ramah Lingkungan',
        namaKegiatan: 'KMI Expo XVII Tahun 2026', namaPenyelenggara: 'Belmawa Kemendiktisaintek',
        namaCabang: 'Makanan dan Minuman', lokasiLomba: 'Universitas Airlangga, Surabaya', tahunKegiatan: '2026', triwulan: '3',
        jumlahPeserta: '210', capaianPrestasi: 'Juara 3', tanggalMulai: '20/09/2026', tanggalSelesai: '23/09/2026',
        noRekening: '7001234567', namaRekening: 'ALYA SALSABILA', bankMitra: 'BSI',
        urlBerita: 'https://unsri.ac.id/berita/kmi-expo-2026', jenisSuratTugas: 'Rektor', jenisSk: 'SK Rektor', noSk: '0612/UN9/SK.KMH/2026',
        status: 'Final', catatanPetugas: 'Lengkap.', tanggalDiajukan: '2026-09-28 13:20', statusFinal: 'Final', tanggalFinal: '2026-10-02 09:00'
      },
      {
        id: 'PR-2026-E519B2', nimKetua: '09021282227045', jenisKeikutsertaan: 'Individu', noRegKeberangkatan: '412',
        namaKetua: 'Nadia Putri Rahmawati', prodiKetua: 'Teknik Informatika', fakultasKetua: 'Fakultas Ilmu Komputer', singkatanFakultas: 'FASILKOM',
        nikKetua: '1671015204040001', noHpKetua: '081234567890', dosenPembimbing: 'Dr. Deris Stiawan, M.T.', nidnPembimbing: '0012047802',
        kategoriKegiatan: 'Provinsi/Wilayah', bentukLomba: 'Luring', kategoriLomba: 'Debat', sumberDana: 'Unsri',
        jumlahNegara: '< 5', jumlahPt: '< 10', judulLomba: 'Etika Kecerdasan Buatan di Pendidikan Tinggi',
        namaKegiatan: 'Kompetisi Debat Mahasiswa Sumatera Selatan 2026', namaPenyelenggara: 'LLDIKTI Wilayah II',
        namaCabang: 'Debat Bahasa Indonesia', lokasiLomba: 'Palembang', tahunKegiatan: '2026', triwulan: '2',
        jumlahPeserta: '32', capaianPrestasi: 'Juara 1', tanggalMulai: '11/04/2026', tanggalSelesai: '12/04/2026',
        noRekening: '1120009876543', namaRekening: 'NADIA PUTRI RAHMAWATI', bankMitra: 'Bank Mandiri',
        urlBerita: '', jenisSuratTugas: 'Dekan', jenisSk: 'SK Dekan', noSk: '',
        status: 'Perlu Perbaikan', catatanPetugas: 'Mohon unggah ulang Surat Tugas Dekan dalam format PDF yang terbaca jelas.', tanggalDiajukan: '2026-04-15 10:00', statusFinal: '', tanggalFinal: ''
      }
    ],
    gantiHp: [
      { id: 'GHP-DEMO01', nim: '03041182227012', nama: 'Muhammad Rizky Pratama', noWaLama: '082298765432', noWaBaru: '081377889900', alasan: 'Nomor lama hilang bersama ponsel.', status: 'Menunggu', dibuatPada: '2026-11-28 09:20' }
    ],
    crm: [
      { id: 'KTK-001', nama: 'Nadia Putri Rahmawati', email: 'nadia@student.unsri.ac.id', noWa: '081234567890', segmen: 'Mahasiswa', tag: 'FASILKOM', statusWa: 'Terdaftar', optOut: 'TIDAK', catatan: 'Juara 1 GEMASTIK', info: '09021282227045 | Teknik Informatika' },
      { id: 'KTK-002', nama: 'Muhammad Rizky Pratama', email: 'rizky@student.unsri.ac.id', noWa: '082298765432', segmen: 'Mahasiswa', tag: 'FT', statusWa: 'Terdaftar', optOut: 'TIDAK', catatan: '', info: '03041182227012 | Teknik Elektro' }
    ],
    antrean: [
      { id: 'ANT-001', kanal: 'WA', tujuan: '6281234567890', namaPenerima: 'Nadia Putri Rahmawati', event: 'STATUS_FINAL', status: 'Terkirim', dibuatPada: '2026-05-25 14:10', dikirimPada: '2026-05-25 14:11' }
    ],
    blast: [],
    templates: [
      { id: 'TPL-001', kode: 'SK-MAPRES', nama: 'Surat Keterangan Mahasiswa Berprestasi', engine: 'docs', fileId: 'demo-doc-id', bidang: JSON.stringify([{ kunci: 'NAMA_MAHASISWA', label: 'Nama Mahasiswa', tipe: 'text' }, { kunci: 'NIM', label: 'NIM', tipe: 'text' }, { kunci: 'PRESTASI', label: 'Capaian Prestasi', tipe: 'text' }]), versi: 1, aktif: 'Aktif' }
    ],
    dokumen: [
      { id: 'DOC-001', templateId: 'TPL-001', namaTemplate: 'Surat Keterangan Mahasiswa Berprestasi', nomor: '001/SK-MAPRES/UN9.KMH/XII/2026', status: 'TERBIT', kodeVerifikasi: 'UNSRI2026MAPRES0001A', terbit: '2026-12-01 10:00', berkasUrl: '#' }
    ],
    logs: [
      { id: 'LOG-001', waktu: '2026-12-09 09:00', pelaku: 'admin.kmh@unsri.ac.id', aksi: 'TETAPKAN_FINAL', target: 'PR-2026-A102F1', keterangan: '"Final — Lengkap"' }
    ],
    pengaturan: [
      { id: 'NAMA_INSTITUSI', nilai: 'Universitas Sriwijaya', keterangan: 'Nama resmi instansi' },
      { id: 'APP_URL', nilai: 'https://unsri.github.io/portal-mawapres', keterangan: 'URL frontend GitHub Pages' },
      { id: 'PANDUAN_REG_URL', nilai: 'https://bit.ly/registermapres2026', keterangan: 'Panduan Nomor Registrasi' },
      { id: 'TAHUN_AKTIF', nilai: '2026', keterangan: 'Tahun aktif' },
      { id: 'NOTIF_WA_AKTIF', nilai: 'YA', keterangan: 'Saklar WA Fonnte' },
      { id: 'NOTIF_EMAIL_AKTIF', nilai: 'YA', keterangan: 'Saklar Email cadangan' }
    ]
  };

  function sanitasi(p) {
    return {
      id: p.id, jenisKeikutsertaan: p.jenisKeikutsertaan, nimKetua: p.nimKetua, namaKetua: p.namaKetua,
      prodiKetua: p.prodiKetua, fakultasKetua: p.fakultasKetua, singkatanFakultas: p.singkatanFakultas,
      dosenPembimbing: p.dosenPembimbing, kategoriKegiatan: p.kategoriKegiatan, bentukLomba: p.bentukLomba,
      kategoriLomba: p.kategoriLomba, sumberDana: p.sumberDana, judulLomba: p.judulLomba, namaKegiatan: p.namaKegiatan,
      namaPenyelenggara: p.namaPenyelenggara, lokasiLomba: p.lokasiLomba, tahunKegiatan: p.tahunKegiatan,
      triwulan: p.triwulan, capaianPrestasi: p.capaianPrestasi, tanggalMulai: p.tanggalMulai, tanggalSelesai: p.tanggalSelesai,
      urlBerita: p.urlBerita, noSk: p.noSk, statusFinal: p.statusFinal, tanggalFinal: p.tanggalFinal
    };
  }

  function decodeUser(token) {
    if (!token) return null;
    try { return JSON.parse(atob(token.split('.')[1] || '')); } catch (e) { return null; }
  }
  function makeToken(u) { return 'demo.' + btoa(JSON.stringify(u)) + '.sig'; }

  function menu(role) {
    if (role === 'Mahasiswa') {
      return [
        { id: 'mhs-beranda', label: 'Beranda', ikon: 'home' },
        { id: 'mhs-ajukan', label: 'Ajukan Prestasi', ikon: 'plus' },
        { id: 'mhs-riwayat', label: 'Riwayat', ikon: 'list' },
        { id: 'publik', label: 'Data Publik', ikon: 'award' },
        { id: 'mhs-profil', label: 'Profil & HP', ikon: 'user' }
      ];
    }
    var m = [
      { id: 'admin-dasbor', label: 'Dasbor', ikon: 'dashboard' },
      { id: 'admin-verifikasi', label: 'Verifikasi Berkas', ikon: 'check' },
      { id: 'admin-rekap', label: 'Rekap & Laporan', ikon: 'chart' },
      { id: 'publik', label: 'Portal Publik', ikon: 'award' }
    ];
    if (role === 'Admin' || role === 'Superadmin') {
      m.push({ id: 'admin-gantihp', label: 'Ganti No. HP', ikon: 'phone' });
      m.push({ id: 'admin-referensi', label: 'Prodi & Bobot', ikon: 'book' });
      m.push({ id: 'admin-notif', label: 'Notif WA & CRM', ikon: 'message' });
      m.push({ id: 'admin-dokumen', label: 'Mesin Surat', ikon: 'file' });
    }
    if (role === 'Superadmin') {
      m.push({ id: 'admin-pengguna', label: 'Pengguna Staf', ikon: 'users' });
      m.push({ id: 'admin-migrasi', label: 'Migrasi Data', ikon: 'database' });
      m.push({ id: 'admin-pengaturan', label: 'Pengaturan & API', ikon: 'settings' });
      m.push({ id: 'admin-log', label: 'Log Aktivitas', ikon: 'shield' });
    }
    return m;
  }

  function execOne(action, p, token) {
    p = p || {};
    var u = decodeUser(token);
    if (action === 'auth.config') {
      return { ok: true, data: { appName: 'Portal Mahasiswa Berprestasi Unsri', institusi: 'Universitas Sriwijaya', googleClientId: '', panduanRegUrl: 'https://bit.ly/registermapres2026', tahunAktif: '2026', referensi: STORE.referensi } };
    }
    if (action === 'public.stats') {
      var finals = STORE.pengajuan.filter(function (x) { return x.statusFinal === 'Final'; });
      var pf = {}, pt = { 'Internasional': 0, 'Nasional': 0, 'Provinsi/Wilayah': 0 }, tw = { 1: 0, 2: 0, 3: 0, 4: 0 }, mu = {};
      finals.forEach(function (r) { pf[r.singkatanFakultas] = (pf[r.singkatanFakultas] || 0) + 1; pt[r.kategoriKegiatan] = (pt[r.kategoriKegiatan] || 0) + 1; tw[r.triwulan] = (tw[r.triwulan] || 0) + 1; mu[r.nimKetua] = 1; });
      return { ok: true, data: { totalFinal: finals.length, totalMahasiswaUnik: Object.keys(mu).length, perFakultas: pf, perTingkat: pt, perTriwulan: tw, terbaru: finals.slice().reverse().map(sanitasi) } };
    }
    if (action === 'public.list') {
      var q = String(p.q || '').toLowerCase();
      var items = STORE.pengajuan.filter(function (r) {
        if (r.statusFinal !== 'Final') return false;
        if (p.fakultas && r.singkatanFakultas !== p.fakultas) return false;
        if (p.tingkat && r.kategoriKegiatan !== p.tingkat) return false;
        if (q && (r.namaKetua + ' ' + r.judulLomba + ' ' + r.namaKegiatan + ' ' + r.nimKetua).toLowerCase().indexOf(q) === -1) return false;
        return true;
      }).map(sanitasi);
      return { ok: true, data: { total: items.length, items: items } };
    }
    if (action === 'auth.mintaOtp' || action === 'auth.daftarMahasiswa') {
      return { ok: true, data: { nim: p.nim || '09021282227045', noWaTersamar: '0812••••••890', pesan: 'Mode Demo: Gunakan kode OTP 123456.' } };
    }
    if (action === 'auth.verifikasiOtp') {
      if (String(p.otp) !== '123456') return { ok: false, error: { code: 'AUTH_FAILED', message: 'Mode Demo: gunakan kode OTP 123456.' } };
      var m = STORE.mahasiswa[0];
      var usr = { id: m.nim, nim: m.nim, email: m.email, role: 'Mahasiswa', nama: m.nama, fakultas: m.fakultas, prodi: m.prodi, noWa: m.noWa };
      return { ok: true, data: { token: makeToken(usr), me: usr } };
    }
    if (action === 'auth.loginDarurat' || action === 'auth.loginGoogle') {
      var role = p.demoRole || 'Superadmin';
      var st = STORE.pengguna.filter(function (x) { return x.peran === role; })[0] || STORE.pengguna[0];
      var usr2 = { id: st.email, email: st.email, role: st.peran, nama: st.nama };
      return { ok: true, data: { token: makeToken(usr2), me: usr2 } };
    }
    if (action === 'auth.boot') {
      if (!u) return { ok: false, error: { code: 'AUTH_REQUIRED', message: 'Silakan masuk.' } };
      return { ok: true, data: { me: u, menu: menu(u.role), badge: { 'admin-verifikasi': STORE.pengajuan.filter(function (x) { return x.status === 'Diajukan'; }).length, 'admin-gantihp': STORE.gantiHp.filter(function (x) { return x.status === 'Menunggu'; }).length }, referensi: STORE.referensi, branding: { appName: 'Portal Mahasiswa Berprestasi Unsri', institusi: 'Universitas Sriwijaya', panduanRegUrl: 'https://bit.ly/registermapres2026', tahunAktif: '2026' } } };
    }
    if (action === 'auth.logout') return { ok: true, data: { keluar: true } };
    if (action === 'mhs.dashboard' || action === 'mhs.pengajuanList') {
      var my = STORE.pengajuan.filter(function (r) { return r.nimKetua === (u && u.nim); });
      var rk = { total: my.length, draft: 0, proses: 0, perbaikan: 0, final: 0, ditolak: 0 };
      my.forEach(function (r) { if (r.statusFinal === 'Final') rk.final++; else if (r.status === 'Draft') rk.draft++; else if (r.status === 'Perlu Perbaikan') rk.perbaikan++; else if (r.status === 'Ditolak') rk.ditolak++; else rk.proses++; });
      return { ok: true, data: { ringkasan: rk, items: my } };
    }
    if (action === 'mhs.pengajuanDetail') {
      var found = STORE.pengajuan.filter(function (r) { return r.id === p.id; })[0];
      return found ? { ok: true, data: { pengajuan: found, anggota: [] } } : { ok: false, error: { code: 'NOT_FOUND', message: 'Tidak ditemukan.' } };
    }
    if (action === 'mhs.simpanPengajuan') {
      var id = p.id || ('PR-2026-' + Math.random().toString(36).slice(2, 8).toUpperCase());
      var stt = p.mode === 'Draft' ? 'Draft' : 'Diajukan';
      var rec = Object.assign({ id: id, nimKetua: u.nim, namaKetua: u.nama, singkatanFakultas: 'FASILKOM', triwulan: '4', status: stt, statusFinal: '', tanggalDiajukan: new Date().toISOString().slice(0, 16).replace('T', ' ') }, p, { id: id, status: stt });
      var idx = STORE.pengajuan.findIndex(function (x) { return x.id === id; });
      if (idx >= 0) STORE.pengajuan[idx] = rec; else STORE.pengajuan.unshift(rec);
      return { ok: true, data: { id: id, status: stt } };
    }
    if (action === 'mhs.uploadBerkas') {
      return { ok: true, data: { fileId: 'demo-file-' + Date.now(), nama: p.namaFile, url: '#demo-file', ukuran: 124000 } };
    }
    if (action === 'mhs.ajukanGantiHp') {
      var gid = 'GHP-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      STORE.gantiHp.unshift({ id: gid, nim: u.nim, nama: u.nama, noWaLama: u.noWa, noWaBaru: p.noWaBaru, alasan: p.alasan, status: 'Menunggu', dibuatPada: new Date().toISOString().slice(0, 16).replace('T', ' ') });
      return { ok: true, data: { id: gid, status: 'Menunggu' } };
    }
    if (action === 'staf.dashboard') {
      var kpi = { total: STORE.pengajuan.length, diajukan: 0, disetujuiPetugas: 0, perbaikan: 0, final: 0, ditolak: 0 };
      var pf2 = {}, pt2 = { 'Internasional': 0, 'Nasional': 0, 'Provinsi/Wilayah': 0 };
      STORE.pengajuan.forEach(function (r) {
        if (r.statusFinal === 'Final') { kpi.final++; pf2[r.singkatanFakultas] = (pf2[r.singkatanFakultas] || 0) + 1; pt2[r.kategoriKegiatan] = (pt2[r.kategoriKegiatan] || 0) + 1; }
        else if (r.status === 'Diajukan') kpi.diajukan++;
        else if (r.status === 'Disetujui Petugas') kpi.disetujuiPetugas++;
        else if (r.status === 'Perlu Perbaikan') kpi.perbaikan++;
        else if (r.status === 'Ditolak') kpi.ditolak++;
      });
      return { ok: true, data: { kpi: kpi, perFakultas: pf2, perTingkat: pt2, antrean: STORE.pengajuan.filter(function (r) { return r.statusFinal !== 'Final'; }) } };
    }
    if (action === 'staf.pengajuanList') {
      var list = STORE.pengajuan.filter(function (r) {
        if (p.status && p.status !== 'Semua') {
          var ef = r.statusFinal === 'Final' ? 'Final' : r.status;
          if (ef !== p.status) return false;
        }
        return true;
      });
      return { ok: true, data: { total: list.length, items: list } };
    }
    if (action === 'staf.verifikasi') {
      var it = STORE.pengajuan.filter(function (r) { return r.id === p.id; })[0];
      if (it) { it.status = p.status; it.catatanPetugas = p.catatan || ''; }
      STORE.logs.unshift({ id: 'LOG-' + Date.now(), waktu: new Date().toISOString().slice(0, 16).replace('T', ' '), pelaku: u.email, aksi: 'VERIFIKASI', target: p.id, keterangan: p.status });
      return { ok: true, data: { id: p.id, status: p.status } };
    }
    if (action === 'staf.tetapkanFinal') {
      var it2 = STORE.pengajuan.filter(function (r) { return r.id === p.id; })[0];
      if (it2) { it2.statusFinal = p.statusFinal; it2.status = p.statusFinal; it2.tanggalFinal = new Date().toISOString().slice(0, 16).replace('T', ' '); }
      STORE.logs.unshift({ id: 'LOG-' + Date.now(), waktu: new Date().toISOString().slice(0, 16).replace('T', ' '), pelaku: u.email, aksi: 'TETAPKAN_FINAL', target: p.id, keterangan: p.statusFinal });
      return { ok: true, data: { id: p.id, statusFinal: p.statusFinal } };
    }
    if (action === 'staf.rekap') {
      var fin = STORE.pengajuan.filter(function (r) { return r.statusFinal === 'Final'; });
      var r1 = {}, r2 = {}, r3 = {}, r4 = [], r5 = {}, mu2 = {};
      fin.forEach(function (r) {
        var f = r.singkatanFakultas || 'LAINNYA', isK = String(r.sumberDana).toLowerCase().indexOf('kemendik') !== -1, tw = Number(r.triwulan || 1);
        mu2[r.nimKetua] = 1;
        if (!r1[f]) r1[f] = { fakultas: f, kemendik: 0, mandiri: 0, regional: 0, nasional: 0, internasional: 0, tw1: 0, tw2: 0, tw3: 0, tw4: 0, total: 0 };
        if (isK) r1[f].kemendik++; else r1[f].mandiri++;
        if (r.kategoriKegiatan === 'Internasional') r1[f].internasional++; else if (r.kategoriKegiatan === 'Nasional') r1[f].nasional++; else r1[f].regional++;
        r1[f]['tw' + tw]++; r1[f].total++;
        if (isK) { var k2 = f + '|' + r.kategoriLomba; if (!r2[k2]) r2[k2] = { fakultas: f, jenisLomba: r.kategoriLomba, tw1: 0, tw2: 0, tw3: 0, tw4: 0, total: 0 }; r2[k2]['tw' + tw]++; r2[k2].total++; }
        else { var k3 = f + '|' + r.kategoriKegiatan; if (!r3[k3]) r3[k3] = { fakultas: f, tingkat: r.kategoriKegiatan, juara1: 0, juara2: 0, juara3: 0, harapan: 0, apresiasi: 0, peserta: 0, total: 0 }; if (r.capaianPrestasi === 'Juara 1') r3[k3].juara1++; else if (r.capaianPrestasi === 'Juara 2') r3[k3].juara2++; else r3[k3].juara3++; r3[k3].total++; }
        r4.push({ id: r.id, nama: r.namaKetua, nim: r.nimKetua, fakultas: f, prodi: r.prodiKetua, judulLomba: r.judulLomba, kategoriKegiatan: r.kategoriKegiatan, capaianPrestasi: r.capaianPrestasi, noSk: r.noSk || '-', penyelenggara: r.namaPenyelenggara, tanggalMulai: r.tanggalMulai, urlBerita: r.urlBerita });
        if (!r5[f]) r5[f] = { fakultas: f, jumlahPrestasi: 0, totalBobot: 0 };
        r5[f].jumlahPrestasi++; r5[f].totalBobot += (r.kategoriKegiatan === 'Internasional' ? 85 : 75);
      });
      return { ok: true, data: { cutoff: p.cutoff || '2026-12-09', totalPrestasi: fin.length, totalMahasiswaUnik: Object.keys(mu2).length, r1: Object.values(r1), r2: Object.values(r2), r3: Object.values(r3), r4: r4, r5: Object.values(r5) } };
    }
    if (action === 'staf.gantiHpList') return { ok: true, data: { items: STORE.gantiHp } };
    if (action === 'staf.prosesGantiHp') {
      var g = STORE.gantiHp.filter(function (x) { return x.id === p.id; })[0];
      if (g) g.status = p.status;
      return { ok: true, data: { id: p.id, status: p.status } };
    }
    if (action === 'admin.referensiList') return { ok: true, data: { prodi: STORE.referensi, bobot: STORE.bobot } };
    if (action === 'admin.simpanProdi') { STORE.referensi.push(Object.assign({ id: 'REF-' + Date.now() }, p)); return { ok: true, data: { ok: true } }; }
    if (action === 'admin.simpanBobot') return { ok: true, data: { tersimpan: true } };
    if (action === 'admin.penggunaList') return { ok: true, data: { items: STORE.pengguna } };
    if (action === 'admin.simpanPengguna') { STORE.pengguna.push(Object.assign({ id: p.email }, p)); return { ok: true, data: { ok: true } }; }
    if (action === 'admin.pengaturanGet') return { ok: true, data: { pengaturan: STORE.pengaturan, rahasia: { FONNTE_TOKEN: { ada: true, samar: 'FNTE••••••89a' }, GOOGLE_CLIENT_ID: { ada: false, samar: '' }, AI_API_KEY: { ada: false, samar: '' }, ALLOWED_ORIGINS: { ada: false, samar: '' } } } };
    if (action === 'admin.simpanPengaturan' || action === 'admin.simpanRahasia' || action === 'admin.bersihkanCache') return { ok: true, data: { tersimpan: true } };
    if (action === 'admin.logList') return { ok: true, data: { items: STORE.logs } };
    if (action === 'notif.status') return { ok: true, data: { waAktif: true, emailAktif: true, fonnteAda: true, fonnteSamar: 'FNTE••••••89a', antrean: STORE.antrean, blast: STORE.blast } };
    if (action === 'notif.kuras') return { ok: true, data: { diproses: 0 } };
    if (action === 'notif.blastBuat') { STORE.blast.unshift({ id: 'BLW-DEMO', judul: p.judul, sasaran: p.segmen, total: STORE.crm.length, status: 'Berjalan', tanggal: '2026-12-09' }); return { ok: true, data: { blastId: 'BLW-DEMO', total: STORE.crm.length } }; }
    if (action === 'notif.validasiWa') return { ok: true, data: { dicek: STORE.crm.length } };
    if (action === 'crm.list') return { ok: true, data: { items: STORE.crm } };
    if (action === 'crm.sync') return { ok: true, data: { tambah: 0, perbarui: STORE.crm.length } };
    if (action === 'doc.templateList') return { ok: true, data: { items: STORE.templates } };
    if (action === 'doc.dokumenList') return { ok: true, data: { items: STORE.dokumen } };
    if (action === 'doc.buatDokumen') {
      var did = 'DOC-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      STORE.dokumen.unshift({ id: did, templateId: p.templateId, namaTemplate: 'Surat Keterangan Mahasiswa Berprestasi', nomor: '', status: 'MENUNGGU_TTD', kodeVerifikasi: 'UNSRI' + Date.now().toString().slice(-8), terbit: '' });
      return { ok: true, data: { id: did, status: 'MENUNGGU_TTD' } };
    }
    if (action === 'doc.setujuiTtd') {
      var d = STORE.dokumen.filter(function (x) { return x.id === p.dokumenId; })[0];
      if (d) { d.status = 'TERBIT'; d.nomor = '002/SK-MAPRES/UN9.KMH/XII/2026'; d.terbit = '2026-12-09 21:30'; }
      return { ok: true, data: { id: p.dokumenId, status: 'TERBIT' } };
    }
    if (action === 'doc.verifikasiPublik') {
      var f = STORE.dokumen.filter(function (x) { return x.kodeVerifikasi === String(p.kode || '').toUpperCase(); })[0];
      return { ok: true, data: f ? { valid: true, nomor: f.nomor, namaTemplate: f.namaTemplate, status: f.status, terbit: f.terbit } : { valid: false, pesan: 'Kode verifikasi tidak ditemukan.' } };
    }
    if (action === 'migrasi.pindai' || action === 'migrasi.eksekusi') {
      return { ok: true, data: { mode: action === 'migrasi.pindai' ? 'DRY_RUN' : 'EKSEKUSI', sumberNama: 'Spreadsheet Lama (Simulasi)', laporan: [{ sheet: 'Mahasiswa', inserted: 42, updated: 3, skipped: 12 }, { sheet: 'Pengajuan', inserted: 18, updated: 1, skipped: 5 }] } };
    }
    return { ok: true, data: {} };
  }

  window.DEMO_API = {
    handle: function (req) {
      return new Promise(function (resolve) {
        setTimeout(function () {
          var t0 = Date.now();
          if (req.action === 'batch') {
            var out = (req.payload.calls || []).map(function (c) { return execOne(c.action, c.payload, req.token); });
            resolve({ ok: true, data: out, ms: Date.now() - t0 + 18, v: '1.0.0-demo' });
            return;
          }
          var sesudah = req.payload && req.payload._sesudah;
          var res = execOne(req.action, req.payload, req.token);
          if (res.ok && sesudah) {
            var tok = (res.data && res.data.token) || req.token;
            res.sesudah = sesudah.map(function (c) { return execOne(c[0], c[1], tok); });
          }
          res.ms = Date.now() - t0 + 22;
          res.v = '1.0.0-demo';
          resolve(res);
        }, 45);
      });
    }
  };
})();
