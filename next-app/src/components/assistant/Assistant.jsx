"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/port/router.jsx";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUp, BookOpen, ChevronDown, ChevronLeft, ChevronRight, Home, MessageCircle, MessagesSquare, Search, ShieldCheck, Sparkles, ThumbsDown, ThumbsUp, UserRound, X } from "lucide-react";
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
const TABS = [["home", Home, "Accueil", "Home"], ["chat", MessagesSquare, "Messages", "Messages"], ["help", BookOpen, "Aide", "Help"]];
const EASE = [0.22, 1, 0.36, 1];
// Décalage commun du lanceur et du panneau : barre d'app, bandeau cookies, encart pub (mêmes variables que l'ancien widget).
const OFFSET = "max(var(--hc-bar,0px),var(--hc-cookie,0px)) + var(--hc-ad,0px)";

function Mark({ size = 36, className = "", dot = false, ring = "ring-surface" }) {
  return (
    <span className={`relative shrink-0 inline-flex items-center justify-center rounded-full ${s.mark} ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <Sparkles size={Math.round(size * 0.44)} strokeWidth={2} />
      {dot && <span className={`absolute bottom-0 right-0 rounded-full bg-[#3FB872] ring-2 ${ring}`} style={{ width: size * 0.28, height: size * 0.28 }} />}
    </span>
  );
}

/**
 * Assistante H-Company (Avila), nouvelle présentation (palette bleu ardoise de /infos).
 * Le comportement est celui de port/components/chatbot/Chatbot.jsx, inchangé : réponse apprise côté serveur
 * (api.assistant.ask), sinon moteur local (chatbotEngine), sinon proposition d'un agent (SupportChat).
 * Seuls l'apparence, la taille du panneau et la recherche dans l'onglet Aide (filtre local) sont nouveaux.
 */
export default function Assistant() {
  const { lang } = useLanguage();
  const { user } = useUser();
  const fr = lang !== "en";
  const dict = CHATBOT[lang] || CHATBOT.fr;
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [tab, setTab] = useState("home");
  const [agentMode, setAgentMode] = useState(false);
  const [messages, setMessages] = useState(() => [{ id: nextId(), from: "bot", text: dict.greeting }]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [voted, setVoted] = useState({});
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const topicRef = useRef(null);
  const alive = useRef(true);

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
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? menu.filter((it) => `${it.label} ${it.q || ""}`.toLowerCase().includes(q)) : menu;
  }, [menu, query]);
  const status = typing ? dict.typing : agentMode ? (fr ? "Conversation avec l'équipe" : "Chatting with the team") : (fr ? "Répond en quelques secondes" : "Replies in seconds");
  const goChat = () => { setTab("chat"); setAgentMode(false); setTimeout(() => inputRef.current?.focus(), 150); };
  const goTab = (k) => { setTab(k); if (k !== "chat") setAgentMode(false); };

  return (
    <div className={s.root}>
      <AnimatePresence>
        {teaser && !open && (
          <motion.div initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.24, ease: EASE }}
            className="hidden sm:flex fixed z-[190] right-6 items-start gap-3 w-[290px] rounded-2xl bg-surface text-ink border border-line shadow-[0_18px_40px_-14px_rgba(15,28,43,0.35)] p-3.5"
            style={{ bottom: `calc(5.75rem + ${OFFSET})` }}>
            <Mark size={34} dot />
            <button onClick={() => setOpen(true)} className="flex-1 text-left min-w-0">
              <span className="block text-[13.5px] font-semibold leading-tight">{fr ? "Une question ? Je suis là." : "Questions? I'm here."}</span>
              <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-soft">{fr ? "Avila répond tout de suite, ou vous met en relation avec l'équipe." : "Avila answers right away, or connects you with the team."}</span>
            </button>
            <button onClick={() => setTeaser(false)} aria-label={fr ? "Masquer" : "Dismiss"} className="-mr-1 -mt-1 w-7 h-7 rounded-full text-ink-faint hover:bg-latte-soft hover:text-ink flex items-center justify-center"><X size={14} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lanceur : bouton rond, discret ; masqué sur mobile quand le panneau est ouvert (le panneau a son propre bouton fermer). */}
      <motion.button onClick={() => setOpen((v) => !v)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.94 }} transition={{ type: "spring", stiffness: 400, damping: 22 }}
        className={`${s.launcher} fixed right-4 sm:right-6 z-[190] w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-full items-center justify-center ${open ? "hidden sm:flex" : "flex"}`}
        style={{ bottom: `calc(1.25rem + ${OFFSET})` }}
        aria-label={open ? (fr ? "Fermer l'assistante" : "Close assistant") : (fr ? "Ouvrir l'assistante" : "Open assistant")} aria-expanded={open}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={open ? "x" : "o"} initial={{ opacity: 0, rotate: -60, scale: 0.6 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} exit={{ opacity: 0, rotate: 60, scale: 0.6 }} transition={{ duration: 0.18 }} className="flex">
            {open ? <ChevronDown size={24} /> : <MessageCircle size={24} strokeWidth={2} />}
          </motion.span>
        </AnimatePresence>
        {!open && <span aria-hidden="true" className={`absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-[#3FB872] ring-2 ring-white ${s.pulse}`} />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.section role="dialog" aria-label={fr ? "Assistante H-Company" : "H-Company assistant"}
            initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 14, scale: 0.98 }} transition={{ duration: 0.26, ease: EASE }}
            style={{ "--av-bottom": `calc(5.75rem + ${OFFSET})` }}
            className={`${s.panel} fixed z-[190] inset-x-0 bottom-0 h-[min(88dvh,640px)] rounded-t-[24px] sm:inset-x-auto sm:right-6 sm:bottom-[var(--av-bottom)] sm:w-[380px] sm:h-[min(620px,calc(100dvh-var(--av-bottom)-1.5rem))] sm:rounded-[22px] origin-bottom-right bg-cream border border-line overflow-hidden flex flex-col text-ink`}>

            {/* Poignée visuelle de la feuille sur mobile */}
            <span aria-hidden="true" className={`sm:hidden absolute top-1.5 left-1/2 -translate-x-1/2 w-9 h-1 rounded-full z-10 ${tab === "home" ? "bg-white/40" : "bg-ink-faint/40"}`} />

            {tab === "home" ? (
              <div className={`flex-1 overflow-y-auto ${s.scroll}`}>
                <header className={`${s.hero} px-5 pt-6 pb-16`}>
                  <div className="relative z-[1] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Mark size={34} dot ring="ring-[#1E3350]" />
                      <span className="text-[13px] font-semibold tracking-tight opacity-95">H-Company</span>
                    </div>
                    <button onClick={() => setOpen(false)} aria-label={fr ? "Fermer" : "Close"} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"><X size={16} /></button>
                  </div>
                  <h2 className="relative z-[1] mt-7 text-[26px] font-semibold leading-[1.15] tracking-[-0.02em]">
                    <span className="opacity-70">{fr ? "Bonjour" : "Hello"}{first ? ` ${first}` : ""}</span><br />
                    {fr ? "Comment pouvons-nous vous aider ?" : "How can we help?"}
                  </h2>
                </header>

                <div className="relative -mt-10 px-4 pb-5 space-y-3">
                  <button onClick={goChat} className="group w-full flex items-center gap-3 rounded-2xl bg-surface border border-line p-4 text-left shadow-[0_6px_20px_-10px_rgba(15,28,43,0.25)] hover:border-coffee/50 transition">
                    <span className="flex-1 min-w-0">
                      <span className="block text-[14px] font-semibold">{fr ? "Posez une question" : "Ask a question"}</span>
                      <span className="mt-0.5 block text-[12.5px] text-ink-soft">{fr ? "Avila répond en quelques secondes" : "Avila replies in seconds"}</span>
                    </span>
                    <span className="w-9 h-9 rounded-full bg-coffee text-on-coffee flex items-center justify-center group-hover:translate-x-0.5 transition-transform"><ArrowRight size={16} /></span>
                  </button>

                  <button onClick={() => { setTab("chat"); setAgentMode(true); }} className="group w-full flex items-center gap-3 rounded-2xl bg-surface border border-line p-4 text-left hover:border-coffee/50 transition">
                    <span className="w-9 h-9 rounded-full bg-latte-soft text-coffee-dark flex items-center justify-center shrink-0"><UserRound size={17} /></span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[14px] font-semibold">{fr ? "Parler à l'équipe" : "Talk to the team"}</span>
                      <span className="mt-0.5 block text-[12.5px] text-ink-soft">{fr ? "Une personne vous répond ici" : "A person replies here"}</span>
                    </span>
                    <ChevronRight size={16} className="text-ink-faint group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  <div className="rounded-2xl bg-surface border border-line overflow-hidden">
                    <button onClick={() => goTab("help")} className="w-full flex items-center gap-2.5 px-4 py-3 text-left text-[13px] text-ink-faint border-b border-line hover:bg-latte-soft/60 transition-colors">
                      <Search size={15} />{fr ? "Rechercher dans l'aide" : "Search for help"}
                    </button>
                    <ul>
                      {menu.slice(0, 4).map((it) => (
                        <li key={it.key}>
                          <button onClick={() => ask(it.q || it.label)} className="group w-full flex items-center gap-3 px-4 py-3 text-left text-[13.5px] hover:bg-latte-soft/60 transition-colors">
                            <span className="flex-1">{it.label}</span>
                            <ChevronRight size={15} className="text-coffee group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <header className="shrink-0 bg-surface/90 backdrop-blur border-b border-line px-3 pt-4 sm:pt-3 pb-3 flex items-center gap-2">
                <button onClick={() => goTab("home")} aria-label={fr ? "Retour" : "Back"} className="w-8 h-8 rounded-full text-ink-soft hover:bg-latte-soft hover:text-ink flex items-center justify-center"><ChevronLeft size={19} /></button>
                {tab === "chat" ? (
                  <>
                    {agentMode ? <span className="w-9 h-9 rounded-full bg-latte-soft text-coffee-dark flex items-center justify-center shrink-0"><UserRound size={17} /></span> : <Mark size={36} dot />}
                    <div className="min-w-0 flex-1">
                      <p className="text-[14.5px] font-semibold leading-tight">{agentMode ? (fr ? "Équipe H-Company" : "H-Company team") : "Avila"}</p>
                      <p className="text-[12px] text-ink-soft truncate">{status}</p>
                    </div>
                  </>
                ) : (
                  <p className="flex-1 text-[15px] font-semibold">{fr ? "Centre d'aide" : "Help center"}</p>
                )}
                <button onClick={() => setOpen(false)} aria-label={fr ? "Fermer" : "Close"} className="w-8 h-8 rounded-full text-ink-soft hover:bg-latte-soft hover:text-ink flex items-center justify-center"><X size={17} /></button>
              </header>
            )}

            {tab === "chat" && agentMode && <div className={`flex-1 min-h-0 overflow-y-auto ${s.scroll}`}><SupportChat onBack={() => setAgentMode(false)} onNavigate={() => setOpen(false)} /></div>}

            {tab === "help" && (
              <div className={`flex-1 overflow-y-auto px-4 py-4 ${s.scroll}`}>
                <label className="flex items-center gap-2.5 rounded-xl bg-surface border border-line px-3.5 py-2.5 focus-within:border-coffee focus-within:ring-4 focus-within:ring-coffee/15 transition">
                  <Search size={15} className="text-ink-faint shrink-0" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={fr ? "Rechercher un sujet" : "Search a topic"} aria-label={fr ? "Rechercher un sujet" : "Search a topic"} style={{ outline: "none" }} className="flex-1 min-w-0 bg-transparent text-[13.5px] placeholder:text-ink-faint" />
                </label>
                <p className="mt-5 mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-faint">{fr ? `${filtered.length} sujet${filtered.length > 1 ? "s" : ""}` : `${filtered.length} topic${filtered.length > 1 ? "s" : ""}`}</p>
                <ul className="rounded-2xl bg-surface border border-line overflow-hidden divide-y divide-line">
                  {filtered.map((it) => (
                    <li key={it.key}><button onClick={() => ask(it.q || it.label)} className="group w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left text-[13.5px] hover:bg-latte-soft/60 transition-colors">{it.label}<ChevronRight size={15} className="text-coffee group-hover:translate-x-0.5 transition-transform" /></button></li>
                  ))}
                  {filtered.length === 0 && (
                    <li className="px-4 py-5 text-[13px] text-ink-soft">
                      {fr ? "Aucun sujet ne correspond." : "No matching topic."}{" "}
                      <button onClick={() => ask(query)} className="font-semibold text-coffee-dark hover:underline">{fr ? "Demander à Avila" : "Ask Avila"}</button>
                    </li>
                  )}
                </ul>
              </div>
            )}

            {tab === "chat" && !agentMode && (
              <>
                <div ref={scrollRef} className={`flex-1 overflow-y-auto px-4 py-5 space-y-3.5 ${s.scroll}`} aria-live="polite">
                  <div className="flex flex-col items-center text-center pb-2">
                    <Mark size={44} />
                    <p className="mt-2 text-[13px] font-semibold">Avila</p>
                    <p className="text-[11.5px] text-ink-faint">{fr ? "Assistante H-Company" : "H-Company assistant"}</p>
                  </div>
                  {messages.map((m, i) => {
                    const mine = m.from === "user";
                    const showMark = !mine && (i === messages.length - 1 || messages[i + 1]?.from !== "bot");
                    return (
                      <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: EASE }} className={`flex items-end gap-2 ${mine ? "justify-end" : "pr-8"}`}>
                        {!mine && (showMark ? <Mark size={26} /> : <span className="w-[26px] shrink-0" />)}
                        <div className={`min-w-0 ${mine ? "max-w-[82%]" : ""}`}>
                          <div className={`px-3.5 py-2.5 text-[14px] leading-[1.5] whitespace-pre-line break-words ${mine ? "bg-coffee text-on-coffee rounded-[18px] rounded-br-md" : "bg-surface border border-line rounded-[18px] rounded-bl-md"}`}>{m.text}</div>
                          {m.links?.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{m.links.map((l) => <Link key={l.to + l.label} to={l.to} onClick={() => setOpen(false)} className="inline-flex items-center gap-1 rounded-full bg-latte-soft px-3 py-1.5 text-[12px] font-semibold text-coffee-dark hover:bg-latte-light transition-colors">{l.label}<ArrowRight size={12} /></Link>)}</div>}
                          {m.entryId && (
                            <div className="mt-1.5 flex items-center gap-0.5 text-ink-faint">
                              <span className="text-[11px] mr-1">{fr ? "Cette réponse vous a aidé ?" : "Was this helpful?"}</span>
                              {[[true, ThumbsUp, fr ? "Utile" : "Helpful"], [false, ThumbsDown, fr ? "Pas utile" : "Not helpful"]].map(([v, Ic, l]) => (
                                <button key={String(v)} onClick={() => vote(m, v)} disabled={voted[m.id] != null} aria-label={l} aria-pressed={voted[m.id] === v} className={`w-7 h-7 rounded-full flex items-center justify-center hover:bg-latte-soft disabled:cursor-default ${voted[m.id] === v ? "bg-latte-soft text-coffee-dark" : ""}`}><Ic size={13} /></button>
                              ))}
                            </div>
                          )}
                          {(m.escalate || m.agentOffer) && <button onClick={() => setAgentMode(true)} className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] font-semibold text-coffee-dark hover:bg-latte-soft"><UserRound size={12} />{fr ? "Parler à l'équipe" : "Talk to the team"}</button>}
                          {m.suggestions?.length > 0 && m.id === last.id && !typing && <div className="mt-2.5 flex flex-wrap gap-1.5">{m.suggestions.map((sg) => <button key={sg} onClick={() => ask(sg)} className="text-[12.5px] font-medium text-coffee-dark bg-surface border border-coffee/30 hover:bg-latte-soft hover:border-coffee/60 rounded-full px-3 py-1.5 text-left transition-colors">{sg}</button>)}</div>}
                        </div>
                      </motion.div>
                    );
                  })}
                  {typing && (
                    <div className="flex items-end gap-2" role="status" aria-label={dict.typing}>
                      <Mark size={26} />
                      <div className="flex items-center gap-1 px-4 py-3.5 rounded-[18px] rounded-bl-md bg-surface border border-line">
                        {[0, 1, 2].map((i) => <motion.span key={i} className="w-1.5 h-1.5 rounded-full bg-coffee" animate={{ y: [0, -3, 0], opacity: [0.35, 1, 0.35] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.14 }} />)}
                      </div>
                    </div>
                  )}
                </div>
                <div className="shrink-0 bg-surface border-t border-line px-3 pt-2.5 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
                  <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex items-center gap-2 rounded-full border border-line bg-cream pl-4 pr-1 py-1 focus-within:border-coffee focus-within:ring-4 focus-within:ring-coffee/15 transition">
                    <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder={dict.inputPlaceholder} maxLength={500} aria-label={dict.inputPlaceholder} style={{ outline: "none" }} className="flex-1 min-w-0 bg-transparent text-[14px] py-2 placeholder:text-ink-faint" />
                    <button type="submit" disabled={!input.trim() || typing} aria-label={fr ? "Envoyer" : "Send"} className="w-9 h-9 rounded-full bg-coffee text-on-coffee flex items-center justify-center shrink-0 hover:brightness-110 disabled:opacity-30 transition"><ArrowUp size={17} strokeWidth={2.4} /></button>
                  </form>
                  <p className="mt-1.5 flex items-center justify-center gap-1 text-[10.5px] text-ink-faint"><ShieldCheck size={11} />{fr ? "Assistante automatique, sans IA externe. En cas de doute, elle vous oriente vers l'équipe." : "Automated assistant, no external AI. When unsure, it points you to the team."}</p>
                </div>
              </>
            )}

            {/* Navigation basse, façon applications de messagerie */}
            <nav aria-label="Assistant" className="shrink-0 grid grid-cols-3 bg-surface border-t border-line pb-[env(safe-area-inset-bottom)]">
              {TABS.map(([k, Ic, f, e]) => (
                <button key={k} onClick={() => goTab(k)} aria-current={tab === k ? "page" : undefined}
                  className={`flex flex-col items-center gap-0.5 pt-2.5 pb-2 text-[11px] font-semibold transition-colors ${tab === k ? "text-coffee-dark" : "text-ink-faint hover:text-ink"}`}>
                  <Ic size={19} strokeWidth={tab === k ? 2.3 : 1.8} />{fr ? f : e}
                </button>
              ))}
            </nav>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
