// Kiểm kê chữ trong game: quét mọi file js/**/*.js, tách chuỗi kèm ngữ cảnh (khóa, hằng gốc, mảng thoại),
// đoán người nói và loại câu, ghi tools/dialogue-inventory.json.
// Chạy: node tools/mk-dialogue-inventory.mjs [--stats]
// Không thêm thư viện: tự tách token (bỏ chú thích, nhận regex, chuỗi '…' "…" `…`).
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const JS = path.join(ROOT, 'js');

// Người nói có tên trong cốt truyện, Tâm sự, lễ hội (khóa → tên hiện ra).
export const WHO = {
  you: 'Bạn (chủ nhà)', xoai: 'Xoài', mun: 'Mun', may: 'Mây', tam: 'Cô Ba Tam Thể', bun: 'Bún', nghe: 'Nghệ',
  muop: 'Bác Mướp', khoi: 'Khói', cao: 'Lão Cáo', chuot: 'Vua Chuột', thuyen: 'Thuyền Trưởng Hắc Hải',
  mecha: 'Mecha-Kuro', levi: 'Leviathan-Mecha', sky: 'Pháo Đài Hắc Long', chrono: 'Chrono-Sphinx',
  eclipse: 'Omega-Eclipse', ba: 'Bà', nar: 'người dẫn',
};
const VI = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.name.endsWith('.js')) out.push(p);
  }
  return out;
}

// Tách một file thành bản ghi chuỗi, mỗi bản ghi biết khung (mảng / đối tượng / lời gọi) chứa nó.
function scan(src) {
  const recs = [];
  let i = 0, line = 1, prevSig = '', lastIdent = '', root = '';
  const top = { t: 'root', items: [], props: {}, key: '', parent: null };
  let fr = top, pendingKey = '';
  const isIdStart = c => /[A-Za-z_$\u00C0-\u1EF9]/.test(c);
  const push = (t, extra) => { fr = { t, items: [], props: {}, key: pendingKey, parent: fr, ...extra }; pendingKey = ''; };
  const pop = () => { if (fr.parent) fr = fr.parent; };
  const addItem = v => { if (fr.t === 'arr' || fr.t === 'call') fr.items.push(v); };
  while (i < src.length) {
    const c = src[i], d = src[i + 1];
    if (c === '\n') { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && d === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { const j = src.indexOf('*/', i + 2); const end = j < 0 ? src.length : j + 2; line += (src.slice(i, end).match(/\n/g) || []).length; i = end; continue; }
    if (c === '/' && (prevSig === '' || /[(,=:\[!&|?{};+\-*%<>~^]/.test(prevSig) || /^(return|typeof|case|in|of)$/.test(prevSig))) {
      // regex literal
      let j = i + 1, cls = false;
      while (j < src.length && src[j] !== '\n') { if (src[j] === '\\') { j += 2; continue; } if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; else if (src[j] === '/' && !cls) break; j++; }
      i = j + 1; while (/[a-z]/i.test(src[i] || '')) i++; prevSig = 'x'; continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      const q = c, l0 = line; let j = i + 1, v = '', depth = 0;
      while (j < src.length) {
        const ch = src[j];
        if (ch === '\\') { const n = src[j + 1]; v += n === 'n' ? '\n' : n === 'u' ? String.fromCharCode(parseInt(src.substr(j + 2, 4), 16)) : n; j += n === 'u' ? 6 : 2; continue; }
        if (q === '`' && ch === '$' && src[j + 1] === '{') { // ${…}: thay bằng {…}, bỏ qua lồng ngoặc
          let k = j + 2; depth = 1; while (k < src.length && depth) { if (src[k] === '{') depth++; else if (src[k] === '}') depth--; else if (src[k] === '\n') line++; k++; }
          v += '{…}'; j = k; continue;
        }
        if (ch === q) break;
        if (ch === '\n') line++;
        v += ch; j++;
      }
      const rec = { v, line: l0, fr, idx: fr.items.length, key: pendingKey || '', q };
      recs.push(rec); addItem(v);
      if (pendingKey && fr.t === 'obj') fr.props[pendingKey] = v;
      // chuỗi đứng sau "khóa:" trong đối tượng
      if (pendingKey) pendingKey = '';
      i = j + 1; prevSig = 's'; continue;
    }
    if (isIdStart(c)) {
      let j = i; while (j < src.length && /[\w$\u00C0-\u1EF9]/.test(src[j])) j++;
      const id = src.slice(i, j); i = j;
      // khóa đối tượng: id theo sau là ':' (không phải ?:)
      let k = i; while (/[ \t]/.test(src[k])) k++;
      if (src[k] === ':' && fr.t === 'obj' && prevSig !== '?') { pendingKey = id; i = k + 1; prevSig = ':'; continue; }
      if ((prevSig === 'const' || prevSig === 'let' || prevSig === 'var') && fr === top) root = id;
      if (fr === top) top.root = root;
      lastIdent = id; prevSig = id; continue;
    }
    if (c === '[') { addItem(null); push('arr', { root }); i++; prevSig = '['; continue; }
    if (c === '{') { addItem(null); push('obj', { root }); i++; prevSig = '{'; continue; }
    if (c === '(') { push('call', { callee: /^[\w$.]+$/.test(lastIdent) && prevSig === lastIdent ? lastIdent : '', root }); i++; prevSig = '('; continue; }
    if (c === ']' || c === '}' || c === ')') { pop(); i++; prevSig = c; lastIdent = ''; continue; }
    if (c === ',') { if (fr.t === 'obj') pendingKey = ''; i++; prevSig = ','; continue; }
    if (c === '+' && prevSig === 's' && recs.length) { // nối chuỗi: ghép vào bản ghi trước
      let k = i + 1; while (/\s/.test(src[k])) { if (src[k] === '\n') line++; k++; }
      if (src[k] === "'" || src[k] === '"' || src[k] === '`') { recs[recs.length - 1].join = true; }
    }
    if (c === '=' && d === '>') { i += 2; prevSig = '>'; continue; }
    prevSig = c; i++;
  }
  return recs;
}

function keyOf(r) { // khóa gần nhất: khóa của chuỗi, hoặc khóa của khung chứa
  if (r.key) return r.key;
  for (let f = r.fr; f; f = f.parent) { if (f.key) return f.key; if (f.t === 'call' && f.callee) return f.callee + '()'; }
  return '';
}
function calleeOf(r) { for (let f = r.fr; f; f = f.parent) if (f.t === 'call' && f.callee) return f.callee; return ''; }
function objProp(r, k, up = 3) { for (let f = r.fr, n = 0; f && n < up; f = f.parent) { if (f.t === 'obj') { n++; if (f.props[k] != null) return f.props[k]; } } return null; }
function rootOf(r) { for (let f = r.fr; f; f = f.parent) if (f.root) return f.root; return ''; }
function ctxOf(r) {
  const bits = [];
  for (let f = r.fr; f; f = f.parent) if (f.t === 'obj') { const p = f.props; const lab = p.n || p.title || p.name || (p.id && !WHO[p.id] ? p.id : ''); if (lab && !bits.includes(lab)) bits.unshift(lab); }
  const root = rootOf(r);
  return [root, ...bits.slice(-2), keyOf(r)].filter(Boolean).join(' › ');
}

// Chuỗi có phải chữ cho người chơi không (bỏ id, class, màu, đường dẫn, HTML thuần).
function isText(v) {
  if (!v || v.length < 2) return false;
  const plain = v.replace(/<[^>]*>/g, ' ').replace(/\{…\}/g, ' ');
  if (!VI.test(plain) && !/[A-Za-z]{3,}\s+[A-Za-z]{3,}.*[.!?…]$/.test(plain)) return false;
  return /[A-Za-zÀ-ỹ]/.test(plain);
}

const DLG_KEYS = /^(line|say|says|talk|quote|bubble|chat|greet|taunt|taunts|cry|shout|reply)$/i;
const DESC_KEYS = /^(d|desc|bio|lore|sub|text|taps|story|body|flavor|secrets|note|hint|intro|outro|mood|tag)$/i;
const SYS_CALLEE = /^(toast|notify|modal|uwOpen|mxDialog|mxConfirm|alert|confirm|showTip|uBtn|uChip|stCard|log|err|console\.\w+|Error|TUT\.hint)$/;

function classify(file, r) {
  const v = r.v, key = keyOf(r), callee = calleeOf(r), root = rootOf(r), fr = r.fr;
  const f = path.basename(file);
  // 1) bộ thoại [người nói, lời, …]
  if (fr.t === 'arr' && r.idx === 1 && typeof fr.items[0] === 'string' && WHO[fr.items[0]]) {
    const w = fr.items[0];
    return { speaker: WHO[w], kind: w === 'nar' ? 'mo-ta' : 'thoai' };
  }
  // 2) lựa chọn [“nhãn”, người đáp, lời đáp, …]
  if (fr.t === 'arr' && typeof fr.items[1] === 'string' && WHO[fr.items[1]] && typeof fr.items[0] === 'string' && fr.items[0].length > 8) {
    if (r.idx === 0) return { speaker: WHO.you, kind: 'thoai' };
    if (r.idx === 2) return { speaker: WHO[fr.items[1]], kind: fr.items[1] === 'nar' ? 'mo-ta' : 'thoai' };
  }
  if (fr.t === 'arr' && typeof fr.items[0] === 'string' && WHO[fr.items[0]] && r.idx === 0) return null; // khóa người nói
  // 3) dòng của một nhân vật có id trong cùng đối tượng (lễ hội, Tâm sự, Contra…)
  const oid = objProp(r, 'id') || objProp(r, 'who') || objProp(r, 'cat');
  // 3b) Tâm sự: lựa chọn [“nhãn”, lời đáp của nhân vật], kỷ vật
  if (f === 'heart-events.js') {
    const cid = objProp(r, 'id', 4);
    if (fr.t === 'arr' && fr.key === '' && fr.parent && fr.parent.key === 'opts') return r.idx === 0 ? { speaker: WHO.you, kind: 'thoai' } : { speaker: WHO[cid] || cid, kind: 'thoai' };
    if (key === 'quote') return { speaker: WHO[cid] || cid, kind: 'thoai' };
    if (/^(title|tag|name|pledge)$/.test(key)) return { speaker: 'UI', kind: 'he-thong' };
  }
  if (f === 'festivals.js' && key === 'quote') return { speaker: 'người dẫn', kind: 'mo-ta' };
  // tình huống viễn chinh: bé nhắn về bằng "em"; la/lb là nút chọn
  if (f === 'trip-ev.js' && root === 'TEVS') {
    if (key === 'say' || (/^(a|win|lose)$/.test(fr.key) && r.idx === 0)) return { speaker: 'bé đi viễn chinh', kind: 'thoai' };
    return { speaker: 'UI', kind: 'he-thong' };
  }
  // linh vật Mèo Xu: lời chào chọn ngẫu nhiên, mẹo
  if (f === 'welcome.js' && fr.t === 'arr' && !fr.key && (callee === 'pick' || /\b(Chạm|chạm|Bấm|bấm|Mở|mở)\b/.test(v)))
    return { speaker: 'Mèo Xu (linh vật)', kind: callee === 'pick' ? 'thoai' : 'huong-dan' };
  // bong bóng thoại trong khung chung
  if (/class="usay/.test(v) && f === 'story-contra.js') return { speaker: 'Xoài', kind: 'huong-dan' };
  // 4) theo file và hằng gốc
  const byRoot = rootRule(f, root, key, r);
  if (byRoot) return byRoot;
  if (/^(tip|tips)$/.test(key)) return { speaker: 'UI', kind: 'huong-dan' };
  if (key === 'lines' && f !== 'living-world.js') return { speaker: 'Xoài', kind: 'huong-dan' }; // thẻ mẹo lần đầu (TUT.hint, người dẫn là Xoài)
  if (callee === 'fxTxt') return { speaker: 'mèo 5★ (intro gacha)', kind: 'thoai' };
  if (DLG_KEYS.test(key) && !(key === 'line' && !oid)) {
    const sp = oid && WHO[oid] ? WHO[oid] : '';
    return { speaker: sp || speakerByFile(f, root), kind: 'thoai' };
  }
  if (SYS_CALLEE.test(callee)) return { speaker: 'UI', kind: 'he-thong' };
  if (DESC_KEYS.test(key)) return { speaker: 'người dẫn', kind: 'mo-ta' };
  return { speaker: 'UI', kind: 'he-thong' };
}

function speakerByFile(f, root) {
  if (/^tut|^tutorial/.test(f)) return 'Xoài';
  if (f === 'welcome.js') return 'Mèo Xu (linh vật)';
  if (f === 'living-world.js') return 'mèo chung';
  return 'mèo chung';
}

// Luật riêng từng nguồn đã xem tay.
function rootRule(f, root, key, r) {
  const sp = (s, k) => ({ speaker: s, kind: k });
  if (f === 'story-data.js') {
    if (root === 'STORY_LORE') return key === 'quote' ? sp('Bà', 'thoai') : sp('người dẫn', 'mo-ta');
    if (root === 'STORY_BIOS') return sp('người dẫn', 'mo-ta');
    if (root === 'STORY' || root === 'STORY_NK' || root === 'STORY_ACTS') return /^(n|title)$/.test(key) ? sp('UI', 'he-thong') : sp('người dẫn', 'mo-ta');
  }
  if (f === 'living-world.js') {
    if (root === 'LVW_LINES') return sp('mèo chung', 'thoai');
    if (root === 'LVW_GOSSIP') return sp('Cô Ba Tam Thể', 'thoai');
    if (root === 'LVW_HEADLINES') return key === 'tag' || key === 'mood' ? sp('UI', 'he-thong') : sp('người dẫn', 'mo-ta');
  }
  if (f === 'data.js' && root === 'QUOTE') return sp('mèo 5★ (' + (r.key || '') + ')', 'thoai');
  if (/^tut-text|^tut-more-text|^tut-wx|^tut-pw|^tut-med|^tut-starter|^tut-more|^tut-hints/.test(f)) {
    if (root === 'TUT_TEXT' && keyOf(r) && /^(ui)$/.test(r.fr.key || '')) return sp('UI', 'he-thong');
    if (/^(steps|hints|say|lines)$/.test(r.fr.key || '') || r.fr.parent && /^(steps|hints)$/.test(r.fr.parent.key || '')) return sp('Xoài', 'huong-dan');
    if (/^(p|list|nextList|rows)$/.test(keyOf(r))) return sp('UI', 'huong-dan');
  }
  return null;
}

export function main() {
  const files = walk(JS).sort();
  const out = [];
  for (const file of files) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const src = fs.readFileSync(file, 'utf8');
    let recs;
    try { recs = scan(src); } catch (e) { console.error('lỗi quét', rel, e.message); continue; }
    for (let k = 0; k < recs.length; k++) {
      const r = recs[k];
      if (!isText(r.v)) continue;
      const c = classify(rel, r);
      if (!c) continue;
      const id = rel.replace(/^js\//, '') + ':' + r.line + (out.some(o => o.id === rel.replace(/^js\//, '') + ':' + r.line) ? '#' + k : '');
      out.push({ id, file: rel, speaker: c.speaker, context: ctxOf(r), kind: c.kind, text: r.v });
    }
  }
  fs.writeFileSync(path.join(ROOT, 'tools', 'dialogue-inventory.json'), '[\n' + out.map(o => JSON.stringify(o)).join(',\n') + '\n]\n');
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  const out = main();
  const by = (k) => out.reduce((m, o) => (m[o[k]] = (m[o[k]] || 0) + 1, m), {});
  console.log('tổng', out.length, by('kind'));
  if (process.argv.includes('--stats')) {
    const sp = {}; for (const o of out) if (o.kind === 'thoai') sp[o.speaker] = (sp[o.speaker] || 0) + 1;
    console.log(Object.entries(sp).sort((a, b) => b[1] - a[1]));
    const fk = {}; for (const o of out) { const k = o.file + ' ' + o.kind; fk[k] = (fk[k] || 0) + 1; }
    console.log(Object.entries(fk).sort((a, b) => b[1] - a[1]).slice(0, 60));
  }
}
