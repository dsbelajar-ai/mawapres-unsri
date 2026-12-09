/**
 * js/turbo.js — Mesin Performa Frontend Standar gas-scale-turbo2 (§4):
 * - API POST text/plain (anti-CORS preflight) + auto-retry BACA & SERVER_BUSY
 * - Data SWR 30 dtk + in-flight dedupe + write epoch + 10-call tick batcher
 * - Prefetch idle (per peran) + intent prefetch (hover/touch/focus)
 * - sessionStorage per pengguna (0ms F5 boot) + Router instan (skeleton >90ms)
 */

(function () {
  var CFG = window.CONFIG || {};

  function debounce(fn, ms) {
    var t;
    return function () {
      var a = arguments, s = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(s, a); }, ms);
    };
  }

  function hashData(d) {
    var s = JSON.stringify(d || ''), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return h;
  }

  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  function ApiError(code, message, fields) {
    this.code = code || 'SERVER';
    this.message = message || 'Terjadi kesalahan.';
    this.fields = fields || null;
  }
  ApiError.prototype = Object.create(Error.prototype);

  // Daftar aksi BACA (boleh diulang otomatis & digabung batch)
  var BACA = {};
  ('auth.config auth.boot public.stats public.list mhs.dashboard mhs.pengajuanList mhs.pengajuanDetail ' +
   'staf.dashboard staf.pengajuanList staf.rekap staf.gantiHpList admin.referensiList admin.penggunaList ' +
   'admin.pengaturanGet admin.logList notif.status crm.list doc.templateList doc.pejabatList doc.dokumenList ' +
   'doc.verifikasiPublik migrasi.pindai').split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; });

  // Bilah progres tipis di puncak layar
  var Muat = {
    n: 0,
    el: function () { return document.getElementById('topbar-progress'); },
    mulai: function () {
      this.n++;
      var el = this.el();
      if (el) { el.classList.remove('selesai'); el.classList.add('aktif'); }
    },
    selesai: function () {
      this.n = Math.max(0, this.n - 1);
      if (this.n === 0) {
        var el = this.el();
        if (el) {
          el.classList.remove('aktif');
          el.classList.add('selesai');
          setTimeout(function () { el.classList.remove('selesai'); }, 220);
        }
      }
    }
  };

  // Manajemen Sesi (sessionStorage per tab)
  var Sesi = {
    uid: 'anon',
    token: '',
    me: null,
    boot: null,
    muatDariStorage: function () {
      try {
        var t = sessionStorage.getItem('mw_token') || '';
        var m = JSON.parse(sessionStorage.getItem('mw_me') || 'null');
        if (t && m) {
          this.token = t;
          this.me = m;
          this.uid = m.id || m.nim || m.email || 'user';
          API.token = t;
        }
      } catch (e) {}
    },
    simpan: function (token, me) {
      this.token = token;
      this.me = me;
      this.uid = (me && (me.id || me.nim || me.email)) || 'user';
      API.token = token;
      try {
        sessionStorage.setItem('mw_token', token);
        sessionStorage.setItem('mw_me', JSON.stringify(me));
      } catch (e) {}
    },
    simpanToken: function (token) {
      this.token = token;
      API.token = token;
      try { sessionStorage.setItem('mw_token', token); } catch (e) {}
    },
    terapkanBoot: function (b) {
      this.boot = b;
      if (b && b.me) {
        this.me = b.me;
        this.uid = b.me.id || b.me.nim || b.me.email || this.uid;
        try {
          sessionStorage.setItem('mw_me', JSON.stringify(b.me));
          sessionStorage.setItem('mw_boot_' + this.uid, JSON.stringify(b));
        } catch (e) {}
      }
    },
    bootTersimpan: function () {
      try { return JSON.parse(sessionStorage.getItem('mw_boot_' + this.uid) || 'null'); } catch (e) { return null; }
    },
    hapus: function () {
      var u = this.uid;
      this.token = ''; this.me = null; this.boot = null; this.uid = 'anon';
      API.token = '';
      Data.hapusSemua(u);
      window.HST = {};
      try {
        sessionStorage.removeItem('mw_token');
        sessionStorage.removeItem('mw_me');
        sessionStorage.removeItem('mw_boot_' + u);
      } catch (e) {}
    },
    berakhir: function (pesan) {
      this.hapus();
      if (window.toast) window.toast(pesan || 'Sesi Anda telah berakhir.', 'bad');
      window.location.hash = '#/masuk';
    }
  };

  var kurasNotif = debounce(function () {
    API.panggil('notif.kuras', {}, { diam: true }).catch(function () {});
  }, 600);

  // Klien API
  var API = {
    token: '', putus: false, lastMs: 0, versiServer: '',
    panggil: function (action, payload, o) {
      o = o || {};
      var self = this;
      var req = { action: action, token: this.token, payload: Object.assign({}, payload || {}) };
      if (o.sesudah) req.payload._sesudah = o.sesudah;
      if (!o.diam) Muat.mulai();

      return this._kirim(req, o, 0).then(function (res) {
        if (!o.diam) Muat.selesai();
        if (res.tokenBaru) Sesi.simpanToken(res.tokenBaru);
        if (res.ms != null) self.lastMs = res.ms;
        if (res.v) self.versiServer = res.v;
        if (res.nq > 0) kurasNotif();
        if (!res.ok) {
          var er = res.error || {};
          if (er.code === 'AUTH_REQUIRED' && action.indexOf('auth.') !== 0) Sesi.berakhir(er.message);
          throw new ApiError(er.code, er.message, er.fields);
        }
        if (!BACA[action] && action !== 'batch') Data.setelahTulis(o.sesudah, res.sesudah);
        return o.lengkap ? res : res.data;
      }, function (err) {
        if (!o.diam) Muat.selesai();
        throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi ke server gagal.');
      });
    },
    _kirim: function (req, o, coba) {
      var self = this;
      // Mode Demo (bila USE_MOCK aktif)
      if (CFG.USE_MOCK && window.DEMO_API) {
        return window.DEMO_API.handle(req);
      }
      var ctrl = window.AbortController ? new AbortController() : null;
      var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
      var bolehUlang = !!BACA[req.action] || req.action === 'batch';
      return fetch(CFG.GAS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(req),
        redirect: 'follow',
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        clearTimeout(batas);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (t) {
        try { return JSON.parse(t); }
        catch (e) { throw new Error('Respons server bukan JSON. Periksa URL /exec dan akses "Anyone".'); }
      }).then(function (res) {
        self.putus = false;
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) {
          return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        }
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) {
          return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        }
        self.putus = true;
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu).' : 'Tidak dapat terhubung ke server GAS.');
      });
    },
    hangatkan: function (lingkup) {
      if (CFG.USE_MOCK || !CFG.GAS_API_URL || CFG.GAS_API_URL.indexOf('GANTI_') !== -1) return;
      try {
        var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0;
        if (Date.now() - t < 240000) return;
        sessionStorage.setItem(k, Date.now());
        fetch(CFG.GAS_API_URL + '?w=' + encodeURIComponent(lingkup), { mode: 'no-cors' }).catch(function () {});
      } catch (e) {}
    }
  };

  // Lapisan Data: SWR + Dedupe + Epoch + Batcher 10-call + Prefetch + sessionStorage
  var Data = {
    c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    ambil: function (a, p, o) {
      o = o || {};
      var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
      this.dipakai[k] = 1;
      if (e && !o.paksa && !e.tulis) {
        if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
        return Promise.resolve(e.d);
      }
      return this._jaringan(a, p, k, false);
    },
    _jaringan: function (a, p, k, latar) {
      var self = this, ep = this.epoch;
      if (this.inflight[k]) return this.inflight[k];
      var pr = this._antre(a, p, latar).then(function (d) {
        delete self.inflight[k];
        if (ep !== self.epoch && latar) return d;
        var lama = self.c[k], h = hashData(d);
        self.c[k] = { d: d, t: Date.now(), h: h };
        self.simpanSesi();
        if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam();
        return d;
      }, function (er) {
        delete self.inflight[k];
        if (latar) return null;
        throw er;
      });
      this.inflight[k] = pr;
      return pr;
    },
    _antre: function (a, p, diam) {
      var self = this;
      return new Promise(function (ok, gagal) {
        if (!self.antre) {
          self.antre = [];
          setTimeout(function () { self._kirimAntre(); }, 0);
        }
        self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
      });
    },
    _kirimAntre: function () {
      var q = this.antre; this.antre = null;
      while (q && q.length) {
        var paket = q.splice(0, 10);
        if (paket.length === 1) {
          var j = paket[0];
          API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal);
          continue;
        }
        (function (paket) {
          API.panggil('batch', {
            calls: paket.map(function (j) { return { action: j.a, payload: j.p }; })
          }, { diam: paket.every(function (j) { return j.diam; }) }).then(function (hasil) {
            paket.forEach(function (j, i) {
              var r = hasil[i] || {};
              if (r.tokenBaru) Sesi.simpanToken(r.tokenBaru);
              if (r.ok) j.ok(r.data);
              else {
                if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message);
                j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message));
              }
            });
          }, function (er) {
            paket.forEach(function (j) { j.gagal(er); });
          });
        })(paket);
      }
    },
    setelahTulis: function (minta, hasil) {
      this.epoch++;
      var c = this.c, self = this;
      Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
      (hasil || []).forEach(function (r, i) {
        var q = minta && minta[i];
        if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) };
      });
      this.simpanSesi();
    },
    hapusSemua: function (uid) {
      this.c = {}; this.inflight = {}; this.epoch++;
      try { sessionStorage.removeItem('mw_swr_' + (uid || Sesi.uid)); } catch (e) {}
    },
    prefetch: function (daftar, segera) {
      var self = this;
      var run = function () {
        (daftar || []).forEach(function (x) {
          var k = self.kunci(x[0], x[1] || {});
          if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true);
        });
      };
      if (segera) run();
      else if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 2000 });
      else setTimeout(run, 700);
    },
    simpanSesi: debounce(function () {
      try {
        var o = {};
        Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; });
        sessionStorage.setItem('mw_swr_' + Sesi.uid, JSON.stringify(o));
      } catch (e) {}
    }, 1000),
    pulihkanSesi: function () {
      try {
        var o = JSON.parse(sessionStorage.getItem('mw_swr_' + Sesi.uid) || '{}');
        Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; });
      } catch (e) {}
    }
  };

  // Router Instan (skeleton hanya jika >90ms, penjaga seq, segarkanDiam)
  var Halaman = {};
  window.HST = {};

  function parseHash() {
    var raw = (window.location.hash || '#/publik').replace(/^#\/?/, '');
    var parts = raw.split('?');
    var segs = (parts[0] || 'publik').split('/');
    var q = {};
    if (parts[1]) {
      parts[1].split('&').forEach(function (kv) {
        var p = kv.split('=');
        if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
      });
    }
    return { id: segs[0] || 'publik', param: segs[1] || '', q: q };
  }

  var Router = {
    seq: 0,
    aktif: null,
    daftar: function (id, def) { Halaman[id] = def; },
    ke: function (hash) { window.location.hash = hash.indexOf('#') === 0 ? hash : '#/' + hash; },
    tampilkan: function (opsi) {
      opsi = opsi || {};
      var r = parseHash();
      var def = Halaman[r.id] || Halaman['publik'];
      if (!def) return;

      // Proteksi rute terautentikasi
      if (!def.publik && !Sesi.me) {
        window.location.hash = '#/masuk';
        return;
      }

      if (window.Shell) window.Shell.pastikan(def.publik && !Sesi.me ? 'publik' : (Sesi.me ? 'app' : 'publik'), r.id, def.judul || '');

      var wadah = document.getElementById('isi');
      if (!wadah) return;

      var mySeq = ++this.seq;
      this.aktif = { r: r, def: def };
      Data.dipakai = {};

      var skelTimer = null;
      if (!opsi.diam) {
        if (opsi.redup && wadah.firstElementChild) {
          wadah.firstElementChild.classList.add('memuat-ulang');
        } else {
          skelTimer = setTimeout(function () {
            if (Router.seq === mySeq) {
              wadah.innerHTML = '<div class="isi-hal"><div class="skel" style="height:28px;width:40%;margin-bottom:16px"></div><div class="grid grid-3"><div class="skel" style="height:100px"></div><div class="skel" style="height:100px"></div><div class="skel" style="height:100px"></div></div><div class="skel mt-2" style="height:240px"></div></div>';
            }
          }, 90);
        }
      }

      var el = document.createElement('div');
      el.className = 'isi-hal';
      var nantiList = [];
      var ctx = {
        id: r.id, param: r.param, q: r.q, el: el,
        basi: function () { return Router.seq !== mySeq; },
        nanti: function (fn) { nantiList.push(fn); }
      };

      var scrollY = opsi.diam ? window.scrollY : 0;
      Promise.resolve().then(function () { return def.render(ctx); }).then(function () {
        if (skelTimer) clearTimeout(skelTimer);
        if (ctx.basi()) return;
        wadah.innerHTML = '';
        wadah.appendChild(el);
        nantiList.forEach(function (fn) { try { fn(el); } catch (e) { console.error(e); } });
        if (opsi.diam) window.scrollTo(0, scrollY);
        else window.scrollTo(0, 0);
      }).catch(function (err) {
        if (skelTimer) clearTimeout(skelTimer);
        if (ctx.basi()) return;
        wadah.innerHTML = '<div class="card"><h3 style="color:var(--bad)">Gagal Memuat Halaman</h3><p class="muted mt-1">' + esc(err && err.message || 'Terjadi kesalahan.') + '</p><button class="btn btn-primary mt-2" onclick="Router.muatUlang()">Coba Lagi</button></div>';
      });
    },
    segarkanDiam: debounce(function () { Router.tampilkan({ diam: true }); }, 120),
    muatUlang: function () { Router.tampilkan({ redup: true }); }
  };

  // Prefetch berbasis niat (kursor mendekat / sentuh / fokus keyboard)
  var niatTerakhir = {};
  ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target && e.target.closest && e.target.closest('a[href^="#/"]');
      if (!a) return;
      var id = a.getAttribute('href').slice(2).split(/[?\/]/)[0];
      var d = Halaman[id];
      if (!d || !d.muat || Date.now() - (niatTerakhir[id] || 0) < 30000) return;
      niatTerakhir[id] = Date.now();
      Data.prefetch(d.muat({}), true);
    }, { passive: true });
  });

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  window.API = API;
  window.Data = Data;
  window.Sesi = Sesi;
  window.Router = Router;
  window.Halaman = Halaman;
  window.Q = function (a, p, o) { return Data.ambil(a, p, o); };
  window.T = function (a, p, o) { return API.panggil(a, p, o); };
  window.esc = esc;
  window.debounce = debounce;
  window.hashData = hashData;
})();
