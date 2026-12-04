'use strict';
/* Hậu kỳ sau `tauri build`: chép hai file phát hành vào desktop/dist/
   - MeoXu-Setup-<phiên bản>.exe : bộ cài NSIS (src-tauri/target/release/bundle/nsis/*-setup.exe)
   - MeoXu-<phiên bản>-portable.exe : exe release đã nhúng sẵn frontend, chạy luôn không cần cài
   In kích thước và SHA-256 (để điền vào RELEASE_NOTES.md).
   Thêm cho tự cập nhật: chép chữ ký <bộ cài>.sig và ghi desktop/update/latest.json (app đọc tệp này trên nhánh main qua
   raw.githubusercontent.com). Ghi chú lấy từ mục "### Có gì mới ở <phiên bản>" của RELEASE_NOTES.md. Chỉ commit và push
   latest.json SAU KHI đã đăng Release app-v<phiên bản> có bộ cài, nếu không app sẽ tải một đường dẫn chưa có. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DESK = path.resolve(__dirname, '..');
const conf = JSON.parse(fs.readFileSync(path.join(DESK, 'src-tauri', 'tauri.conf.json'), 'utf8'));
const ver = conf.version;
const rel = path.join(DESK, 'src-tauri', 'target', 'release');
const nsisDir = path.join(rel, 'bundle', 'nsis');
const dist = path.join(DESK, 'dist');

const setups = fs.existsSync(nsisDir) ? fs.readdirSync(nsisDir).filter(f => f.endsWith('-setup.exe') && f.includes(ver)) : [];
if (setups.length !== 1) throw new Error('Không thấy đúng một bộ cài ' + ver + ' trong ' + nsisDir + ': ' + JSON.stringify(setups));
const exe = path.join(rel, conf.mainBinaryName + '.exe');
if (!fs.existsSync(exe)) throw new Error('Không thấy ' + exe);

fs.mkdirSync(dist, { recursive: true });
const out = [
  [path.join(nsisDir, setups[0]), 'MeoXu-Setup-' + ver + '.exe'],
  [exe, 'MeoXu-' + ver + '-portable.exe'],
];
for (const [src, name] of out) {
  const dst = path.join(dist, name);
  fs.copyFileSync(src, dst);
  const buf = fs.readFileSync(dst);
  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  console.log('[post] ' + path.relative(DESK, dst) + '  ' + (buf.length / 1048576).toFixed(2) + ' MB (' + buf.length + ' byte)  SHA-256 ' + sha);
}

// ---- tự cập nhật ----
const sigSrc = path.join(nsisDir, setups[0] + '.sig');
if (!fs.existsSync(sigSrc)) throw new Error('Không thấy chữ ký ' + sigSrc + ' (build thiếu khóa ký? dùng npm run build)');
const sig = fs.readFileSync(sigSrc, 'utf8').trim();
fs.copyFileSync(sigSrc, path.join(dist, 'MeoXu-Setup-' + ver + '.exe.sig'));
const rn = fs.readFileSync(path.join(DESK, 'RELEASE_NOTES.md'), 'utf8').replace(/\r\n/g, '\n');
const sec = rn.split(/^### /m).find(x => x.startsWith('Có gì mới ở ' + ver + '\n'));
if (!sec) throw new Error('RELEASE_NOTES.md thiếu mục "### Có gì mới ở ' + ver + '"');
const notes = sec.split('\n').slice(1).map(l => l.trim()).filter(l => /^[-*] /.test(l))
  .map(l => '- ' + l.slice(2).replace(/\*\*/g, '').replace(/`/g, '')).join('\n');
const upd = {
  version: ver,
  notes,
  pub_date: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
  platforms: {
    'windows-x86_64': {
      signature: sig,
      url: 'https://github.com/nhanlequy12/meowmeow/releases/download/app-v' + ver + '/MeoXu-Setup-' + ver + '.exe',
    },
  },
};
fs.mkdirSync(path.join(DESK, 'update'), { recursive: true });
fs.writeFileSync(path.join(DESK, 'update', 'latest.json'), JSON.stringify(upd, null, 2) + '\n');
console.log('[post] update/latest.json  v' + ver + ', ' + notes.split('\n').length + ' dòng ghi chú (commit + push SAU khi đăng Release)');
