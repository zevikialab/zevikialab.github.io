(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(pointer:fine)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- nav shadow ---------- */
  var nav = $('header.nav');
  function onScroll() { if (nav) nav.classList.toggle('solid', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- reveal on scroll ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    rv.forEach(function (el, i) { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', ((i % 4) * 0.08) + 's'); io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- typed words ---------- */
  var t = $('[data-typed]');
  if (t) {
    var words = t.getAttribute('data-typed').split('|'), wi = 0, ci = 0, del = false;
    if (reduce) { t.textContent = words[0]; }
    else (function tick() {
      var w = words[wi];
      t.textContent = w.slice(0, ci);
      var delay = del ? 38 : 85;
      if (!del && ci === w.length) { del = true; delay = 1500; }
      else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; delay = 350; }
      else { ci += del ? -1 : 1; }
      setTimeout(tick, delay);
    })();
  }

  /* ---------- card tilt + light ---------- */
  if (fine && !reduce) {
    $$('.card').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((px - .5) * 8).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((.5 - py) * 8).toFixed(2) + 'deg');
        c.style.setProperty('--mx', (px * 100) + '%'); c.style.setProperty('--my', (py * 100) + '%');
      });
      c.addEventListener('mouseleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---------- cursor glow ---------- */
  var glow = $('.glow'), mx = -999, my = -999;
  if (glow && fine && !reduce) {
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; glow.style.transform = 'translate(' + mx + 'px,' + my + 'px)'; }, { passive: true });
  }

  /* ---------- theme colour picker ---------- */
  var THEMES = [
    ['Cyber',   '5,8,22',   '34,229,208', '59,130,255', '139,92,246', 0,    '#22e5d0'],
    ['Ocean',   '4,12,26',  '80,200,255', '40,120,255', '30,200,200', 12,   '#50c8ff'],
    ['Emerald', '4,18,13',  '52,235,140', '20,170,130', '40,120,220', -40,  '#34eb8c'],
    ['Royal',   '12,6,26',  '200,130,255','130,90,255', '255,100,200', 60,  '#c882ff'],
    ['Sunset',  '20,8,10',  '255,178,63', '255,92,138', '190,60,200',  150, '#ffb23f'],
    ['Crimson', '22,6,10',  '255,110,110','255,70,90',  '255,160,60',  170, '#ff6e6e']
  ];
  var TH = { dot:'rgba(140,220,255,.8)', a:'34,229,208', b:'90,160,255' };
  function applyTheme(i) {
    var t = THEMES[i] || THEMES[0], r = document.documentElement.style;
    r.setProperty('--bg-rgb', t[1]); r.setProperty('--a-rgb', t[2]); r.setProperty('--b-rgb', t[3]); r.setProperty('--v-rgb', t[4]); r.setProperty('--hue', t[5] + 'deg');
    TH.dot = 'rgba(' + t[2] + ',.85)'; TH.a = t[2]; TH.b = t[3];
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', 'rgb(' + t[1] + ')');
    var bs = document.querySelectorAll('.themer .sw'); for (var k = 0; k < bs.length; k++) bs[k].setAttribute('aria-pressed', k === i ? 'true' : 'false');
    try { localStorage.setItem('zl_theme', String(i)); } catch (e) {}
  }
  (function () {
    var box = document.createElement('div'); box.className = 'themer';
    var html = '<div class="tpanel" role="group" aria-label="Theme colour"><div class="tl">Theme</div>';
    THEMES.forEach(function (t, i) { html += '<button class="sw" type="button" aria-label="' + t[0] + ' theme" title="' + t[0] + '" aria-pressed="false" style="background:linear-gradient(135deg,' + t[6] + ',rgb(' + t[4] + '))"></button>'; });
    html += '</div><button class="tbtn" type="button" aria-label="Change theme colour" title="Theme colour"></button>';
    box.innerHTML = html; document.body.appendChild(box);
    box.querySelector('.tbtn').addEventListener('click', function () { box.classList.toggle('open'); });
    var sw = box.querySelectorAll('.sw'); for (var i = 0; i < sw.length; i++) (function (n) { sw[n].addEventListener('click', function () { applyTheme(n); }); })(i);
    var s = 0; try { s = parseInt(localStorage.getItem('zl_theme') || '0', 10) || 0; } catch (e) {}
    applyTheme(s);
  })();

  /* ---------- 3D wordmark follows the pointer ---------- */
  var wm = $('.wordmark');
  if (wm && fine && !reduce) {
    window.addEventListener('mousemove', function (e) {
      var x = (e.clientX / window.innerWidth - .5), y = (e.clientY / window.innerHeight - .5);
      wm.style.setProperty('--wy', (-7 + x * 16).toFixed(1) + 'deg');
      wm.style.setProperty('--wx', (5 - y * 12).toFixed(1) + 'deg');
    }, { passive: true });
  }

  /* ---------- particle network (covers the whole page, scrolls with it) ---------- */
  var cv = $('#bg');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, DH = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5), P = [], running = true, sy = 0;
    function size() {
      W = window.innerWidth; H = window.innerHeight;
      DH = Math.max(document.documentElement.scrollHeight, H);
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(320, Math.max(34, W * DH / 20000)));
      P = [];
      for (var i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * DH, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .7 });
    }
    function frame() {
      sy = window.scrollY || 0;
      ctx.clearRect(0, 0, W, H);
      var V = [];
      for (var i = 0; i < P.length; i++) {
        var a = P[i];
        if (!reduce) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < 0 || a.x > W) a.vx *= -1;
          if (a.y < 0 || a.y > DH) a.vy *= -1;
        }
        var py = a.y - sy;
        if (py < -130 || py > H + 130) continue;
        V.push({ x: a.x, y: py, r: a.r });
      }
      for (var k = 0; k < V.length; k++) {
        var p = V[k];
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fillStyle = TH.dot; ctx.fill();
        for (var j = k + 1; j < V.length; j++) {
          var q = V[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 14400) { ctx.strokeStyle = 'rgba(' + TH.b + ',' + (0.26 * (1 - d / 14400)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        if (fine && mx > 0) {
          var ex = p.x - mx, ey = p.y - my, ed = ex * ex + ey * ey;
          if (ed < 19600) { ctx.strokeStyle = 'rgba(' + TH.a + ',' + (0.45 * (1 - ed / 19600)).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mx, my); ctx.stroke(); }
        }
      }
      if (running && !reduce) requestAnimationFrame(frame);
    }
    size(); frame();
    var rs = null;
    function again() { clearTimeout(rs); rs = setTimeout(function () { size(); if (reduce) frame(); }, 200); }
    window.addEventListener('resize', again);
    window.addEventListener('load', again);
    if (window.ResizeObserver) new ResizeObserver(again).observe(document.body);
    if (reduce) window.addEventListener('scroll', frame, { passive: true });
    document.addEventListener('visibilitychange', function () { running = !document.hidden; if (running && !reduce) requestAnimationFrame(frame); });
  }

  /* ---------- Zee the robot ---------- */
  var stage = $('#stage');
  if (stage) {
    var bot = $('.robot', stage), bub = $('.bubble', bot), hint = $('.hint', bot), vbtn = $('.voice', stage);
    var lines = window.ZEE_LINES || ['Hello!'];
    var x = 10, dir = 1, speed = 64, mode = 'walk', idleUntil = 0, nextIdle = 0, last = 0, li = 0, resume = null, timer = null;
    var voiceOn = true;
    try { if (localStorage.getItem('zee_voice') === 'off') voiceOn = false; } catch (e) {}
    function paintVoice() { if (vbtn) vbtn.innerHTML = 'Robot voice: <b>' + (voiceOn ? 'On' : 'Off') + '</b>'; }
    paintVoice();
    if (vbtn) vbtn.addEventListener('click', function () {
      voiceOn = !voiceOn; paintVoice();
      try { localStorage.setItem('zee_voice', voiceOn ? 'on' : 'off'); } catch (e) {}
      if (!voiceOn && window.speechSynthesis) window.speechSynthesis.cancel();
    });
    function maxX() { return Math.max(0, stage.clientWidth - bot.offsetWidth); }
    function place() { bot.style.transform = 'translateX(' + x.toFixed(1) + 'px)'; bot.classList.toggle('left', dir < 0); if (window.ZEE3D) window.ZEE3D.dir(dir); }
    function setWalking(on) { bot.classList.toggle('walking', on); if (window.ZEE3D && !bot.classList.contains('waving')) window.ZEE3D.state(on ? 'walk' : 'idle'); }
    function step(ts) {
      var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
      if (mode === 'walk') {
        x += dir * speed * dt;
        var m = maxX();
        if (x <= 0) { x = 0; dir = 1; } else if (x >= m) { x = m; dir = -1; }
        if (ts > nextIdle) { mode = 'idle'; setWalking(false); idleUntil = ts + 1200 + Math.random() * 1200; }
        place();
      } else if (mode === 'idle' && ts > idleUntil) {
        mode = 'walk'; setWalking(true); nextIdle = ts + 3500 + Math.random() * 4500;
        if (Math.random() < .4) dir *= -1;
      }
      requestAnimationFrame(step);
    }
    function pickVoice() {
      var vs = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
      for (var i = 0; i < vs.length; i++) if (/^en[-_](US|IN|GB)/i.test(vs[i].lang)) return vs[i];
      return vs.length ? vs[0] : null;
    }
    function say(text) {
      bub.style.marginLeft = '0px'; bub.style.setProperty('--sh', '0px');
      bub.textContent = text; bub.classList.add('show');
      var r = bub.getBoundingClientRect(), sh = 0;
      if (r.left < 8) sh = 8 - r.left; else if (r.right > window.innerWidth - 8) sh = window.innerWidth - 8 - r.right;
      if (sh) { bub.style.marginLeft = sh + 'px'; bub.style.setProperty('--sh', sh + 'px'); }
      bot.classList.add('talking');
      var dur = Math.max(3200, text.length * 62);
      if (voiceOn && window.speechSynthesis && window.SpeechSynthesisUtterance) {
        try {
          window.speechSynthesis.cancel();
          var u = new SpeechSynthesisUtterance(text); u.rate = 1.0; u.pitch = 1.25;
          var v = pickVoice(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
          u.onend = function () { bot.classList.remove('talking'); };
          window.speechSynthesis.speak(u);
        } catch (e) {}
      }
      clearTimeout(timer);
      timer = setTimeout(function () {
        bub.classList.remove('show'); bot.classList.remove('talking', 'waving');
        mode = 'walk'; setWalking(true); nextIdle = performance.now() + 3000;
      }, dur);
    }
    function onClick(e) {
      e.preventDefault();
      if (hint) { hint.style.display = 'none'; }
      mode = 'talk'; setWalking(false); bot.classList.add('waving'); if (window.ZEE3D) window.ZEE3D.state('wave');
      say(lines[li % lines.length]); li++;
    }
    bot.addEventListener('click', onClick);
    bot.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') onClick(e); });
    if (window.speechSynthesis && window.speechSynthesis.getVoices) window.speechSynthesis.getVoices();
    if (reduce) { setWalking(false); place(); mode = 'still'; }
    else { setWalking(true); nextIdle = 3000; requestAnimationFrame(function (t0) { last = t0; step(t0); }); }
  }
})();
