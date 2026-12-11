"use client";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/port/router.jsx";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUp, Bus, ChevronLeft, Handshake, Headset, LayoutGrid, Package, RotateCcw, Tag, ThumbsDown, ThumbsUp, UserPlus, UserRound, X } from "lucide-react";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { useUser } from "@/port/context/Usercontext.jsx";
import { displayName } from "@/port/components/app/AccountMenu.jsx";
import { CHATBOT } from "@/port/i18n/chatbot.js";
import { answer } from "@/port/i18n/chatbotEngine.js";
import { api } from "@/port/lib/api.js";
import SupportChat from "@/port/components/support/SupportChat.jsx";
import s from "./assistant.module.css";

let msgId = 0;
const nextId = () => ++msgId;
const EASE = [0.22, 1, 0.36, 1];
const OFFSET = "max(var(--hc-bar,0px),var(--hc-cookie,0px)) + var(--hc-ad,0px)";
const ICONS = { services: LayoutGrid, pricing: Tag, bus: Bus, colis: Package, account: UserPlus, join: Handshake, contact: Headset };

/** Orbe animé : identité visuelle d'Avila (dégradé conique qui tourne lentement). */
function Orb({ size = 28, className = "" }) {
  return <span aria-hidden="true" className={`${s.orb} shrink-0 ${className}`} style={{ width: size, height: size }} />;
}

/**
 * Assistante H-Company (Avila), troisième présentation : une seule vue façon assistant IA moderne.
 * Écran d'accueil (orbe, salutation, suggestions), conversation sans bulles côté Avila, grande zone de saisie.
 * Le comportement reste celui de port/components/chatbot/Chatbot.jsx : réponse apprise (api.assistant.ask),
 * sinon moteur local (chatbotEngine), votes, proposition d'agent (SupportChat). Ajout : « Nouvelle conversation ».
 */
export default function Assistant() {
  const { lang } = useLanguage();
  const { user } = useUser();
  const fr = lang !== "en";
  const dict = CHATBOT[lang] || CHATBOT.fr;
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [agentMode, setAgentMode] = useState(false);
  const [messages, setMessages] = useState(() => [{ id: nextId(), from: "bot", text: dict.greeting }]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [voted, setVoted] = useState({});
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const topicRef = useRef(null);
  const alive = useRef(true);

  const reset = () => { topicRef.current = null; setTyping(false); setVoted({}); setMessages([{ id: nextId(), from: "bot", text: dict.greeting }]); };
  useEffect(() => {
    const on = setTimeout(() => setTeaser(true), 4500), off = setTimeout(() => setTeaser(false), 14000);
    return () => { clearTimeout(on); clearTimeout(off); };
  }, []);
  useEffect(() => { if (open) setTeaser(false); }, [open]);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { reset(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [lang]);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages, typing]);
  useEffect(() => { if (open && !agentMode) setTimeout(() => inputRef.current?.focus(), 250); }, [open, agentMode]);
  useEffect(() => { if (!open) return undefined; const k = (e) => e.key === "Escape" && setOpen(false); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open]);

  async function ask(text) {
    const clean = text.trim();
    if (!clean || typing) return;
    setAgentMode(false);
    setMessages((m) => [...m, { id: nextId(), from: "user", text: clean }]);
    setInput(""); setTyping(true);
    let reply = null, escalate = false;
    try {
      const r = await api.assistant.ask(clean, lang);
      if (r.answer) reply = { text: r.answer, entryId: r.entry_id, source: r.source, links: r.link ? [{ to: r.link, label: fr ? "Ouvrir" : "Open" }] : [], suggestions: (r.related || []).map((x) => x.title).slice(0, 3) };
      else escalate = true;
    } catch { /* l'assistante locale prend le relais */ }
    if (!reply) {
      const r = answer(clean, lang, { topic: topicRef.current });
      topicRef.current = r.topic;
      reply = { text: r.text, links: r.links, suggestions: r.suggestions, cta: r.cta };
    }
    await new Promise((res) => setTimeout(res, Math.min(700, 250 + reply.text.length)));
    if (!alive.current) return;
    setTyping(false);
    setMessages((m) => [...m, { id: nextId(), from: "bot", escalate, ...reply }]);
  }

  function vote(m, helpful) {
    if (!m.entryId || voted[m.id] != null) return;
    setVoted((v) => ({ ...v, [m.id]: helpful }));
    api.assistant.feedback(m.entryId, helpful).catch(() => {});
    if (!helpful) setMessages((x) => [...x, { id: nextId(), from: "bot", text: fr ? "Merci pour le retour, je note. Voulez-vous parler à un agent ?" : "Thanks for the feedback. Would you like to talk to an agent?", agentOffer: true }]);
  }

  const first = displayName(user).split(" ")[0];
  const fresh = messages.length === 1 && !typing;
  const last = messages[messages.length - 1];
  const iconBtn = "w-9 h-9 rounded-full text-ink-soft hover:bg-latte-soft hover:text-ink flex items-center justify-center transition-colors";

  return (
    <div className={s.root}>
      <AnimatePresence>
        {teaser && !open && (
          <motion.button initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.25, ease: EASE }}
            onClick={() => setOpen(true)}
            className="hidden sm:block fixed z-[190] right-6 rounded-2xl bg-surface text-ink border border-line shadow-[0_14px_36px_-14px_rgba(15,28,43,0.35)] px-4 py-3 text-left text-[13.5px] font-medium"
            style={{ bottom: `calc(5.25rem + ${OFFSET})` }}>
            {fr ? "Une question ? Demandez à Avila." : "Questions? Ask Avila."}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Lanceur : pastille « Demander à Avila » avec l'orbe (orbe seul sur mobile) */}
      <motion.button onClick={() => setOpen((v) => !v)} whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} transition={{ type: "spring", stiffness: 400, damping: 24 }}
        className={`fixed right-4 sm:right-6 z-[190] h-[52px] rounded-full bg-surface text-ink border border-line shadow-[0_10px_30px_-10px_rgba(15,28,43,0.45)] items-center gap-2.5 pl-2 pr-2 sm:pr-5 ${open ? "hidden sm:flex" : "flex"}`}
        style={{ bottom: `calc(1.25rem + ${OFFSET})` }}
        aria-label={open ? (fr ? "Fermer l'assistante" : "Close assistant") : (fr ? "Ouvrir l'assistante" : "Open assistant")} aria-expanded={open}>
        {open ? <span className="w-9 h-9 flex items-center justify-center"><X size={20} /></span> : <Orb size={36} />}
        <span className="hidden sm:block text-[14px] font-semibold tracking-tight">{open ? (fr ? "Fermer" : "Close") : (fr ? "Demander à Avila" : "Ask Avila")}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.section role="dialog" aria-label={fr ? "Assistante H-Company" : "H-Company assistant"}
            initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} transition={{ duration: 0.3, ease: EASE }}
            style={{ "--av-bottom": `calc(5.25rem + ${OFFSET})` }}
            className={`${s.panel} fixed z-[190] inset-x-0 bottom-0 h-[min(90dvh,680px)] rounded-t-[28px] sm:inset-x-auto sm:right-6 sm:bottom-[var(--av-bottom)] sm:w-[400px] sm:h-[min(640px,calc(100dvh-var(--av-bottom)-1.5rem))] sm:rounded-[28px] origin-bottom-right bg-surface border border-line overflow-hidden flex flex-col text-ink`}>

            {/* Barre du haut, très légère */}
            <header className="shrink-0 flex items-center gap-1 px-3 pt-3 pb-2">
              {agentMode ? (
                <button onClick={() => setAgentMode(false)} aria-label={fr ? "Retour à Avila" : "Back to Avila"} className={iconBtn}><ChevronLeft size={19} /></button>
              ) : (
                <span className="flex items-center gap-2 pl-1.5">
                  <Orb size={24} />
                  <span className="text-[14.5px] font-semibold tracking-tight">Avila</span>
                  <span className="flex items-center gap-1 text-[11.5px] text-ink-faint"><span className="w-1.5 h-1.5 rounded-full bg-[#3FB872]" />{typing ? dict.typing : (fr ? "En ligne" : "Online")}</span>
                </span>
              )}
              {agentMode && <span className="text-[14.5px] font-semibold">{fr ? "Équipe H-Company" : "H-Company team"}</span>}
              <span className="flex-1" />
              {!agentMode && !fresh && <button onClick={reset} aria-label={dict.restart} title={dict.restart} className={iconBtn}><RotateCcw size={16} /></button>}
              <button onClick={() => setOpen(false)} aria-label={fr ? "Fermer" : "Close"} className={iconBtn}><X size={18} /></button>
            </header>

            {agentMode ? (
              <div className={`flex-1 min-h-0 overflow-y-auto ${s.scroll}`}><SupportChat onBack={() => setAgentMode(false)} onNavigate={() => setOpen(false)} /></div>
            ) : (
              <>
                <div ref={scrollRef} className={`flex-1 min-h-0 overflow-y-auto px-5 ${s.scroll}`} aria-live="polite">
                  {fresh ? (
                    <div className="min-h-full flex flex-col justify-end pb-4">
                      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
                        <Orb size={56} className={s.orbGlow} />
                        <h2 className="mt-5 text-[26px] leading-[1.15] font-semibold tracking-[-0.025em]">
                          <span className={s.gradientText}>{fr ? "Bonjour" : "Hello"}{first ? ` ${first}` : ""},</span><br />
                          {fr ? "comment puis-je vous aider\u00a0?" : "how can I help?"}
                        </h2>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">{fr ? "Services, tarifs, bus, colis, compte… Posez votre question ou choisissez un sujet." : "Services, pricing, buses, parcels, your account… Ask a question or pick a topic."}</p>
                      </motion.div>
                      <div className="mt-5 grid grid-cols-2 gap-2">
                        {dict.menu.slice(0, 6).map((it, i) => {
                          const Ic = ICONS[it.key] || LayoutGrid;
                          return (
                            <motion.button key={it.key} onClick={() => ask(it.q || it.label)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.04, duration: 0.3, ease: EASE }}
                              className="group flex items-center gap-2.5 rounded-2xl border border-line bg-cream/60 hover:bg-latte-soft hover:border-coffee/40 px-3 py-2.5 text-left transition-colors">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface text-coffee border border-line group-hover:border-coffee/30"><Ic size={15} /></span>
                              <span className="text-[13px] font-medium leading-tight">{it.label}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="py-3 space-y-5">
                      {messages.map((m) => (m.from === "user" ? (
                        <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="flex justify-end">
                          <p className="max-w-[85%] rounded-[20px] rounded-br-md bg-latte-soft px-4 py-2.5 text-[14px] leading-[1.5] whitespace-pre-line break-words">{m.text}</p>
                        </motion.div>
                      ) : (
                        <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: EASE }} className="flex gap-3">
                          <Orb size={22} className="mt-0.5" />
                          <div className="min-w-0 flex-1">
                            <p className="text-[14px] leading-[1.6] whitespace-pre-line break-words">{m.text}</p>
                            {m.links?.length > 0 && <div className="mt-2.5 flex flex-wrap gap-1.5">{m.links.map((l) => <Link key={l.to + l.label} to={l.to} onClick={() => setOpen(false)} className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[12.5px] font-semibold text-coffee-dark hover:bg-latte-soft transition-colors">{l.label}<ArrowRight size={12} /></Link>)}</div>}
                            {(m.escalate || m.agentOffer) && <button onClick={() => setAgentMode(true)} className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-coffee text-on-coffee px-3.5 py-1.5 text-[12.5px] font-semibold hover:brightness-110"><UserRound size={13} />{fr ? "Parler à l'équipe" : "Talk to the team"}</button>}
                            {m.entryId && (
                              <div className="mt-1.5 flex items-center gap-0.5 text-ink-faint">
                                {[[true, ThumbsUp, fr ? "Utile" : "Helpful"], [false, ThumbsDown, fr ? "Pas utile" : "Not helpful"]].map(([v, Ic, l]) => (
                                  <button key={String(v)} onClick={() => vote(m, v)} disabled={voted[m.id] != null} aria-label={l} title={l} aria-pressed={voted[m.id] === v} className={`w-7 h-7 rounded-full flex items-center justify-center hover:bg-latte-soft disabled:cursor-default ${voted[m.id] === v ? "text-coffee-dark" : ""}`}><Ic size={13} /></button>
                                ))}
                              </div>
                            )}
                            {m.suggestions?.length > 0 && m.id === last.id && !typing && (
                              <div className="mt-3 flex flex-col items-start gap-1.5">
                                {m.suggestions.map((sg) => <button key={sg} onClick={() => ask(sg)} className="inline-flex items-center gap-1.5 rounded-full bg-cream border border-line hover:border-coffee/40 hover:bg-latte-soft px-3 py-1.5 text-left text-[12.5px] font-medium transition-colors"><ArrowRight size={12} className="text-coffee" />{sg}</button>)}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )))}
                      {typing && (
                        <div className="flex items-center gap-3" role="status" aria-label={dict.typing}>
                          <Orb size={22} className={s.orbThinking} />
                          <span className={`text-[13px] ${s.shimmerText}`}>{dict.typing}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Zone de saisie */}
                <div className="shrink-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1">
                  <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="rounded-[22px] border border-line bg-cream/70 focus-within:bg-surface focus-within:border-coffee/50 focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-coffee)_14%,transparent)] transition">
                    <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder={fr ? "Demandez à Avila…" : "Ask Avila…"} maxLength={500} aria-label={dict.inputPlaceholder} style={{ outline: "none" }} className="w-full bg-transparent px-4 pt-3.5 pb-1 text-[14.5px] placeholder:text-ink-faint" />
                    <div className="flex items-center gap-2 px-2 pb-2">
                      <button type="button" onClick={() => setAgentMode(true)} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-medium text-ink-soft hover:bg-latte-soft hover:text-ink transition-colors"><Headset size={14} />{fr ? "Parler à l'équipe" : "Talk to the team"}</button>
                      <span className="flex-1" />
                      <button type="submit" disabled={!input.trim() || typing} aria-label={fr ? "Envoyer" : "Send"} className="w-9 h-9 rounded-full bg-ink text-surface flex items-center justify-center shrink-0 hover:opacity-90 disabled:opacity-25 transition"><ArrowUp size={17} strokeWidth={2.4} /></button>
                    </div>
                  </form>
                  <p className="mt-2 text-center text-[10.5px] text-ink-faint">{fr ? "Assistante automatique, sans IA externe. En cas de doute, elle vous oriente vers l'équipe." : "Automated assistant, no external AI. When unsure, it points you to the team."}</p>
                </div>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
