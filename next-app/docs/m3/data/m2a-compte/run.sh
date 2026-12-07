#!/bin/bash
# 10 tours, 20 et 100 connexions, 3000 requêtes/point ; /compte (point suspect) et /connexion (témoin : page SSG voisine, même groupe (port)). Client bench4.mjs inchangé, CPU 1.
X=/home/claude/compte-exp; C=/home/claude/hcompany/next-app/docs/m3/data/m2a-ckA/c08; cd $X
date -u +%FT%TZ > data/start.txt
SERVERS="$(cat data/servers.json)" ROUTES="/compte,/connexion" ROUNDS=10 CONCS=20,100 OUT=data/camp.json taskset -c 1 node $C/bench4.mjs > data/camp.log 2>&1
date -u +%FT%TZ > data/end.txt
