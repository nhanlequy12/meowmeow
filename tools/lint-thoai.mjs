// Kiểm thoại: dò mẫu "văn AI" (tools/slop-vi.json) trong tools/dialogue-inventory.json.
// Chạy:  node tools/lint-thoai.mjs [tùy chọn]
//   --scan            quét lại js/ để dựng lại danh sách thoại trước khi kiểm
//   --kind=thoai,mo-ta  loại câu cần kiểm (mặc định thoai,mo-ta,huong-dan; he-thong không bao giờ kiểm)
//   --file=story-data --speaker=Xoài   lọc theo file, người nói (chứa chuỗi)
//   --chan            chỉ in mẫu mức chặn
//   --quiet           chỉ in tổng kết
//   --max=70          độ dài tối đa (ký tự) của một lượt thoại; bong bóng trong phòng dùng giới hạn đọc từ js/living-world.js
//   --lap=4           một cụm hai chữ lặp quá N lần trong cùng một cảnh thì cảnh báo
//   --json            in kết quả dạng JSON
//   --de-xuat=f.json  kiểm câu viết lại [{id, new}] (dùng khi viết lại theo lô)
//   --test            tự kiểm: ví dụ sai phải dính đúng mẫu của nó, ví dụ đúng không dính mẫu đó
// Mã thoát 1 khi còn mẫu mức "chan" trong câu loại "thoai".
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = k => { const a = process.argv.find(x => x === '--' + k || x.startsWith('--' + k + '=')); return a == null ? null : a.includes('=') ? a.split('=').slice(1).join('=') : true; };

// \b của JS không biết chữ có dấu: đổi thành biên chữ Unicode.
const LETTER = '[\\p{L}\\p{M}]';
const WB = `(?:(?<!${LETTER})(?=${LETTER})|(?<=${LETTER})(?!${LETTER}))`;
export function compile(mau) {
  if (mau.startsWith('/')) {
    const i = mau.lastIndexOf('/');
    let fl = mau.slice(i + 1); if (!fl.includes('u')) fl += 'u';
    return new RegExp(mau.slice(1, i).replace(/\\b/g, WB), fl);
  }
  return new RegExp(`(?<!${LETTER})` + mau.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + `(?!${LETTER})`, 'iu');
}
export function loadPatterns() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'slop-vi.json'), 'utf8')).map(p => ({ ...p, re: compile(p.mau) }));
}
// Bỏ thẻ HTML và chỗ giữ tên ({cat}, {…}) trước khi dò.
const clean = t => t.normalize('NFC').replace(/<[^>]*>/g, ' ').replace(/\{[^}]*\}/g, 'X').replace(/\s+/g, ' ').trim();

// Giới hạn bong bóng thoại: chữ một dòng, cỡ chữ đọc từ living-world.js, khung nhìn hẹp nhất khoảng 200 ô (ZMIN, CLAUDE.md mục 4).
function bubbleMax() {
  try {
    const s = fs.readFileSync(path.join(ROOT, 'js', 'living-world.js'), 'utf8');
    const px = parseFloat((s.match(/const ft = '\d+ ([\d.]+)px/) || [])[1]);
    const pad = parseFloat((s.match(/const padX = ([\d.]+)/) || [])[1]) || 4;
    // shortcut: bề rộng chữ ước 0,55 em mỗi ký tự; đo bằng canvas thật nếu cần chính xác hơn
    if (px) return Math.floor((200 - 12 - pad * 2) / (px * 0.55));
  } catch (e) { /* không đọc được thì dùng mặc định */ }
  return 70;
}
const isBubble = o => o.file === 'js/living-world.js' && /^LVW_LINES/.test(o.context);

export function lint(items, pats, opt = {}) {
  const max = +opt.max || 70, lapN = +opt.lap || 4, bmax = bubbleMax();
  const out = [];
  const add = (o, id, muc, nhom, note) => out.push({ id: o.id, speaker: o.speaker, kind: o.kind, file: o.file, context: o.context, text: o.text, pat: id, muc, nhom, note });
  // 1) mẫu cấm
  const ratioPats = pats.filter(p => p['ti-le']);
  for (const o of items) {
    const t = clean(o.text);
    for (const p of pats) {
      if (p['ti-le']) continue;
      if (p['tru-nguoi-noi'] && p['tru-nguoi-noi'].includes(o.speaker)) continue;
      if (p.re.test(t)) add(o, p.id, p.muc, p.nhom);
    }
    const lim = isBubble(o) ? bmax : max;
    if (o.kind === 'thoai' && t.length > lim) add(o, isBubble(o) ? 'do-dai-bong-bong' : 'do-dai', isBubble(o) ? 'chan' : 'canh-bao', 'do-dai', `${t.length} > ${lim} ký tự`);
  }
  // 2) theo cảnh (cùng context): tỉ lệ mẫu, mở đầu giống nhau, cụm lặp
  const byCtx = new Map();
  for (const o of items) { if (!byCtx.has(o.context)) byCtx.set(o.context, []); byCtx.get(o.context).push(o); }
  for (const [, L] of byCtx) {
    for (const p of ratioPats) {
      const own = L.filter(o => o.kind === 'thoai');
      const hit = own.filter(o => p.re.test(clean(o.text)));
      if (own.length >= 3 && hit.length / own.length > p['ti-le']) for (const o of hit) add(o, p.id, p.muc, p.nhom, `${hit.length}/${own.length} câu trong cảnh`);
    }
    for (let i = 1; i < L.length; i++) {
      const a = L[i - 1], b = L[i];
      if (a.kind !== 'thoai' || b.kind !== 'thoai' || a.speaker !== b.speaker) continue;
      const head = o => clean(o.text).toLowerCase().replace(/^[“"*…\s]+/, '').split(/[\s,.!?…]+/).slice(0, 2).join(' ');
      if (head(a) && head(a) === head(b)) add(b, 'mo-dau-trung', 'canh-bao', 'nhip', `cùng mở đầu "${head(b)}" với câu trước`);
    }
    const cnt = new Map();
    for (const o of L) {
      if (o.kind !== 'thoai') continue;
      const w = clean(o.text).toLowerCase().split(/[^\p{L}\p{M}]+/u).filter(Boolean);
      for (let i = 1; i < w.length; i++) { const k = w[i - 1] + ' ' + w[i]; cnt.set(k, (cnt.get(k) || 0) + 1); }
    }
    for (const [k, n] of cnt) if (n > lapN && !/^(chủ nhà|cả nhà|tụi mình|nhà mình|đèn vàng)$/.test(k)) {
      const o = L.find(x => x.kind === 'thoai' && clean(x.text).toLowerCase().includes(k));
      add(o, 'lap-cum', 'canh-bao', 'nhip', `"${k}" lặp ${n} lần trong cảnh`);
    }
  }
  return out;
}

function selfTest(pats) {
  let bad = 0;
  for (const p of pats) {
    const ok1 = p.re.test(clean(p['vi-du-sai'])), ok2 = !p.re.test(clean(p['vi-du-dung']));
    if (!ok1 || !ok2) { bad++; console.log('✗', p.id, !ok1 ? 'ví dụ sai không dính mẫu' : '', !ok2 ? 'ví dụ đúng lại dính mẫu' : ''); }
  }
  // biên chữ có dấu: "tôi" không được khớp trong "tối"
  if (compile('tôi').test('trời tối')) { bad++; console.log('✗ biên chữ có dấu'); }
  const r = lint([{ id: 't1', speaker: 'A', kind: 'thoai', file: 'x', context: 'c', text: 'Đi thôi!! Đi thôi.' }, { id: 't2', speaker: 'A', kind: 'thoai', file: 'x', context: 'c', text: 'Đi thôi mà.' }], pats);
  if (!r.some(x => x.pat === 'kh-cham-than-kep') || !r.some(x => x.pat === 'mo-dau-trung')) { bad++; console.log('✗ kiểm theo cảnh'); }
  console.log(bad ? `${bad} lỗi tự kiểm` : `tự kiểm qua (${pats.length} mẫu)`);
  return bad;
}

async function cli() {
  const pats = loadPatterns();
  if (arg('test')) process.exit(selfTest(pats) ? 1 : 0);
  // kho câu thoại sinh từ mã game, không commit: thiếu thì quét
  if (arg('scan') || !fs.existsSync(path.join(ROOT, 'tools', 'dialogue-inventory.json'))) (await import('./mk-dialogue-inventory.mjs')).main();
  // --de-xuat=file.json: kiểm câu viết lại ([{id, new}, …]) thay cho câu gốc cùng id
  if (arg('de-xuat')) {
    const inv = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'dialogue-inventory.json'), 'utf8')).map(o => [o.id, o]));
    const props = JSON.parse(fs.readFileSync(arg('de-xuat'), 'utf8'));
    const its = props.map(p => { const o = inv.get(p.id); if (!o) { console.log('✗ không có id', p.id); return null; } return { ...o, text: p.new }; }).filter(Boolean);
    const res = lint(its, pats, { max: arg('max'), lap: arg('lap') });
    for (const r of res) console.log(`${r.muc === 'chan' ? 'CHẶN' : 'cảnh báo'} ${r.id} ${r.pat}${r.note ? ' (' + r.note + ')' : ''}: ${r.text}`);
    const f = res.filter(r => r.muc === 'chan' && r.kind === 'thoai');
    console.log(f.length ? `✗ ${new Set(f.map(r => r.id)).size} câu còn mẫu chặn` : `✓ ${its.length} câu, không còn mẫu chặn`);
    process.exit(f.length ? 1 : 0);
  }
  const kinds = String(arg('kind') || 'thoai,mo-ta,huong-dan').split(',');
  let items = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'dialogue-inventory.json'), 'utf8'))
    .filter(o => o.kind !== 'he-thong' && kinds.includes(o.kind));
  if (arg('file')) items = items.filter(o => o.file.includes(arg('file')));
  if (arg('speaker')) items = items.filter(o => o.speaker.includes(arg('speaker')));
  let res = lint(items, pats, { max: arg('max'), lap: arg('lap') });
  if (arg('chan')) res = res.filter(r => r.muc === 'chan');
  const fail = res.filter(r => r.muc === 'chan' && r.kind === 'thoai');
  if (arg('json')) { console.log(JSON.stringify(res, null, 1)); process.exit(fail.length ? 1 : 0); }
  if (!arg('quiet')) {
    const by = new Map();
    for (const r of res) { const k = r.id; if (!by.has(k)) by.set(k, { r, h: [] }); by.get(k).h.push(r); }
    for (const { r, h } of by.values()) {
      const flag = h.some(x => x.muc === 'chan') ? 'CHẶN' : 'cảnh báo';
      console.log(`${flag.padEnd(8)} ${r.id} [${r.speaker} · ${r.kind}] ${r.text.length > 110 ? r.text.slice(0, 110) + '…' : r.text}`);
      console.log('         ' + h.map(x => (x.muc === 'chan' ? '*' : '') + x.pat + (x.note ? ` (${x.note})` : '')).join(', '));
    }
  }
  const tally = key => { const m = {}; for (const r of res) { const k = r[key]; m[k] = m[k] || { chan: 0, canh: 0 }; m[k][r.muc === 'chan' ? 'chan' : 'canh']++; } return Object.entries(m).sort((a, b) => b[1].chan - a[1].chan || b[1].canh - a[1].canh); };
  console.log(`\nĐã kiểm ${items.length} câu (${kinds.join(', ')}). Giới hạn bong bóng: ${bubbleMax()} ký tự.`);
  console.log('Theo file (chặn / cảnh báo):'); for (const [k, v] of tally('file')) console.log(`  ${k}: ${v.chan} / ${v.canh}`);
  console.log('Theo người nói:'); for (const [k, v] of tally('speaker')) console.log(`  ${k}: ${v.chan} / ${v.canh}`);
  const lines = new Set(fail.map(r => r.id)).size;
  console.log(fail.length ? `\n✗ ${lines} câu thoại còn mẫu chặn.` : '\n✓ Không còn mẫu chặn trong thoại.');
  process.exit(fail.length ? 1 : 0);
}

if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) cli();
