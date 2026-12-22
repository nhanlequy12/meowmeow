#!/bin/bash
# PRE=st tools/run_codex_gd.sh NN: nhóm hình khác (kỷ vật cốt truyện js/furn/st-NN.js, nhiệm vụ docs/tasks/st-NN.md), cùng cách chạy.
# V=b: bản thứ hai để so sánh (worktree và log riêng, hình ra preview/cmp/, không đụng js/furn/); MODEL=<model>; tài khoản khác: CODEX_HOME=<thư mục>.
# Chạy một phiên Codex vẽ hình vườn nhỏ:  tools/run_codex_gd.sh NN [rerun]
#   nhiệm vụ ở docs/tasks/gd-NN.md (rerun: docs/tasks/gd-NN-rerun.md). Worktree ../wt/gd-NN trên nhánh gd/NN tạo từ HEAD;
#   các file cần để vẽ và xem trước (có thể chưa commit) được chép từ thư mục chính sang. Codex chỉ ghi js/furn/gd-NN.js; script chép ngược về.
set -u
N=$1; MODE=${2:-}; P=${PRE:-gd}; V=${V:-}; OUT=js/furn; [ -n "$V" ] && OUT=preview/cmp/$V
REPO=$(cd "$(dirname "$0")/.." && pwd); WT=$REPO/../wt/$P-$N$V
cd "$REPO"; mkdir -p logs ../wt $OUT
[ -d "$WT" ] || git worktree add -q "$WT" -b $P/$N$V HEAD 2>/dev/null || git worktree add -q "$WT" $P/$N$V
for f in js/data.js js/wx-data.js js/pw-data.js js/med-data.js js/garden-data.js js/event-data.js js/story-data.js js/furn/ev-01.js js/sprites.js js/art.js js/furn/wx-07.js tools/gdprev.js docs/tasks/$P-$N.md docs/tasks/$P-$N-rerun.md; do
  [ -f "$f" ] && { mkdir -p "$WT/$(dirname "$f")"; cp "$f" "$WT/$f"; }
done
B=js/furn/$P-$N.js; [ -n "$V" ] && B=preview/cmp/base/$P-$N.js
[ -f "$B" ] && { mkdir -p "$WT/js/furn"; cp "$B" "$WT/js/furn/$P-$N.js"; }
F=docs/tasks/$P-$N${MODE:+-$MODE}.md; LOG=logs/$P-$N$V${MODE:+.$MODE}.log
START=$(date +%s)
"${CODEX:-$(command -v codex || echo "$HOME/.npm-global/bin/codex")}" exec ${MODEL:+-m "$MODEL"} -s workspace-write -c model_reasoning_effort=${EFFORT:-high} -C "$WT" -o logs/$P-$N$V.last.md "$(cat "$WT/$F")" < /dev/null > $LOG 2>&1
RC=$?
[ -f "$WT/js/furn/$P-$N.js" ] && cp "$WT/js/furn/$P-$N.js" "$REPO/$OUT/$P-$N.js"
echo "$P-$N$V${MODE:+ ($MODE)}: mã thoát $RC, $(( ($(date +%s)-START)/60 )) phút; $( [ -f "$REPO/$OUT/$P-$N.js" ] && echo "đã chép $OUT/$P-$N.js" || echo 'KHÔNG có file' ); $(grep -c 'usage limit' "$REPO/$LOG") lần báo hết hạn mức"
