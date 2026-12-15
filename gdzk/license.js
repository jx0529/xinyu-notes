/* 网页版精简授权模块
 * 只有本机试用次数，不含卡密算法与密钥（避免公开站点泄露发码能力）
 * 卡密激活请在 App 内完成
 */
(function () {
  var TRIAL_KEY = 'gzw_trial_v1';
  var TRIAL_MAX = 5;
  function tg() { try { var n = parseInt(localStorage.getItem(TRIAL_KEY), 10); return isNaN(n) || n < 0 ? 0 : n; } catch (e) { return 0; } }
  function ts(n) { try { localStorage.setItem(TRIAL_KEY, String(n)); } catch (e) {} }
  function trialGet() { return tg(); }
  function trialAdd() { var n = tg() + 1; ts(n); return n; }
  function trialLeft() { return Math.max(0, TRIAL_MAX - tg()); }
  function status() { return { active: false, reason: '网页版不含卡密功能' }; }
  function isPro() { return false; }
  function canFull() { return trialLeft() > 0; }
  function activate() { return { ok: false, reason: '网页版不支持卡密激活，请下载 App 使用授权码' }; }
  function clear() { try { localStorage.removeItem(TRIAL_KEY); } catch (e) {} }
  window.LIC = {
    TRIAL_MAX: TRIAL_MAX,
    isPro: isPro, canFull: canFull,
    trialLeft: trialLeft, trialGet: trialGet, trialAdd: trialAdd,
    activate: activate, status: status, clear: clear,
    parse: function () { return { ok: false, reason: '网页版不支持' }; },
    makeCode: function () { return ''; },
    sign: function () { return ''; },
    norm: function (s) { return String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); }
  };
})();
