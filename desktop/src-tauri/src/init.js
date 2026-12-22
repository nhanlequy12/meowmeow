/* Initialization script của app Mèo Xu (Tauri v2).
   Chạy TRƯỚC mọi script của trang, trên MỌI trang của cửa sổ: game nội bộ (chơi một mình), trang báo lỗi __offline.html,
   và trang game do server.py phục vụ (chơi cùng bạn bè). lib.rs thay hai chỗ đánh dấu:
   - CFG: {version, dev, mode, server, terms, termsVer, base, app, tray} (base là origin nội bộ của app, ví dụ
     http://tauri.localhost; app là cấu hình phía app cho MXAPP.cfg; tray: app mở bằng --tray, đang ở khay)
   - NORM: nguyên văn desktop/norm.js
   Khi cấu hình đổi lúc đang chạy (đổi chế độ, đồng ý điều khoản), lib.rs thêm một script vá nhỏ chạy ngay sau script này
   để trang kế tiếp đọc đúng mode, server, terms.
   Gọi lệnh Rust qua window.__TAURI_INTERNALS__.invoke (không bật withGlobalTauri để trang máy chủ không thấy API thừa);
   capability chỉ cấp đúng các lệnh mx_* của app.
   Thêm (2026-11-20):
   - MXAPP.persist(json): gửi bản lưu cho lõi ghi ra saves\<khóa>.json (không chờ, lỗi thì thôi). Lõi tự lấy khóa theo origin
     của trang (solo / srv-<8 hex>), bỏ lần gọi đến trễ (page = performance.timeOrigin, n tăng dần). Khôi phục lúc mở app
     do src/restore.js làm, không ở đây.
   - Origin nội bộ (chơi một mình): fetch tới api/… của chính origin bị từ chối ngay (TypeError như lỗi mạng) để net.js
     thôi chờ và giữ NET.on=false như khi mở bằng file://.
   Thêm (phần B, hành vi như app thật; lõi ở desk.rs):
   - MXAPP.cfg (ảnh chụp đồng bộ lúc nạp trang, được cập nhật tại chỗ), MXAPP.app.get/set, notifyPlan, notifyNow, setBadge,
     setTheme, ready, hide, quit, resetWindow, petFrames (mèo đi dạo trên thanh tác vụ, pet.rs; cfg.pet, cfg.petErr).
     Lõi gọi sang trang bằng window.__mxOn(type, data).
   - Ctrl+Q: luôn lưu rồi thoát hẳn, không hỏi (quy trình thoát có lưu bên dưới, reason 'ctrlq').
   - Trang lỗi __offline.html (không phải trang chờ ?wait=1) tự gọi ready() khi nạp xong; trang khác chưa gọi ready()
     thì tự gọi 2,5 giây sau sự kiện load (máy chủ chạy bản game cũ), lõi còn chốt chặn 8 giây.
   Thêm (mục 1: hành vi khi đóng app; lõi ở closeq.rs):
   - Hỏi khi đóng: ✕/Alt+F4 với cfg.close==='ask' → lõi hiện, focus cửa sổ và gọi __mxOn('close-ask', {again}). Trang gọi
     MXAPP.closeAck() trong 1,5 giây (không thì lõi dùng TaskDialog dự phòng) rồi MXAPP.closeChoice(choice, remember) với
     choice 'tray' | 'quit' | 'stay'; remember chỉ được lưu cho 'tray' | 'quit'. again:true là người chơi bấm ✕ lần nữa khi
     hộp đang mở: chỉ cần focus lại hộp (và ack lại).
   - Thoát có lưu (mọi cách thoát): lõi gọi __mxOn('quit-soon', {reason: 'close'|'ctrlq'|'tray'|'api'|'shutdown'}). Trang gọi
     MXAPP.quitAck() trong 1,5 giây, lưu bằng MXAPP.persistNow(json) → Promise<{ok, err?}>, rồi MXAPP.quitReady({ok:true})
     (lõi thoát ngay) hoặc MXAPP.quitReady({ok:false, err}) (lõi không thoát; trang hỏi: Thử lại → lưu lại rồi quitReady,
     Thoát không lưu → MXAPP.quitForce(), Ở lại → MXAPP.quitCancel()). Ack mà 10 giây chưa quitReady, hoặc không ack (trừ
     trang cũ đã gửi persist) → hộp thoại Windows [Thoát] [Ở lại]. Lõi báo thêm __mxOn('quit-cancel') khi lượt thoát bị
     hủy từ phía lõi (không bắt buộc xử lý). 'shutdown' là Windows tắt máy, đăng xuất: lõi chỉ chờ tối đa 2 giây. */
(function () {
  'use strict';
  if (window.MXAPP) return;
  var C = /*__CFG__*/null;
  var normFn = (function () {
    var module = { exports: {} };
    /*__NORM__*/
    ;return module.exports.norm;
  })();

  var internal = location.origin === C.base;
  var REL = !C.dev;

  function inv(cmd, args) {
    var T = window.__TAURI_INTERNALS__;
    if (!T || typeof T.invoke !== 'function') return Promise.reject('Không gọi được phần lõi của app.');
    return T.invoke(cmd, args || {});
  }
  function errText(e) {
    if (typeof e === 'string' && e) return e;
    return (e && e.message) || 'Lỗi không rõ.';
  }
  var MAX_SAVE = 8 * 1024 * 1024, PAGE = performance.timeOrigin, pN = 0;
  var BAD_URL = 'Địa chỉ máy chủ không hợp lệ. Ví dụ: 192.168.1.5 hoặc https://ten-may.trycloudflare.com';

  var APPKEYS = ['close', 'autostart', 'hotkey', 'onTop', 'notify', 'bgPlay', 'hotkeyErr', 'updAuto', 'pet', 'petErr'];
  var cfg = {};
  function setCfg(v) {
    if (!v || typeof v !== 'object') return;
    for (var i = 0; i < APPKEYS.length; i++) {
      var k = APPKEYS[i];
      if (k in v) cfg[k] = v[k]; else if (k === 'hotkeyErr' || k === 'petErr') delete cfg[k];
    }
  }
  setCfg(C.app || { close: 'ask', autostart: false, hotkey: 'Ctrl+Alt+M', onTop: false, notify: true, bgPlay: false, updAuto: true });
  function cfgCopy() { var o = {}; for (var k in cfg) o[k] = cfg[k]; return o; }
  var readied = false;
  function str(v, n) { return String(v == null ? '' : v).slice(0, n); }

  var M = {
    isApp: true,
    version: C.version,
    dev: !!C.dev,
    mode: C.mode === 'solo' || C.mode === 'friend' ? C.mode : null,
    server: C.server || '',
    terms: +C.terms || 0,
    termsVer: +C.termsVer || 1,
    norm: function (u) {
      try { return normFn(u) || ''; } catch (e) { return ''; }
    },
    ping: function (u) {
      var n = M.norm(u);
      if (!n) return Promise.resolve({ ok: false, url: '', ms: 0, err: BAD_URL });
      return inv('mx_ping', { url: n }).catch(function (e) { return { ok: false, url: n, ms: 0, err: errText(e) }; });
    },
    setMode: function (mode, u) {
      var fail = function (e) { return { ok: false, err: errText(e) }; };
      if (mode === 'solo') return inv('mx_set_mode', { mode: 'solo', url: null }).catch(fail);
      if (mode === 'friend') {
        var n = M.norm(u == null ? M.server : u);
        if (!n) return Promise.resolve({ ok: false, err: BAD_URL });
        return inv('mx_set_mode', { mode: 'friend', url: n }).catch(fail);
      }
      return Promise.resolve({ ok: false, err: 'Chế độ chơi không hợp lệ.' });
    },
    acceptTerms: function () {
      return inv('mx_accept_terms').then(function (v) { M.terms = +v || M.termsVer; });
    },
    legal: function () {
      return inv('mx_legal');
    },
    retry: function () {
      inv('mx_retry').catch(function () {});
    },
    persist: function (json) {
      if (typeof json !== 'string' || !json || json.length > MAX_SAVE) return;
      inv('mx_persist', { json: json, origin: location.origin, page: PAGE, n: ++pN }).catch(function () {});
    },
    /* Ghi bản lưu và chờ kết quả: {ok:true} hoặc {ok:false, err:'<lý do tiếng Việt>'} (đĩa đầy, không có quyền…). */
    persistNow: function (json) {
      if (typeof json !== 'string' || !json) return Promise.resolve({ ok: false, err: 'Bản lưu trống, không có gì để ghi.' });
      if (json.length > MAX_SAVE) return Promise.resolve({ ok: false, err: 'Bản lưu quá lớn (hơn 8 MB), không ghi được.' });
      return inv('mx_persist_now', { json: json, origin: location.origin, page: PAGE, n: ++pN }).then(function (r) {
        return r && r.ok ? { ok: true } : { ok: false, err: (r && r.err) || 'Không ghi được bản lưu.' };
      }, function (e) { return { ok: false, err: errText(e) }; });
    },
    openExternal: function (u) {
      var s = String(u == null ? '' : u).trim();
      if (!/^https?:\/\//i.test(s)) return;
      inv('mx_open_external', { url: s }).catch(function () {});
    },
    /* Tự cập nhật: updCheck() → {ok, err?, avail, version?, notes?, cur, installed}; updInstall() tải, kiểm chữ ký, chạy bộ cài
       rồi thoát (trang phải lưu xong trước khi gọi). Tiến độ tải: window.__mxUpd({n, t}). */
    updCheck: function () { return inv('mx_upd_check'); },
    updInstall: function () { return inv('mx_upd_install'); },

    /* ---- hành vi như app thật ---- */
    cfg: cfg,
    app: {
      get: function () {
        return inv('mx_app_get').then(function (c) { setCfg(c); return cfgCopy(); }, function () { return cfgCopy(); });
      },
      set: function (patch) {
        return inv('mx_app_set', { patch: patch && typeof patch === 'object' ? patch : {} }).then(function (r) {
          if (r && r.cfg) setCfg(r.cfg);
          return { ok: !!(r && r.ok), err: r && r.err, cfg: cfgCopy() };
        }, function (e) { return { ok: false, err: errText(e), cfg: cfgCopy() }; });
      }
    },
    notifyPlan: function (items) {
      var out = [];
      (Array.isArray(items) ? items : []).forEach(function (it) {
        if (!it || !isFinite(+it.t) || !it.title) return;
        var o = { t: +it.t, title: str(it.title, 200), body: str(it.body, 500) };
        if (it.tab) o.tab = str(it.tab, 40);
        out.push(o);
      });
      inv('mx_notify_plan', { items: out }).catch(function () {});
    },
    notifyNow: function (title, body, tab) {
      return inv('mx_notify_now', { title: str(title, 200), body: str(body, 500), tab: tab ? str(tab, 40) : null })
        .catch(function (e) { return { ok: false, err: errText(e) }; });
    },
    setBadge: function (n) {
      inv('mx_badge', { n: +n > 0 ? +n : 0 }).catch(function () {});
    },
    setTheme: function (t) {
      if (t !== 'light' && t !== 'dark' && t !== 'auto') return;
      inv('mx_theme', { theme: t }).catch(function () {});
    },
    ready: function () {
      if (readied) return;
      readied = true;
      inv('mx_ready').catch(function () {});
    },
    hide: function () {
      inv('mx_hide').catch(function () {});
    },
    /* Thoát có lưu: lõi gọi __mxOn('quit-soon', {reason:'api'}) rồi chờ trang quitReady như mọi cách thoát khác. */
    quit: function () {
      inv('mx_quit', { reason: 'api' }).catch(function () {});
    },
    /* ---- hỏi khi đóng, thoát có lưu (xem chú thích đầu file) ---- */
    closeAck: function () {
      return inv('mx_close_ack').catch(function () {});
    },
    closeChoice: function (choice, remember) {
      if (choice !== 'tray' && choice !== 'quit' && choice !== 'stay') return Promise.resolve();
      return inv('mx_close_choice', { choice: choice, remember: !!remember }).catch(function () {});
    },
    quitAck: function () {
      return inv('mx_quit_ack').catch(function () {});
    },
    quitReady: function (r) {
      var ok = !!(r && r.ok === true);
      return inv('mx_quit_ready', { ok: ok, err: ok ? null : str((r && r.err) || '', 300) }).catch(function () {});
    },
    quitForce: function () {
      return inv('mx_quit_force').catch(function () {});
    },
    quitCancel: function () {
      return inv('mx_quit_cancel').catch(function () {});
    },
    resetWindow: function () {
      inv('mx_reset_window').catch(function () {});
    },
    /* Mèo đi dạo trên thanh tác vụ (pet.rs): khung hình {name, walk:[dataURL PNG], sit:[…]} → Promise<bool>. */
    petFrames: function (d) {
      return inv('mx_pet_frames', { data: d }).then(function (r) { return !!r; }, function () { return false; });
    }
  };
  try {
    Object.defineProperty(window, 'MXAPP', { value: M, writable: false, configurable: false, enumerable: true });
  } catch (e) {
    window.MXAPP = M;
  }

  /* Service worker: app không dùng (game nội bộ ở http://tauri.localhost sẽ tự đăng ký sw.js nếu để yên, và trên trang
     máy chủ bộ nhớ đệm của SW sẽ che mất lỗi khi máy chủ tắt). Chặn đăng ký trên mọi trang của cửa sổ. */
  try {
    var swc = navigator.serviceWorker;
    if (swc) {
      Object.defineProperty(swc, 'register', {
        configurable: true,
        value: function () {
          return Promise.reject(new DOMException('Service worker không dùng trong app Mèo Xu.', 'SecurityError'));
        }
      });
    }
  } catch (e) {}

  /* Chơi một mình: trang nội bộ không có máy chủ. net.js hỏi api/ping lúc tải; trả lỗi mạng ngay (không đợi giao thức
     nội bộ trả 404) để game đi đúng nhánh "không có máy chủ". Chỉ chặn api/ cùng origin, mọi fetch khác giữ nguyên. */
  if (internal && typeof window.fetch === 'function') {
    var realFetch = window.fetch;
    var apiOf = function (input) {
      try {
        var s = typeof input === 'string' ? input : (input && input.url) || String(input);
        var u = new URL(s, location.href);
        return u.origin === location.origin && /^\/api\//.test(u.pathname);
      } catch (e) { return false; }
    };
    window.fetch = function (input, init) {
      if (apiOf(input)) return Promise.reject(new TypeError('Failed to fetch (chơi một mình: không có máy chủ)'));
      return realFetch.apply(window, arguments);
    };
  }

  /* Phím: F11 toàn màn hình; F5, Ctrl+R tải lại (trên trang báo lỗi thì thử kết nối lại); bản phát hành chặn
     F12, Ctrl+Shift+I/J/C. Các tổ hợp khác (Ctrl+Shift+A mở Admin, Ctrl + lăn chuột zoom phòng) đi thẳng vào trang. */
  var offlinePage = internal && /\/__offline\.html$/.test(location.pathname);

  /* Hiện cửa sổ chính: trang lỗi hiện ngay khi nạp xong; trang khác chưa tự gọi ready() thì gọi 2,5 giây sau load. */
  if (offlinePage && !/[?&]wait=1/.test(location.search)) {
    document.addEventListener('DOMContentLoaded', function () { M.ready(); });
  } else if (!offlinePage) {
    window.addEventListener('load', function () { setTimeout(function () { M.ready(); }, 2500); });
  }
  window.addEventListener('keydown', function (e) {
    if (window.__mxCap) return;
    var k = e.key, code = e.code, ctrl = e.ctrlKey || e.metaKey;
    if (k === 'F11' && !ctrl && !e.altKey && !e.shiftKey) {
      e.preventDefault();
      if (!e.repeat) inv('mx_fullscreen').catch(function () {});
      return;
    }
    if (ctrl && !e.altKey && !e.shiftKey && code === 'KeyQ') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) inv('mx_quit', { reason: 'ctrlq' }).catch(function () {});
      return;
    }
    if ((k === 'F5' && !ctrl && !e.altKey && !e.shiftKey) || (ctrl && !e.altKey && !e.shiftKey && code === 'KeyR')) {
      e.preventDefault();
      if (e.repeat) return;
      if (offlinePage) M.retry(); else location.reload();
      return;
    }
    if (REL && ((k === 'F12' && !ctrl && !e.altKey && !e.shiftKey) || (ctrl && e.shiftKey && !e.altKey && (code === 'KeyI' || code === 'KeyJ' || code === 'KeyC')))) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  /* Menu chuột phải: bản phát hành chỉ giữ trong ô nhập (để còn dán chữ). */
  if (REL) {
    window.addEventListener('contextmenu', function (e) {
      var t = e.target;
      var edit = t && t.closest && t.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"]');
      if (!edit) e.preventDefault();
    }, true);
  }
})();
