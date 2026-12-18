(function () {
  'use strict';

  /* ============ STUDIO ẢNH KỶ NIỆM GIA ĐÌNH (v1.2.20) ============
     - Overlay #fphoto-ov (z-index: 35) dựng khung ảnh gia đình HD 1200×720 trên Canvas2D.
     - 4 Phông nền 4 mùa vẽ minh họa chi tiết + 3 Kiểu khung ảnh (Gỗ Đèn Vàng / Polaroid / Bưu Thiếp Hoàng Kim).
     - Đội hình tối đa 6 bé mèo từ getS().cats (tự bổ sung Xoài, Mun, Mây, Nghệ, Bác Mướp, Khói khi ít mèo).
     - Lời đề ảnh tối đa 48 ký tự (sanitize chặt, chỉ vẽ qua fillText, tuyệt đối không gắn innerHTML).
     - Xuất file MeoXu-KyNiem-YYYYMMDD.png kèm chớp trắng 0.35s, âm thanh story_chime/ok và toast.
     - Phím tắt P qua uxCanHotkey(e); bắt Escape ở capture phase; không thêm field mới vào S.
     - Xuất công khai: window.openFamilyPhoto, window.closeFamilyPhoto. */

  const G = typeof window !== 'undefined' ? window : globalThis;
  const CW = 1200;
  const CH = 720;
  const MAX_CAPTION = 48;
  const VN_OFFSET_MS = 7 * 3600000;

  const BACKDROPS = [
    { id: 'spring', ic: '🌸', name: 'Xuân Hoa Anh Đào' },
    { id: 'summer', ic: '🏮', name: 'Hạ Đêm Đèn Lồng' },
    { id: 'autumn', ic: '🌕', name: 'Thu Trăng Ngõ Đèn Vàng' },
    { id: 'winter', ic: '❄️', name: 'Đông Đêm Tuyết Đầu Tiên' },
  ];

  const FRAMES = [
    { id: 'wood', ic: '🪵', name: 'Gỗ Đèn Vàng' },
    { id: 'polaroid', ic: '📷', name: 'Polaroid Kỷ Niệm' },
    { id: 'gold', ic: '✨', name: 'Bưu Thiếp Hoàng Kim' },
  ];

  const CAPTIONS = [
    'Ngõ Đèn Vàng — Mái ấm của đàn mèo',
    'Cả nhà sum vầy dưới ngọn đèn vàng',
    'Kỷ niệm ngọt ngào cùng các bé mèo',
    'Bốn mùa bình yên bên ngôi nhà của bà',
  ];

  const STORY_CAST_FALLBACK = [
    { name: 'Xoài', star: 5, c1: '#e09a46', c2: '#9a541a', c3: '#fff5e4', pat: 'tabby', w: 1, eye: '#4ba856', eye2: null, ear: '', scarf: '#d6483b' },
    { name: 'Mun', star: 4, c1: '#302b3a', c2: '#1d1924', c3: null, pat: 'solid', w: 0, eye: '#f4c642', eye2: null, ear: '', scarf: null },
    { name: 'Mây', star: 4, c1: '#f8f5ef', c2: '#e1e7f0', c3: null, pat: 'solid', w: 0, eye: '#59a6e0', eye2: null, ear: '', scarf: null },
    { name: 'Nghệ', star: 4, c1: '#f09638', c2: '#b85a14', c3: '#fff3df', pat: 'tabby', w: 1, eye: '#e89d26', eye2: null, ear: '', scarf: null },
    { name: 'Bác Mướp', star: 5, c1: '#a6825b', c2: '#5c4128', c3: '#f7eee0', pat: 'tabby', w: 1, eye: '#5d9e58', eye2: null, ear: '', scarf: '#7c5333' },
    { name: 'Khói', star: 4, c1: '#8091ab', c2: '#54647c', c3: null, pat: 'solid', w: 0, eye: '#52b878', eye2: null, ear: '', scarf: null },
  ];

  const STATE = {
    open: false,
    el: null,
    canvas: null,
    ctx: null,
    backdrop: 'spring',
    frame: 'wood',
    caption: CAPTIONS[0],
    shuffleSeed: 0,
    flashTimer: 0,
    keyFn: null,
    prevFocus: null,
  };

  /* ---------- Truy cập an toàn biến lexical ES6 & hàm game ---------- */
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

  function getWxNow() {
    try { if (typeof wxNow === 'function') return wxNow(); } catch (e) {}
    try { if (typeof G.wxNow === 'function') return G.wxNow(); } catch (e) {}
    return null;
  }

  function getMasterySummary() {
    try { if (typeof masterySummary === 'function') return masterySummary(); } catch (e) {}
    try { if (typeof G.masterySummary === 'function') return G.masterySummary(); } catch (e) {}
    return null;
  }

  function getBreedsMap() {
    try { if (typeof SP !== 'undefined' && SP && typeof SP === 'object') return SP; } catch (e) {}
    if (G.SP && typeof G.SP === 'object') return G.SP;
    const map = {};
    let list = null;
    try { if (typeof BREEDS !== 'undefined' && Array.isArray(BREEDS)) list = BREEDS; } catch (e) {}
    if (!list && Array.isArray(G.BREEDS)) list = G.BREEDS;
    if (!list) {
      try { if (typeof CATS !== 'undefined' && Array.isArray(CATS)) list = CATS; } catch (e) {}
      if (!list && Array.isArray(G.CATS)) list = G.CATS;
    }
    if (list) {
      for (let i = 0; i < list.length; i++) {
        if (list[i] && list[i].id) map[list[i].id] = list[i];
      }
    }
    return map;
  }

  function getCoatsMap() {
    try { if (typeof ALLCOAT !== 'undefined' && ALLCOAT && typeof ALLCOAT === 'object') return ALLCOAT; } catch (e) {}
    if (G.ALLCOAT && typeof G.ALLCOAT === 'object') return G.ALLCOAT;
    try { if (typeof COATS !== 'undefined' && COATS && typeof COATS === 'object') return COATS; } catch (e) {}
    if (G.COATS && typeof G.COATS === 'object') return G.COATS;
    return {};
  }

  function playShutterSfx() {
    let hasChime = false;
    try { if (typeof SFX_V !== 'undefined' && SFX_V && SFX_V.story_chime) hasChime = true; } catch (e) {}
    if (!hasChime && G.SFX_V && G.SFX_V.story_chime) hasChime = true;
    const key = hasChime ? 'story_chime' : 'ok';
    try { if (typeof sfx === 'function') { sfx(key); return; } } catch (e) {}
    try { if (typeof G.sfx === 'function') { G.sfx(key); return; } } catch (e) {}
  }

  function playClickSfx() {
    try { if (typeof sfx === 'function') { sfx('click'); return; } } catch (e) {}
    try { if (typeof G.sfx === 'function') { G.sfx('click'); return; } } catch (e) {}
  }

  function showToast(msg, opts) {
    try { if (typeof toast === 'function') { toast(msg, opts); return; } } catch (e) {}
    try { if (typeof G.toast === 'function') { G.toast(msg, opts); return; } } catch (e) {}
  }

  function canOpenHotkey(e) {
    if (typeof document !== 'undefined') {
      if (document.getElementById('fphoto-ov') || document.getElementById('town-ov')) return false;
    }
    try { if (typeof uxCanHotkey === 'function') return !!uxCanHotkey(e); } catch (err) {}
    try { if (typeof G.uxCanHotkey === 'function') return !!G.uxCanHotkey(e); } catch (err) {}
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return false;
    const tg = e.target;
    if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable)) return false;
    const st = getS();
    return !!(st && st.tut && st.tut.done);
  }

  function detectSeason() {
    const wx = getWxNow();
    const sid = wx && wx.season && wx.season.id;
    if (sid === 'spring' || sid === 'summer' || sid === 'autumn' || sid === 'winter') return sid;
    const m = new Date(getNow()).getMonth();
    if (m <= 2) return 'spring';
    if (m <= 5) return 'summer';
    if (m <= 8) return 'autumn';
    return 'winter';
  }

  function sanitizeCaption(raw) {
    const s = String(raw == null ? '' : raw)
      .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return s.slice(0, MAX_CAPTION);
  }

  function formatVnDate(ts) {
    const d = new Date(ts + VN_OFFSET_MS);
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const yyyy = String(d.getUTCFullYear());
    return {
      display: dd + '/' + mm + '/' + yyyy,
      fileTag: yyyy + mm + dd,
    };
  }

  function safeColor(v, fb) {
    if (typeof v === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(v.trim())) return v.trim();
    return fb;
  }

  function safeR(r) {
    return Number.isFinite(r) && r > 0.1 ? r : 0.1;
  }

  /* ---------- Dựng đội hình 6 bé mèo lên ảnh ---------- */
  function normalizeRealCat(c, spMap, coatMap, idx) {
    const sp = c && c.sp && spMap[c.sp] ? spMap[c.sp] : null;
    const coat = c && c.coat && coatMap[c.coat] ? coatMap[c.coat] : null;
    const fb = STORY_CAST_FALLBACK[idx % STORY_CAST_FALLBACK.length];
    const c1 = safeColor((coat && coat.c) || (sp && sp.c) || (c && c.color), fb.c1);
    const c2 = safeColor((coat && coat.c2) || (sp && sp.c2), c1);
    const c3 = safeColor((coat && coat.c3) || (sp && sp.c3), null);
    const pat = (coat && coat.pat) || (sp && sp.pat) || 'solid';
    const w = (coat && coat.w != null ? coat.w : sp && sp.w) || 0;
    const eye = safeColor((coat && coat.eye) || (sp && sp.eye), fb.eye);
    const eye2 = safeColor((coat && coat.eye2) || (sp && sp.eye2), null);
    const ear = (sp && sp.ear) || '';
    const rawName = (c && c.name) || (sp && sp.n) || fb.name;
    const cleanName = sanitizeCaption(rawName).slice(0, 14) || fb.name;
    const star = Math.max(1, Math.min(5, Math.floor(Number(c && c.star) || Number(sp && sp.r) || 1)));
    return {
      name: cleanName,
      star: star,
      c1: c1,
      c2: c2,
      c3: c3,
      pat: pat,
      w: w,
      eye: eye,
      eye2: eye2,
      ear: ear,
      scarf: star >= 5 ? '#d9483b' : null,
      isReal: true,
    };
  }

  function buildPhotoRoster() {
    const st = getS();
    const spMap = getBreedsMap();
    const coatMap = getCoatsMap();
    const cats = st && Array.isArray(st.cats) ? st.cats.slice() : [];

    // Ưu tiên sao cao & tên đẹp; xoay nhẹ theo shuffleSeed khi người chơi có > 6 bé
    cats.sort(function (a, b) {
      const sa = Number(a && a.star) || 1;
      const sb = Number(b && b.star) || 1;
      if (sb !== sa) return sb - sa;
      return (Number(a && a.uid) || 0) - (Number(b && b.uid) || 0);
    });

    const out = [];
    const usedNames = new Set();

    if (cats.length > 0) {
      const start = cats.length > 6 ? (STATE.shuffleSeed * 2) % cats.length : 0;
      const pickN = Math.min(6, cats.length);
      for (let i = 0; i < pickN; i++) {
        const raw = cats[(start + i) % cats.length];
        if (!raw) continue;
        const norm = normalizeRealCat(raw, spMap, coatMap, i);
        out.push(norm);
        usedNames.add(norm.name.toLowerCase());
      }
    }

    // Tự ghép thêm dàn nhân vật cốt truyện nếu nhà có ít hơn 6 bé mèo
    for (let i = 0; i < STORY_CAST_FALLBACK.length && out.length < 6; i++) {
      const fb = STORY_CAST_FALLBACK[i];
      if (usedNames.has(fb.name.toLowerCase())) continue;
      out.push(Object.assign({ isReal: false }, fb));
      usedNames.add(fb.name.toLowerCase());
    }

    while (out.length < 6) {
      const fb = STORY_CAST_FALLBACK[out.length % STORY_CAST_FALLBACK.length];
      out.push(Object.assign({ isReal: false }, fb));
    }

    return {
      roster: out,
      realCount: cats.length,
      shownReal: out.filter(function (x) { return x.isReal; }).length,
    };
  }

  /* ---------- Tiện ích vẽ Canvas2D ---------- */
  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  /* ---------- 4 Phông nền 4 mùa vẽ minh họa chi tiết ---------- */
  function drawBackdropSpring(ctx, x, y, w, h) {
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, '#f9d4db');
    sky.addColorStop(0.36, '#fce9dd');
    sky.addColorStop(0.68, '#f7e5c3');
    sky.addColorStop(1, '#d8b489');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Ánh nắng sớm dịu
    const sun = ctx.createRadialGradient(x + w * 0.5, y + h * 0.28, 12, x + w * 0.5, y + h * 0.28, safeR(w * 0.38));
    sun.addColorStop(0, 'rgba(255, 250, 224, 0.78)');
    sun.addColorStop(0.55, 'rgba(255, 222, 186, 0.24)');
    sun.addColorStop(1, 'rgba(255, 222, 186, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(x, y, w, h);

    // Mái nhà ngói ấm & tường vườn phía sau
    const wallY = y + h * 0.44;
    ctx.fillStyle = '#efe0c4';
    ctx.fillRect(x, wallY + 46, w, h * 0.34);

    // Dãy mái ngói đỏ ấm
    const roofs = [
      { rx: 0.02, rw: 0.32, rh: 72 },
      { rx: 0.3, rw: 0.4, rh: 88 },
      { rx: 0.66, rw: 0.36, rh: 74 },
    ];
    for (let i = 0; i < roofs.length; i++) {
      const rf = roofs[i];
      const rx = x + w * rf.rx;
      const rw = w * rf.rw;
      ctx.fillStyle = i === 1 ? '#b2523a' : '#c06247';
      ctx.beginPath();
      ctx.moveTo(rx - 14, wallY + 50);
      ctx.lineTo(rx + rw * 0.5, wallY + 50 - rf.rh);
      ctx.lineTo(rx + rw + 14, wallY + 50);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8b3a26';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Sàn hiên gỗ ấm áp
    const floorY = y + h * 0.7;
    const fg = ctx.createLinearGradient(x, floorY, x, y + h);
    fg.addColorStop(0, '#c89763');
    fg.addColorStop(1, '#996b42');
    ctx.fillStyle = fg;
    ctx.fillRect(x, floorY, w, y + h - floorY);
    ctx.strokeStyle = 'rgba(72, 42, 20, 0.26)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 5; i++) {
      const ly = floorY + (y + h - floorY) * (i / 6);
      ctx.beginPath();
      ctx.moveTo(x, ly);
      ctx.lineTo(x + w, ly);
      ctx.stroke();
    }

    // Cành hoa anh đào rực rỡ uốn hai bên
    function drawBranch(startX, startY, dir) {
      ctx.save();
      ctx.strokeStyle = '#5c3b2c';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(startX + dir * 165, startY + 26, startX + dir * 320, startY + 95);
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(startX + dir * 130, startY + 34);
      ctx.quadraticCurveTo(startX + dir * 185, startY + 86, startX + dir * 238, startY + 124);
      ctx.stroke();

      const clusters = [
        [85, 16, 26], [150, 34, 30], [218, 56, 28], [285, 86, 24],
        [185, 88, 22], [242, 118, 20], [115, 52, 22],
      ];
      for (let i = 0; i < clusters.length; i++) {
        const cx = startX + dir * clusters[i][0];
        const cy = startY + clusters[i][1];
        const cr = clusters[i][2];
        for (let k = 0; k < 5; k++) {
          const ang = (k / 5) * Math.PI * 2 + i * 0.4;
          ctx.fillStyle = k % 2 === 0 ? '#f8a8c2' : '#ffd5e3';
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * cr * 0.42, cy + Math.sin(ang) * cr * 0.42, cr * 0.46, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.arc(cx, cy, cr * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawBranch(x - 10, y + 36, 1);
    drawBranch(x + w + 10, y + 44, -1);

    // Cánh hoa đào bay nhẹ
    for (let i = 0; i < 36; i++) {
      const px = x + ((i * 97 + 41) % 1000) / 1000 * w;
      const py = y + ((i * 61 + 29) % 720) / 720 * h;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((i * 0.9) % (Math.PI * 2));
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 198, 218, 0.88)' : 'rgba(255, 236, 244, 0.92)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBackdropSummer(ctx, x, y, w, h) {
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, '#101d3b');
    sky.addColorStop(0.45, '#1e355e');
    sky.addColorStop(0.62, '#3a4e73');
    sky.addColorStop(1, '#1d2433');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Bầu trời sao bến cảng
    for (let i = 0; i < 65; i++) {
      const sx = x + ((i * 113 + 19) % 1000) / 1000 * w;
      const sy = y + ((i * 47 + 13) % 440) / 1000 * h;
      ctx.fillStyle = i % 4 === 0 ? 'rgba(255, 242, 186, 0.92)' : 'rgba(232, 242, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(sx, sy, i % 7 === 0 ? 2.2 : 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mặt nước bến cảng phản chiếu đèn lồng
    const waterY = y + h * 0.5;
    const wg = ctx.createLinearGradient(x, waterY, x, y + h * 0.72);
    wg.addColorStop(0, '#182b4d');
    wg.addColorStop(1, '#122038');
    ctx.fillStyle = wg;
    ctx.fillRect(x, waterY, w, h * 0.24);

    // Bóng đèn lồng soi mặt nước
    for (let i = 0; i < 9; i++) {
      const rx = x + w * (0.1 + i * 0.1);
      for (let r = 0; r < 5; r++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 198, 92, 0.22)' : 'rgba(242, 104, 82, 0.2)';
        ctx.beginPath();
        ctx.ellipse(rx + (r % 2 === 0 ? -5 : 5), waterY + 18 + r * 18, 22 - r * 2.5, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Sàn gỗ bến cảng ấm áp
    const deckY = y + h * 0.69;
    const dg = ctx.createLinearGradient(x, deckY, x, y + h);
    dg.addColorStop(0, '#6b4a33');
    dg.addColorStop(1, '#422c1f');
    ctx.fillStyle = dg;
    ctx.fillRect(x, deckY, w, y + h - deckY);

    // Dây đèn lồng đỏ - vàng treo thành vòng cung
    ctx.strokeStyle = 'rgba(255, 224, 158, 0.55)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 66);
    ctx.quadraticCurveTo(x + w * 0.5, y + 148, x + w + 10, y + 66);
    ctx.stroke();

    for (let i = 1; i <= 9; i++) {
      const u = i / 10;
      const lx = x + w * u;
      const ly = (1 - u) * (1 - u) * (y + 66) + 2 * (1 - u) * u * (y + 148) + u * u * (y + 66);
      const gl = ctx.createRadialGradient(lx, ly + 22, 4, lx, ly + 22, 62);
      gl.addColorStop(0, i % 2 === 0 ? 'rgba(255, 214, 114, 0.68)' : 'rgba(255, 134, 96, 0.58)');
      gl.addColorStop(1, 'rgba(255, 180, 90, 0)');
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(lx, ly + 22, 62, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = i % 2 === 0 ? '#f4b942' : '#e24c3b';
      ctx.beginPath();
      ctx.ellipse(lx, ly + 22, 16, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5c2a12';
      ctx.fillRect(lx - 8, ly + 1, 16, 5);
      ctx.fillRect(lx - 7, ly + 40, 14, 4);
      // Tua rua đèn lồng
      ctx.strokeStyle = '#ffd56a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx, ly + 44);
      ctx.lineTo(lx, ly + 58);
      ctx.stroke();
    }

    // Đom đóm bay ấm áp
    for (let i = 0; i < 20; i++) {
      const fx = x + ((i * 89 + 55) % 940 + 30) / 1000 * w;
      const fy = y + ((i * 71 + 190) % 520 + 180) / 1000 * h;
      const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 12);
      fg.addColorStop(0, 'rgba(246, 255, 152, 0.92)');
      fg.addColorStop(1, 'rgba(196, 240, 96, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBackdropAutumn(ctx, x, y, w, h) {
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, '#1d1b36');
    sky.addColorStop(0.36, '#4c324a');
    sky.addColorStop(0.64, '#a65c42');
    sky.addColorStop(1, '#583424');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Trăng rằm to sáng rực rỡ
    const mx = x + w * 0.5;
    const my = y + h * 0.3;
    const mh = ctx.createRadialGradient(mx, my, 24, mx, my, safeR(h * 0.38));
    mh.addColorStop(0, 'rgba(255, 244, 198, 0.85)');
    mh.addColorStop(0.45, 'rgba(255, 202, 118, 0.28)');
    mh.addColorStop(1, 'rgba(255, 186, 102, 0)');
    ctx.fillStyle = mh;
    ctx.beginPath();
    ctx.arc(mx, my, safeR(h * 0.38), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff2c2';
    ctx.beginPath();
    ctx.arc(mx, my, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(222, 188, 122, 0.28)';
    ctx.beginPath();
    ctx.arc(mx - 22, my - 12, 18, 0, Math.PI * 2);
    ctx.arc(mx + 26, my + 16, 14, 0, Math.PI * 2);
    ctx.arc(mx + 8, my - 28, 10, 0, Math.PI * 2);
    ctx.fill();

    // Hàng cây lá phong hai bên con ngõ
    const maples = [
      [x + w * 0.08, y + h * 0.52, 86, '#c84b2c'],
      [x + w * 0.2, y + h * 0.56, 72, '#df7930'],
      [x + w * 0.8, y + h * 0.56, 74, '#df7930'],
      [x + w * 0.92, y + h * 0.52, 88, '#b83c26'],
    ];
    for (let i = 0; i < maples.length; i++) {
      const mp = maples[i];
      ctx.fillStyle = '#3c2119';
      ctx.fillRect(mp[0] - 9, mp[1], 18, h * 0.24);
      ctx.fillStyle = mp[3];
      ctx.beginPath();
      ctx.arc(mp[0], mp[1] - 12, mp[2], 0, Math.PI * 2);
      ctx.arc(mp[0] - 34, mp[1] + 18, mp[2] * 0.68, 0, Math.PI * 2);
      ctx.arc(mp[0] + 34, mp[1] + 18, mp[2] * 0.68, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sân đá cuội Ngõ Đèn Vàng
    const floorY = y + h * 0.7;
    const fg = ctx.createLinearGradient(x, floorY, x, y + h);
    fg.addColorStop(0, '#7c553b');
    fg.addColorStop(1, '#4c3222');
    ctx.fillStyle = fg;
    ctx.fillRect(x, floorY, w, y + h - floorY);

    // Ngọn đèn vàng cổ điển giữa con ngõ
    const lx = x + w * 0.14;
    const ly = y + h * 0.42;
    ctx.strokeStyle = '#251a18';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(lx, y + h * 0.75);
    ctx.lineTo(lx, ly);
    ctx.lineTo(lx + 38, ly);
    ctx.stroke();

    const lg = ctx.createRadialGradient(lx + 38, ly + 14, 4, lx + 38, ly + 14, 150);
    lg.addColorStop(0, 'rgba(255, 232, 138, 0.88)');
    lg.addColorStop(0.42, 'rgba(255, 190, 82, 0.28)');
    lg.addColorStop(1, 'rgba(255, 180, 74, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx + 38, ly + 14, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff4c4';
    ctx.beginPath();
    ctx.arc(lx + 38, ly + 14, 12, 0, Math.PI * 2);
    ctx.fill();

    // Lá phong rơi
    for (let i = 0; i < 28; i++) {
      const px = x + ((i * 83 + 27) % 1000) / 1000 * w;
      const py = y + ((i * 67 + 49) % 760) / 1000 * h;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(i * 0.7);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(232, 108, 46, 0.9)' : 'rgba(245, 168, 56, 0.86)';
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(6, 0);
      ctx.lineTo(0, 8);
      ctx.lineTo(-6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBackdropWinter(ctx, x, y, w, h) {
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, '#132038');
    sky.addColorStop(0.45, '#243a5e');
    sky.addColorStop(0.75, '#466185');
    sky.addColorStop(1, '#31445c');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Mặt tường gỗ nhà ấm áp với 2 khung cửa sổ vàng rực
    const houseY = y + h * 0.24;
    ctx.fillStyle = '#33292c';
    ctx.fillRect(x + w * 0.14, houseY, w * 0.72, h * 0.48);

    const winXs = [x + w * 0.24, x + w * 0.62];
    for (let i = 0; i < winXs.length; i++) {
      const wx = winXs[i];
      const wy = houseY + 46;
      const ww = w * 0.15;
      const wh = h * 0.24;
      const wg = ctx.createRadialGradient(wx + ww * 0.5, wy + wh * 0.5, 12, wx + ww * 0.5, wy + wh * 0.5, 150);
      wg.addColorStop(0, 'rgba(255, 224, 134, 0.68)');
      wg.addColorStop(1, 'rgba(255, 198, 92, 0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(wx + ww * 0.5, wy + wh * 0.5, 150, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffe399';
      ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeStyle = '#5c3b28';
      ctx.lineWidth = 6;
      ctx.strokeRect(wx, wy, ww, wh);
      ctx.beginPath();
      ctx.moveTo(wx + ww * 0.5, wy);
      ctx.lineTo(wx + ww * 0.5, wy + wh);
      ctx.moveTo(wx, wy + wh * 0.5);
      ctx.lineTo(wx + ww, wy + wh * 0.5);
      ctx.stroke();
    }

    // Cây thông nhỏ & chuông vàng bên phải
    const tx = x + w * 0.89;
    const ty = y + h * 0.68;
    ctx.fillStyle = '#4c3222';
    ctx.fillRect(tx - 10, ty - 28, 20, 32);
    const tiers = [
      [ty - 24, 62, 60],
      [ty - 64, 50, 56],
      [ty - 102, 38, 52],
    ];
    for (let i = 0; i < tiers.length; i++) {
      const tr = tiers[i];
      ctx.fillStyle = '#265c47';
      ctx.beginPath();
      ctx.moveTo(tx, tr[0] - tr[2]);
      ctx.lineTo(tx - tr[1], tr[0]);
      ctx.lineTo(tx + tr[1], tr[0]);
      ctx.closePath();
      ctx.fill();
    }
    // Ngôi sao & chuông vàng
    ctx.fillStyle = '#ffd966';
    ctx.beginPath();
    ctx.arc(tx, ty - 156, 11, 0, Math.PI * 2);
    ctx.fill();
    const bells = [[-22, -40], [20, -48], [-14, -82], [16, -88], [0, -116]];
    for (let i = 0; i < bells.length; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#ffd85c' : '#ee6352';
      ctx.beginPath();
      ctx.arc(tx + bells[i][0], ty + bells[i][1], 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Thềm tuyết trắng êm & thảm len ấm dưới chân đàn mèo
    const floorY = y + h * 0.7;
    const sg = ctx.createLinearGradient(x, floorY, x, y + h);
    sg.addColorStop(0, '#dde7f2');
    sg.addColorStop(1, '#b9cbe0');
    ctx.fillStyle = sg;
    ctx.fillRect(x, floorY, w, y + h - floorY);

    ctx.fillStyle = '#8b3e33';
    roundRectPath(ctx, x + w * 0.08, floorY + 18, w * 0.84, h * 0.2, 22);
    ctx.fill();
    ctx.strokeStyle = '#f2c46d';
    ctx.lineWidth = 3;
    roundRectPath(ctx, x + w * 0.09, floorY + 24, w * 0.82, h * 0.2 - 12, 16);
    ctx.stroke();

    // Tuyết rơi dịu
    for (let i = 0; i < 55; i++) {
      const sx = x + ((i * 79 + 31) % 1000) / 1000 * w;
      const sy = y + ((i * 53 + 17) % 1000) / 1000 * h;
      ctx.fillStyle = 'rgba(248, 252, 255, 0.86)';
      ctx.beginPath();
      ctx.arc(sx, sy, i % 4 === 0 ? 3.5 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTopGoldenLanternGlow(ctx, x, y, w, h) {
    const cx = x + w * 0.5;
    const ly = y + 32;
    const glow = ctx.createRadialGradient(cx, ly + 10, 8, cx, ly + 10, safeR(w * 0.42));
    glow.addColorStop(0, 'rgba(255, 232, 152, 0.44)');
    glow.addColorStop(0.5, 'rgba(255, 198, 96, 0.14)');
    glow.addColorStop(1, 'rgba(255, 198, 96, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h * 0.72);
  }

  /* ---------- Vẽ từng bé mèo dễ thương trên Canvas2D ---------- */
  function drawPhotoCat(ctx, cat, cx, baseY, scale) {
    const sc = Number.isFinite(scale) && scale > 0.2 ? scale : 1;
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(sc, sc);

    // Bóng mềm dưới chân bé mèo
    ctx.fillStyle = 'rgba(26, 15, 10, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 48, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Đuôi cong duyên dáng
    ctx.strokeStyle = cat.c1;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(28, -14);
    ctx.bezierCurveTo(60, -24, 62, -62, 42, -74);
    ctx.stroke();
    if (cat.pat === 'tabby' || cat.pat === 'tiger') {
      ctx.strokeStyle = cat.c2;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(49, -46);
      ctx.lineTo(56, -42);
      ctx.moveTo(46, -62);
      ctx.lineTo(54, -58);
      ctx.stroke();
    }

    // Thân mèo tròn ấm áp
    ctx.fillStyle = cat.c1;
    ctx.beginPath();
    ctx.ellipse(0, -34, 40, 44, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hoa văn lông trên thân
    if (cat.pat === 'calico' || cat.pat === 'tortie') {
      ctx.fillStyle = cat.c2;
      ctx.beginPath();
      ctx.arc(-18, -32, 16, 0, Math.PI * 2);
      ctx.fill();
      if (cat.c3) {
        ctx.fillStyle = cat.c3;
        ctx.beginPath();
        ctx.arc(17, -24, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cat.pat === 'cow' || cat.pat === 'van') {
      ctx.fillStyle = cat.c2;
      ctx.beginPath();
      ctx.ellipse(16, -34, 15, 18, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (cat.pat === 'spot') {
      ctx.fillStyle = cat.c2;
      const dots = [[-18, -38, 6], [16, -40, 5.5], [-10, -20, 5], [14, -20, 6]];
      for (let i = 0; i < dots.length; i++) {
        ctx.beginPath();
        ctx.arc(dots[i][0], dots[i][1], dots[i][2], 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cat.pat === 'tabby' || cat.pat === 'tiger') {
      ctx.strokeStyle = cat.c2;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (let s = -1; s <= 1; s++) {
        ctx.beginPath();
        ctx.moveTo(-34, -36 + s * 11);
        ctx.lineTo(-18, -34 + s * 11);
        ctx.moveTo(34, -36 + s * 11);
        ctx.lineTo(18, -34 + s * 11);
        ctx.stroke();
      }
    }

    // Yếm ngực trắng
    if (cat.w > 0 || cat.pat === 'tux') {
      ctx.fillStyle = '#fff9f0';
      ctx.beginPath();
      ctx.ellipse(0, -24, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Khăn cổ xinh xắn cho dàn nhân vật đặc biệt / 5 sao
    if (cat.scarf) {
      ctx.fillStyle = cat.scarf;
      roundRectPath(ctx, -26, -64, 52, 12, 6);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, -54);
      ctx.lineTo(22, -40);
      ctx.lineTo(10, -37);
      ctx.closePath();
      ctx.fill();
    }

    // Hai bàn chân gọn gàng
    const pawCol = (cat.w > 0 || cat.pat === 'tux') ? '#fff9f0' : (cat.pat === 'point' ? cat.c2 : cat.c1);
    ctx.fillStyle = pawCol;
    ctx.beginPath();
    ctx.ellipse(-16, 2, 13, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(16, 2, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(42, 24, 14, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Tai mèo
    const earCol = cat.pat === 'point' ? cat.c2 : cat.c1;
    ctx.fillStyle = earCol;
    if (cat.ear === 'fold') {
      ctx.beginPath();
      ctx.ellipse(-28, -116, 14, 10, -0.5, 0, Math.PI * 2);
      ctx.ellipse(28, -116, 14, 10, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const earH = cat.ear === 'big' ? 148 : 138;
      ctx.beginPath();
      ctx.moveTo(-34, -104);
      ctx.lineTo(-30, -earH);
      ctx.lineTo(-8, -118);
      ctx.closePath();
      ctx.moveTo(34, -104);
      ctx.lineTo(30, -earH);
      ctx.lineTo(8, -118);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f4a9b6';
      ctx.beginPath();
      ctx.moveTo(-29, -107);
      ctx.lineTo(-27, -(earH - 11));
      ctx.lineTo(-14, -118);
      ctx.closePath();
      ctx.moveTo(29, -107);
      ctx.lineTo(27, -(earH - 11));
      ctx.lineTo(14, -118);
      ctx.closePath();
      ctx.fill();
    }

    // Đầu mèo tròn mũm mĩm
    ctx.fillStyle = cat.c1;
    ctx.beginPath();
    ctx.ellipse(0, -92, 38, 33, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mảng màu mặt (Tam thể / Xiêm / Mướp)
    if (cat.pat === 'point') {
      ctx.fillStyle = cat.c2;
      ctx.beginPath();
      ctx.ellipse(0, -87, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (cat.pat === 'calico') {
      ctx.fillStyle = cat.c2;
      ctx.beginPath();
      ctx.arc(-18, -106, 13, 0, Math.PI * 2);
      ctx.fill();
      if (cat.c3) {
        ctx.fillStyle = cat.c3;
        ctx.beginPath();
        ctx.arc(20, -104, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cat.pat === 'tabby' || cat.pat === 'tiger') {
      ctx.strokeStyle = cat.c2;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, -118);
      ctx.lineTo(-4, -108);
      ctx.moveTo(0, -120);
      ctx.lineTo(0, -107);
      ctx.moveTo(7, -118);
      ctx.lineTo(4, -108);
      ctx.stroke();
    }

    // Viền đầu nhẹ tạo độ nổi storybook
    ctx.strokeStyle = 'rgba(42, 24, 14, 0.34)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -92, 38, 33, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Đôi mắt long lanh (hỗ trợ dị sắc 2 màu mắt!)
    const leftEye = cat.eye || '#4ba856';
    const rightEye = cat.eye2 || leftEye;
    const eyePos = [[-14, -93, leftEye], [14, -93, rightEye]];
    for (let i = 0; i < eyePos.length; i++) {
      const ex = eyePos[i][0];
      const ey = eyePos[i][1];
      ctx.fillStyle = eyePos[i][2];
      ctx.beginPath();
      ctx.arc(ex, ey, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1b1414';
      ctx.beginPath();
      ctx.arc(ex, ey, 4.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 2.2, ey - 2.3, 2.2, 0, Math.PI * 2);
      ctx.arc(ex + 2.1, ey + 1.8, 1.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Má hồng xinh
    ctx.fillStyle = 'rgba(244, 134, 152, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-24, -83, 6.5, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(24, -83, 6.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mũi hồng & nụ cười :3
    ctx.fillStyle = '#f08799';
    ctx.beginPath();
    ctx.moveTo(-4, -84);
    ctx.lineTo(4, -84);
    ctx.lineTo(0, -79.5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#3a2216';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-4.5, -77.5, 4.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4.5, -77.5, 4.5, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Râu mèo
    ctx.strokeStyle = 'rgba(54, 34, 22, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-26, -84); ctx.lineTo(-44, -87);
    ctx.moveTo(-26, -79); ctx.lineTo(-43, -78);
    ctx.moveTo(26, -84); ctx.lineTo(44, -87);
    ctx.moveTo(26, -79); ctx.lineTo(43, -78);
    ctx.stroke();

    // Vương miện vàng cho bé 4-5 sao
    if (cat.star >= 4) {
      ctx.fillStyle = cat.star >= 5 ? '#ffd452' : '#f2c14e';
      ctx.strokeStyle = '#8f590a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-13, -126);
      ctx.lineTo(-15, -141);
      ctx.lineTo(-5, -133);
      ctx.lineTo(0, -144);
      ctx.lineTo(5, -133);
      ctx.lineTo(15, -141);
      ctx.lineTo(13, -126);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Bảng tên nhỏ dưới chân mỗi bé
    roundRectPath(ctx, -56, 16, 112, 34, 10);
    ctx.fillStyle = 'rgba(255, 250, 240, 0.94)';
    ctx.fill();
    ctx.strokeStyle = '#c49658';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#2e1b10';
    ctx.font = '700 13.5px "Nunito", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cat.name, 0, 28, 102);

    let stars = '';
    for (let s = 0; s < cat.star; s++) stars += '★';
    ctx.fillStyle = '#c87e0e';
    ctx.font = '700 10.5px system-ui, sans-serif';
    ctx.fillText(stars, 0, 42, 102);

    ctx.restore();
  }

  /* ---------- 3 Kiểu khung ảnh & Dấu triện kỷ niệm ---------- */
  function getViewportForFrame(frameId) {
    if (frameId === 'polaroid') {
      return { x: 42, y: 38, w: CW - 84, h: CH - 164 };
    }
    if (frameId === 'gold') {
      return { x: 52, y: 50, w: CW - 104, h: CH - 134 };
    }
    return { x: 42, y: 40, w: CW - 84, h: CH - 118 };
  }

  function drawFrameAndSeal(ctx, frameId, vp, captionText, sealInfo) {
    ctx.save();
    if (frameId === 'polaroid') {
      // Khung Polaroid Kỷ Niệm
      ctx.fillStyle = '#faf5ea';
      ctx.fillRect(0, 0, CW, vp.y);
      ctx.fillRect(0, vp.y + vp.h, CW, CH - (vp.y + vp.h));
      ctx.fillRect(0, vp.y, vp.x, vp.h);
      ctx.fillRect(vp.x + vp.w, vp.y, CW - (vp.x + vp.w), vp.h);

      // Viền bóng nhẹ trong khung ảnh
      ctx.strokeStyle = 'rgba(74, 52, 34, 0.25)';
      ctx.lineWidth = 3;
      ctx.strokeRect(vp.x, vp.y, vp.w, vp.h);

      // Lời đề ảnh trên mép dưới Polaroid
      ctx.fillStyle = '#362115';
      ctx.font = '700 26px "Nunito", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(captionText, vp.x + 8, vp.y + vp.h + 44, vp.w - 390);

      ctx.fillStyle = '#6c4d36';
      ctx.font = '700 15.5px "Nunito", system-ui, sans-serif';
      ctx.fillText(sealInfo.line1 + '  ·  ' + sealInfo.title, vp.x + 8, vp.y + vp.h + 84, vp.w - 390);

      // Dấu triện studio góc phải
      roundRectPath(ctx, CW - 344, vp.y + vp.h + 24, 300, 74, 14);
      ctx.fillStyle = '#f5e4c3';
      ctx.fill();
      ctx.strokeStyle = '#b97f32';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#7b3e0d';
      ctx.font = '800 15px "Nunito", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MÈO XU · NGÕ ĐÈN VÀNG', CW - 194, vp.y + vp.h + 48, 280);
      ctx.fillStyle = '#4e311d';
      ctx.font = '700 14px "Nunito", system-ui, sans-serif';
      ctx.fillText('Ngày chụp: ' + sealInfo.date, CW - 194, vp.y + vp.h + 74, 280);
    } else if (frameId === 'gold') {
      // Bưu Thiếp Hoàng Kim
      const bg = ctx.createLinearGradient(0, 0, CW, CH);
      bg.addColorStop(0, '#fdf5e2');
      bg.addColorStop(0.5, '#f4e1b6');
      bg.addColorStop(1, '#ebd094');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CW, vp.y);
      ctx.fillRect(0, vp.y + vp.h, CW, CH - (vp.y + vp.h));
      ctx.fillRect(0, vp.y, vp.x, vp.h);
      ctx.fillRect(vp.x + vp.w, vp.y, CW - (vp.x + vp.w), vp.h);

      // Hai đường chỉ vàng kim sang trọng
      ctx.strokeStyle = '#b57b1b';
      ctx.lineWidth = 4;
      ctx.strokeRect(16, 16, CW - 32, CH - 32);
      ctx.strokeStyle = '#d7a23a';
      ctx.lineWidth = 2;
      ctx.strokeRect(26, 26, CW - 52, CH - 52);
      ctx.strokeRect(vp.x - 2, vp.y - 2, vp.w + 4, vp.h + 4);

      // Hoa văn 4 góc hoàng kim
      const corners = [[26, 26, 1, 1], [CW - 26, 26, -1, 1], [26, CH - 26, 1, -1], [CW - 26, CH - 26, -1, -1]];
      ctx.fillStyle = '#c4861e';
      for (let i = 0; i < corners.length; i++) {
        const c = corners[i];
        ctx.beginPath();
        ctx.arc(c[0] + c[2] * 10, c[1] + c[3] * 10, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lời đề & dấu triện bưu thiếp
      ctx.fillStyle = '#4e2b07';
      ctx.font = '800 23px "Nunito", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(captionText, vp.x + 4, vp.y + vp.h + 29, vp.w - 420);

      ctx.fillStyle = '#754918';
      ctx.font = '700 14.5px "Nunito", system-ui, sans-serif';
      ctx.fillText(sealInfo.line1 + ' · ' + sealInfo.title, vp.x + 4, vp.y + vp.h + 57, vp.w - 420);

      // Con dấu hoàng kim bên phải
      ctx.textAlign = 'right';
      ctx.fillStyle = '#8a520c';
      ctx.font = '800 14.5px "Nunito", system-ui, sans-serif';
      ctx.fillText('✦ BƯU THIẾP NGÕ ĐÈN VÀNG ✦', vp.x + vp.w - 4, vp.y + vp.h + 29, 390);
      ctx.fillStyle = '#5c3810';
      ctx.font = '700 14px "Nunito", system-ui, sans-serif';
      ctx.fillText('Mèo Xu · ' + sealInfo.date, vp.x + vp.w - 4, vp.y + vp.h + 57, 390);
    } else {
      // Khung Gỗ Đèn Vàng (mặc định)
      const wg = ctx.createLinearGradient(0, 0, CW, CH);
      wg.addColorStop(0, '#6a4327');
      wg.addColorStop(0.5, '#54331d');
      wg.addColorStop(1, '#3e2414');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, CW, vp.y);
      ctx.fillRect(0, vp.y + vp.h, CW, CH - (vp.y + vp.h));
      ctx.fillRect(0, vp.y, vp.x, vp.h);
      ctx.fillRect(vp.x + vp.w, vp.y, CW - (vp.x + vp.w), vp.h);

      // Đường vân gỗ ấm & viền đồng thau
      ctx.strokeStyle = 'rgba(255, 224, 168, 0.12)';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, CW - 20, CH - 20);
      ctx.strokeStyle = '#d9a44b';
      ctx.lineWidth = 3;
      ctx.strokeRect(vp.x - 3, vp.y - 3, vp.w + 6, vp.h + 6);

      // Đinh đồng 4 góc
      const rivets = [[20, 20], [CW - 20, 20], [20, CH - 20], [CW - 20, CH - 20]];
      for (let i = 0; i < rivets.length; i++) {
        ctx.fillStyle = '#e5b864';
        ctx.beginPath();
        ctx.arc(rivets[i][0], rivets[i][1], 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bảng tên đồng-vàng phía dưới khung gỗ
      roundRectPath(ctx, vp.x + 8, vp.y + vp.h + 11, vp.w - 16, 56, 12);
      ctx.fillStyle = '#f8ebd0';
      ctx.fill();
      ctx.strokeStyle = '#c89238';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#38200f';
      ctx.font = '800 20px "Nunito", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(captionText, vp.x + 26, vp.y + vp.h + 30, vp.w - 430);

      ctx.fillStyle = '#6c492c';
      ctx.font = '700 13.5px "Nunito", system-ui, sans-serif';
      ctx.fillText(sealInfo.line1 + ' · ' + sealInfo.title, vp.x + 26, vp.y + vp.h + 52, vp.w - 430);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#7e4710';
      ctx.font = '800 14px "Nunito", system-ui, sans-serif';
      ctx.fillText('🐾 MÈO XU · NGÕ ĐÈN VÀNG', vp.x + vp.w - 26, vp.y + vp.h + 30, 360);
      ctx.fillStyle = '#5a3a1f';
      ctx.font = '700 13px "Nunito", system-ui, sans-serif';
      ctx.fillText('Ngày chụp: ' + sealInfo.date, vp.x + vp.w - 26, vp.y + vp.h + 52, 360);
    }

    // Dấu triện góc trên bên phải bên trong ảnh (nhẹ nhàng, tinh tế)
    roundRectPath(ctx, vp.x + vp.w - 236, vp.y + 14, 222, 34, 999);
    ctx.fillStyle = 'rgba(32, 20, 14, 0.58)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 220, 140, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffefc2';
    ctx.font = '700 13px "Nunito", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sealInfo.line1 + ' · ' + sealInfo.date, vp.x + vp.w - 125, vp.y + 31, 204);

    ctx.restore();
  }

  /* ---------- Kết xuất toàn cảnh bức ảnh 1200×720 ---------- */
  function renderFamilyPhoto() {
    const cv = STATE.canvas;
    const ctx = STATE.ctx;
    if (!cv || !ctx) return null;
    if (cv.width !== CW) cv.width = CW;
    if (cv.height !== CH) cv.height = CH;

    const st = getS();
    const lv = Math.max(1, Math.floor(Number(st && st.level) || 1));
    const totalCats = st && Array.isArray(st.cats) ? st.cats.length : 0;
    const ms = getMasterySummary();
    const eqTitle = ms && ms.equipped && ms.equipped.title ? ms.equipped.title : 'Chủ Nhà Đèn Vàng';
    const dt = formatVnDate(getNow());
    const caption = sanitizeCaption(STATE.caption) || CAPTIONS[0];
    const pack = buildPhotoRoster();
    const vp = getViewportForFrame(STATE.frame);

    const sealInfo = {
      line1: 'Cấp ' + lv + ' · ' + totalCats + ' bé mèo',
      title: 'Danh hiệu: ' + eqTitle,
      date: dt.display,
      fileTag: dt.fileTag,
    };

    ctx.save();
    try {
      ctx.clearRect(0, 0, CW, CH);

      // 1. Vẽ nền mùa & đội hình mèo trong khung clip
      ctx.save();
      try {
        ctx.beginPath();
        ctx.rect(vp.x, vp.y, vp.w, vp.h);
        ctx.clip();

        if (STATE.backdrop === 'summer') {
          drawBackdropSummer(ctx, vp.x, vp.y, vp.w, vp.h);
        } else if (STATE.backdrop === 'autumn') {
          drawBackdropAutumn(ctx, vp.x, vp.y, vp.w, vp.h);
        } else if (STATE.backdrop === 'winter') {
          drawBackdropWinter(ctx, vp.x, vp.y, vp.w, vp.h);
        } else {
          drawBackdropSpring(ctx, vp.x, vp.y, vp.w, vp.h);
        }

        drawTopGoldenLanternGlow(ctx, vp.x, vp.y, vp.w, vp.h);

        // 2. Xếp hàng ngang 6 bé mèo dưới ánh đèn vàng
        const roster = pack.roster;
        const n = roster.length;
        const marginX = 96;
        const spanW = vp.w - marginX * 2;
        const stepX = n > 1 ? spanW / (n - 1) : 0;
        const baseY = vp.y + vp.h - 74;

        for (let i = 0; i < n; i++) {
          const cx = vp.x + marginX + i * stepX;
          const arch = Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 10;
          const sc = i === 2 || i === 3 ? 1.03 : 0.96;
          drawPhotoCat(ctx, roster[i], cx, baseY - arch, sc);
        }
      } finally {
        ctx.restore();
      }

      // 3. Vẽ khung ảnh, lời đề & dấu triện
      drawFrameAndSeal(ctx, STATE.frame, vp, caption, sealInfo);
    } finally {
      ctx.restore();
    }

    updateRosterLabel(pack);
    return sealInfo;
  }

  function updateRosterLabel(pack) {
    if (!STATE.el) return;
    const lbl = STATE.el.querySelector('#fp-roster-txt');
    if (lbl && pack) {
      const names = pack.roster.map(function (c) { return c.name; }).join(' · ');
      lbl.textContent = names;
    }
  }

  /* ---------- Chớp máy ảnh & Lưu file .PNG ---------- */
  function triggerFlash() {
    if (!STATE.el) return;
    const fl = STATE.el.querySelector('.fp-flash');
    if (!fl) return;
    fl.classList.remove('on');
    void fl.offsetWidth;
    fl.classList.add('on');
    if (STATE.flashTimer) clearTimeout(STATE.flashTimer);
    STATE.flashTimer = setTimeout(function () {
      STATE.flashTimer = 0;
      if (fl && fl.classList) fl.classList.remove('on');
    }, 380);
  }

  function savePhotoPng() {
    if (!STATE.canvas) return;
    const sealInfo = renderFamilyPhoto();
    triggerFlash();
    playShutterSfx();
    const tag = sealInfo && sealInfo.fileTag ? sealInfo.fileTag : formatVnDate(getNow()).fileTag;
    const filename = 'MeoXu-KyNiem-' + tag + '.png';
    try {
      const dataUrl = STATE.canvas.toDataURL('image/png');
      if (typeof document !== 'undefined' && dataUrl) {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = filename;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
      showToast('Đã lưu ảnh kỷ niệm ' + filename + '!', { icon: '📸', title: 'Studio Ảnh Gia Đình', key: 'fphoto' });
    } catch (e) {
      showToast('Không thể lưu ảnh trên trình duyệt này.', { icon: '⚠️', title: 'Studio Ảnh Gia Đình' });
    }
  }

  /* ---------- Đồng bộ giao diện chọn & Mở/Đóng Studio ---------- */
  function syncControlStates() {
    if (!STATE.el) return;
    const bgBtns = STATE.el.querySelectorAll('[data-fp-bg]');
    for (let i = 0; i < bgBtns.length; i++) {
      const on = bgBtns[i].getAttribute('data-fp-bg') === STATE.backdrop;
      bgBtns[i].classList.toggle('on', on);
      bgBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    const frBtns = STATE.el.querySelectorAll('[data-fp-frame]');
    for (let i = 0; i < frBtns.length; i++) {
      const on = frBtns[i].getAttribute('data-fp-frame') === STATE.frame;
      frBtns[i].classList.toggle('on', on);
      frBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    const preBtns = STATE.el.querySelectorAll('[data-fp-pre]');
    for (let i = 0; i < preBtns.length; i++) {
      const idx = Number(preBtns[i].getAttribute('data-fp-pre'));
      const on = CAPTIONS[idx] === STATE.caption;
      preBtns[i].classList.toggle('on', on);
    }
    const cnt = STATE.el.querySelector('#fp-cnt');
    if (cnt) {
      cnt.textContent = sanitizeCaption(STATE.caption).length + '/' + MAX_CAPTION;
    }
  }

  function openFamilyPhoto() {
    if (typeof document === 'undefined' || !document.body) return;
    if (STATE.open) {
      closeFamilyPhoto();
      return;
    }
    if (typeof G.closeTownMap === 'function' && document.getElementById('town-ov')) {
      try { G.closeTownMap(); } catch (e) {}
    }

    STATE.prevFocus = document.activeElement;
    STATE.backdrop = detectSeason();
    STATE.open = true;

    const ov = document.createElement('div');
    ov.id = 'fphoto-ov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Studio Ảnh Kỷ Niệm Gia Đình');
    ov.tabIndex = -1;

    const bgHtml = BACKDROPS.map(function (b) {
      const on = b.id === STATE.backdrop;
      return '<button type="button" class="fp-chip' + (on ? ' on' : '') + '" data-fp-bg="' + b.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + b.ic + ' ' + escHtml(b.name) + '</button>';
    }).join('');

    const frHtml = FRAMES.map(function (f) {
      const on = f.id === STATE.frame;
      return '<button type="button" class="fp-chip' + (on ? ' on' : '') + '" data-fp-frame="' + f.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + f.ic + ' ' + escHtml(f.name) + '</button>';
    }).join('');

    const preHtml = CAPTIONS.map(function (txt, idx) {
      const on = txt === STATE.caption;
      return '<button type="button" class="fp-pre' + (on ? ' on' : '') + '" data-fp-pre="' + idx + '">' + escHtml(txt) + '</button>';
    }).join('');

    ov.innerHTML =
      '<div class="fp-shell">' +
        '<header class="fp-head">' +
          '<div class="fp-head-l">' +
            '<h3 class="fp-title">📸 Studio Ảnh Kỷ Niệm Gia Đình</h3>' +
            '<span class="fp-res">1200×720 HD</span>' +
          '</div>' +
          '<button type="button" class="fp-close" id="fp-close-btn" aria-label="Đóng studio ảnh">✕ Đóng</button>' +
        '</header>' +
        '<div class="fp-body">' +
          '<div class="fp-stage-col">' +
            '<div class="fp-stage">' +
              '<canvas id="fp-canvas" width="1200" height="720"></canvas>' +
              '<div class="fp-flash" aria-hidden="true"></div>' +
            '</div>' +
            '<div class="fp-roster-bar">' +
              '<span>🐾 <b>Đội hình lên ảnh:</b> <span id="fp-roster-txt"></span></span>' +
              '<button type="button" class="fp-shuffle" id="fp-shuffle-btn">🔀 Đổi đội hình</button>' +
            '</div>' +
          '</div>' +
          '<aside class="fp-ctrl">' +
            '<section class="fp-group">' +
              '<div class="fp-lbl"><span>🎨 Phông nền 4 mùa</span></div>' +
              '<div class="fp-choices">' + bgHtml + '</div>' +
            '</section>' +
            '<section class="fp-group">' +
              '<div class="fp-lbl"><span>🖼️ Kiểu khung ảnh</span></div>' +
              '<div class="fp-choices frames">' + frHtml + '</div>' +
            '</section>' +
            '<section class="fp-group">' +
              '<label class="fp-lbl" for="fp-caption"><span>✍️ Lời đề ảnh</span><span class="fp-cnt" id="fp-cnt">0/48</span></label>' +
              '<input id="fp-caption" class="fp-input" type="text" maxlength="48" placeholder="Viết lời đề kỷ niệm (tối đa 48 ký tự)…">' +
              '<div class="fp-presets">' + preHtml + '</div>' +
            '</section>' +
            '<button type="button" class="fp-save" id="fp-save-btn">📸 Lưu Ảnh .PNG</button>' +
          '</aside>' +
        '</div>' +
      '</div>';

    document.body.appendChild(ov);
    if (typeof G.emoEl === 'function') {
      try { G.emoEl(ov); } catch (e) {}
    }
    STATE.el = ov;
    STATE.canvas = ov.querySelector('#fp-canvas');
    STATE.ctx = STATE.canvas && typeof STATE.canvas.getContext === 'function' ? STATE.canvas.getContext('2d') : null;

    const inp = ov.querySelector('#fp-caption');
    if (inp) {
      inp.value = sanitizeCaption(STATE.caption);
      inp.addEventListener('input', function () {
        STATE.caption = sanitizeCaption(inp.value);
        syncControlStates();
        renderFamilyPhoto();
      });
    }

    ov.addEventListener('click', function (e) {
      if (e.target === ov) {
        closeFamilyPhoto();
        return;
      }
      const closeBtn = e.target && typeof e.target.closest === 'function' ? e.target.closest('#fp-close-btn') : null;
      if (closeBtn) {
        closeFamilyPhoto();
        return;
      }
      const bgBtn = e.target && typeof e.target.closest === 'function' ? e.target.closest('[data-fp-bg]') : null;
      if (bgBtn) {
        STATE.backdrop = bgBtn.getAttribute('data-fp-bg') || 'spring';
        syncControlStates();
        renderFamilyPhoto();
        playClickSfx();
        return;
      }
      const frBtn = e.target && typeof e.target.closest === 'function' ? e.target.closest('[data-fp-frame]') : null;
      if (frBtn) {
        STATE.frame = frBtn.getAttribute('data-fp-frame') || 'wood';
        syncControlStates();
        renderFamilyPhoto();
        playClickSfx();
        return;
      }
      const preBtn = e.target && typeof e.target.closest === 'function' ? e.target.closest('[data-fp-pre]') : null;
      if (preBtn) {
        const idx = Number(preBtn.getAttribute('data-fp-pre'));
        if (CAPTIONS[idx]) {
          STATE.caption = CAPTIONS[idx];
          if (inp) inp.value = STATE.caption;
          syncControlStates();
          renderFamilyPhoto();
          playClickSfx();
        }
        return;
      }
      const shBtn = e.target && typeof e.target.closest === 'function' ? e.target.closest('#fp-shuffle-btn') : null;
      if (shBtn) {
        STATE.shuffleSeed = (STATE.shuffleSeed + 1) % 997;
        renderFamilyPhoto();
        playClickSfx();
        return;
      }
      const svBtn = e.target && typeof e.target.closest === 'function' ? e.target.closest('#fp-save-btn') : null;
      if (svBtn) {
        savePhotoPng();
      }
    });

    // Bắt phím Escape ở capture phase (bỏ qua nếu .mxd-ov đang mở)
    STATE.keyFn = function (e) {
      if (!STATE.open) return;
      if (typeof document !== 'undefined' && document.querySelector('.mxd-ov')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeFamilyPhoto();
        return;
      }
      const tg = e.target;
      const inInput = tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable);
      if (!inInput && !e.ctrlKey && !e.metaKey && !e.altKey && e.key && e.key.length === 1 && e.key !== ' ') {
        e.stopImmediatePropagation();
      }
    };
    if (typeof G.addEventListener === 'function') {
      G.addEventListener('keydown', STATE.keyFn, true);
    }

    syncControlStates();
    renderFamilyPhoto();
    playClickSfx();

    const closeEl = ov.querySelector('#fp-close-btn');
    if (closeEl && typeof closeEl.focus === 'function') {
      try { closeEl.focus(); } catch (e) {}
    }
  }

  function closeFamilyPhoto() {
    if (!STATE.open) return;
    STATE.open = false;
    if (STATE.flashTimer) {
      clearTimeout(STATE.flashTimer);
      STATE.flashTimer = 0;
    }
    if (STATE.keyFn && typeof G.removeEventListener === 'function') {
      G.removeEventListener('keydown', STATE.keyFn, true);
    }
    STATE.keyFn = null;
    if (STATE.el && STATE.el.parentNode) {
      STATE.el.parentNode.removeChild(STATE.el);
    }
    STATE.el = null;
    STATE.canvas = null;
    STATE.ctx = null;
    if (STATE.prevFocus && STATE.prevFocus.isConnected && typeof STATE.prevFocus.focus === 'function') {
      try { STATE.prevFocus.focus(); } catch (e) {}
    }
    STATE.prevFocus = null;
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', function (e) {
      if (STATE.open) return;
      if (e.key !== 'p' && e.key !== 'P') return;
      if (!canOpenHotkey(e)) return;
      e.preventDefault();
      openFamilyPhoto();
    });
  }

  G.openFamilyPhoto = openFamilyPhoto;
  G.closeFamilyPhoto = closeFamilyPhoto;
})();
