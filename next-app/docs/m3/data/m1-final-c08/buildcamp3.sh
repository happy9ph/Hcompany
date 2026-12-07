#!/bin/bash
# Campagne C-08 (mission corrective) : TOUS les builds sont neufs, depuis git archive, dans exp/camp3/<nom> (état disque identique : aucun ISR écrit au runtime).
E=/tmp/claude-0/-home-claude/ea8487d4-456d-5e7b-9e32-a4308c221199/scratchpad/b1/exp
F=$E/camp3; mkdir -p $F; NM=/home/claude/hcompany/next-app/node_modules
while read n c; do
  rm -rf $F/$n; mkdir -p $F/$n; git -C /home/claude/hcompany archive $c next-app | tar -x -C $F/$n --strip-components=1; cp -al $NM $F/$n/node_modules
  cd $F/$n; date -u +%FT%TZ > $E/logs/camp3-build-$n.start; env -u API_ORIGIN NEXT_TELEMETRY_DISABLED=1 npx next build > $E/logs/camp3-build-$n.log 2>&1; rc=$?; date -u +%FT%TZ > $E/logs/camp3-build-$n.end; echo "$n $c rc=$rc"
done < $E/camp3.list
echo FINI
