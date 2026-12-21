"use client";
// Page de connexion (décembre 2026), style /infos v4 : bleu ardoise clair, mode sombre graphite + ambre du site.
// Deux façons de se connecter seulement : Google, ou un code à usage unique envoyé par e-mail (OTP).
// La connexion par QR code, le mode « partenaire » (code + mot de passe) et le mode mot de passe ne sont plus
// proposés ici (décision du propriétaire, 2026-12-21). Les routes /connexion-qr et /mot-de-passe-oublie existent toujours.
// Isolation : ce composant remplace la page du port uniquement dans la route /connexion. Il réutilise SANS LES MODIFIER
// le bouton Google, le client API et le parcours /verifier du port (envoi du code à l'arrivée, drapeau sendOtp, lot 1 L-1).
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, GraduationCap, Mail, Package, ShieldCheck, ShoppingBag, UtensilsCrossed, Wallet } from "lucide-react";
import { Link, useLocation, useNavigate } from "@/port/router.jsx";
import GoogleButton from "@/port/components/auth/GoogleButton.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { useTheme } from "@/port/context/ThemeContext.jsx";
import { api } from "@/port/lib/api.js";
import { PHOTOS } from "../afrique-photos.js";
import s from "../infos/infos.module.css";

const EASE = [0.22, 1, 0.36, 1];

const COPY = {
  fr: {
    back: "Retour au site",
    kicker: "Espace client",
    title: "Se connecter",
    lead: "Un seul compte pour tous les services H-Company. Pas de mot de passe à retenir : on vous envoie un code par e-mail.",
    or: "ou avec votre e-mail",
    emailLabel: "Adresse e-mail",
    submit: "Recevoir mon code",
    note: "Code à usage unique, envoyé à cette adresse. Pensez à regarder vos courriers indésirables.",
    noAccount: "Pas encore de compte ?",
    join: "Créer un compte",
    legalA: "En continuant, vous acceptez les ",
    terms: "conditions d'utilisation",
    legalB: " et la ",
    privacy: "politique de confidentialité",
    legalC: ".",
    panelKicker: "Rafiki by H-Company",
    panelTitle: "Tous vos services, un seul compte.",
    panelLead: "Commandez, envoyez, payez et apprenez, où que vous soyez.",
    secureTitle: "Connexion sécurisée",
    secureText: "Code à usage unique",
    photoAlt: "Deux personnes consultent leur téléphone dans une rue de Lagos",
    services: ["Restauration", "H-Money", "Colis", "H-Learning", "Shopping"],
  },
  en: {
    back: "Back to the site",
    kicker: "Customer space",
    title: "Sign in",
    lead: "One account for every H-Company service. No password to remember: we e-mail you a code.",
    or: "or with your e-mail",
    emailLabel: "E-mail address",
    submit: "Get my code",
    note: "One-time code, sent to this address. Remember to check your spam folder.",
    noAccount: "No account yet?",
    join: "Create an account",
    legalA: "By continuing, you accept the ",
    terms: "terms of use",
    legalB: " and the ",
    privacy: "privacy policy",
    legalC: ".",
    panelKicker: "Rafiki by H-Company",
    panelTitle: "All your services, one account.",
    panelLead: "Order, send, pay and learn, wherever you are.",
    secureTitle: "Secure sign-in",
    secureText: "One-time code",
    photoAlt: "Two people looking at their phones on a street in Lagos",
    services: ["Food", "H-Money", "Parcels", "H-Learning", "Shopping"],
  },
};
const SERVICE_ICONS = [UtensilsCrossed, Wallet, Package, GraduationCap, ShoppingBag];

export default function ConnexionPage() {
  const { lang } = useLanguage();
  const { effective } = useTheme();
  const c = COPY[lang] || COPY.fr;
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.redirectTo || "/";
  const [email, setEmail] = useState("");
  const photo = PHOTOS.money;

  // Réveille le serveur dès l'arrivée sur la page, pendant la saisie (comme la page du port).
  useEffect(() => { api.auth.warmup(); }, []);

  // Next (lot 1, L-1) : /verifier recharge la page en venant de /fr|/en/connexion, ce qui interromprait un envoi lancé ici.
  // Le code est donc demandé par /verifier à l'arrivée (sendOtp), une seule fois.
  function handleSubmit(e) {
    e.preventDefault();
    navigate("/verifier", { state: { email: email.trim(), purpose: "login", redirectTo, sendOtp: true } });
  }

  const rise = (d = 0) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: d, ease: EASE } });

  return (
    <div className={`${effective === "dark" ? s.appDark : s.slate} min-h-screen bg-cream text-ink`}>
      <main className="mx-auto grid min-h-screen max-w-[90rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        {/* Colonne formulaire */}
        <section className="flex flex-col px-5 pb-8 pt-5 sm:px-10 lg:px-16 xl:px-24">
          <header className="flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2.5 font-display text-xl tracking-tight text-ink">
              <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink font-display text-base text-cream">H</span>
              H-Company
            </Link>
            <Link to="/" className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors hover:text-ink hover:ring-coffee-light">
              <ArrowLeft size={15} aria-hidden="true" /><span className="hidden sm:inline">{c.back}</span><span className="sm:hidden">Site</span>
            </Link>
          </header>

          {/* Bandeau photo, mobile et tablette uniquement (le grand panneau est à droite sur ordinateur). */}
          <motion.div {...rise(0)} className="relative mt-6 overflow-hidden rounded-[1.75rem] lg:hidden">
            <img src={photo.src} alt="" width={photo.w} height={photo.h} decoding="async" style={{ objectPosition: "50% 38%" }} className="h-40 w-full object-cover sm:h-52" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-fixed/80 via-ink-fixed/20 to-transparent" />
            <p className="absolute inset-x-5 bottom-4 font-display text-xl leading-tight text-cream-fixed sm:text-2xl">{c.panelTitle}</p>
          </motion.div>

          <div className="flex flex-1 items-center py-10 lg:py-14">
            <div className="w-full max-w-[26rem]">
              <motion.p {...rise(0.05)}>
                <span className="inline-flex items-center gap-2 rounded-full bg-latte-soft px-3.5 py-1.5 text-sm font-semibold text-coffee-dark">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />{c.kicker}
                </span>
              </motion.p>
              <motion.h1 {...rise(0.1)} className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl">{c.title}</motion.h1>
              <motion.p {...rise(0.15)} className="mt-4 text-base leading-relaxed text-ink-soft">{c.lead}</motion.p>

              <motion.div {...rise(0.2)} className="mt-8">
                <GoogleButton />
              </motion.div>

              <motion.div {...rise(0.24)} className="my-7 flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-line" />
                <span className="text-xs font-medium uppercase tracking-[0.14em] text-ink-faint">{c.or}</span>
                <span className="h-px flex-1 bg-line" />
              </motion.div>

              <motion.form {...rise(0.28)} onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="cx-email" className="mb-2 block text-sm font-medium text-ink">{c.emailLabel}</label>
                  <div className="relative">
                    <Mail size={17} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
                    <input
                      id="cx-email"
                      type="email"
                      required
                      autoComplete="email"
                      inputMode="email"
                      placeholder={lang === "en" ? "you@company.com" : "vous@entreprise.com"}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-13 w-full rounded-2xl border border-line bg-surface pl-11 pr-4 text-[15px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink-faint focus:border-coffee focus:ring-4 focus:ring-coffee/15"
                    />
                  </div>
                </div>
                <button type="submit" className="group flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-ink text-[15px] font-semibold text-cream shadow-[0_18px_36px_-20px_rgba(17,27,39,0.6)] transition-colors hover:bg-coffee-dark">
                  {c.submit}
                  <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </button>
                <p className="flex items-start gap-2.5 rounded-2xl bg-latte-soft/70 px-4 py-3 text-xs leading-relaxed text-ink-soft ring-1 ring-line">
                  <ShieldCheck size={15} aria-hidden="true" className="mt-px shrink-0 text-coffee" />{c.note}
                </p>
              </motion.form>

              <motion.p {...rise(0.32)} className="mt-8 text-sm text-ink-soft">
                {c.noAccount}{" "}
                <Link to="/creer-un-compte" className="font-semibold text-coffee-dark underline-offset-4 hover:underline">{c.join}</Link>
              </motion.p>
            </div>
          </div>

          <p className="max-w-[26rem] text-xs leading-relaxed text-ink-faint">
            {c.legalA}<Link to="/conditions" className="underline underline-offset-2 hover:text-ink">{c.terms}</Link>{c.legalB}<Link to="/confidentialite" className="underline underline-offset-2 hover:text-ink">{c.privacy}</Link>{c.legalC}
          </p>
        </section>

        {/* Panneau visuel, ordinateur uniquement */}
        <aside className="relative hidden p-3 lg:block">
          <motion.div initial={{ opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: EASE }} className="sticky top-3 h-[calc(100vh-1.5rem)] min-h-[36rem] overflow-hidden rounded-[2rem] bg-ink-fixed">
            <img src={photo.src} alt={c.photoAlt} width={photo.w} height={photo.h} decoding="async" fetchPriority="high" style={{ objectPosition: "48% 40%" }} className="absolute inset-0 h-full w-full object-cover" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-fixed via-ink-fixed/35 to-ink-fixed/5" />

            <motion.div {...rise(0.5)} className={`${s.float} absolute right-7 top-7 flex items-center gap-3 rounded-2xl bg-ink-fixed/55 px-4 py-3 text-cream-fixed shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)] ring-1 ring-white/15 backdrop-blur-xl`}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><ShieldCheck size={18} aria-hidden="true" /></span>
              <span className="leading-tight">
                <span className="block text-sm font-semibold">{c.secureTitle}</span>
                <span className="block text-xs text-cream-fixed/70">{c.secureText}</span>
              </span>
            </motion.div>

            <div className="absolute inset-x-0 bottom-0 px-10 pb-24 pt-10 xl:px-12">
              <motion.p {...rise(0.35)} className="text-sm font-semibold uppercase tracking-[0.16em] text-(--sl-accent-dark)">{c.panelKicker}</motion.p>
              <motion.h2 {...rise(0.42)} className="mt-3 max-w-lg font-display text-4xl leading-[1.08] tracking-tight text-cream-fixed xl:text-5xl">{c.panelTitle}</motion.h2>
              <motion.p {...rise(0.48)} className="mt-4 max-w-md text-base leading-relaxed text-cream-fixed/75">{c.panelLead}</motion.p>
              <motion.ul {...rise(0.55)} className="mt-7 flex flex-wrap gap-2">
                {c.services.map((label, i) => {
                  const Icon = SERVICE_ICONS[i];
                  return (
                    <li key={label} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-sm font-medium text-cream-fixed ring-1 ring-white/15 backdrop-blur-md">
                      <Icon size={15} aria-hidden="true" />{label}
                    </li>
                  );
                })}
              </motion.ul>
            </div>
          </motion.div>
        </aside>
      </main>
    </div>
  );
}
