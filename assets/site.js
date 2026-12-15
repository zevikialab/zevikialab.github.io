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
    ['Crimson', '22,6,10',  '255,110,110','255,70,90',  '255,160,60',  170, '#ff6e6e'],
    ['White',   '244,247,255','0,150,165','45,90,230',  '120,70,220',  0,   '#ffffff']
  ];
  var TH = { dot:'rgba(140,220,255,.8)', a:'34,229,208', b:'90,160,255' };
  function applyTheme(i) {
    var t = THEMES[i] || THEMES[0], r = document.documentElement.style;
    r.setProperty('--bg-rgb', t[1]); r.setProperty('--a-rgb', t[2]); r.setProperty('--b-rgb', t[3]); r.setProperty('--v-rgb', t[4]); r.setProperty('--hue', t[5] + 'deg');
    var lt = t[0] === 'White'; document.documentElement.classList.toggle('light', lt);
    TH.dot = lt ? 'rgba(40,75,175,.55)' : 'rgba(' + t[2] + ',.85)'; TH.a = t[2]; TH.b = t[3];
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

  /* ---------- hero picture follows the pointer a little ---------- */
  var hbg = $('.hbg');
  if (hbg && fine && !reduce) {
    window.addEventListener('mousemove', function (e) {
      var x = (e.clientX / window.innerWidth - .5), y = (e.clientY / window.innerHeight - .5);
      hbg.querySelector('img').style.setProperty('--tx', (-x * 22).toFixed(1) + 'px'); hbg.querySelector('img').style.setProperty('--ty', (-y * 12).toFixed(1) + 'px');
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

  /* ---------- Zee: humanoid robot with a small skeleton, walks, sits at a desk, writes, phones ---------- */
  var stageEl = $('#stage');
  if (stageEl) (function (stage) {
    var bot = $('.robot', stage), flip = $('.flip', bot), bub = $('.bubble', bot), hint = $('.hint', bot), vbtn = $('.voice', stage);
    var lines = window.ZEE_LINES || ['Hello!'];
    var RAD = Math.PI / 180;

    /* ---- drawing ---- */
    function limbArm(p, far) {
      return '<g id="z' + p + 'U"' + (far ? ' class="far"' : '') + '><circle cx="100" cy="62" r="9.5" fill="url(#zjoint)"/><rect x="93" y="56" width="14" height="56" rx="7" fill="url(#zlimb)"/>' +
        '<g id="z' + p + 'F"><rect x="94" y="104" width="12" height="50" rx="6" fill="url(#zlimb)"/><circle cx="100" cy="110" r="7.5" fill="#ffb23f" stroke="#fff" stroke-opacity=".6"/>' +
        (far ? '' : '<g id="zPhone" style="display:none"><rect x="94" y="148" width="12" height="32" rx="3.5" fill="#0b1030" stroke="#4ff0d0" stroke-width="1.5"/><rect x="96.5" y="151" width="7" height="24" rx="1.5" fill="#22e5d0" opacity=".6"/></g>' +
          '<g id="zPen" style="display:none"><line x1="100" y1="156" x2="93" y2="173" stroke="#10163a" stroke-width="2.6" stroke-linecap="round"/><circle cx="93" cy="173" r="1.4" fill="#ffb23f"/></g>') +
        '<circle cx="100" cy="156" r="8" fill="url(#zjoint)" stroke="#fff" stroke-opacity=".45"/></g></g>';
    }
    function limbLeg(p, far) {
      return '<g id="z' + p + 'T"' + (far ? ' class="far"' : '') + '><rect x="89.5" y="120" width="21" height="82" rx="10.5" fill="url(#zlimb)"/><circle cx="100" cy="128" r="11.5" fill="url(#zjoint)"/>' +
        '<g id="z' + p + 'S"><rect x="91" y="190" width="18" height="76" rx="9" fill="url(#zlimb)"/><circle cx="100" cy="194" r="9.5" fill="#ffb23f" stroke="#fff" stroke-opacity=".6"/>' +
        '<g id="z' + p + 'Ft"><circle cx="100" cy="260" r="7" fill="url(#zjoint)"/><path d="M86 257 H128 Q138 257 138 263 V266 Q138 268 136 268 H86 Q82 268 82 264 Q82 258 86 257Z" fill="url(#zfoot)" stroke="#fff" stroke-opacity=".4"/><rect x="84" y="265" width="52" height="3" rx="1.5" fill="#e8ecff" opacity=".85"/></g></g></g>';
    }
    function robotSVG() {
      return '<svg viewBox="30 0 150 270" aria-hidden="true"><defs>' +
        '<linearGradient id="zbody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b184ff"/><stop offset=".55" stop-color="#5b6dff"/><stop offset="1" stop-color="#2a56d8"/></linearGradient>' +
        '<linearGradient id="zlimb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#cdd7ff"/><stop offset="1" stop-color="#8d9ff0"/></linearGradient>' +
        '<linearGradient id="zjoint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b184ff"/><stop offset="1" stop-color="#4a2fc4"/></linearGradient>' +
        '<linearGradient id="zfoot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b184ff"/><stop offset="1" stop-color="#4a2fc4"/></linearGradient>' +
        '<linearGradient id="zhead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#cdd7ff"/><stop offset="1" stop-color="#93a6f2"/></linearGradient>' +
        '<linearGradient id="zvis" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2470"/><stop offset="1" stop-color="#080d32"/></linearGradient>' +
        '<radialGradient id="zeye"><stop offset="0" stop-color="#f0fffd"/><stop offset=".45" stop-color="#4ff0d0"/><stop offset="1" stop-color="#0aa89a"/></radialGradient></defs>' +
        '<ellipse cx="108" cy="268" rx="46" ry="4" fill="rgba(0,0,0,.4)"/>' +
        '<g id="zRoot">' + limbLeg('F', true) +
        '<g id="zTorso">' + limbArm('F', true) +
        '<rect x="74" y="66" width="16" height="46" rx="7" fill="#2a3a9c" stroke="#fff" stroke-opacity=".25"/><rect x="77" y="74" width="4" height="30" rx="2" fill="#22e5d0" opacity=".8"/>' +
        '<rect x="86" y="54" width="36" height="82" rx="17" fill="url(#zbody)" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>' +
        '<path d="M96 64 Q112 58 120 68" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>' +
        '<circle cx="113" cy="88" r="9" fill="#0a1136" stroke="#4ff0d0" stroke-opacity=".7"/><circle class="ant" cx="113" cy="88" r="5" fill="url(#zeye)"/>' +
        '<rect x="86" y="120" width="36" height="8" rx="4" fill="#ffb23f"/>' +
        '<rect x="97" y="44" width="13" height="16" rx="5" fill="#6f7fcf"/>' +
        '<g id="zHead"><path d="M92 24 C90 2 120 0 126 20" stroke="url(#zjoint)" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<rect x="86" y="7" width="40" height="44" rx="19" fill="url(#zhead)" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>' +
        '<rect x="103" y="16" width="26" height="24" rx="11" fill="url(#zvis)" stroke="#4ff0d0" stroke-opacity=".65"/>' +
        '<ellipse class="eye" cx="117" cy="28" rx="6.5" ry="7.4" fill="url(#zeye)"/><circle cx="119" cy="25.5" r="2" fill="#fff"/>' +
        '<circle cx="96" cy="31" r="10.5" fill="url(#zjoint)" stroke="#fff" stroke-opacity=".5"/><circle cx="96" cy="31" r="6" fill="#0a1136"/><circle class="ant" cx="96" cy="31" r="3.4" fill="#4ff0d0"/>' +
        '<rect class="mouth" x="111" y="44" width="11" height="3" rx="1.5" fill="#4ff0d0"/>' +
        '<path d="M104 7 V1" stroke="#cdd7ff" stroke-width="2.5" stroke-linecap="round"/><circle class="ant" cx="104" cy="0" r="3.4" fill="#ffb23f"/></g>' +
        limbArm('N', false) + '</g>' + limbLeg('N', false) + '</g></svg>';
    }
    flip.innerHTML = robotSVG();
    function g(id) { return document.getElementById(id); }
    var E = { root: g('zRoot'), torso: g('zTorso'), head: g('zHead'), phone: g('zPhone'), pen: g('zPen') };
    ['NU', 'NF', 'FU', 'FF', 'NT', 'NS', 'NFt', 'FT', 'FS', 'FFt'].forEach(function (k) { E[k] = g('z' + k); });

    /* ---- props (desk + chair + monitor, notebook table) ---- */
    var deskSVG = '<svg class="st" viewBox="30 0 330 270" aria-hidden="true">' +
      '<rect x="58" y="126" width="12" height="90" rx="6" fill="#2b3678"/><rect x="62" y="204" width="78" height="12" rx="6" fill="#3a47a0"/><rect x="94" y="216" width="8" height="36" fill="#9aa6e0"/>' +
      '<path d="M64 252 H134 M98 250 L66 263 M98 250 L130 263" stroke="#9aa6e0" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="265" r="4" fill="#1b2150"/><circle cx="130" cy="265" r="4" fill="#1b2150"/><circle cx="98" cy="266" r="4" fill="#1b2150"/>' +
      '<rect x="278" y="181" width="56" height="87" rx="3" fill="#25308a" stroke="#fff" stroke-opacity=".2"/><rect x="288" y="200" width="36" height="3" rx="1.5" fill="#9aa6e0"/><rect x="288" y="228" width="36" height="3" rx="1.5" fill="#9aa6e0"/>' +
      '<rect x="146" y="172" width="190" height="9" rx="3" fill="#3a47a8" stroke="#fff" stroke-opacity=".3"/>' +
      '<rect x="236" y="150" width="8" height="22" fill="#9aa6e0"/><rect x="224" y="168" width="32" height="5" rx="2" fill="#9aa6e0"/>' +
      '<rect x="204" y="96" width="80" height="58" rx="5" fill="#070b24" style="stroke:var(--cyan)" stroke-width="2"/>' +
      '<g class="code" style="fill:var(--cyan)"><rect x="212" y="106" width="34" height="4" rx="2"/><rect x="218" y="116" width="48" height="4" rx="2"/><rect x="218" y="126" width="28" height="4" rx="2"/><rect x="212" y="136" width="42" height="4" rx="2"/><rect class="cur" x="258" y="136" width="5" height="4"/></g>' +
      '<rect x="158" y="167" width="52" height="5" rx="2" fill="#c8d0ff"/>' +
      '<rect x="300" y="154" width="15" height="18" rx="3" fill="#ffb23f"/><path d="M315 158 q7 2 0 9" stroke="#ffb23f" stroke-width="2.5" fill="none"/></svg>';
    var noteSVG = '<svg class="st" viewBox="30 0 250 270" aria-hidden="true">' +
      '<rect x="156" y="148" width="7" height="120" fill="#25308a"/><rect x="254" y="148" width="7" height="120" fill="#25308a"/>' +
      '<rect x="148" y="140" width="120" height="9" rx="3" fill="#3a47a8" stroke="#fff" stroke-opacity=".3"/>' +
      '<polygon points="164,139 216,139 228,129 176,129" fill="#f4f6ff" stroke="#8d9ff0"/><polygon points="164,139 216,139 216,141.5 164,141.5" fill="#5b6dff"/>' +
      '<path d="M174 135 L210 135 M178 132 L214 132" stroke="#9aa6e0" stroke-width="1.2"/>' +
      '<rect x="234" y="124" width="26" height="8" rx="2" fill="#8b5cf6"/><rect x="236" y="116" width="22" height="8" rx="2" fill="#ffb23f"/><rect x="233" y="132" width="28" height="8" rx="2" fill="#3b82ff"/>' +
      '<path d="M178 140 L178 112 L196 100" stroke="#9aa6e0" stroke-width="3" fill="none" stroke-linecap="round"/><polygon points="190,96 206,104 200,110 186,102" fill="#ffb23f"/></svg>';
    var deskEl = document.createElement('div'); deskEl.className = 'prop'; deskEl.innerHTML = deskSVG;
    var noteEl = document.createElement('div'); noteEl.className = 'prop'; noteEl.innerHTML = noteSVG;
    stage.insertBefore(deskEl, stage.firstChild); stage.insertBefore(noteEl, stage.firstChild);

    /* ---- voice button ---- */
    var voiceOn = true;
    try { if (localStorage.getItem('zee_voice') === 'off') voiceOn = false; } catch (e) {}
    function paintVoice() { if (vbtn) vbtn.innerHTML = 'Robot voice: <b>' + (voiceOn ? 'On' : 'Off') + '</b>'; }
    paintVoice();
    if (vbtn) vbtn.addEventListener('click', function () {
      voiceOn = !voiceOn; paintVoice();
      try { localStorage.setItem('zee_voice', voiceOn ? 'on' : 'off'); } catch (e) {}
      if (!voiceOn && window.speechSynthesis) window.speechSynthesis.cancel();
    });

    /* ---- geometry ---- */
    var sc = 1, W = 800, deskX = 0, noteX = 0;
    function layout() {
      sc = bot.offsetHeight / 270 || 0.85; W = stage.clientWidth;
      var dw = 330 * sc, nw = 250 * sc;
      deskX = Math.max(0, W - dw - 6); noteX = Math.max(6, Math.min(W * 0.3, deskX - nw - 24));
      deskEl.style.left = deskX + 'px'; deskEl.style.width = dw + 'px';
      noteEl.style.left = noteX + 'px'; noteEl.style.width = nw + 'px';
      if (x > maxX()) x = maxX();
    }
    function maxX() { return Math.max(0, W - 150 * sc); }

    /* ---- inverse kinematics (2 bones) ---- */
    function norm(a) { while (a > 180) a -= 360; while (a < -180) a += 360; return a; }
    function ik(sx, sy, tx, ty, L1, L2, bend) {
      var dx = tx - sx, dy = ty - sy, d = Math.sqrt(dx * dx + dy * dy), mx = L1 + L2 - 0.4, mn = Math.abs(L1 - L2) + 0.6;
      if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } else if (d < mn) { d = mn; }
      var phi = Math.atan2(-dx, dy);
      var al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
      var t1 = phi + bend * al;
      var ex = sx - Math.sin(t1) * L1, ey = sy + Math.cos(t1) * L1;
      var t2 = Math.atan2(-(sx + dx - ex), sy + dy - ey);
      return [t1 / RAD, norm((t2 - t1) / RAD), t2 / RAD];
    }
    function w2l(wx, wy, lean, dy) {
      var px = wx - 100, py = wy - dy - 128, a = -lean * RAD, c = Math.cos(a), s = Math.sin(a);
      return [100 + px * c - py * s, 128 + px * s + py * c];
    }

    /* ---- poses ---- */
    var KEYS = ['dy', 'lean', 'tilt', 'nx', 'ny', 'fx', 'fy', 'hnx', 'hny', 'hfx', 'hfy'];
    var P = {}, T = {};
    function pose(dy, lean, tilt, fN, fF, hN, hF) {
      var o = { dy: dy, lean: lean, tilt: tilt, nx: fN[0], ny: fN[1], fx: fF[0], fy: fF[1] };
      var a = hN[2] === 'w' ? w2l(hN[0], hN[1], lean, dy) : hN, b = hF[2] === 'w' ? w2l(hF[0], hF[1], lean, dy) : hF;
      o.hnx = a[0]; o.hny = a[1]; o.hfx = b[0]; o.hfy = b[1];
      return o;
    }
    var FLOOR = 260;
    function stand(t) {
      var br = Math.sin(t * 2) * .7;
      return pose(4 + br, 0, 0, [106, FLOOR], [94, FLOOR], [102, 150, 'l'], [98, 150, 'l']);
    }
    function walkPose(u) {
      var c = Math.cos(u), s = Math.sin(u), c2 = Math.cos(u + Math.PI), s2 = Math.sin(u + Math.PI);
      return pose(5 + 3 * Math.cos(2 * u), 3, 0,
        [100 - 28 * c, FLOOR - 15 * Math.max(0, s)], [100 - 28 * c2, FLOOR - 15 * Math.max(0, s2)],
        [100 + 24 * c, 146 - 7 * Math.max(0, c)], [100 - 24 * c, 146 - 7 * Math.max(0, -c)]);
    }
    function sitPose(t, typing) {
      var j = typing ? 2.2 * Math.sin(t * 15) : 0, j2 = typing ? 2.2 * Math.sin(t * 15 + 2.1) : 0;
      return pose(66, 3, 5, [164, FLOOR], [172, FLOOR], [176, 164 + j, 'w'], [190, 164 + j2, 'w']);
    }
    function writePose(t, writing) {
      var sx = writing ? 6 * Math.sin(t * 5.2) + 2 * Math.sin(t * 2.1) : 0, sy = writing ? 1.4 * Math.sin(t * 10) : 0;
      return pose(4, 16, 12, [110, FLOOR], [96, FLOOR], [174 + sx, 133 + sy, 'w'], [150, 137, 'w']);
    }
    function phonePose(stage2, t) {
      var sway = Math.sin(t * 1.6) * 2;
      if (stage2 === 0) return pose(4, 0, 0, [108, FLOOR], [94, FLOOR], [112, 126, 'l'], [98, 150, 'l']);          // reach into pocket
      return pose(4, 0, 4 + sway * .5, [108, FLOOR], [94, FLOOR], [112, 58, 'l'], [97, 128, 'l']);                 // phone at the ear
    }
    function wavePose(t) {
      return pose(4, -2, 0, [106, FLOOR], [94, FLOOR], [142 + 10 * Math.sin(t * 9), 8, 'l'], [98, 150, 'l']);
    }
    P = stand(0); T = P;

    function apply() {
      var dy = P.dy, lean = P.lean;
      E.root.setAttribute('transform', 'translate(0 ' + dy.toFixed(2) + ')');
      E.torso.setAttribute('transform', 'rotate(' + lean.toFixed(2) + ' 100 128)');
      E.head.setAttribute('transform', 'rotate(' + P.tilt.toFixed(2) + ' 104 50)');
      var a = ik(100, 62, P.hnx, P.hny, 48, 46, 1); E.NU.setAttribute('transform', 'rotate(' + a[0].toFixed(2) + ' 100 62)'); E.NF.setAttribute('transform', 'rotate(' + a[1].toFixed(2) + ' 100 110)');
      a = ik(100, 62, P.hfx, P.hfy, 48, 46, 1); E.FU.setAttribute('transform', 'rotate(' + a[0].toFixed(2) + ' 100 62)'); E.FF.setAttribute('transform', 'rotate(' + a[1].toFixed(2) + ' 100 110)');
      a = ik(100, 128, P.nx, P.ny - dy, 66, 66, -1); E.NT.setAttribute('transform', 'rotate(' + a[0].toFixed(2) + ' 100 128)'); E.NS.setAttribute('transform', 'rotate(' + a[1].toFixed(2) + ' 100 194)'); E.NFt.setAttribute('transform', 'rotate(' + (-a[2]).toFixed(2) + ' 100 260)');
      a = ik(100, 128, P.fx, P.fy - dy, 66, 66, -1); E.FT.setAttribute('transform', 'rotate(' + a[0].toFixed(2) + ' 100 128)'); E.FS.setAttribute('transform', 'rotate(' + a[1].toFixed(2) + ' 100 194)'); E.FFt.setAttribute('transform', 'rotate(' + (-a[2]).toFixed(2) + ' 100 260)');
    }

    /* ---- state machine ---- */
    var x = 10, dir = 1, u = 0, clock = 0, last = 0, mode = 'walk', walkTarget = 10, task = 'desk', actT = 0, actName = '', li = 0, timer = null, callLine = -1;
    var CALLS = ['Hello? Yes, speaking.', 'Yes, the app is almost ready!', 'Sure, send me the details.', 'Okay, talk to you soon!'];
    function place() { bot.style.transform = 'translateX(' + x.toFixed(1) + 'px)'; bot.classList.toggle('left', dir < 0); }
    function showBubble(text) {
      bub.style.marginLeft = '0px'; bub.style.setProperty('--sh', '0px'); bub.textContent = text; bub.classList.add('show');
      var r = bub.getBoundingClientRect(), sh = 0;
      if (r.left < 8) sh = 8 - r.left; else if (r.right > window.innerWidth - 8) sh = window.innerWidth - 8 - r.right;
      if (sh) { bub.style.marginLeft = sh + 'px'; bub.style.setProperty('--sh', sh + 'px'); }
    }
    function pickTask() {
      var all = ['desk', 'phone', 'notebook', 'phone'], n;
      do { n = all[Math.floor(Math.random() * all.length)]; } while (n === task);
      return n;
    }
    function plan() {
      task = pickTask(); mode = 'walk'; actName = ''; E.phone.style.display = 'none'; E.pen.style.display = 'none'; bot.classList.remove('talking'); bub.classList.remove('show');
      if (task === 'desk') walkTarget = deskX;
      else if (task === 'notebook') walkTarget = noteX;
      else { var m = maxX(), tries = 0; do { walkTarget = Math.random() * m; tries++; } while (Math.abs(walkTarget - x) < 170 && tries < 8); }
    }
    function startAct(n) { mode = 'act'; actName = n; actT = 0; callLine = -1; if (n !== 'phone') dir = 1; }
    function say(text, silent) {
      showBubble(text); bot.classList.add('talking');
      var dur = Math.max(3200, text.length * 62);
      if (!silent && voiceOn && window.speechSynthesis && window.SpeechSynthesisUtterance) {
        try {
          window.speechSynthesis.cancel();
          var u2 = new SpeechSynthesisUtterance(text); u2.rate = 1.0; u2.pitch = 1.25;
          var vs = window.speechSynthesis.getVoices(), v = null;
          for (var i = 0; i < vs.length; i++) if (/^en[-_](US|IN|GB)/i.test(vs[i].lang)) { v = vs[i]; break; }
          if (!v && vs.length) v = vs[0];
          if (v) { u2.voice = v; u2.lang = v.lang; } else u2.lang = 'en-US';
          u2.onend = function () { bot.classList.remove('talking'); };
          window.speechSynthesis.speak(u2);
        } catch (e) {}
      }
      return dur;
    }
    function step(ts) {
      var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; clock += dt;
      var rate = 7;
      if (mode === 'walk') {
        var d = walkTarget - x, mv = Math.max(-1, Math.min(1, d)) * Math.min(Math.abs(d), 78 * dt);
        if (Math.abs(mv) > 0.0001) { dir = mv > 0 ? 1 : -1; u += Math.abs(mv) / sc / 112 * 6.2832; }
        x += mv; place(); T = walkPose(u); rate = 16;
        if (Math.abs(walkTarget - x) < 0.6) { x = walkTarget; place(); startAct(task); }
      } else if (mode === 'act') {
        actT += dt; place();
        if (actName === 'desk') {
          T = actT < 9.6 ? sitPose(clock, actT > 1.1) : stand(clock);
          if (actT > 10.6) plan();
        } else if (actName === 'notebook') {
          E.pen.style.display = (actT > .8 && actT < 8) ? '' : 'none';
          T = actT < 8.6 ? writePose(clock, actT > 1.1) : stand(clock);
          if (actT > 9.6) plan();
        } else if (actName === 'phone') {
          var st = actT < .8 ? 0 : 1;
          T = actT < 7.4 ? phonePose(st, clock) : stand(clock);
          E.phone.style.display = (actT > .75 && actT < 7.4) ? '' : 'none';
          var ci = actT < 1.1 ? -1 : Math.min(3, Math.floor((actT - 1.1) / 1.5));
          if (ci !== callLine && ci >= 0 && actT < 7) { callLine = ci; showBubble(CALLS[ci]); bot.classList.add('talking'); }
          if (actT >= 7.2) { bub.classList.remove('show'); bot.classList.remove('talking'); }
          if (actT > 8.2) plan();
        }
        rate = 7;
      } else if (mode === 'talk') {
        T = wavePose(clock); place();
      } else if (mode === 'still') { T = stand(0); }
      var k = 1 - Math.exp(-dt * rate);
      for (var i = 0; i < KEYS.length; i++) P[KEYS[i]] += (T[KEYS[i]] - P[KEYS[i]]) * k;
      apply();
      requestAnimationFrame(step);
    }
    function onClick(e) {
      e.preventDefault();
      if (hint) hint.style.display = 'none';
      clearTimeout(timer); E.phone.style.display = 'none'; E.pen.style.display = 'none';
      mode = 'talk'; actName = '';
      var dur = say(lines[li % lines.length], false); li++;
      timer = setTimeout(function () { bub.classList.remove('show'); bot.classList.remove('talking'); plan(); }, dur);
    }
    bot.addEventListener('click', onClick);
    bot.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') onClick(e); });
    if (window.speechSynthesis && window.speechSynthesis.getVoices) window.speechSynthesis.getVoices();
    layout(); window.addEventListener('resize', layout);
    if (reduce) { mode = 'still'; x = Math.max(0, W * 0.15); place(); P = stand(0); T = P; apply(); }
    else { plan(); task = 'desk'; walkTarget = deskX; requestAnimationFrame(function (t0) { last = t0; step(t0); }); }
  })(stageEl);
})();
