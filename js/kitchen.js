(function () {
  'use strict';

  /* ============ BẾP NHÀ MÈO (v1.2.19) ============
     Lưu độc lập ở localStorage['meoxu_kitchen_v1'], không thêm field vào S.
     - 12 món ăn cảm hứng Việt Nam cho đàn mèo (80..280 xu, 20..35 phút).
     - 2 Phiếu Bếp Ấm miễn phí mỗi ngày (theo giờ Việt Nam UTC+7).
     - Hoạt ảnh nồi đất nấu ăn 1,6 giây + chip đếm ngược #mxk-buff trên #top.
     - Bọc an toàn tick, mgPay, renderTop, shellSyncHomeBars; phím tắt K.
     - Xuất API: openKitchen, kitchenContraBonus, kitchenPetBonus, kitchenStats. */

  const G = typeof window !== 'undefined' ? window : globalThis;
  const STORE_KEY = 'meoxu_kitchen_v1';
  const DAILY_FREE_MAX = 2;
  const COOK_MS = 1600;
  const DAY_MS = 86400000;
  const VN_OFFSET_MS = 7 * 3600000;

  const DISHES = [
    {
      id: 'chao_ca_hoi',
      ic: '🥣',
      name: 'Cháo Cá Hồi Gừng Ấm',
      short: 'Cháo Cá Hồi',
      desc: 'Cháo gạo dẻo ninh cá hồi béo ngậy cùng lát gừng ấm, thơm nức gian bếp nhỏ.',
      cost: 80,
      durMin: 20,
      tags: ['care'],
      buffText: 'Giảm 35% tốc độ tụt no & năng lượng',
      careSlow: 0.35,
      petAura: 1,
      happyInstant: 0,
      happyBoost: 0,
      miniMul: 1,
      contra: null,
    },
    {
      id: 'banh_bao_meo',
      ic: '🥟',
      name: 'Bánh Bao Hình Mặt Mèo',
      short: 'Bánh Bao Mèo',
      desc: 'Bánh bao hấp xốp mịn nặn đôi tai mèo xinh xắn, nhân cá thịt ngọt mềm.',
      cost: 90,
      durMin: 20,
      tags: ['care', 'mini'],
      buffText: 'Hào quang vuốt ve vàng ×2 · +10 độ vui khi nấu',
      careSlow: 0,
      petAura: 2,
      happyInstant: 10,
      happyBoost: 0,
      miniMul: 1,
      contra: null,
    },
    {
      id: 'tra_sua_ca_bao',
      ic: '🧋',
      name: 'Trà Sữa Cá Bào Trân Châu',
      short: 'Trà Sữa Cá Bào',
      desc: 'Sữa dê ấm nhẹ phủ vụn cá bào thơm giòn cùng trân châu khoai lang dẻo.',
      cost: 120,
      durMin: 20,
      tags: ['mini'],
      buffText: '+20% thưởng xu khi chơi Minigame',
      careSlow: 0,
      petAura: 1,
      happyInstant: 0,
      happyBoost: 0,
      miniMul: 1.2,
      contra: null,
    },
    {
      id: 'sup_bi_do',
      ic: '🎃',
      name: 'Súp Bí Đỏ Kem Sữa',
      short: 'Súp Bí Đỏ',
      desc: 'Bí đỏ mật hầm nhừ quyện kem sữa tươi, vàng ươm ngọt dịu vỗ về đàn mèo.',
      cost: 110,
      durMin: 20,
      tags: ['care'],
      buffText: 'Giảm 40% tụt no/vui · phục hồi nhẹ tâm trạng',
      careSlow: 0.4,
      petAura: 1,
      happyInstant: 0,
      happyBoost: 0.06,
      miniMul: 1,
      contra: null,
    },
    {
      id: 'banh_trung_thu',
      ic: '🥮',
      name: 'Bánh Trung Thu Cá Thu',
      short: 'Bánh Cá Thu',
      desc: 'Vỏ nướng vàng óng in dấu chân mèo, nhân cá thu mặn mà tiếp sức ra trận.',
      cost: 140,
      durMin: 25,
      tags: ['contra'],
      buffText: 'Tặng +1 Khiên Xanh đầu mỗi trận Contra 2D',
      careSlow: 0,
      petAura: 1,
      happyInstant: 0,
      happyBoost: 0,
      miniMul: 1,
      contra: { shield: 1, spStart: 0, spMul: 1 },
    },
    {
      id: 'lau_hoi_am',
      ic: '🍲',
      name: 'Lẩu Hơi Ấm Đêm Mưa',
      short: 'Lẩu Hơi Ấm',
      desc: 'Nồi lẩu xương cá sôi lăn tăn tỏa hơi ấm, cả nhà quây quần nghe mưa rơi.',
      cost: 160,
      durMin: 30,
      tags: ['care'],
      buffText: 'Giảm 35% tụt no · hào quang vuốt ve vàng ×2',
      careSlow: 0.35,
      petAura: 2,
      happyInstant: 0,
      happyBoost: 0,
      miniMul: 1,
      contra: null,
    },
    {
      id: 'kem_bac_ha',
      ic: '🍨',
      name: 'Kem Bạc Hà Cỏ Mèo',
      short: 'Kem Cỏ Mèo',
      desc: 'Kem tươi mát lạnh quyện lá cỏ mèo nghiền mịn giúp chiến binh tỉnh táo tức thì.',
      cost: 150,
      durMin: 25,
      tags: ['contra'],
      buffText: 'Khởi đầu Contra với 30% SP · nạp SP nhanh +20%',
      careSlow: 0,
      petAura: 1,
      happyInstant: 0,
      happyBoost: 0,
      miniMul: 1,
      contra: { shield: 0, spStart: 0.3, spMul: 1.2 },
    },
    {
      id: 'pho_ga_xe',
      ic: '🍜',
      name: 'Phở Gà Xé Nóng Hổi',
      short: 'Phở Gà Xé',
      desc: 'Nước dùng ninh ngọt trong, thịt gà xé mềm thoảng hương hồi quế dịu nhẹ.',
      cost: 170,
      durMin: 25,
      tags: ['contra'],
      buffText: '+1 Khiên Xanh · nạp SP nhanh +15% trong Contra',
      careSlow: 0,
      petAura: 1,
      happyInstant: 0,
      happyBoost: 0,
      miniMul: 1,
      contra: { shield: 1, spStart: 0, spMul: 1.15 },
    },
    {
      id: 'xoi_gac_ca_nuc',
      ic: '🍙',
      name: 'Xôi Gấc Cá Nục Nướng',
      short: 'Xôi Gấc Cá Nục',
      desc: 'Xôi gấc đỏ cam may mắn ăn cùng cá nục nướng than hoa, mang lộc đầy tay.',
      cost: 180,
      durMin: 20,
      tags: ['mini'],
      buffText: '+25% thưởng xu Minigame · hào quang vuốt ve ×2',
      careSlow: 0,
      petAura: 2,
      happyInstant: 0,
      happyBoost: 0,
      miniMul: 1.25,
      contra: null,
    },
    {
      id: 'banh_xeo_tom',
      ic: '🥞',
      name: 'Bánh Xèo Tôm Vàng Giòn',
      short: 'Bánh Xèo Tôm',
      desc: 'Đổ chảo xèo xèo giòn rụm, tôm đồng ngọt thịt thơm lừng khắp cả căn phòng.',
      cost: 200,
      durMin: 25,
      tags: ['care', 'mini'],
      buffText: 'Giảm 40% tụt no · +20% thưởng xu Minigame',
      careSlow: 0.4,
      petAura: 1,
      happyInstant: 0,
      happyBoost: 0,
      miniMul: 1.2,
      contra: null,
    },
    {
      id: 'che_sen_mat_ong',
      ic: '🍵',
      name: 'Chè Sen Mật Ong Hoa Cúc',
      short: 'Chè Sen Cúc',
      desc: 'Hạt sen bùi ngậy ninh mật ong rừng và hoa cúc vàng, dịu êm mọi mỏi mệt.',
      cost: 220,
      durMin: 30,
      tags: ['care'],
      buffText: 'Giảm 35% tụt no · vuốt ve ×2 · hồi vui nhẹ',
      careSlow: 0.35,
      petAura: 2,
      happyInstant: 0,
      happyBoost: 0.08,
      miniMul: 1,
      contra: null,
    },
    {
      id: 'mam_co_den_vang',
      ic: '🍱',
      name: 'Mâm Cỗ Đèn Vàng Đặc Biệt',
      short: 'Mâm Cỗ Đèn Vàng',
      desc: 'Đại tiệc trứ danh Ngõ Đèn Vàng hội tụ đủ sơn hào hải vị cho cả đàn mèo!',
      cost: 280,
      durMin: 35,
      tags: ['care', 'mini', 'contra'],
      buffText: '+1 Khiên Xanh · 25% SP đầu Contra · giảm 40% tụt no · +20% xu Minigame',
      careSlow: 0.4,
      petAura: 1,
      happyInstant: 0,
      happyBoost: 0,
      miniMul: 1.2,
      contra: { shield: 1, spStart: 0.25, spMul: 1 },
    },
  ];

  const DISH_MAP = Object.create(null);
  for (let i = 0; i < DISHES.length; i++) DISH_MAP[DISHES[i].id] = DISHES[i];

  const CATS = [
    { id: 'all', label: 'Tất cả' },
    { id: 'care', label: '🐾 Chăm sóc' },
    { id: 'mini', label: '🎮 Minigame & Vuốt ve' },
    { id: 'contra', label: '⚔️ Contra 2D' },
  ];

  let curFilter = 'all';
  let ownModal = 0;
  let cooking = null; // { dish, timer, stepTimer, startAt }

  function getS() {
    try {
      if (typeof S !== 'undefined' && S && typeof S === 'object') return S;
    } catch (e) {}
    return (G.S && typeof G.S === 'object') ? G.S : null;
  }

  function isCatAway(c) {
    if (!c) return true;
    try { if (typeof inHosp === 'function' && inHosp(c.uid)) return true; } catch (e) {}
    try { if (typeof G.inHosp === 'function' && G.inHosp(c.uid)) return true; } catch (e) {}
    try { if (typeof strayCat === 'function' && strayCat(c)) return true; } catch (e) {}
    try { if (typeof G.strayCat === 'function' && G.strayCat(c)) return true; } catch (e) {}
    try { if (typeof onTrip === 'function' && onTrip(c.uid)) return true; } catch (e) {}
    try { if (typeof G.onTrip === 'function' && G.onTrip(c.uid)) return true; } catch (e) {}
    return false;
  }

  function hasChimeSfx() {
    try { if (typeof SFX_V !== 'undefined' && SFX_V && SFX_V.story_chime) return true; } catch (e) {}
    return !!(G.SFX_V && G.SFX_V.story_chime);
  }

  function clockNow() {
    try {
      if (typeof now === 'function') return now();
    } catch (e) {}
    try {
      if (typeof G.now === 'function') return G.now();
    } catch (e) {}
    return Date.now();
  }

  function vnDayNum(t) {
    const ms = t == null ? clockNow() : t;
    return Math.floor((ms + VN_OFFSET_MS) / DAY_MS);
  }

  function clampNum(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function escHtml(s) {
    try { if (typeof esc === 'function') return esc(s); } catch (e) {}
    if (typeof G.esc === 'function') return G.esc(s);
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function formatMmSs(ms) {
    const sec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function defaultState() {
    return {
      cooked: Object.create(null),
      total: 0,
      freeDay: vnDayNum(),
      freeUsed: 0,
      active: null,
    };
  }

  function sanitizeState(raw) {
    const st = defaultState();
    const today = vnDayNum();
    if (!raw || typeof raw !== 'object') return st;

    const cooked = Object.create(null);
    let sum = 0;
    if (raw.cooked && typeof raw.cooked === 'object') {
      for (let i = 0; i < DISHES.length; i++) {
        const id = DISHES[i].id;
        const n = Math.floor(Number(raw.cooked[id]) || 0);
        if (n > 0 && Number.isFinite(n)) {
          cooked[id] = Math.min(99999, n);
          sum += cooked[id];
        }
      }
    }
    st.cooked = cooked;
    const rawTot = Math.floor(Number(raw.total) || 0);
    st.total = Number.isFinite(rawTot) ? Math.max(sum, Math.min(999999, rawTot)) : sum;

    const fDay = Math.floor(Number(raw.freeDay) || 0);
    const fUsed = Math.floor(Number(raw.freeUsed) || 0);
    if (fDay === today) {
      st.freeDay = today;
      st.freeUsed = clampNum(fUsed, 0, DAILY_FREE_MAX);
    } else {
      st.freeDay = today;
      st.freeUsed = 0;
    }

    if (raw.active && typeof raw.active === 'object') {
      const id = typeof raw.active.id === 'string' ? raw.active.id : '';
      const dish = DISH_MAP[id];
      const since = Number(raw.active.since);
      const until = Number(raw.active.until);
      const t = clockNow();
      if (dish && Number.isFinite(since) && Number.isFinite(until) && until > t) {
        const maxUntil = t + dish.durMin * 60000 + 60000;
        st.active = {
          id: dish.id,
          since: Math.min(since, t),
          until: Math.min(until, maxUntil),
        };
      }
    }
    return st;
  }

  let stateCache = null;
  let stateCacheRaw = null;
  let stateCacheDay = -1;

  function loadState() {
    try {
      if (typeof localStorage === 'undefined') return defaultState();
      const s = localStorage.getItem(STORE_KEY);
      const today = vnDayNum();
      if (stateCache && s === stateCacheRaw && today === stateCacheDay) {
        if (stateCache.active && stateCache.active.until <= clockNow()) {
          stateCache.active = null;
        }
        return stateCache;
      }
      const parsed = s ? sanitizeState(JSON.parse(s)) : defaultState();
      stateCache = parsed;
      stateCacheRaw = s;
      stateCacheDay = today;
      return parsed;
    } catch (e) {
      return defaultState();
    }
  }

  function saveState(st) {
    try {
      if (typeof localStorage === 'undefined') return;
      const out = {
        cooked: Object.assign({}, st.cooked),
        total: st.total,
        freeDay: st.freeDay,
        freeUsed: st.freeUsed,
        active: st.active ? { id: st.active.id, since: st.active.since, until: st.active.until } : null,
      };
      const raw = JSON.stringify(out);
      localStorage.setItem(STORE_KEY, raw);
      stateCache = null;
      stateCacheRaw = null;
    } catch (e) {}
  }

  function getActiveBuff(stOpt) {
    const st = stOpt || loadState();
    if (!st.active) return null;
    const dish = DISH_MAP[st.active.id];
    const t = clockNow();
    if (!dish || !(st.active.until > t)) return null;
    return {
      id: dish.id,
      name: dish.name,
      short: dish.short,
      ic: dish.ic,
      buffText: dish.buffText,
      since: st.active.since,
      until: st.active.until,
      remMs: Math.max(0, st.active.until - t),
      careSlow: dish.careSlow || 0,
      petAura: dish.petAura || 1,
      happyBoost: dish.happyBoost || 0,
      miniMul: dish.miniMul || 1,
      contra: dish.contra ? {
        shield: dish.contra.shield || 0,
        spStart: dish.contra.spStart || 0,
        spMul: dish.contra.spMul || 1,
      } : null,
    };
  }

  /* ---------- API công khai ---------- */
  function kitchenContraBonus() {
    const b = getActiveBuff();
    if (!b || !b.contra) return null;
    const c = b.contra;
    if (!c.shield && !c.spStart && !(c.spMul > 1)) return null;
    return {
      shield: c.shield || 0,
      spStart: c.spStart || 0,
      spMul: c.spMul || 1,
      name: b.name,
      ic: b.ic,
    };
  }

  function kitchenPetBonus() {
    const b = getActiveBuff();
    return { aura: b && b.petAura > 1 ? b.petAura : 1 };
  }

  function kitchenStats() {
    const st = loadState();
    let unique = 0;
    for (let i = 0; i < DISHES.length; i++) {
      if ((st.cooked[DISHES[i].id] || 0) > 0) unique++;
    }
    return {
      cookedUnique: unique,
      cookedTotal: st.total || 0,
      freeLeft: Math.max(0, DAILY_FREE_MAX - (st.freeUsed || 0)),
      freeMax: DAILY_FREE_MAX,
      activeBuff: getActiveBuff(st),
    };
  }

  G.kitchenContraBonus = kitchenContraBonus;
  G.kitchenPetBonus = kitchenPetBonus;
  G.kitchenStats = kitchenStats;

  /* ---------- Nấu món + hoạt ảnh 1,6 giây ---------- */
  function isReducedMotion() {
    try {
      if (typeof G.fxpLow === 'function' && G.fxpLow()) return true;
      if (G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    } catch (e) {}
    return false;
  }

  function playCookSfx(done) {
    try {
      if (typeof G.sfx !== 'function') return;
      if (done) {
        if (hasChimeSfx()) G.sfx('story_chime');
        else G.sfx('ok');
      } else {
        G.sfx('click');
      }
    } catch (e) {}
  }

  function applyInstantHappiness(delta) {
    if (!(delta > 0)) return;
    const Sref = getS();
    if (!Sref || !Array.isArray(Sref.cats)) return;
    let changed = false;
    for (let i = 0; i < Sref.cats.length; i++) {
      const c = Sref.cats[i];
      if (!c || isCatAway(c)) continue;
      const before = Number(c.hp) || 0;
      const after = clampNum(before + delta, 0, 100);
      if (after !== before) {
        c.hp = after;
        changed = true;
      }
    }
    if (changed && typeof G.save === 'function') {
      try { G.save(); } catch (e) {}
    }
  }

  function finishCook(dish) {
    if (cooking) {
      if (cooking.timer) clearTimeout(cooking.timer);
      if (cooking.stepTimer) clearInterval(cooking.stepTimer);
      cooking = null;
    }
    const st = loadState();
    const t = clockNow();
    st.cooked[dish.id] = (st.cooked[dish.id] || 0) + 1;
    st.total = (st.total || 0) + 1;
    st.active = {
      id: dish.id,
      since: t,
      until: t + dish.durMin * 60000,
    };
    saveState(st);

    if (dish.happyInstant > 0) applyInstantHappiness(dish.happyInstant);
    playCookSfx(true);

    if (typeof G.toast === 'function') {
      try {
        G.toast('Thơm lừng gian bếp! Đã bày ' + dish.name + ' (' + dish.durMin + ' phút): ' + dish.buffText, {
          icon: dish.ic,
          title: '🍳 Bếp Nhà Mèo',
          type: 'feed',
          ms: 5200,
        });
      } catch (e) {}
    }
    if (typeof G.renderTop === 'function') {
      try { G.renderTop(); } catch (e) {}
    }
    if (typeof G.shellSyncHomeBars === 'function') {
      try { G.shellSyncHomeBars(); } catch (e) {}
    }
    // nếu bảng Bếp vẫn đang mở thì cập nhật lại ngay
    if (typeof document !== 'undefined' && document.querySelector('#mbox .mxk-wrap')) {
      renderKitchenModal();
    }
  }

  function startCook(dishId, useVoucher) {
    if (cooking) return;
    const dish = DISH_MAP[dishId];
    if (!dish) return;
    const st = loadState();
    const freeLeft = Math.max(0, DAILY_FREE_MAX - st.freeUsed);

    if (useVoucher) {
      if (freeLeft <= 0) {
        if (typeof G.toast === 'function') {
          G.toast('Hôm nay đã dùng hết 2 Phiếu Bếp Ấm miễn phí (làm mới lúc 0h giờ VN).', { icon: '🎟️', type: 'warn' });
        }
        return;
      }
      st.freeUsed = Math.min(DAILY_FREE_MAX, st.freeUsed + 1);
      saveState(st);
    } else {
      const Sref = getS();
      const coins = (Sref && typeof Sref.coins === 'number') ? Sref.coins : 0;
      if (coins < dish.cost) {
        if (typeof G.toast === 'function') {
          G.toast('Chưa đủ ' + dish.cost + ' xu! Bạn có thể dùng Phiếu Bếp Ấm miễn phí mỗi ngày.', { icon: '🪙', type: 'warn' });
        }
        return;
      }
      Sref.coins = Math.max(0, Math.round(Sref.coins - dish.cost));
      if (typeof G.save === 'function') {
        try { G.save(); } catch (e) {}
      }
      if (typeof G.renderTop === 'function') {
        try { G.renderTop(); } catch (e) {}
      }
    }

    playCookSfx(false);

    const dur = isReducedMotion() ? 650 : COOK_MS;
    const startAt = Date.now();
    cooking = { dish: dish, startAt: startAt, dur: dur, timer: null, stepTimer: null };

    renderKitchenModal();

    cooking.stepTimer = setInterval(function () {
      if (!cooking || typeof document === 'undefined') return;
      const p = clampNum((Date.now() - cooking.startAt) / cooking.dur, 0, 1);
      const fill = document.getElementById('mxk-prog-fill');
      const lbl = document.getElementById('mxk-cook-lbl');
      if (fill) fill.style.width = Math.round(p * 100) + '%';
      if (lbl) {
        lbl.textContent = p < 0.34
          ? 'Đang bắc nồi đất lên bếp lửa ấm…'
          : p < 0.72
            ? 'Đang đảo đều tay cho dậy mùi thơm lừng…'
            : 'Bốc khói nghi ngút — chuẩn bị dọn mâm cho đàn mèo!';
      }
    }, 60);

    cooking.timer = setTimeout(function () {
      finishCook(dish);
    }, dur);
  }

  /* ---------- Giao diện Bếp Nhà Mèo ---------- */
  function buildBuffTags(d) {
    const out = [];
    if (d.careSlow > 0) out.push('<span class="mxk-tag care">🍲 −' + Math.round(d.careSlow * 100) + '% tụt no</span>');
    if (d.petAura > 1) out.push('<span class="mxk-tag pet">✨ Vuốt ve ×' + d.petAura + '</span>');
    if (d.happyInstant > 0) out.push('<span class="mxk-tag happy">😊 +' + d.happyInstant + ' vui</span>');
    if (d.happyBoost > 0) out.push('<span class="mxk-tag happy">💛 Hồi tâm trạng</span>');
    if (d.miniMul > 1) out.push('<span class="mxk-tag mini">🎮 +' + Math.round((d.miniMul - 1) * 100) + '% xu Mini</span>');
    if (d.contra) {
      if (d.contra.shield > 0) out.push('<span class="mxk-tag contra">🛡️ +' + d.contra.shield + ' Khiên</span>');
      if (d.contra.spStart > 0) out.push('<span class="mxk-tag contra">⚡ ' + Math.round(d.contra.spStart * 100) + '% SP đầu</span>');
      if (d.contra.spMul > 1) out.push('<span class="mxk-tag contra">🔥 +' + Math.round((d.contra.spMul - 1) * 100) + '% nạp SP</span>');
    }
    return out.join('');
  }

  function renderKitchenHtml() {
    const st = loadState();
    const active = getActiveBuff(st);
    const freeLeft = Math.max(0, DAILY_FREE_MAX - st.freeUsed);
    const Sref = getS();
    const coins = (Sref && typeof Sref.coins === 'number') ? Sref.coins : 0;
    let unique = 0;
    for (let i = 0; i < DISHES.length; i++) if ((st.cooked[DISHES[i].id] || 0) > 0) unique++;

    let stageHtml = '';
    if (cooking) {
      const d = cooking.dish;
      stageHtml =
        '<div class="mxk-stage is-cooking" aria-live="polite">' +
          '<div class="mxk-pot-scene" aria-hidden="true">' +
            '<span class="mxk-steam s1">☁</span>' +
            '<span class="mxk-steam s2">☁</span>' +
            '<span class="mxk-steam s3">☁</span>' +
            '<span class="mxk-dish-pop">' + d.ic + '</span>' +
            '<div class="mxk-pot">🍲</div>' +
            '<div class="mxk-bubbles"><i></i><i></i><i></i></div>' +
            '<div class="mxk-hearth"></div>' +
          '</div>' +
          '<div class="mxk-cook-info">' +
            '<div class="mxk-cook-ttl">Đang nấu ' + escHtml(d.name) + '</div>' +
            '<div class="mxk-cook-lbl" id="mxk-cook-lbl">Đang bắc nồi đất lên bếp lửa ấm…</div>' +
            '<div class="mxk-prog"><i id="mxk-prog-fill" style="width:12%"></i></div>' +
          '</div>' +
        '</div>';
    } else if (active) {
      stageHtml =
        '<div class="mxk-stage is-active">' +
          '<div class="mxk-act-ic" aria-hidden="true">' + active.ic + '</div>' +
          '<div class="mxk-act-bd">' +
            '<div class="mxk-act-kicker">🔥 ĐANG TỎA HƯƠNG TRONG PHÒNG</div>' +
            '<div class="mxk-act-name">' + escHtml(active.name) + ' <span class="mxk-act-tm" id="mxk-act-tm">' + formatMmSs(active.remMs) + '</span></div>' +
            '<div class="mxk-act-desc">' + escHtml(active.buffText) + '</div>' +
          '</div>' +
        '</div>';
    } else {
      stageHtml =
        '<div class="mxk-stage is-idle">' +
          '<div class="mxk-act-ic" aria-hidden="true">🍳</div>' +
          '<div class="mxk-act-bd">' +
            '<div class="mxk-act-kicker">BẾP LỬA ẤM NGÕ ĐÈN VÀNG</div>' +
            '<div class="mxk-act-name">Chọn một món thơm ngon đãi cả đàn mèo!</div>' +
            '<div class="mxk-act-desc">Mỗi ngày có <b>2 Phiếu Bếp Ấm miễn phí</b> (đổi lúc 0h giờ VN) để nấu bất kỳ món nào không tốn xu.</div>' +
          '</div>' +
        '</div>';
    }

    const filterHtml =
      '<div class="mxk-tabs" role="tablist" aria-label="Nhóm món ăn">' +
        CATS.map(function (c) {
          const cnt = c.id === 'all'
            ? DISHES.length
            : DISHES.filter(function (d) { return d.tags.indexOf(c.id) !== -1; }).length;
          const on = curFilter === c.id;
          return '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') +
            '" class="mxk-tab' + (on ? ' on' : '') + '" data-mxk-act="filter" data-mxk-val="' + c.id + '">' +
            c.label + ' <span class="mxk-cnt">' + cnt + '</span></button>';
        }).join('') +
      '</div>';

    const list = curFilter === 'all'
      ? DISHES
      : DISHES.filter(function (d) { return d.tags.indexOf(curFilter) !== -1; });

    const cardsHtml = list.map(function (d) {
      const count = st.cooked[d.id] || 0;
      const isCur = active && active.id === d.id;
      const canCoins = coins >= d.cost;
      const dis = cooking ? ' disabled' : '';
      let actions = '';
      if (canCoins) {
        actions +=
          '<button type="button" class="mxk-btn pay"' + dis +
          ' data-mxk-act="cook" data-mxk-id="' + d.id + '" data-mxk-free="0">🍳 ' + d.cost + ' 🪙</button>';
        if (freeLeft > 0) {
          actions +=
            '<button type="button" class="mxk-btn free"' + dis +
            ' title="Dùng 1 Phiếu Bếp Ấm miễn phí" data-mxk-act="cook" data-mxk-id="' + d.id + '" data-mxk-free="1">🎟️ Miễn phí</button>';
        }
      } else if (freeLeft > 0) {
        actions +=
          '<button type="button" class="mxk-btn free full"' + dis +
          ' data-mxk-act="cook" data-mxk-id="' + d.id + '" data-mxk-free="1">🎟️ Nấu miễn phí (còn ' + freeLeft + '/2)</button>';
      } else {
        actions +=
          '<button type="button" class="mxk-btn lock" disabled>🪙 Thiếu xu (' + d.cost + ')</button>';
      }

      return (
        '<article class="mxk-card' + (isCur ? ' active' : '') + (count > 0 ? ' cooked' : '') + '">' +
          '<div class="mxk-card-hd">' +
            '<span class="mxk-ic" aria-hidden="true">' + d.ic + '</span>' +
            '<div class="mxk-card-ttl">' +
              '<b>' + escHtml(d.name) + '</b>' +
              '<span class="mxk-meta">⏱ ' + d.durMin + ' phút' +
                (count > 0 ? ' · <span class="mxk-done">✓ ×' + count + '</span>' : ' · <span class="mxk-new">Món mới</span>') +
              '</span>' +
            '</div>' +
          '</div>' +
          '<p class="mxk-desc">' + escHtml(d.desc) + '</p>' +
          '<div class="mxk-tags">' + buildBuffTags(d) + '</div>' +
          '<div class="mxk-act">' + actions + '</div>' +
        '</article>'
      );
    }).join('');

    return (
      '<div class="mxk-wrap">' +
        '<header class="mxk-hd">' +
          '<div class="mxk-hd-l">' +
            '<h3>🍳 Bếp Nhà Mèo</h3>' +
            '<span class="mxk-sub">Thực đơn ' + unique + '/' + DISHES.length + ' món đã nấu · Tổng ' + st.total + ' nồi</span>' +
          '</div>' +
          '<div class="mxk-hd-r">' +
            '<span class="mxk-pill coins" title="Xu hiện có">🪙 <b>' + coins.toLocaleString('vi-VN') + '</b></span>' +
            '<span class="mxk-pill free' + (freeLeft > 0 ? ' has' : '') + '" title="Làm mới 2 phiếu lúc 0h giờ VN">🎟️ Phiếu ấm: <b>' + freeLeft + '/' + DAILY_FREE_MAX + '</b></span>' +
          '</div>' +
        '</header>' +
        stageHtml +
        filterHtml +
        '<div class="mxk-grid">' + cardsHtml + '</div>' +
        '<footer class="mxk-foot">' +
          '<small>Mẹo: Bấm phím <b>K</b> bất cứ lúc nào để mở nhanh Bếp Nhà Mèo. Nấu món mới sẽ thay thế hiệu lực món hiện tại.</small>' +
          '<button type="button" class="sm" data-mxk-act="close">Đóng bếp</button>' +
        '</footer>' +
      '</div>'
    );
  }

  function renderKitchenModal() {
    if (typeof G.modal !== 'function' || typeof document === 'undefined') return;
    const prevScroll = document.getElementById('mbox') ? document.getElementById('mbox').scrollTop : 0;
    const wasOpen = !!document.querySelector('#mbox .mxk-wrap');
    ownModal = 1;
    try {
      G.modal(renderKitchenHtml());
    } finally {
      ownModal = 0;
    }
    const m = document.getElementById('modal');
    if (m) m.classList.add('mxk-m');
    const mbox = document.getElementById('mbox');
    if (mbox && wasOpen) mbox.scrollTop = prevScroll;
    const wrap = mbox && mbox.querySelector('.mxk-wrap');
    if (wrap) {
      wrap.addEventListener('click', function (ev) {
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-mxk-act]') : null;
        if (!btn || btn.disabled) return;
        const act = btn.getAttribute('data-mxk-act');
        if (act === 'filter') {
          const val = btn.getAttribute('data-mxk-val') || 'all';
          if (val !== curFilter) {
            curFilter = val;
            renderKitchenModal();
          }
        } else if (act === 'cook') {
          const id = btn.getAttribute('data-mxk-id');
          const free = btn.getAttribute('data-mxk-free') === '1';
          startCook(id, free);
        } else if (act === 'close') {
          if (typeof G.closeModal === 'function') G.closeModal();
        }
      });
    }
  }

  function openKitchen() {
    renderKitchenModal();
  }
  G.openKitchen = openKitchen;

  /* ---------- Đồng bộ chip #mxk-buff trên #top & nút #mxd-kitchen trên #mxdock ---------- */
  function syncTopBuffChip() {
    if (typeof document === 'undefined') return;
    const topEl = document.getElementById('top');
    if (!topEl) return;
    const prev = topEl.querySelector('#mxk-buff');
    const b = getActiveBuff();

    // Cập nhật luôn đồng hồ trong modal Bếp nếu đang mở
    const modalTm = document.getElementById('mxk-act-tm');
    if (modalTm) {
      if (b) modalTm.textContent = formatMmSs(b.remMs);
      else if (document.querySelector('#mbox .mxk-wrap') && !cooking) renderKitchenModal();
    }

    if (!b) {
      if (prev) prev.remove();
      return;
    }
    const mmss = formatMmSs(b.remMs);
    if (prev && prev.dataset.mxkId === b.id) {
      const bt = prev.querySelector('.mxk-bt');
      if (bt && bt.textContent !== mmss) bt.textContent = mmss;
      prev.setAttribute('aria-label', 'Bếp Nhà Mèo: ' + b.name + ' còn ' + mmss);
      return;
    }
    const btn = prev || document.createElement('button');
    btn.type = 'button';
    btn.id = 'mxk-buff';
    btn.className = 'chip mxk-buff';
    btn.dataset.mxkId = b.id;
    btn.setAttribute('onclick', 'openKitchen()');
    btn.setAttribute('aria-label', 'Bếp Nhà Mèo: ' + b.name + ' còn ' + mmss);
    btn.title = b.name + ' · ' + b.buffText;
    btn.innerHTML =
      '<span class="mxk-bi" aria-hidden="true">' + b.ic + '</span>' +
      '<b class="mxk-bn">' + escHtml(b.short) + '</b>' +
      '<span class="mxk-bt">' + mmss + '</span>';
    if (!prev) {
      const xp = topEl.querySelector('.xp');
      topEl.insertBefore(btn, xp || null);
    }
    if (typeof G.emoEl === 'function') {
      try { G.emoEl(btn); } catch (e) {}
    }
  }

  function syncDockButton() {
    if (typeof document === 'undefined') return;
    const dock = document.getElementById('mxdock');
    if (!dock) return;
    const b = getActiveBuff();
    let btn = dock.querySelector('#mxd-kitchen');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'mxd-kitchen';
      btn.className = 'mxd-kitchen';
      btn.setAttribute('onclick', 'openKitchen()');
      const editBtn = dock.querySelector('.mxd-edit');
      dock.insertBefore(btn, editBtn || null);
    }
    btn.classList.toggle('on-buff', !!b);
    const html = b
      ? '🍳 Bếp <span class="mxd-kdot" aria-hidden="true"></span>'
      : '🍳 Bếp';
    if (btn._mxkHtml !== html) {
      btn._mxkHtml = html;
      btn.innerHTML = html;
      if (typeof G.emoEl === 'function') {
        try { G.emoEl(btn); } catch (e) {}
      }
    }
  }

  /* ---------- Bọc an toàn tick, mgPay, renderTop, shellSyncHomeBars, modal ---------- */
  function installHooks() {
    if (typeof G.tick === 'function' && !G.tick._mxkWrapped) {
      const origTick = G.tick;
      const wrappedTick = function (dt, sim) {
        const b = !sim && dt > 0 ? getActiveBuff() : null;
        const Sref = getS();
        let snap = null;
        if (b && (b.careSlow > 0 || b.happyBoost > 0) && Sref && Array.isArray(Sref.cats)) {
          snap = new Map();
          for (let i = 0; i < Sref.cats.length; i++) {
            const c = Sref.cats[i];
            if (!c || isCatAway(c)) continue;
            snap.set(c.uid, { full: c.full, en: c.en, hp: c.hp });
          }
        }
        const res = origTick.apply(this, arguments);
        const Safter = getS();
        if (snap && b && Safter && Array.isArray(Safter.cats)) {
          const slow = clampNum(b.careSlow || 0, 0, 0.5);
          const hBoost = Math.max(0, b.happyBoost || 0) * Math.min(Number(dt) || 0, 5);
          for (let i = 0; i < Safter.cats.length; i++) {
            const c = Safter.cats[i];
            if (!c) continue;
            const prev = snap.get(c.uid);
            if (!prev) continue;
            if (slow > 0) {
              if (c.full < prev.full) c.full = clampNum(c.full + (prev.full - c.full) * slow, 0, 100);
              if (c.en < prev.en) c.en = clampNum(c.en + (prev.en - c.en) * slow, 0, 100);
              if (c.hp < prev.hp) c.hp = clampNum(c.hp + (prev.hp - c.hp) * slow, 0, 100);
            }
            if (hBoost > 0) {
              c.hp = clampNum(c.hp + hBoost, 0, 100);
            }
          }
        }
        return res;
      };
      wrappedTick._mxkWrapped = true;
      G.tick = wrappedTick;
    }

    if (typeof G.mgPay === 'function' && !G.mgPay._mxkWrapped) {
      const origMgPay = G.mgPay;
      const wrappedMgPay = function (gameObj, opts) {
        const b = getActiveBuff();
        if (b && b.miniMul > 1 && gameObj && !gameObj.done && gameObj.rew && opts && typeof opts.coins === 'number' && opts.coins > 0) {
          const boosted = Object.assign({}, opts, {
            coins: Math.round(opts.coins * b.miniMul),
          });
          return origMgPay.call(this, gameObj, boosted);
        }
        return origMgPay.apply(this, arguments);
      };
      wrappedMgPay._mxkWrapped = true;
      G.mgPay = wrappedMgPay;
    }

    if (typeof G.renderTop === 'function' && !G.renderTop._mxkWrapped) {
      const origRT = G.renderTop;
      const wrappedRT = function () {
        const r = origRT.apply(this, arguments);
        try { syncTopBuffChip(); } catch (e) {}
        return r;
      };
      wrappedRT._mxkWrapped = true;
      G.renderTop = wrappedRT;
    }

    if (typeof G.shellSyncHomeBars === 'function' && !G.shellSyncHomeBars._mxkWrapped) {
      const origDock = G.shellSyncHomeBars;
      const wrappedDock = function () {
        const r = origDock.apply(this, arguments);
        try { syncDockButton(); } catch (e) {}
        return r;
      };
      wrappedDock._mxkWrapped = true;
      G.shellSyncHomeBars = wrappedDock;
    }

    if (typeof G.modal === 'function' && !G.modal._mxkWrapped) {
      const origM = G.modal;
      const wrappedM = function () {
        if (!ownModal && typeof document !== 'undefined') {
          const m = document.getElementById('modal');
          if (m) m.classList.remove('mxk-m');
        }
        return origM.apply(this, arguments);
      };
      wrappedM._mxkWrapped = true;
      G.modal = wrappedM;
    }

    if (typeof G.closeModal === 'function' && !G.closeModal._mxkWrapped) {
      const origC = G.closeModal;
      const wrappedC = function () {
        if (typeof document !== 'undefined') {
          const m = document.getElementById('modal');
          if (m) m.classList.remove('mxk-m');
        }
        return origC.apply(this, arguments);
      };
      wrappedC._mxkWrapped = true;
      G.closeModal = wrappedC;
    }
  }

  installHooks();

  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', function (e) {
      if (typeof G.uxCanHotkey === 'function' && !G.uxCanHotkey(e)) return;
      if (typeof G.uxCanHotkey !== 'function') return;
      if (e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        openKitchen();
      }
    });

    const boot = function () {
      installHooks();
      try { syncTopBuffChip(); } catch (e) {}
      try { syncDockButton(); } catch (e) {}
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        boot();
        setTimeout(boot, 500);
      });
    } else {
      boot();
      setTimeout(boot, 500);
    }
  }
})();
