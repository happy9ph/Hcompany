#!/bin/bash
# start.sh <A|B> : 15 serveurs `next start` épinglés sur le CPU 0 (A : REFS+BASE+T1 ; B : REFD+BASE+T1) ; écrit data/servers-<phase>.json (pids réels)
E=/tmp/claude-0/-home-claude/ea8487d4-456d-5e7b-9e32-a4308c221199/scratchpad/m2a/exp
P=$1; mkdir -p $E/data $E/logs
if [ "$P" = A ]; then R=REFS; else R=REFD; fi
LIST=""; for x in a b c d e; do LIST="$LIST T1_$x ${R}_$x BASE_$x"; done
i=0; J="["; sep=""
for n in $LIST; do cd $E/camp/$n
  case $n in REF*) pil='""'; nw='""';; BASE*) pil='"/fr"'; nw='""';; T1*) pil='"/fr"'; nw='"/fr"';; esac
  NEXT_TELEMETRY_DISABLED=1 taskset -c 0 ./node_modules/.bin/next start -p $((4900+i)) > $E/logs/srv-$P-$n.log 2>&1 &
  J="$J$sep{\"name\":\"$n\",\"url\":\"http://127.0.0.1:$((4900+i))\",\"pid\":$!,\"pfx\":{\"pilot\":$pil,\"new\":$nw}}"; sep=","; i=$((i+1))
done
echo "$J]" > $E/data/servers-$P.json
wait
