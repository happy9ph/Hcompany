"use client";
// Page de connexion (décembre 2026), style /infos v4. Entrée UNIQUE du compte : Google, ou un code à usage unique
// envoyé par e-mail. Pas de page d'inscription séparée (décision du propriétaire, 2026-12-21) :
// - Google : le backend crée le compte au premier retour (new_account=1) et /oauth-callback mène à /bienvenue.
// - Code e-mail : on tente d'abord de créer le compte (POST /auth/register, mot de passe aléatoire jamais montré ni
//   réutilisé, la connexion se fait toujours par code). Réussite = nouveau compte → code « register » puis /bienvenue ;
//   échec (compte existant, limite atteinte, réseau) → code « login » habituel. /verifier demande le code à l'arrivée (sendOtp, L-1).
// Le QR code, le mode partenaire (code + mot de passe) et le mode mot de passe ne sont plus proposés ici.
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, GraduationCap, Loader2, Mail, Package, ShieldCheck, ShoppingBag, Sparkles, UtensilsCrossed, Wallet } from "lucide-react";
import { Link, useLocation, useNavigate } from "@/port/router.jsx";
import GoogleButton from "@/port/components/auth/GoogleButton.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { api } from "@/port/lib/api.js";
import AuthFrame, { Kicker, rise } from "./AuthFrame.jsx";

const COPY = {
  fr: {
    back: "Retour au site", backShort: "Site",
    kicker: "Espace client",
    title: "Connexion ou inscription",
    lead: "Un seul compte pour tous les services H-Company. Nouveau ici ? Votre compte est créé à la première connexion, sans mot de passe.",
    or: "ou avec votre e-mail",
    emailLabel: "Adresse e-mail",
    emailPh: "vous@entreprise.com",
    submit: "Continuer",
    working: "Un instant…",
    note: "On vous envoie un code à usage unique à cette adresse. Pensez à regarder vos courriers indésirables.",
    newHere: "Première visite ? Après le code, quelques questions rapides préparent votre espace.",
    legalA: "En continuant, vous acceptez les ", terms: "conditions d'utilisation", legalB: " et la ", privacy: "politique de confidentialité", legalC: ".",
    panelKicker: "Rafiki by H-Company",
    panelTitle: "Tous vos services, un seul compte.",
    panelLead: "Commandez, envoyez, payez et apprenez, où que vous soyez.",
    secureTitle: "Connexion sécurisée", secureText: "Code à usage unique",
    photoAlt: "Deux personnes consultent leur téléphone dans une rue de Lagos",
    services: ["Restauration", "H-Money", "Colis", "H-Learning", "Shopping"],
  },
  en: {
    back: "Back to the site", backShort: "Site",
    kicker: "Customer space",
    title: "Sign in or sign up",
    lead: "One account for every H-Company service. New here? Your account is created the first time you sign in, no password needed.",
    or: "or with your e-mail",
    emailLabel: "E-mail address",
    emailPh: "you@company.com",
    submit: "Continue",
    working: "One moment…",
    note: "We e-mail you a one-time code at this address. Remember to check your spam folder.",
    newHere: "First visit? After the code, a few quick questions set up your space.",
    legalA: "By continuing, you accept the ", terms: "terms of use", legalB: " and the ", privacy: "privacy policy", legalC: ".",
    panelKicker: "Rafiki by H-Company",
    panelTitle: "All your services, one account.",
    panelLead: "Order, send, pay and learn, wherever you are.",
    secureTitle: "Secure sign-in", secureText: "One-time code",
    photoAlt: "Two people looking at their phones on a street in Lagos",
    services: ["Food", "H-Money", "Parcels", "H-Learning", "Shopping"],
  },
};
const SERVICE_ICONS = [UtensilsCrossed, Wallet, Package, GraduationCap, ShoppingBag];

/** Mot de passe aléatoire fort (le compte se connecte par code ou par Google ; ce secret n'est ni affiché ni conservé). */
function randomSecret() {
  const b = new Uint8Array(24);
  crypto.getRandomValues(b);
  return btoa(String.fromCharCode(...b)).replace(/[+/=]/g, "x");
}

export default function ConnexionPage() {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.fr;
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.redirectTo || "/";
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  // Réveille le serveur dès l'arrivée sur la page, pendant la saisie (comme la page du port).
  useEffect(() => { api.auth.warmup(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const addr = email.trim();
    setBusy(true);
    let purpose = "login";
    try {
      await api.auth.signUp(null, addr, randomSecret());
      purpose = "register"; // compte créé à l'instant : vérification de l'adresse puis onboarding
    } catch {
      // Compte existant (400), limite atteinte (429) ou réseau : connexion habituelle par code.
    }
    navigate("/verifier", { state: { email: addr, purpose, redirectTo, sendOtp: true } });
  }

  const panel = {
    kicker: c.panelKicker, title: c.panelTitle, lead: c.panelLead, alt: c.photoAlt,
    chips: c.services.map((label, i) => ({ label, Icon: SERVICE_ICONS[i] })),
    badge: { Icon: ShieldCheck, title: c.secureTitle, text: c.secureText },
  };
  const footer = <p>{c.legalA}<Link to="/conditions" className="underline underline-offset-2 hover:text-ink">{c.terms}</Link>{c.legalB}<Link to="/confidentialite" className="underline underline-offset-2 hover:text-ink">{c.privacy}</Link>{c.legalC}</p>;

  return (
    <AuthFrame photo="money" photoPos="48% 40%" panel={panel} back={{ to: "/", label: c.back, short: c.backShort }} footer={footer}>
      <motion.p {...rise(0.05)}><Kicker>{c.kicker}</Kicker></motion.p>
      <motion.h1 {...rise(0.1)} className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl">{c.title}</motion.h1>
      <motion.p {...rise(0.15)} className="mt-4 text-base leading-relaxed text-ink-soft">{c.lead}</motion.p>

      <motion.div {...rise(0.2)} className="mt-8"><GoogleButton /></motion.div>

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
              id="cx-email" type="email" required autoComplete="email" inputMode="email"
              placeholder={c.emailPh} value={email} onChange={(e) => setEmail(e.target.value)}
              className="h-13 w-full rounded-2xl border border-line bg-surface pl-11 pr-4 text-[15px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink-faint focus:border-coffee focus:ring-4 focus:ring-coffee/15"
            />
          </div>
        </div>
        <button type="submit" disabled={busy} className="group flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-ink text-[15px] font-semibold text-cream shadow-[0_18px_36px_-20px_rgba(17,27,39,0.6)] transition-colors hover:bg-coffee-dark disabled:opacity-70">
          {busy ? <><Loader2 size={16} aria-hidden="true" className="animate-spin" />{c.working}</> : <>{c.submit}<ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></>}
        </button>
        <p className="flex items-start gap-2.5 rounded-2xl bg-latte-soft/70 px-4 py-3 text-xs leading-relaxed text-ink-soft ring-1 ring-line">
          <ShieldCheck size={15} aria-hidden="true" className="mt-px shrink-0 text-coffee" />{c.note}
        </p>
      </motion.form>

      <motion.p {...rise(0.32)} className="mt-8 flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft">
        <Sparkles size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-coffee" />{c.newHere}
      </motion.p>
    </AuthFrame>
  );
}
