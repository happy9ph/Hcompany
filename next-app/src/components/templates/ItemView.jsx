import PageHeader, { Container } from "@/components/ui/PageHeader.jsx";
import Card, { CardTitle } from "@/components/ui/Card.jsx";
import Badge from "@/components/ui/Badge.jsx";
import Button from "@/components/ui/Button.jsx";
import { KeyValue, Timeline } from "@/components/ui/Data.jsx";
import Icon from "@/components/ui/Icon.jsx";
import { DemoNote } from "./blocks.jsx";

// Détail d'une commande / d'un billet / d'un séjour : état, frise, récapitulatif, aide.
export default function ItemView({ spec, params }) {
  const code = params && Object.values(params)[0];
  return (
    <Container className="pb-16">
      <PageHeader breadcrumb={spec.breadcrumb} eyebrow={spec.eyebrow} title={spec.title} description={code ? `Référence ${code}` : spec.desc} actions={<Badge tone={spec.statusTone ?? "warning"}>{spec.status ?? "En cours"}</Badge>} />
      <div className="grid gap-6 lg:grid-cols-[1fr_21rem]">
        <div className="space-y-6">
          <Card><CardTitle>Suivi</CardTitle><Timeline items={spec.timeline ?? [{ title: "Demande enregistrée", meta: "02 déc. · 10:12", done: true }, { title: "Confirmée", meta: "02 déc. · 10:40", done: true }, { title: "En cours", done: false }, { title: "Terminée", done: false }]} /></Card>
          {spec.qr && <Card className="flex items-center gap-5"><div role="img" aria-label="Emplacement du code QR (illustratif)" className="grid h-28 w-28 shrink-0 place-items-center rounded-xl border-2 border-dashed border-line text-ink-faint"><Icon name="QrCode" size={44} /></div><div><h2 className="font-semibold">Code de présentation</h2><p className="mt-1 text-sm text-ink-soft">Le code QR réel sera affiché ici. Illustration seulement.</p></div></Card>}
        </div>
        <aside className="space-y-4">
          <Card><CardTitle>Récapitulatif</CardTitle><KeyValue rows={spec.rows ?? [["Date", "02 déc. 2026"], ["Quantité", "2"], ["Montant", "165 ZMW"]]} /></Card>
          <Card><CardTitle>Besoin d&apos;aide ?</CardTitle><p className="text-sm text-ink-soft">Contactez le partenaire ou notre support.</p><Button variant="secondary" className="mt-3 w-full" icon="MessageCircle" disabledReason="Non branché en Phase 1">Contacter le support</Button></Card>
          <DemoNote />
        </aside>
      </div>
    </Container>
  );
}
