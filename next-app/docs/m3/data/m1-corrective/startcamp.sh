#!/bin/bash
# startcamp.sh <A|B> : démarre 9 serveurs `next start` épinglés sur le CPU 0 (A : REFS+M1+CORR ; B : REFD+M1+CORR), écrit data/corr/servers-<phase>.json (pids réels)
E=/tmp/claude-0/-home-claude/ea8487d4-456d-5e7b-9e32-a4308c221199/scratchpad/b1/exp
P=$1; mkdir -p $E/data/corr $E/logs
if [ "$P" = A ]; then R=REFS; else R=REFD; fi
# ordre d'entrée mélangé entre familles pour que les trois familles soient alternées
LIST="${R}_a M1_a CORR_a ${R}_b M1_b CORR_b ${R}_c M1_c CORR_c"
i=0; J="["; sep=""
for n in $LIST; do cd $E/camp/$n; lang=true; case $n in REF*) lang=false;; esac
  NEXT_TELEMETRY_DISABLED=1 taskset -c 0 ./node_modules/.bin/next start -p $((4800+i)) > $E/logs/camp-srv-$P-$n.log 2>&1 &
  J="$J$sep{\"name\":\"$n\",\"url\":\"http://127.0.0.1:$((4800+i))\",\"pid\":$!,\"lang\":$lang}"; sep=","; i=$((i+1))
done
echo "$J]" > $E/data/corr/servers-$P.json
wait
