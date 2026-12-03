import { DemoBadge } from "@/components/ui/Badge.jsx";
import DemoForm from "@/components/ui/DemoForm.jsx";
import PageHeader, { Container } from "@/components/ui/PageHeader.jsx";
import Card, { CardTitle } from "@/components/ui/Card.jsx";
import Button from "@/components/ui/Button.jsx";
import { Field, TextInput } from "@/components/ui/Field.jsx";
import { Media, KeyValue, Timeline, Price } from "@/components/ui/Data.jsx";
import { EmptyState, Alert } from "@/components/ui/States.jsx";
import Icon from "@/components/ui/Icon.jsx";
import { DATA } from "@/lib/mock.js";
import { DemoNote } from "./blocks.jsx";

export function Cart({ spec }) {
  const lines = (DATA[spec.dataset] ?? []).slice(0, 2);
  return (
    <Container className="pb-16"><PageHeader breadcrumb={spec.breadcrumb} title={spec.title} description={spec.desc} />
      <div className="grid gap-6 lg:grid-cols-[1fr_21rem]">
        <ul className="space-y-3">{lines.map((l) => (<li key={l.id}><Card className="flex gap-4 !p-3"><Media icon={l.icon} className="h-20 w-20 shrink-0" /><div className="min-w-0 flex-1"><p className="font-semibold">{l.title}</p><p className="text-sm text-ink-soft">{l.sub}</p><div className="mt-2 flex items-center justify-between"><span className="text-sm text-ink-soft">Qté : 1</span><Price value={l.price} /></div></div></Card></li>))}<li><DemoNote /></li></ul>
        <aside><Card><CardTitle>Résumé</CardTitle><KeyValue rows={[["Sous-total", "205 ZMW"], ["Livraison", "15 ZMW"]]} /><div className="mt-3 flex justify-between border-t border-line pt-3 font-semibold"><span>Total</span><span data-tabular>220 ZMW</span></div><Button size="lg" className="mt-4 w-full" disabledReason="Paiement non branché en Phase 1 — aucun paiement réel">Passer la commande</Button></Card></aside>
      </div>
    </Container>
  );
}
export function Tracking({ spec }) {
  return (
    <Container className="pb-16"><PageHeader breadcrumb={spec.breadcrumb} title={spec.title} description={spec.desc} />
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <Card><DemoForm className="space-y-4"><Field label="Code de suivi" hint="Exemple : EX-1042" required>{(p) => <TextInput {...p} />}</Field><Button type="submit" className="w-full" icon="Search" disabledReason="Recherche réelle non branchée en Phase 1">Suivre</Button></DemoForm></Card>
        <Card><CardTitle action={<DemoBadge />}>Exemple de suivi</CardTitle><Timeline items={[{ title: "Colis déposé", meta: "02 déc. · 08:10", done: true }, { title: "En transit", meta: "02 déc. · 11:45", done: true }, { title: "Arrivé à l'agence", done: false }, { title: "Remis au destinataire", done: false }]} /></Card>
      </div>
    </Container>
  );
}
export function Legal({ spec }) {
  const S = spec.sections ?? [["Objet", "Ce texte de démonstration présente la mise en page des documents légaux : titres hiérarchisés, longueur de ligne confortable, sommaire."], ["Données collectées", "Le contenu juridique réel provient de la version Vite et sera repris à l'identique lors de la migration du contenu."], ["Vos droits", "Les droits d'accès, de rectification et de suppression seront décrits ici."]];
  return (
    <Container className="pb-16"><PageHeader breadcrumb={spec.breadcrumb} title={spec.title} description={spec.desc} />
      <div className="grid gap-10 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Sommaire" className="hidden lg:block"><ul className="sticky top-24 space-y-2 text-sm">{S.map(([t], i) => <li key={t}><a className="text-ink-soft hover:text-ink hover:underline" href={`#s${i}`}>{t}</a></li>)}</ul></nav>
        <article className="max-w-prose space-y-8">{S.map(([t, p], i) => <section key={t} id={`s${i}`} className="scroll-mt-24"><h2 className="font-display text-2xl font-semibold">{t}</h2><p className="mt-2 leading-relaxed text-ink-soft">{p}</p></section>)}<Alert tone="warning">Texte de démonstration : le contenu légal officiel n&apos;est pas encore migré.</Alert></article>
      </div>
    </Container>
  );
}
export function MapView({ spec }) {
  return (
    <Container wide className="pb-16"><PageHeader breadcrumb={spec.breadcrumb} title={spec.title} description={spec.desc} />
      <div className="grid gap-4 lg:grid-cols-[22rem_1fr]">
        <Card><CardTitle action={<DemoBadge />}>À proximité</CardTitle><ul className="divide-y divide-line">{(DATA[spec.dataset] ?? []).map((i) => <li key={i.id} className="py-3"><p className="text-sm font-medium">{i.title}</p><p className="text-xs text-ink-soft">{i.sub}</p></li>)}</ul></Card>
        <div role="img" aria-label="Emplacement de la carte (illustratif)" className="grid min-h-[22rem] place-items-center rounded-2xl border border-line bg-svc-soft text-svc-ink"><div className="text-center"><Icon name="MapPin" size={36} className="mx-auto" /><p className="mt-2 text-sm font-medium">Carte interactive</p><p className="text-xs opacity-80">Intégration Leaflet : phase ultérieure</p></div></div>
      </div>
    </Container>
  );
}
export function Player({ spec }) {
  return (
    <Container wide className="pb-16 pt-6"><div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div><div role="img" aria-label="Emplacement du lecteur vidéo (illustratif)" className="grid aspect-video place-items-center rounded-2xl bg-chocolate text-cream-fixed"><Icon name="CirclePlay" size={56} /></div><h1 className="mt-5 font-display text-3xl font-semibold">{spec.title}</h1><p className="mt-1 text-ink-soft">{spec.desc}</p><div className="mt-4 flex gap-2"><Button variant="secondary" icon="ChevronLeft" disabledReason="Non branché en Phase 1">Précédente</Button><Button icon="Check" disabledReason="Non branché en Phase 1">Marquer comme terminée</Button></div></div>
      <aside><Card><CardTitle action={<DemoBadge />}>Contenu du cours</CardTitle><ol className="space-y-1">{["Introduction", "Les bases", "Exercice pratique", "Conclusion"].map((t, i) => <li key={t} className={"flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm " + (i === 1 ? "bg-svc-soft font-medium text-svc-ink" : "text-ink-soft")}><span className="grid h-6 w-6 place-items-center rounded-full border border-line text-xs">{i + 1}</span>{t}</li>)}</ol></Card></aside>
    </div></Container>
  );
}
export function Empty({ spec }) { return <Container className="py-16"><EmptyState icon="Construction" title={spec.title} description={spec.desc} /></Container>; }
