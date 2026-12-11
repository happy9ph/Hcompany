import { DemoBadge } from "@/components/ui/Badge.jsx";
import PageHeader, { Container } from "@/components/ui/PageHeader.jsx";
import Card, { CardTitle } from "@/components/ui/Card.jsx";
import Button from "@/components/ui/Button.jsx";
import Badge from "@/components/ui/Badge.jsx";
import { Stat, StatGrid, DataTable } from "@/components/ui/Data.jsx";
import { Alert } from "@/components/ui/States.jsx";
import Icon from "@/components/ui/Icon.jsx";
import { DemoNote } from "./blocks.jsx";
import PartnerConsole from "@/components/console/PartnerConsole.jsx";

// Tableau de bord (partenaire, agent, admin, vendeur, hôte…) : indicateurs, tableau, raccourcis. Aucune action sensible.
export default function Dashboard({ spec }) {
  if (spec.variant === "partner") return <PartnerConsole />; // refonte « bleu ardoise » de l'espace partenaire
  const stats = spec.stats ?? [["Commandes", "128", "Package", "+12 %"], ["Chiffre d'affaires", "14 250 ZMW", "Banknote", "+8 %"], ["En attente", "6", "Clock", ""], ["Note moyenne", "4,6", "Star", ""]];
  const cols = spec.columns ?? [{ key: "ref", label: "Référence" }, { key: "who", label: "Client" }, { key: "st", label: "Statut" }, { key: "amt", label: "Montant", align: "right" }];
  const rows = spec.rows ?? [{ ref: "EX-1042", who: "Client A", st: <Badge tone="success">Livrée</Badge>, amt: "165 ZMW" }, { ref: "EX-1051", who: "Client B", st: <Badge tone="warning">En préparation</Badge>, amt: "120 ZMW" }, { ref: "EX-1060", who: "Client C", st: <Badge tone="danger">Annulée</Badge>, amt: "340 ZMW" }];
  return (
    <Container wide className="pb-16">
      <PageHeader breadcrumb={spec.breadcrumb} eyebrow={spec.eyebrow} title={spec.title} description={spec.desc} actions={spec.actions?.map((a) => <Button key={a.label} href={a.href} variant={a.variant ?? "secondary"} icon={a.icon}>{a.label}</Button>)} />
      {spec.warning && <Alert tone="warning" className="mb-5">{spec.warning}</Alert>}
      <StatGrid>{stats.map(([l, v, i, d]) => <Stat key={l} label={l} value={v} icon={i} delta={d} />)}</StatGrid>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_20rem]">
        <section aria-labelledby="dash-t"><div className="mb-3 flex items-center justify-between"><h2 id="dash-t" className="font-display text-2xl font-semibold">{spec.tableTitle ?? "Activité récente"}</h2><DemoBadge /></div><DataTable caption={spec.tableTitle ?? "Activité récente"} columns={cols} rows={rows} /></section>
        <aside aria-label="Raccourcis" className="space-y-4"><Card><CardTitle>Raccourcis</CardTitle><ul className="space-y-1">{(spec.shortcuts ?? ["Gérer le catalogue", "Voir les avis", "Paramètres"]).map((s) => (<li key={s}><span aria-disabled="true" title="Non branché en Phase 1" className="flex items-center justify-between rounded-lg px-2 py-2.5 text-sm text-ink-soft"><span>{s}</span><Icon name="ChevronRight" size={15} /></span></li>))}</ul></Card></aside>
      </div>
    </Container>
  );
}
