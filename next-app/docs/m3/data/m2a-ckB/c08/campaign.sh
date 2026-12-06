#!/bin/bash
# campaign.sh : enchaîne les phases A, B et C (serveurs neufs pour chaque phase), empreintes avant/après, analyses. Aucune mesure en parallèle.
E=/home/claude/ckB-exp; C=/home/claude/hcompany/next-app/docs/m3/data/m2a-ckB/c08
cd $C; ./fp.sh avant
for P in A B C; do
  setsid ./start.sh $P > /dev/null 2>&1 & sleep 30
  ./run.sh $P
  pkill -f "next start"; pkill -f next-server; sleep 5
  ./fp.sh apres$P
  (cd $E && node $C/an.mjs $P > data/an-$P.txt 2>&1)
done
date -u +%FT%TZ > $E/data/CAMPAIGN_DONE
