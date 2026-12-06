#!/bin/bash
# fp.sh <avant|apresA|apresB|apresC> : empreintes des 20 builds -> data/fp-<arg>.jsonl (identique à m2a-t1/c08/fp.sh)
E=/home/claude/ckB-exp; C=/home/claude/hcompany/next-app/docs/m3/data/m2a-ckB/c08
mkdir -p $E/data; out=$E/data/fp-$1.jsonl; : > $out
while read n c; do d=$E/camp/$n
  src=$(cd $d && find src public next.config.mjs package.json package-lock.json jsconfig.json postcss.config.mjs -type f 2>/dev/null | sort | xargs sha256sum | sha256sum | cut -c1-16)
  nx=$(cd $d/.next && find server static -type f | sort | xargs sha256sum | sha256sum | cut -c1-16); nf=$(cd $d/.next && find server static -type f | wc -l)
  echo "{\"build\":\"$n\",\"commit\":\"$c\",\"build_id\":\"$(cat $d/.next/BUILD_ID)\",\"src_sha256_16\":\"$src\",\"next_sha256_16\":\"$nx\",\"next_files\":$nf,\"build_start\":\"$(cat $E/logs/build-$n.start)\",\"build_end\":\"$(cat $E/logs/build-$n.end)\",\"node\":\"$(node -v)\",\"next\":\"$(cd $d && node -p "require('next/package.json').version")\"}" >> $out
done < $C/camp.list
