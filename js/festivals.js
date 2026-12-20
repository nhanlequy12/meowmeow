"use strict";
/* ============ LỄ HỘI BỐN MÙA TƯƠNG TÁC (SEASONAL FESTIVALS · v1.2.19) ============
   4 lễ hội bốn mùa kiểu Stardew Valley:
     1. Xuân — Hội Hoa Anh Đào (Bắt 8 cánh đào cầu duyên trong 12 giây)
     2. Hạ   — Đêm Đèn Lồng Bến Cảng (Chọn lời chúc & thả 5 đèn hoa đăng)
     3. Thu  — Hội Trăng Rằm Ngõ Đèn Vàng (Phá cỗ & gõ 6 nhịp trống lân)
     4. Đông — Đêm Tuyết Chuông Vàng (Rung chuông vàng & tặng quà bí mật cho 1 bé mèo)
   Lưu độc lập trong localStorage['meoxu_festivals_v1'] — TUYỆT ĐỐI không ghi vào S.
   Giao diện: cửa sổ chung uwOpen (js/ui-kit.js, id 'fest'), 4 mùa là 4 tab; Esc đóng do ui.js, Space tương tác với trò chơi.
   API công khai: window.openFestival, window.festivalBgmActive, window.festivalCompletedCount. */

(function () {
  const FEST_STORE_KEY = 'meoxu_festivals_v1';
  const FEST_IDS = ['spring', 'summer', 'autumn', 'winter'];

  const FEST_DATA = [
    {
      id: 'spring',
      seasonName: 'Xuân',
      ic: '🌸',
      name: 'Hội Hoa Anh Đào',
      desc: 'Cánh hoa đào hồng rơi nhẹ khắp bậc thềm gỗ nhà bà. Trò chuyện cùng các bé mèo và bắt đủ 8 cánh đào cầu duyên trong 12 giây để giữ lại kỷ niệm mùa xuân!',
      cats: [
        { id: 'xoai', line: 'Gió xuân thổi cánh anh đào rơi đầy bậc thềm rồi! Chủ nhà thử bắt đủ 8 cánh đào cầu duyên đi, tớ đứng ngay góc hiên canh gió phụ bạn nhé!' },
        { id: 'may', line: 'Em vừa hãm xong ấm trà hoa đào mật ong thơm dịu lắm ạ! Chơi lễ hội xong chủ nhà nhớ nhấp một ngụm cho ngọt giọng nhé.' },
        { id: 'bun', line: 'Oa!! Cánh hoa màu hồng xoay xoay bay đẹp quá trời luôn!! Cháu nhảy lên vồ hụt ba lần rồi mà vẫn cười đau cả bụng ạ!' },
        { id: 'tam', line: 'Bản tin mùa xuân nóng hổi: ai bắt trọn tám cánh đào rơi trong hội ngõ nhỏ năm nay sẽ gặp toàn chuyện ngọt ngào suốt cả năm luôn đấy!' },
      ],
      keepsake: {
        ic: '🌸',
        title: 'Trâm Hoa Anh Đào Ngõ Nhỏ',
        quote: '“Tám cánh đào gói trọn một mùa xuân bình an — hễ gió đầu năm thổi qua hiên, tiếng rừ rừ lại nở hoa.”',
      },
    },
    {
      id: 'summer',
      seasonName: 'Hạ',
      ic: '🏮',
      name: 'Đêm Đèn Lồng Bến Cảng',
      desc: 'Đêm hè gió biển mát rười rượi ngoài cầu gỗ bến cảng cũ. Chọn lời chúc ấm áp rồi chạm lên mặt biển đêm thả 5 chiếc đèn hoa đăng gửi ra khơi xa!',
      cats: [
        { id: 'nghe', line: 'Đêm hè ngoài bến cảng lộng gió thích quá chủ nhà ơi! Thả năm chiếc hoa đăng xuống mặt biển trăng soi là tục lệ đẹp nhất của dân đi biển tụi tôi đấy!' },
        { id: 'mun', line: 'Biển tối nay phẳng lặng như gương. Ánh đèn hoa đăng nổi lên soi sáng cả cầu gỗ, thấy lòng bình yên đến lạ.' },
        { id: 'xoai', line: 'Tớ viết sẵn một lời ước bí mật lên chiếc đèn nhỏ rồi đấy! Đừng hỏi tớ ước gì — tất nhiên là ước cả nhà mình luôn đủ cá nướng và bình an mãi mãi!' },
        { id: 'khoi', line: 'Nhìn mấy chiếc đèn hoa đăng nối đuôi nhau trôi ra khơi giống hệt dải sao rơi xuống mặt nước vậy ạ! Đẹp quá chủ nhà ơi!' },
      ],
      wishes: [
        'Cả nhà luôn khỏe mạnh bình an',
        'Ngọn đèn vàng mãi cháy rực rỡ',
        'Mọi bé mèo lạc đều tìm thấy mái ấm',
        'Bốn mùa ngập tràn cá nướng & tiếng cười',
      ],
      keepsake: {
        ic: '🏮',
        title: 'Đèn Hoa Đăng Cảng Cũ',
        quote: '“Năm đốm lửa nhỏ trôi giữa sóng đêm, mang theo năm lời chúc dịu dàng từ mái hiên đèn vàng ra tận chân trời.”',
      },
    },
    {
      id: 'autumn',
      seasonName: 'Thu',
      ic: '🌕',
      name: 'Hội Trăng Rằm Ngõ Đèn Vàng',
      desc: 'Ánh trăng rằm tròn vành vạnh phủ vàng mâm cỗ bánh nướng hình cá giữa sân vườn. Phá cỗ cùng đàn mèo và gõ đúng 6 nhịp trống lân khuấy động cả con ngõ!',
      cats: [
        { id: 'tam', line: 'Mâm cỗ trung thu bày kín bánh nướng hình cá, bưởi ngọt với trà sen rồi! Chỉ chờ tiếng trống lân giòn giã của chủ nhà khai hội thôi đấy!' },
        { id: 'bun', line: 'Cháu đội thử mặt nạ lân mèo đỏ rồi nè chủ nhà ơi!! Hễ chủ nhà gõ trúng nhịp trống là cháu nhảy múa xoay vòng theo liền luôn nha!!' },
        { id: 'muop', line: 'Mặt trống da này bác vừa căng lại sáng nay nên đánh lên tiếng trầm ấm vang khắp ngõ luôn đấy. Canh nhịp chấm sáng đi qua vùng vàng là trúng ngay!' },
        { id: 'may', line: 'Trăng rằm đêm nay sáng quá chủ nhà nhỉ… Ngồi nghe tiếng trống lân và ăn bánh cá cùng cả đại gia đình thế này em thấy hạnh phúc trọn vẹn lắm ạ.' },
      ],
      keepsake: {
        ic: '🦁',
        title: 'Mặt Nạ Lân Mèo Đỏ',
        quote: '“Tùng! Cắc! Sáu hồi trống rộn ràng dưới ánh trăng thu, đánh thức cả tiếng cười giòn tan của con ngõ nhỏ.”',
      },
    },
    {
      id: 'winter',
      seasonName: 'Đông',
      ic: '🔔',
      name: 'Đêm Tuyết Chuông Vàng',
      desc: 'Tuyết đầu mùa rơi dịu qua quầng sáng vàng ấm áp. Rung chiếc chuông vàng 3 hồi chúc phúc mùa đông, rồi chọn tặng hộp quà bí mật cho một bé mèo thân thương!',
      cats: [
        { id: 'cao', line: 'Tuyết đầu mùa phủ trắng đầu ngõ rồi. Tôi treo chiếc chuông đồng vàng giữa sân — chỉ cần chủ nhà rung lên ba tiếng là cả xóm sẽ rực ấm hơi lễ hội.' },
        { id: 'muop', line: 'Chuông vàng này bác đánh bóng cả buổi sáng đấy! Rung xong cháu nhớ chọn tặng hộp quà bí mật cho một bé để xem bé ấy bất ngờ thế nào nhé!' },
        { id: 'khoi', line: 'Bông tuyết rơi xuyên qua ánh đèn vàng trông lấp lánh như bụi sao mùa đông vậy ạ! Em đứng đây chờ nghe tiếng chuông ngân vang nè!' },
        { id: 'xoai', line: 'Trời đông lạnh thế này mà đứng bên bạn dưới đèn vàng tớ chẳng thấy rét tẹo nào! Rung chuông vàng rồi chọn tặng quà bí mật đi nhé — ai nhận cũng mừng rỡ lắm đấy!' },
      ],
      gifts: [
        { id: 'xoai', gift: 'Khăn len đỏ thêu hình cá', reply: 'Ôi trời ơi đúng chiếc khăn len đỏ tớ thèm cả tuần nay luôn!! Tớ đeo lên ngay cho bạn xem nè — cảm ơn chủ nhà nhất trên đời luôn đấy nhé!' },
        { id: 'mun', gift: 'Bình giữ nhiệt trà gừng', reply: '… Bạn nhớ cả chuyện tôi hay ngồi gác mái ngói lúc trời lạnh sao? Uống một ngụm ấm tận lòng rồi. Cảm ơn chủ nhà rất nhiều.' },
        { id: 'may', gift: 'Hộp chỉ vàng & hương hoa cúc', reply: 'Ui cha đẹp quá đi ạ!! Mùa đông năm nay em sẽ dùng cuộn chỉ vàng này khâu thêm mấy chiếc gối ấm cho cả nhà mình luôn!' },
        { id: 'tam', gift: 'Bút máy mực son & sổ mới', reply: 'Quà chuẩn gu phóng viên số một khu phố luôn chủ nhà ơi!! Trang đầu tiên tôi ghi ngay: “Đêm tuyết ấm áp nhất thế kỷ!”' },
        { id: 'bun', gift: 'Hộp bánh quy cá tuyết khổng lồ', reply: 'OA!! TO BẰNG CÁI ĐẦU CHÁU LUÔN NÈ!! Cháu để dành nửa hộp mời chủ nhà ăn chung dưới ánh đèn vàng nha!! Cảm ơn chủ nhà ạ!!' },
        { id: 'nghe', gift: 'La bàn đồng khắc bông tuyết', reply: 'Haha tuyệt cú mèo! Mùa đông không ra khơi nhưng cầm chiếc la bàn mới này thấy lòng rạo rực hẳn lên! Cảm ơn thuyền trưởng chủ nhà!' },
        { id: 'muop', gift: 'Bộ dầu dưỡng gỗ mít thơm', reply: 'Khà khà, đúng thứ bác thợ mộc già này quý nhất rồi! Dùng dầu này đánh bóng hộp đồ nghề với chiếc Cờ Lê Vàng thì sáng bóng trăm năm cháu ạ!' },
        { id: 'khoi', gift: 'Đèn lồng pha lê sao tuyết', reply: 'Ánh sáng bên trong lấp lánh hệt như Chòm Đèn Vàng vậy ạ!! Em sẽ treo ngay cạnh gối ngủ để đêm tuyết nào cũng mơ thấy cả nhà mình!' },
        { id: 'cao', gift: 'Găng tay giữ ấm viền vàng', reply: '… *lặng người một giây rồi mỉm cười thật ấm* … Đôi găng tay này vừa in. Từ đêm tuyết này, đôi tay giữ cổng của tôi sẽ không bao giờ lạnh nữa. Cảm ơn chủ nhà.' },
      ],
      keepsake: {
        ic: '🔔',
        title: 'Chuông Vàng Đêm Tuyết Đầu Tiên',
        quote: '“Ba hồi chuông vàng ngân lên giữa màn tuyết trắng, gửi một hộp quà nhỏ và trọn vẹn hơi ấm tới trái tim người thân.”',
      },
    },
  ];

  const FEST_MAP = Object.create(null);
  FEST_DATA.forEach(f => { FEST_MAP[f.id] = f; });

  const FEST_STATE = {
    open: false,
    season: 'spring',
    chatIdx: 0,
    raf: 0,
    timer: 0,
    game: null,
  };

  /* ---------- tiện ích an toàn ---------- */
  function festEsc(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[m]));
  }

  function festReducedMotion() {
    if (typeof S !== 'undefined' && S && S.set && (S.set.low || S.set.eco)) return true;
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
  }

  function festSfx(kind) {
    if (typeof sfx !== 'function') return;
    try { sfx(kind, { force: 1 }); } catch (e) {}
  }

  function festVoice(whoId) {
    if (typeof sfxVoice !== 'function') return;
    try { sfxVoice(whoId); } catch (e) {}
  }

  function festWho(id) {
    if (typeof STORY_WHO !== 'undefined' && STORY_WHO && STORY_WHO[id]) return STORY_WHO[id];
    const fallbacks = {
      xoai: { n: 'Xoài', col: '#c98a2e' },
      mun: { n: 'Mun', col: '#8e7ab5' },
      may: { n: 'Mây', col: '#5fa3c7' },
      tam: { n: 'Cô Ba Tam Thể', col: '#d46a4e' },
      bun: { n: 'Bún', col: '#e07a9a' },
      nghe: { n: 'Nghệ', col: '#d69324' },
      muop: { n: 'Bác Mướp thợ mộc', col: '#8c6d53' },
      khoi: { n: 'Khói', col: '#7c93b5' },
      cao: { n: 'Lão Cáo Bóng Đêm', col: '#c94242' },
    };
    return fallbacks[id] || { n: id, col: '#c98a2e' };
  }

  function festPortrait(id, sc) {
    const W = festWho(id);
    if (typeof stWhoIcon === 'function') {
      try {
        const h = stWhoIcon(W, sc || 1.05);
        if (h) return h;
      } catch (e) {}
    }
    return uIc('cat', 32);
  }

  /* ---------- lưu trữ độc lập & chống hỏng dữ liệu ---------- */
  function festLoad() {
    const clean = { done: {} };
    try {
      if (typeof localStorage === 'undefined') return clean;
      const raw = localStorage.getItem(FEST_STORE_KEY);
      if (!raw) return clean;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.done || typeof parsed.done !== 'object') return clean;
      for (let i = 0; i < FEST_IDS.length; i++) {
        const id = FEST_IDS[i];
        const rec = parsed.done[id];
        if (rec && typeof rec === 'object') {
          const item = { at: Number.isFinite(rec.at) ? rec.at : Date.now() };
          if (typeof rec.gift === 'string' && rec.gift.length <= 16) item.gift = rec.gift;
          if (typeof rec.wish === 'string' && rec.wish.length <= 80) item.wish = rec.wish;
          clean.done[id] = item;
        }
      }
    } catch (e) {}
    return clean;
  }

  function festSave(data) {
    try {
      if (typeof localStorage === 'undefined') return;
      const out = { done: {} };
      const src = data && data.done && typeof data.done === 'object' ? data.done : {};
      for (let i = 0; i < FEST_IDS.length; i++) {
        const id = FEST_IDS[i];
        if (src[id] && typeof src[id] === 'object') out.done[id] = src[id];
      }
      localStorage.setItem(FEST_STORE_KEY, JSON.stringify(out));
    } catch (e) {}
  }

  function festMarkDone(seasonId, extra) {
    if (!FEST_IDS.includes(seasonId)) return;
    const st = festLoad();
    const prev = st.done[seasonId] || {};
    st.done[seasonId] = Object.assign({ at: prev.at || Date.now() }, prev, extra || {});
    festSave(st);
    festSfx('story_chime');
    if (typeof fxpFireworks === 'function') {
      try { fxpFireworks(5); } catch (e) {}
    }
    festInjectDock();
    if (typeof toast === 'function') {
      const f = FEST_MAP[seasonId];
      if (f) toast('Mở khóa kỷ niệm lễ hội: ' + f.keepsake.title + '!', { type: 'level', title: f.name, key: 'festdone' });
    }
  }

  function festivalCompletedCount() {
    const st = festLoad();
    let n = 0;
    for (let i = 0; i < FEST_IDS.length; i++) {
      if (st.done[FEST_IDS[i]]) n++;
    }
    return n;
  }

  function festivalBgmActive() {
    return !!FEST_STATE.open;
  }

  function festDetectSeason() {
    try {
      if (typeof wxNow === 'function') {
        const w = wxNow();
        const sid = w && w.season && w.season.id;
        if (FEST_IDS.includes(sid)) return sid;
      }
    } catch (e) {}
    const m = new Date().getMonth();
    if (m <= 2) return 'spring';
    if (m <= 5) return 'summer';
    if (m <= 8) return 'autumn';
    return 'winter';
  }

  /* ---------- dừng mọi vòng lặp mini-game đang chạy ---------- */
  function festStopGame() {
    if (FEST_STATE.raf) {
      cancelAnimationFrame(FEST_STATE.raf);
      FEST_STATE.raf = 0;
    }
    if (FEST_STATE.timer) {
      clearInterval(FEST_STATE.timer);
      clearTimeout(FEST_STATE.timer);
      FEST_STATE.timer = 0;
    }
    if (FEST_STATE.endTimer) {
      clearTimeout(FEST_STATE.endTimer);
      FEST_STATE.endTimer = 0;
    }
    FEST_STATE.game = null;
  }

  // nút của trò chơi bấm theo nhịp: bắt bằng pointerdown, vì ui.js bỏ cú bấm thứ 2 liền nhau trong hộp thoại;
  // click không có detail là bấm bằng bàn phím (Enter)
  function festTap(el, fn) {
    if (!el) return;
    el.addEventListener('pointerdown', e => { if (!e.button && !el.disabled) fn(); });
    el.addEventListener('click', e => { if (!e.detail && !el.disabled) fn(); });
  }

  /* ---------- dựng nội dung cửa sổ (uwOpen id 'fest') ---------- */
  function festSteps(names, cur, done) {
    return '<div class="fest-steps urow">' + names.map((n, i) => {
      const ok = done || i < cur;
      return (i ? '<span class="fest-sep" aria-hidden="true">›</span>' : '') +
        uChip((ok ? uIc('check', 16) : '') + 'Bước ' + (i + 1) + '/' + names.length + ' · ' + festEsc(n), ok ? 'ok' : i === cur ? 'acc' : '');
    }).join('') + '</div>';
  }

  function festGameHd(title, hud) {
    return '<div class="fest-game-hd"><h4 class="u-h">' + festEsc(title) + '</h4><div class="urow" id="fest-hud">' + hud + '</div></div>';
  }

  function festTabs() {
    const st = festLoad();
    const cur = festDetectSeason();
    return FEST_DATA.map(d => ({
      id: d.id,
      t: 'Mùa ' + festEsc(d.seasonName),
      n: st.done[d.id] ? uIc('check', 16) : '',
      dot: d.id === cur && !st.done[d.id] ? 1 : 0,
    }));
  }

  function festRes() {
    return uChip(uIc('trophy', 16) + uN(festivalCompletedCount()) + '/4 kỷ niệm', 'rw',
      'Kỷ niệm đã nhận ở bốn mùa. Nhạc lễ hội phát khi cửa sổ này mở.');
  }

  function festSay(F, i) {
    const c = F.cats[i];
    return '<b class="fest-say-who">' + festEsc(festWho(c.id).n) + '</b>' + festEsc(c.line);
  }

  function festBody(seasonId) {
    const F = FEST_MAP[seasonId] || FEST_DATA[0];
    const rec = festLoad().done[F.id] || null;
    const ci = Math.max(0, Math.min(F.cats.length - 1, FEST_STATE.chatIdx | 0));
    const chips = (F.id === festDetectSeason() ? uChip(uIc('sparkle', 16) + 'Đang diễn ra', 'acc') : '') +
      (rec ? uChip(uIc('check', 16) + 'Đã nhận kỷ niệm', 'ok') : uChip(uIc('gift', 16) + 'Chưa nhận kỷ niệm', 'rw'));
    const cats = F.cats.map((c, i) =>
      '<button type="button" class="ucard is-tap fest-cat' + (i === ci ? ' is-sel' : '') + '" data-fcat="' + i + '" aria-pressed="' + (i === ci) + '">' +
        '<span class="fest-cat-ic">' + festPortrait(c.id, 1.0) + '</span><span>' + festEsc(festWho(c.id).n) + '</span></button>'
    ).join('');
    const ks = rec
      ? '<section class="ucard fest-ks">' + uIc('gift', 32) + '<div><div class="u-cap">Kỷ niệm lễ hội</div>' +
          '<h4 class="u-h">' + festEsc(F.keepsake.title) + '</h4><p class="u-sub fest-ks-q">' + festEsc(F.keepsake.quote) + '</p></div></section>'
      : '';
    return '<div class="fest-root">' +
      '<section class="ucard fest-hero"><div class="fest-hero-hd"><h4 class="u-h2">' + festEsc(F.name) + '</h4><div class="urow">' + chips + '</div></div>' +
        '<p class="u-sub u-2l" tabindex="0" data-tip="' + festEsc(F.desc) + '">' + festEsc(F.desc) + '</p></section>' +
      '<section><div class="fest-sec-hd"><h4 class="u-h">Lời chúc của các bé</h4><span class="u-cap">Chạm một bé để nghe</span></div>' +
        '<div class="usay fest-say" aria-live="polite" style="--ti:' + ci + '">' + festSay(F, ci) + '</div>' +
        '<div class="ugrid fest-cats">' + cats + '</div></section>' +
      '<section class="ucard fest-game" id="fest-game-box"></section>' +
      ks + '</div>';
  }

  function festRender() {
    if (typeof uwIs !== 'function' || !uwIs('fest')) return;
    festStopGame();
    UW.o.tabs = festTabs();
    uwDraw();
    festMount();
  }

  // gắn sự kiện sau mỗi lần vẽ (uwDraw thay toàn bộ HTML của hộp thoại)
  function festMount() {
    festStopGame();
    const root = document.querySelector('#mbox .fest-root');
    if (!root) return;
    const seasonId = FEST_IDS.includes(FEST_STATE.season) ? FEST_STATE.season : 'spring';
    const F = FEST_MAP[seasonId];
    const rec = festLoad().done[seasonId] || null;

    root.querySelectorAll('[data-fcat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-fcat'));
        if (!Number.isInteger(idx) || idx < 0 || idx >= F.cats.length) return;
        FEST_STATE.chatIdx = idx;
        root.querySelectorAll('[data-fcat]').forEach((b, i) => {
          b.classList.toggle('is-sel', i === idx);
          b.setAttribute('aria-pressed', String(i === idx));
        });
        const say = root.querySelector('.fest-say');
        if (say) { say.innerHTML = festSay(F, idx); say.style.setProperty('--ti', idx); }
        festVoice(F.cats[idx].id);
      });
    });

    const box = root.querySelector('#fest-game-box');
    if (box) {
      if (seasonId === 'spring') festMountSpring(box, F, rec);
      else if (seasonId === 'summer') festMountSummer(box, F, rec);
      else if (seasonId === 'autumn') festMountAutumn(box, F, rec);
      else festMountWinter(box, F, rec);
    }
  }

  /* ---------- MINI-GAME 1 (XUÂN): Bắt 8 Cánh Đào Cầu Duyên (12s) ---------- */
  function festMountSpring(box, F, rec) {
    const TARGET = 8;
    const DURATION = 12;
    const STEPS = ['Bắt cánh đào', 'Nhận kỷ niệm'];
    box.innerHTML =
      festGameHd('Bắt ' + TARGET + ' cánh đào cầu duyên',
        uChip('<span id="fs-cnt">0/' + TARGET + ' cánh</span>', 'acc') + uChip(uIc('hourglass', 16) + '<span id="fs-tm">' + DURATION + '.0s</span>')) +
      festSteps(STEPS, rec ? 1 : 0, !!rec) +
      '<div class="fest-stage st-spring" id="fs-stage">' +
        '<p class="u-sub fest-tip">Chạm cánh đào đang rơi hoặc nhấn ' + uKbd('Space') + ' để bắt đủ ' + TARGET + ' cánh trong ' + DURATION + ' giây.</p>' +
        uBtn(rec ? 'Chơi lại' : 'Bắt đầu', '', 'p', { attr: 'id="fs-start"' }) +
      '</div>';

    const stage = box.querySelector('#fs-stage');
    const cntEl = box.querySelector('#fs-cnt');
    const tmEl = box.querySelector('#fs-tm');

    function startSpring() {
      festStopGame();
      festSfx('choice');
      stage.innerHTML = '';
      const petals = [];
      let caught = 0;
      let startAt = performance.now();
      let lastTs = startAt;
      let nextSpawn = 0;
      let ended = false;
      const rm = festReducedMotion();

      function spawnPetal() {
        const w = Math.max(220, stage.clientWidth || 420);
        const pEl = document.createElement('button');
        pEl.type = 'button';
        pEl.className = 'fest-petal';
        pEl.setAttribute('aria-label', 'Bắt cánh đào');
        const p = {
          el: pEl,
          x: 24 + Math.random() * Math.max(40, w - 72),
          y: -26,
          vy: (rm ? 28 : 48) + Math.random() * (rm ? 16 : 36),
          ph: Math.random() * 6.28,
          amp: rm ? 8 : 22,
          alive: true,
        };
        const catchIt = ev => {
          if (ev) ev.stopPropagation();
          if (!p.alive || ended) return;
          p.alive = false;
          const pop = document.createElement('span');
          pop.className = 'fest-pop';
          pop.textContent = '+1';
          pop.style.left = Math.round(p.x + 8) + 'px';
          pop.style.top = Math.round(Math.max(8, p.y)) + 'px';
          stage.appendChild(pop);
          setTimeout(() => { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 560);
          if (pEl.parentNode) pEl.parentNode.removeChild(pEl);
          caught++;
          cntEl.textContent = caught + '/' + TARGET + ' cánh';
          festSfx('choice');
          if (caught >= TARGET) finish(true);
        };
        pEl.addEventListener('pointerdown', catchIt);
        pEl.addEventListener('click', catchIt);
        p.catchIt = catchIt;
        stage.appendChild(pEl);
        petals.push(p);
      }

      function finish(win) {
        if (ended) return;
        ended = true;
        festStopGame();
        if (win) {
          festMarkDone('spring');
          festRender();
        } else {
          stage.innerHTML =
            '<p class="u-sub fest-tip">Hết giờ: bạn bắt được ' + caught + '/' + TARGET + ' cánh đào. Thử lại nhé!</p>' +
            uBtn('Thử lại', '', 'p', { attr: 'id="fs-retry"' });
          festTap(stage.querySelector('#fs-retry'), startSpring);
          FEST_STATE.game = { kind: 'spring', onSpace: startSpring };
        }
      }

      FEST_STATE.game = {
        kind: 'spring',
        onSpace() {
          const hit = petals.find(x => x.alive && x.y >= -10);
          if (hit) hit.catchIt();
        },
      };

      for (let i = 0; i < 3; i++) spawnPetal();
      petals.forEach((p, idx) => { p.y = 16 + idx * 34; });

      function tick(ts) {
        if (ended || !FEST_STATE.open) return;
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        const left = Math.max(0, DURATION - (ts - startAt) / 1000);
        tmEl.textContent = left.toFixed(1) + 's';
        if (left <= 0) {
          finish(false);
          return;
        }
        nextSpawn -= dt;
        const aliveN = petals.filter(x => x.alive).length;
        if (nextSpawn <= 0 && aliveN < 6) {
          spawnPetal();
          nextSpawn = 0.52;
        }
        const h = Math.max(180, stage.clientHeight || 190);
        const w = Math.max(220, stage.clientWidth || 420);
        const tSec = ts / 1000;
        for (let i = petals.length - 1; i >= 0; i--) {
          const p = petals[i];
          if (!p.alive) { petals.splice(i, 1); continue; }
          p.y += p.vy * dt;
          const dx = Math.sin(tSec * 2.4 + p.ph) * p.amp;
          const px = Math.max(6, Math.min(w - 50, p.x + dx));
          p.el.style.left = px.toFixed(1) + 'px';
          p.el.style.top = p.y.toFixed(1) + 'px';
          if (p.y > h + 16) {
            p.alive = false;
            if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
            petals.splice(i, 1);
          }
        }
        FEST_STATE.raf = requestAnimationFrame(tick);
      }
      FEST_STATE.raf = requestAnimationFrame(tick);
    }

    festTap(box.querySelector('#fs-start'), startSpring);
    FEST_STATE.game = { kind: 'spring', onSpace: startSpring };
  }

  /* ---------- MINI-GAME 2 (HẠ): Chọn Lời Chúc & Thả 5 Đèn Hoa Đăng ---------- */
  function festMountSummer(box, F, rec) {
    const TARGET = 5;
    const STEPS = ['Chọn lời chúc', 'Thả đèn hoa đăng'];
    let wishIdx = 0;
    let released = 0;
    let doneNow = false;

    const wishesHtml = F.wishes.map((w, idx) =>
      '<button type="button" class="btn-s fest-wish" data-fwish="' + idx + '" aria-pressed="' + (idx === 0) + '">' + festEsc(w) + '</button>'
    ).join('');

    box.innerHTML =
      festGameHd('Thả ' + TARGET + ' đèn hoa đăng', uChip('<span id="fsu-cnt">0/' + TARGET + ' đèn</span>', 'acc')) +
      '<div id="fsu-steps">' + festSteps(STEPS, 0, false) + '</div>' +
      '<div class="fest-wishes" role="group" aria-label="Chọn lời chúc">' + wishesHtml + '</div>' +
      '<div class="fest-stage st-summer" id="fsu-stage">' +
        '<span class="fest-moon" aria-hidden="true">' + uIc('fullmoon', 32) + '</span>' +
        '<p class="u-sub fest-tip" id="fsu-tip">Chạm mặt biển, nhấn ' + uKbd('Space') + ' hoặc bấm nút để thả đèn mang lời chúc.</p>' +
        uBtn(rec ? 'Thả thêm đèn' : 'Thả đèn (1/' + TARGET + ')', '', 'p', { attr: 'id="fsu-drop"' }) +
      '</div>';

    const stage = box.querySelector('#fsu-stage');
    const cntEl = box.querySelector('#fsu-cnt');
    const dropBtn = box.querySelector('#fsu-drop');
    const tipEl = box.querySelector('#fsu-tip');
    const stepsEl = box.querySelector('#fsu-steps');

    box.querySelectorAll('[data-fwish]').forEach(btn => {
      btn.addEventListener('click', () => {
        wishIdx = Number(btn.getAttribute('data-fwish')) || 0;
        box.querySelectorAll('[data-fwish]').forEach((b, i) => b.setAttribute('aria-pressed', String(i === wishIdx)));
        festSfx('click');
      });
    });

    function dropLantern(px, py) {
      if (doneNow) return;
      released++;
      const wish = F.wishes[wishIdx] || F.wishes[0];
      const w = Math.max(240, stage.clientWidth || 420);
      const h = Math.max(170, stage.clientHeight || 190);
      const x = px != null ? Math.max(28, Math.min(w - 110, px - 45)) : (24 + ((released - 1) / TARGET) * (w - 140) + Math.random() * 18);
      const y = py != null ? Math.max(46, Math.min(h - 54, py - 20)) : (56 + (released % 2) * 38 + Math.random() * 18);

      const lt = document.createElement('div');
      lt.className = 'fest-lantern';
      lt.style.left = Math.round(x) + 'px';
      lt.style.top = Math.round(y) + 'px';
      lt.innerHTML = '<i class="fest-lantern-glow"></i><span class="fest-lantern-txt">' + festEsc(wish) + '</span>';
      stage.appendChild(lt);

      cntEl.textContent = released + '/' + TARGET + ' đèn';
      if (released === 1 && stepsEl) stepsEl.innerHTML = festSteps(STEPS, 1, false);
      festSfx('choice');
      if (tipEl) tipEl.style.opacity = '.35';

      if (released >= TARGET) {
        doneNow = true;
        if (dropBtn) dropBtn.disabled = true;
        if (stepsEl) stepsEl.innerHTML = festSteps(STEPS, 2, true);
        if (FEST_STATE.endTimer) clearTimeout(FEST_STATE.endTimer);
        FEST_STATE.endTimer = setTimeout(() => {
          FEST_STATE.endTimer = 0;
          if (!FEST_STATE.open || FEST_STATE.season !== 'summer') return;
          festMarkDone('summer', { wish });
          festRender();
        }, 700);
      } else if (dropBtn) {
        dropBtn.textContent = 'Thả đèn (' + (released + 1) + '/' + TARGET + ')';
      }
    }

    stage.addEventListener('click', ev => {
      if (ev.target.closest('button')) return;
      const r = stage.getBoundingClientRect();
      dropLantern(ev.clientX - r.left, ev.clientY - r.top);
    });
    festTap(dropBtn, () => dropLantern(null, null));

    FEST_STATE.game = {
      kind: 'summer',
      onSpace() { dropLantern(null, null); },
    };
  }

  /* ---------- MINI-GAME 3 (THU): Phá Cỗ & Gõ 6 Nhịp Trống Lân ---------- */
  function festMountAutumn(box, F, rec) {
    const TARGET = 6;
    box.innerHTML =
      festGameHd('Gõ ' + TARGET + ' nhịp trống lân', uChip('<span id="fau-cnt">0/' + TARGET + ' nhịp</span>', 'acc')) +
      festSteps(['Gõ trống lân', 'Nhận kỷ niệm'], rec ? 1 : 0, !!rec) +
      '<div class="fest-stage st-autumn" id="fau-stage">' +
        '<span class="fest-lion" id="fau-lion" aria-hidden="true">' + uIc('lion', 48) + '</span>' +
        '<p class="u-sub fest-tip">Gõ trống khi chấm sáng vào vùng vàng ở giữa, hoặc nhấn ' + uKbd('Space') + '.</p>' +
        '<div class="fest-rhythm" aria-hidden="true"><div class="fest-rhythm-zone"></div><div class="fest-rhythm-dot" id="fau-dot" style="left:50%"></div></div>' +
        uBtn(rec ? 'Gõ trống (chơi lại)' : 'Gõ trống', '', 'p', { attr: 'id="fau-drum"' }) +
        '<p class="fest-fb" id="fau-fb" aria-live="polite">Sẵn sàng: canh nhịp rồi gõ.</p>' +
      '</div>';

    const dotEl = box.querySelector('#fau-dot');
    const drumBtn = box.querySelector('#fau-drum');
    const lionEl = box.querySelector('#fau-lion');
    const cntEl = box.querySelector('#fau-cnt');
    const fbEl = box.querySelector('#fau-fb');

    let hits = 0;
    let phase = 0;
    let lastTs = performance.now();
    let ended = false;
    const speed = festReducedMotion() ? 1.5 : 2.35;

    function hitDrum() {
      if (ended) return;
      const pct = 50 + Math.sin(phase) * 44;
      if (pct >= 30 && pct <= 70) {
        hits++;
        cntEl.textContent = hits + '/' + TARGET + ' nhịp';
        fbEl.textContent = hits < TARGET ? 'TÙNG! CẮC! Trúng nhịp (' + hits + '/' + TARGET + ')' : 'TÙNG TÙNG CẮC! Điệu múa lân hoàn hảo!';
        festSfx('choice');
        if (lionEl) {
          lionEl.classList.remove('jump');
          void lionEl.offsetWidth;
          lionEl.classList.add('jump');
          setTimeout(() => lionEl && lionEl.classList.remove('jump'), 200);
        }
        if (hits >= TARGET) {
          ended = true;
          festStopGame();
          FEST_STATE.endTimer = setTimeout(() => {
            FEST_STATE.endTimer = 0;
            if (!FEST_STATE.open || FEST_STATE.season !== 'autumn') return;
            festMarkDone('autumn');
            festRender();
          }, 520);
        }
      } else {
        festSfx('click');
        fbEl.textContent = 'Suýt trúng! Chờ chấm sáng vào vùng vàng ở giữa.';
      }
    }

    festTap(drumBtn, hitDrum);
    FEST_STATE.game = {
      kind: 'autumn',
      onSpace() { hitDrum(); },
    };

    function tick(ts) {
      if (ended || !FEST_STATE.open) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      phase += dt * speed;
      const pct = 50 + Math.sin(phase) * 44;
      if (dotEl) dotEl.style.left = pct.toFixed(1) + '%';
      FEST_STATE.raf = requestAnimationFrame(tick);
    }
    FEST_STATE.raf = requestAnimationFrame(tick);
  }

  /* ---------- MINI-GAME 4 (ĐÔNG): Rung Chuông Vàng & Tặng Quà Bí Mật ---------- */
  function festMountWinter(box, F, rec) {
    const RINGS_NEED = 3;
    let rings = rec ? RINGS_NEED : 0;
    let pickedId = rec && rec.gift ? rec.gift : null;

    function renderWinterInner() {
      const doneStep1 = rings >= RINGS_NEED;
      const chosenObj = pickedId ? F.gifts.find(g => g.id === pickedId) : null;

      let stageInner = '';
      if (!doneStep1) {
        stageInner =
          '<p class="u-sub fest-tip">Chạm chuông vàng hoặc nhấn ' + uKbd('Space') + ' đủ ' + RINGS_NEED + ' lần để khai hội.</p>' +
          '<button type="button" class="btn-p fest-bell" id="fw-bell" aria-label="Rung chuông vàng">' + uIc('bell', 32) + 'Rung</button>' +
          '<p class="fest-fb" aria-live="polite">' + (rings ? 'Kính coong! Đã rung ' + rings + '/' + RINGS_NEED + ' hồi' : 'Chưa rung hồi nào') + '</p>';
      } else {
        const giftBtns = F.gifts.map(g => {
          const on = pickedId === g.id;
          return '<button type="button" class="ucard is-tap fest-gift' + (on ? ' is-sel' : '') + '" data-fgift="' + g.id + '" aria-pressed="' + on + '">' +
            '<span>' + uIc('gift', 16) + ' ' + festEsc(festWho(g.id).n) + '</span><span class="u-cap">' + festEsc(g.gift) + '</span></button>';
        }).join('');
        const replyHtml = chosenObj
          ? '<div class="usay fest-reply"><b class="fest-say-who">' + festEsc(festWho(chosenObj.id).n) + ' nhận ' + festEsc(chosenObj.gift) + '</b>' + festEsc(chosenObj.reply) + '</div>'
          : '<p class="u-sub fest-tip">Chọn một bé để trao hộp quà bí mật.</p>';
        stageInner =
          '<div class="ugrid fest-gifts">' + giftBtns + '</div>' + replyHtml +
          '<div class="urow">' + uBtn('Rung lại chuông', '', 's', { attr: 'id="fw-rebell"' }) + '</div>';
      }

      box.innerHTML =
        festGameHd('Rung chuông vàng, tặng quà bí mật',
          uChip(doneStep1 ? (pickedId ? uIc('check', 16) + 'Đã trao quà' : 'Chọn quà') : 'Chuông ' + rings + '/' + RINGS_NEED, doneStep1 && pickedId ? 'ok' : 'acc')) +
        festSteps(['Rung chuông', 'Chọn quà'], doneStep1 ? 1 : 0, !!(doneStep1 && pickedId)) +
        '<div class="fest-stage st-winter' + (doneStep1 ? ' is-gift' : '') + '">' + stageInner + '</div>';

      const bellBtn = box.querySelector('#fw-bell');
      if (bellBtn) {
        let ringing = false;
        const doRing = () => {
          if (ringing || !FEST_STATE.open || FEST_STATE.season !== 'winter') return;
          ringing = true;
          rings++;
          festSfx(rings >= RINGS_NEED ? 'story_chime' : 'choice');
          bellBtn.classList.remove('ring');
          void bellBtn.offsetWidth;
          bellBtn.classList.add('ring');
          if (FEST_STATE.endTimer) clearTimeout(FEST_STATE.endTimer);
          FEST_STATE.endTimer = setTimeout(() => {
            FEST_STATE.endTimer = 0;
            if (!FEST_STATE.open || FEST_STATE.season !== 'winter') return;
            renderWinterInner();
          }, rings >= RINGS_NEED ? 280 : 180);
        };
        festTap(bellBtn, doRing);
        FEST_STATE.game = { kind: 'winter_bell', onSpace: doRing };
      } else {
        FEST_STATE.game = { kind: 'winter_gift' };
        const rebell = box.querySelector('#fw-rebell');
        if (rebell) {
          rebell.addEventListener('click', () => {
            rings = 0;
            festSfx('click');
            renderWinterInner();
          });
        }
        box.querySelectorAll('[data-fgift]').forEach(btn => {
          btn.addEventListener('click', () => {
            const cid = btn.getAttribute('data-fgift');
            if (!F.gifts.some(g => g.id === cid)) return;
            pickedId = cid;
            festVoice(cid);
            const already = !!festLoad().done.winter;
            festMarkDone('winter', { gift: cid });
            if (!already) {
              festRender();
            } else {
              renderWinterInner();
            }
          });
        });
      }
    }

    renderWinterInner();
  }

  /* ---------- mở / đóng cửa sổ lễ hội ---------- */
  function festOnTab(id) {
    festStopGame();
    FEST_STATE.season = FEST_IDS.includes(id) ? id : 'spring';
    FEST_STATE.chatIdx = 0;
    festSfx('click');
    UW.o.tabs = festTabs();
    queueMicrotask(festMount); // uwTab gọi onTab TRƯỚC khi vẽ lại
  }

  function festOnClose() {
    festStopGame();
    FEST_STATE.open = false;
    if (typeof bgmCheck === 'function') {
      try { bgmCheck(); } catch (e) {}
    }
    festInjectDock();
  }

  function openFestival(seasonId) {
    if (typeof document === 'undefined' || !document.body || typeof uwOpen !== 'function') return false;
    const sid = FEST_IDS.includes(seasonId) ? seasonId : festDetectSeason();
    if (uwIs('fest')) {
      if (UW.o.tab !== sid) uwTab(sid);
      return true;
    }
    FEST_STATE.season = sid;
    FEST_STATE.chatIdx = 0;
    FEST_STATE.open = true;
    uwOpen({
      id: 'fest',
      ic: 'party',
      title: 'Lễ Hội Bốn Mùa',
      res: festRes,
      tabs: festTabs(),
      tab: sid,
      body: festBody,
      keys: [['Space', 'Tương tác']],
      onTab: festOnTab,
      onClose: festOnClose,
    });
    festMount();
    festSfx('story_chime');
    if (typeof bgmCheck === 'function') {
      try { bgmCheck(); } catch (e) {}
    }
    return true;
  }

  // Space: tương tác với trò chơi đang mở, chỉ khi cửa sổ lễ hội đang hiện
  if (typeof addEventListener === 'function') {
    addEventListener('keydown', ev => {
      if (ev.key !== ' ' && ev.key !== 'Spacebar') return;
      if (ev.ctrlKey || ev.altKey || ev.metaKey || typeof uwIs !== 'function' || !uwIs('fest')) return;
      if (document.querySelector('.mxd-ov')) return;
      const a = document.activeElement;
      if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return;
      const g = FEST_STATE.game;
      if (!g || typeof g.onSpace !== 'function') return;
      ev.preventDefault();
      ev.stopPropagation();
      if (!ev.repeat) g.onSpace();
    }, true);
  }

  /* ---------- tích hợp nút #mxd-fest vào #mxdock & phím tắt H ---------- */
  function festInjectDock() {
    if (typeof document === 'undefined') return;
    const dock = document.getElementById('mxdock');
    if (!dock) return;
    let btn = document.getElementById('mxd-fest');
    const done = festivalCompletedCount();
    const curSe = festDetectSeason();
    const seObj = FEST_MAP[curSe] || FEST_DATA[0];
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'mxd-fest';
      btn.className = 'mxd-fest';
      btn.title = 'Lễ hội bốn mùa (Phím H)';
      btn.addEventListener('click', () => openFestival());
      const ed = dock.querySelector('.mxd-edit');
      if (ed) dock.insertBefore(btn, ed);
      else dock.appendChild(btn);
    }
    const key = done + '|' + curSe;
    if (btn.dataset.fkey !== key) {
      btn.dataset.fkey = key;
      btn.classList.toggle('all-done', done >= 4);
      btn.innerHTML = (done >= 4 ? '🏮' : seObj.ic) + ' Lễ hội' + (done > 0 ? ' <span class="mxd-fest-cnt">' + done + '/4</span>' : '');
      if (typeof emoEl === 'function') {
        try { emoEl(btn); } catch (e) {}
      }
    }
  }

  let festWrappedShell = false;
  function festHookShell() {
    if (!festWrappedShell && typeof window !== 'undefined' && typeof window.shellSyncHomeBars === 'function') {
      const orig = window.shellSyncHomeBars;
      window.shellSyncHomeBars = function () {
        const res = orig.apply(this, arguments);
        try { festInjectDock(); } catch (e) {}
        return res;
      };
      festWrappedShell = true;
    }
    festInjectDock();
  }

  if (typeof document !== 'undefined') {
    festHookShell();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', festHookShell);
    }
    document.addEventListener('keydown', e => {
      if (FEST_STATE.open) return;
      if (e.key !== 'h' && e.key !== 'H') return;
      if (typeof uxCanHotkey === 'function') {
        if (!uxCanHotkey(e)) return;
      } else {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const tg = e.target;
        if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable)) return;
        if (typeof S === 'undefined' || !S || !(S.tut && S.tut.done)) return;
      }
      e.preventDefault();
      openFestival();
    });
  }

  if (typeof window !== 'undefined') {
    window.openFestival = openFestival;
    window.festivalBgmActive = festivalBgmActive;
    window.festivalCompletedCount = festivalCompletedCount;
  }
})();
