#!/bin/bash
# Investigation /compte (sans correctif) : 15 serveurs `next start` sur le CPU 0, builds DÉJÀ mesurés en campagne (aucun rebuild) :
# BASE_a..e et T3_a..e (point de contrôle A, a4493cd), T1_a..e (campagne C2, 2d24542). Écrit data/servers.json.
X=/home/claude/compte-exp; A=/home/claude/ckA-exp/camp; T=/home/claude/m2a-exp/camp
i=0; J="["; sep=""
for x in a b c d e; do for n in BASE_$x T1_$x T3_$x; do case $n in T1*) d=$T/$n;; *) d=$A/$n;; esac; cd $d
  NEXT_TELEMETRY_DISABLED=1 taskset -c 0 ./node_modules/.bin/next start -p $((5100+i)) > $X/logs/srv-$n.log 2>&1 &
  J="$J$sep{\"name\":\"$n\",\"url\":\"http://127.0.0.1:$((5100+i))\",\"pid\":$!,\"pfx\":{\"pilot\":\"/fr\",\"new\":\"/fr\"}}"; sep=","; i=$((i+1)); done; done
echo "$J]" > $X/data/servers.json
wait
