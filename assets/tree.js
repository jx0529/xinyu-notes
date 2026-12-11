(function () {
  'use strict';

  var body = document.body;
  var stage = document.getElementById('stage');
  var tree = document.getElementById('tree');
  var btnLight = document.getElementById('btnLight');
  var btnBells = document.getElementById('btnBells');
  var btnSnow = document.getElementById('btnSnow');
  var hint = document.getElementById('hint');

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 音频：Web Audio 合成铃音，不加载任何音频文件 ---------- */

  var AC = window.AudioContext || window.webkitAudioContext;
  var ac = null;
  var bellsEnabled = true;

  function audio() {
    if (!AC) return null;
    if (!ac) {
      try { ac = new AC(); } catch (e) { return null; }
    }
    if (ac.state === 'suspended') { ac.resume(); }
    return ac;
  }

  function bell(freq, when, dur, vol) {
    var c = audio();
    if (!c) return;
    var t0 = c.currentTime + when;
    var out = c.createGain();
    out.gain.setValueAtTime(0.0001, t0);
    out.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    out.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    out.connect(c.destination);

    var partials = [[1, 1], [2.02, 0.4], [3.01, 0.16], [4.7, 0.07]];
    for (var i = 0; i < partials.length; i++) {
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = 'sine';
      o.frequency.value = freq * partials[i][0];
      g.gain.value = partials[i][1];
      o.connect(g);
      g.connect(out);
      o.start(t0);
      o.stop(t0 + dur + 0.06);
    }
  }

  var NOTE = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
    G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, E5: 659.25, G5: 783.99
  };

  /* Jingle Bells 主旋律（音名, 拍数） */
  var MELODY = [
    ['E4', 1], ['E4', 1], ['E4', 2],
    ['E4', 1], ['E4', 1], ['E4', 2],
    ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', 0.5], ['E4', 4],
    ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', 0.5],
    ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5],
    ['E4', 1], ['D4', 1], ['D4', 1], ['E4', 1], ['D4', 2], ['G4', 2]
  ];

  function playJingle() {
    if (!bellsEnabled) return;
    var beat = 0.3;
    var t = 0;
    for (var i = 0; i < MELODY.length; i++) {
      bell(NOTE[MELODY[i][0]], t, Math.max(0.26, MELODY[i][1] * beat * 0.92), 0.13);
      t += MELODY[i][1] * beat;
    }
  }

  function chimeChord() {
    if (!bellsEnabled) return;
    var seq = [NOTE.C5, NOTE.E5, NOTE.G5];
    for (var i = 0; i < seq.length; i++) {
      bell(seq[i], i * 0.07, 1.5, 0.1);
    }
  }

  /* ---------- 点亮 / 熄灭 ---------- */

  var lit = false;

  function setLit(next) {
    lit = next;
    if (lit) {
      body.classList.add('lit');
      btnLight.textContent = '熄灭 · Put out';
      btnLight.classList.add('on');
      if (hint) hint.style.display = 'none';
      playJingle();
    } else {
      body.classList.remove('lit');
      btnLight.textContent = '点亮 · Light up';
      btnLight.classList.remove('on');
    }
  }

  function toggleLit() { setLit(!lit); }

  if (btnLight) {
    btnLight.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleLit();
    });
  }

  if (tree) {
    tree.addEventListener('click', function (e) {
      if (!lit) {
        setLit(true);
      } else {
        chimeChord();
      }
      burst(e.clientX, e.clientY, 10);
    });
  }

  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.code === 'Space' || e.key === 'Enter') {
      e.preventDefault();
      toggleLit();
    }
  });

  if (btnBells) {
    btnBells.addEventListener('click', function (e) {
      e.stopPropagation();
      bellsEnabled = !bellsEnabled;
      btnBells.classList.toggle('on', bellsEnabled);
      btnBells.textContent = bellsEnabled ? '铃声 · Bells on' : '静音 · Muted';
      if (bellsEnabled) { audio(); chimeChord(); }
    });
  }

  /* ---------- 点击粒子 ---------- */

  function burst(x, y, count) {
    if (reduced || !document.body) return;
    var n = count || 8;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.className = 'spark';
      var ang = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      var dist = 18 + Math.random() * 46;
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
      s.style.setProperty('--dy', (Math.sin(ang) * dist - 14).toFixed(1) + 'px');
      var hue = 40 + Math.random() * 30;
      s.style.background = 'hsl(' + hue + ',100%,80%)';
      document.body.appendChild(s);
      (function (el) {
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 950);
      })(s);
    }
  }

  if (stage) {
    stage.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('.orn')) return;
      burst(e.clientX, e.clientY, 6);
    });
  }

  /* ---------- 雪花与星空 ---------- */

  var cv = document.getElementById('snow');
  var cx = cv ? cv.getContext('2d') : null;
  var W = 0, H = 0, DPR = 1;
  var flakes = [];
  var stars = [];
  var shooters = [];
  var snowOn = true;
  var raf = null;

  function rand(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    if (!cv) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = Math.floor(W * DPR);
    cv.height = Math.floor(H * DPR);
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildFlakes();
    buildStars();
  }

  function buildFlakes() {
    var target = Math.min(170, Math.round((W * H) / 13000));
    flakes = [];
    for (var i = 0; i < target; i++) {
      flakes.push({
        x: rand(0, W),
        y: rand(0, H),
        r: rand(0.7, 2.6),
        vy: rand(0.22, 0.85),
        drift: rand(0.25, 1.1),
        phase: rand(0, Math.PI * 2),
        a: rand(0.25, 0.85)
      });
    }
  }

  function buildStars() {
    stars = [];
    var n = Math.round(Math.min(90, W / 12));
    for (var i = 0; i < n; i++) {
      stars.push({
        x: rand(0, W),
        y: rand(0, H * 0.62),
        r: rand(0.5, 1.4),
        phase: rand(0, Math.PI * 2),
        speed: rand(0.4, 1.4)
      });
    }
  }

  var last = 0;

  function draw(t) {
    if (!cx) return;
    var dt = last ? Math.min((t - last) / 16.67, 3) : 1;
    last = t;
    cx.clearRect(0, 0, W, H);

    /* 星空 */
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.0006 * s.speed + s.phase));
      cx.globalAlpha = tw * 0.75;
      cx.fillStyle = '#dfe9ff';
      cx.beginPath();
      cx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      cx.fill();
    }

    /* 雪花 */
    if (snowOn) {
      cx.globalAlpha = 1;
      for (var j = 0; j < flakes.length; j++) {
        var f = flakes[j];
        f.y += f.vy * dt;
        f.x += Math.sin(t * 0.0009 + f.phase) * f.drift * 0.55 * dt;
        if (f.y > H + 6) { f.y = -6; f.x = rand(0, W); }
        if (f.x > W + 6) f.x = -6;
        if (f.x < -6) f.x = W + 6;
        cx.globalAlpha = f.a;
        cx.fillStyle = '#ffffff';
        cx.beginPath();
        cx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        cx.fill();
      }
    }

    /* 流星 */
    for (var k = shooters.length - 1; k >= 0; k--) {
      var sh = shooters[k];
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.life -= dt;
      var g = cx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 12, sh.y - sh.vy * 12);
      g.addColorStop(0, 'rgba(255,246,214,' + Math.max(0, sh.life / sh.max) + ')');
      g.addColorStop(1, 'rgba(255,246,214,0)');
      cx.globalAlpha = 1;
      cx.strokeStyle = g;
      cx.lineWidth = 2;
      cx.beginPath();
      cx.moveTo(sh.x, sh.y);
      cx.lineTo(sh.x - sh.vx * 12, sh.y - sh.vy * 12);
      cx.stroke();
      if (sh.life <= 0) shooters.splice(k, 1);
    }

    cx.globalAlpha = 1;
    raf = window.requestAnimationFrame(draw);
  }

  function shoot() {
    shooters.push({
      x: rand(W * 0.15, W * 0.85),
      y: rand(H * 0.08, H * 0.3),
      vx: rand(-9, -5),
      vy: rand(4, 7),
      life: 46,
      max: 46
    });
  }

  if (cv && cx) {
    resize();
    window.addEventListener('resize', resize);
    if (reduced) {
      draw(0);
      window.cancelAnimationFrame(raf);
    } else {
      raf = window.requestAnimationFrame(draw);
    }
  }

  if (btnSnow) {
    btnSnow.addEventListener('click', function (e) {
      e.stopPropagation();
      snowOn = !snowOn;
      btnSnow.classList.toggle('on', snowOn);
      btnSnow.textContent = snowOn ? '下雪 · Snow on' : '停雪 · Snow off';
      if (snowOn) {
        for (var i = 0; i < 30; i++) {
          flakes.push({
            x: rand(0, W),
            y: rand(-H * 0.35, 0),
            r: rand(0.8, 3),
            vy: rand(0.3, 1),
            drift: rand(0.3, 1.2),
            phase: rand(0, Math.PI * 2),
            a: rand(0.3, 0.9)
          });
        }
      }
    });
  }

  /* 星星点击：放一颗流星 */
  var starEl = document.querySelector('.star-hit');
  if (starEl) {
    starEl.addEventListener('click', function (e) {
      e.stopPropagation();
      shoot();
      if (bellsEnabled) bell(NOTE.C5, 0, 1.8, 0.1);
      burst(e.clientX, e.clientY, 14);
    });
  }

  /* 彩球点击：随机音 */
  var orns = document.querySelectorAll('.orn');
  for (var oi = 0; oi < orns.length; oi++) {
    orns[oi].addEventListener('click', function (e) {
      e.stopPropagation();
      var keys = ['C5', 'E5', 'G5', 'A4', 'B4'];
      if (bellsEnabled) bell(NOTE[keys[Math.floor(Math.random() * keys.length)]], 0, 1.1, 0.1);
      burst(e.clientX, e.clientY, 8);
    });
  }
})();
