"use strict";
/* ============ LỄ HỘI BỐN MÙA TƯƠNG TÁC (SEASONAL FESTIVALS · v1.2.19) ============
   4 lễ hội bốn mùa kiểu Stardew Valley:
     1. Xuân — Hội Hoa Anh Đào (Bắt 8 cánh đào cầu duyên trong 12 giây)
     2. Hạ   — Đêm Đèn Lồng Bến Cảng (Chọn lời chúc & thả 5 đèn hoa đăng)
     3. Thu  — Hội Trăng Rằm Ngõ Đèn Vàng (Phá cỗ & gõ 6 nhịp trống lân)
     4. Đông — Đêm Tuyết Chuông Vàng (Rung chuông vàng & tặng quà bí mật cho 1 bé mèo)
   Lưu độc lập trong localStorage['meoxu_festivals_v1'] — TUYỆT ĐỐI không ghi vào S.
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
    el: null,
    foc: null,
    keyFn: null,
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
    return '<span aria-hidden="true">' + (id === 'cao' ? '🦊' : '🐱') + '</span>';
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
      if (f) toast('Mở khóa kỷ niệm lễ hội: ' + f.keepsake.title + '!', { type: 'level', icon: f.ic, title: f.name, key: 'festdone' });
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

  /* ---------- dựng nội dung từng mùa ---------- */
  function festRenderView() {
    const ov = FEST_STATE.el;
    if (!ov) return;
    festStopGame();

    const seasonId = FEST_IDS.includes(FEST_STATE.season) ? FEST_STATE.season : 'spring';
    const curReal = festDetectSeason();
    const F = FEST_MAP[seasonId];
    const store = festLoad();
    const rec = store.done[seasonId] || null;
    const doneTot = festivalCompletedCount();
    const chatIdx = Math.max(0, Math.min(F.cats.length - 1, FEST_STATE.chatIdx | 0));
    const activeCat = F.cats[chatIdx];
    const activeWho = festWho(activeCat.id);

    ov.setAttribute('data-season', seasonId);

    const tabsHtml = FEST_DATA.map(d => {
      const isOn = d.id === seasonId;
      const isDone = !!store.done[d.id];
      const isNow = d.id === curReal;
      const tag = isDone ? '✓ Đã dự' : (isNow ? '✨ Mùa này' : 'Ghé thăm');
      return '<button type="button" class="fest-tab' + (isOn ? ' on' : '') + '" data-fseason="' + d.id + '" aria-pressed="' + (isOn ? 'true' : 'false') + '">' +
        '<span>' + d.ic + ' ' + festEsc(d.seasonName) + '</span>' +
        '<span class="fest-tab-tag">' + festEsc(tag) + '</span>' +
      '</button>';
    }).join('');

    const catsHtml = F.cats.map((c, idx) => {
      const W = festWho(c.id);
      const on = idx === chatIdx;
      return '<button type="button" class="fest-cat' + (on ? ' on' : '') + '" data-fcat="' + idx + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="fest-cat-ic">' + festPortrait(c.id, 1.0) + '</span>' +
        '<span>' + festEsc(W.n) + '</span>' +
      '</button>';
    }).join('');

    const ksHtml = rec
      ? '<div class="fest-ks">' +
          '<div class="fest-ks-hd">' + F.keepsake.ic + ' Kỷ niệm lễ hội đã lưu giữ</div>' +
          '<div class="fest-ks-ttl">🔖 ' + festEsc(F.keepsake.title) + '</div>' +
          '<p class="fest-ks-q">' + festEsc(F.keepsake.quote) + '</p>' +
        '</div>'
      : '';

    const shell = ov.querySelector('.fest-shell');
    if (!shell) return;
    shell.innerHTML =
      '<div class="fest-top">' +
        '<div class="fest-title-box">' +
          '<h3 class="fest-title">🏮 Lễ Hội Bốn Mùa · Ngõ Đèn Vàng</h3>' +
          '<p class="fest-sub">Mùa hiện tại: ' + FEST_MAP[curReal].ic + ' Mùa ' + festEsc(FEST_MAP[curReal].seasonName) + ' · Chuyển tự do cả 4 mùa bất cứ lúc nào</p>' +
        '</div>' +
        '<div class="fest-top-right">' +
          '<span class="fest-prog-pill">🏆 ' + doneTot + '/4 Kỷ niệm</span>' +
          '<button type="button" class="fest-btn" id="fest-close-btn" aria-label="Đóng lễ hội">✕ Đóng</button>' +
        '</div>' +
      '</div>' +
      '<div class="fest-tabs" role="tablist" aria-label="Chọn mùa lễ hội">' + tabsHtml + '</div>' +
      '<div class="fest-body">' +
        '<section class="fest-hero">' +
          '<div>' +
            '<h4>' + F.ic + ' ' + festEsc(F.name) + ' (Mùa ' + festEsc(F.seasonName) + ')</h4>' +
            '<p>' + festEsc(F.desc) + '</p>' +
          '</div>' +
          '<div class="fest-hero-badges">' +
            (seasonId === curReal ? '<span class="fest-badge now">✨ Đang diễn ra</span>' : '') +
            (rec ? '<span class="fest-badge ok">✓ Đã mở kỷ niệm</span>' : '<span class="fest-badge">🎁 Chưa nhận kỷ niệm</span>') +
          '</div>' +
        '</section>' +
        '<section>' +
          '<div class="fest-sec-h"><span>🐾 Không khí lễ hội · Trò chuyện cùng các bé</span><small>Bấm vào từng bé để nghe lời chúc</small></div>' +
          '<div class="fest-cats">' + catsHtml + '</div>' +
          '<div class="fest-chat">' +
            '<div class="fest-chat-who">' + festEsc(activeWho.n) + '</div>' +
            '<p class="fest-chat-tx">' + festEsc(activeCat.line) + '</p>' +
          '</div>' +
        '</section>' +
        '<section class="fest-game" id="fest-game-box"></section>' +
        ksHtml +
      '</div>' +
      '<div class="fest-foot">' +
        '<span>🎵 Nhạc lễ hội đang phát cùng không khí bốn mùa</span>' +
        '<span class="fest-foot-hint">Phím Space: Tương tác · Esc: Đóng</span>' +
      '</div>';

    if (typeof emoEl === 'function') {
      try { emoEl(shell); } catch (e) {}
    }

    const closeBtn = shell.querySelector('#fest-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeFestival);

    shell.querySelectorAll('[data-fseason]').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-fseason');
        if (!FEST_IDS.includes(next) || next === FEST_STATE.season) return;
        FEST_STATE.season = next;
        FEST_STATE.chatIdx = 0;
        festSfx('click');
        festRenderView();
      });
    });

    shell.querySelectorAll('[data-fcat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-fcat'));
        if (!Number.isInteger(idx) || idx < 0 || idx >= F.cats.length) return;
        FEST_STATE.chatIdx = idx;
        festVoice(F.cats[idx].id);
        festRenderView();
      });
    });

    const box = shell.querySelector('#fest-game-box');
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
    box.innerHTML =
      '<div class="fest-game-top">' +
        '<div class="fest-game-ttl">🌸 Trò chơi: Bắt ' + TARGET + ' Cánh Đào Cầu Duyên</div>' +
        '<div class="fest-game-hud"><span id="fs-cnt">0/' + TARGET + ' cánh</span> · <span id="fs-tm">' + DURATION + '.0s</span></div>' +
      '</div>' +
      '<div class="fest-stage st-spring" id="fs-stage">' +
        '<p style="margin:0 0 10px;font-size:13.5px;font-weight:700;text-align:center">Chạm vào các cánh đào bay trong khung (hoặc bấm phím Space) đủ ' + TARGET + ' cánh trong ' + DURATION + ' giây!</p>' +
        '<button type="button" class="fest-btn pri" id="fs-start">' + (rec ? '🌸 Chơi lại bắt cánh đào' : '🌸 Bắt đầu bắt cánh đào') + '</button>' +
      '</div>';

    const stage = box.querySelector('#fs-stage');
    const cntEl = box.querySelector('#fs-cnt');
    const tmEl = box.querySelector('#fs-tm');
    const startBtn = box.querySelector('#fs-start');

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
        pEl.textContent = '🌸';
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
          pop.textContent = '+1 🌸';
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
          festRenderView();
        } else {
          stage.innerHTML =
            '<p style="margin:0 0 10px;font-size:13.5px;font-weight:800;text-align:center">Hết giờ mất rồi — bạn đã bắt được ' + caught + '/' + TARGET + ' cánh đào! Thử lại lần nữa nhé!</p>' +
            '<button type="button" class="fest-btn pri" id="fs-retry">🔄 Thử lại ngay</button>';
          const rb = stage.querySelector('#fs-retry');
          if (rb) rb.addEventListener('click', startSpring);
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

    if (startBtn) startBtn.addEventListener('click', startSpring);
  }

  /* ---------- MINI-GAME 2 (HẠ): Chọn Lời Chúc & Thả 5 Đèn Hoa Đăng ---------- */
  function festMountSummer(box, F, rec) {
    const TARGET = 5;
    let wishIdx = 0;
    let released = 0;
    let doneNow = false;

    const wishesHtml = F.wishes.map((w, idx) =>
      '<button type="button" class="fest-wish' + (idx === 0 ? ' on' : '') + '" data-fwish="' + idx + '">✨ ' + festEsc(w) + '</button>'
    ).join('');

    box.innerHTML =
      '<div class="fest-game-top">' +
        '<div class="fest-game-ttl">🏮 Trò chơi: Chọn Lời Chúc & Thả ' + TARGET + ' Đèn Hoa Đăng</div>' +
        '<div class="fest-game-hud"><span id="fsu-cnt">0/' + TARGET + ' đèn</span></div>' +
      '</div>' +
      '<div class="fest-wishes" role="group" aria-label="Chọn lời chúc">' + wishesHtml + '</div>' +
      '<div class="fest-stage st-summer" id="fsu-stage">' +
        '<div class="fest-moon" aria-hidden="true"></div>' +
        '<p id="fsu-tip" style="margin:0 0 10px;font-size:13px;font-weight:700;text-align:center;color:#e6f1ff;position:relative;z-index:2">Chạm lên mặt biển đêm (hoặc bấm nút bên dưới) để thả đèn hoa đăng mang lời chúc của bạn!</p>' +
        '<button type="button" class="fest-btn pri" id="fsu-drop" style="position:relative;z-index:2">' + (rec ? '🏮 Thả thêm hoa đăng' : '🏮 Thả đèn hoa đăng (1/5)') + '</button>' +
      '</div>';

    const stage = box.querySelector('#fsu-stage');
    const cntEl = box.querySelector('#fsu-cnt');
    const dropBtn = box.querySelector('#fsu-drop');
    const tipEl = box.querySelector('#fsu-tip');

    box.querySelectorAll('[data-fwish]').forEach(btn => {
      btn.addEventListener('click', () => {
        wishIdx = Number(btn.getAttribute('data-fwish')) || 0;
        box.querySelectorAll('[data-fwish]').forEach((b, i) => b.classList.toggle('on', i === wishIdx));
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
      lt.innerHTML = '<span class="fest-lantern-glow">🏮</span><span class="fest-lantern-txt">' + festEsc(wish) + '</span>';
      stage.appendChild(lt);

      cntEl.textContent = released + '/' + TARGET + ' đèn';
      festSfx('choice');
      if (tipEl) tipEl.style.opacity = '.35';

      if (released >= TARGET) {
        doneNow = true;
        if (dropBtn) dropBtn.disabled = true;
        if (FEST_STATE.endTimer) clearTimeout(FEST_STATE.endTimer);
        FEST_STATE.endTimer = setTimeout(() => {
          FEST_STATE.endTimer = 0;
          if (!FEST_STATE.open || FEST_STATE.season !== 'summer') return;
          festMarkDone('summer', { wish });
          festRenderView();
        }, 700);
      } else if (dropBtn) {
        dropBtn.textContent = '🏮 Thả đèn hoa đăng (' + (released + 1) + '/' + TARGET + ')';
      }
    }

    stage.addEventListener('click', ev => {
      if (ev.target.closest('button')) return;
      const r = stage.getBoundingClientRect();
      dropLantern(ev.clientX - r.left, ev.clientY - r.top);
    });
    if (dropBtn) dropBtn.addEventListener('click', () => dropLantern(null, null));

    FEST_STATE.game = {
      kind: 'summer',
      onSpace() { dropLantern(null, null); },
    };
  }

  /* ---------- MINI-GAME 3 (THU): Phá Cỗ & Gõ 6 Nhịp Trống Lân ---------- */
  function festMountAutumn(box, F, rec) {
    const TARGET = 6;
    box.innerHTML =
      '<div class="fest-game-top">' +
        '<div class="fest-game-ttl">🌕 Trò chơi: Phá Cỗ & Gõ ' + TARGET + ' Nhịp Trống Lân</div>' +
        '<div class="fest-game-hud"><span id="fau-cnt">0/' + TARGET + ' nhịp</span></div>' +
      '</div>' +
      '<div class="fest-stage st-autumn" id="fau-stage">' +
        '<div class="fest-lion" id="fau-lion" aria-hidden="true">🦁🥮</div>' +
        '<p style="margin:0 0 8px;font-size:13px;font-weight:700;text-align:center">Phá cỗ Trung thu cùng đàn mèo! Gõ trống khi chấm sáng đi vào vùng vàng ở giữa (hoặc bấm phím Space).</p>' +
        '<div class="fest-rhythm-bar" aria-hidden="true"><div class="fest-rhythm-zone"></div><div class="fest-rhythm-dot" id="fau-dot" style="left:50%"></div></div>' +
        '<button type="button" class="fest-drum" id="fau-drum">' + (rec ? '🥁 Gõ Trống Lân (Chơi lại)' : '🥁 Gõ Trống Lân!') + '</button>' +
        '<div class="fest-fb" id="fau-fb">Sẵn sàng — canh nhịp sáng vàng rồi gõ TÙNG CẮC!</div>' +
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
        fbEl.textContent = hits < TARGET ? 'TÙNG! CẮC! ✨ Tuyệt vời (' + hits + '/' + TARGET + ')' : 'TÙNG TÙNG CẮC!! 🎉 Điệu múa lân hoàn hảo!';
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
            festRenderView();
          }, 520);
        }
      } else {
        festSfx('click');
        fbEl.textContent = 'Suýt trúng rồi! Chờ chấm sáng vào vùng vàng ở giữa nhé 🥁';
      }
    }

    if (drumBtn) drumBtn.addEventListener('click', hitDrum);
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
          '<p style="margin:0 0 10px;font-size:13.5px;font-weight:700;text-align:center">Bước 1/2: Chạm chiếc chuông vàng 3 lần để khai hội Đêm Tuyết Đầu Tiên!</p>' +
          '<button type="button" class="fest-bell" id="fw-bell" aria-label="Rung chuông vàng">🔔</button>' +
          '<div class="fest-fb" id="fw-fb">' + (rings ? 'Kính coong! ✨ Đã rung ' + rings + '/' + RINGS_NEED + ' hồi' : 'Chạm chuông hoặc bấm Space để rung chuông vàng') + '</div>';
      } else {
        const giftBtns = F.gifts.map(g => {
          const W = festWho(g.id);
          const on = pickedId === g.id;
          return '<button type="button" class="fest-gift-btn' + (on ? ' on' : '') + '" data-fgift="' + g.id + '">' +
            '<span>🎁 ' + festEsc(W.n) + '</span>' +
            '<small style="opacity:.85;font-size:10.5px;font-weight:600">' + festEsc(g.gift) + '</small>' +
          '</button>';
        }).join('');
        const replyHtml = chosenObj
          ? '<div class="fest-gift-reply"><b>🎁 Đã tặng ' + festEsc(festWho(chosenObj.id).n) + ' (' + festEsc(chosenObj.gift) + '):</b><br>“' + festEsc(chosenObj.reply) + '”</div>'
          : '<div class="fest-fb">Chọn 1 bé mèo bên trên để trao hộp quà bí mật đêm tuyết!</div>';
        stageInner =
          '<p style="margin:0 0 4px;font-size:13px;font-weight:800;text-align:center;color:#ffeab0">🔔 Chuông vàng đã ngân vang! Bước 2/2: Chọn 1 bé mèo để tặng quà bí mật</p>' +
          '<div class="fest-gift-grid">' + giftBtns + '</div>' +
          replyHtml +
          '<div style="margin-top:8px"><button type="button" class="fest-btn" id="fw-rebell">🔔 Rung lại chuông vàng</button></div>';
      }

      box.innerHTML =
        '<div class="fest-game-top">' +
          '<div class="fest-game-ttl">🔔 Trò chơi: Rung Chuông Vàng & Quà Bí Mật Mùa Đông</div>' +
          '<div class="fest-game-hud"><span>' + (doneStep1 ? (pickedId ? '✓ Đã trao quà' : 'Bước 2/2: Chọn quà') : 'Chuông ' + rings + '/' + RINGS_NEED) + '</span></div>' +
        '</div>' +
        '<div class="fest-stage st-winter">' + stageInner + '</div>';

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
        bellBtn.addEventListener('click', doRing);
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
              festRenderView();
            } else {
              renderWinterInner();
            }
          });
        });
      }
    }

    renderWinterInner();
  }

  /* ---------- mở / đóng overlay lễ hội (#fest-ov) ---------- */
  function festOnKey(ev) {
    if (!FEST_STATE.open) return;
    if (typeof document !== 'undefined' && document.querySelector('.mxd-ov')) return;
    const k = ev.key;
    if (k === 'Escape') {
      ev.preventDefault();
      if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
      closeFestival();
      return;
    }
    if (k === ' ' || k === 'Spacebar') {
      if (FEST_STATE.game && typeof FEST_STATE.game.onSpace === 'function') {
        if (ev.repeat) return;
        ev.preventDefault();
        if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
        FEST_STATE.game.onSpace();
        return;
      }
    }
    if (k !== 'Tab' && k !== 'Enter') {
      // Chặn phím tắt nền (1..7, S, J, B, M, H...) khi đang mở lễ hội
      if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
    }
  }

  function openFestival(seasonId) {
    if (typeof document === 'undefined' || !document.body) return false;
    FEST_STATE.season = FEST_IDS.includes(seasonId) ? seasonId : festDetectSeason();
    FEST_STATE.chatIdx = 0;

    if (FEST_STATE.open && FEST_STATE.el) {
      festRenderView();
      return true;
    }

    const el = document.createElement('div');
    el.id = 'fest-ov';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Lễ Hội Bốn Mùa');
    el.tabIndex = -1;
    el.innerHTML = '<div class="fest-backdrop"></div><div class="fest-shell"></div>';
    el.querySelector('.fest-backdrop').addEventListener('click', closeFestival);

    FEST_STATE.foc = document.activeElement;
    FEST_STATE.el = el;
    FEST_STATE.open = true;
    document.body.appendChild(el);

    FEST_STATE.keyFn = festOnKey;
    if (typeof addEventListener === 'function') addEventListener('keydown', FEST_STATE.keyFn, true);

    festRenderView();
    el.focus();
    festSfx('story_chime');
    if (typeof bgmCheck === 'function') {
      try { bgmCheck(); } catch (e) {}
    }
    return true;
  }

  function closeFestival() {
    if (!FEST_STATE.open) return;
    festStopGame();
    FEST_STATE.open = false;
    if (FEST_STATE.keyFn && typeof removeEventListener === 'function') {
      removeEventListener('keydown', FEST_STATE.keyFn, true);
    }
    FEST_STATE.keyFn = null;
    if (FEST_STATE.el && FEST_STATE.el.parentNode) {
      FEST_STATE.el.parentNode.removeChild(FEST_STATE.el);
    }
    FEST_STATE.el = null;
    if (typeof bgmCheck === 'function') {
      try { bgmCheck(); } catch (e) {}
    }
    festInjectDock();
    if (FEST_STATE.foc && FEST_STATE.foc.isConnected && typeof FEST_STATE.foc.focus === 'function') {
      try { FEST_STATE.foc.focus(); } catch (e) {}
    }
    FEST_STATE.foc = null;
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
