"use strict";
/* Kiểm thử tự động cho các nâng cấp v1.2.20 + vá review 1–8 (chạy: node tools/v1220test.js). */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const R = path.join(__dirname, '..');
const rd = f => fs.readFileSync(path.join(R, f), 'utf8');

let fail = 0;
const ok = (name, cond, info) => {
  console.log((cond ? 'ĐẠT ' : 'HỎNG') + '  ' + name + (info != null && info !== '' ? '  (' + info + ')' : ''));
  if (!cond) fail++;
};

/* ---------- Mini DOM & Mock Canvas2D cho kiểm thử headless ---------- */
function makeMockCtx(stats) {
  const chk = (...args) => {
    for (const a of args) {
      if (typeof a === 'number' && !Number.isFinite(a)) stats.nans++;
    }
  };
  const grad = { addColorStop(o) { chk(o); } };
  const base = {
    save() { stats.depth++; },
    restore() { stats.depth--; },
    setTransform(a, b, c, d, e, f) { chk(a, b, c, d, e, f); stats.tx = [a, b, c, d, e, f]; },
    createLinearGradient(...a) { chk(...a); return grad; },
    createRadialGradient(...a) { chk(...a); return grad; },
    measureText(s) { return { width: String(s || '').length * 7 }; },
    arc(x, y, r, s, e) { chk(x, y, r, s, e); if (stats.arcs) stats.arcs.push(r); stats.calls++; },
  };
  return new Proxy(base, {
    get(t, k) {
      if (k in t) return t[k];
      return (...a) => { chk(...a); stats.calls++; };
    }
  });
}

function makeEl(tag, ctxStats) {
  const el = {
    tagName: String(tag || 'DIV').toUpperCase(),
    id: '',
    className: '',
    hidden: false,
    title: '',
    tabIndex: 0,
    value: '',
    download: '',
    href: '',
    rel: '',
    textContent: '',
    style: {},
    attrs: {},
    children: [],
    parentNode: null,
    isConnected: true,
    _html: '',
    _listeners: {},
    width: tag === 'canvas' ? 1200 : 920,
    height: tag === 'canvas' ? 720 : 520,
    get firstChild() { return this.children[0] || null; },
    setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'id') this.id = String(v); },
    getAttribute(k) { return this.attrs[k] || null; },
    addEventListener(ev, fn) { (this._listeners[ev] = this._listeners[ev] || []).push(fn); },
    removeEventListener(ev, fn) {
      if (!this._listeners[ev]) return;
      this._listeners[ev] = this._listeners[ev].filter(f => f !== fn);
    },
    click() {
      const ls = this._listeners.click || [];
      ls.forEach(fn => fn({ target: this, preventDefault() {}, stopImmediatePropagation() {} }));
      if (this.tagName === 'A' && this.download && ctxStats) ctxStats.downloads.push(this.download);
    },
    focus() {},
    getBoundingClientRect() { return { width: 920, height: 520 }; },
    appendChild(ch) {
      ch.parentNode = this;
      this.children.push(ch);
      return ch;
    },
    insertBefore(ch, ref) {
      if (ch.parentNode) ch.parentNode.removeChild(ch);
      ch.parentNode = this;
      const i = ref ? this.children.indexOf(ref) : -1;
      if (i >= 0) this.children.splice(i, 0, ch);
      else this.children.push(ch);
      return ch;
    },
    removeChild(ch) {
      const i = this.children.indexOf(ch);
      if (i >= 0) this.children.splice(i, 1);
      ch.parentNode = null;
      return ch;
    },
    get innerHTML() { return this._html; },
    set innerHTML(v) {
      this._html = String(v || '');
      this._byId = Object.create(null);
      if (this._html.includes('id="tm-canvas"')) {
        const cv = makeEl('canvas', ctxStats);
        cv.id = 'tm-canvas'; cv.width = 920; cv.height = 520;
        this._byId['tm-canvas'] = cv;
      }
      if (this._html.includes('id="fp-canvas"')) {
        const cv = makeEl('canvas', ctxStats);
        cv.id = 'fp-canvas'; cv.width = 1200; cv.height = 720;
        this._byId['fp-canvas'] = cv;
      }
      if (this._html.includes('id="fp-caption"')) {
        const inp = makeEl('input', ctxStats);
        inp.id = 'fp-caption';
        this._byId['fp-caption'] = inp;
      }
    },
    querySelector(sel) {
      if (!sel) return null;
      if (sel.startsWith('#') && this._byId && this._byId[sel.slice(1)]) return this._byId[sel.slice(1)];
      for (const c of this.children) {
        if (sel.startsWith('#') && c.id === sel.slice(1)) return c;
      }
      return null;
    },
    querySelectorAll() { return []; },
    getContext() { return makeMockCtx(ctxStats); },
    toDataURL() { return 'data:image/png;base64,iVBORw0KGgo='; },
    classList: {
      _s: new Set(),
      add(x) { this._s.add(x); },
      remove(x) { this._s.delete(x); },
      toggle(x, f) { if (f === undefined) { if (this._s.has(x)) this._s.delete(x); else this._s.add(x); } else if (f) this._s.add(x); else this._s.delete(x); },
      contains(x) { return this._s.has(x); }
    }
  };
  return el;
}

/* ---------- 1. Kiểm thử Town Map + Family Photo + Kitchen freeLeft + Tutorial Guard ---------- */
{
  const stats = { calls: 0, nans: 0, depth: 0, tx: null, downloads: [] };
  const ls = new Map();
  const localStorage = {
    getItem: k => ls.has(k) ? ls.get(k) : null,
    setItem: (k, v) => ls.set(k, String(v)),
    removeItem: k => ls.delete(k)
  };
  const body = makeEl('body', stats);
  const dock = makeEl('div', stats); dock.id = 'mxdock'; body.appendChild(dock);
  const util = makeEl('div', stats); util.id = 'mxutil'; body.appendChild(util);
  const toasts = [];
  let rafCount = 0;

  const findById = (root, id) => {
    if (root.id === id) return root;
    for (const c of root.children) {
      const r = findById(c, id);
      if (r) return r;
    }
    return null;
  };
  const doc = {
    readyState: 'complete',
    body,
    activeElement: null,
    createElement: tag => makeEl(tag, stats),
    getElementById: id => findById(body, id),
    querySelector: sel => sel.startsWith('#mbox ') ? findById(body, 'mbox') : sel.startsWith('#') ? findById(body, sel.slice(1)) : null,
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {},
  };

  const sb = {
    localStorage, document: doc, Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON,
    isFinite, isNaN, parseInt, parseFloat, console,
    performance: { now: () => Date.now() },
    setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
    requestAnimationFrame: () => ++rafCount, cancelAnimationFrame() {},
    addEventListener() {}, removeEventListener() {},
    devicePixelRatio: 1,
    toast(msg) { toasts.push(msg); },
    sfx() {}, save() {}, renderTop() {},
    emoEl(el) { el.innerHTML = el.innerHTML; }, // giả lập emoEl thay lại DOM con giống ui.js!
    shellSyncHomeBars() {}, shellMountRailExtras() {},
    contraRecords: () => ({ stages: { '0': { score: 500, rank: 'A', time: 20 }, '8': { score: 900, rank: 'S', time: 40 } } }),
    contraTokens: () => 50,
    festivalCompletedCount: () => 2,
    masterySummary: () => ({ unlocked: 8, total: 16, unseen: 1, equipped: { ic: '👑', title: 'Người Thắp Đèn' } }),
    uxCanHotkey: () => true,
    uIc: n => '<i data-ic="' + n + '"></i>', uChip: t => '<span>' + t + '</span>', uN: n => String(n), uKbd: (k, t) => k + (t || ''),
    uBtn: (l, on) => '<button onclick="' + on + '">' + l + '</button>', uLock: (t, c) => t + c, uBar: () => '', esc: x => String(x),
    uwOpen(o) { if (sb._uw && sb._uw !== o && sb._uw.onClose) sb._uw.onClose(); sb._uw = o; let m = findById(body, 'mbox'); if (!m) { m = makeEl('div', stats); m.id = 'mbox'; body.appendChild(m); }
      m.innerHTML = (typeof o.res === 'function' ? o.res() : o.res || '') + (typeof o.body === 'function' ? o.body(o.tab) : o.body || ''); },
    uwDraw() { const o = sb._uw; if (o) { sb._uw = null; sb.uwOpen(o); } },
    uwIs: id => !!(sb._uw && sb._uw.id === id && findById(body, 'mbox')),
    closeModal() { const o = sb._uw; sb._uw = null; const m = findById(body, 'mbox'); if (m) body.removeChild(m); if (o && o.onClose) o.onClose(); },
  };
  sb.window = sb;
  vm.createContext(sb);
  // Lexical ES6 `let S` (KHÔNG gắn window.S!)
  vm.runInContext(`
    let S = {
      coins: 9000, level: 28, tut: { done: 0 },
      rooms: { living: {}, kitchen: {} },
      cats: [
        { uid: 1, sp: 'venxam', star: 5, name: 'Xoài', full: 80, en: 80, hp: 90 },
        { uid: 2, sp: 'mun', star: 4, name: 'Mun<img onerror=1>', full: 80, en: 80, hp: 90 }
      ],
      story: { ch: 36, got: Array.from({ length: 36 }, (_, i) => i), boss: { '0': 1, '1': 1 } },
      set: { bgm: 1 }
    };
    const SP = {
      venxam: { id: 'venxam', n: 'Vện xám', r: 1, c: '#9aa3b5', c2: '#646c80', pat: 'tabby', eye: '#6fcf5f' },
      mun: { id: 'mun', n: 'Mèo mun', r: 1, c: '#3a3448', c2: '#3a3448', pat: 'solid', eye: '#ffd24a' }
    };
    const ALLCOAT = {};
    const SFX_V = { story_chime: 1, ok: 1, click: 1 };
    const BGM_T = { a: 1, b: 2 };
    const now = () => Date.now();
  `, sb);

  for (const f of ['js/kitchen.js', 'js/town-map.js', 'js/family-photo.js']) {
    vm.runInContext(rd(f), sb, { filename: f });
  }

  // Kiểm tra #mxu-town được chèn không crash (lỗi alertOn ở review #1) và ẩn khi đang hướng dẫn (review #4)
  const ub = findById(body, 'mxu-town');
  const db = findById(body, 'mxd-town');
  ok('Desktop #mxu-town khởi tạo không ReferenceError và có biểu tượng', !!(ub && ub.innerHTML.includes('🗺️')), ub && ub.innerHTML);
  ok('Đang hướng dẫn tân thủ: ẩn nút Khu Phố & chặn openTownMap()', ub.hidden === true && db.hidden === true && (() => {
    sb.openTownMap();
    return !sb.uwIs('town') && toasts.length === 1;
  })());
  const tmCss = rd('css/town-map.css');
  ok('CSS town-map ép ẩn button[hidden] (không bị display:inline-flex đè) & scope :has(:not([hidden]))',
    tmCss.includes('.mxdock button[hidden]') && tmCss.includes('#mxutil button[hidden]') && tmCss.includes('#mxutil:has(#mxu-town:not([hidden]))'));

  // Xong hướng dẫn: mở Bản đồ Khu Phố
  vm.runInContext('S.tut.done = 1; window.shellSyncHomeBars();', sb);
  ok('Xong hướng dẫn: #mxu-town hiện & có chấm thông báo đỏ', ub.hidden === false && ub.innerHTML.includes('mxd-tdot'), ub.innerHTML);

  // Kiểm tra kitchenStats().freeLeft + Boss Progress gộp contraRecords() + S.story.boss (review #5)
  const ks = sb.kitchenStats();
  ok('kitchenStats() trả freeLeft/freeMax', ks && ks.freeLeft === 2 && ks.freeMax === 2, JSON.stringify({ freeLeft: ks.freeLeft, freeMax: ks.freeMax }));

  sb.openTownMap();
  const townOv = sb.uwIs('town') && findById(body, 'mbox');
  ok('Mở cửa sổ Khu Phố thành công, có Nhật ký Trang 1 & Boss gộp 3/9', !!(townOv && townOv.innerHTML.includes('Nhật ký · Trang 1') && townOv.innerHTML.includes('Boss 3/9') && townOv.innerHTML.includes('2/2 phiếu miễn phí')));
  ok('Nền Canvas Bản đồ Khu Phố vẽ 0 NaN & saveDepth=0 (sau emoEl)', stats.calls > 20 && stats.nans === 0 && stats.depth === 0, `calls=${stats.calls} nans=${stats.nans} depth=${stats.depth}`);
  sb.closeTownMap();
  ok('Đóng Khu Phố dọn sạch DOM', !findById(body, 'mbox') && !sb.uwIs('town'));

  // Kiểm tra Studio Ảnh Gia Đình dùng chung _mxH, lexical S & xuất .PNG (review #8)
  ok('town-map.js xuất helper dùng chung _mxH', !!(sb._mxH && typeof sb._mxH.getS === 'function' && typeof sb._mxH.detectSeason === 'function'));
  stats.calls = 0; stats.nans = 0; stats.depth = 0;
  sb.openFamilyPhoto();
  const fpOv = sb.uwIs('fphoto') && findById(body, 'mbox');
  ok('Mở Studio ảnh HD 1200×720 render 0 NaN & saveDepth=0', !!(fpOv && stats.calls > 80 && stats.nans === 0 && stats.depth === 0), `calls=${stats.calls} nans=${stats.nans} depth=${stats.depth}`);
  // Kích hoạt nút tải ảnh PNG
  sb.fpAct('save');
  ok('Xuất ảnh PNG tạo tệp MeoXu-KyNiem-YYYYMMDD.png', stats.downloads.length === 1 && /^MeoXu-KyNiem-\d{8}\.png$/.test(stats.downloads[0]), stats.downloads[0]);
  sb.closeFamilyPhoto();
  ok('Đóng Studio ảnh dọn sạch DOM', !findById(body, 'mbox') && !sb.uwIs('fphoto'));
}

/* ---------- 2. Kiểm thử Boss #9 Omega-Eclipse 3 Phase + drawBossDeath bung vòng nổ ---------- */
{
  const stats = { calls: 0, nans: 0, depth: 0, tx: null, arcs: [] };
  const cv = makeEl('canvas', stats); cv.id = 'ct-cv'; cv.width = 1280; cv.height = 720;
  const sb = {
    addEventListener() {}, removeEventListener() {},
    performance: { now: () => Date.now() },
    document: { getElementById: id => id === 'ct-cv' ? cv : null, querySelector: () => null, querySelectorAll: () => [], createElement: t => makeEl(t, stats) },
    localStorage: { getItem: () => null, setItem() {} },
    Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON, isFinite, isNaN, parseInt, parseFloat,
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, console,
    sfx() {},
  };
  sb.window = sb;
  vm.createContext(sb);
  for (const f of ['js/story-contra-bossgfx.js', 'js/story-contra-gfx.js', 'js/story-contra.js']) {
    vm.runInContext(rd(f), sb, { filename: f });
  }
  const r = vm.runInContext(`
    ctStartStage(8, { hero: 'xoai' });
    const G = STCT.G;
    G.state = 'boss';
    ctSpawnBoss(G);
    const p1 = G.boss.phase;
    ctStepBoss(G, 0.016);
    G.boss.hp = 140; ctStepBoss(G, 0.016);
    const p2 = G.boss.phase;
    G.boss.hp = 50; ctStepBoss(G, 0.016);
    const p3 = G.boss.phase;
    // Parry Sao Đuổi Nhật Thực (parryDmgMul: 2.5)
    G.eBullets.push({ x: G.p.x + 22, y: G.p.y - 16, vx: -150, vy: 0, r: 7.5, kind: 'eclipse_star', parryDmgMul: 2.5 });
    ctTriggerParry(G);
    const parryBullet = G.pBullets.find(b => b.kind === 'parry_orb');
    ctRender();
    ({ p1, p2, p3, parryDmg: parryBullet ? parryBullet.dmg : 0, hasLegacy: typeof ctDrawBoss !== 'undefined' });
  `, sb);
  ok('Boss #9 Omega-Eclipse đủ 3 Phase + Parry Sao Đuổi 2.5× + xóa bộ vẽ cũ', r.p1 === 1 && r.p2 === 2 && r.p3 === 3 && r.parryDmg >= 11 && !r.hasLegacy, JSON.stringify(r));
  ok('Contra HD 2× render Boss #9: 0 NaN & saveDepth=0', stats.tx && stats.tx[0] === 2 && stats.nans === 0 && stats.depth === 0, `calls=${stats.calls} nans=${stats.nans} depth=${stats.depth}`);

  // Kiểm tra drawBossDeath bung vòng nổ khi d.t đếm ngược 0.85 -> 0.35 (review #7)
  stats.arcs = [];
  vm.runInContext(`STCT.G.boss = null; STCT.G.bossDeath = { x: 1200, y: 200, w: 116, h: 112, idx: 8, t: 0.85, max: 0.9 }; STCT_BOSS_GFX.drawBossDeath(document.getElementById('ct-cv').getContext('2d'), STCT.G);`, sb);
  const earlyMaxR = Math.max(0, ...stats.arcs);
  stats.arcs = [];
  vm.runInContext(`STCT.G.bossDeath = { x: 1200, y: 200, w: 116, h: 112, idx: 8, t: 0.35, max: 0.9 }; STCT_BOSS_GFX.drawBossDeath(document.getElementById('ct-cv').getContext('2d'), STCT.G);`, sb);
  const lateMaxR = Math.max(0, ...stats.arcs);
  ok('drawBossDeath vòng sóng nổ bung rộng dần theo thời gian', lateMaxR > earlyMaxR && stats.nans === 0 && stats.depth === 0, `early=${earlyMaxR.toFixed(1)} -> late=${lateMaxR.toFixed(1)}`);
}

/* ---------- 3. Kiểm thử nâng cấp bản lưu cũ v1.2.19 (đã sang Nhật ký) lên v1.2.20 + guard.js ---------- */
{
  let STORE = null;
  const ctx = {
    localStorage: { getItem: k => k === 'meoxu_v2' ? STORE : null, setItem: (k, v) => { if (k === 'meoxu_v2') STORE = v; }, removeItem() {} },
    Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON, isFinite, isNaN, parseInt, parseFloat, console,
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(
    ['data','wx-data','pw-data','med-data','garden-data','event-data','visit-data','story-data','price','game','wx','pw','med','meal','stray','garden','bond','visit','roomup','story','contest']
      .map(f => rd('js/' + f + '.js')).join('\n;\n') +
    '\n;notify=()=>{};globalThis.T={get S(){return S},fresh,storyS,storyPhase,storyClaim,STORY};',
    ctx
  );

  // Giả lập người chơi cũ v1.2.19 xong 32 chương + 2 trang Nhật ký (ch=34, st='on', got=0..31, g=[1,0,0])
  const T = ctx.T;
  T.fresh();
  const S = T.S;
  S.tut = { done: 1, hints: {}, got: {} };
  S.level = 36; S.coins = 5000;
  S.story = { ch: 34, st: 'on', g: [1, 0, 0], base: { feed: 99 }, got: Array.from({ length: 32 }, (_, i) => i) };
  const oldV1219 = JSON.parse(JSON.stringify(S));

  const sAfter = T.storyS();
  ok('Người chơi cũ v1.2.19 (ch=34, got=0..31) tự quay về Ch.33 (ch=32, st=intro, xóa g cũ)', sAfter.ch === 32 && sAfter.st === 'intro' && sAfter.g.length === 0, JSON.stringify({ ch: sAfter.ch, st: sAfter.st, g: sAfter.g }));

  const runGuard = (oldSv, newSv) => {
    const o = spawnSync(process.execPath, [path.join(R, 'tools/guard.js')], {
      input: JSON.stringify({ old: oldSv, neu: newSv, dt: 60, issued: [], ack: 0, pity: 0, gift: { coins: 0, tickets: 0, cats: [] } }) + '\n',
      encoding: 'utf8'
    });
    const lines = o.stdout.trim().split('\n');
    return JSON.parse(lines[lines.length - 1]);
  };

  // Kiểm tra guard.js chấp nhận bản lưu quay về ch=32 sau cập nhật & chấp nhận nhận thưởng Ch.33
  const gRewind = runGuard(oldV1219, JSON.parse(JSON.stringify(S)));
  ok('guard.js chấp nhận bản lưu cũ quay về Ch.33 sau khi game thêm Hồi X', gRewind.ok === 1, gRewind.why);

  S.story.st = 'end'; S.story.g = [1, 1, 1];
  const cl = T.storyClaim(32);
  const gClaim33 = runGuard(oldV1219, JSON.parse(JSON.stringify(S)));
  ok('guard.js chấp nhận nhận thưởng Ch.33 sau khi quay về từ Nhật ký', !cl.err && gClaim33.ok === 1, cl.err || gClaim33.why);

  // Vẫn chặn gian lận lùi quá mốc chưa nhận (ch=31)
  const cheat = JSON.parse(JSON.stringify(oldV1219));
  cheat.story.ch = 31;
  const gCheat = runGuard(oldV1219, cheat);
  ok('guard.js vẫn chặn gian lận lùi sâu hơn chương chưa nhận đầu tiên (ch=31)', gCheat.ok === 0, gCheat.why);

  // Biên quan trọng #1: đã xong hết 36 chương (got=0..35) ở trang Nhật ký 5 (ch=41) -> lùi về ch=36 PHẢI bị chặn!
  const all36 = JSON.parse(JSON.stringify(oldV1219));
  all36.story = { ch: T.STORY.length + 5, st: 'on', g: [0, 0, 0], base: {}, got: T.STORY.map((_, i) => i) };
  const diaryRewind = JSON.parse(JSON.stringify(all36));
  diaryRewind.story.ch = T.STORY.length;
  const gDiaryCheat = runGuard(all36, diaryRewind);
  ok('guard.js chặn cày lặp Nhật ký khi đã xong sạch 36 chương (41 -> 36)', gDiaryCheat.ok === 0, gDiaryCheat.why);

  // Biên quan trọng #2: người chơi v1.2.19 vừa xong Ch.32, đứng ở Trang Nhật ký 1 (ch=32, st='on', lv=32 hoặc lv=36)
  T.fresh();
  const S2 = T.S;
  S2.tut = { done: 1, hints: {}, got: {} };
  S2.level = 32;
  S2.story = { ch: 32, st: 'on', g: [1, 0, 0], base: { trip: 5, feed: 10, mini: 2 }, got: Array.from({ length: 32 }, (_, i) => i) };
  const s32Lv32 = T.storyS();
  const ph32Lv32 = T.storyPhase();
  ok('Biên ch===miss (v1.2.19 Trang Nhật ký 1, cấp 32): đặt lại intro & khóa đúng cấp 33',
    s32Lv32.ch === 32 && s32Lv32.st === 'intro' && s32Lv32.g.length === 0 && ph32Lv32 === 'lock',
    JSON.stringify({ ch: s32Lv32.ch, st: s32Lv32.st, phase: ph32Lv32 }));

  S2.level = 36;
  S2.story = { ch: 32, st: 'on', g: [1, 0, 0], base: { trip: 5, feed: 10, mini: 2 }, got: Array.from({ length: 32 }, (_, i) => i) };
  const s32Lv36 = T.storyS();
  ok('Biên ch===miss (v1.2.19 Trang Nhật ký 1, cấp 36): phát hiện khóa Nhật ký cũ (feed/mini) và đặt lại intro Ch.33',
    s32Lv36.ch === 32 && s32Lv36.st === 'intro' && s32Lv36.g.length === 0);

  // Đảm bảo người chơi v1.2.21 đang làm Ch.33 thật (base={trip,wish,harvest}, lv=33) KHÔNG bị reset!
  S2.level = 33;
  S2.story = { ch: 32, st: 'on', g: [1, 0, 0], base: { trip: 5, wish: 2, harvest: 3 }, got: Array.from({ length: 32 }, (_, i) => i) };
  const sReal33 = T.storyS();
  ok('Người chơi v1.2.21 đang làm Ch.33 hợp lệ (lv=33, base khớp Ch.33): giữ nguyên tiến độ on',
    sReal33.ch === 32 && sReal33.st === 'on' && sReal33.g[0] === 1);
}

console.log(fail ? '\n' + fail + ' phần HỎNG' : '\nTất cả đều đạt');
process.exit(fail ? 1 : 0);
