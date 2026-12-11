"use client";
import LocalLink from "@/components/LocalLink.jsx";
// Console d'administration — aperçu de conception « bleu ardoise » (données fictives, aucune action).
// La vraie page /admin (composants portés de Vite, verrou AdminConfirmGate) reste inchangée ; elle reçoit seulement la palette.
import { useMemo, useState } from "react";
import {
  Users, Wallet, Globe2, Megaphone, Bot, Crown, ClipboardList, Compass, Layers, PlayCircle, ShoppingBag, BedDouble, Bus,
  UtensilsCrossed, Mountain, GraduationCap, ShieldCheck, Search, Bell, Menu, X, Download, RefreshCw, Inbox, CheckCircle2,
  Timer, Percent, ArrowRight, ChevronRight, LogOut,
} from "lucide-react";
import Logo from "@/components/brand/Logo.jsx";
import ThemeToggle from "@/components/layout/ThemeToggle.jsx";
import { Card, Kpi, BarChart, Status, Avatar, PreviewBar, styles as s, cx } from "./widgets.jsx";

// Mêmes rubriques que la barre latérale admin portée (AdminSidebar), regroupées.
const GROUPS = [
  ["Pilotage", [["applications", "Candidatures", Users, 18], ["requests", "Toutes les demandes", ClipboardList, 7], ["serviceRequests", "Abonnements clients", Compass, 4], ["agents", "Agents", ShieldCheck]]],
  ["Finance", [["money", "H-Money", Wallet], ["geo", "Pays & taux", Globe2], ["promos", "Publicités", Megaphone]]],
  ["Services", [["serviceCatalog", "Catalogue services", Layers], ["learning", "H-Learning", PlayCircle], ["shopping", "H-Shopping", ShoppingBag, 3], ["lodging", "H-Logement", BedDouble], ["transport", "H-Transport", Bus], ["restaurant", "H-Food", UtensilsCrossed, 2], ["tourism", "H-Tourisme", Mountain]]],
  ["Plateforme", [["assistant", "Assistante", Bot], ["partnerHub", "Invitations & plans", Crown], ["trainingRequests", "Formations d'équipe", GraduationCap, 1]]],
];

const DAYS = [6, 9, 7, 11, 8, 4, 3, 10, 12, 9, 14, 11, 6, 13].map((v, i) => ({ v, l: `${i + 28 > 30 ? i - 2 : i + 28} ${i + 28 > 30 ? "déc." : "nov."}`, short: `${i + 28 > 30 ? i - 2 : i + 28}` }));

const APPS = [
  { co: "Kafue Logistics", who: "Transport · Lusaka", plan: "Pro", st: "pending", when: "il y a 8 min" },
  { co: "Mama Africa Kitchen", who: "H-Food · Ndola", plan: "Essentiel", st: "pending", when: "il y a 35 min" },
  { co: "Zambezi Lodge", who: "H-Logement · Livingstone", plan: "Pro", st: "approved", when: "il y a 2 h" },
  { co: "Copperbelt Tech", who: "Services · Kitwe", plan: "Entreprise", st: "pending", when: "il y a 4 h" },
  { co: "Chilenje Fashion", who: "H-Shopping · Lusaka", plan: "Essentiel", st: "rejected", when: "hier" },
  { co: "Lusaka Language Hub", who: "H-Learning · Lusaka", plan: "Pro", st: "approved", when: "hier" },
];
const ST = { pending: ["warn", "En attente"], approved: ["ok", "Approuvée"], rejected: ["bad", "Non retenue"] };
const FILTERS = [["all", "Toutes"], ["pending", "En attente"], ["approved", "Approuvées"], ["rejected", "Non retenues"]];

const TODO = [
  ["Candidatures à examiner", 18, Users], ["Demandes clients ouvertes", 7, ClipboardList], ["Abonnements à valider", 4, Compass], ["Produits H-Shopping signalés", 3, ShoppingBag],
];

const FEED = [
  ["Zambezi Lodge approuvée", "par Admin · il y a 2 h", "ok"],
  ["Taux ZMW → USD mis à jour", "H-Money · il y a 3 h", "info"],
  ["Nouvelle publicité programmée", "Publicités · il y a 5 h", "info"],
  ["Chilenje Fashion non retenue", "par Admin · hier", "bad"],
];

function Sidebar({ view, setView, onClose }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-4">
        <LocalLink href="/app" className="flex items-center gap-2.5"><Logo size={28} /><span className="text-[1.05rem] font-semibold tracking-tight">H-Company</span><span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/70">Admin</span></LocalLink>
        {onClose && <button type="button" onClick={onClose} aria-label="Fermer le menu" className="grid h-9 w-9 place-items-center rounded-lg text-white/70 hover:bg-white/10"><X size={18} /></button>}
      </div>
      <nav aria-label="Navigation admin" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {GROUPS.map(([g, items]) => (
          <div key={g}>
            <p className={cx(s.sideLabel, "px-3")}>{g}</p>
            <ul className="mt-2 space-y-0.5">
              {items.map(([k, l, I, n]) => (
                <li key={k}><button type="button" onClick={() => { setView(k); onClose?.(); }} aria-current={view === k ? "page" : undefined} className={s.sideItem}>
                  <I size={17} aria-hidden="true" className="shrink-0" /><span className="truncate">{l}</span>{n ? <span className={s.sideCount}>{n}</span> : null}
                </button></li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="flex items-center gap-3 border-t border-white/10 p-4">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--side-accent)] text-sm font-semibold text-[#0B0A09]">A</span>
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">Administrateur</p><p className="truncate text-xs text-white/55">Compte de démonstration</p></div>
        <span aria-hidden="true" className="text-white/50"><LogOut size={16} /></span>
      </div>
    </div>
  );
}

export default function AdminConsole() {
  const [view, setView] = useState("applications");
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState(false);
  const rows = useMemo(() => APPS.filter((a) => (filter === "all" || a.st === filter) && (a.co + a.who).toLowerCase().includes(q.trim().toLowerCase())), [filter, q]);
  const label = GROUPS.flatMap(([, i]) => i).find(([k]) => k === view)?.[1];

  return (
    <div lang="fr" data-no-translate className={cx(s.slate, "min-h-screen lg:grid lg:grid-cols-[16rem_1fr]")}>
      <aside className={cx(s.side, "hidden lg:block")}><div className="sticky top-0 h-screen"><Sidebar view={view} setView={setView} /></div></aside>
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu admin">
          <button type="button" aria-label="Fermer le menu" className="absolute inset-0 bg-[#060E18]/60 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <aside className={cx(s.side, "relative h-full w-[17rem] max-w-[85vw]")}><Sidebar view={view} setView={setView} onClose={() => setDrawer(false)} /></aside>
        </div>
      )}

      <div className="min-w-0">
        <PreviewBar>Données fictives. La vraie console reste derrière le verrou de /admin et s&apos;affichera dans ce style une fois la session branchée.</PreviewBar>
        <header className={cx(s.topbar, "sticky top-0 z-30 flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8")}>
          <button type="button" onClick={() => setDrawer(true)} aria-label="Ouvrir le menu" className={cx(s.iconBtn, "lg:hidden")}><Menu size={19} /></button>
          <label className={cx(s.search, "flex-1 md:max-w-md")}>
            <Search size={16} aria-hidden="true" className="shrink-0" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une entreprise, un service…" aria-label="Rechercher" />
            <span className={cx(s.kbd, "hidden sm:inline")}>Ctrl K</span>
          </label>
          <div className="ml-auto flex items-center gap-1">
            <button type="button" aria-label="Notifications (3 nouvelles)" className={cx(s.iconBtn, "relative")}><Bell size={18} /><span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#E5484D] ring-2 ring-[var(--color-surface)]" /></button>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto max-w-[1360px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <nav aria-label="Fil d'Ariane" className="flex items-center gap-1.5 text-xs text-ink-faint"><span>Administration</span><ChevronRight size={12} aria-hidden="true" /><span className="text-ink-soft">{label}</span></nav>
              <h1 className="mt-1.5 text-[1.75rem] font-semibold leading-tight tracking-[-0.025em] sm:text-[2rem]">{view === "applications" ? "Bonjour, Administrateur" : label}</h1>
              <p className="mt-1 text-sm text-ink-soft">Jeudi 11 décembre · 18 candidatures attendent une décision.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={cx(s.btn, s.btnGhost)}><RefreshCw size={15} aria-hidden="true" />Actualiser</button>
              <button type="button" aria-disabled="true" title="Non branché dans l'aperçu" className={cx(s.btn, s.btnPrimary)}><Download size={15} aria-hidden="true" />Exporter en CSV</button>
            </div>
          </div>

          {view !== "applications" ? (
            <Card className="mt-6" bodyClass="px-6 py-16 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-latte-soft text-coffee"><Layers size={20} aria-hidden="true" /></span>
              <h2 className="mt-4 text-lg font-semibold">{label}</h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-soft">Ce panneau garde ses fonctions actuelles et prend la même palette, les mêmes cartes et les mêmes tableaux.</p>
              <button type="button" onClick={() => setView("applications")} className={cx(s.btn, s.btnGhost, "mt-5")}>Revenir aux candidatures<ArrowRight size={15} aria-hidden="true" /></button>
            </Card>
          ) : (
            <>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Kpi label="En attente" value="18" delta="+5" hint="depuis hier" icon={Inbox} trend={[9, 11, 10, 12, 13, 14, 16, 18]} />
                <Kpi label="Approuvées (30 j)" value="42" delta="+16 %" icon={CheckCircle2} trend={[22, 25, 27, 30, 31, 35, 38, 42]} style={{ animationDelay: "60ms" }} />
                <Kpi label="Taux d'approbation" value="78 %" delta="+3 pts" icon={Percent} trend={[70, 72, 71, 74, 75, 76, 77, 78]} style={{ animationDelay: "120ms" }} />
                <Kpi label="Délai moyen de réponse" value="1,8 j" delta="−0,4 j" icon={Timer} hint="objectif 2 j" style={{ animationDelay: "180ms" }} />
              </div>

              <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
                <Card title="Candidatures reçues" sub="14 derniers jours">
                  <BarChart data={DAYS} height={380} label="Candidatures reçues par jour" />
                </Card>
                <Card title="À traiter" sub="Tout ce qui attend une action">
                  <ul className="-mx-2 space-y-0.5">
                    {TODO.map(([l, n, I]) => (
                      <li key={l}><span className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-latte-soft">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-latte-soft text-coffee"><I size={15} aria-hidden="true" /></span>
                        <span className="min-w-0 flex-1 truncate">{l}</span><span className="font-semibold tabular-nums">{n}</span>
                      </span></li>
                    ))}
                  </ul>
                  <div className="mt-4 border-t border-line pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">Activité récente</p>
                    <ul className="mt-3 space-y-3">
                      {FEED.map(([t, d, tone]) => (
                        <li key={t} className="flex gap-3">
                          <span className={cx("mt-1.5 h-2 w-2 shrink-0 rounded-full", tone === "ok" ? "bg-[var(--ok-ink)]" : tone === "bad" ? "bg-[var(--bad-ink)]" : "bg-coffee")} aria-hidden="true" />
                          <div className="min-w-0"><p className="text-sm">{t}</p><p className="text-xs text-ink-faint">{d}</p></div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              </div>

              <Card className="mt-4" title="Candidatures partenaires" sub={`${rows.length} résultat${rows.length > 1 ? "s" : ""}`} bodyClass="pt-3"
                action={<div className="hidden gap-1.5 sm:flex">{FILTERS.map(([k, l]) => <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={s.chip}>{l}</button>)}</div>}>
                <div className="flex gap-1.5 overflow-x-auto px-5 pb-3 sm:hidden">{FILTERS.map(([k, l]) => <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={s.chip}>{l}</button>)}</div>
                <div className="overflow-x-auto">
                  <table className={s.table}>
                    <caption className="sr-only">Candidatures partenaires</caption>
                    <thead><tr><th scope="col">Entreprise</th><th scope="col" className="hidden md:table-cell">Formule</th><th scope="col">Statut</th><th scope="col" className="hidden sm:table-cell">Reçue</th><th scope="col"><span className="sr-only">Action</span></th></tr></thead>
                    <tbody>
                      {rows.map((a) => (
                        <tr key={a.co}>
                          <td><div className="flex items-center gap-3"><Avatar name={a.co} /><div className="min-w-0"><p className="truncate font-medium">{a.co}</p><p className="truncate text-xs text-ink-faint">{a.who}</p></div></div></td>
                          <td className="hidden text-ink-soft md:table-cell">{a.plan}</td>
                          <td><Status tone={ST[a.st][0]}>{ST[a.st][1]}</Status></td>
                          <td className="hidden whitespace-nowrap text-ink-soft sm:table-cell">{a.when}</td>
                          <td className="text-right"><span aria-disabled="true" title="Non branché dans l'aperçu" className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-medium text-coffee">Examiner<ChevronRight size={15} aria-hidden="true" /></span></td>
                        </tr>
                      ))}
                      {!rows.length && <tr><td colSpan={5} className="py-10 text-center text-ink-soft">Aucune candidature ne correspond.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
