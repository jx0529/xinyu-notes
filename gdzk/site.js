/* ============================================================
   网页版兼容层（只在网页里加载，APK 内不会用到）
   1. 把主页面依赖的 window.Android 用浏览器能力补齐
   2. 登录 / 注册（手机号 + 密码），登录态存本机
   3. 手机 / 平板 / 电脑的排版适配
   ============================================================ */
(function () {
  var W = window;

  /* ---------------- 1. 设备号 ---------------- */
  function randHex(n) {
    var s = '', c = '0123456789abcdef', i;
    for (i = 0; i < n; i++) s += c.charAt(Math.floor(Math.random() * 16));
    return s;
  }
  function devId() {
    var k = 'gdzk_web_dev', v = '';
    try { v = localStorage.getItem(k) || ''; } catch (e) {}
    if (!v || v.length < 12) {
      v = 'W' + randHex(27);
      try { localStorage.setItem(k, v); } catch (e) {}
    }
    return v;
  }

  /* ---------------- 2. 同步 GET（主页面按同步方式调用） ---------------- */
  function syncGet(url, token) {
    try {
      var x = new XMLHttpRequest();
      x.open('GET', url, false);
      if (token) x.setRequestHeader('x-token', token);
      x.send(null);
      return x.responseText || '';
    } catch (e) { return ''; }
  }

  W.Android = {
    devId: devId,
    copy: function (t) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t); return; }
      } catch (e) {}
      try {
        var ta = document.createElement('textarea');
        ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove();
      } catch (e) {}
    },
    openUrl: function (u) { try { W.open(u, '_blank'); } catch (e) {} },
    printPage: function () { try { W.print(); } catch (e) {} },
    httpGet: function (u) { return syncGet(u); },
    httpGetToken: function (u, tk) { return syncGet(u, tk); },
    versionName: function () { return '4.9'; },
    versionCode: function () { return '43'; }
  };

  /* ---------------- 2.5 云端账号开关 ----------------
   * 留空 = 本机模式（账号只存这台手机，不联网）
   * 填服务器地址 = 云端模式（调 /api/reg、/api/auth、/api/me，账号在云库）
   */
  var API_BASE = '';   // 例：'https://api.xinyu828.asia'
  function post(path, body) {
    return fetch(API_BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (r) { return r.json(); });
  }

  /* ---------------- 3. 登录态 ---------------- */
  var TK = 'gdzk_token', UK = 'gdzk_user';
  function getToken() { try { return localStorage.getItem(TK) || ''; } catch (e) { return ''; } }
  function getUser() { try { return JSON.parse(localStorage.getItem(UK) || 'null'); } catch (e) { return null; } }
  function saveLogin(tk, user) {
    try { localStorage.setItem(TK, tk); localStorage.setItem(UK, JSON.stringify(user)); } catch (e) {}
  }
  function clearLogin() { try { localStorage.removeItem(TK); localStorage.removeItem(UK); } catch (e) {} }

  function post(path, body) {
    return fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (r) { return r.json(); });
  }

  /* ---------------- 4. 样式 ---------------- */
  var CSS = ''
    + '#gzMask{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;'
    + 'background:linear-gradient(160deg,#1b3f8f 0%,#2f5cf6 55%,#4a7cff 100%);overflow:auto}'
    + '#gzMask .gzcard{width:100%;max-width:392px;background:#fff;border-radius:20px;padding:26px 22px 20px;'
    + 'box-shadow:0 24px 60px rgba(8,22,60,.35)}'
    + '.gzlogo{width:52px;height:52px;border-radius:15px;background:linear-gradient(135deg,#2f5cf6,#1b3f8f);color:#fff;'
    + 'display:flex;align-items:center;justify-content:center;font-weight:800;font-size:19px;letter-spacing:.5px;margin-bottom:14px}'
    + '.gzh1{font-size:19px;font-weight:800;color:#131a26;margin:0 0 6px}'
    + '.gzsub{font-size:12.5px;color:#6b7688;margin:0 0 18px;line-height:1.6}'
    + '.gztabs{display:flex;background:#f2f5fa;border-radius:11px;padding:4px;margin-bottom:16px}'
    + '.gztabs button{flex:1;border:0;background:none;padding:9px 0;border-radius:8px;font:inherit;font-size:14px;color:#6b7688;cursor:pointer}'
    + '.gztabs button.on{background:#fff;color:#1b3f8f;font-weight:700;box-shadow:0 2px 8px rgba(20,40,90,.1)}'
    + '.gzfield{margin-bottom:12px}'
    + '.gzfield label{display:block;font-size:12.5px;color:#6b7688;margin-bottom:6px}'
    + '.gzfield input{width:100%;box-sizing:border-box;border:1px solid #e2e8f3;border-radius:11px;padding:12px 13px;'
    + 'font:inherit;font-size:15px;background:#fbfcfe;color:#131a26;outline:none}'
    + '.gzfield input:focus{border-color:#2f5cf6;background:#fff}'
    + '.gzbtn{width:100%;border:0;border-radius:12px;padding:13px;background:linear-gradient(135deg,#2f5cf6,#1b3f8f);'
    + 'color:#fff;font:inherit;font-size:15.5px;font-weight:700;cursor:pointer;margin-top:6px}'
    + '.gzbtn[disabled]{opacity:.6;cursor:default}'
    + '.gzerr{min-height:18px;font-size:12.5px;color:#d93f3f;margin-top:10px;text-align:center}'
    + '.gzfoot{font-size:11px;color:#9aa4b5;text-align:center;margin-top:12px;line-height:1.7}'
    + '#gzUser{position:fixed;right:54px;top:12px;z-index:45;background:rgba(255,255,255,.92);border:1px solid #dde5f3;'
    + 'border-radius:999px;padding:5px 10px;font-size:11.5px;color:#1b3f8f;font-weight:600;display:none;align-items:center;gap:6px;'
    + 'box-shadow:0 4px 14px rgba(20,40,90,.1);cursor:pointer}'
    + '#gzUser b{font-weight:800}'
    /* 平板 / 电脑排版 */
    + '@media (min-width:700px){'
    + '  .wrap{max-width:660px}'
    + '  body{font-size:15.5px}'
    + '  nav{max-width:660px;margin:0 auto;border-radius:16px 16px 0 0;box-shadow:0 -8px 26px rgba(20,40,90,.07)}'
    + '  nav button{font-size:11.5px}'
    + '  #gzMask .gzcard{max-width:420px;padding:30px 28px 22px}'
    + '}'
    + '@media (min-width:1080px){'
    + '  .wrap{max-width:760px}'
    + '  body{font-size:16px}'
    + '  nav{max-width:760px}'
    + '  nav button{font-size:12px}'
    + '  #gzMask .gzcard{max-width:440px}'
    + '}'
    /* 我的其他站点入口 */
    + '#gzSites{background:#fff;border:1px solid #e6ecf7;border-radius:16px;padding:14px 14px 6px;margin:0 0 14px;box-shadow:0 6px 20px rgba(20,40,90,.06)}'
    + '#gzSites .gzt{font-size:13px;font-weight:800;color:#1b3f8f;margin-bottom:10px}'
    + '#gzSites .gza{display:flex;align-items:center;gap:10px;padding:11px 12px;margin-bottom:9px;border-radius:12px;'
    + 'background:#f5f8fe;border:1px solid #e6ecf7;text-decoration:none;color:inherit;-webkit-tap-highlight-color:transparent}'
    + '#gzSites .gza:active{background:#eaf0fb}'
    + '#gzSites .gzn{font-size:13.5px;font-weight:700;color:#16233d;flex:0 0 auto}'
    + '#gzSites .gzd{font-size:11px;color:#8b96a8;flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '#gzSites .gzr{font-size:14px;color:#2f5cf6;font-weight:800;flex:0 0 auto}';

  function injectCss() {
    if (document.getElementById('gzStyle')) return;
    var st = document.createElement('style');
    st.id = 'gzStyle';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------------- 5. 登录层 ---------------- */
  var mode = 'login';

  function maskHTML() {
    return ''
      + '<div class="gzcard">'
      + '  <div class="gzlogo">3+</div>'
      + '  <h2 class="gzh1">广东 3+证书 分数线定位</h2>'
      + '  <p class="gzsub">填一次就好，只存在这台手机的浏览器里</p>'
      + '  <div class="gztabs">'
      + '    <button type="button" data-gzt="login" class="on">登录</button>'
      + '    <button type="button" data-gzt="reg">注册</button>'
      + '  </div>'
      + '  <form id="gzForm" autocomplete="on">'
      + '    <div class="gzfield" id="gzNameWrap" style="display:none">'
      + '      <label>姓名</label>'
      + '      <input id="gzName" type="text" placeholder="填你的真实姓名" maxlength="20" autocomplete="name">'
      + '    </div>'
      + '    <div class="gzfield">'
      + '      <label>手机号</label>'
      + '      <input id="gzPhone" type="tel" inputmode="numeric" placeholder="11 位手机号" maxlength="11" autocomplete="username">'
      + '    </div>'
      + '    <div class="gzfield">'
      + '      <label>密码</label>'
      + '      <input id="gzPwd" type="password" placeholder="至少 6 位" autocomplete="current-password">'
      + '    </div>'
      + '    <button class="gzbtn" type="submit" id="gzGo">登录</button>'
      + '    <div class="gzerr" id="gzErr"></div>'
      + '    <button type="button" id="gzSkip" style="width:100%;margin-top:10px;background:none;border:none;color:#7a869a;font-size:12.5px;padding:8px;cursor:pointer;font-family:inherit">先不填，直接看</button>'
      + '  </form>'
      + '  <div class="gzfoot">网页版本地模式：不联网、不上传，换手机要重新填</div>'
      + '</div>';
  }

  function showMask() {
    if (document.getElementById('gzMask')) return;
    var d = document.createElement('div');
    d.id = 'gzMask';
    d.innerHTML = maskHTML();
    document.body.appendChild(d);

    d.addEventListener('click', function (e) {
      var t = e.target.closest('[data-gzt]');
      if (!t) return;
      mode = t.getAttribute('data-gzt');
      d.querySelectorAll('[data-gzt]').forEach(function (b) { b.classList.toggle('on', b === t); });
      document.getElementById('gzNameWrap').style.display = (mode === 'reg') ? '' : 'none';
      document.getElementById('gzGo').textContent = (mode === 'reg') ? '注册并登录' : '登录';
      document.getElementById('gzErr').textContent = '';
    });

    var sk = document.getElementById('gzSkip');
    if (sk) sk.addEventListener('click', function () {
      saveLogin('guest', { name: '游客', phone: '' });
      var m = document.getElementById('gzMask');
      if (m) m.remove();
      paintUser();
    });

    document.getElementById('gzForm').addEventListener('submit', function (e) {
      e.preventDefault();
      submit();
    });
  }

  function submit() {
    var err = document.getElementById('gzErr');
    var name = (document.getElementById('gzName').value || '').trim();
    var phone = (document.getElementById('gzPhone').value || '').trim();
    var pwd = document.getElementById('gzPwd').value || '';
    err.textContent = '';
    if (!/^1[3-9]\d{9}$/.test(phone)) { err.textContent = '手机号填 11 位数字'; return; }
    if (pwd.length < 6) { err.textContent = '密码至少 6 位'; return; }
    if (API_BASE) {
      var go2 = document.getElementById('gzGo');
      go2.disabled = true;
      go2.textContent = mode === 'reg' ? '注册中…' : '登录中…';
      post(mode === 'reg' ? '/api/reg' : '/api/auth',
        { name: name, phone: phone, password: pwd, deviceId: devId() })
        .then(function (d) {
          go2.disabled = false;
          go2.textContent = mode === 'reg' ? '注册并登录' : '登录';
          if (!d || !d.ok) { err.textContent = (d && d.msg) || '失败了，稍后再试'; return; }
          saveLogin(d.token, d.user || { name: name, phone: phone });
          var m2 = document.getElementById('gzMask');
          if (m2) m2.remove();
          paintUser();
        })
        .catch(function () {
          go2.disabled = false;
          go2.textContent = mode === 'reg' ? '注册并登录' : '登录';
          err.textContent = '连不上服务器，检查网络';
        });
      return;
    }

    var old = getUser();
    if (mode === 'login') {
      if (!old || !old.phone) { err.textContent = '这台手机还没填过，点上面「注册」填一次'; return; }
      if (old.phone !== phone) { err.textContent = '和上次填的手机号不一样'; return; }
      if (old.pwd && old.pwd !== pwd) { err.textContent = '密码不对'; return; }
      name = old.name || name;
    } else if (!name) {
      err.textContent = '请填姓名';
      return;
    }
    saveLogin('local', { name: name || '同学', phone: phone, pwd: pwd });
    var m = document.getElementById('gzMask');
    if (m) m.remove();
    paintUser();
  }

  function paintUser() {
    var u = getUser();
    var el = document.getElementById('gzUser');
    if (!el) {
      el = document.createElement('div');
      el.id = 'gzUser';
      document.body.appendChild(el);
      el.addEventListener('click', function () {
        if (!W.confirm('清除本机填的信息？')) return;
        clearLogin();
        el.style.display = 'none';
        showMask();
      });
    }
    if (!u) { el.style.display = 'none'; return; }
    el.innerHTML = '<b>' + String(u.name || '').replace(/[<>&]/g, '') + '</b>·退出';
    el.style.display = 'flex';
  }

  /* ---------------- 5.5 我的其他站点（只在「说明」页出现） ---------------- */
  var SITES = [
    { name: '新语小站', desc: 'xinyu828.asia', url: 'https://xinyu828.asia/' }
  ];
  function sitesHTML() {
    var h = '<div id="gzSites"><div class="gzt">我的其他站点</div>';
    SITES.forEach(function (s) {
      h += '<a class="gza" href="' + s.url + '" target="_blank" rel="noopener">'
        + '<span class="gzn">' + s.name + '</span>'
        + '<span class="gzd">' + s.desc + '</span>'
        + '<span class="gzr">\u2192</span></a>';
    });
    return h + '</div>';
  }
  function mountSites() {
    var app = document.getElementById('app');
    if (!app) return;
    var on = document.querySelector('#nav button.on');
    var isAbout = !!(on && on.dataset && on.dataset.v === 'about');
    var box = document.getElementById('gzSites');
    if (isAbout) {
      if (box) return;
      app.insertAdjacentHTML('afterbegin', sitesHTML());
    } else if (box) {
      box.parentNode.removeChild(box);
    }
  }
  function watchSites() {
    mountSites();
    var app = document.getElementById('app');
    var nav = document.getElementById('nav');
    if (!app || !window.MutationObserver) return;
    var mo = new MutationObserver(function () { mountSites(); });
    mo.observe(app, { childList: true, subtree: false });
    if (nav) mo.observe(nav, { attributes: true, subtree: true, attributeFilter: ['class'] });
  }

  /* ---------------- 6. 启动 ---------------- */
  function boot() {
    injectCss();
    watchSites();
    if (!getUser()) { showMask(); return; }
    paintUser();
    var tk = getToken();
    if (API_BASE && tk && tk !== 'local' && tk !== 'guest') {
      fetch(API_BASE + '/api/me?token=' + encodeURIComponent(tk))
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d || !d.ok) { clearLogin(); showMask(); paintUser(); return; }
          var u = getUser() || {};
          u.name = d.user.name; u.phone = d.user.phone;
          try { localStorage.setItem(UK, JSON.stringify(u)); } catch (e) {}
          paintUser();
        })
        .catch(function () {});
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* 暴露给页面用 */
  W.__gz = { devId: devId, token: getToken, user: getUser, logout: clearLogin };
})();
