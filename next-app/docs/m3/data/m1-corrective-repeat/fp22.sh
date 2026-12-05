#!/bin/bash
# Empreintes des builds de la mission corrective : fp2.sh <avant|apres>  ->  data/corr2/fp-<arg>.jsonl   (liste : $E/camp2.list : "nom commit")
E=/tmp/claude-0/-home-claude/ea8487d4-456d-5e7b-9e32-a4308c221199/scratchpad/b1/exp
mkdir -p $E/data/corr2; out=$E/data/corr2/fp-$1.jsonl; : > $out
while read n c; do d=$E/camp2/$n
  src=$(cd $d && find src public next.config.mjs package.json package-lock.json jsconfig.json postcss.config.mjs -type f 2>/dev/null | sort | xargs sha256sum | sha256sum | cut -c1-16)
  nx=$(cd $d/.next && find server static -type f | sort | xargs sha256sum | sha256sum | cut -c1-16); nf=$(cd $d/.next && find server static -type f | wc -l)
  echo "{\"build\":\"$n\",\"commit\":\"$c\",\"build_id\":\"$(cat $d/.next/BUILD_ID)\",\"src_sha256_16\":\"$src\",\"next_sha256_16\":\"$nx\",\"next_files\":$nf,\"build_start\":\"$(cat $E/logs/camp2-build-$n.start)\",\"build_end\":\"$(cat $E/logs/camp2-build-$n.end)\",\"node\":\"$(node -v)\",\"next\":\"$(cd $d && node -p "require('next/package.json').version")\",\"measured_at\":\"$(date -u +%FT%TZ)\"}" >> $out
done < $E/camp2.list
