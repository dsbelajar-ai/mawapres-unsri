/**
 * js/pages-public.js — Halaman Portal Publik (Data Final + Grafik SVG + Verifikasi QR)
 * serta Halaman Autentikasi (Mahasiswa OTP WhatsApp, Pendaftaran, OAuth Staf, Darurat).
 */
(function () {
  function badgeStatus(st, stFinal) {
    var s = stFinal === 'Final' ? 'Final' : (stFinal === 'Ditolak' ? 'Ditolak' : (st || 'Draft'));
    var cls = s === 'Final' || s === 'Disetujui Petugas' ? 'b-final' :
              s === 'Diajukan' ? 'b-diajukan' :
              s === 'Perlu Perbaikan' ? 'b-perbaikan' :
              s === 'Ditolak' ? 'b-ditolak' : 'b-draft';
    return '<span class="badge ' + cls + '">' + esc(s) + '</span>';
  }
  window.badgeStatus = badgeStatus;

  function renderBarChart(obj, gold) {
    var keys = Object.keys(obj || {}).sort(function (a, b) { return obj[b] - obj[a]; });
    if (!keys.length) return '<p class="muted">Belum ada data final pada periode ini.</p>';
    var max = Math.max.apply(null, keys.map(function (k) { return obj[k]; })) || 1;
    return keys.map(function (k) {
      var pct = Math.max(4, Math.round((obj[k] / max) * 100));
      return '<div class="bar-row"><span style="font-weight:600">' + esc(k) + '</span>' +
        '<div class="bar-track"><div class="bar-fill' + (gold ? ' gold' : '') + '" style="width:' + pct + '%"></div></div>' +
        '<span class="mono" style="text-align:right;font-weight:700">' + obj[k] + '</span></div>';
    }).join('');
  }
  window.renderBarChart = renderBarChart;

  // =========================================================================
  // 1. PORTAL PUBLIK (DATA FINAL — TANPA NIK, NO. HP, NO. REKENING)
  // =========================================================================
  Router.daftar('publik', {
    publik: true,
    judul: 'Portal Data Mahasiswa Berprestasi',
    muat: function () { return [['public.stats', {}], ['public.list', {}]]; },
    render: function (ctx) {
      var st = window.HST.publik || { q: '', fakultas: '', tingkat: '' };
      return Promise.all([
        Q('public.stats', {}),
        Q('public.list', { q: st.q, fakultas: st.fakultas, tingkat: st.tingkat })
      ]).then(function (res) {
        if (ctx.basi()) return;
        var stats = res[0] || { totalFinal: 0, totalMahasiswaUnik: 0, perFakultas: {}, perTingkat: {} };
        var list = (res[1] && res[1].items) || [];
        var faks = Object.keys(stats.perFakultas || {}).sort();

        ctx.el.innerHTML =
          '<section class="hero">' +
            '<div class="hero-eyebrow">' + ikon('award', 15) + ' Direktorat Kemahasiswaan Universitas Sriwijaya</div>' +
            '<h1>Portal Mahasiswa Berprestasi Unsri</h1>' +
            '<p>Data resmi capaian prestasi mahasiswa Universitas Sriwijaya yang telah diverifikasi dan ditetapkan final untuk pelaporan IKU 3 dan rekap kemahasiswaan.</p>' +
            '<div class="hero-actions">' +
              (!Sesi.me
                ? '<a class="btn btn-gold" href="#/masuk">' + ikon('user', 17) + ' Masuk / Ajukan Prestasi</a>' +
                  '<a class="btn" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)" href="#/masuk-staf">' + ikon('shield', 17) + ' Portal Staf &amp; Admin</a>'
                : '<a class="btn btn-gold" href="#/' + (Sesi.me.role === 'Mahasiswa' ? 'mhs-beranda' : 'admin-dasbor') + '">Ke Dasbor Saya ' + ikon('arrowRight', 16) + '</a>') +
              '<button type="button" class="btn" id="btn-cek-qr" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)">' + ikon('qr', 17) + ' Verifikasi Surat</button>' +
            '</div>' +
          '</section>' +

          '<div class="grid grid-4 mb-2">' +
            '<div class="kpi kpi-navy"><span class="kpi-label">Total Prestasi Final</span><span class="kpi-val">' + (stats.totalFinal || 0) + '</span></div>' +
            '<div class="kpi kpi-accent"><span class="kpi-label">Mahasiswa Unik (IKU 3)</span><span class="kpi-val">' + (stats.totalMahasiswaUnik || 0) + '</span></div>' +
            '<div class="kpi"><span class="kpi-label">Tingkat Internasional</span><span class="kpi-val">' + ((stats.perTingkat && stats.perTingkat['Internasional']) || 0) + '</span></div>' +
            '<div class="kpi"><span class="kpi-label">Tingkat Nasional</span><span class="kpi-val">' + ((stats.perTingkat && stats.perTingkat['Nasional']) || 0) + '</span></div>' +
          '</div>' +

          '<div class="grid grid-2 mb-2">' +
            '<div class="card"><div class="card-head"><div><h2 class="card-title">Distribusi per Fakultas</h2><p class="card-sub">Data berstatus Final</p></div></div>' + renderBarChart(stats.perFakultas, false) + '</div>' +
            '<div class="card"><div class="card-head"><div><h2 class="card-title">Sebaran Tingkat Kegiatan</h2><p class="card-sub">Internasional, Nasional &amp; Wilayah</p></div></div>' + renderBarChart(stats.perTingkat, true) + '</div>' +
          '</div>' +

          '<div class="card">' +
            '<div class="card-head">' +
              '<div><h2 class="card-title">Daftar Prestasi Terverifikasi Final</h2><p class="card-sub">Privasi terjaga: NIK, No. HP, dan Nomor Rekening tidak ditampilkan di halaman publik.</p></div>' +
            '</div>' +
            '<div class="input-row mb-2">' +
              '<input type="text" id="pub-q" placeholder="Cari nama mahasiswa, NIM, judul lomba..." value="' + esc(st.q) + '" style="flex:2;min-width:200px">' +
              '<select id="pub-fak" style="flex:1;min-width:150px"><option value="">Semua Fakultas</option>' + faks.map(function (f) { return '<option value="' + esc(f) + '"' + (st.fakultas === f ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('') + '</select>' +
              '<select id="pub-tgk" style="flex:1;min-width:150px"><option value="">Semua Tingkat</option>' + ['Internasional', 'Nasional', 'Provinsi/Wilayah'].map(function (t) { return '<option value="' + t + '"' + (st.tingkat === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>' +
            '</div>' +
            (list.length ? '<div class="tbl-wrap"><table><thead><tr><th>Mahasiswa</th><th>Fakultas / Prodi</th><th>Kegiatan &amp; Lomba</th><th>Tingkat</th><th>Capaian</th><th>Tahun</th></tr></thead><tbody>' +
              list.map(function (r) {
                return '<tr>' +
                  '<td><strong>' + esc(r.namaKetua) + '</strong><div class="muted mono" style="font-size:12px">' + esc(r.nimKetua) + '</div></td>' +
                  '<td><strong>' + esc(r.singkatanFakultas) + '</strong><div class="muted" style="font-size:12.5px">' + esc(r.prodiKetua) + '</div></td>' +
                  '<td><strong>' + esc(r.judulLomba) + '</strong><div class="muted" style="font-size:12.5px">' + esc(r.namaKegiatan) + ' · ' + esc(r.namaPenyelenggara) + '</div></td>' +
                  '<td><span class="badge b-info">' + esc(r.kategoriKegiatan) + '</span></td>' +
                  '<td><span class="badge b-final">' + esc(r.capaianPrestasi) + '</span></td>' +
                  '<td class="mono">' + esc(r.tahunKegiatan) + '</td>' +
                '</tr>';
              }).join('') + '</tbody></table></div>' : '<div class="empty">Tidak ada data prestasi final yang cocok dengan filter.</div>') +
          '</div>';

        ctx.nanti(function (el) {
          var apply = debounce(function () {
            window.HST.publik = {
              q: el.querySelector('#pub-q').value,
              fakultas: el.querySelector('#pub-fak').value,
              tingkat: el.querySelector('#pub-tgk').value
            };
            Router.muatUlang();
          }, 220);
          el.querySelector('#pub-q').addEventListener('input', apply);
          el.querySelector('#pub-fak').addEventListener('change', apply);
          el.querySelector('#pub-tgk').addEventListener('change', apply);
          el.querySelector('#btn-cek-qr').addEventListener('click', bukaModalVerifikasiSurat);
        });
      });
    }
  });

  function bukaModalVerifikasiSurat() {
    window.bukaModal('Verifikasi Keaslian Surat Resmi',
      '<p class="muted mb-2">Masukkan 20 karakter kode verifikasi yang tertera pada QR Code dokumen kemahasiswaan Unsri.</p>' +
      '<div class="field"><label for="in-verif-kode">Kode Verifikasi</label><input type="text" id="in-verif-kode" placeholder="Contoh: UNSRI2026MAPRES0001A"></div>' +
      '<div id="hasil-verif" class="mt-2"></div>' +
      '<div class="flex-gap mt-2"><button class="btn btn-primary" id="btn-go-verif">Periksa Keaslian</button><button class="btn" onclick="tutupModal()">Tutup</button></div>',
      function (box) {
        box.querySelector('#btn-go-verif').addEventListener('click', function () {
          var kode = box.querySelector('#in-verif-kode').value.trim();
          var out = box.querySelector('#hasil-verif');
          if (!kode) { out.innerHTML = '<p class="err">Masukkan kode verifikasi.</p>'; return; }
          Q('doc.verifikasiPublik', { kode: kode }, { paksa: true }).then(function (r) {
            out.innerHTML = r.valid
              ? '<div class="card" style="background:var(--ok-bg);border-color:var(--ok)"><strong style="color:var(--ok)">DOKUMEN ASLI &amp; TERVERIFIKASI</strong><p class="mt-1">Nomor: <code>' + esc(r.nomor) + '</code><br>Jenis: ' + esc(r.namaTemplate) + '<br>Terbit: ' + esc(r.terbit) + '</p></div>'
              : '<div class="card" style="background:var(--bad-bg);border-color:var(--bad)"><strong style="color:var(--bad)">TIDAK DITEMUKAN / TIDAK VALID</strong><p class="mt-1">' + esc(r.pesan || '') + '</p></div>';
          });
        });
      });
  }

  // =========================================================================
  // 2. MASUK & DAFTAR MAHASISWA (OTP WHATSAPP VIA FONNTE)
  // =========================================================================
  Router.daftar('masuk', {
    publik: true,
    judul: 'Masuk Mahasiswa',
    muat: function () { return [['auth.config', {}]]; },
    render: function (ctx) {
      return Q('auth.config', {}).then(function (cfg) {
        if (ctx.basi()) return;
        var tab = window.HST.masukTab || 'login';
        var stepOtp = window.HST.otpState || null;
        var ref = (cfg && cfg.referensi) || [];
        var faks = [];
        ref.forEach(function (r) { if (faks.indexOf(r.fakultas) === -1) faks.push(r.fakultas); });

        if (stepOtp) {
          ctx.el.innerHTML =
            '<div class="auth-wrap"><div class="card">' +
              '<div class="flex-between mb-2"><img src="./assets/logo-unsri.png" alt="Logo Unsri" style="width:44px;height:44px;object-fit:contain"><span class="badge b-info">Verifikasi OTP WhatsApp</span></div>' +
              '<h2>Masukkan 6 Digit OTP</h2>' +
              '<p class="muted mt-1 mb-2">Kode OTP dikirim ke WhatsApp <strong>' + esc(stepOtp.noWaTersamar) + '</strong> untuk NIM <span class="mono">' + esc(stepOtp.nim) + '</span>.</p>' +
              (window.CONFIG.USE_MOCK ? '<p class="badge b-warn mb-2">Mode Demo: masukkan kode 123456</p>' : '') +
              '<form id="f-otp">' +
                '<div class="field"><label for="in-otp">Kode OTP</label><input type="text" id="in-otp" class="otp-input" inputmode="numeric" maxlength="6" placeholder="••••••" required></div>' +
                '<button type="submit" class="btn btn-primary btn-block" id="btn-verif-otp">Verifikasi &amp; Masuk</button>' +
              '</form>' +
              '<div class="flex-between mt-2"><button class="btn btn-ghost btn-sm" id="btn-otp-batal">' + ikon('arrowLeft', 15) + ' Ganti NIM</button><a class="btn btn-ghost btn-sm" href="#/publik">Kembali ke Portal</a></div>' +
            '</div></div>';

          ctx.nanti(function (el) {
            el.querySelector('#in-otp').focus();
            el.querySelector('#btn-otp-batal').addEventListener('click', function () { window.HST.otpState = null; Router.tampilkan(); });
            el.querySelector('#f-otp').addEventListener('submit', function (e) {
              e.preventDefault();
              var otp = el.querySelector('#in-otp').value.trim();
              var btn = el.querySelector('#btn-verif-otp');
              btn.disabled = true; btn.textContent = 'Memverifikasi...';
              T('auth.verifikasiOtp', { nim: stepOtp.nim, otp: otp }, {
                lengkap: true,
                sesudah: [['auth.boot', {}], ['mhs.dashboard', {}]]
              }).then(function (res) {
                window.HST.otpState = null;
                window.selesaikanLogin(res, 'mhs-beranda');
              }).catch(function (err) {
                btn.disabled = false; btn.textContent = 'Verifikasi & Masuk';
                toast(err.message, 'bad');
              });
            });
          });
          return;
        }

        ctx.el.innerHTML =
          '<div class="auth-wrap"><div class="card">' +
            '<div class="flex-gap mb-2"><img src="./assets/logo-unsri.png" alt="Logo Unsri" style="width:46px;height:46px;object-fit:contain"><div><h2 style="font-size:19px">Portal Mahasiswa Berprestasi</h2><p class="muted" style="font-size:13px">Universitas Sriwijaya</p></div></div>' +
            '<div class="tabs">' +
              '<button type="button" class="tab' + (tab === 'login' ? ' active' : '') + '" data-tab="login">Masuk Mahasiswa</button>' +
              '<button type="button" class="tab' + (tab === 'daftar' ? ' active' : '') + '" data-tab="daftar">Daftar Akun Baru</button>' +
            '</div>' +
            (tab === 'login'
              ? '<form id="f-login-mhs">' +
                  '<div class="field"><label for="l-nim">NIM <span class="req">*</span></label><input type="text" id="l-nim" inputmode="numeric" placeholder="09021282227045" value="' + (window.CONFIG.USE_MOCK ? '09021282227045' : '') + '" required></div>' +
                  '<div class="field"><label for="l-wa">Nomor WhatsApp Terdaftar <span class="req">*</span></label><input type="tel" id="l-wa" inputmode="tel" placeholder="081234567890" value="' + (window.CONFIG.USE_MOCK ? '081234567890' : '') + '" required><span class="hint">OTP dikirim otomatis ke WhatsApp via Fonnte.</span></div>' +
                  '<button type="submit" class="btn btn-primary btn-block" id="btn-minta-otp">Kirim Kode OTP WhatsApp</button>' +
                '</form>'
              : '<form id="f-daftar-mhs">' +
                  '<div class="field"><label for="d-nama">Nama Lengkap <span class="req">*</span></label><input type="text" id="d-nama" required></div>' +
                  '<div class="grid grid-2">' +
                    '<div class="field"><label for="d-nim">NIM <span class="req">*</span></label><input type="text" id="d-nim" inputmode="numeric" required></div>' +
                    '<div class="field"><label for="d-angk">Angkatan</label><input type="number" id="d-angk" value="2023"></div>' +
                  '</div>' +
                  '<div class="field"><label for="d-email">Email Mahasiswa <span class="req">*</span></label><input type="email" id="d-email" placeholder="nama@student.unsri.ac.id" required></div>' +
                  '<div class="field"><label for="d-wa">Nomor WhatsApp Aktif <span class="req">*</span></label><input type="tel" id="d-wa" placeholder="0812xxxxxxxx" required></div>' +
                  '<div class="field"><label for="d-fak">Fakultas <span class="req">*</span></label><select id="d-fak" required><option value="">-- Pilih Fakultas --</option>' + faks.map(function (f) { return '<option value="' + esc(f) + '">' + esc(f) + '</option>'; }).join('') + '</select></div>' +
                  '<div class="field"><label for="d-prodi">Program Studi <span class="req">*</span></label><select id="d-prodi" required><option value="">-- Pilih Fakultas Dahulu --</option></select></div>' +
                  '<button type="submit" class="btn btn-primary btn-block" id="btn-daftar">Daftar &amp; Kirim OTP</button>' +
                '</form>') +
            '<div class="flex-between mt-3" style="border-top:1px solid var(--line);padding-top:14px">' +
              '<a href="#/masuk-staf" style="font-size:13.5px;font-weight:600">' + ikon('shield', 14) + ' Masuk Staf / Admin</a>' +
              '<a href="#/publik" class="muted" style="font-size:13.5px">Lihat Data Publik</a>' +
            '</div>' +
          '</div></div>';

        ctx.nanti(function (el) {
          el.querySelectorAll('[data-tab]').forEach(function (b) {
            b.addEventListener('click', function () { window.HST.masukTab = b.getAttribute('data-tab'); Router.tampilkan(); });
          });
          var fLog = el.querySelector('#f-login-mhs');
          if (fLog) {
            fLog.addEventListener('submit', function (e) {
              e.preventDefault();
              var btn = el.querySelector('#btn-minta-otp');
              btn.disabled = true; btn.textContent = 'Mengirim OTP...';
              T('auth.mintaOtp', { nim: el.querySelector('#l-nim').value, noWa: el.querySelector('#l-wa').value }).then(function (r) {
                window.HST.otpState = r;
                toast(r.pesan || 'OTP terkirim', 'ok');
                Router.tampilkan();
              }).catch(function (err) { btn.disabled = false; btn.textContent = 'Kirim Kode OTP WhatsApp'; toast(err.message, 'bad'); });
            });
          }
          var fDaf = el.querySelector('#f-daftar-mhs');
          if (fDaf) {
            var sFak = el.querySelector('#d-fak'), sProdi = el.querySelector('#d-prodi');
            sFak.addEventListener('change', function () {
              var list = ref.filter(function (x) { return x.fakultas === sFak.value; });
              sProdi.innerHTML = '<option value="">-- Pilih Program Studi --</option>' + list.map(function (x) { return '<option value="' + esc(x.prodi) + '">' + esc(x.prodi) + ' (' + esc(x.jenjang) + ')</option>'; }).join('');
            });
            fDaf.addEventListener('submit', function (e) {
              e.preventDefault();
              var btn = el.querySelector('#btn-daftar');
              btn.disabled = true; btn.textContent = 'Mendaftar...';
              T('auth.daftarMahasiswa', {
                nama: el.querySelector('#d-nama').value, nim: el.querySelector('#d-nim').value,
                angkatan: el.querySelector('#d-angk').value, email: el.querySelector('#d-email').value,
                noWa: el.querySelector('#d-wa').value, fakultas: sFak.value, prodi: sProdi.value
              }).then(function (r) {
                window.HST.otpState = r;
                toast(r.pesan || 'OTP terkirim', 'ok');
                Router.tampilkan();
              }).catch(function (err) { btn.disabled = false; btn.textContent = 'Daftar & Kirim OTP'; toast(err.message, 'bad'); });
            });
          }
        });
      });
    }
  });

  // =========================================================================
  // 3. MASUK STAF & ADMIN (OAUTH GOOGLE + AKSES DARURAT)
  // =========================================================================
  Router.daftar('masuk-staf', {
    publik: true,
    judul: 'Portal Staf & Admin',
    muat: function () { return [['auth.config', {}]]; },
    render: function (ctx) {
      return Q('auth.config', {}).then(function (cfg) {
        if (ctx.basi()) return;
        ctx.el.innerHTML =
          '<div class="auth-wrap"><div class="card">' +
            '<div class="flex-gap mb-2"><img src="./assets/logo-unsri.png" alt="Logo Unsri" style="width:46px;height:46px;object-fit:contain"><div><h2 style="font-size:19px">Portal Staf &amp; Kemahasiswaan</h2><p class="muted" style="font-size:13px">Verifikasi, Penetapan Final &amp; Rekap IKU 3</p></div></div>' +
            (window.CONFIG.USE_MOCK
              ? '<div class="card mb-2" style="background:var(--gold-soft);border-color:var(--gold)">' +
                  '<strong style="color:var(--gold-ink)">Mode Pratinjau Cepat (Demo)</strong>' +
                  '<p class="muted mt-1" style="font-size:13px">Pilih peran untuk langsung mencoba dasbor:</p>' +
                  '<div class="flex-gap mt-2">' +
                    '<button class="btn btn-primary btn-sm" data-demo-role="Superadmin">Masuk Superadmin</button>' +
                    '<button class="btn btn-sm" data-demo-role="Admin">Masuk Admin KMH</button>' +
                    '<button class="btn btn-sm" data-demo-role="Petugas">Masuk Petugas</button>' +
                  '</div>' +
                '</div>'
              : '<div id="gis-slot" class="mb-2">' + (cfg.googleClientId ? '<p class="muted">Memuat tombol Masuk dengan Google...</p>' : '<p class="badge b-warn">GOOGLE_CLIENT_ID belum diset di Script Properties. Gunakan Akses Darurat di bawah untuk konfigurasi awal.</p>') + '</div>') +
            '<details' + (!cfg.googleClientId ? ' open' : '') + ' style="margin-top:12px">' +
              '<summary style="cursor:pointer;font-weight:600;font-size:14px;color:var(--muted)">Akses Darurat Superadmin</summary>' +
              '<form id="f-darurat" class="mt-2">' +
                '<div class="field"><label for="dr-u">Username</label><input type="text" id="dr-u" value="darurat" required></div>' +
                '<div class="field"><label for="dr-p">Kata Sandi Darurat</label><input type="password" id="dr-p" placeholder="Sandi dari log setupAppEnvironment()" required></div>' +
                '<button type="submit" class="btn btn-primary btn-block" id="btn-dr">Masuk Akses Darurat</button>' +
              '</form>' +
            '</details>' +
            '<div class="flex-between mt-3" style="border-top:1px solid var(--line);padding-top:14px">' +
              '<a href="#/masuk" style="font-size:13.5px;font-weight:600">' + ikon('arrowLeft', 14) + ' Masuk sebagai Mahasiswa</a>' +
              '<a href="#/publik" class="muted" style="font-size:13.5px">Data Publik</a>' +
            '</div>' +
          '</div></div>';

        ctx.nanti(function (el) {
          el.querySelectorAll('[data-demo-role]').forEach(function (b) {
            b.addEventListener('click', function () {
              T('auth.loginDarurat', { demoRole: b.getAttribute('data-demo-role') }, {
                lengkap: true,
                sesudah: [['auth.boot', {}], ['staf.dashboard', {}]]
              }).then(function (res) { window.selesaikanLogin(res, 'admin-dasbor'); });
            });
          });
          el.querySelector('#f-darurat').addEventListener('submit', function (e) {
            e.preventDefault();
            var btn = el.querySelector('#btn-dr');
            btn.disabled = true; btn.textContent = 'Memeriksa...';
            T('auth.loginDarurat', { username: el.querySelector('#dr-u').value, password: el.querySelector('#dr-p').value }, {
              lengkap: true,
              sesudah: [['auth.boot', {}], ['staf.dashboard', {}]]
            }).then(function (res) {
              window.selesaikanLogin(res, 'admin-dasbor');
            }).catch(function (err) { btn.disabled = false; btn.textContent = 'Masuk Akses Darurat'; toast(err.message, 'bad'); });
          });

          // Muat Google Identity Services bila GOOGLE_CLIENT_ID terpasang di produksi
          if (!window.CONFIG.USE_MOCK && cfg.googleClientId) {
            var initGis = function () {
              if (!window.google || !window.google.accounts) return;
              window.google.accounts.id.initialize({
                client_id: cfg.googleClientId,
                callback: function (resp) {
                  T('auth.loginGoogle', { idToken: resp.credential }, {
                    lengkap: true,
                    sesudah: [['auth.boot', {}], ['staf.dashboard', {}]]
                  }).then(function (res) { window.selesaikanLogin(res, 'admin-dasbor'); })
                    .catch(function (err) { toast(err.message, 'bad'); });
                }
              });
              var slot = el.querySelector('#gis-slot');
              if (slot) { slot.innerHTML = ''; window.google.accounts.id.renderButton(slot, { theme: 'outline', size: 'large', width: 340 }); }
            };
            if (window.google && window.google.accounts) initGis();
            else {
              var s = document.createElement('script');
              s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = initGis;
              document.head.appendChild(s);
            }
          }
        });
      });
    }
  });
})();
