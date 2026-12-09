/**
 * js/pages-mhs.js — Halaman Mahasiswa:
 * 1. Beranda Mahasiswa (KPI, tombol Ajukan, daftar prestasi)
 * 2. Wizard Ajukan Prestasi 4 Langkah (Bagian A–D, Individu/Kelompok, Prodi searchable, AI Rekening, Upload 5MB, auto-draft)
 * 3. Riwayat & Detail Pengajuan (edit ulang jika Perlu Perbaikan)
 * 4. Profil & Pengajuan Ganti No. HP/WA
 */
(function () {
  var DRAFT_KEY = 'mw_wizard_draft_v1';

  function muatDraft() {
    try { return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}'); } catch (e) { return {}; }
  }
  function simpanDraft(obj) {
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(obj)); } catch (e) {}
  }

  // =========================================================================
  // 1. BERANDA MAHASISWA
  // =========================================================================
  Router.daftar('mhs-beranda', {
    judul: 'Beranda Mahasiswa',
    muat: function () { return [['mhs.dashboard', {}]]; },
    render: function (ctx) {
      return Q('mhs.dashboard', {}).then(function (d) {
        if (ctx.basi()) return;
        var r = (d && d.ringkasan) || { total: 0, draft: 0, proses: 0, perbaikan: 0, final: 0 };
        var items = (d && d.items) || [];
        var me = Sesi.me || {};

        ctx.el.innerHTML =
          '<div class="card mb-2" style="background:linear-gradient(135deg,var(--primary) 0%,#142844 100%);color:#fff;border:none">' +
            '<div class="flex-between">' +
              '<div><span class="badge" style="background:rgba(245,166,35,.22);color:#FFD17C;margin-bottom:8px">' + esc(me.prodi || 'Mahasiswa Unsri') + ' · ' + esc(me.nim || '') + '</span>' +
              '<h2 style="color:#fff;font-size:22px">Halo, ' + esc(me.nama || 'Mahasiswa') + '</h2>' +
              '<p style="color:rgba(255,255,255,.8);margin-top:4px;font-size:14.5px">Laporkan prestasi terbaru Anda agar tercatat di rekap resmi kemahasiswaan Universitas Sriwijaya.</p></div>' +
              '<a href="#/mhs-ajukan" class="btn btn-gold">' + ikon('plus', 17) + ' Ajukan Prestasi Baru</a>' +
            '</div>' +
          '</div>' +

          '<div class="grid grid-4 mb-2">' +
            '<div class="kpi kpi-navy"><span class="kpi-label">Total Pengajuan</span><span class="kpi-val">' + r.total + '</span></div>' +
            '<div class="kpi"><span class="kpi-label">Diproses / Diajukan</span><span class="kpi-val">' + r.proses + '</span></div>' +
            '<div class="kpi kpi-accent"><span class="kpi-label">Perlu Perbaikan</span><span class="kpi-val">' + r.perbaikan + '</span></div>' +
            '<div class="kpi"><span class="kpi-label">Ditetapkan Final</span><span class="kpi-val" style="color:var(--ok)">' + r.final + '</span></div>' +
          '</div>' +

          '<div class="card">' +
            '<div class="card-head"><div><h3 class="card-title">Pengajuan Prestasi Saya</h3><p class="card-sub">Klik item untuk melihat detail atau memperbaiki catatan petugas.</p></div><a href="#/mhs-riwayat" class="btn btn-sm">Lihat Semua</a></div>' +
            (items.length ? '<div class="grid" style="gap:10px">' + items.slice(0, 6).map(function (it) {
              return '<div class="card" style="padding:14px 16px;background:var(--surface-2);border-color:var(--line)">' +
                '<div class="flex-between">' +
                  '<div><strong>' + esc(it.judulLomba || '(Draft tanpa judul)') + '</strong>' +
                  '<div class="muted" style="font-size:13px">' + esc(it.namaKegiatan || '-') + ' · ' + esc(it.kategoriKegiatan || '-') + ' · ' + esc(it.capaianPrestasi || '-') + '</div>' +
                  (it.catatanPetugas ? '<div style="font-size:12.5px;color:var(--warn);margin-top:4px">Catatan: ' + esc(it.catatanPetugas) + '</div>' : '') +
                  '</div>' +
                  '<div class="flex-gap">' + badgeStatus(it.status, it.statusFinal) +
                    '<a class="btn btn-sm" href="#/mhs-detail/' + esc(it.id) + '">Detail</a>' +
                    (it.status === 'Perlu Perbaikan' || it.status === 'Draft' ? '<a class="btn btn-primary btn-sm" href="#/mhs-ajukan?edit=' + esc(it.id) + '">Perbaiki</a>' : '') +
                  '</div>' +
                '</div></div>';
            }).join('') + '</div>' : '<div class="empty"><p>Belum ada pengajuan prestasi.</p><a href="#/mhs-ajukan" class="btn btn-primary mt-2">Ajukan Prestasi Pertama</a></div>') +
          '</div>';
      });
    }
  });

  // =========================================================================
  // 2. RIWAYAT PENGAJUAN
  // =========================================================================
  Router.daftar('mhs-riwayat', {
    judul: 'Riwayat Pengajuan',
    muat: function () { return [['mhs.pengajuanList', {}]]; },
    render: function (ctx) {
      var st = window.HST.mhsRiwayat || 'Semua';
      return Q('mhs.pengajuanList', { status: st }).then(function (d) {
        if (ctx.basi()) return;
        var items = (d && d.items) || [];
        ctx.el.innerHTML =
          '<div class="card">' +
            '<div class="card-head"><div><h2 class="card-title">Riwayat Pengajuan Prestasi</h2><p class="card-sub">Pantau alur verifikasi dari Draft hingga penetapan Final.</p></div><a href="#/mhs-ajukan" class="btn btn-primary btn-sm">' + ikon('plus', 15) + ' Ajukan Baru</a></div>' +
            '<div class="tabs">' + ['Semua', 'Draft', 'Diajukan', 'Perlu Perbaikan', 'Final', 'Ditolak'].map(function (s) {
              return '<button type="button" class="tab' + (st === s ? ' active' : '') + '" data-st="' + s + '">' + s + '</button>';
            }).join('') + '</div>' +
            (items.length ? '<div class="tbl-wrap"><table><thead><tr><th>Kode</th><th>Judul &amp; Kegiatan</th><th>Tingkat</th><th>Capaian</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
              items.map(function (it) {
                return '<tr><td class="mono" style="font-size:12.5px">' + esc(it.id) + '</td>' +
                  '<td><strong>' + esc(it.judulLomba || '-') + '</strong><div class="muted" style="font-size:12.5px">' + esc(it.namaKegiatan || '-') + '</div></td>' +
                  '<td>' + esc(it.kategoriKegiatan) + '</td><td>' + esc(it.capaianPrestasi) + '</td>' +
                  '<td>' + badgeStatus(it.status, it.statusFinal) + '</td>' +
                  '<td><div class="flex-gap"><a class="btn btn-sm" href="#/mhs-detail/' + esc(it.id) + '">Detail</a>' +
                  (it.status === 'Perlu Perbaikan' || it.status === 'Draft' ? '<a class="btn btn-primary btn-sm" href="#/mhs-ajukan?edit=' + esc(it.id) + '">Edit</a>' : '') + '</div></td></tr>';
              }).join('') + '</tbody></table></div>' : '<div class="empty">Tidak ada pengajuan dengan status ini.</div>') +
          '</div>';
        ctx.nanti(function (el) {
          el.querySelectorAll('[data-st]').forEach(function (b) {
            b.addEventListener('click', function () { window.HST.mhsRiwayat = b.getAttribute('data-st'); Router.muatUlang(); });
          });
        });
      });
    }
  });

  // =========================================================================
  // 3. DETAIL PENGAJUAN
  // =========================================================================
  Router.daftar('mhs-detail', {
    judul: 'Detail Pengajuan',
    render: function (ctx) {
      return Q('mhs.pengajuanDetail', { id: ctx.param }).then(function (d) {
        if (ctx.basi()) return;
        var p = d.pengajuan || {};
        ctx.el.innerHTML =
          '<div class="mb-2"><a href="#/mhs-riwayat" class="btn btn-sm">' + ikon('arrowLeft', 15) + ' Kembali</a></div>' +
          '<div class="card">' +
            '<div class="card-head"><div><span class="mono muted" style="font-size:12.5px">' + esc(p.id) + '</span><h2 class="mt-1">' + esc(p.judulLomba) + '</h2><p class="muted">' + esc(p.namaKegiatan) + ' · ' + esc(p.namaPenyelenggara) + '</p></div>' + badgeStatus(p.status, p.statusFinal) + '</div>' +
            (p.catatanPetugas ? '<div class="card mb-2" style="background:var(--warn-bg);border-color:var(--warn)"><strong style="color:var(--warn)">Catatan Petugas / Admin:</strong><p class="mt-1">' + esc(p.catatanPetugas) + '</p></div>' : '') +
            '<div class="grid grid-2">' +
              '<div><h4 class="mb-1">Peserta &amp; Pembimbing</h4><p class="muted" style="font-size:14px">Jenis: <strong>' + esc(p.jenisKeikutsertaan) + '</strong><br>No. Reg Keberangkatan: <strong>' + esc(p.noRegKeberangkatan) + '</strong><br>Ketua: <strong>' + esc(p.namaKetua) + ' (' + esc(p.nimKetua) + ')</strong><br>Prodi/Fak: ' + esc(p.prodiKetua) + ' — ' + esc(p.fakultasKetua) + '<br>Dosen Pembimbing: ' + esc(p.dosenPembimbing) + ' (' + esc(p.nidnPembimbing || '-') + ')</p></div>' +
              '<div><h4 class="mb-1">Detail Lomba &amp; Capaian</h4><p class="muted" style="font-size:14px">Tingkat: <strong>' + esc(p.kategoriKegiatan) + '</strong> (' + esc(p.bentukLomba) + ')<br>Kategori: ' + esc(p.kategoriLomba) + ' · Dana: ' + esc(p.sumberDana) + '<br>Capaian: <strong>' + esc(p.capaianPrestasi) + '</strong><br>Pelaksanaan: ' + esc(p.tanggalMulai) + ' s.d. ' + esc(p.tanggalSelesai) + '<br>Lokasi: ' + esc(p.lokasiLomba) + '</p></div>' +
            '</div>' +
            '<div class="mt-3 flex-gap">' +
              (p.status === 'Perlu Perbaikan' || p.status === 'Draft' ? '<a class="btn btn-primary" href="#/mhs-ajukan?edit=' + esc(p.id) + '">Perbaiki Pengajuan</a>' : '') +
              (p.urlBerita ? '<a class="btn" href="' + esc(p.urlBerita) + '" target="_blank" rel="noopener">' + ikon('external', 15) + ' Tautan Berita</a>' : '') +
            '</div>' +
          '</div>';
      });
    }
  });

  // =========================================================================
  // 4. WIZARD AJUKAN PRESTASI 4 LANGKAH (BAGIAN A - D)
  // =========================================================================
  Router.daftar('mhs-ajukan', {
    judul: 'Ajukan Prestasi',
    render: function (ctx) {
      var loadEdit = ctx.q.edit ? Q('mhs.pengajuanDetail', { id: ctx.q.edit }) : Promise.resolve(null);
      return loadEdit.then(function (editData) {
        if (ctx.basi()) return;
        var me = Sesi.me || {};
        var boot = Sesi.boot || {};
        var ref = boot.referensi || [];
        var faks = [];
        ref.forEach(function (r) { if (faks.indexOf(r.fakultas) === -1) faks.push(r.fakultas); });

        var d = editData && editData.pengajuan ? Object.assign({}, editData.pengajuan) : Object.assign({
          jenisKeikutsertaan: 'Individu', namaKetua: me.nama || '', nimKetua: me.nim || '',
          fakultasKetua: me.fakultas || '', prodiKetua: me.prodi || '', noHpKetua: me.noWa || '',
          kategoriKegiatan: 'Nasional', bentukLomba: 'Luring', kategoriLomba: 'Pilmapres',
          sumberDana: 'Unsri', jumlahNegara: '< 5', jumlahPt: '> 10', tahunKegiatan: '2026',
          jenisSuratTugas: 'Dekan', jenisSk: 'SK Dekan', anggota: []
        }, muatDraft());

        var step = window.HST.wizStep || 1;
        function renderWiz() {
          var prodiList = ref.filter(function (x) { return !d.fakultasKetua || x.fakultas === d.fakultasKetua; });
          var bodyHtml = '';

          if (step === 1) {
            bodyHtml =
              '<h3 class="mb-1">Bagian A — Peserta &amp; Dosen Pembimbing</h3>' +
              '<p class="muted mb-2" style="font-size:13.5px">Panduan Nomor Registrasi Keberangkatan: <a href="' + esc((boot.branding && boot.branding.panduanRegUrl) || 'https://bit.ly/registermapres2026') + '" target="_blank" rel="noopener">bit.ly/registermapres2026</a></p>' +
              '<div class="choice-grid">' +
                '<button type="button" class="choice-card' + (d.jenisKeikutsertaan === 'Individu' ? ' selected' : '') + '" data-jenis="Individu"><strong>Individu</strong><div class="muted" style="font-size:13px">1 mahasiswa peserta</div></button>' +
                '<button type="button" class="choice-card' + (d.jenisKeikutsertaan === 'Kelompok' ? ' selected' : '') + '" data-jenis="Kelompok"><strong>Kelompok / Tim</strong><div class="muted" style="font-size:13px">Ketua + anggota tim</div></button>' +
              '</div>' +
              '<div class="grid grid-2">' +
                '<div class="field"><label>No. Registrasi Keberangkatan (3 angka) <span class="req">*</span></label><input type="text" data-f="noRegKeberangkatan" inputmode="numeric" maxlength="3" placeholder="104" value="' + esc(d.noRegKeberangkatan || '') + '"></div>' +
                '<div class="field"><label>NIK Ketua (16 digit) <span class="req">*</span></label><input type="text" data-f="nikKetua" inputmode="numeric" maxlength="16" placeholder="1671xxxxxxxxxxxx" value="' + esc(d.nikKetua || '') + '"></div>' +
                '<div class="field"><label>Nama Ketua / Individu <span class="req">*</span></label><input type="text" data-f="namaKetua" value="' + esc(d.namaKetua || '') + '"></div>' +
                '<div class="field"><label>No. HP/WA Ketua <span class="req">*</span></label><input type="tel" data-f="noHpKetua" value="' + esc(d.noHpKetua || '') + '"></div>' +
                '<div class="field"><label>Fakultas <span class="req">*</span></label><select data-f="fakultasKetua" id="w-fak"><option value="">-- Pilih Fakultas --</option>' + faks.map(function (f) { return '<option value="' + esc(f) + '"' + (d.fakultasKetua === f ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('') + '</select></div>' +
                '<div class="field"><label>Program Studi <span class="req">*</span></label><select data-f="prodiKetua" id="w-prodi"><option value="">-- Pilih Prodi --</option>' + prodiList.map(function (x) { return '<option value="' + esc(x.prodi) + '"' + (d.prodiKetua === x.prodi ? ' selected' : '') + '>' + esc(x.prodi) + ' (' + esc(x.jenjang) + ')</option>'; }).join('') + '</select></div>' +
                '<div class="field"><label>Nama Dosen Pembimbing</label><input type="text" data-f="dosenPembimbing" value="' + esc(d.dosenPembimbing || '') + '"></div>' +
                '<div class="field"><label>NIDN / NUPTK Pembimbing</label><input type="text" data-f="nidnPembimbing" value="' + esc(d.nidnPembimbing || '') + '"></div>' +
              '</div>' +
              (d.jenisKeikutsertaan === 'Kelompok'
                ? '<div class="card mt-2" style="background:var(--surface-2)"><div class="flex-between mb-1"><strong>Daftar Anggota Kelompok (' + (d.anggota ? d.anggota.length : 0) + ')</strong><button type="button" class="btn btn-sm" id="btn-add-ang">' + ikon('plus', 14) + ' Tambah Anggota</button></div>' +
                  ((d.anggota && d.anggota.length) ? d.anggota.map(function (a, i) {
                    return '<div class="grid grid-3 mb-1" style="padding:8px;background:var(--surface);border-radius:8px;border:1px solid var(--line)">' +
                      '<input type="text" placeholder="Nama Anggota" data-ang="' + i + '" data-af="nama" value="' + esc(a.nama || '') + '">' +
                      '<input type="text" placeholder="NIM" data-ang="' + i + '" data-af="nim" value="' + esc(a.nim || '') + '">' +
                      '<select data-ang="' + i + '" data-af="peran"><option value="Anggota Berangkat"' + (a.peran === 'Anggota Berangkat' ? ' selected' : '') + '>Anggota Berangkat</option><option value="Anggota Tidak Berangkat"' + (a.peran === 'Anggota Tidak Berangkat' ? ' selected' : '') + '>Anggota Tidak Berangkat</option></select></div>';
                  }).join('') : '<p class="muted" style="font-size:13px">Klik "Tambah Anggota" untuk menambahkan anggota tim.</p>') + '</div>'
                : '');
          } else if (step === 2) {
            bodyHtml =
              '<h3 class="mb-2">Bagian B — Kegiatan &amp; Lomba</h3>' +
              '<div class="grid grid-2">' +
                '<div class="field"><label>Kategori Kegiatan (Tingkat)</label><select data-f="kategoriKegiatan">' + ['Provinsi/Wilayah', 'Nasional', 'Internasional'].map(function (v) { return '<option' + (d.kategoriKegiatan === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></div>' +
                '<div class="field"><label>Bentuk Lomba</label><select data-f="bentukLomba">' + ['Daring', 'Luring', 'Hibrida'].map(function (v) { return '<option' + (d.bentukLomba === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></div>' +
                '<div class="field"><label>Kategori Lomba</label><select data-f="kategoriLomba" id="w-katlomba">' + ['Essay', 'KTI', 'Debat', 'Expo', 'P2MW', 'Pilmapres', 'Olahraga', 'Seni Budaya', 'Lainnya'].map(function (v) { return '<option' + (d.kategoriLomba === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></div>' +
                (d.kategoriLomba === 'Lainnya' ? '<div class="field"><label>Sebutkan Kategori Lainnya</label><input type="text" data-f="kategoriLombaLain" value="' + esc(d.kategoriLombaLain || '') + '"></div>' : '<div class="field"><label>Sumber Dana</label><select data-f="sumberDana">' + ['Unsri', 'Kemendikbudristek'].map(function (v) { return '<option' + (d.sumberDana === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></div>') +
                '<div class="field"><label>Judul / Tema Perlombaan <span class="req">*</span></label><input type="text" data-f="judulLomba" value="' + esc(d.judulLomba || '') + '"></div>' +
                '<div class="field"><label>Nama Kegiatan <span class="req">*</span></label><input type="text" data-f="namaKegiatan" value="' + esc(d.namaKegiatan || '') + '"></div>' +
                '<div class="field"><label>Nama Penyelenggara</label><input type="text" data-f="namaPenyelenggara" value="' + esc(d.namaPenyelenggara || '') + '"></div>' +
                '<div class="field"><label>Nama Cabang</label><input type="text" data-f="namaCabang" value="' + esc(d.namaCabang || '') + '"></div>' +
                '<div class="field"><label>Lokasi Lomba</label><input type="text" data-f="lokasiLomba" value="' + esc(d.lokasiLomba || '') + '"></div>' +
                '<div class="field"><label>Capaian Prestasi <span class="req">*</span></label><select data-f="capaianPrestasi"><option value="">-- Pilih Capaian --</option>' + ['Juara 1', 'Juara 2', 'Juara 3', 'Harapan 1', 'Harapan 2', 'Harapan 3', 'Apresiasi Kejuaraan/Juara Umum'].map(function (v) { return '<option' + (d.capaianPrestasi === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></div>' +
                '<div class="field"><label>Tanggal Mulai (dd/mm/yyyy) <span class="req">*</span></label><input type="text" data-f="tanggalMulai" placeholder="14/05/2026" value="' + esc(d.tanggalMulai || '') + '"></div>' +
                '<div class="field"><label>Tanggal Selesai (dd/mm/yyyy) <span class="req">*</span></label><input type="text" data-f="tanggalSelesai" placeholder="17/05/2026" value="' + esc(d.tanggalSelesai || '') + '"></div>' +
                '<div class="field"><label>Tahun Kegiatan</label><input type="number" data-f="tahunKegiatan" value="' + esc(d.tahunKegiatan || '2026') + '"></div>' +
                '<div class="field"><label>Jumlah Peserta</label><input type="number" data-f="jumlahPeserta" value="' + esc(d.jumlahPeserta || '') + '"></div>' +
              '</div>';
          } else if (step === 3) {
            bodyHtml =
              '<h3 class="mb-1">Bagian C — Data Rekening (Koreksi Manual)</h3>' +
              '<p class="muted mb-2" style="font-size:13.5px">Data rekening bersifat rahasia dan tidak ditampilkan pada halaman publik.</p>' +
              '<div class="upload-box mb-2"><div><strong>Unggah Foto / Scan Buku Rekening</strong><div class="muted" style="font-size:12.5px">' + (d.fileBukuRekening ? 'Terunggah: ' + esc(d.fileBukuRekening) : 'Maksimal 5 MB (PDF/JPG/PNG)') + '</div></div><input type="file" accept=".pdf,image/*" data-up="fileBukuRekening"></div>' +
              '<div class="grid grid-2">' +
                '<div class="field"><label>No. Rekening Ketua / Individu</label><input type="text" data-f="noRekening" inputmode="numeric" value="' + esc(d.noRekening || '') + '"></div>' +
                '<div class="field"><label>Nama di Buku Rekening</label><input type="text" data-f="namaRekening" value="' + esc(d.namaRekening || '') + '"></div>' +
                '<div class="field"><label>Bank Mitra</label><input type="text" data-f="bankMitra" placeholder="Bank Mandiri / BNI / BRI / BSI" value="' + esc(d.bankMitra || '') + '"></div>' +
              '</div>';
          } else {
            bodyHtml =
              '<h3 class="mb-2">Bagian D — Bukti &amp; Dokumen Pendukung (PDF Maks. 5 MB)</h3>' +
              '<div class="grid grid-2">' +
                '<div class="field"><label>Sertifikat / Medali / Piala (PDF)</label><input type="file" accept=".pdf" data-up="fileSertifikat"><span class="hint">' + esc(d.fileSertifikat || 'Belum diunggah') + '</span></div>' +
                '<div class="field"><label>Tanggal Sertifikat (dd/mm/yyyy)</label><input type="text" data-f="tanggalSertifikat" placeholder="17/05/2026" value="' + esc(d.tanggalSertifikat || '') + '"></div>' +
                '<div class="field"><label>URL Laman Penyelenggara / Berita</label><input type="url" data-f="urlBerita" placeholder="https://..." value="' + esc(d.urlBerita || '') + '"></div>' +
                '<div class="field"><label>Foto Upacara Penyerahan (PDF)</label><input type="file" accept=".pdf" data-up="fileFotoUpacara"><span class="hint">' + esc(d.fileFotoUpacara || 'Belum diunggah') + '</span></div>' +
                '<div class="field"><label>Surat Undangan / Invitasi (PDF)</label><input type="file" accept=".pdf" data-up="fileUndangan"><span class="hint">' + esc(d.fileUndangan || 'Belum diunggah') + '</span></div>' +
                '<div class="field"><label>Jenis Surat Tugas</label><select data-f="jenisSuratTugas"><option' + (d.jenisSuratTugas === 'Dekan' ? ' selected' : '') + '>Dekan</option><option' + (d.jenisSuratTugas === 'Rektor' ? ' selected' : '') + '>Rektor</option></select></div>' +
                '<div class="field"><label>Unggah Surat Tugas (PDF)</label><input type="file" accept=".pdf" data-up="fileSuratTugas"><span class="hint">' + esc(d.fileSuratTugas || 'Belum diunggah') + '</span></div>' +
                '<div class="field"><label>Jenis SK</label><select data-f="jenisSk"><option' + (d.jenisSk === 'SK Dekan' ? ' selected' : '') + '>SK Dekan</option><option' + (d.jenisSk === 'SK Rektor' ? ' selected' : '') + '>SK Rektor</option></select></div>' +
                '<div class="field"><label>Nomor SK Dekan/Rektor</label><input type="text" data-f="noSk" value="' + esc(d.noSk || '') + '"></div>' +
                '<div class="field"><label>Tanggal SK (dd/mm/yyyy)</label><input type="text" data-f="tanggalSk" placeholder="01/05/2026" value="' + esc(d.tanggalSk || '') + '"></div>' +
              '</div>';
          }

          ctx.el.innerHTML =
            '<div class="stepper">' +
              ['A. Peserta', 'B. Lomba', 'C. Rekening', 'D. Dokumen'].map(function (lbl, i) {
                var n = i + 1;
                return '<button type="button" class="step-dot' + (step === n ? ' active' : (step > n ? ' done' : '')) + '" data-step="' + n + '"><span class="step-num">' + n + '</span><span>' + lbl + '</span></button>';
              }).join('') +
            '</div>' +
            '<div class="card">' + bodyHtml +
              '<div class="flex-between mt-3" style="border-top:1px solid var(--line);padding-top:16px">' +
                '<div class="flex-gap">' +
                  (step > 1 ? '<button type="button" class="btn" id="btn-prev">' + ikon('arrowLeft', 15) + ' Sebelumnya</button>' : '') +
                  '<button type="button" class="btn" id="btn-draft">Simpan Draft</button>' +
                '</div>' +
                (step < 4
                  ? '<button type="button" class="btn btn-primary" id="btn-next">Lanjut ' + ikon('arrowRight', 15) + '</button>'
                  : '<button type="button" class="btn btn-gold" id="btn-submit">' + ikon('check', 16) + ' Kirim Pengajuan Prestasi</button>') +
              '</div>' +
            '</div>';

          ctx.el.querySelectorAll('[data-step]').forEach(function (b) {
            b.addEventListener('click', function () { step = +b.getAttribute('data-step'); window.HST.wizStep = step; renderWiz(); });
          });
          ctx.el.querySelectorAll('[data-jenis]').forEach(function (b) {
            b.addEventListener('click', function () { d.jenisKeikutsertaan = b.getAttribute('data-jenis'); simpanDraft(d); renderWiz(); });
          });
          ctx.el.querySelectorAll('[data-f]').forEach(function (inp) {
            var k = inp.getAttribute('data-f');
            inp.addEventListener('input', function () { d[k] = inp.value; simpanDraft(d); });
            inp.addEventListener('change', function () {
              d[k] = inp.value; simpanDraft(d);
              if (k === 'fakultasKetua' || k === 'kategoriLomba') renderWiz();
            });
          });
          ctx.el.querySelectorAll('[data-ang]').forEach(function (inp) {
            inp.addEventListener('input', function () {
              var idx = +inp.getAttribute('data-ang'), af = inp.getAttribute('data-af');
              d.anggota[idx][af] = inp.value; simpanDraft(d);
            });
          });
          var btnAddAng = ctx.el.querySelector('#btn-add-ang');
          if (btnAddAng) btnAddAng.addEventListener('click', function () {
            d.anggota = d.anggota || []; d.anggota.push({ nama: '', nim: '', peran: 'Anggota Berangkat' }); simpanDraft(d); renderWiz();
          });
          ctx.el.querySelectorAll('[data-up]').forEach(function (inp) {
            inp.addEventListener('change', function () {
              var f = inp.files && inp.files[0];
              if (!f) return;
              if (f.size > 5 * 1024 * 1024) { toast('Ukuran berkas maksimal 5 MB.', 'bad'); inp.value = ''; return; }
              var key = inp.getAttribute('data-up');
              var reader = new FileReader();
              reader.onload = function () {
                T('mhs.uploadBerkas', { jenis: key, namaFile: f.name, base64: reader.result, mimeType: f.type }).then(function (r) {
                  d[key] = r.fileId + ' (' + r.nama + ')';
                  simpanDraft(d);
                  toast('Berkas "' + f.name + '" berhasil diunggah.', 'ok');
                  renderWiz();
                }).catch(function (err) { toast(err.message, 'bad'); });
              };
              reader.readAsDataURL(f);
            });
          });

          var prev = ctx.el.querySelector('#btn-prev');
          if (prev) prev.addEventListener('click', function () { step--; window.HST.wizStep = step; renderWiz(); });
          var next = ctx.el.querySelector('#btn-next');
          if (next) next.addEventListener('click', function () { step++; window.HST.wizStep = step; renderWiz(); });

          var doSave = function (mode) {
            T('mhs.simpanPengajuan', Object.assign({}, d, { mode: mode }), {
              sesudah: [['mhs.dashboard', {}], ['mhs.pengajuanList', {}]]
            }).then(function () {
              sessionStorage.removeItem(DRAFT_KEY);
              window.HST.wizStep = 1;
              toast(mode === 'Draft' ? 'Draft berhasil disimpan.' : 'Pengajuan prestasi berhasil dikirim!', 'ok');
              Router.ke('mhs-beranda');
            }).catch(function (err) { toast(err.message, 'bad'); });
          };
          ctx.el.querySelector('#btn-draft').addEventListener('click', function () { doSave('Draft'); });
          var sub = ctx.el.querySelector('#btn-submit');
          if (sub) sub.addEventListener('click', function () { doSave('Diajukan'); });
        }

        renderWiz();
      });
    }
  });

  // =========================================================================
  // 5. PROFIL & PENGAJUAN GANTI NOMOR HP/WA
  // =========================================================================
  Router.daftar('mhs-profil', {
    judul: 'Profil & Ganti No. HP',
    render: function (ctx) {
      var me = Sesi.me || {};
      ctx.el.innerHTML =
        '<div class="grid grid-2">' +
          '<div class="card"><h3 class="card-title mb-2">Identitas Mahasiswa</h3>' +
            '<p style="font-size:14.5px">Nama: <strong>' + esc(me.nama) + '</strong><br>NIM: <span class="mono">' + esc(me.nim) + '</span><br>Fakultas: ' + esc(me.fakultas || '-') + '<br>Prodi: ' + esc(me.prodi || '-') + '<br>No. WA Terdaftar: <strong class="mono">' + esc(me.noWa || '-') + '</strong></p>' +
          '</div>' +
          '<div class="card"><h3 class="card-title mb-1">Ajukan Ganti Nomor WhatsApp</h3>' +
            '<p class="muted mb-2" style="font-size:13.5px">Demi keamanan OTP, pergantian nomor memerlukan persetujuan Admin Kemahasiswaan.</p>' +
            '<form id="f-ghp">' +
              '<div class="field"><label>Nomor WA Baru <span class="req">*</span></label><input type="tel" id="ghp-no" placeholder="0812xxxxxxxx" required></div>' +
              '<div class="field"><label>Alasan Perubahan <span class="req">*</span></label><textarea id="ghp-alasan" placeholder="Contoh: Nomor lama sudah tidak aktif / hilang." required></textarea></div>' +
              '<button type="submit" class="btn btn-primary">Kirim Permintaan Ganti HP</button>' +
            '</form>' +
          '</div>' +
        '</div>';
      ctx.nanti(function (el) {
        el.querySelector('#f-ghp').addEventListener('submit', function (e) {
          e.preventDefault();
          T('mhs.ajukanGantiHp', { noWaBaru: el.querySelector('#ghp-no').value, alasan: el.querySelector('#ghp-alasan').value }).then(function () {
            toast('Permintaan ganti nomor WA dikirim ke Admin Kemahasiswaan.', 'ok');
            el.querySelector('#f-ghp').reset();
          }).catch(function (err) { toast(err.message, 'bad'); });
        });
      });
    }
  });
})();
