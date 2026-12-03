// Sinh legal/third-party-rust.txt: giấy phép của mọi crate Rust đóng vào MeoXu.exe (Windows x64).
// Chạy: node tools/mknotices.js   (cần cargo trong PATH; chạy lại sau khi đổi Cargo.lock)
// MIT, Apache-2.0, BSD… yêu cầu bản phân phối kèm thông báo bản quyền và văn bản giấy phép: file này làm việc đó.
const { execSync } = require('child_process'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), TAURI = path.join(ROOT, 'desktop', 'src-tauri');
const run = c => execSync(c, { cwd: TAURI, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });

const meta = JSON.parse(run('cargo metadata --format-version 1 --locked'));
// đúng tập crate biên dịch vào exe Windows (bỏ crate chỉ dùng lúc build và crate của Linux, macOS)
const ship = new Set(run('cargo tree --locked --target x86_64-pc-windows-msvc -e normal --prefix none --format "{p}"')
  .split(/\r?\n/).map(l => l.replace(/ \(.*$/, '').trim()).filter(Boolean));
const pkgs = meta.packages.filter(p => p.source && ship.has(p.name + ' v' + p.version))
  .sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));

const texts = [], seen = new Map();
const rows = pkgs.map(p => {
  const dir = path.dirname(p.manifest_path);
  const files = fs.readdirSync(dir).filter(f => /^(licen[cs]e|copying|notice|copyright)/i.test(f) && fs.statSync(path.join(dir, f)).isFile());
  const refs = files.map(f => {
    const t = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n').trim();
    const h = crypto.createHash('sha1').update(t).digest('hex');
    if (!seen.has(h)) { seen.set(h, texts.length + 1); texts.push(t); }
    return '[' + seen.get(h) + ']';
  });
  return `${p.name} ${p.version} | ${p.license || p.license_file || '?'} | ${p.repository || ''}${refs.length ? ' | văn bản: ' + refs.join(' ') : ''}`;
});
const missing = rows.filter(r => !r.includes('văn bản:')).length;

const out = [
  'GIẤY PHÉP THƯ VIỆN BÊN THỨ BA TRONG ỨNG DỤNG MÈO XU CHO WINDOWS',
  'Sinh tự động bằng tools/mknotices.js từ Cargo.lock. ' + pkgs.length + ' crate Rust được biên dịch vào MeoXu.exe.',
  'Mỗi dòng: tên, phiên bản | giấy phép | kho mã | số thứ tự văn bản giấy phép ở phần sau.',
  'Crate không kèm file giấy phép riêng dùng văn bản chuẩn của giấy phép ghi ở cột hai (xem https://spdx.org/licenses/).',
  '', ...rows, '', '='.repeat(72), 'VĂN BẢN GIẤY PHÉP', '='.repeat(72),
  ...texts.flatMap((t, i) => ['', '----- [' + (i + 1) + '] -----', t]), ''
].join('\n');
fs.mkdirSync(path.join(ROOT, 'legal'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'legal', 'third-party-rust.txt'), out);
console.log(`[notices] ${pkgs.length} crate, ${texts.length} văn bản, ${missing} crate không có file giấy phép, ${(out.length / 1024).toFixed(0)} KB`);
if (pkgs.length < 100) throw new Error('quá ít crate, cargo tree có lỗi?');
