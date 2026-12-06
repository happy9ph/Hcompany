#!/bin/bash
# run.sh <A|B|C> : campagne (5 tours, 20 et 100 connexions, 3000 requêtes/point) ; client épinglé sur le CPU 1
E=/home/claude/ckA-exp; C=/home/claude/hcompany/next-app/docs/m3/data/m2a-ckA/c08; cd $E; P=$1
case $P in A) RT="/infos,/h/learning,/formations,/formations/1,/connexion,/compte,/interpretation";; B) RT="/money/facture/EX-1,/shopping/mes-commandes/EX-1,/qr/EX-1";;
  C) RT="/confidentialite,/conditions,/creer-un-compte,/bienvenue,/partenaires/u-study,/services/design,/partenaires/lukondo";; esac
date -u +%FT%TZ > data/start-$P.txt
SERVERS="$(cat data/servers-$P.json)" ROUTES="$RT" ROUNDS=5 CONCS=20,100 OUT=data/camp-$P.json taskset -c 1 node $C/bench4.mjs > data/camp-$P.log 2>&1
date -u +%FT%TZ > data/end-$P.txt
