// Áp câu thoại đã duyệt vào file game.
// Chạy: node tools/apply-thoai.mjs <de-xuat.json> [<de-xuat2.json> …] [--dry]
// Mỗi mục: {id: "story-data.js:367#684", file: "js/story-data.js", old, new, tip?}
// Tìm chuỗi `old` (dạng chuỗi JS trong nháy đơn hoặc kép) trên đúng dòng của id, thay bằng `new`.
// Có `tip` thì gắn vào đối tượng tùy chọn của câu thoại truyện: ['ai','lời','dáng',{…, tip:'…'}];
// với nhãn lựa chọn thì gắn vào câu đáp của nó.
// Chuỗi không tìm thấy đúng một lần trên dòng đó thì báo lỗi và không ghi file nào.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lit = (s, q) => q + s.replace(/\\/g, '\\\\').replace(new RegExp(q, 'g'), '\\' + q).replace(/\n/g, '\\n') + q;

export function applyAll(props) {
  const files = new Map(), errs = [];
  const get = f => { if (!files.has(f)) files.set(f, fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n')); return files.get(f); };
  for (const p of props) {
    if (p.old === p.new && !p.tip) continue;
    if (/[\n\r]/.test(p.new)) { errs.push(`${p.id}: câu mới có xuống dòng`); continue; }
    const L = get(p.file), ln = +String(p.id).split(':')[1].split('#')[0] - 1;
    const line = L[ln];
    if (line == null) { errs.push(`${p.id}: không có dòng`); continue; }
    let q = null, at = -1;
    for (const c of ["'", '"', '`']) {
      const s = lit(p.old, c), i = line.indexOf(s);
      if (i >= 0) { if (line.indexOf(s, i + 1) >= 0) { errs.push(`${p.id}: chuỗi cũ xuất hiện hai lần trên dòng`); q = 0; break; } q = c; at = i; break; }
    }
    if (q === 0) continue;
    if (!q) { errs.push(`${p.id}: không thấy chuỗi cũ trên dòng ${ln + 1}`); continue; }
    const oldLit = lit(p.old, q), newLit = lit(p.new, q);
    let out = line.slice(0, at) + newLit + line.slice(at + oldLit.length);
    if (p.tip) {
      const k = at + newLit.length, rest = out.slice(k), tip = 'tip:' + lit(p.tip, "'");
      let m;
      const S = "'(?:[^'\\\\]|\\\\.)*'";
      // nhãn lựa chọn ['“nhãn”','ai','lời đáp','dáng',{…}]: tip gắn vào câu đáp
      const ch = rest.match(new RegExp('^(\\s*,\\s*' + S + '\\s*,\\s*' + S + '\\s*,\\s*' + S + '\\s*,\\s*\\{)'));
      if (ch && /^\s*,\s*'[a-z]+'/.test(rest)) out = out.slice(0, k) + ch[1] + tip + (rest.slice(ch[1].length).trimStart().startsWith('}') ? '' : ',') + rest.slice(ch[1].length);
      else if ((m = rest.match(/^(\s*,\s*'[^']*'\s*,\s*\{)/))) out = out.slice(0, k) + m[1] + tip + (rest.slice(m[1].length).trimStart().startsWith('}') ? '' : ',') + rest.slice(m[1].length);
      else if ((m = rest.match(/^(\s*,\s*'[^']*')(\s*\])/))) out = out.slice(0, k) + m[1] + ',{' + tip + '}' + rest.slice(m[1].length);
      else if ((m = rest.match(/^(\s*\])/))) out = out.slice(0, k) + ",'',{" + tip + '}' + rest;
      else { errs.push(`${p.id}: không gắn được tip (câu thoại không nằm gọn trên một dòng)`); continue; }
    }
    // câu đã có tip (vd. nhãn lựa chọn và câu đáp cùng có tip): gộp làm một
    out = out.replace(/tip:'((?:[^'\\]|\\.)*)',tip:'((?:[^'\\]|\\.)*)'/, (m, x, y) => "tip:'" + y + ' ' + x + "'");
    L[ln] = out;
  }
  return { files, errs };
}

if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), dry = args.includes('--dry');
  const props = args.filter(a => !a.startsWith('--')).flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8')));
  const { files, errs } = applyAll(props);
  if (errs.length) { console.log(errs.join('\n')); console.log(`✗ ${errs.length} lỗi, không ghi file nào.`); process.exit(1); }
  if (!dry) for (const [f, L] of files) fs.writeFileSync(path.join(ROOT, f), L.join('\n'));
  console.log(`${dry ? '(thử) ' : ''}áp ${props.length} câu vào ${files.size} file.`);
}
