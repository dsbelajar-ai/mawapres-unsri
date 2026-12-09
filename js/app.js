/**
 * js/app.js — Bootstrapper Aplikasi PWA Portal Mahasiswa Berprestasi Unsri.
 * Fitur Turbo2: 0ms F5 boot dari sessionStorage, 1-call login (_sesudah),
 * idle prefetch per peran, tema terang/gelap, tombol Install PWA, dan Service Worker.
 */
(function () {
  var appRoot = document.getElementById('app');
  var installPrompt = null;

  // Tema terang / gelap
  function initTheme() {
    var saved = localStorage.getItem('mw_theme');
    if (saved) document.documentElement.setAttribute('data-theme', saved);
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }
  window.toggleTheme = function () {
    var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', cur);
    localStorage.setItem('mw_theme', cur);
  };

  // Toast & Modal Utilities
  window.toast = function (msg, tipe) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast' + (tipe ? ' ' + tipe : '');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, 3400);
  };

  window.bukaModal = function (judul, bodyHtml, onReady) {
    var root = document.getElementById('modal-root');
    root.innerHTML = '<div class="modal-box" role="dialog" aria-modal="true"><div class="flex-between mb-2"><h3>' + esc(judul) + '</h3><button class="btn btn-ghost btn-icon" onclick="tutupModal()" aria-label="Tutup">' + ikon('x', 18) + '</button></div>' + bodyHtml + '</div>';
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    if (onReady) onReady(root.firstElementChild);
  };
  window.tutupModal = function () {
    var root = document.getElementById('modal-root');
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
  };

  // Shell Renderer (Publik vs App Sidebar + Mobile Bottom Nav)
  var Shell = {
    mode: '',
    pastikan: function (mode, routeId, judul) {
      if (this.mode !== mode) {
        this.mode = mode;
        if (mode === 'publik') {
          appRoot.innerHTML =
            '<header class="pub-header"><div class="pub-header-in">' +
              '<a href="#/publik" class="flex-gap" style="text-decoration:none;color:inherit"><img src="./assets/logo-unsri.png" alt="Logo Unsri" class="brand-logo"><div><div class="brand-title">Portal Mawapres Unsri</div><div class="brand-sub">Universitas Sriwijaya</div></div></a>' +
              '<div class="flex-gap">' +
                (window.CONFIG.USE_MOCK ? '<span class="mode-pill">Mode Demo</span>' : '') +
                '<button id="btn-pwa" class="btn btn-sm" style="display:none">Pasang App</button>' +
                '<button class="btn btn-ghost btn-icon" onclick="toggleTheme()" aria-label="Ganti Tema">' + ikon('moon', 18) + '</button>' +
                '<a href="#/masuk" class="btn btn-primary btn-sm">Masuk</a>' +
              '</div>' +
            '</div></header><main class="content"><div id="isi"></div></main>';
        } else {
          appRoot.innerHTML =
            '<div class="shell">' +
              '<aside class="sidebar" id="sidebar"></aside>' +
              '<div class="main-wrap">' +
                '<header class="topbar">' +
                  '<div class="topbar-left">' +
                    '<button class="btn btn-ghost btn-icon" id="btn-menu-mob" aria-label="Menu">' + ikon('menu', 20) + '</button>' +
                    '<span class="topbar-title" id="top-title">' + esc(judul) + '</span>' +
                  '</div>' +
                  '<div class="topbar-right">' +
                    (window.CONFIG.USE_MOCK ? '<span class="mode-pill">Mode Demo</span>' : '') +
                    '<button id="btn-pwa" class="btn btn-sm" style="display:none">Pasang</button>' +
                    '<button class="btn btn-ghost btn-icon" onclick="Router.muatUlang()" title="Segarkan" aria-label="Segarkan">' + ikon('refresh', 17) + '</button>' +
                    '<button class="btn btn-ghost btn-icon" onclick="toggleTheme()" title="Ganti Tema" aria-label="Tema">' + ikon('moon', 17) + '</button>' +
                  '</div>' +
                '</header>' +
                '<main class="content"><div id="isi"></div></main>' +
              '</div>' +
              '<nav class="bottom-nav" id="bnav"></nav>' +
            '</div>';
          document.getElementById('btn-menu-mob').addEventListener('click', function () {
            document.getElementById('sidebar').classList.toggle('open');
          });
          this.gambarMenu(routeId);
        }
        pasangTombolPwa();
      } else if (mode === 'app') {
        var t = document.getElementById('top-title');
        if (t) t.textContent = judul || 'Portal Mawapres Unsri';
        this.tandaiAktif(routeId);
        var sb = document.getElementById('sidebar');
        if (sb) sb.classList.remove('open');
      }
    },
    gambarMenu: function (routeId) {
      var boot = Sesi.boot || {};
      var menu = boot.menu || [];
      var badge = boot.badge || {};
      var me = Sesi.me || {};
      var sb = document.getElementById('sidebar');
      if (sb) {
        sb.innerHTML =
          '<div><div class="brand"><img src="./assets/logo-unsri.png" alt="Logo Unsri" class="brand-logo"><div><div class="brand-title">Mawapres Unsri</div><div class="brand-sub">Kemahasiswaan</div></div></div>' +
          '<nav class="nav-list">' + menu.map(function (m) {
            var b = badge[m.id] ? '<span class="nav-badge">' + badge[m.id] + '</span>' : '';
            return '<a class="nav-item' + (routeId === m.id ? ' active' : '') + '" href="#/' + m.id + '">' + ikon(m.ikon, 18) + '<span>' + esc(m.label) + '</span>' + b + '</a>';
          }).join('') + '</nav></div>' +
          '<div class="sidebar-foot"><div class="user-chip"><div class="user-avatar">' + esc((me.nama || 'U').charAt(0).toUpperCase()) + '</div><div class="user-meta"><div class="user-name">' + esc(me.nama || 'Pengguna') + '</div><div class="user-role">' + esc(me.role || '') + '</div></div></div>' +
          '<button class="btn btn-sm btn-block" id="btn-keluar">' + ikon('logout', 16) + ' Keluar</button></div>';
        sb.querySelector('#btn-keluar').addEventListener('click', function () {
          T('auth.logout', {}).catch(function () {}).finally(function () {
            Sesi.hapus(); Shell.mode = ''; Router.ke('publik'); toast('Anda telah keluar.', 'ok');
          });
        });
      }
      var bn = document.getElementById('bnav');
      if (bn) {
        bn.innerHTML = menu.slice(0, 5).map(function (m) {
          return '<a class="bnav-item' + (routeId === m.id ? ' active' : '') + '" href="#/' + m.id + '">' + ikon(m.ikon, 19) + '<span>' + esc(m.label.split(' ')[0]) + '</span></a>';
        }).join('');
      }
    },
    tandaiAktif: function (routeId) {
      document.querySelectorAll('.nav-item, .bnav-item').forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('href') === '#/' + routeId);
      });
    }
  };
  window.Shell = Shell;

  // Login 1-call completion helper (gas-scale-turbo2 §4.3)
  window.selesaikanLogin = function (res, tujuan) {
    Sesi.simpan(res.data.token, res.data.me);
    var bootRes = res.sesudah && res.sesudah[0];
    var done = function (b) {
      Sesi.terapkanBoot(b);
      Shell.mode = '';
      // Idle prefetch 4 menu teratas sesuai peran
      var daftar = (b.menu || []).slice(0, 4).reduce(function (acc, m) {
        var d = Halaman[m.id];
        return d && d.muat ? acc.concat(d.muat({})) : acc;
      }, []);
      Data.prefetch(daftar);
      Router.ke(tujuan);
      toast('Selamat datang, ' + (b.me && b.me.nama || 'Pengguna') + '!', 'ok');
    };
    if (bootRes && bootRes.ok) done(bootRes.data);
    else API.panggil('auth.boot', {}).then(done);
  };

  // PWA Install Prompt & Service Worker
  function pasangTombolPwa() {
    var btn = document.getElementById('btn-pwa');
    if (btn && installPrompt) {
      btn.style.display = 'inline-flex';
      btn.onclick = function () {
        installPrompt.prompt();
        installPrompt.userChoice.then(function () { installPrompt = null; btn.style.display = 'none'; });
      };
    }
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); installPrompt = e; pasangTombolPwa();
  });
  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  // Boot Aplikasi (0ms F5 boot + pemanas GAS)
  function mulai() {
    initTheme();
    API.hangatkan('boot');
    Sesi.muatDariStorage();
    window.addEventListener('hashchange', function () { Router.tampilkan(); });

    if (Sesi.token && Sesi.me) {
      var bootLama = Sesi.bootTersimpan();
      if (bootLama) {
        Sesi.terapkanBoot(bootLama);
        Data.pulihkanSesi();
        Router.tampilkan();
        API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
          if (hashData(b) !== hashData(bootLama)) { Sesi.terapkanBoot(b); Shell.gambarMenu(); }
        }).catch(function () {});
        return;
      }
      API.panggil('auth.boot', {}).then(function (b) {
        Sesi.terapkanBoot(b); Router.tampilkan();
      }).catch(function () { Sesi.hapus(); Router.tampilkan(); });
    } else {
      Router.tampilkan();
    }
  }

  // Muat demo.js HANYA jika USE_MOCK aktif (gas-scale-turbo2 §4.7)
  if (window.CONFIG && window.CONFIG.USE_MOCK) {
    var sc = document.createElement('script');
    sc.src = './js/demo.js?v=' + (window.CONFIG.APP_VERSION || '1.0.0');
    sc.onload = mulai;
    document.head.appendChild(sc);
  } else {
    mulai();
  }
})();
