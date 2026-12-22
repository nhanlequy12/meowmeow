#!/bin/bash
# Chạy một phiên Codex vẽ icon hạt cườm:  tools/run_codex_ic.sh NN [rerun]
#   nhiệm vụ ở docs/tasks/ic-NN.md (PRE=dst: docs/tasks/dst-NN.md, ra js/icons/dst-NN.js) (rerun: docs/tasks/ic-NN-rerun.md). Worktree ../wt/ic-NN trên nhánh ic/NN tạo từ HEAD;
#   art.js, icprev.js và nhiệm vụ (có thể chưa commit) được chép sang. Codex chỉ ghi js/icons/ic-NN.js; script chép ngược về.
#   MODEL=<model>, EFFORT=<mức>, tài khoản khác: CODEX_HOME=<thư mục>.
set -u
PRE=${PRE:-ic} # tiền tố nhiệm vụ và file icon, ví dụ PRE=dst tools/run_codex_ic.sh 01
N=$1; MODE=${2:-}
REPO=$(cd "$(dirname "$0")/.." && pwd); WT=$REPO/../wt/$PRE-$N
cd "$REPO"; mkdir -p logs ../wt js/icons
[ -d "$WT" ] || git worktree add -q "$WT" -b $PRE/$N HEAD 2>/dev/null || git worktree add -q "$WT" $PRE/$N
for f in js/data.js js/sprites.js js/art.js tools/icprev.js docs/tasks/ic-NN-common.md docs/tasks/$PRE-$N.md docs/tasks/$PRE-$N-rerun.md js/icons/$PRE-$N.js; do
  [ -f "$f" ] && { mkdir -p "$WT/$(dirname "$f")"; cp "$f" "$WT/$f"; }
done
F=docs/tasks/$PRE-$N${MODE:+-$MODE}.md; LOG=logs/$PRE-$N${MODE:+.$MODE}.log
START=$(date +%s)
"${CODEX:-$(command -v codex || echo "$HOME/.npm-global/bin/codex")}" exec ${MODEL:+-m "$MODEL"} -s workspace-write -c model_reasoning_effort=${EFFORT:-high} -C "$WT" -o logs/$PRE-$N.last.md "$(cat "$WT/$F")" < /dev/null > $LOG 2>&1
RC=$?
[ -f "$WT/js/icons/$PRE-$N.js" ] && cp "$WT/js/icons/$PRE-$N.js" "$REPO/js/icons/$PRE-$N.js"
echo "$PRE-$N${MODE:+ ($MODE)}: mã thoát $RC, $(( ($(date +%s)-START)/60 )) phút; $( [ -f "$REPO/js/icons/$PRE-$N.js" ] && echo 'đã chép js/icons/'$PRE'-'$N'.js' || echo 'KHÔNG có file' ); $(grep -c 'usage limit' "$REPO/$LOG") lần báo hết hạn mức"
