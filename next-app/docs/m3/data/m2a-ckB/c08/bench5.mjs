// C-08 / M2-A point de contrôle B — dérivé de bench3.mjs (via bench4.mjs, point A) (M2-A T1) : client, méthode, mesures et sortie IDENTIQUES ; seule la liste des routes change.
// Groupe « new » : route du lot M2-A, préfixée /fr seulement pour les serveurs qui la portent (pfx.new) ; BASE la sert sans préfixe (état avant M2-A).
// SERVERS='[{"name":"REFS","url":"http://127.0.0.1:4100","pid":1,"lang":false},{"name":"M","url":"...","pid":2,"lang":true}]'
// Routes : chemins "pilotes" (préfixés /fr pour lang:true), P3/neutre (identiques). ROUTES=liste de libellés (défaut : tous)
import http from "node:http"; import fs from "node:fs"; import os from "node:os"; import crypto from "node:crypto"; import { execSync } from "node:child_process";
const OUT=process.env.OUT, ROUNDS=Number(process.env.ROUNDS||3), TOTAL=Number(process.env.TOTAL||3000), CONCS=(process.env.CONCS||"20,100").split(",").map(Number);
const SERVERS=JSON.parse(process.env.SERVERS); const ONLY=process.env.ROUTES?process.env.ROUTES.split(","):null;
// [libellé, groupe, chemin] ; groupe : pilot (préfixé /fr pour les serveurs qui le portent), new (route M2-A : /fr seulement pour le build M2-A), plain (jamais préfixé)
const ALL=[["/infos","pilot","/infos"],["/h/learning","pilot","/h/learning"],["/formations","pilot","/formations"],["/formations/1","pilot","/formations/1"],["/connexion","pilot","/connexion"],["/compte","pilot","/compte"],["/interpretation","new","/interpretation"],["/confidentialite","new","/confidentialite"],["/conditions","new","/conditions"],["/creer-un-compte","new","/creer-un-compte"],["/bienvenue","new","/bienvenue"],["/partenaires/u-study","new","/partenaires/u-study"],["/services/design","new","/services/design"],["/partenaires/lukondo","new","/partenaires/lukondo"],["/app","new","/app"],["/dashboard","new","/dashboard"],["/settings","new","/settings"],["/admin","new","/admin"],["/agent","new","/agent"],["/money/facture/EX-1","plain","/money/facture/EX-1"],["/shopping/mes-commandes/EX-1","plain","/shopping/mes-commandes/EX-1"],["/qr/EX-1","plain","/qr/EX-1"]];
const ROUTES=ALL.filter(r=>!ONLY||ONLY.includes(r[0]));
const readCpu=pid=>{try{const f=fs.readFileSync(`/proc/${pid}/stat`,"utf8").split(") ")[1].split(" ");return (Number(f[11])+Number(f[12]))/100}catch{return null}};
const agents={};const agent=(b,c)=>(agents[b+c]||=new http.Agent({keepAlive:true,maxSockets:c,maxFreeSockets:c}));
const one=(base,path,conc)=>new Promise(res=>{const u=new URL(base),t0=performance.now();const rq=http.request({host:u.hostname,port:u.port,path,agent:agent(base,conc),headers:{accept:"*/*","accept-encoding":process.env.ENC||"gzip, deflate","user-agent":"b1-inv"}},r=>{r.on("data",()=>{});r.on("end",()=>res({ms:performance.now()-t0,st:r.statusCode}));r.on("error",()=>res({ms:0,st:0}))});rq.on("error",()=>res({ms:0,st:0}));rq.end()});
async function load(s,path,total,conc){const lat=[];let i=0,err=0,bad=0;const c0=process.cpuUsage(),p0=readCpu(s.pid),t0=performance.now();
 const w=async()=>{while(i++<total){const r=await one(s.url,path,conc);lat.push(r.ms);if(!r.st)err++;else if(r.st!==200)bad++}};await Promise.all(Array.from({length:conc},w));
 const el=(performance.now()-t0)/1000,c1=process.cpuUsage(),p1=readCpu(s.pid);lat.sort((a,b)=>a-b);const q=p=>+lat[Math.min(lat.length-1,Math.floor(lat.length*p))].toFixed(2);
 return{reqPerSec:+(lat.length/el).toFixed(1),p50:q(.5),p95:q(.95),p99:q(.99),err,non200:bad,client_cpu_pct:+(((c1.user-c0.user+c1.system-c0.system)/1e6/el)*100).toFixed(1),server_cpu_pct:p0!=null&&p1!=null?+(((p1-p0)/el)*100).toFixed(1):null,server_cpu_ms_per_req:p0!=null&&p1!=null?+(((p1-p0)*1000)/lat.length).toFixed(3):null}}
const pathFor=(s,r)=>{const g=r[1];if(g==="plain")return r[2];const p=(g==="newen"?(s.pfx.new?"/en":""):(s.pfx[g]||""));return p+r[2]};
const meta={node:process.version,start:new Date().toISOString(),SERVERS,TOTAL,ROUNDS,CONCS,routes:ROUTES.map(r=>r[0]+" → "+r[1]),harness_sha256:crypto.createHash("sha256").update(fs.readFileSync(new URL(import.meta.url))).digest("hex"),taskset:execSync(`taskset -cp ${process.pid}`).toString().trim()};
const raw=[];const save=()=>fs.writeFileSync(OUT,JSON.stringify({meta,raw},null,1));
for(const r of ROUTES)for(const s of SERVERS){const p=pathFor(s,r);for(let i=0;i<30;i++){const x=await one(s.url,p,1);if(i===0&&x.st!==200){console.error("ABANDON",s.name,p,x.st);process.exit(3)}}await load(s,p,300,10)}
for(let round=1;round<=ROUNDS;round++){const k=(round-1)%SERVERS.length,order=[...SERVERS.slice(k),...SERVERS.slice(0,k)];
 for(const conc of CONCS)for(const r of ROUTES)for(const s of order){const p=pathFor(s,r);const x=await load(s,p,TOTAL,conc);raw.push({round,conc,label:r[0],server:s.name,path:p,total:TOTAL,...x});
  console.log(`t${round} c=${conc} ${r[0]} ${s.name} ${x.reqPerSec} rps p95 ${x.p95} err ${x.err}/${x.non200} srvcpu ${x.server_cpu_pct}% ms/req ${x.server_cpu_ms_per_req}`);save()}}
meta.end=new Date().toISOString();save();console.log("terminé");
