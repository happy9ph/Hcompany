#!/bin/bash
# runcamp.sh <A|B> : campagne (5 tours, 20 et 100 connexions, 3000 requêtes/point) ; client épinglé sur le CPU 1
E=/tmp/claude-0/-home-claude/ea8487d4-456d-5e7b-9e32-a4308c221199/scratchpad/b1/exp; cd $E; P=$1
if [ "$P" = A ]; then RT="/infos,/h/learning,/formations,/formations/1,/connexion,/compte"; else RT="/money/facture/EX-1,/shopping/mes-commandes/EX-1,/qr/EX-1"; fi
date -u +%FT%TZ > data/corr3/start-$P.txt
SERVERS="$(cat data/corr3/servers-$P.json)" ROUTES="$RT" ROUNDS=5 CONCS=20,100 OUT=data/corr3/camp3-$P.json taskset -c 1 node bench2.mjs > data/corr3/camp3-$P.log 2>&1
date -u +%FT%TZ > data/corr3/end-$P.txt
