#!/bin/bash
# Campagne C-08 / M2-A T1 : tous les builds sont neufs (git archive + next build), dossiers distincts, état disque identique.
E=/tmp/claude-0/-home-claude/ea8487d4-456d-5e7b-9e32-a4308c221199/scratchpad/m2a/exp; C=/home/claude/hcompany/next-app/docs/m3/data/m2a-t1/c08
F=$E/camp; mkdir -p $F $E/logs; NM=/home/claude/hcompany/next-app/node_modules
while read n c; do
  rm -rf $F/$n; mkdir -p $F/$n; git -C /home/claude/hcompany archive $c next-app | tar -x -C $F/$n --strip-components=1; cp -al $NM $F/$n/node_modules
  cd $F/$n; date -u +%FT%TZ > $E/logs/build-$n.start; env -u API_ORIGIN NEXT_TELEMETRY_DISABLED=1 npx next build > $E/logs/build-$n.log 2>&1; rc=$?; date -u +%FT%TZ > $E/logs/build-$n.end; echo "$n $c rc=$rc"
done < $C/camp.list
echo FINI
