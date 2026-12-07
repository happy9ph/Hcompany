// Synthèse C3 (5 instances) : résultats individuels par instance, dépassements par build, dispersion, comparaison C1/C2. Sortie : data/corr3/synthese-C3.json + texte.
import fs from "node:fs";
const med=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2};
const L=(p)=>JSON.parse(fs.readFileSync(p)).raw;
const cfg=[{P:"A",ref:"REFS",files:{C1:"data/corr/camp-A.json",C2:"data/corr2/camp2-A.json",C3:"data/corr3/camp3-A.json"}},{P:"B",ref:"REFD",files:{C1:"data/corr/camp-B.json",C2:"data/corr2/camp2-B.json",C3:"data/corr3/camp3-B.json"}}];
const bad=(t,p)=>t<90||p>125, out={points:[],perInstance:{},buildBreaches:{},cross:{},C1C2:{},dispersion:{}};
const val=(raw,s,c,l,k)=>med(raw.filter(r=>r.server===s&&r.conc===c&&r.label===l).map(r=>r[k]));
for(const {P,ref,files} of cfg){
  const R={C1:L(files.C1),C2:L(files.C2),C3:L(files.C3)}; const IDS={C1:"abc",C2:"abc",C3:"abcde"};
  const labels=[...new Set(R.C3.map(r=>r.label))], concs=[...new Set(R.C3.map(r=>r.conc))];
  const inst=(C,b)=>[...IDS[C]].map(x=>`${b}_${x}`);
  const build=(C,b,c,l,k)=>med(inst(C,b).map(s=>val(R[C],s,c,l,k)));
  for(const v of ["M1","CORR"]){
    // résultats par point (médiane des instances) pour C1, C2, C3
    for(const c of concs)for(const l of labels){const row={phase:P,variant:v,conc:c,label:l};
      for(const C of ["C1","C2","C3"]){row[C]={tp:+(build(C,v,c,l,"reqPerSec")/build(C,ref,c,l,"reqPerSec")*100).toFixed(1),p95:+(build(C,v,c,l,"p95")/build(C,ref,c,l,"p95")*100).toFixed(1)};row[C].bad=bad(row[C].tp,row[C].p95)}
      out.points.push(row)}
    // par instance (C3) : ratio contre la MÉDIANE des 5 instances de référence
    for(const x of IDS.C3){const s=`${v}_${x}`;let n=0;const rows=[];for(const c of concs)for(const l of labels){const tp=val(R.C3,s,c,l,"reqPerSec")/build("C3",ref,c,l,"reqPerSec")*100,p=val(R.C3,s,c,l,"p95")/build("C3",ref,c,l,"p95")*100;const b=bad(tp,p);if(b)n++;rows.push({c,l,tp:+tp.toFixed(1),p95:+p.toFixed(1),bad:b})}
      out.perInstance[`${P}:${s}`]={breaches:n,rows};}
    // croisement 25 couples
    const m=[];for(const a of inst("C3",v))for(const b of inst("C3",ref)){let n=0;for(const c of concs)for(const l of labels){const tp=val(R.C3,a,c,l,"reqPerSec")/val(R.C3,b,c,l,"reqPerSec")*100,p=val(R.C3,a,c,l,"p95")/val(R.C3,b,c,l,"p95")*100;if(bad(tp,p))n++}m.push(n)}
    out.cross[`${P}:${v}`]=m;
  }
  for(const b of [ref,"M1","CORR"]){const sp=[],spp=[];for(const c of concs)for(const l of labels){const v=inst("C3",b).map(s=>val(R.C3,s,c,l,"reqPerSec"));sp.push((Math.max(...v)-Math.min(...v))/med(v)*100);const w=inst("C3",b).map(s=>val(R.C3,s,c,l,"p95"));spp.push((Math.max(...w)-Math.min(...w))/med(w)*100)}
    out.dispersion[`${P}:${b}`]={tp_moy:+(sp.reduce((a,x)=>a+x)/sp.length).toFixed(1),tp_max:+Math.max(...sp).toFixed(1),p95_moy:+(spp.reduce((a,x)=>a+x)/spp.length).toFixed(1),p95_max:+Math.max(...spp).toFixed(1)}}
}
for(const v of ["M1","CORR"]){out.C1C2[v]={};for(const C of ["C1","C2","C3"])out.C1C2[v][C]=out.points.filter(p=>p.variant===v&&p[C].bad).length}
// dépassements par build (instance) agrégés
for(const v of ["M1","CORR"]){out.buildBreaches[v]=["A","B"].flatMap(P=>"abcde".split("").map(x=>0)).length&&"abcde".split("").map(x=>(out.perInstance[`A:${v}_${x}`].breaches+out.perInstance[`B:${v}_${x}`].breaches))}
fs.writeFileSync("data/corr3/synthese-C3.json",JSON.stringify(out,null,1));
console.log("Dépassements par point (médiane des instances), sur 18 :",JSON.stringify(out.C1C2));
console.log("Dépassements par instance (A+B, contre la médiane des 5 instances de référence), 5 instances :",JSON.stringify(out.buildBreaches));
console.log("Croisement 25 couples :");for(const k in out.cross)console.log(" ",k,JSON.stringify(out.cross[k]));
console.log("Dispersion C3 :",JSON.stringify(out.dispersion));
for(const p of out.points)if(p.variant==="CORR"||p.variant==="M1")console.log(`${p.variant.padEnd(4)} ${p.phase} c=${String(p.conc).padEnd(3)} ${p.label.padEnd(30)} C1 ${p.C1.tp}/${p.C1.p95}${p.C1.bad?"✗":""}  C2 ${p.C2.tp}/${p.C2.p95}${p.C2.bad?"✗":""}  C3 ${p.C3.tp}/${p.C3.p95}${p.C3.bad?"✗":""}`);
