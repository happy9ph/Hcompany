"use client";
import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AtSign, Check, Loader2, ShieldCheck, Mail, MessageSquareText, Send, UserRound, X } from "lucide-react";
import { api } from "@/port/lib/api.js";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { useUser } from "@/port/context/Usercontext.jsx";
import s from "../assistant/assistant.module.css";

const COPY = {
  fr: { kicker: "Contact", lead: "Une question, un projet, un partenariat ? Écrivez-nous, une personne de l'équipe vous répond.", about: "À propos de", count: (n) => `${n}/2000`, how: "Comment ça se passe",
    steps: [["Vous écrivez", "Quelques lignes suffisent."], ["L'équipe lit votre message", "Une vraie personne, pas un robot."], ["Réponse par e-mail", "À l'adresse que vous indiquez."]], privacy: "Vos coordonnées servent uniquement à vous répondre." },
  en: { kicker: "Contact", lead: "A question, a project, a partnership? Write to us and a member of the team will reply.", about: "About", count: (n) => `${n}/2000`, how: "What happens next",
    steps: [["You write", "A few lines are enough."], ["The team reads it", "A real person, not a bot."], ["Reply by email", "To the address you give."]], privacy: "Your details are only used to reply to you." },
};

/**
 * Fenêtre « Nous contacter », nouvelle présentation (palette bleu ardoise de /infos, comme l'assistante).
 * Logique identique à port/components/sections/ContactModal.jsx : même envoi (api.contact.send), même préfixe
 * [context] dans le message, mêmes textes de traduction (contactModal.*). Ajouts : fermeture par Échap.
 */
export default function ContactDialog({ onClose, context }) {
  const { t, lang } = useLanguage();
  const c = COPY[lang === "en" ? "en" : "fr"];
  const { user } = useUser();
  const [name, setName] = useState(user?.full_name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const id = useId();

  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    try {
      const fullMessage = context ? `[${context}]\n\n${message}` : message;
      await api.contact.send({ name, email, message: fullMessage });
      setStatus("success");
    } catch (err) {
      setErrorMsg(err?.data?.detail || t("contactModal.genericError"));
      setStatus("error");
    }
  }

  const field = "w-full rounded-xl border border-line bg-cream pl-10 pr-3.5 py-3 text-[14px] text-ink placeholder:text-ink-faint outline-none transition focus:border-coffee focus:bg-surface focus:ring-4 focus:ring-coffee/15";
  const label = "block text-[12px] font-semibold text-ink-soft mb-1.5";
  const icon = "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint";

  return (
    <div className={s.root}>
      <AnimatePresence>
        <motion.div key="bg" className="fixed inset-0 z-[195] bg-[#0B1520]/55 backdrop-blur-[6px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
        <div key="wrap" className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center sm:p-6 pointer-events-none">
          <motion.div role="dialog" aria-modal="true" aria-labelledby={`${id}-t`}
            initial={{ opacity: 0, y: 32, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className={`${s.panel} pointer-events-auto relative w-full sm:max-w-[820px] max-h-[92dvh] overflow-y-auto sm:overflow-hidden rounded-t-[26px] sm:rounded-[26px] border border-line bg-surface text-ink sm:grid sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}>

            <div className={`${s.hero} px-6 pt-6 pb-6 sm:p-8 sm:flex sm:flex-col`}>
              <div className="relative z-[1] flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-white/20 sm:hidden"><Mail size={22} aria-hidden="true" /></span>
                <div className="min-w-0 flex-1">
                  <span className="hidden sm:flex mb-6 h-12 w-12 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-white/20"><Mail size={22} aria-hidden="true" /></span>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65">{c.kicker}</p>
                  <h3 id={`${id}-t`} className="text-[22px] sm:text-[28px] font-semibold tracking-[-0.02em] leading-tight">{t("contactModal.title")}</h3>
                  <p className="mt-1 text-[13.5px] leading-snug text-white/75">{c.lead}</p>
                </div>
                <button type="button" onClick={onClose} aria-label={t("contactModal.close")} className="sm:hidden -mr-1 -mt-1 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"><X size={17} /></button>
              </div>
              <div className="relative z-[1] hidden sm:block mt-9">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">{c.how}</p>
                <ol className="mt-4 space-y-0">
                  {c.steps.map(([h, d], i) => (
                    <motion.li key={h} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.08, duration: 0.3 }} className="relative flex gap-3.5 pb-5 last:pb-0">
                      {i < c.steps.length - 1 && <span aria-hidden="true" className="absolute left-[13px] top-7 bottom-0 w-px bg-white/20" />}
                      <span className="relative flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full bg-white/12 ring-1 ring-white/25 text-[12px] font-semibold tabular-nums">{i + 1}</span>
                      <span className="min-w-0 pt-0.5"><span className="block text-[14px] font-semibold leading-tight">{h}</span><span className="block mt-0.5 text-[12.5px] text-white/65">{d}</span></span>
                    </motion.li>
                  ))}
                </ol>
              </div>
              <div className="relative z-[1] mt-4 sm:mt-auto sm:pt-8 flex flex-wrap gap-2 text-[12px] font-medium">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 ring-1 ring-white/15 px-2.5 py-1"><ShieldCheck size={12} aria-hidden="true" />{c.privacy}</span>
                {context && <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 ring-1 ring-white/15 px-2.5 py-1 max-w-full">{c.about} : {context}</span>}
              </div>
            </div>

            <div className="relative sm:max-h-[92dvh] sm:overflow-y-auto sm:flex sm:flex-col sm:justify-center">
            <button type="button" onClick={onClose} aria-label={t("contactModal.close")} className="hidden sm:flex absolute right-4 top-4 z-[2] w-9 h-9 rounded-full text-ink-soft hover:bg-latte-soft hover:text-ink items-center justify-center transition-colors"><X size={18} /></button>
            <AnimatePresence mode="wait" initial={false}>
              {status === "success" ? (
                <motion.div key="ok" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center text-center px-6 py-10 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
                  <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 320, damping: 18 }}
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-[#3FB872]/12 text-[#2E9A5D] ring-8 ring-[#3FB872]/6"><Check size={30} strokeWidth={2.6} /></motion.span>
                  <p className="mt-5 text-[18px] font-semibold tracking-[-0.01em]">{t("contactModal.successTitle")}</p>
                  <p className="mt-1 text-[14px] text-ink-soft max-w-[300px]">{t("contactModal.successBody")}</p>
                  <button onClick={onClose} className="mt-7 rounded-full bg-coffee text-on-coffee text-[14px] font-semibold px-7 py-3 hover:brightness-110 transition">{t("contactModal.close")}</button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={handleSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-6 sm:px-8 pt-5 sm:pt-12 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-8 space-y-4" aria-busy={status === "loading"}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block"><span className={label}>{t("contactModal.fieldName")}</span>
                      <span className="relative block"><UserRound size={16} className={icon} aria-hidden="true" />
                        <input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" className={field} /></span></label>
                    <label className="block"><span className={label}>{t("contactModal.fieldEmail")}</span>
                      <span className="relative block"><AtSign size={16} className={icon} aria-hidden="true" />
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className={field} /></span></label>
                  </div>
                  <label className="block"><span className={`${label} flex justify-between`}><span>{t("contactModal.fieldMessage")}</span><span className="font-normal text-ink-faint tabular-nums">{c.count(message.length)}</span></span>
                    <span className="relative block"><MessageSquareText size={16} className="pointer-events-none absolute left-3.5 top-3.5 text-ink-faint" aria-hidden="true" />
                      <textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} required maxLength={2000} className={`${field} resize-none leading-relaxed`} /></span></label>

                  {errorMsg && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">{errorMsg}</p>}

                  <button type="submit" disabled={status === "loading"}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-coffee text-on-coffee text-[14.5px] font-semibold py-3.5 shadow-[0_8px_20px_-8px_rgba(42,68,98,0.6)] hover:brightness-110 active:scale-[0.99] disabled:opacity-70 transition">
                    {status === "loading" ? <><Loader2 size={16} className="animate-spin" />{t("contactModal.sending")}</> : <><Send size={15} />{t("contactModal.send")}</>}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>
    </div>
  );
}
