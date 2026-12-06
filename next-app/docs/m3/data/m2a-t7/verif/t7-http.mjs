// T7 : routes exclues, 404, layouts (lang) — GET uniquement, serveur next start sans API_ORIGIN
const B = process.env.BASE; let ok = 0, ko = 0;
const get = async (p, h = {}) => { const r = await fetch(B + p, { redirect: "manual", headers: h }); const t = r.status === 200 ? await r.text() : ""; return { s: r.status, loc: r.headers.get("location"), cc: r.headers.get("cache-control"), sc: r.headers.get("set-cookie"), lang: (t.match(/<html[^>]*lang="([^"]+)"/) || [])[1] }; };
const chk = (name, cond, info) => { cond ? ok++ : ko++; console.log(`${cond ? "OK  " : "ÉCHEC"} ${name} — ${JSON.stringify(info)}`); };
const excluded = ["/demande-partenariat?t=a%2Fb", "/connexion-qr?code=X", "/scanner", "/verifier?token=a+b", "/mot-de-passe-oublie", "/nouveau-mot-de-passe?token=x", "/", "/partenaires/h-learning", "/app/money", "/app/factures", "/money", "/services/inconnu", "/partenaires/inconnu", "/oauth-callback", "/qr/ABC123"];
for (const p of excluded) { const r = await get(p, { "accept-language": "en" }); chk(`exclue ${p} : aucune redirection de langue`, r.s !== 307 || !/^\/(fr|en)(\/|$)/.test(r.loc || ""), r); }
for (const p of ["/fr", "/en"]) { const r = await get(p); chk(`D-02 ${p} inchangée (pas de 307 ajouté par M2-A)`, r.s !== 307, r); }
const nf = ["/fr/demande-partenariat", "/en/verifier", "/fr/scanner", "/fr/app/money", "/en/app/factures", "/fr/services/inconnu", "/en/partenaires/h-learning", "/fr/dashboard/x", "/en/app/x", "/FR/conditions", "/En/app", "/xx/bienvenue", "/fr/services", "/en/admin/y"];
for (const p of nf) { const r = await get(p); chk(`404 ${p}`, r.s === 404, r); }
const migr = ["/interpretation", "/confidentialite", "/conditions", "/creer-un-compte", "/bienvenue", "/partenaires/u-study", "/services/design", "/partenaires/lukondo", "/app", "/dashboard", "/settings", "/admin", "/agent"];
for (const p of migr) for (const l of ["fr", "en"]) { const r = await get(`/${l}${p}`); chk(`layout /${l}${p} : 200, <html lang="${l}">, sans cookie`, r.s === 200 && r.lang === l && !r.sc, r); }
for (const [al, cookie, exp] of [["en", "", "/en/conditions"], ["fr", "", "/fr/conditions"], ["de", "", "/fr/conditions"], ["fr", "hc_lang=en", "/en/conditions"]]) { const r = await get("/conditions", { "accept-language": al, cookie }); chk(`307 /conditions (AL=${al} cookie=${cookie || "-"}) → ${exp}, no-store, sans cookie`, r.s === 307 && r.loc === exp && /no-store/.test(r.cc) && !r.sc, r); }
console.log(`\n${ok} OK, ${ko} en échec`);
