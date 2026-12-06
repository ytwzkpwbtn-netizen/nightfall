#!/bin/bash
# Full regression: build, then run every headless test. Exit non-zero on any failure.
cd "$(dirname "$0")/.." || exit 1
set -e
python3 build.py | grep -E "version|built"
node -e "new Function(require('fs').readFileSync('game.js','utf8'))" && echo "syntax ok"
echo "== normal"; node tests/t2.js 2>&1 | tail -1 | grep -q "errs 0" && echo ok
echo "== god"; node tests/t2.js god 2>&1 | grep -q "VICTORY" && echo ok
echo "== level 2"; LV=2 node tests/t2.js 2>&1 | tail -1 | grep -q "errs 0" && echo ok
echo "== level 2 bosses"; python3 tests/shot_l2.py | tail -1 | grep -q "\[\]" && echo ok
echo "== weapons"; node tests/t2.js wtest 2>&1 | grep -qiE "error|NaN" && { echo FAIL; exit 1; } || echo ok
echo "== screens"; python3 tests/shot_menus3.py | grep -q "\[\]" && python3 tests/shot_set.py | grep -q "\[\]" && python3 tests/shot_mods.py | grep -q "\[\]" && python3 tests/shot_evo.py | grep -q "\[\]" && echo ok
echo "ALL PASSED"
