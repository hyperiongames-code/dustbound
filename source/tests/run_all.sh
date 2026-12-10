#!/bin/bash
# Build the game, then run every test. Exit code is non-zero if anything failed.
cd "$(dirname "$0")/.." && bash build.sh || exit 1
node -e "new Function(require('fs').readFileSync('dustbound.html','utf8').split('<script>')[1].split('</script>')[0])" || { echo "SYNTAX ERROR"; exit 1; }
rc=0
for t in data_and_saves resolutions game_v8 doors; do
  echo "== $t"; out=$(timeout 400 python3 tests/$t.py 2>&1); echo "$out" | tail -3
  echo "$out" | grep -qE "NO ERRORS|OK|^ok" || { echo "!! $t FAILED"; rc=1; }
done
exit $rc
