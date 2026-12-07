// Analyse C-08 de la mission corrective : an6.mjs <A|B>. Valeur par instance = médiane des tours ; valeur de build = médiane des 5 instances.
import fs from "node:fs";
const P=process.argv[2]; const {raw,meta}=JSON.parse(fs.readFileSync(`data/corr3/camp3-${P}.json`));
const REF=P==="A"?"REFS":"REFD", VARS=["M1","CORR"], I=b=>["a","b","c","d","e"].map(x=>`${b}_${x}`);
const med=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2};
const labels=[...new Set(raw.map(r=>r.label))], concs=[...new Set(raw.map(r=>r.conc))];
const val=(s,c,l,k)=>med(raw.filter(r=>r.server===s&&r.conc===c&&r.label===l).map(r=>r[k]));
const build=(b,c,l,k)=>med(I(b).map(s=>val(s,c,l,k)));
const out={phase:P,ref:REF,rounds:Math.max(...raw.map(r=>r.round)),points:raw.length,errors:raw.reduce((a,r)=>a+r.err+r.non200,0),c08:{},cross:{},dispersion:{},cpu_ms_req:{}};
console.log(`== Phase ${P} : ${raw.length} points, ${out.rounds} tours, erreurs ${out.errors}`);
for(const v of VARS){let br=0;const rows=[];for(const c of concs)for(const l of labels){const tp=build(v,c,l,"reqPerSec")/build(REF,c,l,"reqPerSec")*100,lp=build(v,c,l,"p95")/build(REF,c,l,"p95")*100;const bad=tp<90||lp>125;if(bad)br++;rows.push({c,l,tp:+tp.toFixed(1),p95:+lp.toFixed(1),bad})}
 out.c08[v]={breaches:br,of:rows.length,rows};console.log(`\n${v} vs ${REF} (médiane des 5 instances) : ${br}/${rows.length} dépassements`);for(const r of rows)console.log("  ",`c=${r.c} ${r.l}`.padEnd(32),`débit ${r.tp}%  p95 ${r.p95}%`,r.bad?"✗":"")}
for(const v of VARS){const m=[];for(const a of I(v))for(const b of I(REF)){let br=0;for(const c of concs)for(const l of labels){const tp=val(a,c,l,"reqPerSec")/val(b,c,l,"reqPerSec")*100,lp=val(a,c,l,"p95")/val(b,c,l,"p95")*100;if(tp<90||lp>125)br++}m.push(br)}out.cross[v]=m}
console.log("\n== croisement 25 couples (instance variante × instance référence) : dépassements",JSON.stringify(out.cross));
const sp=[];for(const b of [REF,...VARS])for(const c of concs)for(const l of labels){const v=I(b).map(s=>val(s,c,l,"reqPerSec"));sp.push((Math.max(...v)-Math.min(...v))/med(v)*100)}
out.dispersion={moy:+(sp.reduce((a,b)=>a+b)/sp.length).toFixed(1),max:+Math.max(...sp).toFixed(1)};console.log("dispersion entre instances (max-min/médiane du débit) :",out.dispersion);
for(const b of [REF,...VARS]){out.cpu_ms_req[b]=I(b).map(s=>+(raw.filter(r=>r.server===s).reduce((a,r)=>a+r.server_cpu_ms_per_req,0)/raw.filter(r=>r.server===s).length).toFixed(3))}
console.log("ms CPU/req par instance :",JSON.stringify(out.cpu_ms_req));
fs.writeFileSync(`data/corr3/analyse-${P}.json`,JSON.stringify(out,null,1));
