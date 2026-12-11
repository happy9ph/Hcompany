"use client";
// Assistante Avila, refonte v4 (décembre 2026) : fenêtre compacte (380 × 600 sur ordinateur, plein écran sur mobile),
// palette bleu ardoise de /infos v4, lanceur rond discret. Même comportement que le chatbot du port, qu'elle remplace
// à l'affichage : réponses apprises par le serveur d'abord, sinon moteur local de questions fréquentes, sinon relais
// vers l'équipe (SupportChat). Le port (src/port/components/chatbot/Chatbot.jsx) n'est pas modifié.
// Une page peut l'ouvrir avec window.dispatchEvent(new CustomEvent(OPEN_ASSISTANT_EVENT, { detail: { question } })).
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUp, MessageCircle, Search, ThumbsDown, ThumbsUp, UserRound, X } from "lucide-react";
import { Link } from "@/port/router.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { useUser } from "@/port/context/Usercontext.jsx";
import { useTheme } from "@/port/context/ThemeContext.jsx";
import { displayName } from "@/port/components/app/AccountMenu.jsx";
import { CHATBOT } from "@/port/i18n/chatbot.js";
import { answer } from "@/port/i18n/chatbotEngine.js";
import { api } from "@/port/lib/api.js";
import SupportChat from "@/port/components/support/SupportChat.jsx";
import pal from "../infos/infos.module.css";
import { OPEN_ASSISTANT_EVENT } from "./events.js";

let msgId = 0;
const nextId = () => ++msgId;
const EASE = [0.22, 1, 0.36, 1];
const BOTTOM = "calc(1.25rem + max(var(--hc-bar,0px),var(--hc-cookie,0px)) + var(--hc-ad,0px))";

const T = {
  fr: {
    hello: "Bonjour", sub: "Comment pouvons-nous vous aider ?", online: "En ligne", role: "Assistante H-Company", team: "Équipe H-Company",
    teamStatus: "Conversation avec l'équipe", ask: "Posez votre question…", popular: "Questions fréquentes", search: "Rechercher dans l'aide",
    talk: "Parler à l'équipe", talkSub: "Une personne vous répond, en français ou en anglais.", open: "Ouvrir", back: "Retour",
    openA: "Ouvrir l'assistante", closeA: "Fermer l'assistante", close: "Fermer", send: "Envoyer", teaser: "Une question ?", teaserSub: "Avila vous répond tout de suite.",
    dismiss: "Masquer", helpful: "Cette réponse vous a aidé ?", yes: "Utile", no: "Pas utile", thanks: "Merci pour le retour, je note. Voulez-vous parler à un agent ?",
    note: "Assistante automatique, sans IA externe. En cas de doute, elle vous oriente vers l'équipe.", label: "Assistante H-Company",
  },
  en: {
    hello: "Hello", sub: "How can we help?", online: "Online", role: "H-Company assistant", team: "H-Company team",
    teamStatus: "Chatting with the team", ask: "Ask your question…", popular: "Popular questions", search: "Search help",
    talk: "Talk to the team", talkSub: "A person replies, in French or English.", open: "Open", back: "Back",
    openA: "Open assistant", closeA: "Close assistant", close: "Close", send: "Send", teaser: "Any questions?", teaserSub: "Avila answers right away.",
    dismiss: "Dismiss", helpful: "Was this helpful?", yes: "Helpful", no: "Not helpful", thanks: "Thanks for the feedback. Would you like to talk to an agent?",
    note: "Automated assistant, no external AI. When unsure, it points you to the team.", label: "H-Company assistant",
  },
};

function Avatar({ size = "md" }) {
  const cls = size === "sm" ? "h-7 w-7 rounded-lg text-sm" : size === "lg" ? "h-10 w-10 rounded-xl text-lg" : "h-9 w-9 rounded-xl text-base";
  return <span aria-hidden="true" className={`${cls} flex shrink-0 items-center justify-center bg-[linear-gradient(145deg,#4A6A90,#15202D)] font-display text-white`}>A</span>;
}

export default function Assistant() {
  const { lang } = useLanguage();
  const { user } = useUser();
  const { effective } = useTheme();
  const fr = lang !== "en";
  const L = T[lang] || T.fr;
  const dict = CHATBOT[lang] || CHATBOT.fr;
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [view, setView] = useState("home"); // home | chat | agent
  const [messages, setMessages] = useState(() => [{ id: nextId(), from: "bot", text: dict.greeting }]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [voted, setVoted] = useState({});
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const topicRef = useRef(null);
  const alive = useRef(true);
  const askRef = useRef(null);

  useEffect(() => {
    const on = setTimeout(() => setTeaser(true), 5000), off = setTimeout(() => setTeaser(false), 14000);
    return () => { clearTimeout(on); clearTimeout(off); };
  }, []);
  useEffect(() => { if (open) setTeaser(false); }, [open]);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { topicRef.current = null; setTyping(false); setMessages([{ id: nextId(), from: "bot", text: dict.greeting }]); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [lang]);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages, typing, view]);
  useEffect(() => { if (open && view === "chat") { const t = setTimeout(() => inputRef.current?.focus(), 200); return () => clearTimeout(t); } return undefined; }, [open, view]);
  useEffect(() => { if (!open) return undefined; const k = (e) => e.key === "Escape" && setOpen(false); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open]);
  // Ouverture depuis une page (bouton « Poser une question »), avec éventuellement une question déjà posée.
  useEffect(() => {
    const onOpen = (e) => { setOpen(true); const q = e.detail?.question; if (q) askRef.current?.(q); else setView("chat"); };
    window.addEventListener(OPEN_ASSISTANT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_ASSISTANT_EVENT, onOpen);
  }, []);

  async function ask(text) {
    const clean = text.trim();
    if (!clean || typing) return;
    setView("chat");
    setMessages((m) => [...m, { id: nextId(), from: "user", text: clean }]);
    setInput(""); setTyping(true);
    let reply = null, escalate = false;
    try {
      const r = await api.assistant.ask(clean, lang);
      if (r.answer) reply = { text: r.answer, entryId: r.entry_id, links: r.link ? [{ to: r.link, label: L.open }] : [], suggestions: (r.related || []).map((x) => x.title).slice(0, 3) };
      else escalate = true;
    } catch { /* l'assistante locale prend le relais */ }
    if (!reply) {
      const r = answer(clean, lang, { topic: topicRef.current });
      topicRef.current = r.topic;
      reply = { text: r.text, links: r.links, suggestions: r.suggestions };
    }
    await new Promise((res) => setTimeout(res, Math.min(700, 250 + reply.text.length)));
    if (!alive.current) return;
    setTyping(false);
    setMessages((m) => [...m, { id: nextId(), from: "bot", escalate, ...reply }]);
  }
  askRef.current = ask;

  function vote(m, helpful) {
    if (!m.entryId || voted[m.id] != null) return;
    setVoted((v) => ({ ...v, [m.id]: helpful }));
    api.assistant.feedback(m.entryId, helpful).catch(() => {});
    if (!helpful) setMessages((x) => [...x, { id: nextId(), from: "bot", text: L.thanks, agentOffer: true }]);
  }

  const first = displayName(user).split(" ")[0];
  const menu = dict.menu;
  const last = messages[messages.length - 1];
  const inChat = view === "chat";
  const title = view === "agent" ? L.team : "Avila";
  const status = typing ? dict.typing : view === "agent" ? L.teamStatus : `${L.online} · ${L.role}`;

  return (
    <div className={effective === "dark" ? pal.slateDark : pal.slate}>
      <AnimatePresence>
        {teaser && !open && (
          <motion.div initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.25, ease: EASE }}
            style={{ bottom: `calc(${BOTTOM} + 4.25rem)` }}
            className="fixed right-5 z-[190] hidden items-center gap-2 rounded-2xl rounded-br-md bg-surface py-2.5 pl-4 pr-2 text-sm text-ink shadow-[0_20px_50px_-20px_rgba(17,27,39,0.45)] ring-1 ring-line sm:flex">
            <button type="button" onClick={() => setOpen(true)} className="text-left">
              <span className="block font-semibold leading-tight">{L.teaser}</span>
              <span className="block text-xs text-ink-soft">{L.teaserSub}</span>
            </button>
            <button type="button" onClick={() => setTeaser(false)} aria-label={L.dismiss} className="flex h-6 w-6 items-center justify-center rounded-full text-ink-faint hover:bg-latte-soft"><X size={13} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lanceur rond, discret : bulle de conversation qui pivote en croix à l'ouverture. */}
      <motion.button type="button" onClick={() => setOpen((v) => !v)} whileHover={{ y: -2 }} whileTap={{ scale: 0.94 }}
        style={{ bottom: BOTTOM }} aria-label={open ? L.closeA : L.openA} aria-expanded={open}
        className={`fixed right-5 z-[190] h-14 w-14 items-center justify-center rounded-full bg-ink text-cream shadow-[0_16px_36px_-12px_rgba(17,27,39,0.6)] ring-1 ring-white/10 ${open ? "hidden sm:flex" : "flex"}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={open ? "x" : "c"} initial={{ rotate: -90, opacity: 0, scale: 0.6 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 90, opacity: 0, scale: 0.6 }} transition={{ duration: 0.2 }} className="flex">
            {open ? <X size={22} /> : <MessageCircle size={22} />}
          </motion.span>
        </AnimatePresence>
        {!open && <span aria-hidden="true" className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full bg-[#34C17B] ring-2 ring-ink" />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.section role="dialog" aria-label={L.label}
            initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.97 }} transition={{ duration: 0.24, ease: EASE }}
            style={{ "--b": BOTTOM }}
            className="fixed inset-0 z-[190] flex origin-bottom-right flex-col overflow-hidden bg-cream text-ink sm:inset-auto sm:bottom-[calc(var(--b)+4.5rem)] sm:right-5 sm:h-[600px] sm:max-h-[calc(100vh-8rem)] sm:w-[380px] sm:rounded-[1.5rem] sm:shadow-[0_40px_90px_-30px_rgba(17,27,39,0.55)] sm:ring-1 sm:ring-line">

            {/* En-tête */}
            <header className="flex shrink-0 items-center gap-3 border-b border-line bg-surface px-4 py-3.5">
              {view !== "home" ? (
                <button type="button" onClick={() => setView("home")} aria-label={L.back} className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-latte-soft hover:text-ink"><ArrowLeft size={18} /></button>
              ) : null}
              <span className="relative"><Avatar /><span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-[#34C17B] ring-2 ring-surface" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-[0.95rem] font-semibold leading-tight text-ink">{title}</p>
                <p className="truncate text-xs text-ink-soft" aria-live="polite">{status}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label={L.close} className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-latte-soft hover:text-ink"><X size={18} /></button>
            </header>

            {view === "agent" && <div className="flex min-h-0 flex-1 flex-col bg-surface"><SupportChat onBack={() => setView("chat")} onNavigate={() => setOpen(false)} /></div>}

            {view === "home" && (
              <div className="flex-1 overflow-y-auto">
                <div className="bg-surface px-5 pb-6 pt-6">
                  <h2 className="font-display text-[1.9rem] leading-[1.1] text-ink">{L.hello}{first ? `, ${first}` : ""}.</h2>
                  <p className="mt-1 text-ink-soft">{L.sub}</p>
                  <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="mt-5 flex items-center gap-2 rounded-2xl bg-cream px-3.5 ring-1 ring-line transition focus-within:ring-2 focus-within:ring-coffee/50">
                    <Search size={16} aria-hidden="true" className="shrink-0 text-ink-faint" />
                    <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={L.search} maxLength={500} aria-label={L.search} style={{ outline: "none" }} className="min-w-0 flex-1 bg-transparent py-3 text-sm text-ink outline-none placeholder:text-ink-faint" />
                    {input.trim() && <button type="submit" aria-label={L.send} className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-cream"><ArrowUp size={14} /></button>}
                  </form>
                </div>
                <div className="px-5 py-5">
                  <p className="text-xs font-semibold text-ink-faint">{L.popular}</p>
                  <ul className="mt-2 overflow-hidden rounded-2xl bg-surface ring-1 ring-line">
                    {menu.slice(0, 6).map((it) => (
                      <li key={it.key} className="border-b border-line last:border-0">
                        <button type="button" onClick={() => ask(it.q || it.label)} className="group flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-ink transition-colors hover:bg-latte-soft/60">
                          <span className="flex-1">{it.label}</span>
                          <ArrowRight size={14} aria-hidden="true" className="text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-coffee" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button type="button" onClick={() => setView("agent")} className="group mt-4 flex w-full items-center gap-3 rounded-2xl bg-surface p-4 text-left ring-1 ring-line transition hover:ring-coffee/40">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-latte-soft text-coffee"><UserRound size={18} aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-ink">{L.talk}</span><span className="block text-xs text-ink-soft">{L.talkSub}</span></span>
                    <ArrowRight size={15} aria-hidden="true" className="text-ink-faint transition-transform group-hover:translate-x-0.5" />
                  </button>
                  {messages.length > 1 && (
                    <button type="button" onClick={() => setView("chat")} className="mt-3 w-full rounded-2xl px-4 py-3 text-sm font-medium text-coffee-dark hover:bg-latte-soft/60">{fr ? "Reprendre la conversation" : "Resume the conversation"}</button>
                  )}
                </div>
              </div>
            )}

            {inChat && (
              <>
                <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5" aria-live="polite">
                  {messages.map((m) => (
                    <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className={`flex items-start gap-2 ${m.from === "user" ? "justify-end" : "max-w-[92%]"}`}>
                      {m.from === "bot" && <Avatar size="sm" />}
                      <div className={`min-w-0 ${m.from === "user" ? "max-w-[85%]" : ""}`}>
                        <div className={`whitespace-pre-line break-words px-3.5 py-2.5 text-[0.9rem] leading-relaxed ${m.from === "user" ? "rounded-2xl rounded-br-md bg-ink text-cream" : "rounded-2xl rounded-bl-md bg-surface text-ink ring-1 ring-line"}`}>{m.text}</div>
                        {m.links?.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{m.links.map((l) => <Link key={l.to + l.label} to={l.to} onClick={() => setOpen(false)} className="inline-flex items-center gap-1 rounded-full bg-latte-soft px-3 py-1.5 text-xs font-medium text-coffee-dark transition-colors hover:bg-latte-light">{l.label}<ArrowRight size={12} /></Link>)}</div>}
                        {m.entryId && (
                          <div className="mt-1.5 flex items-center gap-1 text-ink-faint">
                            <span className="mr-1 text-[11px]">{L.helpful}</span>
                            {[[true, ThumbsUp, L.yes], [false, ThumbsDown, L.no]].map(([v, Ic, l]) => (
                              <button key={String(v)} type="button" onClick={() => vote(m, v)} disabled={voted[m.id] != null} aria-label={l} aria-pressed={voted[m.id] === v} className={`flex h-7 w-7 items-center justify-center rounded-lg hover:bg-latte-soft disabled:cursor-default ${voted[m.id] === v ? "bg-latte-soft text-coffee-dark" : ""}`}><Ic size={13} /></button>
                            ))}
                          </div>
                        )}
                        {(m.escalate || m.agentOffer) && <button type="button" onClick={() => setView("agent")} className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-medium text-coffee-dark ring-1 ring-line hover:bg-latte-soft"><UserRound size={12} />{L.talk}</button>}
                        {m.suggestions?.length > 0 && m.id === last.id && !typing && <div className="mt-2.5 flex flex-wrap gap-1.5">{m.suggestions.map((sg) => <button key={sg} type="button" onClick={() => ask(sg)} className="rounded-full px-3 py-1.5 text-left text-xs text-ink ring-1 ring-line transition-colors hover:bg-surface hover:ring-coffee/50">{sg}</button>)}</div>}
                      </div>
                    </motion.div>
                  ))}
                  {typing && <div className="ml-9 flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md bg-surface px-4 py-3 ring-1 ring-line" role="status" aria-label={dict.typing}>{[0, 1, 2].map((i) => <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-coffee" animate={{ opacity: [0.25, 1, 0.25] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} />)}</div>}
                </div>
                <div className="shrink-0 border-t border-line bg-surface px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
                  <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex items-end gap-2 rounded-2xl bg-cream py-1.5 pl-4 pr-1.5 ring-1 ring-line transition focus-within:ring-2 focus-within:ring-coffee/50">
                    <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder={L.ask} maxLength={500} aria-label={L.ask} style={{ outline: "none" }} className="min-w-0 flex-1 bg-transparent py-2 text-sm text-ink outline-none placeholder:text-ink-faint" />
                    <button type="submit" disabled={!input.trim() || typing} aria-label={L.send} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-cream transition hover:bg-coffee-dark disabled:opacity-30"><ArrowUp size={16} /></button>
                  </form>
                  <p className="mt-2 text-center text-[10.5px] leading-snug text-ink-faint">{L.note}</p>
                </div>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
