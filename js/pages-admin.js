/**
 * js/pages-admin.js — Halaman Staf, Admin Kemahasiswaan & Superadmin:
 * Dasbor, Verifikasi & Penetapan Final, Rekap R1–R5 (+ CSV/Excel/Cetak PDF),
 * Ganti HP, Prodi & Bobot, Notif WA Fonnte & CRM, Mesin Surat (gas-doc-engine),
 * Migrasi Database, Pengguna Staf, Pengaturan & Script Properties, Log Aktivitas.
 */
(function () {
  function unduhCsv(namaFile, headers, rows) {
    var lines = [headers.join(',')].concat(rows.map(function (r) {
      return r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(',');
    }));
    var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = namaFile; a.click();
  }

  // =========================================================================
  // 1. DASBOR ADMIN / STAF
  // =========================================================================
  Router.daftar('admin-dasbor', {
    judul: 'Dasbor Kemahasiswaan',
    muat: function () { return [['staf.dashboard', {}]]; },
    render: function (ctx) {
      return Q('staf.dashboard', {}).then(function (d) {
        if (ctx.basi()) return;
        var k = d.kpi || {};
        ctx.el.innerHTML =
          '<div class="grid grid-4 mb-2">' +
            '<div class="kpi kpi-navy"><span class="kpi-label">Menunggu Verifikasi</span><span class="kpi-val">' + (k.diajukan || 0) + '</span></div>' +
            '<div class="kpi kpi-accent"><span class="kpi-label">Menunggu Final Admin</span><span class="kpi-val">' + (k.disetujuiPetugas || 0) + '</span></div>' +
            '<div class="kpi"><span class="kpi-label">Perlu Perbaikan</span><span class="kpi-val">' + (k.perbaikan || 0) + '</span></div>' +
            '<div class="kpi"><span class="kpi-label">Prestasi Final</span><span class="kpi-val" style="color:var(--ok)">' + (k.final || 0) + '</span></div>' +
          '</div>' +
          '<div class="grid grid-2 mb-2">' +
            '<div class="card"><div class="card-head"><h3 class="card-title">Prestasi Final per Fakultas</h3></div>' + renderBarChart(d.perFakultas, false) + '</div>' +
            '<div class="card"><div class="card-head"><h3 class="card-title">Sebaran Tingkat Lomba</h3></div>' + renderBarChart(d.perTingkat, true) + '</div>' +
          '</div>' +
          '<div class="card">' +
            '<div class="card-head"><div><h3 class="card-title">Antrean Verifikasi Terbaru</h3><p class="card-sub">Klik "Tinjau" untuk memeriksa berkas atau menetapkan status Final.</p></div><a href="#/admin-verifikasi" class="btn btn-primary btn-sm">Buka Semua Antrean</a></div>' +
            ((d.antrean && d.antrean.length) ? '<div class="tbl-wrap"><table><thead><tr><th>Kode</th><th>Mahasiswa</th><th>Judul &amp; Tingkat</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
              d.antrean.map(function (r) {
                return '<tr><td class="mono" style="font-size:12.5px">' + esc(r.id) + '</td><td><strong>' + esc(r.namaKetua) + '</strong><div class="muted" style="font-size:12px">' + esc(r.singkatanFakultas) + ' · ' + esc(r.nimKetua) + '</div></td><td>' + esc(r.judulLomba) + '<div class="muted" style="font-size:12px">' + esc(r.kategoriKegiatan) + ' · ' + esc(r.capaianPrestasi) + '</div></td><td>' + badgeStatus(r.status, r.statusFinal) + '</td><td><a class="btn btn-sm" href="#/admin-verifikasi?id=' + esc(r.id) + '">Tinjau</a></td></tr>';
              }).join('') + '</tbody></table></div>' : '<div class="empty">Semua pengajuan sudah diproses.</div>') +
          '</div>';
      });
    }
  });

  // =========================================================================
  // 2. VERIFIKASI BERKAS & PENETAPAN FINAL
  // =========================================================================
  Router.daftar('admin-verifikasi', {
    judul: 'Verifikasi Berkas',
    muat: function () { return [['staf.pengajuanList', { status: 'Semua' }]]; },
    render: function (ctx) {
      var st = window.HST.verifStatus || 'Semua';
      return Q('staf.pengajuanList', { status: st }).then(function (d) {
        if (ctx.basi()) return;
        var items = (d && d.items) || [];
        var isAdmin = Sesi.me && (Sesi.me.role === 'Admin' || Sesi.me.role === 'Superadmin');

        ctx.el.innerHTML =
          '<div class="card">' +
            '<div class="card-head"><div><h2 class="card-title">Verifikasi &amp; Penetapan Prestasi</h2><p class="card-sub">Petugas memverifikasi berkas; Admin Kemahasiswaan menetapkan status Final.</p></div></div>' +
            '<div class="tabs">' + ['Semua', 'Diajukan', 'Disetujui Petugas', 'Perlu Perbaikan', 'Final', 'Ditolak'].map(function (s) {
              return '<button type="button" class="tab' + (st === s ? ' active' : '') + '" data-st="' + s + '">' + s + '</button>';
            }).join('') + '</div>' +
            (items.length ? '<div class="tbl-wrap"><table><thead><tr><th>Kode</th><th>Mahasiswa</th><th>Kegiatan &amp; Capaian</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
              items.map(function (r) {
                return '<tr><td class="mono" style="font-size:12px">' + esc(r.id) + '</td>' +
                  '<td><strong>' + esc(r.namaKetua) + '</strong><div class="muted" style="font-size:12px">' + esc(r.singkatanFakultas) + ' · ' + esc(r.prodiKetua) + '</div></td>' +
                  '<td><strong>' + esc(r.judulLomba) + '</strong><div class="muted" style="font-size:12px">' + esc(r.kategoriKegiatan) + ' · ' + esc(r.capaianPrestasi) + ' · ' + esc(r.sumberDana) + '</div></td>' +
                  '<td>' + badgeStatus(r.status, r.statusFinal) + '</td>' +
                  '<td><button class="btn btn-primary btn-sm" data-review="' + esc(r.id) + '">Periksa</button></td></tr>';
              }).join('') + '</tbody></table></div>' : '<div class="empty">Tidak ada data pengajuan pada filter ini.</div>') +
          '</div>';

        ctx.nanti(function (el) {
          el.querySelectorAll('[data-st]').forEach(function (b) {
            b.addEventListener('click', function () { window.HST.verifStatus = b.getAttribute('data-st'); Router.muatUlang(); });
          });
          var bukaReview = function (id) {
            var r = items.filter(function (x) { return x.id === id; })[0];
            if (!r) return;
            window.bukaModal('Tinjau Pengajuan ' + r.id,
              '<div class="mb-2">' + badgeStatus(r.status, r.statusFinal) + '</div>' +
              '<p style="font-size:14.5px"><strong>' + esc(r.judulLomba) + '</strong><br>' + esc(r.namaKegiatan) + ' (' + esc(r.kategoriKegiatan) + ')<br>' +
              'Mahasiswa: <strong>' + esc(r.namaKetua) + '</strong> (' + esc(r.nimKetua) + ') — ' + esc(r.prodiKetua) + ', ' + esc(r.fakultasKetua) + '<br>' +
              'Capaian: <strong>' + esc(r.capaianPrestasi) + '</strong> · Pelaksanaan: ' + esc(r.tanggalMulai) + ' s.d. ' + esc(r.tanggalSelesai) + '<br>' +
              'No. Reg: ' + esc(r.noRegKeberangkatan) + ' · Rekening: ' + esc(r.bankMitra || '-') + ' ' + esc(r.noRekening || '-') + '</p>' +
              '<div class="field mt-2"><label for="rev-cat">Catatan Verifikasi</label><textarea id="rev-cat" placeholder="Tulis catatan kelengkapan atau alasan perbaikan...">' + esc(r.catatanPetugas || '') + '</textarea></div>' +
              '<div class="flex-gap mt-2">' +
                '<button class="btn btn-ok btn-sm" data-act="verif" data-val="Disetujui Petugas">Setujui Petugas</button>' +
                '<button class="btn btn-gold btn-sm" data-act="verif" data-val="Perlu Perbaikan">Minta Perbaikan</button>' +
                '<button class="btn btn-danger btn-sm" data-act="verif" data-val="Ditolak">Tolak</button>' +
                (isAdmin ? '<button class="btn btn-primary btn-sm" data-act="final" data-val="Final">' + ikon('check', 15) + ' Tetapkan FINAL</button>' : '') +
              '</div>',
              function (box) {
                box.querySelectorAll('[data-act]').forEach(function (btn) {
                  btn.addEventListener('click', function () {
                    var act = btn.getAttribute('data-act'), val = btn.getAttribute('data-val');
                    var cat = box.querySelector('#rev-cat').value;
                    var apiAct = act === 'final' ? 'staf.tetapkanFinal' : 'staf.verifikasi';
                    var pay = act === 'final' ? { id: r.id, statusFinal: val, catatan: cat } : { id: r.id, status: val, catatan: cat };
                    T(apiAct, pay, { sesudah: [['staf.pengajuanList', { status: st }], ['staf.dashboard', {}]] }).then(function () {
                      tutupModal(); toast('Status berhasil diperbarui ke ' + val, 'ok'); Router.muatUlang();
                    }).catch(function (err) { toast(err.message, 'bad'); });
                  });
                });
              });
          };
          el.querySelectorAll('[data-review]').forEach(function (b) {
            b.addEventListener('click', function () { bukaReview(b.getAttribute('data-review')); });
          });
          if (ctx.q.id) bukaReview(ctx.q.id);
        });
      });
    }
  });

  // =========================================================================
  // 3. REKAP & LAPORAN R1–R5 (CSV / EXCEL / CETAK PDF)
  // =========================================================================
  Router.daftar('admin-rekap', {
    judul: 'Rekap & Laporan R1–R5',
    muat: function () { return [['staf.rekap', {}]]; },
    render: function (ctx) {
      var tab = window.HST.rekapTab || 'r1';
      var cutoff = window.HST.rekapCutoff || new Date().toISOString().slice(0, 10);
      return Q('staf.rekap', { cutoff: cutoff }).then(function (d) {
        if (ctx.basi()) return;
        var tbl = '';
        if (tab === 'r1') {
          tbl = '<table><thead><tr><th>Fakultas</th><th>Kemendiktisaintek</th><th>Mandiri</th><th>Wilayah</th><th>Nasional</th><th>Internasional</th><th>TW I</th><th>TW II</th><th>TW III</th><th>TW IV</th><th>Total</th></tr></thead><tbody>' +
            (d.r1 || []).map(function (x) { return '<tr><td><strong>' + esc(x.fakultas) + '</strong></td><td>' + x.kemendik + '</td><td>' + x.mandiri + '</td><td>' + x.regional + '</td><td>' + x.nasional + '</td><td>' + x.internasional + '</td><td>' + x.tw1 + '</td><td>' + x.tw2 + '</td><td>' + x.tw3 + '</td><td>' + x.tw4 + '</td><td><strong>' + x.total + '</strong></td></tr>'; }).join('') + '</tbody></table>';
        } else if (tab === 'r2') {
          tbl = '<table><thead><tr><th>Fakultas</th><th>Jenis Lomba Kemendiktisaintek</th><th>TW I</th><th>TW II</th><th>TW III</th><th>TW IV</th><th>Total</th></tr></thead><tbody>' +
            (d.r2 || []).map(function (x) { return '<tr><td><strong>' + esc(x.fakultas) + '</strong></td><td>' + esc(x.jenisLomba) + '</td><td>' + x.tw1 + '</td><td>' + x.tw2 + '</td><td>' + x.tw3 + '</td><td>' + x.tw4 + '</td><td><strong>' + x.total + '</strong></td></tr>'; }).join('') + '</tbody></table>';
        } else if (tab === 'r3') {
          tbl = '<table><thead><tr><th>Fakultas</th><th>Tingkat</th><th>Juara 1</th><th>Juara 2</th><th>Juara 3</th><th>Harapan</th><th>Apresiasi</th><th>Peserta</th><th>Total</th></tr></thead><tbody>' +
            (d.r3 || []).map(function (x) { return '<tr><td><strong>' + esc(x.fakultas) + '</strong></td><td>' + esc(x.tingkat) + '</td><td>' + x.juara1 + '</td><td>' + x.juara2 + '</td><td>' + x.juara3 + '</td><td>' + x.harapan + '</td><td>' + x.apresiasi + '</td><td>' + x.peserta + '</td><td><strong>' + x.total + '</strong></td></tr>'; }).join('') + '</tbody></table>';
        } else if (tab === 'r4') {
          tbl = '<table><thead><tr><th>Nama</th><th>NIM</th><th>Fakultas</th><th>Prodi</th><th>Kegiatan &amp; Capaian</th><th>No. SK</th><th>Penyelenggara</th><th>Tanggal</th></tr></thead><tbody>' +
            (d.r4 || []).map(function (x) { return '<tr><td><strong>' + esc(x.nama) + '</strong></td><td class="mono">' + esc(x.nim) + '</td><td>' + esc(x.fakultas) + '</td><td>' + esc(x.prodi) + '</td><td>' + esc(x.judulLomba) + ' (' + esc(x.capaianPrestasi) + ')</td><td class="mono">' + esc(x.noSk) + '</td><td>' + esc(x.penyelenggara) + '</td><td>' + esc(x.tanggalMulai) + '</td></tr>'; }).join('') + '</tbody></table>';
        } else {
          tbl = '<table><thead><tr><th>Fakultas</th><th>Jumlah Prestasi Final</th><th>Total Nilai Bobot</th></tr></thead><tbody>' +
            (d.r5 || []).map(function (x) { return '<tr><td><strong>' + esc(x.fakultas) + '</strong></td><td>' + x.jumlahPrestasi + '</td><td><strong>' + x.totalBobot + '</strong></td></tr>'; }).join('') + '</tbody></table>';
        }

        ctx.el.innerHTML =
          '<div class="card">' +
            '<div class="card-head">' +
              '<div><h2 class="card-title">Rekap Resmi Kemahasiswaan Unsri</h2><p class="card-sub">Cut-off per <strong>' + esc(d.cutoff) + '</strong> · Total Prestasi Final: <strong>' + d.totalPrestasi + '</strong> · Mahasiswa Unik (IKU 3): <strong>' + d.totalMahasiswaUnik + '</strong></p></div>' +
              '<div class="flex-gap no-print">' +
                '<button class="btn btn-sm" id="btn-csv">' + ikon('download', 15) + ' Ekspor CSV / Excel</button>' +
                '<button class="btn btn-primary btn-sm" onclick="window.print()">' + ikon('printer', 15) + ' Cetak Laporan PDF</button>' +
              '</div>' +
            '</div>' +
            '<div class="tabs no-print">' +
              [['r1', 'R1 Gabungan'], ['r2', 'R2 Kemendiktisaintek'], ['r3', 'R3 Juara Mandiri'], ['r4', 'R4 Rincian IKU 3'], ['r5', 'R5 Bobot']].map(function (t) {
                return '<button type="button" class="tab' + (tab === t[0] ? ' active' : '') + '" data-rt="' + t[0] + '">' + t[1] + '</button>';
              }).join('') +
            '</div>' +
            '<div class="tbl-wrap">' + tbl + '</div>' +
          '</div>';

        ctx.nanti(function (el) {
          el.querySelectorAll('[data-rt]').forEach(function (b) {
            b.addEventListener('click', function () { window.HST.rekapTab = b.getAttribute('data-rt'); Router.muatUlang(); });
          });
          el.querySelector('#btn-csv').addEventListener('click', function () {
            var rows = (d.r4 || []).map(function (x) { return [x.id, x.nama, x.nim, x.fakultas, x.prodi, x.judulLomba, x.kategoriKegiatan, x.capaianPrestasi, x.noSk, x.penyelenggara, x.tanggalMulai, x.urlBerita]; });
            unduhCsv('Rekap_Mawapres_Unsri_' + d.cutoff + '.csv', ['ID', 'Nama', 'NIM', 'Fakultas', 'Prodi', 'Judul Lomba', 'Tingkat', 'Capaian', 'No SK', 'Penyelenggara', 'Tanggal Mulai', 'URL Berita'], rows);
            toast('File CSV berhasil diunduh (tanpa NIK & Rekening).', 'ok');
          });
        });
      });
    }
  });

  // =========================================================================
  // 4. GANTI NO. HP, REFERENSI PRODI & BOBOT, PENGGUNA STAF
  // =========================================================================
  Router.daftar('admin-gantihp', {
    judul: 'Verifikasi Ganti No. HP',
    muat: function () { return [['staf.gantiHpList', {}]]; },
    render: function (ctx) {
      return Q('staf.gantiHpList', {}).then(function (d) {
        if (ctx.basi()) return;
        var items = d.items || [];
        ctx.el.innerHTML = '<div class="card"><div class="card-head"><h2 class="card-title">Pengajuan Ganti Nomor WA Mahasiswa</h2></div>' +
          (items.length ? '<div class="tbl-wrap"><table><thead><tr><th>Mahasiswa</th><th>No. Lama → Baru</th><th>Alasan</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
            items.map(function (g) {
              return '<tr><td><strong>' + esc(g.nama) + '</strong><div class="mono muted" style="font-size:12px">' + esc(g.nim) + '</div></td><td class="mono">' + esc(g.noWaLama) + ' → <strong>' + esc(g.noWaBaru) + '</strong></td><td>' + esc(g.alasan) + '</td><td>' + badgeStatus(g.status) + '</td><td>' +
                (g.status === 'Menunggu' ? '<div class="flex-gap"><button class="btn btn-ok btn-sm" data-ghp="' + esc(g.id) + '" data-v="Disetujui">Setujui</button><button class="btn btn-danger btn-sm" data-ghp="' + esc(g.id) + '" data-v="Ditolak">Tolak</button></div>' : '-') + '</td></tr>';
            }).join('') + '</tbody></table></div>' : '<div class="empty">Tidak ada pengajuan ganti nomor HP.</div>') + '</div>';
        ctx.nanti(function (el) {
          el.querySelectorAll('[data-ghp]').forEach(function (b) {
            b.addEventListener('click', function () {
              T('staf.prosesGantiHp', { id: b.getAttribute('data-ghp'), status: b.getAttribute('data-v') }, { sesudah: [['staf.gantiHpList', {}]] }).then(function () {
                toast('Pengajuan ganti HP diproses.', 'ok'); Router.muatUlang();
              });
            });
          });
        });
      });
    }
  });

  Router.daftar('admin-referensi', {
    judul: 'Referensi Prodi & Bobot',
    muat: function () { return [['admin.referensiList', {}]]; },
    render: function (ctx) {
      return Q('admin.referensiList', {}).then(function (d) {
        if (ctx.basi()) return;
        ctx.el.innerHTML =
          '<div class="grid grid-2">' +
            '<div class="card"><div class="card-head"><div><h3 class="card-title">Program Studi Unsri (' + (d.prodi || []).length + ')</h3><p class="card-sub">Diambil dinamis dari Sheet Referensi</p></div></div>' +
              '<div class="tbl-wrap" style="max-height:420px;overflow-y:auto"><table><thead><tr><th>Singkatan</th><th>Program Studi</th><th>Jenjang</th><th>Status</th></tr></thead><tbody>' +
              (d.prodi || []).map(function (p) { return '<tr><td><strong>' + esc(p.singkatan) + '</strong></td><td>' + esc(p.prodi) + '</td><td>' + esc(p.jenjang) + '</td><td>' + badgeStatus(p.statusAktif === 'Aktif' ? 'Final' : 'Draft') + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
            '<div class="card"><div class="card-head"><div><h3 class="card-title">Konstanta Bobot Prestasi</h3><p class="card-sub">Digunakan pada Rekap R5</p></div></div>' +
              '<div class="tbl-wrap"><table><thead><tr><th>Tingkat</th><th>Capaian</th><th>Bobot</th></tr></thead><tbody>' +
              (d.bobot || []).map(function (b) { return '<tr><td>' + esc(b.tingkat) + '</td><td>' + esc(b.capaian) + '</td><td class="mono"><strong>' + esc(b.nilai) + '</strong></td></tr>'; }).join('') + '</tbody></table></div></div>' +
          '</div>';
      });
    }
  });

  // =========================================================================
  // 5. NOTIFIKASI WA (FONNTE) & CRM KONTAK
  // =========================================================================
  Router.daftar('admin-notif', {
    judul: 'Notifikasi WA (Fonnte) & CRM',
    muat: function () { return [['notif.status', {}], ['crm.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('notif.status', {}), Q('crm.list', {})]).then(function (res) {
        if (ctx.basi()) return;
        var nf = res[0] || {}, crm = (res[1] && res[1].items) || [];
        ctx.el.innerHTML =
          '<div class="grid grid-2 mb-2">' +
            '<div class="card"><div class="card-head"><div><h3 class="card-title">Status Integrasi Fonnte API</h3><p class="card-sub">Token disimpan aman di Script Properties</p></div><span class="badge ' + (nf.fonnteAda ? 'b-final' : 'b-warn') + '">' + (nf.fonnteAda ? 'Terpasang: ' + esc(nf.fonnteSamar) : 'Belum Diset') + '</span></div>' +
              '<form id="f-blast">' +
                '<div class="field"><label>Judul Broadcast WA</label><input type="text" id="bl-judul" placeholder="Info Penutupan Rekap Triwulan IV" required></div>' +
                '<div class="field"><label>Pesan (gunakan {nama})</label><textarea id="bl-pesan" placeholder="Halo {nama}, batas pengumpulan berkas prestasi..." required></textarea></div>' +
                '<div class="flex-gap"><button type="submit" class="btn btn-primary btn-sm">Kirim Blast Ber-Batch</button><button type="button" class="btn btn-sm" id="btn-kuras">Proses Antrean Sekarang</button></div>' +
              '</form></div>' +
            '<div class="card"><div class="card-head"><div><h3 class="card-title">CRM Kontak (' + crm.length + ')</h3><p class="card-sub">Sinkronisasi mahasiswa + validasi WA Fonnte</p></div><div class="flex-gap"><button class="btn btn-sm" id="btn-sync">Sync CRM</button><button class="btn btn-sm" id="btn-valwa">Cek WA</button></div></div>' +
              '<div class="tbl-wrap" style="max-height:260px;overflow-y:auto"><table><thead><tr><th>Nama</th><th>No. WA</th><th>Status WA</th><th>Opt-Out</th></tr></thead><tbody>' +
              crm.map(function (c) { return '<tr><td><strong>' + esc(c.nama) + '</strong><div class="muted" style="font-size:12px">' + esc(c.tag) + '</div></td><td class="mono">' + esc(c.noWa) + '</td><td>' + badgeStatus(c.statusWa === 'Terdaftar' ? 'Final' : 'Draft') + '</td><td>' + esc(c.optOut) + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
          '</div>';
        ctx.nanti(function (el) {
          el.querySelector('#f-blast').addEventListener('submit', function (e) {
            e.preventDefault();
            T('notif.blastBuat', { judul: el.querySelector('#bl-judul').value, pesan: el.querySelector('#bl-pesan').value, segmen: 'Semua' }).then(function (r) {
              toast('Blast dijadwalkan untuk ' + r.total + ' kontak.', 'ok'); el.querySelector('#f-blast').reset();
            }).catch(function (err) { toast(err.message, 'bad'); });
          });
          el.querySelector('#btn-kuras').addEventListener('click', function () { T('notif.kuras', {}).then(function (r) { toast('Antrean diproses: ' + (r.diproses || 0), 'ok'); }); });
          el.querySelector('#btn-sync').addEventListener('click', function () { T('crm.sync', {}, { sesudah: [['crm.list', {}]] }).then(function () { toast('CRM berhasil disinkronkan.', 'ok'); Router.muatUlang(); }); });
          el.querySelector('#btn-valwa').addEventListener('click', function () { T('notif.validasiWa', {}, { sesudah: [['crm.list', {}]] }).then(function (r) { toast('Validasi WA selesai (' + r.dicek + ' nomor).', 'ok'); Router.muatUlang(); }).catch(function (err) { toast(err.message, 'bad'); }); });
        });
      });
    }
  });

  // =========================================================================
  // 6. MESIN SURAT (gas-doc-engine) & MIGRASI DATABASE (gas-migrasi-database)
  // =========================================================================
  Router.daftar('admin-dokumen', {
    judul: 'Mesin Surat Ber-QR',
    muat: function () { return [['doc.templateList', {}], ['doc.dokumenList', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('doc.templateList', {}), Q('doc.dokumenList', {})]).then(function (res) {
        if (ctx.basi()) return;
        var tpls = (res[0] && res[0].items) || [], docs = (res[1] && res[1].items) || [];
        ctx.el.innerHTML =
          '<div class="grid grid-2">' +
            '<div class="card"><h3 class="card-title mb-2">Terbitkan Surat Keterangan / SK</h3>' +
              '<form id="f-doc">' +
                '<div class="field"><label>Template Dokumen</label><select id="doc-tpl">' + tpls.map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.nama) + ' (' + esc(t.kode) + ')</option>'; }).join('') + '</select></div>' +
                '<div class="field"><label>Nama Mahasiswa</label><input type="text" id="doc-nama" required></div>' +
                '<div class="field"><label>NIM</label><input type="text" id="doc-nim" required></div>' +
                '<div class="field"><label>Ringkasan Prestasi</label><input type="text" id="doc-pres" required></div>' +
                '<button type="submit" class="btn btn-primary">Buat Draf Dokumen</button>' +
              '</form></div>' +
            '<div class="card"><h3 class="card-title mb-2">Daftar Dokumen Resmi (' + docs.length + ')</h3>' +
              '<div class="tbl-wrap"><table><thead><tr><th>Nomor / Kode QR</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
              docs.map(function (d) {
                return '<tr><td><strong>' + esc(d.nomor || '(Menunggu TTD)') + '</strong><div class="mono muted" style="font-size:11.5px">' + esc(d.kodeVerifikasi) + '</div></td><td>' + badgeStatus(d.status === 'TERBIT' ? 'Final' : 'Diajukan') + '</td><td>' +
                  (d.status !== 'TERBIT' ? '<button class="btn btn-ok btn-sm" data-ttd="' + esc(d.id) + '">Setujui &amp; Terbitkan</button>' : '<span class="muted" style="font-size:12px">Beku</span>') + '</td></tr>';
              }).join('') + '</tbody></table></div></div>' +
          '</div>';
        ctx.nanti(function (el) {
          el.querySelector('#f-doc').addEventListener('submit', function (e) {
            e.preventDefault();
            T('doc.buatDokumen', { templateId: el.querySelector('#doc-tpl').value, dataIsian: { NAMA_MAHASISWA: el.querySelector('#doc-nama').value, NIM: el.querySelector('#doc-nim').value, PRESTASI: el.querySelector('#doc-pres').value } }, { sesudah: [['doc.dokumenList', {}]] }).then(function () {
              toast('Dokumen dibuat, menunggu persetujuan TTD.', 'ok'); Router.muatUlang();
            });
          });
          el.querySelectorAll('[data-ttd]').forEach(function (b) {
            b.addEventListener('click', function () {
              T('doc.setujuiTtd', { dokumenId: b.getAttribute('data-ttd') }, { sesudah: [['doc.dokumenList', {}]] }).then(function () {
                toast('Dokumen resmi diterbitkan ber-QR!', 'ok'); Router.muatUlang();
              }).catch(function (err) { toast(err.message, 'bad'); });
            });
          });
        });
      });
    }
  });

  Router.daftar('admin-migrasi', {
    judul: 'Migrasi & Delta-Sync Database',
    render: function (ctx) {
      ctx.el.innerHTML =
        '<div class="card">' +
          '<h2 class="card-title mb-1">Utilitas Migrasi Antar-Spreadsheet</h2>' +
          '<p class="muted mb-2" style="font-size:14px">Spreadsheet lama hanya dibaca (tidak disentuh). Gunakan <strong>Pindai (Dry-Run)</strong> terlebih dahulu sebelum mengeksekusi upsert idempoten.</p>' +
          '<div class="field"><label for="mig-id">ID atau Tautan Spreadsheet Lama</label><input type="text" id="mig-id" placeholder="https://docs.google.com/spreadsheets/d/..."></div>' +
          '<div class="flex-gap"><button class="btn" id="btn-mig-pindai">1. Pindai (Dry-Run)</button><button class="btn btn-primary" id="btn-mig-exec">2. Eksekusi Delta-Sync</button></div>' +
          '<div id="mig-out" class="mt-2"></div>' +
        '</div>';
      ctx.nanti(function (el) {
        var run = function (act) {
          var id = el.querySelector('#mig-id').value.trim();
          T(act, { spreadsheetId: id }).then(function (r) {
            el.querySelector('#mig-out').innerHTML = '<div class="card" style="background:var(--surface-2)"><strong>Mode: ' + esc(r.mode) + ' — ' + esc(r.sumberNama) + '</strong><ul class="mt-1">' +
              (r.laporan || []).map(function (l) { return '<li><strong>' + esc(l.sheet) + '</strong>: +' + l.inserted + ' baru, ' + l.updated + ' diperbarui, ' + l.skipped + ' dilewati</li>'; }).join('') + '</ul></div>';
            toast('Proses ' + r.mode + ' selesai.', 'ok');
          }).catch(function (err) { toast(err.message, 'bad'); });
        };
        el.querySelector('#btn-mig-pindai').addEventListener('click', function () { run('migrasi.pindai'); });
        el.querySelector('#btn-mig-exec').addEventListener('click', function () { run('migrasi.eksekusi'); });
      });
    }
  });

  // =========================================================================
  // 7. PENGGUNA STAF, PENGATURAN & SCRIPT PROPERTIES, LOG AKTIVITAS
  // =========================================================================
  Router.daftar('admin-pengguna', {
    judul: 'Pengguna Staf',
    muat: function () { return [['admin.penggunaList', {}]]; },
    render: function (ctx) {
      return Q('admin.penggunaList', {}).then(function (d) {
        if (ctx.basi()) return;
        ctx.el.innerHTML =
          '<div class="grid grid-2">' +
            '<div class="card"><h3 class="card-title mb-2">Tambah / Ubah Akun Staf</h3><form id="f-usr">' +
              '<div class="field"><label>Email Google Staf</label><input type="email" id="u-em" required></div>' +
              '<div class="field"><label>Nama Lengkap</label><input type="text" id="u-nm" required></div>' +
              '<div class="field"><label>Peran</label><select id="u-pr"><option>Petugas</option><option>Admin</option><option>Superadmin</option></select></div>' +
              '<button type="submit" class="btn btn-primary">Simpan Pengguna</button></form></div>' +
            '<div class="card"><h3 class="card-title mb-2">Daftar Staf Terdaftar</h3><div class="tbl-wrap"><table><thead><tr><th>Nama &amp; Email</th><th>Peran</th><th>Status</th></tr></thead><tbody>' +
              (d.items || []).map(function (u) { return '<tr><td><strong>' + esc(u.nama) + '</strong><div class="muted" style="font-size:12px">' + esc(u.email) + '</div></td><td><span class="badge b-info">' + esc(u.peran) + '</span></td><td>' + badgeStatus(u.statusAktif === 'Aktif' ? 'Final' : 'Draft') + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
          '</div>';
        ctx.nanti(function (el) {
          el.querySelector('#f-usr').addEventListener('submit', function (e) {
            e.preventDefault();
            T('admin.simpanPengguna', { email: el.querySelector('#u-em').value, nama: el.querySelector('#u-nm').value, peran: el.querySelector('#u-pr').value, statusAktif: 'Aktif' }, { sesudah: [['admin.penggunaList', {}]] }).then(function () {
              toast('Pengguna staf disimpan.', 'ok'); Router.muatUlang();
            });
          });
        });
      });
    }
  });

  Router.daftar('admin-pengaturan', {
    judul: 'Pengaturan & Rahasia API',
    muat: function () { return [['admin.pengaturanGet', {}]]; },
    render: function (ctx) {
      return Q('admin.pengaturanGet', {}).then(function (d) {
        if (ctx.basi()) return;
        var rah = d.rahasia || {};
        ctx.el.innerHTML =
          '<div class="grid grid-2">' +
            '<div class="card"><h3 class="card-title mb-1">Rahasia Script Properties</h3><p class="muted mb-2" style="font-size:13.5px">Nilai lama tidak pernah ditampilkan mentah. Kosongkan jika tidak ingin mengubah.</p>' +
              '<form id="f-rah">' +
                Object.keys(rah).map(function (k) {
                  return '<div class="field"><label>' + esc(k) + ' <span class="badge ' + (rah[k].ada ? 'b-final' : 'b-draft') + '">' + (rah[k].ada ? esc(rah[k].samar) : 'Kosong') + '</span></label><input type="password" data-rk="' + esc(k) + '" placeholder="Isi nilai baru atau __HAPUS__"></div>';
                }).join('') +
                '<div class="flex-gap"><button type="submit" class="btn btn-primary">Simpan Rahasia</button><button type="button" class="btn" id="btn-clear-cache">' + ikon('refresh', 15) + ' Bersihkan Cache Server</button></div>' +
              '</form></div>' +
            '<div class="card"><h3 class="card-title mb-2">Pengaturan Umum Aplikasi</h3><form id="f-set">' +
              (d.pengaturan || []).map(function (s) {
                return '<div class="field"><label>' + esc(s.id) + '</label><input type="text" data-sk="' + esc(s.id) + '" value="' + esc(s.nilai) + '"><span class="hint">' + esc(s.keterangan || '') + '</span></div>';
              }).join('') +
              '<button type="submit" class="btn btn-primary">Simpan Pengaturan</button></form></div>' +
          '</div>';
        ctx.nanti(function (el) {
          el.querySelector('#f-rah').addEventListener('submit', function (e) {
            e.preventDefault();
            var pay = {};
            el.querySelectorAll('[data-rk]').forEach(function (i) { if (i.value.trim()) pay[i.getAttribute('data-rk')] = i.value.trim(); });
            T('admin.simpanRahasia', pay, { sesudah: [['admin.pengaturanGet', {}]] }).then(function () { toast('Rahasia Script Properties diperbarui.', 'ok'); Router.muatUlang(); });
          });
          el.querySelector('#f-set').addEventListener('submit', function (e) {
            e.preventDefault();
            var items = {};
            el.querySelectorAll('[data-sk]').forEach(function (i) { items[i.getAttribute('data-sk')] = i.value; });
            T('admin.simpanPengaturan', { items: items }, { sesudah: [['admin.pengaturanGet', {}]] }).then(function () { toast('Pengaturan umum disimpan.', 'ok'); Router.muatUlang(); });
          });
          el.querySelector('#btn-clear-cache').addEventListener('click', function () {
            T('admin.bersihkanCache', {}).then(function () { Data.hapusSemua(); toast('Cache server & lokal dibersihkan.', 'ok'); });
          });
        });
      });
    }
  });

  Router.daftar('admin-log', {
    judul: 'Log Aktivitas',
    muat: function () { return [['admin.logList', {}]]; },
    render: function (ctx) {
      return Q('admin.logList', {}).then(function (d) {
        if (ctx.basi()) return;
        ctx.el.innerHTML = '<div class="card"><div class="card-head"><h2 class="card-title">Log Aktivitas Sistem (Teredaksi Otomatis)</h2></div><div class="tbl-wrap"><table><thead><tr><th>Waktu</th><th>Pelaku</th><th>Aksi</th><th>Target</th><th>Keterangan</th></tr></thead><tbody>' +
          (d.items || []).map(function (l) { return '<tr><td class="mono" style="font-size:12px">' + esc(l.waktu) + '</td><td>' + esc(l.pelaku) + '</td><td><span class="badge b-info">' + esc(l.aksi) + '</span></td><td class="mono">' + esc(l.target) + '</td><td style="font-size:13px">' + esc(l.keterangan) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
      });
    }
  });
})();
