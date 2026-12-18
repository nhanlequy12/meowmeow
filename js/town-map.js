(function () {
  'use strict';

  /* ============ BẢN ĐỒ KHU PHỐ NGÕ ĐÈN VÀNG (v1.2.20) ============
     - Overlay toàn cảnh #town-ov (z-index: 34), nền Canvas2D đổi theo khung giờ (day|dusk|night)
       & thời tiết 4 mùa (hoa anh đào / đom đóm / lá phong / tuyết nhẹ), tôn trọng fxpLow().
     - 6 Địa danh tương tác hiển thị trạng thái sống thực từ game.
     - Bọc an toàn shellSyncHomeBars() chèn #mxd-town vào đầu #mxdock và #mxu-town vào #mxutil.
     - Phím tắt G qua uxCanHotkey(e); bắt Escape ở capture phase.
     - Không thêm field mới vào S. Xuất công khai: window.openTownMap, window.closeTownMap. */

  const G = typeof window !== 'undefined' ? window : globalThis;

  const SEASON_META = {
    spring: { id: 'spring', ic: '🌸', name: 'Mùa Xuân', vibe: 'Hoa anh đào bay nhẹ qua mái ngói' },
    summer: { id: 'summer', ic: '☀️', name: 'Mùa Hạ', vibe: 'Đom đóm lập lòe bên rặng cây đầu ngõ' },
    autumn: { id: 'autumn', ic: '🍂', name: 'Mùa Thu', vibe: 'Lá phong đỏ rơi nhẹ dưới ánh đèn vàng' },
    winter: { id: 'winter', ic: '❄️', name: 'Mùa Đông', vibe: 'Tuyết đầu mùa phủ êm hiên nhà ấm áp' },
  };

  const TOD_META = {
    day: { id: 'day', ic: '☀️', label: 'Ban ngày' },
    dusk: { id: 'dusk', ic: '🌇', label: 'Hoàng hôn' },
    night: { id: 'night', ic: '🌙', label: 'Đêm đèn vàng' },
  };

  const STATE = {
    open: false,
    el: null,
    canvas: null,
    ctx: null,
    raf: 0,
    resizeTimer: 0,
    lastTs: 0,
    t: 0,
    season: 'spring',
    todOverride: 'auto',
    particles: [],
    keyFn: null,
    resizeFn: null,
    prevFocus: null,
  };

  /* ---------- Truy cập an toàn biến lexical ES6 & hàm hệ thống ---------- */
  function getS() {
    try { if (typeof S !== 'undefined' && S && typeof S === 'object') return S; } catch (e) {}
    return (G.S && typeof G.S === 'object') ? G.S : null;
  }

  function getNow() {
    try { if (typeof now === 'function') return now(); } catch (e) {}
    if (typeof G.now === 'function') {
      try { return G.now(); } catch (e) {}
    }
    return Date.now();
  }

  function escHtml(v) {
    try { if (typeof esc === 'function') return esc(v); } catch (e) {}
    if (typeof G.esc === 'function') {
      try { return G.esc(v); } catch (e) {}
    }
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;';
    });
  }

  function isLowFx() {
    try { if (typeof fxpLow === 'function' && fxpLow()) return true; } catch (e) {}
    try { if (typeof G.fxpLow === 'function' && G.fxpLow()) return true; } catch (e) {}
    try {
      if (G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    } catch (e) {}
    return false;
  }

  function playSfx(name) {
    try { if (typeof sfx === 'function') { sfx(name); return; } } catch (e) {}
    try { if (typeof G.sfx === 'function') { G.sfx(name); return; } } catch (e) {}
  }

  function getWxNow() {
    try { if (typeof wxNow === 'function') return wxNow(); } catch (e) {}
    try { if (typeof G.wxNow === 'function') return G.wxNow(); } catch (e) {}
    return null;
  }

  function getStoryS() {
    try { if (typeof storyS === 'function') return storyS(); } catch (e) {}
    try { if (typeof G.storyS === 'function') return G.storyS(); } catch (e) {}
    const st = getS();
    return st && st.story && typeof st.story === 'object' ? st.story : null;
  }

  function getStoryPhase() {
    try { if (typeof storyPhase === 'function') return storyPhase(); } catch (e) {}
    try { if (typeof G.storyPhase === 'function') return G.storyPhase(); } catch (e) {}
    return '';
  }

  function getHeartUnread() {
    try { if (typeof heartUnreadCount === 'function') return Math.max(0, Number(heartUnreadCount()) || 0); } catch (e) {}
    try { if (typeof G.heartUnreadCount === 'function') return Math.max(0, Number(G.heartUnreadCount()) || 0); } catch (e) {}
    return 0;
  }

  function getKitchenStats() {
    try { if (typeof kitchenStats === 'function') return kitchenStats(); } catch (e) {}
    try { if (typeof G.kitchenStats === 'function') return G.kitchenStats(); } catch (e) {}
    return null;
  }

  function getFestivalDone() {
    try { if (typeof festivalCompletedCount === 'function') return Math.max(0, Number(festivalCompletedCount()) || 0); } catch (e) {}
    try { if (typeof G.festivalCompletedCount === 'function') return Math.max(0, Number(G.festivalCompletedCount()) || 0); } catch (e) {}
    return 0;
  }

  function getContraTokens() {
    try { if (typeof contraTokens === 'function') return Math.max(0, Number(contraTokens()) || 0); } catch (e) {}
    try { if (typeof G.contraTokens === 'function') return Math.max(0, Number(G.contraTokens()) || 0); } catch (e) {}
    return 0;
  }

  function getMasterySummary() {
    try { if (typeof masterySummary === 'function') return masterySummary(); } catch (e) {}
    try { if (typeof G.masterySummary === 'function') return G.masterySummary(); } catch (e) {}
    return null;
  }

  function getBossProgress() {
    let total = 9;
    try {
      if (typeof STORY_BOSSES !== 'undefined' && Array.isArray(STORY_BOSSES) && STORY_BOSSES.length) {
        total = STORY_BOSSES.length;
      } else if (Array.isArray(G.STORY_BOSSES) && G.STORY_BOSSES.length) {
        total = G.STORY_BOSSES.length;
      }
    } catch (e) {}
    const beaten = new Set();
    const ss = getStoryS();
    if (ss && ss.boss && typeof ss.boss === 'object') {
      const keys = Object.keys(ss.boss);
      for (let i = 0; i < keys.length; i++) {
        if (ss.boss[keys[i]]) beaten.add(String(keys[i]));
      }
    }
    try {
      const cr = typeof contraRecords === 'function' ? contraRecords()
        : (typeof G.contraRecords === 'function' ? G.contraRecords() : null);
      if (cr && cr.stages && typeof cr.stages === 'object') {
        const sk = Object.keys(cr.stages);
        for (let i = 0; i < sk.length; i++) {
          if (cr.stages[sk[i]]) beaten.add(String(sk[i]));
        }
      }
    } catch (e) {}
    return { done: Math.min(beaten.size, total), total: total };
  }

  function getBgmTrackCount() {
    try {
      if (typeof BGM_T !== 'undefined' && BGM_T && typeof BGM_T === 'object') {
        const n = Object.keys(BGM_T).length;
        if (n > 0) return n;
      }
    } catch (e) {}
    if (G.BGM_T && typeof G.BGM_T === 'object') {
      const n = Object.keys(G.BGM_T).length;
      if (n > 0) return n;
    }
    return 16;
  }

  function detectSeason() {
    const wx = getWxNow();
    const sid = wx && wx.season && wx.season.id;
    if (sid && SEASON_META[sid]) return sid;
    const m = new Date(getNow()).getMonth();
    if (m <= 2) return 'spring';
    if (m <= 5) return 'summer';
    if (m <= 8) return 'autumn';
    return 'winter';
  }

  function detectRealTod() {
    let h = new Date(getNow()).getHours();
    try {
      if (typeof wxHour === 'function') {
        const wh = Number(wxHour(getNow()));
        if (Number.isFinite(wh)) h = wh;
      }
    } catch (e) {}
    if (h >= 20 || h < 5) return 'night';
    if (h >= 16) return 'dusk';
    return 'day';
  }

  function currentTod() {
    if (STATE.todOverride !== 'auto' && TOD_META[STATE.todOverride]) return STATE.todOverride;
    return detectRealTod();
  }

  function canOpenHotkey(e) {
    if (typeof document !== 'undefined') {
      if (document.getElementById('town-ov') || document.getElementById('fphoto-ov')) return false;
    }
    try { if (typeof uxCanHotkey === 'function') return !!uxCanHotkey(e); } catch (err) {}
    try { if (typeof G.uxCanHotkey === 'function') return !!G.uxCanHotkey(e); } catch (err) {}
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return false;
    const tg = e.target;
    if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable)) return false;
    const st = getS();
    return !!(st && st.tut && st.tut.done);
  }

  function hasAnyTownAlert() {
    const st = getS();
    const tutDone = !!(st && st.tut && st.tut.done);
    if (tutDone) {
      const ph = getStoryPhase();
      if (ph === 'intro' || ph === 'end') return true;
      if (getHeartUnread() > 0) return true;
    }
    const ms = getMasterySummary();
    if (ms && ms.unseen > 0) return true;
    return false;
  }

  /* ---------- Chạy hàm đích an toàn sau khi đóng Bản đồ ---------- */
  function callGlobal(fnName, arg) {
    try {
      if (typeof G[fnName] === 'function') {
        G[fnName](arg);
        return true;
      }
    } catch (e) {}
    return false;
  }

  function goHomeRoom() {
    closeTownMap();
    playSfx('click');
    try { if (typeof setTab === 'function') { setTab('home'); return; } } catch (e) {}
    callGlobal('setTab', 'home');
  }

  function goStory(subTab) {
    closeTownMap();
    playSfx('click');
    try { if (typeof openStory === 'function') { openStory(subTab); return; } } catch (e) {}
    callGlobal('openStory', subTab);
  }

  function goKitchen() {
    closeTownMap();
    playSfx('click');
    try { if (typeof openKitchen === 'function') { openKitchen(); return; } } catch (e) {}
    callGlobal('openKitchen');
  }

  function goFestival() {
    closeTownMap();
    playSfx('click');
    try { if (typeof openFestival === 'function') { openFestival(); return; } } catch (e) {}
    callGlobal('openFestival');
  }

  function goArmory() {
    closeTownMap();
    playSfx('click');
    try { if (typeof contraOpenArmory === 'function') { contraOpenArmory(); return; } } catch (e) {}
    callGlobal('contraOpenArmory');
  }

  function goJukebox() {
    closeTownMap();
    playSfx('click');
    try { if (typeof openJukebox === 'function') { openJukebox(); return; } } catch (e) {}
    callGlobal('openJukebox');
  }

  function goBulletin() {
    closeTownMap();
    playSfx('click');
    try { if (typeof openBulletin === 'function') { openBulletin(); return; } } catch (e) {}
    callGlobal('openBulletin');
  }

  function goFamilyPhoto() {
    closeTownMap();
    playSfx('click');
    try { if (typeof openFamilyPhoto === 'function') { openFamilyPhoto(); return; } } catch (e) {}
    callGlobal('openFamilyPhoto');
  }

  function goMastery() {
    closeTownMap();
    playSfx('click');
    try { if (typeof openMastery === 'function') { openMastery(); return; } } catch (e) {}
    callGlobal('openMastery');
  }

  /* ---------- Hạt không khí 4 mùa trên Canvas2D ---------- */
  function seedParticles(season, w, h) {
    const count = isLowFx() ? 18 : 34;
    const out = [];
    for (let i = 0; i < count; i++) {
      const a = ((i * 73 + 19) % 100) / 100;
      const b = ((i * 41 + 37) % 100) / 100;
      const c = ((i * 29 + 11) % 100) / 100;
      out.push({
        x: a * w,
        y: b * h,
        sz: season === 'summer' ? 2.2 + c * 2.4 : season === 'winter' ? 2.0 + c * 2.6 : 4.2 + c * 3.8,
        vx: season === 'summer' ? (c - 0.5) * 14 : season === 'autumn' ? -14 - c * 14 : season === 'spring' ? 12 + c * 14 : -6 + c * 12,
        vy: season === 'summer' ? (b - 0.5) * 10 : season === 'winter' ? 16 + c * 18 : 14 + c * 16,
        ph: c * Math.PI * 2,
        rot: a * Math.PI * 2,
        vrot: (c - 0.5) * 2.2,
        tone: i % 3,
      });
    }
    return out;
  }

  function stepParticles(list, dt, w, h) {
    if (!Array.isArray(list) || !list.length) return;
    const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0));
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      p.ph += safeDt * 1.9;
      p.x += (p.vx + Math.sin(p.ph) * 8) * safeDt;
      p.y += p.vy * safeDt;
      p.rot += p.vrot * safeDt;
      if (p.x < -16) p.x = w + 12;
      if (p.x > w + 16) p.x = -12;
      if (p.y < -16) p.y = h + 12;
      if (p.y > h + 16) p.y = -12;
    }
  }

  /* ---------- Vẽ khung cảnh Khu Phố Ngõ Đèn Vàng trên Canvas2D ---------- */
  function safeR(r) {
    return Number.isFinite(r) && r > 0.1 ? r : 0.1;
  }

  function drawSkyAndCelestial(ctx, w, h, tod, t) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (tod === 'night') {
      grad.addColorStop(0, '#121933');
      grad.addColorStop(0.42, '#222b4d');
      grad.addColorStop(0.75, '#353147');
      grad.addColorStop(1, '#261e1c');
    } else if (tod === 'dusk') {
      grad.addColorStop(0, '#44355b');
      grad.addColorStop(0.32, '#a35663');
      grad.addColorStop(0.62, '#e6975c');
      grad.addColorStop(1, '#5d3e2e');
    } else {
      grad.addColorStop(0, '#89bfe3');
      grad.addColorStop(0.38, '#cde6f2');
      grad.addColorStop(0.66, '#f6e7c7');
      grad.addColorStop(1, '#d9c096');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (tod === 'night') {
      ctx.save();
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 97 + 23) % 980) / 980 * w;
        const sy = ((i * 53 + 17) % 210) / 520 * h;
        const tw = 0.45 + 0.55 * Math.sin(t * 2.1 + i * 1.3);
        ctx.fillStyle = 'rgba(255, 246, 214, ' + (0.32 + tw * 0.58).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(sx, sy, i % 5 === 0 ? 1.8 : 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
      const mx = w * 0.82;
      const my = h * 0.14;
      const mh = ctx.createRadialGradient(mx, my, 4, mx, my, safeR(h * 0.16));
      mh.addColorStop(0, 'rgba(255, 240, 186, 0.55)');
      mh.addColorStop(0.45, 'rgba(255, 224, 148, 0.18)');
      mh.addColorStop(1, 'rgba(255, 224, 148, 0)');
      ctx.fillStyle = mh;
      ctx.beginPath();
      ctx.arc(mx, my, safeR(h * 0.16), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(mx, my, safeR(Math.min(w, h) * 0.042), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (tod === 'dusk') {
      ctx.save();
      const sx = w * 0.78;
      const sy = h * 0.22;
      const sg = ctx.createRadialGradient(sx, sy, 6, sx, sy, safeR(h * 0.24));
      sg.addColorStop(0, 'rgba(255, 234, 166, 0.85)');
      sg.addColorStop(0.38, 'rgba(255, 166, 98, 0.35)');
      sg.addColorStop(1, 'rgba(255, 140, 86, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, safeR(h * 0.24), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe29c';
      ctx.beginPath();
      ctx.arc(sx, sy, safeR(Math.min(w, h) * 0.046), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      const sx = w * 0.82;
      const sy = h * 0.13;
      const sg = ctx.createRadialGradient(sx, sy, 5, sx, sy, safeR(h * 0.2));
      sg.addColorStop(0, 'rgba(255, 250, 212, 0.92)');
      sg.addColorStop(0.4, 'rgba(255, 232, 162, 0.35)');
      sg.addColorStop(1, 'rgba(255, 232, 162, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, safeR(h * 0.2), 0, Math.PI * 2);
      ctx.fill();
      // Mây trắng trôi nhẹ
      ctx.fillStyle = 'rgba(255, 252, 245, 0.72)';
      for (let i = 0; i < 4; i++) {
        const cx = ((w * (0.14 + i * 0.24) + t * (4 + i)) % (w + 140)) - 70;
        const cy = h * (0.09 + (i % 2) * 0.06);
        ctx.beginPath();
        ctx.ellipse(cx, cy, 34, 11, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 18, cy - 5, 24, 10, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 18, cy - 2, 20, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawTownArchitecture(ctx, w, h, season, tod, t) {
    const horizon = h * 0.31;
    const isNight = tod === 'night';
    const isDusk = tod === 'dusk';

    // Đồi xa
    ctx.save();
    ctx.fillStyle = isNight ? '#1c2438' : isDusk ? '#654557' : '#96b59f';
    ctx.beginPath();
    ctx.moveTo(0, horizon + 18);
    ctx.quadraticCurveTo(w * 0.22, horizon - 38, w * 0.48, horizon + 6);
    ctx.quadraticCurveTo(w * 0.74, horizon - 34, w, horizon + 10);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Mặt nền khu phố ấm
    const groundGrad = ctx.createLinearGradient(0, horizon, 0, h);
    if (season === 'winter') {
      groundGrad.addColorStop(0, isNight ? '#2c3547' : isDusk ? '#75687a' : '#d8e3ec');
      groundGrad.addColorStop(1, isNight ? '#1f232c' : isDusk ? '#4a3d42' : '#c0ccd6');
    } else if (season === 'autumn') {
      groundGrad.addColorStop(0, isNight ? '#2c2220' : isDusk ? '#6c4534' : '#c79b68');
      groundGrad.addColorStop(1, isNight ? '#1f1715' : isDusk ? '#472c22' : '#9f764b');
    } else if (season === 'summer') {
      groundGrad.addColorStop(0, isNight ? '#212b28' : isDusk ? '#5c4d3c' : '#8eb374');
      groundGrad.addColorStop(1, isNight ? '#171d1b' : isDusk ? '#3c3127' : '#6f9259');
    } else {
      groundGrad.addColorStop(0, isNight ? '#262730' : isDusk ? '#6d4e47' : '#b4c98e');
      groundGrad.addColorStop(1, isNight ? '#1c1b22' : isDusk ? '#46332c' : '#8ea86d');
    }
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, horizon + 4, w, h - horizon);

    // Con đường đá cuội Ngõ Đèn Vàng uốn lượn chữ S
    ctx.strokeStyle = isNight ? '#44372d' : isDusk ? '#8c694b' : '#dfc69d';
    ctx.lineWidth = Math.max(24, w * 0.068);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w * 0.08, horizon + 20);
    ctx.bezierCurveTo(w * 0.36, horizon + h * 0.14, w * 0.64, horizon + h * 0.08, w * 0.92, horizon + h * 0.28);
    ctx.bezierCurveTo(w * 0.76, horizon + h * 0.48, w * 0.24, horizon + h * 0.42, w * 0.12, h * 0.94);
    ctx.stroke();

    ctx.strokeStyle = isNight ? 'rgba(255, 206, 120, 0.16)' : 'rgba(255, 245, 224, 0.38)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 10]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Dãy mái nhà Ngõ Đèn Vàng trên đường chân trời
    const houses = [
      { x: 0.06, bw: 78, bh: 44, roof: '#b5563d', wall: '#efe0c2' },
      { x: 0.19, bw: 94, bh: 54, roof: '#a24633', wall: '#f6ebd4' },
      { x: 0.36, bw: 84, bh: 48, roof: '#8f4c36', wall: '#eedfc4' },
      { x: 0.54, bw: 98, bh: 52, roof: '#b1533b', wall: '#f5e7cb' },
      { x: 0.72, bw: 86, bh: 46, roof: '#984833', wall: '#ecdcc0' },
      { x: 0.87, bw: 80, bh: 42, roof: '#8a4635', wall: '#f0e2c6' },
    ];
    for (let i = 0; i < houses.length; i++) {
      const hs = houses[i];
      const hx = w * hs.x - hs.bw * 0.5;
      const hy = horizon + 12 - hs.bh;
      ctx.fillStyle = isNight ? '#352b28' : isDusk ? '#8d6a56' : hs.wall;
      ctx.fillRect(hx, hy, hs.bw, hs.bh);

      // Mái ngói
      ctx.fillStyle = isNight ? '#241b1b' : isDusk ? '#65352d' : hs.roof;
      ctx.beginPath();
      ctx.moveTo(hx - 7, hy + 2);
      ctx.lineTo(hx + hs.bw * 0.5, hy - 20);
      ctx.lineTo(hx + hs.bw + 7, hy + 2);
      ctx.closePath();
      ctx.fill();

      // Viền tuyết trên mái mùa đông
      if (season === 'winter') {
        ctx.strokeStyle = isNight ? 'rgba(218, 234, 250, 0.72)' : '#f4f8fc';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(hx - 6, hy + 1);
        ctx.lineTo(hx + hs.bw * 0.5, hy - 19);
        ctx.lineTo(hx + hs.bw + 6, hy + 1);
        ctx.stroke();
      }

      // Ô cửa sổ sáng ánh vàng ấm
      const winColor = isNight ? '#ffd26c' : isDusk ? '#ffca64' : '#7a5d47';
      ctx.fillStyle = winColor;
      ctx.fillRect(hx + 14, hy + 14, 15, 16);
      ctx.fillRect(hx + hs.bw - 29, hy + 14, 15, 16);
      if (isNight || isDusk) {
        const wg = ctx.createRadialGradient(hx + hs.bw * 0.5, hy + 22, 2, hx + hs.bw * 0.5, hy + 22, 34);
        wg.addColorStop(0, 'rgba(255, 206, 102, 0.34)');
        wg.addColorStop(1, 'rgba(255, 206, 102, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(hx + hs.bw * 0.5, hy + 22, 34, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Cây bốn mùa dọc con ngõ
    const treeCol = season === 'spring'
      ? (isNight ? '#874c67' : '#f1a4bc')
      : season === 'autumn'
      ? (isNight ? '#7a3b24' : '#da6c30')
      : season === 'winter'
      ? (isNight ? '#344c59' : '#6c918e')
      : (isNight ? '#254a36' : '#4a9154');
    const treeXs = [0.12, 0.29, 0.47, 0.65, 0.82];
    for (let i = 0; i < treeXs.length; i++) {
      const tx = w * treeXs[i];
      const ty = horizon + 12;
      ctx.fillStyle = isNight ? '#2a1d17' : '#6b472f';
      ctx.fillRect(tx - 3.5, ty - 22, 7, 24);
      ctx.fillStyle = treeCol;
      ctx.beginPath();
      ctx.arc(tx, ty - 30, 17, 0, Math.PI * 2);
      ctx.arc(tx - 12, ty - 22, 13, 0, Math.PI * 2);
      ctx.arc(tx + 12, ty - 22, 13, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dây đèn lồng giăng ngang mái phố
    ctx.strokeStyle = isNight ? 'rgba(255, 214, 138, 0.45)' : 'rgba(92, 54, 30, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(w * 0.14, horizon - 28);
    ctx.quadraticCurveTo(w * 0.5, horizon - 4, w * 0.86, horizon - 28);
    ctx.stroke();

    for (let i = 1; i <= 7; i++) {
      const u = i / 8;
      const lx = w * (0.14 + u * 0.72);
      const ly = (1 - u) * (1 - u) * (horizon - 28) + 2 * (1 - u) * u * (horizon - 4) + u * u * (horizon - 28);
      const sway = Math.sin(t * 1.6 + i) * 1.6;
      const glowA = isNight ? 0.52 : isDusk ? 0.36 : 0.16;
      const lg = ctx.createRadialGradient(lx + sway, ly + 8, 1, lx + sway, ly + 8, 22);
      lg.addColorStop(0, 'rgba(255, 206, 98, ' + glowA + ')');
      lg.addColorStop(1, 'rgba(255, 206, 98, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx + sway, ly + 8, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = i % 2 === 0 ? '#e85942' : '#f4b946';
      ctx.beginPath();
      ctx.ellipse(lx + sway, ly + 8, 5.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Trụ đèn đường Ngõ Đèn Vàng lung linh
    const lamps = [0.22, 0.5, 0.78];
    const pulse = 0.92 + 0.08 * Math.sin(t * 2.6);
    for (let i = 0; i < lamps.length; i++) {
      const lx = w * lamps[i];
      const ly = horizon + 24;
      ctx.strokeStyle = isNight ? '#1b181d' : '#4a3529';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, ly + 22);
      ctx.lineTo(lx, ly - 24);
      ctx.stroke();

      const rad = safeR((isNight ? 58 : isDusk ? 46 : 26) * pulse);
      const g = ctx.createRadialGradient(lx, ly - 26, 2, lx, ly - 26, rad);
      g.addColorStop(0, isNight ? 'rgba(255, 232, 148, 0.85)' : isDusk ? 'rgba(255, 224, 134, 0.65)' : 'rgba(255, 234, 168, 0.35)');
      g.addColorStop(0.45, isNight ? 'rgba(255, 196, 86, 0.28)' : 'rgba(255, 196, 86, 0.14)');
      g.addColorStop(1, 'rgba(255, 196, 86, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly - 26, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff3bf';
      ctx.beginPath();
      ctx.arc(lx, ly - 26, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawSeasonalParticles(ctx, season, list, t) {
    if (!Array.isArray(list) || !list.length) return;
    ctx.save();
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
      if (season === 'spring') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.tone === 0 ? 'rgba(255, 206, 222, 0.88)' : p.tone === 1 ? 'rgba(248, 168, 196, 0.82)' : 'rgba(255, 238, 244, 0.9)';
        ctx.beginPath();
        ctx.ellipse(0, 0, safeR(p.sz * 0.72), safeR(p.sz * 0.38), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (season === 'summer') {
        const glow = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.4 + p.ph));
        const r = safeR(p.sz * 3.2);
        const fg = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, r);
        fg.addColorStop(0, 'rgba(246, 255, 152, ' + (0.88 * glow).toFixed(3) + ')');
        fg.addColorStop(0.5, 'rgba(186, 240, 96, ' + (0.3 * glow).toFixed(3) + ')');
        fg.addColorStop(1, 'rgba(186, 240, 96, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (season === 'autumn') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.tone === 0 ? 'rgba(218, 86, 44, 0.88)' : p.tone === 1 ? 'rgba(236, 146, 52, 0.86)' : 'rgba(182, 56, 36, 0.84)';
        ctx.beginPath();
        ctx.moveTo(0, -p.sz * 0.75);
        ctx.lineTo(p.sz * 0.55, 0);
        ctx.lineTo(0, p.sz * 0.75);
        ctx.lineTo(-p.sz * 0.55, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(248, 252, 255, 0.86)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, safeR(p.sz * 0.62), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function renderTownCanvas(dt) {
    const cv = STATE.canvas;
    const ctx = STATE.ctx;
    if (!cv || !ctx) return;
    const w = cv.width || 920;
    const h = cv.height || 520;
    if (w <= 0 || h <= 0) return;
    STATE.t += Math.max(0, Math.min(0.05, Number(dt) || 0));
    if (dt > 0 && !isLowFx()) {
      stepParticles(STATE.particles, dt, w, h);
    }
    ctx.save();
    try {
      ctx.clearRect(0, 0, w, h);
      drawSkyAndCelestial(ctx, w, h, currentTod(), STATE.t);
      drawTownArchitecture(ctx, w, h, STATE.season, currentTod(), STATE.t);
      drawSeasonalParticles(ctx, STATE.season, STATE.particles, STATE.t);
    } finally {
      ctx.restore();
    }
  }

  function syncCanvasSize() {
    const cv = STATE.canvas;
    if (!cv || !STATE.el) return;
    const wrap = STATE.el.querySelector('.tm-canvas-wrap');
    const rect = wrap && typeof wrap.getBoundingClientRect === 'function' ? wrap.getBoundingClientRect() : null;
    const cssW = rect && rect.width > 80 ? rect.width : 920;
    const cssH = rect && rect.height > 80 ? rect.height : 520;
    const w = Math.max(320, Math.min(1200, Math.round(cssW)));
    const h = Math.max(240, Math.min(820, Math.round(cssH)));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
      STATE.particles = seedParticles(STATE.season, w, h);
    }
    renderTownCanvas(0);
  }

  function stopLoop() {
    if (STATE.raf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(STATE.raf);
    }
    STATE.raf = 0;
    if (STATE.resizeTimer) {
      clearTimeout(STATE.resizeTimer);
      STATE.resizeTimer = 0;
    }
  }

  function startLoop() {
    stopLoop();
    renderTownCanvas(0);
    if (isLowFx() || typeof requestAnimationFrame !== 'function') return;
    STATE.lastTs = 0;
    const tick = function (ts) {
      if (!STATE.open) {
        STATE.raf = 0;
        return;
      }
      const dt = STATE.lastTs ? Math.min(0.05, Math.max(0, (ts - STATE.lastTs) / 1000)) : 0.016;
      STATE.lastTs = ts;
      renderTownCanvas(dt);
      STATE.raf = requestAnimationFrame(tick);
    };
    STATE.raf = requestAnimationFrame(tick);
  }

  /* ---------- Dữ liệu sống cho 6 Địa Danh ---------- */
  function buildLandmarks() {
    const st = getS();
    const roomCount = st && st.rooms && typeof st.rooms === 'object' ? Object.keys(st.rooms).length : 1;
    const catCount = st && Array.isArray(st.cats) ? st.cats.length : 0;
    const tutDone = !!(st && st.tut && st.tut.done);

    // 1. Nhà Mèo Đèn Vàng
    const ss = getStoryS();
    const chRaw = ss && Number.isFinite(Number(ss.ch)) ? Math.max(0, Number(ss.ch)) : 0;
    let totalCh = 36;
    try {
      if (typeof STORY !== 'undefined' && Array.isArray(STORY) && STORY.length) totalCh = STORY.length;
      else if (Array.isArray(G.STORY) && G.STORY.length) totalCh = G.STORY.length;
    } catch (e) {}
    const chLabel = chRaw >= totalCh ? ('📖 Nhật ký · Trang ' + (chRaw - totalCh + 1)) : ('📖 Chương ' + (chRaw + 1));
    const ph = getStoryPhase();
    const storyReady = tutDone && (ph === 'intro' || ph === 'end');
    const hUnread = tutDone ? getHeartUnread() : 0;
    const homeHot = storyReady || hUnread > 0;
    const homeBadge = storyReady
      ? { txt: '✨ Chương mới!', cls: 'hot' }
      : hUnread > 0
      ? { txt: '💌 ' + hUnread + ' tâm sự mới', cls: 'hot' }
      : { txt: chLabel, cls: 'ok' };

    // 2. Bếp Ấm Nhà Mèo
    const ks = getKitchenStats();
    const activeBuff = ks && ks.activeBuff ? ks.activeBuff : null;
    const freeLeft = ks && Number.isFinite(Number(ks.freeLeft)) ? Math.max(0, Number(ks.freeLeft)) : 0;
    const freeMax = ks && Number.isFinite(Number(ks.freeMax)) ? Math.max(1, Number(ks.freeMax)) : 2;
    const remMin = activeBuff && activeBuff.remMs > 0 ? Math.max(1, Math.ceil(activeBuff.remMs / 60000)) : 0;
    const kitchenDot = activeBuff ? 'gold' : freeLeft > 0 ? 'hot' : 'idle';
    const kitchenSub = activeBuff
      ? 'Đang thơm: ' + (activeBuff.short || activeBuff.name || 'Món ấm') + ' (' + remMin + ' phút)'
      : freeLeft > 0
      ? 'Bếp đang đỏ lửa · Còn ' + freeLeft + '/' + freeMax + ' phiếu miễn phí'
      : 'Đã nấu ' + (ks ? ks.cookedUnique : 0) + '/12 món Việt cho đàn mèo';
    const kitchenBadge = activeBuff
      ? { txt: (activeBuff.ic || '🍲') + ' Buff còn ' + remMin + 'p', cls: 'gold' }
      : freeLeft > 0
      ? { txt: '🎟️ ' + freeLeft + ' phiếu miễn phí', cls: 'hot' }
      : { txt: '🍲 ' + (ks ? ks.cookedTotal : 0) + ' lần nấu', cls: '' };

    // 3. Quảng Trường Lễ Hội
    const seObj = SEASON_META[STATE.season] || SEASON_META.spring;
    const festDone = getFestivalDone();
    const festDot = festDone >= 4 ? 'gold' : 'hot';
    const festBadge = festDone >= 4
      ? { txt: '🏆 4/4 Trọn bốn mùa', cls: 'gold' }
      : { txt: seObj.ic + ' Tiến độ ' + festDone + '/4 lễ hội', cls: 'ok' };

    // 4. Đấu Trường Contra
    const tokens = getContraTokens();
    const boss = getBossProgress();
    const contraDot = tokens > 0 ? 'gold' : boss.done < boss.total ? 'hot' : 'idle';
    const contraBadge = { txt: '🎖️ ' + tokens + ' Xu Chiến Công', cls: tokens > 0 ? 'gold' : '' };
    const contraBadge2 = { txt: '💀 Boss ' + boss.done + '/' + boss.total, cls: boss.done >= boss.total ? 'ok' : '' };

    // 5. Quán Nhạc & Bản Tin Ngõ Nhỏ
    const trackCount = getBgmTrackCount();
    const bgmOn = !!(st && st.set && st.set.bgm);
    const musicBadge = { txt: '🎵 ' + trackCount + ' bản nhạc', cls: bgmOn ? 'ok' : '' };

    // 6. Hiệu Ảnh Gia Đình & Đài Vinh Danh
    const ms = getMasterySummary();
    const mUnl = ms ? ms.unlocked : 0;
    const mTot = ms ? ms.total : 16;
    const mUnseen = ms ? ms.unseen : 0;
    const mTitle = ms && ms.equipped && ms.equipped.title ? ms.equipped.title : '';
    const photoDot = mUnseen > 0 ? 'hot' : mUnl > 0 ? 'gold' : 'idle';
    const photoBadge = mUnseen > 0
      ? { txt: '✨ +' + mUnseen + ' Huy chương mới', cls: 'hot' }
      : { txt: '🏅 ' + mUnl + '/' + mTot + ' Huy chương', cls: mUnl > 0 ? 'gold' : '' };

    return [
      {
        id: 'home',
        ic: '🏠',
        name: 'Nhà Mèo Đèn Vàng',
        sub: roomCount + ' phòng · ' + catCount + ' bé mèo đang ở nhà',
        dot: homeHot ? 'hot' : 'idle',
        badges: [homeBadge],
        cardAct: homeHot ? function () { goStory(); } : goHomeRoom,
        btns: [
          { label: '🏠 Về phòng', pri: !homeHot, act: goHomeRoom },
          { label: '📖 Sổ truyện', pri: homeHot, act: function () { goStory(); } },
        ],
      },
      {
        id: 'kitchen',
        ic: '🍳',
        name: 'Bếp Ấm Nhà Mèo',
        sub: kitchenSub,
        dot: kitchenDot,
        badges: [kitchenBadge],
        cardAct: goKitchen,
        btns: [
          { label: '🍳 Vào Bếp Ấm', pri: true, act: goKitchen },
        ],
      },
      {
        id: 'festival',
        ic: '🏮',
        name: 'Quảng Trường Lễ Hội',
        sub: seObj.ic + ' ' + seObj.name + ' · Không khí lễ hội bốn mùa',
        dot: festDot,
        badges: [festBadge],
        cardAct: goFestival,
        btns: [
          { label: '🏮 Tham gia Lễ hội', pri: true, act: goFestival },
        ],
      },
      {
        id: 'contra',
        ic: '⚔️',
        name: 'Đấu Trường Contra',
        sub: 'Chiến dịch 2D · Bảo vệ Ngõ Đèn Vàng',
        dot: contraDot,
        badges: [contraBadge, contraBadge2],
        cardAct: function () { goStory('boss'); },
        btns: [
          { label: '⚔️ Chọn trận', pri: true, act: function () { goStory('boss'); } },
          { label: '🛡️ Kho Vũ Khí', pri: false, act: goArmory },
        ],
      },
      {
        id: 'music',
        ic: '🎶',
        name: 'Quán Nhạc & Bản Tin Ngõ Nhỏ',
        sub: (bgmOn ? 'Nhạc nền đang vang dịu' : 'Nhạc nền đang tạm nghỉ') + ' · Nhật báo khu phố',
        dot: 'idle',
        badges: [musicBadge],
        cardAct: goJukebox,
        btns: [
          { label: '🎶 Máy hát', pri: true, act: goJukebox },
          { label: '📰 Bản tin', pri: false, act: goBulletin },
        ],
      },
      {
        id: 'photo',
        ic: '📸',
        name: 'Hiệu Ảnh Gia Đình & Đài Vinh Danh',
        sub: mTitle ? 'Danh hiệu: ' + mTitle : 'Chụp ảnh gia đình HD & ngắm Huy chương',
        dot: photoDot,
        badges: [photoBadge],
        cardAct: goFamilyPhoto,
        btns: [
          { label: '📸 Chụp ảnh', pri: true, act: goFamilyPhoto },
          { label: '🏅 Vinh danh', pri: false, act: goMastery },
        ],
      },
    ];
  }

  /* ---------- Mở & Đóng Bản Đồ Khu Phố ---------- */
  function updateAtmoHeader() {
    if (!STATE.el) return;
    const seObj = SEASON_META[STATE.season] || SEASON_META.spring;
    const todObj = TOD_META[currentTod()] || TOD_META.day;
    const pill = STATE.el.querySelector('#tm-atmo-pill');
    if (pill) {
      pill.textContent = seObj.ic + ' ' + seObj.name + ' · ' + todObj.ic + ' ' + todObj.label;
    }
    const skyTag = STATE.el.querySelector('#tm-sky-tag');
    if (skyTag) {
      skyTag.textContent = seObj.ic + ' ' + seObj.vibe;
    }
    const btns = STATE.el.querySelectorAll('.tm-tod-btn');
    for (let i = 0; i < btns.length; i++) {
      const b = btns[i];
      const on = b.getAttribute('data-tod') === STATE.todOverride;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function isTutorialBlocking() {
    const st = getS();
    if (!st || !st.tut || !st.tut.done) return true;
    try { if (typeof stBusy === 'function' && stBusy()) return true; } catch (e) {}
    return false;
  }

  function openTownMap() {
    if (typeof document === 'undefined' || !document.body) return;
    if (STATE.open) {
      closeTownMap();
      return;
    }
    if (isTutorialBlocking()) {
      try {
        if (typeof toast === 'function') toast('Hoàn thành hướng dẫn tân thủ trước khi dạo Khu Phố nhé!', { icon: '🗺️', key: 'town_tut' });
        else if (typeof G.toast === 'function') G.toast('Hoàn thành hướng dẫn tân thủ trước khi dạo Khu Phố nhé!', { icon: '🗺️', key: 'town_tut' });
      } catch (e) {}
      return;
    }
    // Nếu Studio Ảnh đang mở thì đóng gọn trước khi mở Bản đồ
    if (typeof G.closeFamilyPhoto === 'function' && document.getElementById('fphoto-ov')) {
      try { G.closeFamilyPhoto(); } catch (e) {}
    }

    STATE.prevFocus = document.activeElement;
    STATE.season = detectSeason();
    STATE.todOverride = 'auto';
    STATE.t = 0;
    STATE.open = true;

    const seObj = SEASON_META[STATE.season] || SEASON_META.spring;
    const todObj = TOD_META[currentTod()] || TOD_META.day;
    const landmarks = buildLandmarks();

    const ov = document.createElement('div');
    ov.id = 'town-ov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Bản đồ Khu Phố Ngõ Đèn Vàng');
    ov.tabIndex = -1;

    const cardsHtml = landmarks.map(function (lm, idx) {
      const badgesHtml = lm.badges.map(function (b) {
        return '<span class="tm-stat' + (b.cls ? ' ' + b.cls : '') + '">' + escHtml(b.txt) + '</span>';
      }).join('');
      const btnsHtml = lm.btns.map(function (bt, bIdx) {
        return '<button type="button" class="tm-btn' + (bt.pri ? ' pri' : '') + '" data-lm="' + idx + '" data-bt="' + bIdx + '">' + escHtml(bt.label) + '</button>';
      }).join('');
      const dotCls = lm.dot === 'hot' ? ' hot' : lm.dot === 'gold' ? ' gold' : '';
      return (
        '<article class="tm-card" data-lm-card="' + idx + '">' +
          '<div class="tm-card-top">' +
            '<div class="tm-ic" aria-hidden="true">' + lm.ic + '<span class="tm-dot' + dotCls + '"></span></div>' +
            '<div class="tm-meta">' +
              '<h3 class="tm-name">' + escHtml(lm.name) + '</h3>' +
              '<p class="tm-sub">' + escHtml(lm.sub) + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="tm-badge-row">' + badgesHtml + '</div>' +
          '<div class="tm-acts">' + btnsHtml + '</div>' +
        '</article>'
      );
    }).join('');

    ov.innerHTML =
      '<div class="tm-shell">' +
        '<header class="tm-head">' +
          '<div class="tm-head-l">' +
            '<h3 class="tm-title">🗺️ Khu Phố Ngõ Đèn Vàng</h3>' +
            '<span class="tm-atmo" id="tm-atmo-pill">' + escHtml(seObj.ic + ' ' + seObj.name + ' · ' + todObj.ic + ' ' + todObj.label) + '</span>' +
          '</div>' +
          '<div class="tm-head-r">' +
            '<div class="tm-tod-grp" role="group" aria-label="Khung giờ ngắm phố">' +
              '<button type="button" class="tm-tod-btn on" data-tod="auto" title="Theo giờ thực" aria-pressed="true">🕒</button>' +
              '<button type="button" class="tm-tod-btn" data-tod="day" title="Ban ngày" aria-pressed="false">☀️</button>' +
              '<button type="button" class="tm-tod-btn" data-tod="dusk" title="Hoàng hôn" aria-pressed="false">🌇</button>' +
              '<button type="button" class="tm-tod-btn" data-tod="night" title="Đêm đèn vàng" aria-pressed="false">🌙</button>' +
            '</div>' +
            '<button type="button" class="tm-close" id="tm-close-btn" aria-label="Đóng bản đồ">✕ Đóng</button>' +
          '</div>' +
        '</header>' +
        '<div class="tm-body">' +
          '<div class="tm-stage">' +
            '<div class="tm-canvas-wrap" aria-hidden="true">' +
              '<canvas id="tm-canvas" width="920" height="520"></canvas>' +
              '<div class="tm-scrim"></div>' +
            '</div>' +
            '<div class="tm-sky-tag" id="tm-sky-tag">' + escHtml(seObj.ic + ' ' + seObj.vibe) + '</div>' +
            '<div class="tm-grid">' + cardsHtml + '</div>' +
          '</div>' +
        '</div>' +
        '<footer class="tm-foot">' +
          '<span>Chạm vào từng địa danh để di chuyển nhanh trong <b>Ngõ Đèn Vàng</b></span>' +
          '<span>Phím <b>G</b> Khu Phố · <b>P</b> Studio Ảnh · <b>Esc</b> Đóng</span>' +
        '</footer>' +
      '</div>';

    document.body.appendChild(ov);
    if (typeof G.emoEl === 'function') {
      try { G.emoEl(ov); } catch (e) {}
    }
    STATE.el = ov;
    STATE.canvas = ov.querySelector('#tm-canvas');
    STATE.ctx = STATE.canvas && typeof STATE.canvas.getContext === 'function' ? STATE.canvas.getContext('2d') : null;
    STATE.particles = seedParticles(STATE.season, STATE.canvas ? STATE.canvas.width : 920, STATE.canvas ? STATE.canvas.height : 520);

    // Gắn sự kiện click
    ov.addEventListener('click', function (e) {
      if (e.target === ov) {
        closeTownMap();
        return;
      }
      const closeBtn = e.target && typeof e.target.closest === 'function' ? e.target.closest('#tm-close-btn') : null;
      if (closeBtn) {
        closeTownMap();
        return;
      }
      const todBtn = e.target && typeof e.target.closest === 'function' ? e.target.closest('.tm-tod-btn') : null;
      if (todBtn) {
        const mode = todBtn.getAttribute('data-tod') || 'auto';
        STATE.todOverride = mode;
        updateAtmoHeader();
        renderTownCanvas(0);
        playSfx('click');
        return;
      }
      const actBtn = e.target && typeof e.target.closest === 'function' ? e.target.closest('button[data-lm]') : null;
      if (actBtn) {
        const li = Number(actBtn.getAttribute('data-lm'));
        const bi = Number(actBtn.getAttribute('data-bt'));
        const lm = landmarks[li];
        if (lm && lm.btns[bi] && typeof lm.btns[bi].act === 'function') {
          lm.btns[bi].act();
        }
        return;
      }
      const card = e.target && typeof e.target.closest === 'function' ? e.target.closest('[data-lm-card]') : null;
      if (card) {
        const li = Number(card.getAttribute('data-lm-card'));
        const lm = landmarks[li];
        if (lm && typeof lm.cardAct === 'function') {
          lm.cardAct();
        }
      }
    });

    // Bắt phím Escape ở capture phase (bỏ qua nếu .mxd-ov đang mở)
    STATE.keyFn = function (e) {
      if (!STATE.open) return;
      if (typeof document !== 'undefined' && document.querySelector('.mxd-ov')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeTownMap();
        return;
      }
      const tg = e.target;
      const inInput = tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable);
      if (!inInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          e.stopImmediatePropagation();
          goFamilyPhoto();
          return;
        }
        if (e.key && e.key.length === 1 && e.key !== ' ') {
          e.stopImmediatePropagation();
        }
      }
    };
    if (typeof G.addEventListener === 'function') {
      G.addEventListener('keydown', STATE.keyFn, true);
    }

    STATE.resizeFn = function () {
      if (STATE.resizeTimer) clearTimeout(STATE.resizeTimer);
      STATE.resizeTimer = setTimeout(function () {
        STATE.resizeTimer = 0;
        if (STATE.open) syncCanvasSize();
      }, 90);
    };
    if (typeof G.addEventListener === 'function') {
      G.addEventListener('resize', STATE.resizeFn);
    }

    playSfx('click');
    syncCanvasSize();
    startLoop();

    const closeBtnEl = ov.querySelector('#tm-close-btn');
    if (closeBtnEl && typeof closeBtnEl.focus === 'function') {
      try { closeBtnEl.focus(); } catch (e) {}
    }
  }

  function closeTownMap() {
    if (!STATE.open) return;
    STATE.open = false;
    stopLoop();
    if (STATE.keyFn && typeof G.removeEventListener === 'function') {
      G.removeEventListener('keydown', STATE.keyFn, true);
    }
    STATE.keyFn = null;
    if (STATE.resizeFn && typeof G.removeEventListener === 'function') {
      G.removeEventListener('resize', STATE.resizeFn);
    }
    STATE.resizeFn = null;
    if (STATE.el && STATE.el.parentNode) {
      STATE.el.parentNode.removeChild(STATE.el);
    }
    STATE.el = null;
    STATE.canvas = null;
    STATE.ctx = null;
    STATE.particles = [];
    if (STATE.prevFocus && STATE.prevFocus.isConnected && typeof STATE.prevFocus.focus === 'function') {
      try { STATE.prevFocus.focus(); } catch (e) {}
    }
    STATE.prevFocus = null;
  }

  /* ---------- Chèn nút #mxd-town vào đầu #mxdock & #mxu-town vào #mxutil ---------- */
  function syncTownButtons() {
    if (typeof document === 'undefined') return;
    const locked = isTutorialBlocking();
    const hot = !locked && hasAnyTownAlert();

    const dock = document.getElementById('mxdock');
    if (dock) {
      let btn = document.getElementById('mxd-town');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'mxd-town';
        btn.className = 'mxd-town';
        btn.title = 'Bản đồ Khu Phố Ngõ Đèn Vàng (Phím G)';
        btn.setAttribute('aria-label', 'Bản đồ Khu Phố Ngõ Đèn Vàng');
        btn.addEventListener('click', function () { openTownMap(); });
        dock.insertBefore(btn, dock.firstChild || null);
      } else if (btn.parentNode === dock && dock.firstChild !== btn) {
        dock.insertBefore(btn, dock.firstChild);
      }
      btn.hidden = locked;
      const html = hot
        ? '🗺️ Khu Phố <span class="mxd-tdot" aria-hidden="true"></span>'
        : '🗺️ Khu Phố';
      if (btn._mxtmHtml !== html) {
        btn._mxtmHtml = html;
        btn.innerHTML = html;
        if (typeof G.emoEl === 'function') {
          try { G.emoEl(btn); } catch (e) {}
        }
      }
    }

    const util = document.getElementById('mxutil');
    if (util) {
      let ub = document.getElementById('mxu-town');
      if (!ub) {
        ub = document.createElement('button');
        ub.type = 'button';
        ub.id = 'mxu-town';
        ub.title = 'Bản đồ Khu Phố (G)';
        ub.setAttribute('aria-label', 'Bản đồ Khu Phố');
        ub.addEventListener('click', function () { openTownMap(); });
        util.insertBefore(ub, util.firstChild || null);
      }
      ub.hidden = locked;
      const uHtml = hot ? '🗺️<span class="mxd-tdot" aria-hidden="true"></span>' : '🗺️';
      if (ub._mxtmHtml !== uHtml) {
        ub._mxtmHtml = uHtml;
        ub.innerHTML = uHtml;
      }
    }
  }

  function installHooks() {
    if (typeof G.shellSyncHomeBars === 'function' && !G.shellSyncHomeBars._mxtmWrapped) {
      const origSync = G.shellSyncHomeBars;
      const wrappedSync = function () {
        const res = origSync.apply(this, arguments);
        try { syncTownButtons(); } catch (e) {}
        return res;
      };
      wrappedSync._mxtmWrapped = true;
      G.shellSyncHomeBars = wrappedSync;
    }

    if (typeof G.shellMountRailExtras === 'function' && !G.shellMountRailExtras._mxtmWrapped) {
      const origMount = G.shellMountRailExtras;
      const wrappedMount = function () {
        const res = origMount.apply(this, arguments);
        try { syncTownButtons(); } catch (e) {}
        return res;
      };
      wrappedMount._mxtmWrapped = true;
      G.shellMountRailExtras = wrappedMount;
    }

    syncTownButtons();
  }

  if (typeof document !== 'undefined') {
    installHooks();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', installHooks);
    }
    document.addEventListener('keydown', function (e) {
      if (STATE.open) return;
      if (e.key !== 'g' && e.key !== 'G') return;
      if (!canOpenHotkey(e)) return;
      e.preventDefault();
      openTownMap();
    });
  }

  G._mxH = { getS, getNow, escHtml, getWxNow, getMasterySummary, detectSeason, canOpenHotkey };
  G.openTownMap = openTownMap;
  G.closeTownMap = closeTownMap;
})();
