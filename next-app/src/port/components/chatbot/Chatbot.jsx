"use client";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/port/router.jsx";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BookOpen, ChevronRight, Home, MessagesSquare, Send, Sparkles, ThumbsDown, ThumbsUp, UserRound, X } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useUser } from "../../context/Usercontext.jsx";
import { displayName } from "../app/AccountMenu.jsx";
import { CHATBOT } from "../../i18n/chatbot.js";
import { answer } from "../../i18n/chatbotEngine.js";
import { api } from "../../lib/api.js";
import SupportChat from "../support/SupportChat.jsx";

let msgId = 0;
const nextId = () => ++msgId;
const TABS = [["home", Home, "Accueil", "Home"], ["chat", MessagesSquare, "Messages", "Messages"], ["help", BookOpen, "Aide", "Help"]];

/**
 * Assistante H-Company (Avila) — panneau façon Intercom.
 * Elle répond d'abord avec ce qu'elle a APPRIS (réponses des agents, corrections de l'admin, contenu de la base : services, cours, logements…),
 * sinon avec son moteur local de questions fréquentes, sinon elle propose un agent. C'est de l'apprentissage par mémoire + recherche, pas une IA externe.
 */
export default function Chatbot() {
  const { lang } = useLanguage();
  const { user, isAuthenticated } = useUser();
  const fr = lang !== "en";
  const dict = CHATBOT[lang] || CHATBOT.fr;
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [tab, setTab] = useState("home");
  const [agentMode, setAgentMode] = useState(false);
  const [messages, setMessages] = useState(() => [{ id: nextId(), from: "bot", text: dict.greeting }]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [voted, setVoted] = useState({});
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const topicRef = useRef(null);
  const alive = useRef(true);

  // Petite bulle d'invitation, une seule fois, quelques secondes après l'arrivée.
  useEffect(() => {
    const on = setTimeout(() => setTeaser(true), 4500), off = setTimeout(() => setTeaser(false), 14000);
    return () => { clearTimeout(on); clearTimeout(off); };
  }, []);
  useEffect(() => { if (open) setTeaser(false); }, [open]);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { topicRef.current = null; setTyping(false); setMessages([{ id: nextId(), from: "bot", text: dict.greeting }]); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [lang]);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages, typing, tab]);
  useEffect(() => { if (open && tab === "chat" && !agentMode) setTimeout(() => inputRef.current?.focus(), 200); }, [open, tab, agentMode]);
  useEffect(() => { if (!open) return undefined; const k = (e) => e.key === "Escape" && setOpen(false); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open]);

  async function ask(text) {
    const clean = text.trim();
    if (!clean || typing) return;
    setTab("chat"); setAgentMode(false);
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
  const menu = dict.menu;
  const last = messages[messages.length - 1];

  const status = typing ? dict.typing : agentMode ? (fr ? "Conversation avec l'équipe" : "Chatting with the team") : (fr ? "En ligne" : "Online");

  return (
    <>
      <AnimatePresence>
        {teaser && !open && (
          <motion.div initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.22 }}
            className="hidden sm:flex fixed z-[190] right-5 bottom-[calc(5.5rem+max(var(--hc-bar,0px),var(--hc-cookie,0px))+var(--hc-ad,0px))] items-center gap-2 rounded-2xl rounded-br-md bg-surface text-ink border border-line shadow-xl pl-4 pr-2 py-2.5 text-sm">
            <button onClick={() => setOpen(true)} className="text-left">
              <span className="block font-medium leading-tight">{fr ? "Une question ?" : "Any questions?"}</span>
              <span className="block text-xs text-ink-soft">{fr ? "Avila vous répond tout de suite." : "Avila answers right away."}</span>
            </button>
            <button onClick={() => setTeaser(false)} aria-label={fr ? "Masquer" : "Dismiss"} className="w-6 h-6 rounded-full text-ink-faint hover:bg-latte-soft flex items-center justify-center"><X size={13} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lanceur : pastille « Avila » (monogramme + libellé), se réduit au monogramme sur mobile */}
      <motion.button onClick={() => setOpen((v) => !v)} whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}
        className="fixed bottom-[calc(1.25rem+max(var(--hc-bar,0px),var(--hc-cookie,0px))+var(--hc-ad,0px))] right-5 z-[190] h-14 rounded-2xl bg-ink text-cream shadow-[0_12px_32px_-10px_rgba(0,0,0,0.55)] flex items-center gap-3 pl-2 pr-2 sm:pr-5"
        aria-label={open ? (fr ? "Fermer l'assistante" : "Close assistant") : (fr ? "Ouvrir l'assistante" : "Open assistant")} aria-expanded={open}>
        <span className="relative w-10 h-10 rounded-xl flex items-center justify-center font-display text-xl text-cream-fixed" style={{ background: "linear-gradient(145deg,#8A5D40,#3B2417)" }}>
          {open ? <X size={18} /> : "A"}
          {!open && <span aria-hidden="true" className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#3FB872] ring-2 ring-ink" />}
        </span>
        <span className="hidden sm:block text-sm font-medium tracking-tight">{open ? (fr ? "Fermer" : "Close") : "Avila"}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.section role="dialog" aria-label={fr ? "Assistante H-Company" : "H-Company assistant"}
            initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed z-[190] inset-0 sm:inset-auto sm:bottom-24 sm:right-5 sm:w-[400px] sm:h-[650px] sm:max-h-[calc(100vh-7rem)] bg-cream sm:rounded-3xl shadow-2xl sm:border border-line overflow-hidden flex flex-col">

            {/* En-tête clair : identité d'Avila + navigation en onglets */}
            <header className="shrink-0 bg-surface border-b border-line px-4 pt-4 pb-3">
              <div className="flex items-center gap-3">
                <span className="relative w-11 h-11 rounded-2xl flex items-center justify-center font-display text-2xl text-cream-fixed shrink-0" style={{ background: "linear-gradient(145deg,#8A5D40,#3B2417)" }}>
                  A<span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#3FB872] ring-2 ring-surface" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg leading-tight text-ink">{agentMode ? (fr ? "Équipe H-Company" : "H-Company team") : "Avila"}</p>
                  <p className="text-xs text-ink-soft truncate">{status}{!agentMode && !typing ? (fr ? " · assistante H-Company" : " · H-Company assistant") : ""}</p>
                </div>
                <button onClick={() => setOpen(false)} aria-label={fr ? "Fermer" : "Close"} className="w-9 h-9 rounded-xl text-ink-soft hover:bg-latte-soft hover:text-ink flex items-center justify-center"><X size={18} /></button>
              </div>
              <nav aria-label="Assistant" className="mt-3 grid grid-cols-3 gap-1 p-1 rounded-xl bg-latte-soft">
                {TABS.map(([k, Ic, f, e]) => (
                  <button key={k} onClick={() => { setTab(k); if (k !== "chat") setAgentMode(false); }} aria-current={tab === k ? "page" : undefined}
                    className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition ${tab === k ? "bg-surface text-ink shadow-sm" : "text-ink-soft hover:text-ink"}`}><Ic size={14} />{fr ? f : e}</button>
                ))}
              </nav>
            </header>

            {tab === "chat" && agentMode && <SupportChat onBack={() => setAgentMode(false)} onNavigate={() => setOpen(false)} />}

            {tab === "home" && (
              <div className="flex-1 overflow-y-auto px-5 py-6">
                <h2 className="font-display text-[30px] leading-[1.1] text-ink">{fr ? "Bonjour" : "Hello"}{first ? `, ${first}` : ""}.</h2>
                <p className="mt-2 text-sm text-ink-soft">{fr ? "Posez votre question à Avila ou choisissez un sujet." : "Ask Avila a question or pick a topic."}</p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button onClick={() => { setTab("chat"); setTimeout(() => inputRef.current?.focus(), 150); }} className="group text-left rounded-2xl bg-ink text-cream p-4 hover:-translate-y-0.5 transition">
                    <Sparkles size={18} className="text-coffee-light" />
                    <span className="mt-6 block text-sm font-semibold leading-tight">{fr ? "Demander à Avila" : "Ask Avila"}</span>
                    <span className="mt-0.5 block text-xs opacity-70">{fr ? "Réponse immédiate" : "Instant answer"}</span>
                  </button>
                  <button onClick={() => { setTab("chat"); setAgentMode(true); }} className="group text-left rounded-2xl bg-surface border border-line p-4 hover:border-coffee/60 hover:-translate-y-0.5 transition">
                    <UserRound size={18} className="text-coffee-dark" />
                    <span className="mt-6 block text-sm font-semibold leading-tight text-ink">{fr ? "Parler à l'équipe" : "Talk to the team"}</span>
                    <span className="mt-0.5 block text-xs text-ink-soft">{fr ? "Une personne vous répond" : "A person replies"}</span>
                  </button>
                </div>

                <p className="mt-7 mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-faint">{fr ? "Questions fréquentes" : "Popular questions"}</p>
                <ul>
                  {menu.slice(0, 6).map((it, n) => (
                    <li key={it.key}>
                      <button onClick={() => ask(it.q || it.label)} className="w-full flex items-center gap-3 py-3 border-b border-line text-left text-sm text-ink hover:text-coffee-dark transition-colors group">
                        <span className="w-5 text-xs tabular-nums text-ink-faint">{String(n + 1).padStart(2, "0")}</span>
                        <span className="flex-1">{it.label}</span>
                        <ArrowRight size={14} className="text-ink-faint group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab === "help" && (
              <div className="flex-1 overflow-y-auto px-5 py-6">
                <h2 className="font-display text-2xl text-ink">{fr ? "Centre d'aide" : "Help center"}</h2>
                <p className="mt-1 text-sm text-ink-soft">{fr ? "Touchez un sujet, Avila vous répond." : "Tap a topic and Avila answers."}</p>
                <ul className="mt-4">
                  {menu.map((it) => (
                    <li key={it.key}><button onClick={() => ask(it.q || it.label)} className="w-full flex items-center justify-between py-3.5 border-b border-line text-left text-sm text-ink hover:text-coffee-dark transition-colors">{it.label}<ChevronRight size={15} className="text-ink-faint" /></button></li>
                  ))}
                </ul>
              </div>
            )}

            {tab === "chat" && !agentMode && (
              <>
                <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-5 space-y-4 bg-cream" aria-live="polite">
                  {messages.map((m) => (
                    <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className={`flex items-end gap-2 ${m.from === "user" ? "justify-end" : "max-w-[92%]"}`}>
                      {m.from === "bot" && <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-display text-sm text-cream-fixed" style={{ background: "linear-gradient(145deg,#8A5D40,#3B2417)" }}>A</span>}
                      <div className={`min-w-0 ${m.from === "user" ? "max-w-[85%]" : ""}`}>
                        <div className={`px-4 py-3 text-[14px] leading-relaxed whitespace-pre-line break-words ${m.from === "user" ? "bg-ink text-cream rounded-2xl rounded-br-sm" : "bg-surface border border-line text-ink rounded-2xl rounded-bl-sm"}`}>{m.text}</div>
                        {m.links?.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{m.links.map((l) => <Link key={l.to + l.label} to={l.to} onClick={() => setOpen(false)} className="inline-flex items-center gap-1 rounded-lg bg-latte-soft px-2.5 py-1.5 text-xs font-medium text-coffee-dark hover:bg-latte-light transition-colors">{l.label}<ArrowRight size={12} /></Link>)}</div>}
                        {m.entryId && (
                          <div className="mt-1.5 flex items-center gap-1 text-ink-faint">
                            <span className="text-[11px] mr-1">{fr ? "Cette réponse vous a aidé ?" : "Was this helpful?"}</span>
                            {[[true, ThumbsUp, fr ? "Utile" : "Helpful"], [false, ThumbsDown, fr ? "Pas utile" : "Not helpful"]].map(([v, Ic, l]) => (
                              <button key={String(v)} onClick={() => vote(m, v)} disabled={voted[m.id] != null} aria-label={l} aria-pressed={voted[m.id] === v} className={`w-7 h-7 rounded-lg flex items-center justify-center hover:bg-latte-soft disabled:cursor-default ${voted[m.id] === v ? "bg-latte-soft text-coffee-dark" : ""}`}><Ic size={13} /></button>
                            ))}
                          </div>
                        )}
                        {(m.escalate || m.agentOffer) && <button onClick={() => setAgentMode(true)} className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-coffee-dark hover:bg-latte-soft"><UserRound size={12} />{fr ? "Parler à l'équipe" : "Talk to the team"}</button>}
                        {m.suggestions?.length > 0 && m.id === last.id && !typing && <div className="mt-2.5 flex flex-wrap gap-1.5">{m.suggestions.map((sg) => <button key={sg} onClick={() => ask(sg)} className="text-xs text-ink bg-transparent border border-line hover:border-coffee hover:text-coffee-dark rounded-lg px-3 py-1.5 text-left transition-colors">{sg}</button>)}</div>}
                      </div>
                    </motion.div>
                  ))}
                  {typing && <div className="flex items-center gap-1.5 px-4 py-3 rounded-2xl rounded-bl-sm bg-surface border border-line w-fit ml-9" role="status" aria-label={dict.typing}>{[0, 1, 2].map((i) => <motion.span key={i} className="w-1.5 h-1.5 rounded-full bg-coffee" animate={{ opacity: [0.25, 1, 0.25] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} />)}</div>}
                </div>
                <div className="shrink-0 bg-surface border-t border-line px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                  <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex items-center gap-2 rounded-2xl border border-line bg-cream pl-4 pr-1.5 py-1.5 focus-within:border-coffee focus-within:ring-4 focus-within:ring-coffee/15 transition">
                    <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder={dict.inputPlaceholder} maxLength={500} aria-label={dict.inputPlaceholder} style={{ outline: "none" }} className="flex-1 min-w-0 bg-transparent text-sm py-2 text-ink placeholder:text-ink-faint outline-none focus:outline-none focus-visible:outline-none" />
                    <button type="submit" disabled={!input.trim() || typing} aria-label={fr ? "Envoyer" : "Send"} className="w-9 h-9 rounded-xl bg-ink text-cream flex items-center justify-center shrink-0 hover:opacity-90 disabled:opacity-30 transition"><Send size={15} /></button>
                  </form>
                  <p className="mt-2 text-center text-[10.5px] text-ink-faint">{fr ? "Assistante automatique, sans IA externe. Elle ne devine pas : en cas de doute, elle vous oriente vers l'équipe." : "Automated assistant, no external AI. It never guesses: when unsure, it points you to the team."}</p>
                </div>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
