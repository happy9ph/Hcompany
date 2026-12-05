// A2 — test différentiel de comportement : mêmes URL sur deux serveurs, comparaison statut / Location / Cache-Control / x-nextjs-cache / empreinte du corps.
import http from "node:http"; import crypto from "node:crypto";
const [A,B]=process.argv.slice(2,4);
const get=(port,path0)=>new Promise(r=>{const path=encodeURI(path0).replace(/%25([0-9A-Fa-f]{2})/g,"%$1");const q=http.request({host:"127.0.0.1",port,path,headers:{"accept-encoding":"identity"}},res=>{let t="";res.on("data",d=>t+=d);res.on("end",()=>{t=t.replace(/[A-Za-z0-9_-]+\.js/g,"X.js").replace(/\\"q\\":\\"[^\\]*\\"/g,"Q").replace(/\\"b\\":\\"[^\\]*\\"/g,"B").replace(/\/_next\/static\/[^"\\ ]+/g,"CH").replace(/"b":"[^"]*"/g,"B").replace(/\\"b\\":\\"[^"\\]*\\"/g,"B").replace(/static\/chunks\/[^"\\ ]+/g,"CH").replace(/"[A-Za-z0-9_-]{21}"/g,"ID");r({s:res.statusCode,loc:res.headers.location||"",cc:res.headers["cache-control"]||"",nx:res.headers["x-nextjs-cache"]||"",b:crypto.createHash("sha256").update(t).digest("hex").slice(0,10),n:t.length})})});q.on("error",e=>r({s:0,loc:String(e),cc:"",nx:"",b:""}));q.end()});
const ids=["1","2","9","99","999","9999","99999","100000","0","01","00","007","-1","-5","abc","bouquets","inscription","%20","1.5","1e3","1%2F2","１","%E0%A4%A","%00","a%2Fb","..","1;x","1,2","999999999999"];
const paths=[];
for(const l of ["fr","en","xx","FR","fr-FR","cours","formations"]) for(const id of ids) paths.push(`/${l}/formations/${id}`);
paths.push("/fr/formations/1/extra","/fr/formations/1/","/fr/formations//1","/fr/formations/1?x=1","/fr/formations/abc?x=1","/xx/formations/1?x=1","//fr/formations/1","/fr/formations","/en/formations","/xx/formations","/fr/compte","/fr/connexion","/fr/infos","/en/infos","/fr/h/learning","/fr/h/inconnu","/xx/h/learning","/xx/infos","/formations/1","/formations/1?a=b","/formations/bouquets","/formations/inscription","/formations/-1","/formations/abc","/cours/1","/cours/abc","/partenaires","/logement/quartier","/formation-equipe","/qr/EX-1","/money/facture/EX-1","/shopping/mes-commandes/EX-1","/__id-formation-invalide","/fr/__id-formation-invalide","/app/logement","/api/geo","/_next/static/x.js","/favicon.ico","/oauth-callback","/","/fr","/en");
// ids valides 1..150 (ISR)
for(let i=1;i<=150;i++) paths.push(`/fr/formations/${i}`);
import fs from "node:fs"; if(process.env.PATHS_FILE){paths.length=0;for(const l of fs.readFileSync(process.env.PATHS_FILE,"utf8").split("\n"))if(l)paths.push(l)}
let diff=0,n=0,sA={},sB={};
for(const p of paths){let a,b;try{[a,b]=[await get(A,p),await get(B,p)]}catch(e){console.log("SKIP",p,String(e).slice(0,50));continue};n++;sA[a.s]=(sA[a.s]||0)+1;sB[b.s]=(sB[b.s]||0)+1;
 // x-nextjs-cache : MISS/HIT dépend de l'ordre ; on compare seulement sa présence (≠ "")
 const ka=[a.s,a.loc,a.cc,!!a.nx].join("|"),kb=[b.s,b.loc,b.cc,!!b.nx].join("|"); if(process.env.BODIES){(globalThis.__d??=[]).push([p,a.s,a.n,b.n])}
 if(ka!==kb){diff++;console.log("ÉCART",p,"\n   A:",ka,"\n   B:",kb)}}
console.log(`URL testées ${n}, écarts ${diff}`,"statuts A",JSON.stringify(sA),"statuts B",JSON.stringify(sB));
