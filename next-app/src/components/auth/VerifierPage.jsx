"use client";
// Page /verifier (saisie du code e-mail), même cadre que /connexion. Logique reprise de la page du port (VerifyOtp.jsx,
// inchangée) : le code est demandé ICI à l'arrivée quand state.sendOtp est vrai, une seule fois (lot 1, L-1), puis le
// drapeau est retiré de l'historique. Nouveau compte (purpose « register ») → /bienvenue ; mot de passe oublié → page dédiée.
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, MailCheck, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "@/port/router.jsx";
import LockoutNotice from "@/port/components/auth/LockoutNotice.jsx";
import { useUser } from "@/port/context/Usercontext.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { ApiError } from "@/port/lib/api.js";
import { afterLogin } from "@/port/lib/home.js";
import { startOtp, useOtpStatus } from "@/port/lib/otpTracker.js";
import { replaceCurrentNavState } from "@/lib/nav-state.js";
import AuthFrame, { Kicker, rise } from "./AuthFrame.jsx";

const CODE_LENGTH = 6;
const RESEND_SECONDS = 45;

const COPY = {
  fr: {
    kicker: "Vérification", title: "Entrez votre code",
    lead: { login: "Nous avons envoyé un code à 6 chiffres à", register: "Bienvenue ! Pour créer votre compte, entrez le code à 6 chiffres envoyé à", reset_password: "Pour choisir un nouveau mot de passe, entrez le code envoyé à" },
    sending: "Envoi du code en cours…", sent: "Code envoyé. Pensez à regarder vos courriers indésirables.",
    sendError: "Le code n'a pas pu être envoyé pour le moment.", retry: "Réessayer l'envoi",
    digit: (i) => `Chiffre ${i} sur 6`,
    verify: "Valider", verifying: "Vérification…", invalid: "Code invalide ou expiré, réessayez.",
    resendIn: (s) => `Renvoyer le code dans ${s} s`, resend: "Renvoyer le code", change: "Changer d'adresse",
    back: "Changer d'adresse", backShort: "Retour",
    panelKicker: "Rafiki by H-Company", panelTitle: "Pas de mot de passe à retenir.",
    panelLead: "Un code à usage unique, valable quelques minutes, suffit pour entrer dans votre espace.",
    badgeTitle: "Code à usage unique", badgeText: "Envoyé par e-mail",
    alt: "Élèves en Ouganda, téléphone en main",
  },
  en: {
    kicker: "Verification", title: "Enter your code",
    lead: { login: "We sent a 6-digit code to", register: "Welcome! To create your account, enter the 6-digit code sent to", reset_password: "To choose a new password, enter the code sent to" },
    sending: "Sending your code…", sent: "Code sent. Remember to check your spam folder.",
    sendError: "We couldn't send the code right now.", retry: "Try again",
    digit: (i) => `Digit ${i} of 6`,
    verify: "Verify", verifying: "Verifying…", invalid: "Invalid or expired code, please try again.",
    resendIn: (s) => `Resend the code in ${s}s`, resend: "Resend the code", change: "Change address",
    back: "Change address", backShort: "Back",
    panelKicker: "Rafiki by H-Company", panelTitle: "No password to remember.",
    panelLead: "A one-time code, valid for a few minutes, is all it takes to open your space.",
    badgeTitle: "One-time code", badgeText: "Sent by e-mail",
    alt: "Students in Uganda holding a phone",
  },
};

export default function VerifierPage() {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.fr;
  const { signInWithOtp } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;
  const purpose = location.state?.purpose || "login";
  const redirectTo = location.state?.redirectTo || "/";

  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(""));
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locked, setLocked] = useState(false);
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);
  const inputsRef = useRef([]);
  const otp = useOtpStatus();
  const forThisEmail = otp.email === email && otp.purpose === purpose;

  useEffect(() => { if (!email) navigate("/connexion", { replace: true }); }, [email, navigate]);

  const sendOtp = location.state?.sendOtp === true;
  const sentRef = useRef(false);
  useEffect(() => {
    if (!email || !sendOtp || sentRef.current) return;
    sentRef.current = true;
    startOtp(email, purpose); // sans effet si le même envoi est déjà en cours
    replaceCurrentNavState({ ...location.state, sendOtp: false });
  }, [email, purpose, sendOtp, location.state]);

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = setInterval(() => setResendIn((r) => r - 1), 1000);
    return () => clearInterval(timer);
  }, [resendIn]);

  useEffect(() => { if (forThisEmail && otp.status === "error" && otp.rateLimited) setLocked(true); }, [forThisEmail, otp.status, otp.rateLimited]);

  async function submit(code) {
    setError(null);
    setLoading(true);
    try {
      const d = await signInWithOtp(email, "email", code, purpose);
      if (purpose === "register") navigate("/bienvenue", { state: { redirectTo } });
      else if (purpose === "reset_password") navigate("/nouveau-mot-de-passe");
      else navigate(afterLogin(redirectTo, d?.user), { state: { justSignedIn: true } });
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) setLocked(true);
      else {
        setError(err?.data?.detail || c.invalid);
        setDigits(Array(CODE_LENGTH).fill(""));
        inputsRef.current[0]?.focus();
      }
    } finally {
      setLoading(false);
    }
  }

  function change(index, value) {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < CODE_LENGTH - 1) inputsRef.current[index + 1]?.focus();
    if (next.every((x) => x)) submit(next.join(""));
  }
  function paste(e) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, CODE_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    const next = pasted.split("").concat(Array(CODE_LENGTH).fill("")).slice(0, CODE_LENGTH);
    setDigits(next);
    inputsRef.current[Math.min(pasted.length, CODE_LENGTH - 1)]?.focus();
    if (pasted.length === CODE_LENGTH) submit(pasted);
  }
  function keyDown(index, e) {
    if (e.key === "Backspace" && !digits[index] && index > 0) inputsRef.current[index - 1]?.focus();
  }
  function resend() {
    if (resendIn > 0 || (forThisEmail && otp.status === "sending")) return;
    startOtp(email, purpose);
    setResendIn(RESEND_SECONDS);
  }

  if (!email) return null;

  const panel = {
    kicker: c.panelKicker, title: c.panelTitle, lead: c.panelLead, alt: c.alt,
    badge: { Icon: ShieldCheck, title: c.badgeTitle, text: c.badgeText },
  };
  const status = "flex items-center gap-2.5 rounded-2xl bg-latte-soft/70 px-4 py-3 text-xs leading-relaxed text-ink-soft ring-1 ring-line";

  return (
    <AuthFrame photo="phone" photoPos="50% 45%" panel={panel} back={{ to: "/connexion", label: c.back, short: c.backShort }}>
      {locked ? (
        <LockoutNotice onExpire={() => setLocked(false)} />
      ) : (
        <>
          <motion.p {...rise(0.05)}><Kicker>{c.kicker}</Kicker></motion.p>
          <motion.div {...rise(0.08)} className="mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-latte-soft text-coffee-dark ring-1 ring-line"><MailCheck size={24} aria-hidden="true" /></motion.div>
          <motion.h1 {...rise(0.1)} className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl">{c.title}</motion.h1>
          <motion.p {...rise(0.15)} className="mt-4 text-base leading-relaxed text-ink-soft">{c.lead[purpose] || c.lead.login} <strong className="font-semibold text-ink break-all">{email}</strong></motion.p>

          <motion.div {...rise(0.2)} className="mt-7 space-y-3">
            {forThisEmail && otp.status === "sending" && <p role="status" className={status}><Loader2 size={15} aria-hidden="true" className="shrink-0 animate-spin text-coffee" />{c.sending}</p>}
            {forThisEmail && otp.status === "sent" && <p role="status" className={status}><CheckCircle2 size={15} aria-hidden="true" className="shrink-0 text-coffee" />{c.sent}</p>}
            {forThisEmail && otp.status === "error" && !otp.rateLimited && (
              <div role="alert" className="flex items-start gap-2.5 rounded-2xl bg-red-500/10 px-4 py-3 text-xs text-red-700 ring-1 ring-red-500/20 dark:text-red-300">
                <AlertCircle size={15} aria-hidden="true" className="mt-px shrink-0" />
                <span>{c.sendError} <button type="button" onClick={() => startOtp(email, purpose)} className="font-semibold underline underline-offset-2">{c.retry}</button></span>
              </div>
            )}
          </motion.div>

          <motion.div {...rise(0.24)} className="mt-6 grid grid-cols-6 gap-2 sm:gap-3" onPaste={paste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => (inputsRef.current[i] = el)}
                value={d}
                onChange={(e) => change(i, e.target.value)}
                onKeyDown={(e) => keyDown(i, e)}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                maxLength={1}
                autoFocus={i === 0}
                aria-label={c.digit(i + 1)}
                className="aspect-[4/5] w-full rounded-2xl border border-line bg-surface text-center font-display text-2xl text-ink outline-none transition-[border-color,box-shadow] focus:border-coffee focus:ring-4 focus:ring-coffee/15"
              />
            ))}
          </motion.div>

          {error && <motion.p role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-600 dark:text-red-300">{error}</motion.p>}

          <motion.button {...rise(0.28)} type="button" onClick={() => submit(digits.join(""))} disabled={loading || digits.some((d) => !d)} className="group mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-ink text-[15px] font-semibold text-cream shadow-[0_18px_36px_-20px_rgba(17,27,39,0.6)] transition-colors hover:bg-coffee-dark disabled:opacity-40">
            {loading ? <><Loader2 size={16} aria-hidden="true" className="animate-spin" />{c.verifying}</> : <>{c.verify}<ArrowRight size={16} aria-hidden="true" /></>}
          </motion.button>

          <motion.div {...rise(0.32)} className="mt-5 flex items-center justify-between gap-4 text-sm">
            <button type="button" onClick={resend} disabled={resendIn > 0} className="font-medium text-coffee-dark transition-colors hover:text-ink disabled:font-normal disabled:text-ink-faint">
              {resendIn > 0 ? c.resendIn(resendIn) : c.resend}
            </button>
            <Link to="/connexion" className="text-ink-soft transition-colors hover:text-ink">{c.change}</Link>
          </motion.div>
        </>
      )}
    </AuthFrame>
  );
}
