import { Container, Breadcrumb } from "@/components/ui/PageHeader.jsx";
import Card, { CardTitle } from "@/components/ui/Card.jsx";
import Button from "@/components/ui/Button.jsx";
import Badge from "@/components/ui/Badge.jsx";
import Tabs from "@/components/ui/Tabs.jsx";
import { Media, Rating, KeyValue, Price } from "@/components/ui/Data.jsx";
import Icon from "@/components/ui/Icon.jsx";
import { Alert } from "@/components/ui/States.jsx";
import { DATA } from "@/lib/mock.js";
import { DemoNote, Feature } from "./blocks.jsx";

// Fiche détail : visuel, informations, onglets, carte d'action collante (désactivée : aucune réservation/achat réel).
export default function Detail({ spec, params }) {
  const it = (DATA[spec.dataset] ?? [])[0] ?? { title: spec.title, sub: spec.desc, icon: "Image" };
  const aside = spec.aside ?? {};
  const panels = [
    { id: "about", label: "Présentation", content: (<div className="space-y-4 text-sm text-ink-soft"><p>{spec.about ?? "Description fictive de l'élément : texte de démonstration pour valider la mise en page, la lisibilité et le rythme vertical."}</p><div className="grid gap-5 sm:grid-cols-2">{(spec.features ?? [["ShieldCheck", "Vérifié", "Partenaire contrôlé par H-Company."], ["Clock", "Réponse rapide", "Confirmation généralement sous 24 h."]]).map(([i, t, d]) => <Feature key={t} icon={i} title={t}>{d}</Feature>)}</div></div>) },
    { id: "reviews", label: "Avis", count: 3, content: (<ul className="space-y-4">{[["Client A", 5, "Très satisfait, je recommande."], ["Client B", 4, "Bon rapport qualité-prix."], ["Client C", 4, "Service rapide."]].map(([n, r, t]) => (<li key={n} className="border-b border-line pb-3 last:border-0"><div className="flex items-center justify-between text-sm"><span className="font-medium">{n}</span><Rating value={r} /></div><p className="mt-1 text-sm text-ink-soft">{t}</p></li>))}</ul>) },
    { id: "info", label: "Infos pratiques", content: <KeyValue rows={spec.facts ?? [["Localisation", "Lusaka"], ["Disponibilité", "Sur réservation"], ["Annulation", "Selon conditions du partenaire"]]} /> },
  ];
  return (
    <Container className="pb-16 pt-6">
      <Breadcrumb items={spec.breadcrumb} />
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          <Media icon={it.icon} className="h-64 sm:h-80" />
          <div className="mt-6 flex flex-wrap items-start justify-between gap-3">
            <div><h1 className="font-display text-3xl font-semibold sm:text-4xl">{spec.title}</h1><p className="mt-1 text-ink-soft">{spec.desc ?? it.sub}</p></div>
            <div className="flex items-center gap-2">{it.rating != null && <Rating value={it.rating} count={24} />}{it.tag && <Badge tone="brand">{it.tag}</Badge>}</div>
          </div>
          {params && Object.keys(params).length > 0 && <p className="mt-2 text-xs text-ink-faint">Référence : <code>{Object.values(params).join(" / ")}</code></p>}
          <Tabs className="mt-6" panels={panels} />
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card>
            <CardTitle>{aside.title ?? "Réserver"}</CardTitle>
            {it.price && <p className="mb-4"><Price value={it.price} /></p>}
            <div className="space-y-3 text-sm text-ink-soft">{(aside.points ?? ["Annulation selon conditions", "Paiement sécurisé à l'étape suivante"]).map((p) => <p key={p} className="flex items-center gap-2"><Icon name="Check" size={15} className="text-svc-ink" />{p}</p>)}</div>
            <Button className="mt-5 w-full" size="lg" disabledReason="Non branché en Phase 1 — aucune réservation ni achat réel">{aside.cta ?? "Continuer"}</Button>
            <Alert className="mt-4" tone="warning">Aperçu de conception : ce bouton n&apos;effectue aucune action.</Alert>
          </Card>
          <div className="mt-3"><DemoNote /></div>
        </aside>
      </div>
    </Container>
  );
}
