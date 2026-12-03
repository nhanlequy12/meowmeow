#!/bin/bash
# Chạy một phiên Codex vẽ phụ kiện:  tools/run_codex_acc.sh NHÓM   (NHÓM: hat | neck | body | foot)
#   nhiệm vụ ở docs/tasks/acc-NHÓM.md (+ acc-common.md). Worktree ../wt/acc-NHÓM trên nhánh acc/NHÓM tạo từ HEAD; file chưa commit được chép sang.
#   Codex chỉ ghi js/acc/art-NHÓM.js; script chép ngược về thư mục chính.
set -u
N=$1; V=${2:-}   # V=2: đợt 3 (nhiệm vụ acc2-NHÓM, file art2-NHÓM)
REPO=$(cd "$(dirname "$0")/.." && pwd); WT=$REPO/../wt/acc$V-$N
cd "$REPO"; mkdir -p logs ../wt
[ -d "$WT" ] || git worktree add -q "$WT" -b acc$V/$N HEAD 2>/dev/null || git worktree add -q "$WT" acc$V/$N
for f in js/acc-data.js js/acc-art.js js/acc.js tools/accprev.js tools/acctest.js docs/tasks/acc-common.md docs/tasks/acc$V-$N.md js/acc/art$V-$N.js; do
  [ -f "$f" ] && { mkdir -p "$WT/$(dirname "$f")"; cp "$f" "$WT/$f"; }
done
LOG=logs/acc$V-$N.log
START=$(date +%s)
"${CODEX:-$(command -v codex || echo "$HOME/.npm-global/bin/codex")}" exec -s workspace-write -c model_reasoning_effort=${EFFORT:-high} -C "$WT" -o logs/acc$V-$N.last.md "Đọc docs/tasks/acc-common.md rồi làm đúng nhiệm vụ trong docs/tasks/acc$V-$N.md. Chỉ ghi file js/acc/art$V-$N.js." < /dev/null > $LOG 2>&1
RC=$?
[ -f "$WT/js/acc/art$V-$N.js" ] && cp "$WT/js/acc/art$V-$N.js" "$REPO/js/acc/art$V-$N.js"
echo "acc$V-$N: mã thoát $RC, $(( ($(date +%s)-START)/60 )) phút; $(wc -c < "$REPO/js/acc/art$V-$N.js") byte; $(grep -c 'usage limit' "$REPO/$LOG") lần báo hết hạn mức"
