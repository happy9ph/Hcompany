#!/bin/bash
# start.sh <A|B|C> : serveurs `next start` épinglés sur le CPU 0. A : REFS+BASE+T3 (15) ; B : REFD+BASE+T3 (15) ; C : BASE+T3 (10). Écrit data/servers-<phase>.json (pids réels).
E=/home/claude/ckA-exp
P=$1; mkdir -p $E/data $E/logs
LIST=""; for x in a b c d e; do case $P in A) LIST="$LIST T3_$x REFS_$x BASE_$x";; B) LIST="$LIST T3_$x REFD_$x BASE_$x";; C) LIST="$LIST T3_$x BASE_$x";; esac; done
i=0; J="["; sep=""
for n in $LIST; do cd $E/camp/$n
  case $n in REF*) pil='""'; nw='""';; BASE*) pil='"/fr"'; nw='""';; T3*) pil='"/fr"'; nw='"/fr"';; esac
  NEXT_TELEMETRY_DISABLED=1 taskset -c 0 ./node_modules/.bin/next start -p $((4900+i)) > $E/logs/srv-$P-$n.log 2>&1 &
  J="$J$sep{\"name\":\"$n\",\"url\":\"http://127.0.0.1:$((4900+i))\",\"pid\":$!,\"pfx\":{\"pilot\":$pil,\"new\":$nw}}"; sep=","; i=$((i+1))
done
echo "$J]" > $E/data/servers-$P.json
wait
