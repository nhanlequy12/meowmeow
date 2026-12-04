'use strict';
/* npm run build: tauri build có ký bản cập nhật, rồi post.js.
   Khóa ký: biến TAURI_SIGNING_PRIVATE_KEY (đường dẫn hoặc nội dung), mặc định %USERPROFILE%\.tauri\meoxu-updater.key (không mật khẩu).
   Khóa này KHÔNG nằm trong repo. Mất khóa thì các bản đã cài không nhận được bản cập nhật nào nữa: hãy sao lưu nó. */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const env = Object.assign({}, process.env);
if (!env.TAURI_SIGNING_PRIVATE_KEY) {
  const k = path.join(process.env.USERPROFILE || process.env.HOME || '', '.tauri', 'meoxu-updater.key');
  if (!fs.existsSync(k)) {
    console.error('[build] Không thấy khóa ký bản cập nhật: ' + k + '\n        Đặt biến TAURI_SIGNING_PRIVATE_KEY hoặc chép khóa về đúng chỗ này.');
    process.exit(1);
  }
  env.TAURI_SIGNING_PRIVATE_KEY = k;
}
if (env.TAURI_SIGNING_PRIVATE_KEY_PASSWORD == null) env.TAURI_SIGNING_PRIVATE_KEY_PASSWORD = '';

const DESK = path.resolve(__dirname, '..');
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: DESK, env, stdio: 'inherit', shell: true });
  if (r.status !== 0) process.exit(r.status || 1);
};
run('npx', ['tauri', 'build']);
run('node', [path.join('scripts', 'post.js')]);
