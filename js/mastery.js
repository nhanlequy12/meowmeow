(function () {
  'use strict';

  /* ============ HUY CHƯƠNG & DANH HIỆU CHỦ NHÀ (v1.2.19) ============
     Lưu độc lập ở localStorage['meoxu_mastery_v1'] ({ equipped, seen }).
     - 16 Danh hiệu & Cột mốc lớn chia 6 nhóm, đọc tiến độ thật an toàn 100%.
     - Pill danh hiệu #mx-title-badge cạnh <h1>🐾 MÈO XU</h1> trên .hdr (kèm chấm đỏ mốc mới).
     - Bọc nhẹ renderTop (throttle 1,5s) phát hiện mốc mới mở + toast chúc mừng.
     - Phím tắt T; xuất API: openMastery, masterySummary. */

  const G = typeof window !== 'undefined' ? window : globalThis;
  const STORE_KEY = 'meoxu_mastery_v1';
  const THROTTLE_MS = 1500;

  const GROUPS = [
    { id: 'story', ic: '📖', name: 'Cốt truyện' },
    { id: 'heart', ic: '💞', name: 'Tâm sự Tim' },
    { id: 'contra', ic: '⚔️', name: 'Chiến trận Contra' },
    { id: 'kitchen', ic: '🍳', name: 'Bếp Nhà Mèo' },
    { id: 'festival', ic: '🎊', name: 'Lễ Hội Bốn Mùa' },
    { id: 'care', ic: '🏡', name: 'Chăm sóc & Sưu tập' },
  ];

  const MEDALS = [
    // 1. Cốt truyện (3)
    {
      id: 'st_ch1',
      group: 'story',
      ic: '🏮',
      title: 'Người Thắp Đèn',
      desc: 'Hoàn thành Chương 1 của cốt truyện Ngõ Đèn Vàng.',
      eval: function (m) {
        const v = Math.min(m.storyDone, 1);
        return { done: m.storyDone >= 1, cur: v, max: 1, label: v + '/1 chương' };
      },
    },
    {
      id: 'st_ch16',
      group: 'story',
      ic: '📜',
      title: 'Người Giữ Ký Ức',
      desc: 'Hoàn thành Chương 16, nối dài ký ức ngôi nhà của bà.',
      eval: function (m) {
        const v = Math.min(m.storyDone, 16);
        return { done: m.storyDone >= 16, cur: v, max: 16, label: v + '/16 chương' };
      },
    },
    {
      id: 'st_ch32',
      group: 'story',
      ic: '🌟',
      title: 'Huyền Thoại Ngõ Đèn Vàng',
      desc: 'Hoàn thành trọn vẹn Chương 32 của đại hành trình.',
      eval: function (m) {
        const v = Math.min(m.storyDone, 32);
        return { done: m.storyDone >= 32, cur: v, max: 32, label: v + '/32 chương' };
      },
    },

    // 2. Tâm sự Tim (3)
    {
      id: 'ht_5',
      group: 'heart',
      ic: '💛',
      title: 'Bạn Thân Đàn Mèo',
      desc: 'Hoàn thành ít nhất 5 tập Tâm sự Tim cùng các nhân vật.',
      eval: function (m) {
        const v = Math.min(m.heartTotal, 5);
        return { done: m.heartTotal >= 5, cur: v, max: 5, label: v + '/5 tập tim' };
      },
    },
    {
      id: 'ht_15',
      group: 'heart',
      ic: '💖',
      title: 'Tri Kỷ Ngõ Nhỏ',
      desc: 'Hoàn thành ít nhất 15 tập Tâm sự Tim.',
      eval: function (m) {
        const v = Math.min(m.heartTotal, 15);
        return { done: m.heartTotal >= 15, cur: v, max: 15, label: v + '/15 tập tim' };
      },
    },
    {
      id: 'ht_et3',
      group: 'heart',
      ic: '💍',
      title: 'Lời Hứa Trọn Đời',
      desc: 'Đạt trọn 3/3 tim gắn kết với ít nhất 3 nhân vật.',
      eval: function (m) {
        const v = Math.min(m.heartEternal, 3);
        return { done: m.heartEternal >= 3, cur: v, max: 3, label: v + '/3 tri kỷ 3/3' };
      },
    },

    // 3. Chiến trận Contra (3)
    {
      id: 'ct_b1',
      group: 'contra',
      ic: '🎯',
      title: 'Xạ Thủ Mèo Đỏ',
      desc: 'Đánh bại ít nhất 1 Boss trong đấu trường Contra 2D.',
      eval: function (m) {
        const v = Math.min(m.contraBosses, 1);
        return { done: m.contraBosses >= 1, cur: v, max: 1, label: v + '/1 Boss' };
      },
    },
    {
      id: 'ct_b5',
      group: 'contra',
      ic: '🛡️',
      title: 'Khắc Tinh Hắc Miêu',
      desc: 'Đánh bại ít nhất 5 Boss khác nhau trong Contra 2D.',
      eval: function (m) {
        const v = Math.min(m.contraBosses, 5);
        return { done: m.contraBosses >= 5, cur: v, max: 5, label: v + '/5 Boss' };
      },
    },
    {
      id: 'ct_apex',
      group: 'contra',
      ic: '👑',
      title: 'Bá Chủ Đấu Trường',
      desc: 'Đạt hạng S ở bất kỳ màn nào, hoặc thắng Boss #8 / Boss Rush.',
      eval: function (m) {
        return {
          done: m.contraElite,
          cur: m.contraElite ? 1 : 0,
          max: 1,
          label: m.contraElite ? 'Đã chinh phục' : 'Hạng S · Boss #8 · Rush',
        };
      },
    },

    // 4. Bếp Nhà Mèo (3)
    {
      id: 'kt_1',
      group: 'kitchen',
      ic: '🥣',
      title: 'Phụ Bếp Đèn Vàng',
      desc: 'Nấu ít nhất 1 món thơm ngon trong Bếp Nhà Mèo.',
      eval: function (m) {
        const v = Math.min(m.kitchenTotal, 1);
        return { done: m.kitchenTotal >= 1, cur: v, max: 1, label: v + '/1 món' };
      },
    },
    {
      id: 'kt_6',
      group: 'kitchen',
      ic: '👨‍🍳',
      title: 'Đầu Bếp Khéo Tay',
      desc: 'Nấu ít nhất 6 món ăn khác nhau trong Bếp Nhà Mèo.',
      eval: function (m) {
        const v = Math.min(m.kitchenUnique, 6);
        return { done: m.kitchenUnique >= 6, cur: v, max: 6, label: v + '/6 món khác nhau' };
      },
    },
    {
      id: 'kt_12',
      group: 'kitchen',
      ic: '🍱',
      title: 'Vua Đầu Bếp Nhà Mèo',
      desc: 'Nấu đủ trọn bộ 12/12 món đặc sản trong Bếp Nhà Mèo.',
      eval: function (m) {
        const v = Math.min(m.kitchenUnique, 12);
        return { done: m.kitchenUnique >= 12, cur: v, max: 12, label: v + '/12 món' };
      },
    },

    // 5. Lễ Hội Bốn Mùa (2)
    {
      id: 'fv_1',
      group: 'festival',
      ic: '🎆',
      title: 'Khách Quý Mùa Hội',
      desc: 'Hoàn thành ít nhất 1 Lễ Hội theo mùa của con ngõ.',
      eval: function (m) {
        const v = Math.min(m.festDone, 1);
        return { done: m.festDone >= 1, cur: v, max: 1, label: v + '/1 lễ hội' };
      },
    },
    {
      id: 'fv_4',
      group: 'festival',
      ic: '🌸',
      title: 'Sứ Giả Bốn Mùa',
      desc: 'Hoàn thành trọn vẹn cả 4/4 Lễ Hội Bốn Mùa.',
      eval: function (m) {
        const v = Math.min(m.festDone, 4);
        return { done: m.festDone >= 4, cur: v, max: 4, label: v + '/4 lễ hội' };
      },
    },

    // 6. Chăm sóc & Sưu tập (2)
    {
      id: 'cr_10',
      group: 'care',
      ic: '🐾',
      title: 'Chủ Nhà Mát Tay',
      desc: 'Đạt Cấp ≥ 10 và đón ít nhất 10 bé mèo về nhà.',
      eval: function (m) {
        const ok = m.level >= 10 && m.catCount >= 10;
        const pct = Math.min(1, m.level / 10) * 0.5 + Math.min(1, m.catCount / 10) * 0.5;
        return {
          done: ok,
          cur: Math.round(pct * 100),
          max: 100,
          label: 'Cấp ' + Math.min(m.level, 10) + '/10 · ' + Math.min(m.catCount, 10) + '/10 mèo',
        };
      },
    },
    {
      id: 'cr_20',
      group: 'care',
      ic: '🏰',
      title: 'Đại Gia Đình Mèo',
      desc: 'Đạt Cấp ≥ 20 và mở rộng ít nhất 10 phòng ấm cúng.',
      eval: function (m) {
        const ok = m.level >= 20 && m.roomCount >= 10;
        const pct = Math.min(1, m.level / 20) * 0.5 + Math.min(1, m.roomCount / 10) * 0.5;
        return {
          done: ok,
          cur: Math.round(pct * 100),
          max: 100,
          label: 'Cấp ' + Math.min(m.level, 20) + '/20 · ' + Math.min(m.roomCount, 10) + '/10 phòng',
        };
      },
    },
  ];

  const MEDAL_MAP = Object.create(null);
  for (let i = 0; i < MEDALS.length; i++) MEDAL_MAP[MEDALS[i].id] = MEDALS[i];

  let curGroup = 'all';
  let ownModal = 0;
  let lastCheckAt = 0;
  let booted = false;
  let lastBadgeKey = '';
  const notifiedIds = new Set();

  function escHtml(s) {
    if (typeof G.esc === 'function') return G.esc(s);
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function sanitizeStore(raw) {
    const out = { equipped: '', seen: [] };
    if (!raw || typeof raw !== 'object') return out;
    if (typeof raw.equipped === 'string' && MEDAL_MAP[raw.equipped]) {
      out.equipped = raw.equipped;
    }
    if (Array.isArray(raw.seen)) {
      const uniq = new Set();
      for (let i = 0; i < raw.seen.length; i++) {
        const id = raw.seen[i];
        if (typeof id === 'string' && MEDAL_MAP[id]) uniq.add(id);
      }
      out.seen = Array.from(uniq);
    }
    return out;
  }

  function loadStore() {
    try {
      if (typeof localStorage === 'undefined') return { equipped: '', seen: [] };
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return { equipped: '', seen: [] };
      return sanitizeStore(JSON.parse(raw));
    } catch (e) {
      return { equipped: '', seen: [] };
    }
  }

  function saveStore(st) {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(STORE_KEY, JSON.stringify({
        equipped: st.equipped && MEDAL_MAP[st.equipped] ? st.equipped : '',
        seen: Array.isArray(st.seen) ? st.seen : [],
      }));
    } catch (e) {}
  }

  /* ---------- Thu thập tiến độ thật an toàn từ mọi hệ thống ---------- */
  function readMetrics() {
    let Sref = null;
    try { if (typeof S !== 'undefined' && S && typeof S === 'object') Sref = S; } catch (e) {}
    if (!Sref && G.S && typeof G.S === 'object') Sref = G.S;

    // 1. Cốt truyện
    let storyDone = 0;
    try {
      const ss = typeof G.storyS === 'function' ? G.storyS() : (Sref && Sref.story ? Sref.story : null);
      if (ss && typeof ss === 'object') {
        const ch = Number.isInteger(ss.ch) && ss.ch > 0 ? ss.ch : 0;
        const got = Array.isArray(ss.got) ? ss.got : [];
        let maxGot = 0;
        for (let i = 0; i < got.length; i++) {
          const g = Number(got[i]);
          if (Number.isInteger(g) && g >= 0) maxGot = Math.max(maxGot, g + 1);
        }
        storyDone = Math.max(ch, maxGot, got.length);
      }
    } catch (e) {}

    // 2. Tâm sự Tim
    let heartTotal = 0;
    let heartEternal = 0;
    let heartFallbackDone = null;
    try {
      if (typeof G.heartCompletedTotal === 'function') {
        heartTotal = Math.max(0, Number(G.heartCompletedTotal()) || 0);
      } else if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem('meoxu_hearts_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          heartFallbackDone = parsed && parsed.done && typeof parsed.done === 'object' ? parsed.done : null;
          if (heartFallbackDone) {
            for (const k of Object.keys(heartFallbackDone)) if (heartFallbackDone[k]) heartTotal++;
          }
        }
      }
    } catch (e) {}
    try {
      if (typeof G.heartEternalCount === 'function') {
        heartEternal = Math.max(0, Number(G.heartEternalCount()) || 0);
      } else if (typeof localStorage !== 'undefined') {
        let done = heartFallbackDone;
        if (!done) {
          const raw = localStorage.getItem('meoxu_hearts_v1');
          if (raw) {
            const parsed = JSON.parse(raw);
            done = parsed && parsed.done && typeof parsed.done === 'object' ? parsed.done : null;
          }
        }
        if (done) {
          const byChar = Object.create(null);
          for (const k of Object.keys(done)) {
            if (!done[k]) continue;
            const m = /^([a-z0-9_]+)_([0-9]+)$/i.exec(k);
            if (!m) continue;
            const cid = m[1];
            const idx = Number(m[2]);
            if (!byChar[cid]) byChar[cid] = new Set();
            byChar[cid].add(idx);
          }
          for (const cid of Object.keys(byChar)) {
            if (byChar[cid].has(0) && byChar[cid].has(1) && byChar[cid].has(2)) heartEternal++;
          }
        }
      }
    } catch (e) {}

    // 3. Contra 2D
    let contraBosses = 0;
    let contraElite = false;
    try {
      const bossSet = new Set();
      if (typeof G.contraRecords === 'function') {
        const rec = G.contraRecords();
        if (rec && typeof rec === 'object') {
          if (rec.stages && typeof rec.stages === 'object') {
            for (const k of Object.keys(rec.stages)) {
              const r = rec.stages[k];
              if (!r) continue;
              bossSet.add(String(k));
              if (r.rank === 'S') contraElite = true;
              if (Number(k) >= 7) contraElite = true; // Boss #8, #9+ (0-indexed 7, 8)
            }
          }
          if (rec.rush && (rec.rush.rank || rec.rush.score > 0 || rec.rush.time > 0)) {
            contraElite = true;
          }
          if (rec.endless && rec.endless.rank === 'S') {
            contraElite = true;
          }
        }
      }
      if (Sref && Sref.story && Sref.story.boss && typeof Sref.story.boss === 'object') {
        for (const k of Object.keys(Sref.story.boss)) {
          if (!Sref.story.boss[k]) continue;
          bossSet.add(String(k));
          if (k === '7' || k === '8' || Number(k) >= 7) contraElite = true;
        }
      }
      contraBosses = bossSet.size;
    } catch (e) {}

    // 4. Bếp Nhà Mèo
    let kitchenTotal = 0;
    let kitchenUnique = 0;
    try {
      if (typeof G.kitchenStats === 'function') {
        const ks = G.kitchenStats();
        if (ks && typeof ks === 'object') {
          kitchenTotal = Math.max(0, Number(ks.cookedTotal) || 0);
          kitchenUnique = Math.max(0, Number(ks.cookedUnique) || 0);
        }
      }
    } catch (e) {}

    // 5. Lễ Hội Bốn Mùa
    let festDone = 0;
    try {
      if (typeof G.festivalCompletedCount === 'function') {
        festDone = Math.max(0, Number(G.festivalCompletedCount()) || 0);
      }
    } catch (e) {}

    // 6. Chăm sóc & Sưu tập
    const level = Sref && typeof Sref.level === 'number' && Number.isFinite(Sref.level) ? Sref.level : 1;
    const catCount = Sref && Array.isArray(Sref.cats) ? Sref.cats.length : 0;
    const roomCount = Sref && Sref.rooms && typeof Sref.rooms === 'object' ? Object.keys(Sref.rooms).length : 0;

    return {
      storyDone: storyDone,
      heartTotal: heartTotal,
      heartEternal: heartEternal,
      contraBosses: contraBosses,
      contraElite: contraElite,
      kitchenTotal: kitchenTotal,
      kitchenUnique: kitchenUnique,
      festDone: festDone,
      level: level,
      catCount: catCount,
      roomCount: roomCount,
    };
  }

  function evaluateAll() {
    const metrics = readMetrics();
    const store = loadStore();
    const seenSet = new Set(store.seen);
    const items = [];
    let unlocked = 0;
    let unseen = 0;

    for (let i = 0; i < MEDALS.length; i++) {
      const m = MEDALS[i];
      let res = { done: false, cur: 0, max: 1, label: '0/1' };
      try {
        res = m.eval(metrics);
      } catch (e) {}
      const done = !!res.done;
      if (done) {
        unlocked++;
        if (!seenSet.has(m.id)) unseen++;
      }
      items.push({
        id: m.id,
        group: m.group,
        ic: m.ic,
        title: m.title,
        desc: m.desc,
        done: done,
        cur: res.cur,
        max: res.max,
        label: res.label,
        seen: seenSet.has(m.id),
      });
    }

    let equippedId = store.equipped;
    let equipped = null;
    if (equippedId) {
      const hit = items.find(function (x) { return x.id === equippedId && x.done; });
      if (hit) equipped = { id: hit.id, ic: hit.ic, title: hit.title, group: hit.group };
      else equippedId = '';
    }

    return {
      total: MEDALS.length,
      unlocked: unlocked,
      unseen: unseen,
      equippedId: equippedId,
      equipped: equipped,
      items: items,
      store: store,
    };
  }

  /* ---------- API công khai ---------- */
  function masterySummary() {
    const ev = evaluateAll();
    const groupStats = GROUPS.map(function (gr) {
      const list = ev.items.filter(function (x) { return x.group === gr.id; });
      const u = list.filter(function (x) { return x.done; }).length;
      return { id: gr.id, ic: gr.ic, name: gr.name, unlocked: u, total: list.length };
    });
    return {
      total: ev.total,
      unlocked: ev.unlocked,
      unseen: ev.unseen,
      equippedId: ev.equippedId,
      equipped: ev.equipped,
      groups: groupStats,
      items: ev.items,
    };
  }
  G.masterySummary = masterySummary;

  function applyBadgeVisual(btn, hasEq, ic, text, ev) {
    if (!btn) return;
    btn.classList.toggle('equipped', hasEq);
    btn.classList.toggle('has-new', ev.unseen > 0);
    btn.title = (hasEq ? 'Danh hiệu: ' + ev.equipped.title + ' · ' : '') + 'Huy chương ' + ev.unlocked + '/' + ev.total + ' (Phím T)';
    btn.setAttribute('aria-label', btn.title);
    btn.innerHTML =
      '<span class="mxm-bic" aria-hidden="true">' + ic + '</span>' +
      '<span class="mxm-btx">' + escHtml(text) + '</span>' +
      (ev.unseen > 0 ? '<span class="mxm-dot" aria-hidden="true"></span>' : '');
    if (typeof G.emoEl === 'function') {
      try { G.emoEl(btn); } catch (e) {}
    }
  }

  /* ---------- Pill Danh hiệu trên .hdr (mobile) & #top (desktop >=1024px) ---------- */
  function syncHeaderBadge(evOpt) {
    if (typeof document === 'undefined') return;
    const hdr = document.querySelector('.hdr');
    const topEl = document.getElementById('top');
    if (!hdr && !topEl) return;
    const ev = evOpt || evaluateAll();

    let btn = document.getElementById('mx-title-badge');
    if (!btn && hdr) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'mx-title-badge';
      btn.className = 'sm mxm-badge';
      btn.setAttribute('onclick', 'openMastery()');
      const h1 = hdr.querySelector('h1');
      if (h1 && h1.parentNode === hdr) {
        h1.insertAdjacentElement('afterend', btn);
      } else {
        hdr.insertBefore(btn, hdr.firstChild);
      }
    }

    let desk = topEl ? topEl.querySelector('#mx-title-desk') : null;
    if (!desk && topEl) {
      desk = document.createElement('button');
      desk.type = 'button';
      desk.id = 'mx-title-desk';
      desk.className = 'chip mxm-badge mxm-desk';
      desk.setAttribute('onclick', 'openMastery()');
      topEl.insertBefore(desk, topEl.firstChild);
    }

    const hasEq = !!ev.equipped;
    const ic = hasEq ? ev.equipped.ic : '🏅';
    const text = hasEq ? ev.equipped.title : ('Huy chương ' + ev.unlocked + '/' + ev.total);
    const key = (hasEq ? '1|' : '0|') + ic + '|' + text + '|' + (ev.unseen > 0 ? '1' : '0') + '|' + ev.unlocked;
    if (key === lastBadgeKey && (!btn || btn.innerHTML) && (!desk || desk.innerHTML)) return;
    lastBadgeKey = key;

    applyBadgeVisual(btn, hasEq, ic, text, ev);
    applyBadgeVisual(desk, hasEq, ic, text, ev);
  }

  function checkMasteryProgress(silent) {
    const ev = evaluateAll();
    const newlyUnlocked = [];
    for (let i = 0; i < ev.items.length; i++) {
      const it = ev.items[i];
      if (!it.done) continue;
      if (!notifiedIds.has(it.id)) {
        notifiedIds.add(it.id);
        if (!silent && booted) newlyUnlocked.push(it);
      }
    }
    booted = true;
    syncHeaderBadge(ev);

    if (newlyUnlocked.length) {
      const first = newlyUnlocked[0];
      try {
        if (typeof G.sfx === 'function') {
          let hasChime = false;
          try { hasChime = !!(typeof SFX_V !== 'undefined' && SFX_V && SFX_V.story_chime); } catch (e) {}
          if (!hasChime && G.SFX_V && G.SFX_V.story_chime) hasChime = true;
          if (hasChime) G.sfx('story_chime');
          else G.sfx('ok');
        }
      } catch (e) {}
      if (typeof G.toast === 'function') {
        const extra = newlyUnlocked.length > 1 ? ' (+' + (newlyUnlocked.length - 1) + ' mốc khác)' : '';
        try {
          G.toast('Mở khóa danh hiệu “' + first.title + '”' + extra + '! Bấm phím T để đeo danh hiệu.', {
            icon: first.ic,
            title: '🏅 Huy chương mới!',
            type: 'level',
            ms: 5600,
          });
        } catch (e) {}
      }
    }
  }

  /* ---------- Bảng 16 Huy chương & Danh hiệu (openMastery) ---------- */
  function markAllUnlockedSeen(ev) {
    const seen = new Set(ev.store.seen);
    let changed = false;
    for (let i = 0; i < ev.items.length; i++) {
      if (ev.items[i].done && !seen.has(ev.items[i].id)) {
        seen.add(ev.items[i].id);
        changed = true;
      }
    }
    if (changed) {
      ev.store.seen = Array.from(seen);
      saveStore(ev.store);
      ev.unseen = 0;
    }
  }

  function equipTitle(id) {
    const ev = evaluateAll();
    if (id) {
      const hit = ev.items.find(function (x) { return x.id === id && x.done; });
      if (!hit) return;
      ev.store.equipped = ev.store.equipped === id ? '' : id;
    } else {
      ev.store.equipped = '';
    }
    saveStore(ev.store);
    try {
      if (typeof G.sfx === 'function') G.sfx(ev.store.equipped ? 'ok' : 'click');
    } catch (e) {}
    const fresh = evaluateAll();
    syncHeaderBadge(fresh);
    renderMasteryModal(false);
  }

  function renderMasteryHtml(ev) {
    const pct = Math.round((ev.unlocked / ev.total) * 100);
    const eqBlock = ev.equipped
      ? '<div class="mxm-eq">' +
          '<span class="mxm-eq-ic" aria-hidden="true">' + ev.equipped.ic + '</span>' +
          '<div class="mxm-eq-bd"><small>Đang hiển thị cạnh tên nhà mèo</small><b>' + escHtml(ev.equipped.title) + '</b></div>' +
          '<button type="button" class="sm mxm-uneq" data-mxm-act="equip" data-mxm-id="">Tháo</button>' +
        '</div>'
      : '<div class="mxm-eq idle">' +
          '<span class="mxm-eq-ic" aria-hidden="true">🏅</span>' +
          '<div class="mxm-eq-bd"><small>Chưa đeo danh hiệu nào</small><b>Chạm “Đeo danh hiệu” ở mốc đã mở để gắn lên đầu trang!</b></div>' +
        '</div>';

    const tabsHtml =
      '<div class="mxm-tabs" role="tablist" aria-label="Nhóm huy chương">' +
        '<button type="button" role="tab" aria-selected="' + (curGroup === 'all' ? 'true' : 'false') +
          '" class="mxm-tab' + (curGroup === 'all' ? ' on' : '') + '" data-mxm-act="group" data-mxm-val="all">Tất cả (' + ev.unlocked + '/' + ev.total + ')</button>' +
        GROUPS.map(function (gr) {
          const list = ev.items.filter(function (x) { return x.group === gr.id; });
          const u = list.filter(function (x) { return x.done; }).length;
          const on = curGroup === gr.id;
          return '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') +
            '" class="mxm-tab' + (on ? ' on' : '') + '" data-mxm-act="group" data-mxm-val="' + gr.id + '">' +
            gr.ic + ' ' + escHtml(gr.name) + ' <span class="mxm-gcnt">' + u + '/' + list.length + '</span></button>';
        }).join('') +
      '</div>';

    const activeGroups = curGroup === 'all'
      ? GROUPS
      : GROUPS.filter(function (g) { return g.id === curGroup; });

    const secsHtml = activeGroups.map(function (gr) {
      const list = ev.items.filter(function (x) { return x.group === gr.id; });
      const u = list.filter(function (x) { return x.done; }).length;
      const cards = list.map(function (it) {
        const isEq = ev.equippedId === it.id;
        const p = it.max > 0 ? Math.max(0, Math.min(100, Math.round((it.cur / it.max) * 100))) : (it.done ? 100 : 0);
        const btnHtml = it.done
          ? '<button type="button" class="mxm-eqbtn' + (isEq ? ' active' : '') +
            '" data-mxm-act="equip" data-mxm-id="' + it.id + '">' +
            (isEq ? '✓ Đang đeo' : '🏅 Đeo danh hiệu') + '</button>'
          : '<span class="mxm-lock">🔒 ' + escHtml(it.label) + '</span>';

        return (
          '<article class="mxm-card' + (it.done ? ' done' : ' locked') + (isEq ? ' eq' : '') + '">' +
            '<div class="mxm-card-top">' +
              '<span class="mxm-ic" aria-hidden="true">' + it.ic + '</span>' +
              '<div class="mxm-info">' +
                '<b>' + escHtml(it.title) + '</b>' +
                '<p>' + escHtml(it.desc) + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="mxm-bar-row">' +
              '<div class="mxm-bar"><i style="width:' + p + '%"></i></div>' +
              '<span class="mxm-plbl">' + escHtml(it.done ? 'Hoàn thành' : it.label) + '</span>' +
            '</div>' +
            '<div class="mxm-card-ft">' + btnHtml + '</div>' +
          '</article>'
        );
      }).join('');

      return (
        '<section class="mxm-sec">' +
          '<h4 class="mxm-sttl">' + gr.ic + ' ' + escHtml(gr.name) + ' <span>' + u + '/' + list.length + '</span></h4>' +
          '<div class="mxm-grid">' + cards + '</div>' +
        '</section>'
      );
    }).join('');

    return (
      '<div class="mxm-wrap">' +
        '<header class="mxm-hd">' +
          '<div>' +
            '<h3>🏅 Huy Chương & Danh Hiệu</h3>' +
            '<p class="mxm-sub">Ghi dấu mọi cột mốc lớn của chủ nhà Ngõ Đèn Vàng.</p>' +
          '</div>' +
          '<div class="mxm-tot">' +
            '<b>' + ev.unlocked + '/' + ev.total + '</b>' +
            '<span>' + pct + '%</span>' +
          '</div>' +
        '</header>' +
        '<div class="mxm-tot-bar"><i style="width:' + pct + '%"></i></div>' +
        eqBlock +
        tabsHtml +
        '<div class="mxm-secs">' + secsHtml + '</div>' +
        '<footer class="mxm-foot">' +
          '<small>Phím tắt: nhấn <b>T</b> bất cứ lúc nào để mở bảng Huy chương & Danh hiệu.</small>' +
          '<button type="button" class="sm" data-mxm-act="close">Đóng</button>' +
        '</footer>' +
      '</div>'
    );
  }

  function renderMasteryModal(markSeen) {
    if (typeof G.modal !== 'function' || typeof document === 'undefined') return;
    const ev = evaluateAll();
    if (markSeen) {
      markAllUnlockedSeen(ev);
      syncHeaderBadge(ev);
    }
    const prevScroll = document.getElementById('mbox') ? document.getElementById('mbox').scrollTop : 0;
    const wasOpen = !!document.querySelector('#mbox .mxm-wrap');
    ownModal = 1;
    try {
      G.modal(renderMasteryHtml(ev));
    } finally {
      ownModal = 0;
    }
    const m = document.getElementById('modal');
    if (m) m.classList.add('mxm-m');
    const mbox = document.getElementById('mbox');
    if (mbox && wasOpen) mbox.scrollTop = prevScroll;
    const wrap = mbox && mbox.querySelector('.mxm-wrap');
    if (wrap) {
      wrap.addEventListener('click', function (e) {
        const btn = e.target && e.target.closest ? e.target.closest('[data-mxm-act]') : null;
        if (!btn) return;
        const act = btn.getAttribute('data-mxm-act');
        if (act === 'group') {
          const val = btn.getAttribute('data-mxm-val') || 'all';
          if (val !== curGroup) {
            curGroup = val;
            renderMasteryModal(false);
          }
        } else if (act === 'equip') {
          equipTitle(btn.getAttribute('data-mxm-id') || '');
        } else if (act === 'close') {
          if (typeof G.closeModal === 'function') G.closeModal();
        }
      });
    }
  }

  function openMastery() {
    renderMasteryModal(true);
  }
  G.openMastery = openMastery;

  /* ---------- Bọc nhẹ renderTop (throttle 1,5s) & modal ---------- */
  function installHooks() {
    if (typeof G.renderTop === 'function' && !G.renderTop._mxmWrapped) {
      const origRT = G.renderTop;
      const wrappedRT = function () {
        const r = origRT.apply(this, arguments);
        const nowMs = Date.now();
        if (nowMs - lastCheckAt >= THROTTLE_MS) {
          lastCheckAt = nowMs;
          try { checkMasteryProgress(false); } catch (e) {}
        } else if (typeof document !== 'undefined') {
          const topEl = document.getElementById('top');
          if (!document.getElementById('mx-title-badge') || (topEl && !topEl.querySelector('#mx-title-desk'))) {
            try { syncHeaderBadge(); } catch (e) {}
          }
        }
        return r;
      };
      wrappedRT._mxmWrapped = true;
      G.renderTop = wrappedRT;
    }

    if (typeof G.modal === 'function' && !G.modal._mxmWrapped) {
      const origM = G.modal;
      const wrappedM = function () {
        if (!ownModal && typeof document !== 'undefined') {
          const m = document.getElementById('modal');
          if (m) m.classList.remove('mxm-m');
        }
        return origM.apply(this, arguments);
      };
      wrappedM._mxmWrapped = true;
      G.modal = wrappedM;
    }

    if (typeof G.closeModal === 'function' && !G.closeModal._mxmWrapped) {
      const origC = G.closeModal;
      const wrappedC = function () {
        if (typeof document !== 'undefined') {
          const m = document.getElementById('modal');
          if (m) m.classList.remove('mxm-m');
        }
        return origC.apply(this, arguments);
      };
      wrappedC._mxmWrapped = true;
      G.closeModal = wrappedC;
    }
  }

  installHooks();

  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', function (e) {
      if (typeof G.uxCanHotkey !== 'function' || !G.uxCanHotkey(e)) return;
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        openMastery();
      }
    });

    const boot = function () {
      installHooks();
      try { checkMasteryProgress(true); } catch (e) {}
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        boot();
        setTimeout(function () { try { syncHeaderBadge(); } catch (e) {} }, 500);
      });
    } else {
      boot();
      setTimeout(function () { try { syncHeaderBadge(); } catch (e) {} }, 500);
    }
  }
})();
