"use client";
// Page /bienvenue (onboarding), décembre 2026 : même cadre que /connexion (bleu ardoise, sombre graphite + ambre, photos
// réelles), pictogrammes sobres à la place des anciennes tuiles colorées, aucun emoji. Même contrat que la page du port
// (Onboarding.jsx, inchangée) : POST onboarding avec les mêmes champs, suggestions affichées à la fin. Nouveauté : le prénom
// et nom sont demandés à la première étape (un compte créé par code e-mail n'en a pas) et enregistrés via PATCH /auth/me.
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, Building2, Bus, Check, FileText, GraduationCap, Handshake, Home, Languages, Loader2, Mountain,
  Package, ShoppingBag, Sparkles, User, UtensilsCrossed, Wallet,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "@/port/router.jsx";
import { api } from "@/port/lib/api.js";
import { useUser } from "@/port/context/Usercontext.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { homeFor } from "@/port/lib/home.js";
import { CITY_COORDS } from "@/port/lib/cities.js";
import AuthFrame, { Kicker, EASE } from "./AuthFrame.jsx";

const SERVICES = [
  ["money", Wallet, "H-Money", "H-Money", "Envoyer, demander, changer", "Send, request, exchange"],
  ["invoice", FileText, "Facture", "Invoice", "Se faire payer en mobile money", "Get paid by mobile money"],
  ["restaurant", UtensilsCrossed, "H-Food", "H-Food", "Réserver une table, commander", "Book a table, order food"],
  ["shopping", ShoppingBag, "H-Shopping", "H-Shopping", "Boutiques livrées chez vous", "Shops delivered to you"],
  ["colis", Package, "H-Colis", "H-Parcels", "Colis suivis en direct", "Parcels tracked live"],
  ["transport", Bus, "H-Transport", "H-Transport", "Bus et sièges réservés", "Buses and booked seats"],
  ["logement", Home, "H-Logement", "H-Stays", "Maisons et appartements", "Homes and apartments"],
  ["tourisme", Mountain, "H-Tourisme", "H-Tourism", "Excursions et expériences", "Tours and experiences"],
  ["learning", GraduationCap, "H-Learning", "H-Learning", "Formations vidéo et en salle", "Video and classroom courses"],
  ["translate", Languages, "H-Translate", "H-Translate", "Interprètes à la demande", "Interpreters on demand"],
];
const COUNTRIES = [["ZM", "Zambie", "Zambia", "+260"], ["CD", "RD Congo", "DR Congo", "+243"], ["ZA", "Afrique du Sud", "South Africa", "+27"], ["ZW", "Zimbabwe", "Zimbabwe", "+263"], ["TZ", "Tanzanie", "Tanzania", "+255"], ["KE", "Kenya", "Kenya", "+254"], ["AO", "Angola", "Angola", "+244"], ["FR", "France", "France", "+33"], ["XX", "Autre", "Other", ""]];
const PURPOSES = [["send_money", "Envoyer ou recevoir de l'argent", "Send or receive money"], ["invoice", "Facturer mes clients", "Invoice my customers"], ["stay", "Trouver ou louer un logement", "Find or rent a stay"], ["travel", "Voyager (bus, colis)", "Travel (bus, parcels)"], ["shop", "Acheter en ligne", "Shop online"], ["learn", "Me former", "Learn"], ["sell", "Vendre ou proposer mes services", "Sell or offer my services"]];
const REFERRALS = [["Recherche en ligne", "Online search"], ["Recommandation", "Recommendation"], ["Réseaux sociaux", "Social media"], ["Autre", "Other"]];

const STEPS = [
  { photo: "market", pos: "70% 50%", fr: ["Bienvenue", "Tout H-Company, dans un seul compte", "Quelques questions, une minute, et votre espace est prêt."], en: ["Welcome", "All of H-Company, in one account", "A few questions, one minute, and your space is ready."],
    pfr: ["Votre espace", "Un compte, tous les services.", "Envoyer de l'argent, facturer, se loger, voyager, acheter, apprendre."], pen: ["Your space", "One account, every service.", "Send money, invoice, find a stay, travel, shop, learn."] },
  { photo: "laptop", pos: "50% 30%", fr: ["Profil", "Qui êtes-vous ?", "Pour adapter les services à votre usage."], en: ["Profile", "Who are you?", "So we can tailor the services to you."],
    pfr: ["Particuliers et commerces", "Pensé pour votre quotidien comme pour votre activité.", ""], pen: ["People and businesses", "Built for your daily life and your business.", ""] },
  { photo: "bus", pos: "50% 38%", fr: ["Localisation", "Où êtes-vous ?", "Pour vous proposer ce qui est disponible près de chez vous."], en: ["Location", "Where are you?", "So we can show what is available near you."],
    pfr: ["Près de chez vous", "Des services locaux, à portée de main.", ""], pen: ["Near you", "Local services, close at hand.", ""] },
  { photo: "kitchen", pos: "50% 50%", fr: ["Services", "Qu'est-ce qui vous intéresse ?", "Choisissez autant de services que vous voulez."], en: ["Services", "What are you interested in?", "Pick as many services as you like."],
    pfr: ["À la carte", "Activez ce qui compte pour vous.", ""], pen: ["Your choice", "Turn on what matters to you.", ""] },
  { photo: "classroom", pos: "40% 40%", fr: ["Objectifs", "Pourquoi venez-vous ?", "Dernière étape, promis."], en: ["Goals", "What brings you here?", "Last step, promised."],
    pfr: ["Vos objectifs", "On vous montre par où commencer.", ""], pen: ["Your goals", "We show you where to start.", ""] },
];
const TOTAL = STEPS.length;

const fieldCls = "h-12 w-full rounded-2xl border border-line bg-surface px-4 text-[15px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink-faint focus:border-coffee focus:ring-4 focus:ring-coffee/15";
const labelCls = "mb-2 block text-sm font-medium text-ink";

function Choice({ on, onClick, children, className = "" }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={`relative flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-medium transition-all ${on ? "bg-ink text-cream shadow-[0_14px_30px_-18px_rgba(17,27,39,0.7)]" : "bg-surface text-ink ring-1 ring-line hover:ring-coffee-light"} ${className}`}>
      {children}
      {on && <Check size={16} aria-hidden="true" className="ml-auto shrink-0" />}
    </button>
  );
}

export default function OnboardingPage() {
  const { lang } = useLanguage();
  const fr = lang !== "en";
  const { withAuth, user } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.redirectTo;
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [a, setA] = useState({ account_type: "", company_name: "", country: "ZM", city: "", dial: "+260", phone: "", language: fr ? "fr" : "en", interests: [], purposes: [], referral_source: "", wants_partner: false });
  const [res, setRes] = useState(null), [saving, setSaving] = useState(false), [err, setErr] = useState("");
  const set = (k, v) => setA((p) => ({ ...p, [k]: v }));
  const toggle = (k, v) => setA((p) => ({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] }));
  const finish = () => navigate(redirectTo && redirectTo !== "/" ? redirectTo : homeFor(user), { state: { justOnboarded: true } });

  useEffect(() => { document.title = fr ? "Bienvenue — H-Company" : "Welcome — H-Company"; }, [fr]);
  useEffect(() => { if (user?.full_name && !name) setName(user.full_name); }, [user?.full_name]); // eslint-disable-line react-hooks/exhaustive-deps

  const valid = useMemo(() => {
    if (step === 0) return name.trim().length >= 2;
    if (step === 1) return a.account_type && (a.account_type !== "business" || a.company_name.trim().length >= 2);
    if (step === 2) return a.country && a.city.trim().length >= 2;
    return true;
  }, [step, a, name]);

  async function saveName() {
    const n = name.trim();
    if (!n || n === user?.full_name) return;
    try { await withAuth((t) => api.auth.updateMe(t, n)); } catch { /* le nom reste modifiable dans le compte */ }
  }

  async function submit() {
    setSaving(true); setErr("");
    const digits = a.phone.replace(/\D/g, "");
    const body = {
      account_type: a.account_type || undefined, company_name: a.account_type === "business" ? a.company_name : undefined, country: a.country === "XX" ? undefined : a.country, city: a.city,
      phone: digits ? `${a.dial}${digits.replace(/^0+/, "")}` : undefined, language: a.language, interests: a.interests, purposes: a.purposes, referral_source: a.referral_source || undefined,
      wants_partner: a.wants_partner || a.purposes.includes("sell"),
    };
    try { setRes(await withAuth((t) => api.onboarding.submit(t, body))); setStep(TOTAL); }
    catch (e) { setErr(e?.message || (fr ? "Enregistrement impossible, réessayez." : "Couldn't save, please retry.")); }
    finally { setSaving(false); }
  }
  function next() {
    if (step === 0) saveName();
    if (step === TOTAL - 1) submit(); else setStep((s) => s + 1);
  }
  const pickCountry = (code) => { const c = COUNTRIES.find((x) => x[0] === code); setA((p) => ({ ...p, country: code, dial: c?.[3] || p.dial })); };

  const done = step >= TOTAL;
  const S = STEPS[Math.min(step, TOTAL - 1)];
  const [kicker, title, lead] = fr ? S.fr : S.en;
  const [pk, pt, pl] = fr ? S.pfr : S.pen;
  const panel = done
    ? { kicker: "Rafiki by H-Company", title: fr ? "Votre espace est prêt." : "Your space is ready.", lead: fr ? "Bon début sur H-Company." : "Enjoy H-Company." }
    : { kicker: pk, title: pt, lead: pl, chips: step === 0 ? SERVICES.slice(0, 5).map(([, Icon, f, e]) => ({ label: fr ? f : e, Icon })) : [] };
  const top = !done && <button type="button" onClick={finish} className="rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors hover:text-ink hover:ring-coffee-light">{fr ? "Passer" : "Skip"}</button>;
  const first = (name.trim() || user?.full_name || "").split(" ")[0];

  return (
    <AuthFrame photo={done ? "falls" : S.photo} photoPos={done ? "50% 55%" : S.pos} panel={panel} top={top} width="max-w-xl">
      {!done && (
        <div className="mb-8">
          <div className="mb-3 flex items-center justify-between text-xs font-medium text-ink-faint">
            <span>{fr ? `Étape ${step + 1} sur ${TOTAL}` : `Step ${step + 1} of ${TOTAL}`}</span>
            <span>{Math.round(((step + 1) / TOTAL) * 100)} %</span>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {Array.from({ length: TOTAL }, (_, i) => (
              <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                <motion.div className="h-full rounded-full bg-coffee" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.45, ease: EASE }} />
              </div>
            ))}
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {!done ? (
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.35, ease: EASE }}>
            <Kicker>{kicker}</Kicker>
            <h1 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-[2.75rem]">{title}</h1>
            <p className="mt-3 text-base leading-relaxed text-ink-soft">{lead}</p>

            {step === 0 && (
              <div className="mt-8 space-y-6">
                <div>
                  <label htmlFor="ob-name" className={labelCls}>{fr ? "Votre nom" : "Your name"}</label>
                  <input id="ob-name" className={fieldCls} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" placeholder={fr ? "Prénom et nom" : "First and last name"} />
                </div>
                <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {SERVICES.slice(0, 6).map(([k, Icon, f, e]) => (
                    <li key={k} className="flex items-center gap-2.5 rounded-2xl bg-surface px-3.5 py-3 text-sm font-medium text-ink ring-1 ring-line">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-latte-soft text-coffee-dark"><Icon size={16} aria-hidden="true" /></span>{fr ? f : e}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {step === 1 && (
              <div className="mt-8 space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Choice on={a.account_type === "individual"} onClick={() => set("account_type", "individual")}><User size={18} aria-hidden="true" />{fr ? "Particulier" : "Individual"}</Choice>
                  <Choice on={a.account_type === "business"} onClick={() => set("account_type", "business")}><Building2 size={18} aria-hidden="true" />{fr ? "Entreprise ou commerce" : "Business or shop"}</Choice>
                </div>
                {a.account_type === "business" && (
                  <div>
                    <label htmlFor="ob-company" className={labelCls}>{fr ? "Nom de l'entreprise" : "Company name"}</label>
                    <input id="ob-company" className={fieldCls} value={a.company_name} maxLength={120} onChange={(e) => set("company_name", e.target.value)} autoFocus />
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="mt-8 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label htmlFor="ob-country" className={labelCls}>{fr ? "Pays" : "Country"}</label>
                    <select id="ob-country" className={fieldCls} value={a.country} onChange={(e) => pickCountry(e.target.value)}>{COUNTRIES.map((c) => <option key={c[0]} value={c[0]}>{fr ? c[1] : c[2]}</option>)}</select></div>
                  <div><label htmlFor="ob-city" className={labelCls}>{fr ? "Ville" : "City"}</label>
                    <input id="ob-city" list="ob-cities" className={fieldCls} value={a.city} onChange={(e) => set("city", e.target.value)} maxLength={80} />
                    <datalist id="ob-cities">{Object.keys(CITY_COORDS).map((c) => <option key={c} value={c} />)}</datalist></div>
                </div>
                <div>
                  <label htmlFor="ob-phone" className={labelCls}>{fr ? "Téléphone (facultatif)" : "Phone (optional)"}</label>
                  <div className="flex gap-2">
                    <input aria-label={fr ? "Indicatif" : "Dial code"} className={`${fieldCls} !w-24`} value={a.dial} onChange={(e) => set("dial", e.target.value.replace(/[^+\d]/g, "").slice(0, 5))} />
                    <input id="ob-phone" type="tel" inputMode="tel" className={fieldCls} value={a.phone} onChange={(e) => set("phone", e.target.value)} maxLength={16} />
                  </div>
                </div>
                <div>
                  <span className={labelCls}>{fr ? "Langue" : "Language"}</span>
                  <div className="grid grid-cols-2 gap-3"><Choice on={a.language === "fr"} onClick={() => set("language", "fr")}>Français</Choice><Choice on={a.language === "en"} onClick={() => set("language", "en")}>English</Choice></div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
                {SERVICES.map(([k, Icon, f, e, df, de]) => {
                  const on = a.interests.includes(k);
                  return (
                    <button type="button" key={k} onClick={() => toggle("interests", k)} aria-pressed={on}
                      className={`flex items-center gap-3 rounded-2xl p-3 text-left transition-all ${on ? "bg-latte-soft ring-2 ring-coffee" : "bg-surface ring-1 ring-line hover:ring-coffee-light"}`}>
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${on ? "bg-coffee text-on-coffee" : "bg-latte-soft text-coffee-dark"}`}><Icon size={18} aria-hidden="true" /></span>
                      <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-ink">{fr ? f : e}</span><span className="block truncate text-xs text-ink-soft">{fr ? df : de}</span></span>
                      {on && <Check size={16} aria-hidden="true" className="shrink-0 text-coffee-dark" />}
                    </button>
                  );
                })}
              </div>
            )}

            {step === 4 && (
              <div className="mt-8 space-y-7">
                <div className="grid gap-2.5 sm:grid-cols-2">{PURPOSES.map(([k, f, e]) => <Choice key={k} on={a.purposes.includes(k)} onClick={() => toggle("purposes", k)}>{fr ? f : e}</Choice>)}</div>
                <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-surface p-4 ring-1 ring-line">
                  <input type="checkbox" className="h-4 w-4 accent-[var(--color-coffee)]" checked={a.wants_partner} onChange={(e) => set("wants_partner", e.target.checked)} />
                  <Handshake size={18} aria-hidden="true" className="shrink-0 text-coffee-dark" />
                  <span className="text-sm text-ink">{fr ? "Je veux devenir partenaire (proposer mes services sur H-Company)" : "I want to become a partner (offer my services on H-Company)"}</span>
                </label>
                <div>
                  <span className={labelCls}>{fr ? "Comment nous avez-vous connus ?" : "How did you hear about us?"}</span>
                  <div className="grid grid-cols-2 gap-2.5">{REFERRALS.map(([v, e]) => <Choice key={v} on={a.referral_source === v} onClick={() => set("referral_source", a.referral_source === v ? "" : v)}>{fr ? v : e}</Choice>)}</div>
                </div>
              </div>
            )}

            {err && <p role="alert" className="mt-6 rounded-2xl bg-red-500/10 p-3.5 text-sm text-red-700 dark:text-red-300">{err}</p>}

            <div className="mt-10 flex items-center justify-between gap-4">
              <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-ink disabled:invisible">
                <ArrowLeft size={15} aria-hidden="true" />{fr ? "Retour" : "Back"}
              </button>
              <button type="button" onClick={next} disabled={!valid || saving} className="group inline-flex h-12 items-center gap-2 rounded-2xl bg-ink px-7 text-[15px] font-semibold text-cream shadow-[0_18px_36px_-20px_rgba(17,27,39,0.6)] transition-colors hover:bg-coffee-dark disabled:opacity-40">
                {saving && <Loader2 size={16} aria-hidden="true" className="animate-spin" />}
                {step === 0 ? (fr ? "Commencer" : "Start") : step === TOTAL - 1 ? (fr ? "Terminer" : "Finish") : (fr ? "Continuer" : "Continue")}
                <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="done" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-latte-soft text-coffee-dark ring-1 ring-line"><Sparkles size={24} aria-hidden="true" /></span>
            <h1 className="mt-6 font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-[2.75rem]">{fr ? `C'est prêt${first ? `, ${first}` : ""}.` : `All set${first ? `, ${first}` : ""}.`}</h1>
            <p className="mt-3 text-base leading-relaxed text-ink-soft">{fr ? "Voici par où commencer, selon ce que vous nous avez dit." : "Here is where to start, based on what you told us."}</p>
            <div className="mt-8 space-y-2.5">
              {(res?.suggestions || []).map((s) => (
                <Link key={s.cta_href} to={s.cta_href} className="group flex items-center gap-4 rounded-2xl bg-surface p-4 ring-1 ring-line transition-all hover:ring-coffee-light">
                  <span className="min-w-0 flex-1"><span className="block font-semibold text-ink">{s.title}</span><span className="block text-sm text-ink-soft">{s.description}</span></span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-coffee-dark">{s.cta_label}<ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></span>
                </Link>
              ))}
            </div>
            <button type="button" onClick={finish} className="group mt-10 inline-flex h-12 items-center gap-2 rounded-2xl bg-ink px-7 text-[15px] font-semibold text-cream shadow-[0_18px_36px_-20px_rgba(17,27,39,0.6)] transition-colors hover:bg-coffee-dark">
              {fr ? "Aller à mon espace" : "Go to my space"}<ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthFrame>
  );
}
