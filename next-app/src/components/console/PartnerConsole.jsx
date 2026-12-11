"use client";
import LocalLink from "@/components/LocalLink.jsx";
// Tableau de bord partenaire — refonte « bleu ardoise » (aperçu de conception, données fictives).
// Mêmes rubriques que l'espace partenaire porté de Vite (Mon espace, Modules, Promotions, Offres, Contrat, Activité, Carte QR).
import { useState } from "react";
import {
  ShoppingBag, Banknote, Clock, Star, Plus, Store, ArrowRight, CheckCircle2, Circle, Tag, FileText, QrCode, Megaphone,
  Blocks, Activity, LayoutGrid, Download, ChevronRight, Sparkles,
} from "lucide-react";
import { Card, Kpi, BarChart, Ring, Status, Avatar, styles as s, cx } from "./widgets.jsx";

const TABS = [
  { key: "overview", label: "Vue d'ensemble", icon: LayoutGrid },
  { key: "modules", label: "Modules", icon: Blocks },
  { key: "promos", label: "Promotions", icon: Megaphone },
  { key: "offers", label: "Offres", icon: Tag },
  { key: "contract", label: "Contrat", icon: FileText },
  { key: "activity", label: "Activité", icon: Activity },
  { key: "qr", label: "Carte QR", icon: QrCode },
];

const zmw = (v) => `${v.toLocaleString("fr-FR")} ZMW`;
const kzmw = (v) => (v >= 1000 ? `${(v / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} k` : `${v}`);

const WEEKS = [8200, 9100, 8700, 10400, 9800, 11200, 10900, 12100, 11600, 12900, 13400, 14250].map((v, i) => ({ v, l: `Semaine ${i + 1}`, short: `S${i + 1}` }));

const ORDERS = [
  { ref: "EX-1062", who: "Mwila Banda", what: "Menu du jour ×2", when: "il y a 12 min", st: ["warn", "En préparation"], amt: 240 },
  { ref: "EX-1060", who: "Chanda Phiri", what: "Plateau nshima", when: "il y a 48 min", st: ["bad", "Annulée"], amt: 340 },
  { ref: "EX-1058", who: "Grace Tembo", what: "Livraison bureau", when: "il y a 2 h", st: ["ok", "Livrée"], amt: 520 },
  { ref: "EX-1051", who: "Joseph Mulenga", what: "Formule midi", when: "hier", st: ["ok", "Livrée"], amt: 120 },
  { ref: "EX-1042", who: "Ruth Zulu", what: "Commande traiteur", when: "hier", st: ["ok", "Livrée"], amt: 1650 },
];

const SETUP = [
  ["Profil et logo", true], ["Catalogue publié", true], ["Moyens de paiement", true], ["Horaires d'ouverture", false], ["Carte QR imprimée", false],
];

const OFFERS = [
  { t: "Mise en avant sur /app", d: "7 jours · page d'accueil", tag: "Recommandé" },
  { t: "Pack Formation équipe", d: "H-Learning · 5 places" },
];

export default function PartnerConsole() {
  const [tab, setTab] = useState("overview");
  const done = SETUP.filter(([, ok]) => ok).length;
  const pct = Math.round((done / SETUP.length) * 100);

  return (
    <div className={cx(s.slate, "min-h-full")}>
      <div className="mx-auto max-w-[1320px] px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-8">
        {/* En-tête */}
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-coffee">Espace partenaire</p>
            <h1 className="mt-1.5 text-[1.75rem] font-semibold leading-tight tracking-[-0.025em] sm:text-[2rem]">Bonjour, Restaurant Exemple</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
              <Status tone="ok">Partenaire approuvé</Status>
              <span aria-hidden="true">·</span><span>H-Food · Lusaka</span>
              <span aria-hidden="true">·</span><span>Mis à jour il y a 2 min</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <LocalLink href="/app" className={cx(s.btn, s.btnGhost)}><Store size={16} aria-hidden="true" />Voir le catalogue</LocalLink>
            <button type="button" aria-disabled="true" title="Non branché dans l'aperçu" className={cx(s.btn, s.btnPrimary)}><Plus size={16} aria-hidden="true" />Nouvelle offre</button>
          </div>
        </header>

        {/* Onglets */}
        <div role="tablist" aria-label="Rubriques de l'espace partenaire" className={cx(s.tabs, "mt-6")}>
          {TABS.map(({ key, label, icon: I }) => (
            <button key={key} role="tab" type="button" aria-selected={tab === key} onClick={() => setTab(key)} className={cx(s.tab, "inline-flex items-center gap-2")}>
              <I size={15} aria-hidden="true" />{label}
            </button>
          ))}
        </div>

        {tab !== "overview" ? (
          <Card className="mt-6" bodyClass="px-6 py-14 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-latte-soft text-coffee"><Sparkles size={20} aria-hidden="true" /></span>
            <h2 className="mt-4 text-lg font-semibold">{TABS.find((t) => t.key === tab).label}</h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-soft">Cette rubrique utilisera le même style. Elle affichera vos données réelles une fois la connexion des partenaires branchée.</p>
            <button type="button" onClick={() => setTab("overview")} className={cx(s.btn, s.btnGhost, "mt-5")}>Retour à la vue d&apos;ensemble<ArrowRight size={15} aria-hidden="true" /></button>
          </Card>
        ) : (
          <>
            {/* Indicateurs */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Kpi label="Commandes (30 j)" value="128" delta="+12 %" icon={ShoppingBag} trend={[8, 10, 9, 12, 11, 14, 13, 16]} />
              <Kpi label="Chiffre d'affaires" value="14 250" hint="ZMW" delta="+8 %" icon={Banknote} trend={[9, 9.5, 9.2, 10.4, 11, 11.6, 12.9, 14.2]} style={{ animationDelay: "60ms" }} />
              <Kpi label="En attente" value="6" delta="" icon={Clock} hint="à traiter aujourd'hui" style={{ animationDelay: "120ms" }} />
              <Kpi label="Note moyenne" value="4,6 / 5" delta="+0,2" icon={Star} hint="214 avis" style={{ animationDelay: "180ms" }} />
            </div>

            {/* Revenus + profil */}
            <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
              <Card title="Chiffre d'affaires hebdomadaire" sub="12 dernières semaines · en ZMW"
                action={<span className="text-right"><span className="block text-xl font-semibold tabular-nums">{zmw(14250)}</span><span className="text-xs text-ink-faint">cette semaine</span></span>}>
                <BarChart data={WEEKS} format={kzmw} height={290} label="Chiffre d'affaires par semaine" />
              </Card>
              <Card title="Profil partenaire" sub={`${done} étapes sur ${SETUP.length}`}>
                <div className="flex items-center gap-5">
                  <Ring pct={pct} size={92}><span className="text-lg font-semibold tabular-nums">{pct} %</span></Ring>
                  <p className="text-sm text-ink-soft">Un profil complet apparaît plus haut dans les recherches de l&apos;application.</p>
                </div>
                <ul className="mt-5 space-y-1">
                  {SETUP.map(([l, ok]) => (
                    <li key={l} className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-latte-soft">
                      {ok ? <CheckCircle2 size={17} className="text-coffee" aria-label="Fait" /> : <Circle size={17} className="text-ink-faint" aria-label="À faire" />}
                      <span className={ok ? "text-ink-soft line-through decoration-line" : "font-medium"}>{l}</span>
                      {!ok && <ChevronRight size={15} className="ml-auto text-ink-faint" aria-hidden="true" />}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            {/* Commandes + offres */}
            <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
              <Card title="Commandes récentes" sub="Les 5 dernières" bodyClass="pt-3"
                action={<button type="button" aria-disabled="true" title="Non branché dans l'aperçu" className={cx(s.btn, s.btnGhost, "h-9 px-3")}><Download size={15} aria-hidden="true" />Exporter</button>}>
                <div className="overflow-x-auto">
                  <table className={s.table}>
                    <caption className="sr-only">Commandes récentes</caption>
                    <thead><tr><th scope="col">Client</th><th scope="col" className="hidden md:table-cell">Référence</th><th scope="col" className="hidden sm:table-cell">Statut</th><th scope="col" className={s.num}>Montant</th></tr></thead>
                    <tbody>
                      {ORDERS.map((o) => (
                        <tr key={o.ref}>
                          <td><div className="flex items-center gap-3"><Avatar name={o.who} /><div className="min-w-0"><p className="truncate font-medium">{o.who}</p><p className="truncate text-xs text-ink-faint">{o.what} · {o.when}</p><div className="mt-1 sm:hidden"><Status tone={o.st[0]}>{o.st[1]}</Status></div></div></div></td>
                          <td className="hidden font-mono text-xs text-ink-soft md:table-cell">{o.ref}</td>
                          <td className="hidden sm:table-cell"><Status tone={o.st[0]}>{o.st[1]}</Status></td>
                          <td className={cx(s.num, "font-medium")}>{zmw(o.amt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
              <div className="grid content-start gap-4">
                <Card title="Offres pour vous" sub="Proposées par H-Company">
                  <ul className="space-y-3">
                    {OFFERS.map((o) => (
                      <li key={o.t} className="rounded-xl border border-line p-3.5">
                        <div className="flex items-start justify-between gap-2"><p className="text-sm font-medium">{o.t}</p>{o.tag && <Status tone="info">{o.tag}</Status>}</div>
                        <p className="mt-0.5 text-xs text-ink-faint">{o.d}</p>
                      </li>
                    ))}
                  </ul>
                </Card>
                <Card title="Raccourcis">
                  <ul className="-mx-2 space-y-0.5">
                    {[["Gérer le catalogue", Store], ["Voir les avis", Star], ["Télécharger ma carte QR", QrCode], ["Mon contrat", FileText]].map(([l, I]) => (
                      <li key={l}><span aria-disabled="true" title="Non branché dans l'aperçu" className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm text-ink-soft hover:bg-latte-soft hover:text-ink">
                        <I size={16} aria-hidden="true" className="text-coffee" /><span>{l}</span><ChevronRight size={15} className="ml-auto text-ink-faint" aria-hidden="true" />
                      </span></li>
                    ))}
                  </ul>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
