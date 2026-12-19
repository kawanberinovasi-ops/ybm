/* Yayasan Berdaya Mengabdi — interaksi halaman statis */
(function () {
  'use strict';
  var Y = window.YBM || { page: '', data: {} };
  var D = Y.data || {};
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function list(name, r) { return $$('[data-list="' + name + '"]', r); }
  function show(el, on) { if (el) { if (on) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); } }
  function fade(imgs, cur, scaleOn) {
    imgs.forEach(function (im, k) { im.style.opacity = k === cur ? 1 : 0; im.style.scale = k === cur ? scaleOn : 1; });
  }
  function dots(els, cur, wOn, wOff, bgOn, bgOff) {
    els.forEach(function (d, k) { d.style.width = (k === cur ? wOn : wOff) + 'px'; d.style.background = k === cur ? bgOn : bgOff; });
  }

  /* ---------- navigasi: transparan → solid saat scroll ---------- */
  var nav = $('header.nav-shell');
  if (nav) {
    var initCls = nav.classList.contains('nav-dark') ? 'nav-dark' : 'nav-light';
    var onScroll = function () {
      var sc = (window.scrollY || document.documentElement.scrollTop || 0) > 40;
      nav.classList.toggle('nav-solid', sc);
      nav.classList.toggle(initCls, !sc);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- menu mobile (hamburger) ---------- */
  var tog = $('.nav-toggle');
  if (nav && tog) {
    var setOpen = function (on) {
      nav.classList.toggle('nav-open', on);
      tog.setAttribute('aria-expanded', on ? 'true' : 'false');
      tog.setAttribute('aria-label', on ? 'Tutup menu' : 'Buka menu');
    };
    tog.addEventListener('click', function () { setOpen(!nav.classList.contains('nav-open')); });
    $$('.nav-panel a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('nav-open')) { setOpen(false); tog.focus(); } });
    document.addEventListener('click', function (e) { if (nav.classList.contains('nav-open') && !nav.contains(e.target)) setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) setOpen(false); });
  }

  /* ---------- popup WhatsApp ---------- */
  var waPop = $('#if-waPop');
  if (waPop) {
    var closed = false;
    try { closed = sessionStorage.getItem('ybm-wa-closed') === '1'; } catch (e) {}
    if (!closed) setTimeout(function () { show(waPop, true); }, 2500);
    var wx = $('#waClose');
    if (wx) wx.addEventListener('click', function () {
      show(waPop, false);
      try { sessionStorage.setItem('ybm-wa-closed', '1'); } catch (e) {}
    });
  }

  /* ---------- BERANDA ---------- */
  if (Y.page === 'Main') {
    var hero = list('heroSlides'), h = 0;
    if (!reduce && hero.length > 1) setInterval(function () { h = (h + 1) % hero.length; fade(hero, h, 1.06); }, 5000);

    var targets = { n1: [17000, '+'], n2: [11000, '+'], n3: [4, ''], n4: [7, ''] };
    var fmtN = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
    var countEls = $$('[data-count]');
    var countUp = function () {
      var t0 = Date.now();
      var step = function () {
        var t = Math.min(1, (Date.now() - t0) / 1600), c = 1 - Math.pow(1 - t, 3);
        countEls.forEach(function (el) {
          var tg = targets[el.getAttribute('data-count')];
          var v = tg[0] >= 1000 ? Math.round(tg[0] * c / 50) * 50 : Math.round(tg[0] * c);
          el.textContent = fmtN(v) + tg[1];
        });
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!reduce && countEls.length) { countUp(); setInterval(countUp, 5200); }

    var progs = D.programs || [], stage = $('#spotStage');
    var tabs = list('spotTabs');
    var dotWrap = list('spotDots')[0] ? list('spotDots')[0].parentNode : null;
    var prog = 0, photo = 0, ticks = 0, spotTimer;
    var renderSpot = function () {
      var p = progs[prog];
      var old = list('spotSlides', stage), anchor = old[0];
      var frag = document.createDocumentFragment();
      p.photos.forEach(function (src, k) {
        var im = document.createElement('img');
        im.className = 'spot-img'; im.alt = ''; im.src = src;
        im.setAttribute('data-list', 'spotSlides');
        im.style.opacity = k === 0 ? 1 : 0; im.style.scale = k === 0 ? 1.08 : 1;
        frag.appendChild(im);
      });
      if (anchor) stage.insertBefore(frag, anchor); else stage.insertBefore(frag, stage.firstChild);
      old.forEach(function (o) { o.remove(); });
      ['tag', 'title', 'desc', 'meta'].forEach(function (k) { var el = $('[data-spot="' + k + '"]'); if (el) el.textContent = p[k]; });
      if (dotWrap) {
        dotWrap.innerHTML = '';
        p.photos.forEach(function (_, k) {
          var s = document.createElement('span');
          s.setAttribute('data-list', 'spotDots');
          s.style.cssText = 'height:6px;border-radius:999px;transition:width .4s ease;';
          dotWrap.appendChild(s);
        });
      }
      dots(list('spotDots'), 0, 26, 8, '#c9f59a', 'rgba(255,255,255,0.5)');
      tabs.forEach(function (t, k) {
        t.classList.remove('spot-tab-on'); t.setAttribute('aria-pressed', k === prog ? 'true' : 'false');
      });
      if (tabs[prog]) { void tabs[prog].offsetWidth; tabs[prog].classList.add('spot-tab-on'); }
    };
    var spotTick = function () {
      ticks++;
      if (ticks >= 3) { prog = (prog + 1) % progs.length; photo = 0; ticks = 0; renderSpot(); }
      else {
        photo = (photo + 1) % progs[prog].photos.length;
        fade(list('spotSlides', stage), photo, 1.08);
        dots(list('spotDots'), photo, 26, 8, '#c9f59a', 'rgba(255,255,255,0.5)');
      }
    };
    var startSpot = function () { clearInterval(spotTimer); if (!reduce) spotTimer = setInterval(spotTick, 2400); };
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { prog = k; photo = 0; ticks = 0; renderSpot(); startSpot(); });
    });
    if (stage && progs.length) startSpot();
  }

  /* ---------- TENTANG ---------- */
  if (Y.page === 'Tentang') {
    var sl = list('slides'), dt = list('dots'), c1 = 0;
    var sl2 = list('slides2'), c2 = 0, cap = $('#cap2'), caps = D.caps || [];
    if (!reduce) {
      setInterval(function () {
        c1 = (c1 + 1) % sl.length; fade(sl, c1, 1.06);
        dots(dt, c1, 26, 8, '#ffffff', 'rgba(255,255,255,0.55)');
      }, 3200);
      setTimeout(function () {
        setInterval(function () {
          c2 = (c2 + 1) % sl2.length; fade(sl2, c2, 1.06);
          if (cap && caps[c2]) cap.textContent = caps[c2];
        }, 2900);
      }, 1400);
    }
  }

  /* ---------- OUR TEAM ---------- */
  if (Y.page === 'Team') {
    var bid = D.bidang || [], ttabs = list('tabs');
    var desc = $('#curDesc'), grid = $('#memGrid');
    ttabs.forEach(function (t, k) {
      t.addEventListener('click', function () {
        ttabs.forEach(function (o, j) { o.classList.toggle('bid-tab-on', j === k); o.setAttribute('aria-selected', j === k ? 'true' : 'false'); });
        $$('[data-bid]').forEach(function (m) { show(m, m.getAttribute('data-bid') === String(k)); });
        if (desc && bid[k]) desc.textContent = bid[k].desc;
        if (grid && bid[k]) grid.setAttribute('aria-label', bid[k].name);
      });
    });
  }

  /* ---------- PROGRAM ---------- */
  if (Y.page === 'Program') {
    var pilar = 'Semua', tick = 0;
    var arts = $$('article[data-pilar]'), chips = list('filters');
    var visible = function () { return arts.filter(function (a) { return !a.hasAttribute('hidden'); }); };
    var apply = function (label) {
      pilar = label;
      chips.forEach(function (c) {
        var on = c.textContent.trim() === label;
        c.className = on ? 'chip chip-on' : 'chip'; c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      arts.forEach(function (a) { show(a, label === 'Semua' || a.getAttribute('data-pilar') === label); });
      var any = visible().length > 0;
      show($('#if-hasItems'), any); show($('#if-noItems'), !any);
      paint();
    };
    var paint = function () {
      visible().forEach(function (a, i) {
        var s = list('slides', a), d = list('dots', a);
        if (!s.length) return;
        var cur = (tick + i) % s.length;
        fade(s, cur, 1.07); dots(d, cur, 24, 7, '#ffffff', 'rgba(255,255,255,0.6)');
      });
    };
    chips.forEach(function (c) { c.addEventListener('click', function () { apply(c.textContent.trim()); }); });
    var pickNames = ['Abdi Daya', 'Daya Muda', 'Daya Research', 'Daya Kreatif'];
    $$('[data-pick]').forEach(function (b, k) {
      b.addEventListener('click', function () {
        apply(pickNames[k]);
        var grp = chips[0] && chips[0].parentNode;
        if (grp && grp.scrollIntoView) grp.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    });
    if (!reduce) setInterval(function () { tick++; paint(); }, 2800);
  }

  /* ---------- BERITA & KEGIATAN ---------- */
  if (Y.page === 'Kegiatan') {
    $$('video[data-autoplay]').forEach(function (v) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); });
    var photos = D.photos || [], n = photos.length;
    var tiles = list('tiles');
    var st = tiles.map(function (_, k) { return { a: k % n, b: (k + 9) % n, showA: true }; });
    var shown = function () { return st.map(function (t) { return t.showA ? t.a : t.b; }); };
    var swap = function (k) {
      var cur = shown(), next = Math.floor(Math.random() * n);
      for (var g = 0; cur.indexOf(next) !== -1 && g < 30; g++) next = Math.floor(Math.random() * n);
      var t = st[k], imgs = tiles[k].querySelectorAll('img');
      if (t.showA) { t.b = next; imgs[1].src = photos[next].src; } else { t.a = next; imgs[0].src = photos[next].src; }
      t.showA = !t.showA;
      imgs[0].style.opacity = t.showA ? 1 : 0; imgs[0].style.scale = t.showA ? 1.07 : 1;
      imgs[1].style.opacity = t.showA ? 0 : 1; imgs[1].style.scale = t.showA ? 1 : 1.07;
      tiles[k].setAttribute('aria-label', 'Perbesar foto: ' + photos[next].alt);
    };
    var sched = function (k, delay) { setTimeout(function () { swap(k); sched(k, 2400 + Math.random() * 2800); }, delay); };
    if (!reduce && n > tiles.length) tiles.forEach(function (_, k) { sched(k, 600 + Math.random() * 3000); });

    var lb = $('#if-hasOpen'), lbImg = lb ? $('img', lb) : null, lbCap = lb ? $('figcaption', lb) : null, lastFocus;
    var open = function (idx) {
      if (!lb) return;
      lastFocus = document.activeElement;
      lbImg.src = photos[idx].src; lbImg.alt = photos[idx].alt; lbCap.textContent = photos[idx].alt;
      show(lb, true); var c = $('#lbClose'); if (c) c.focus();
    };
    var close = function () { show(lb, false); if (lastFocus && lastFocus.focus) lastFocus.focus(); };
    tiles.forEach(function (t, k) { t.addEventListener('click', function () { var s = st[k]; open(s.showA ? s.a : s.b); }); });
    if (lb) {
      $('#lbClose').addEventListener('click', close);
      lb.firstElementChild.addEventListener('click', function (e) { if (e.target === e.currentTarget) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hasAttribute('hidden')) close(); });
    }
  }

  /* ---------- KONTAK: formulir → WhatsApp ---------- */
  if (Y.page === 'Kontak') {
    var form = $('#kolabForm'), fw = $('#if-showForm'), sw = $('#if-sent');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, val = function (k) { return f[k] ? String(f[k].value || '').trim() : ''; };
      var lines = ['Halo Yayasan Berdaya Mengabdi, saya ingin mengajak berkolaborasi.', '',
        'Nama: ' + val('nama'), 'Instansi: ' + val('instansi'), 'Email: ' + val('email')];
      if (val('telepon')) lines.push('WhatsApp: ' + val('telepon'));
      lines.push('Jenis kolaborasi: ' + val('jenis'));
      if (val('pesan')) lines.push('', 'Kebutuhan: ' + val('pesan'));
      var url = 'https://wa.me/' + (Y.wa || '6285111460080') + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
      show(fw, false); show(sw, true);
    });
    var rb = $('#resetForm');
    if (rb) rb.addEventListener('click', function () { if (form) form.reset(); show(sw, false); show(fw, true); });
  }
})();
