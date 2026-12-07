/* Cézár Pince: séta a pincébe. Az 1965-ös kemencefotó előhívódik és átúszik a mai képbe,
   az állomásokon lencsével lehet belenézni az 1965-ös képbe, a fejléc évszáma a ház történetét követi. */
(function () {
  'use strict';
  var K = window.KIT, H = K.html, RM = K.reduced;
  K.setLang(K.lang, false);
  if (K.renderHours) K.renderHours();
  if (K.canHover && !RM) {
    var ls = document.createElement('script'); ls.src = 'js/vendor/lenis.min.js'; ls.async = true;
    ls.onload = function () { K.startSmooth(); };
    document.head.appendChild(ls);
  }
  var mozog = !RM && 'IntersectionObserver' in window;
  if (mozog) H.classList.add('mozog', 'elohivas');

  var L3 = function (hu, de, en) { return K.L([hu, de, en]); };

  /* ---------- évszám a fejlécben (F8): mindig az, ahol a ház történetében jársz ---------- */
  var EVEK = ['1379', '1420', '1549', '1676', '1681', '1783', '1871', '1886', '1964', '1965', 'ma'];
  var sav = K.$('[data-evszam]'), elsoEv = K.$('[data-ev]'), most = elsoEv ? elsoEv.getAttribute('data-ev') : 'ma';
  function evRajz() {
    if (!sav) return;
    sav.innerHTML = EVEK.map(function (e) { return '<span>' + (e === 'ma' ? K.esc(L3('ma', 'heute', 'today')) : e) + '</span>'; }).join('');
    evAllit(most, true);
  }
  function evAllit(e, azonnal) {
    most = e; var i = EVEK.indexOf(e); if (i < 0 || !sav) return;
    if (azonnal) { sav.style.transition = 'none'; requestAnimationFrame(function () { sav.style.transition = ''; }); }
    sav.style.transform = 'translateY(' + (-i * 1.3) + 'em)';
    K.$$('.idovonal li').forEach(function (li) { li.classList.toggle('is-most', li.getAttribute('data-ev') === e); });
  }
  evRajz(); K.onLang(evRajz);
  if ('IntersectionObserver' in window) {
    var lat = new Set();
    var evIo = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) lat.add(x.target); else lat.delete(x.target); });
      var li = null, sec = null;
      lat.forEach(function (el) { if (el.tagName === 'LI') { if (!li || (li.compareDocumentPosition(el) & 4)) li = el; } else if (!sec) sec = el; });
      var c = li || sec; if (c) evAllit(c.getAttribute('data-ev'));
    }, { rootMargin: '-46% 0px -50% 0px' });
    K.$$('[data-ev]').forEach(function (el) { evIo.observe(el); });
  }

  /* ---------- előhívódó fotók ---------- */
  if (mozog) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return; io.unobserve(x.target);
        x.target.classList.add('is-elohivva');
      });
    }, { rootMargin: '0px 0px -14% 0px' });
    K.$$('.foto').forEach(function (el) { io.observe(el); });
  }

  /* ---------- nyitókép: 1965 előhívódik, aztán a mai kép (A1) ---------- */
  var hero = K.$('[data-hero]'), hcap = K.$('[data-hero-cap]'), heroSec = K.$('.hero');
  function heroMa() {
    hero.classList.add('is-ma');
    if (hcap) { hcap.classList.add('is-valt'); setTimeout(function () { hcap.setAttribute('data-i18n', 'capMa'); hcap.innerHTML = K.t('capMa'); hcap.classList.remove('is-valt'); }, 600); }
    if (heroSec) heroSec.setAttribute('data-ev', 'ma');
    if (most === '1965' && scrollY < innerHeight * .5) evAllit('ma');
  }
  function heroIndit() {
    if (!hero || hero._fut) return; hero._fut = true;
    if (RM) { heroMa(); return; }
    hero.classList.add('is-elohiv');
    var img = K.$('.hero__ma img', hero), kesz = img && img.decode ? img.decode().catch(function () {}) : Promise.resolve();
    var ido = new Promise(function (r) { setTimeout(r, 2900); });
    Promise.all([kesz, ido]).then(heroMa);
  }

  /* ---------- akkor és most: lencse egérrel, koppintással teljes váltás ---------- */
  K.$$('[data-par]').forEach(function (par) {
    var keret = K.$('.par__keret', par), regi = K.$('.par__regi', par), gomb = K.$('[data-par-gomb]', par), raf = 0, px = 0, py = 0;
    function hely(x, y) { regi.style.setProperty('--x', x + 'px'); regi.style.setProperty('--y', y + 'px'); }
    function valt(on, x, y) {
      var r = keret.getBoundingClientRect();
      hely(x != null ? x : r.width / 2, y != null ? y : r.height / 2);
      par.classList.toggle('is-regi', on); gomb.setAttribute('aria-pressed', String(on));
    }
    gomb.addEventListener('click', function (e) { e.stopPropagation(); valt(!par.classList.contains('is-regi')); });
    if (K.canHover) {
      keret.addEventListener('mouseenter', function () { if (!par.classList.contains('is-regi')) par.classList.add('is-lencse'); });
      keret.addEventListener('mouseleave', function () { par.classList.remove('is-lencse'); });
      keret.addEventListener('mousemove', function (e) {
        if (par.classList.contains('is-regi')) return;
        var r = keret.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top;
        if (!raf) raf = requestAnimationFrame(function () { raf = 0; hely(px, py); });
      }, { passive: true });
    } else {
      keret.addEventListener('click', function (e) {
        if (e.target.closest('[data-par-gomb]')) return;
        var r = keret.getBoundingClientRect(); valt(!par.classList.contains('is-regi'), e.clientX - r.left, e.clientY - r.top);
      });
    }
  });

  /* ---------- szezonális sáv (D6): data/szezon.json, a tulaj kapcsolja ki-be ---------- */
  var szez = K.$('[data-szezon]'), szezLista = K.$('[data-szezon-lista]'), szezAdat = null;
  function perc(s) { var p = String(s || '').split(':'); return +p[0] * 60 + +(p[1] || 0); }
  function ora(s) { var m = perc(s); return m === 1440 ? L3('éjfél', 'Mitternacht', 'midnight') : Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  function szezRajz() {
    if (!szez || !szezAdat) return;
    var b = K.bud();
    var t = (szezAdat.tetelek || []).filter(function (x) { return x.be; });
    szezLista.innerHTML = t.map(function (x) {
      var nap = !x.napok || !x.napok.length || x.napok.indexOf(b.d) > -1, mostTart = '';
      if (x.most && nap && b.m >= perc(x.most[0]) && b.m < perc(x.most[1])) mostTart = ' <span class="most">' + K.esc(L3('Most tart, ' + ora(x.most[1]) + '-ig.', 'Gerade jetzt, bis ' + ora(x.most[1]) + '.', 'On now, until ' + ora(x.most[1]) + '.')) + '</span>';
      return '<li><b>' + K.esc(K.L(x.cim)) + '</b><span>' + K.esc(K.L(x.szoveg)) + mostTart + '</span></li>';
    }).join('');
    szez.hidden = !t.length;
  }
  if (szez) { fetch('data/szezon.json').then(function (r) { return r.json(); }).then(function (j) { szezAdat = j; szezRajz(); }).catch(function () {}); K.onLang(szezRajz); setInterval(szezRajz, 60000); }

  /* ---------- élő állapot: nyitva-e, mikor nyitunk, mennyi van zárásig (O1, Y1) ---------- */
  var NAPON = [['vasárnap', 'Sonntag', 'Sunday'], ['hétfőn', 'Montag', 'Monday'], ['kedden', 'Dienstag', 'Tuesday'], ['szerdán', 'Mittwoch', 'Wednesday'], ['csütörtökön', 'Donnerstag', 'Thursday'], ['pénteken', 'Freitag', 'Friday'], ['szombaton', 'Samstag', 'Saturday']];
  function orakor(s) { var m = perc(s); return m % 60 ? ora(s) : String(m / 60); }
  function nyitunk(s) {
    var a = orakor(s.at);
    if (s.when === 0) return L3('Ma ' + a + ' órakor nyitunk.', 'Heute öffnen wir um ' + ora(s.at) + ' Uhr.', 'We open today at ' + ora(s.at) + '.');
    if (s.when === 1) return L3('Holnap ' + a + ' órakor nyitunk.', 'Morgen öffnen wir um ' + ora(s.at) + ' Uhr.', 'We open tomorrow at ' + ora(s.at) + '.');
    if (s.when > 1) { var n = NAPON[s.day]; return L3(n[0].replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + a + ' órakor nyitunk.', 'Wir öffnen am ' + n[1] + ' um ' + ora(s.at) + ' Uhr.', 'We open on ' + n[2] + ' at ' + ora(s.at) + '.'); }
    return '';
  }
  function hossz(m) {
    var o = Math.floor(m / 60), p = m % 60;
    return L3((o ? o + ' óra ' : '') + p + ' perc', (o ? o + ' Std. ' : '') + p + ' Min.', (o ? o + ' h ' : '') + p + ' min');
  }
  function allapot() {
    if (!K.openStatus) return;
    var s = K.openStatus(), b = K.bud(), a = K.$('[data-allapot]'), hv = K.$('[data-hivhato]'), ht = K.$('[data-hatra]');
    var nyitva = s.open ? L3('Most nyitva, ' + (perc(s.till) === 1440 ? 'éjfélig.' : ora(s.till) + '-ig.'), 'Jetzt geöffnet, bis ' + ora(s.till) + '.', 'Open now, until ' + ora(s.till) + '.') : nyitunk(s);
    if (a) a.textContent = nyitva;
    if (hv) hv.textContent = s.open ? L3('Most nyitva vagyunk, hívj bátran.', 'Wir haben jetzt geöffnet, ruf einfach an.', 'We are open now, give us a call.') : L3('Most zárva vagyunk. ', 'Jetzt geschlossen. ', 'Closed now. ') + nyitunk(s);
    if (ht) {
      if (s.open) { var z = perc(s.till) - b.m; ht.textContent = L3('Zárásig még ' + hossz(z) + '.', 'Noch ' + hossz(z) + ' bis Schluss.', hossz(z) + ' until closing.'); }
      else if (s.when === 0) { var ny = perc(s.at) - b.m; ht.textContent = L3('Nyitásig még ' + hossz(ny) + '.', 'Noch ' + hossz(ny) + ' bis zur Öffnung.', hossz(ny) + ' until we open.'); }
      else ht.textContent = '';
    }
  }
  allapot(); K.onLang(allapot); setInterval(allapot, 30000);

  /* ---------- indulás ---------- */
  heroIndit();
  window.__kitReady = true;
})();
