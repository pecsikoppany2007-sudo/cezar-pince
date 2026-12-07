/* A beallit.py fűzi össze a js/kit/ modulokból, ne kézzel szerkeszd. */
/* Alapkészlet: közös segédek. Minden modul a window.KIT-re épül, a beállítás a window.OLDAL-ban van (oldal.js, a beallit.py írja). */
(function () {
  'use strict';
  var html = document.documentElement;
  var K = window.KIT = window.KIT || {};
  K.html = html;
  K.cfg = window.OLDAL || {};
  K.$ = function (s, r) { return (r || document).querySelector(s); };
  K.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  K.esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  /* egér vagy érintő: érintőn semmi nem követi a görgetést (web-motion-lessons) */
  K.canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  K.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!K.canHover) html.classList.add('is-touch');
  if (K.reduced) html.classList.add('no-anim');
  /* valódi GPU? a szoftveres (SwiftShader, llvmpipe) gépen a nehéz WebGL-t kihagyjuk */
  K.hwGpu = function () {
    if (K._gpu != null) return K._gpu;
    try {
      var c = document.createElement('canvas'), g = c.getContext('webgl');
      if (!g) return (K._gpu = false);
      var ext = g.getExtension('WEBGL_debug_renderer_info');
      var r = ext ? String(g.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
      var lose = g.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
      return (K._gpu = !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(r));
    } catch (e) { return (K._gpu = false); }
  };
  /* budapesti idő Intl nélkül (az Intl timeZone lassú telefonon ~100 ms): EU nyári időszámítás szabálya */
  function lastSun(y, m) { var d = new Date(Date.UTC(y, m + 1, 0)); return d.getUTCDate() - d.getUTCDay(); }
  K.bud = function () {
    var n = Date.now(), y = new Date(n).getUTCFullYear();
    var s = Date.UTC(y, 2, lastSun(y, 2), 1), e = Date.UTC(y, 9, lastSun(y, 9), 1);
    var b = new Date(n + ((n >= s && n < e) ? 2 : 1) * 3600000);
    return { d: b.getUTCDay(), m: b.getUTCHours() * 60 + b.getUTCMinutes(), t: b.getTime() };
  };
  K.store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  /* csak valódi méretváltásnál mérünk újra (a telefon címsora is küld resize-t) */
  var subs = [], lw = innerWidth, lh = innerHeight;
  K.onResize = function (f) { subs.push(f); };
  addEventListener('resize', function () {
    if (innerWidth === lw && Math.abs(innerHeight - lh) <= 160) return;
    lw = innerWidth; lh = innerHeight; subs.forEach(function (f) { f(); });
  });
})();

/* Nyelvváltó: a magyar szöveg a HTML-ben van (data-i18n="kulcs"), a többi a szovegek.js-ben (window.SZOVEG = { de: {...}, en: {...} }).
   Indulás: elmentett választás, különben a böngésző első hu/de/en nyelve, különben angol. Élő váltás = friss betöltés eredménye. */
(function () {
  'use strict';
  var K = window.KIT, T = window.SZOVEG || {}, langs = K.cfg.nyelvek || ['hu'];
  var key = (K.cfg.rovid || 'oldal') + '-lang', hu = {}, subs = [];
  K.$$('[data-i18n]').forEach(function (el) { hu[el.getAttribute('data-i18n')] = el.innerHTML; });
  K.$$('[data-i18n-attr]').forEach(function (el) {
    el.getAttribute('data-i18n-attr').split(',').forEach(function (p) { var a = p.split(':'); hu[a[1]] = el.getAttribute(a[0]); });
  });
  /* magyarban nem törő szóköz a névelő és a rövid kötőszó után */
  function nb(s) { return K.lang === 'hu' ? String(s).replace(/(^|[\s(„>])(a|az|A|Az|és|is|s) /g, '$1$2 ') : s; }
  K.t = function (k) { var d = T[K.lang] || {}; return nb(k in d ? d[k] : (k in hu ? hu[k] : '')); };
  /* [hu, de, en] tömbből a mostani nyelv */
  K.L = function (a) { if (a == null) return ''; if (typeof a === 'string') return nb(a); var i = langs.indexOf(K.lang); return nb(a[i] != null && a[i] !== '' ? a[i] : a[0]); };
  K.onLang = function (f) { subs.push(f); };
  K.setLang = function (l, save) {
    K.lang = langs.indexOf(l) > -1 ? l : langs[0];
    K.html.lang = K.lang;
    K.$$('[data-i18n]').forEach(function (el) { var v = K.t(el.getAttribute('data-i18n')); if (el.innerHTML !== v) el.innerHTML = v; });
    K.$$('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(',').forEach(function (p) { var a = p.split(':'); el.setAttribute(a[0], K.t(a[1])); });
    });
    K.$$('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === K.lang)); });
    if (T[K.lang] && T[K.lang]._title) document.title = T[K.lang]._title; else if (hu._title) document.title = hu._title;
    if (save) K.store.set(key, K.lang);
    subs.forEach(function (f) { f(K.lang); });
    K.html.classList.remove('lang-pending');
  };
  var t = K.$('title'); if (t) hu._title = t.textContent;
  var start = K.store.get(key);
  if (!start || langs.indexOf(start) < 0) {
    var nl = (navigator.languages || [navigator.language || 'hu']).map(function (x) { return String(x).slice(0, 2); });
    start = nl.filter(function (x) { return langs.indexOf(x) > -1; })[0] || (langs.indexOf('en') > -1 ? 'en' : langs[0]);
  }
  K.lang = start;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lang]');
    if (b) { e.preventDefault(); K.setLang(b.getAttribute('data-lang'), true); }
  });
})();

/* Puha görgetés (a Cafe Flow v2 érzése, kopi "smooth" szava): egérrel Lenis, lassabb, puhább kerék; érintőn natív görgetés.
   A Lenis a GSAP órájáról fut, a ScrollTrigger vele frissül. Belső linkek a címre érkeznek (offset = fejléc). */
(function () {
  'use strict';
  var K = window.KIT;
  K.lenis = null;
  K.startSmooth = function (opt) {
    opt = opt || {};
    if (!K.canHover || K.reduced || !window.Lenis) return null;
    var l = new Lenis({ lerp: opt.lerp || 0.085, wheelMultiplier: opt.wheel || 0.9, smoothWheel: true });
    K.lenis = l;
    if (window.gsap) {
      if (window.ScrollTrigger) l.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { l.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { l.raf(t); requestAnimationFrame(raf); })(performance.now());
    }
    return l;
  };
  /* horgonylinkek: Lenis-szel puhán, nélküle natívan; mindig a fejléc alá */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-nosmooth')) return;
    var id = a.getAttribute('href'); if (id.length < 2 && id !== '#') return;
    var el = id === '#' || id === '#top' ? 0 : document.getElementById(id.slice(1));
    if (el === null) return;
    e.preventDefault();
    var off = -(parseFloat(getComputedStyle(K.html).getPropertyValue('--fejlec')) || 70);
    if (K.lenis) K.lenis.scrollTo(el, { offset: el === 0 ? 0 : off, duration: 1.6 });
    else scrollTo({ top: el === 0 ? 0 : el.getBoundingClientRect().top + scrollY + off, behavior: K.reduced ? 'auto' : 'smooth' });
    if (el && el.focus) { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
    history.replaceState(null, '', id);
  });
})();

/* Nyitvatartás: táblázat + "most nyitva" sor budapesti idő szerint. OLDAL.nyitvatartas: 7 pár, vasárnappal kezdve; 25:30 = éjjel fél kettő.
   OLDAL.kivetelek: { "2026-12-24": ["10:00","14:00"], "2026-12-25": ["",""] } = ünnepnap, rendkívüli nyitvatartás (a táblázat alatt is megjelenik). */
(function () {
  'use strict';
  var K = window.KIT, W = K.cfg.nyitvatartas, X = K.cfg.kivetelek || {};
  if (!W) return;
  function ymd(t) { return new Date(t).toISOString().slice(0, 10); }
  /* a mai naptól i nappal későbbi nap nyitvatartása (kivétel > heti rend) */
  function day(b, i) { var k = ymd(b.t + i * 864e5); return X[k] || W[(b.d + i + 7) % 7]; }
  var DAYS = [['vasárnap', 'Sonntag', 'Sunday'], ['hétfő', 'Montag', 'Monday'], ['kedd', 'Dienstag', 'Tuesday'], ['szerda', 'Mittwoch', 'Wednesday'], ['csütörtök', 'Donnerstag', 'Thursday'], ['péntek', 'Freitag', 'Friday'], ['szombat', 'Samstag', 'Saturday']];
  K.DAYS = DAYS;
  function mins(s) { if (!s) return -1; var p = s.split(':'); return +p[0] * 60 + +p[1]; }
  function hm(s) { var m = mins(s); if (m !== 1440) m %= 1440; return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  K.openStatus = function () {
    var b = K.bud(), h = day(b, 0), hy = day(b, -1);
    if (hy[1] && mins(hy[1]) > 1440 && b.m < mins(hy[1]) - 1440) return { open: true, till: hy[1] };
    if (h[0] && b.m >= mins(h[0]) && b.m < mins(h[1])) return { open: true, till: h[1] };
    if (h[0] && b.m < mins(h[0])) return { open: false, when: 0, at: h[0] };
    for (var i = 1; i < 15; i++) { var n = day(b, i); if (n[0]) return { open: false, when: i, at: n[0], day: (b.d + i) % 7 }; }
    return { open: false, when: -1 };
  };
  function render() {
    var tb = K.$('[data-nyitvatartas] tbody');
    if (tb) {
      var b = K.bud();
      tb.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (d) {
        var h = W[d], v = h[0] ? hm(h[0]) + '–' + hm(h[1]) : K.L(['zárva', 'geschlossen', 'closed']);
        return '<tr' + (d === b.d ? ' class="is-ma"' : '') + '><th scope="row">' + K.esc(K.L(DAYS[d])) + '</th><td>' + v + '</td></tr>';
      }).join('');
    }
    /* közelgő kivételek (a következő 21 napban) a táblázat alatt */
    var kx = K.$('[data-kivetelek]');
    if (kx) {
      var b2 = K.bud(), now = ymd(b2.t), lim = ymd(b2.t + 21 * 864e5);
      var up = Object.keys(X).sort().filter(function (k) { return k >= now && k <= lim; });
      kx.hidden = !up.length;
      kx.innerHTML = up.map(function (k) {
        var p = k.split('-'), dd = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay(), v = X[k];
        var dt = K.L([p[1].replace(/^0/, '') + '. ' + p[2].replace(/^0/, '') + '.', +p[2] + '.' + +p[1] + '.', +p[2] + '/' + +p[1]]);
        return '<li>' + K.esc(dt + ' ' + K.L(DAYS[dd])) + ': ' + (v[0] ? hm(v[0]) + '–' + hm(v[1]) : K.esc(K.L(['zárva', 'geschlossen', 'closed']))) + '</li>';
      }).join('');
    }
    var el = K.$('[data-most]'); if (!el) return;
    var s = K.openStatus(), txt;
    if (s.open) txt = K.L(['Most nyitva, ' + hm(s.till) + '-ig', 'Jetzt geöffnet, bis ' + hm(s.till), 'Open now, until ' + hm(s.till)]);
    else if (s.when === 0) txt = K.L(['Ma ' + hm(s.at) + '-kor nyitunk', 'Heute ab ' + hm(s.at), 'Opens today at ' + hm(s.at)]);
    else if (s.when === 1) txt = K.L(['Holnap ' + hm(s.at) + '-kor nyitunk', 'Morgen ab ' + hm(s.at), 'Opens tomorrow at ' + hm(s.at)]);
    else if (s.when > 1) txt = K.L([DAYS[s.day][0].replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + hm(s.at) + '-kor nyitunk', DAYS[s.day][1] + ' ab ' + hm(s.at), 'Opens ' + DAYS[s.day][2] + ' at ' + hm(s.at)]);
    else txt = '';
    el.textContent = txt; el.classList.toggle('is-open', !!s.open);
  }
  K.renderHours = render;
  K.onLang(render);
  setInterval(render, 60000);
})();

/* Apróságok, amik minden oldalon kellenek: mobil menü, térkép csak kattintásra (süti-mentes alap), lap címe, ha elnavigálsz. */
(function () {
  'use strict';
  var K = window.KIT;
  /* mobil menü: gomb + aria-expanded, Esc zár, linkre zár */
  var burger = K.$('[data-menu-gomb]'), nav = K.$('[data-menu]');
  if (burger && nav) {
    var set = function (o) { burger.setAttribute('aria-expanded', String(o)); K.html.classList.toggle('menu-nyitva', o); if (K.lenis) o ? K.lenis.stop() : K.lenis.start(); };
    burger.addEventListener('click', function () { set(burger.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { set(false); burger.focus(); } });
  }
  /* térkép, videó, Instagram: a külső szolgáltató csak a gombnyomás után töltődik be (GDPR; a jogi oldal ezt írja le).
     <div data-terkep="https://www.google.com/maps?q=...&output=embed"> vagy <div data-beagyazas="https://www.youtube-nocookie.com/embed/ID">
     benne egy magyarázó mondat és egy <button>. A kapu megbukik, ha bármi kattintás előtt külső szerverhez nyúl. */
  K.$$('[data-terkep], [data-beagyazas]').forEach(function (box) {
    var b = box.querySelector('button'); if (!b) return;
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = box.getAttribute('data-terkep') || box.getAttribute('data-beagyazas'); f.title = b.getAttribute('data-cim') || 'Beágyazott tartalom';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.setAttribute('allowfullscreen', '');
      box.innerHTML = ''; box.appendChild(f); box.classList.add('is-betoltve');
    });
  });
  /* kapcsolati űrlap (Netlify Forms): beküldés oldalváltás nélkül, köszönő üzenet a helyén; JS nélkül is működik (sima POST) */
  K.$$('form[data-netlify]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('[type="submit"]'), msg = form.querySelector('[data-urlap-uzenet]');
      if (btn) btn.disabled = true;
      fetch(form.getAttribute('action') || '/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
        .then(function (r) { if (!r.ok) throw 0; form.reset(); if (msg) { msg.textContent = K.t('urlapOk') || 'Köszönjük, megkaptuk. Hamarosan válaszolunk.'; msg.hidden = false; msg.focus(); } })
        .catch(function () { if (msg) { msg.textContent = K.t('urlapHiba') || 'Nem sikerült elküldeni. Kérjük, hívjon minket telefonon.'; msg.hidden = false; msg.focus(); } })
        .then(function () { if (btn) btn.disabled = false; });
    });
  });
  /* lap címe, ha másik fülre vált: a hely saját mondata (szovegek.js: _vissza) */
  var base = null;
  document.addEventListener('visibilitychange', function () {
    var away = K.t('_vissza'); if (!away) return;
    if (document.hidden) { base = document.title; document.title = away; } else if (base) document.title = base;
  });
})();

/* Étlap / árlista adatból: data/menu.json (a Decap CMS ezt szerkeszti) vagy egy közzétett Google-táblázat CSV-je (OLDAL.tablazat_csv).
   Táblázat oszlopai: kategoria_hu, kategoria_de, kategoria_en, nev_hu, nev_de, nev_en, leiras_hu, leiras_de, leiras_en, ar
   Először mindig a beégetett JSON jelenik meg (nincs üres lap), a táblázat 4 mp-en belül felülírja, ha elérhető. */
(function () {
  'use strict';
  var K = window.KIT, box = K.$('[data-etlap]');
  K.menuFromCsv = function (t) { return fromRows(csv(t)); };
  if (!box) return;
  var data = null;
  function csv(text) {
    var rows = [], row = [], f = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  function fromRows(rows) {
    var head = (rows.shift() || []).map(function (h) { return h.trim().toLowerCase(); });
    var cats = [], by = {};
    rows.forEach(function (r) {
      var g = function (n) { var i = head.indexOf(n); return i > -1 && r[i] != null ? r[i].trim() : ''; };
      if (!g('nev_hu')) return;
      var key = g('kategoria_hu');
      if (!by[key]) { by[key] = { nev: [key, g('kategoria_de'), g('kategoria_en')], tetelek: [] }; cats.push(by[key]); }
      by[key].tetelek.push({ nev: [g('nev_hu'), g('nev_de'), g('nev_en')], leiras: [g('leiras_hu'), g('leiras_de'), g('leiras_en')], ar: g('ar') });
    });
    return { kategoriak: cats };
  }
  function ft(n) { var s = String(n).replace(/\s/g, ''); return /^\d+$/.test(s) ? s.replace(/\B(?=(\d{3})+(?!\d))/g, K.lang === 'en' ? ',' : ' ') + ' Ft' : K.esc(n); }
  function render() {
    if (!data) return;
    box.innerHTML = data.kategoriak.map(function (c) {
      return '<section class="etlap__kat"><h3>' + K.esc(K.L(c.nev)) + '</h3><ul>' + c.tetelek.map(function (t) {
        var d = K.L(t.leiras);
        return '<li><span class="etlap__nev">' + K.esc(K.L(t.nev)) + '</span><span class="etlap__ar">' + (t.ar ? ft(t.ar) : '') + '</span>' + (d ? '<span class="etlap__leiras">' + K.esc(d) + '</span>' : '') + '</li>';
      }).join('') + '</ul></section>';
    }).join('');
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  K.onLang(render);
  fetch(box.getAttribute('data-etlap') || 'data/menu.json').then(function (r) { return r.json(); }).then(function (j) { if (!data) { data = j; render(); } }).catch(function () {});
  var url = K.cfg.tablazat_csv;
  if (url) {
    var ctl = 'AbortController' in window ? new AbortController() : null;
    setTimeout(function () { if (ctl) ctl.abort(); }, 4000);
    fetch(url, ctl ? { signal: ctl.signal, cache: 'no-store' } : {}).then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) { var d = fromRows(csv(t)); if (d.kategoriak.length) { data = d; render(); } }).catch(function () {});
  }
})();
