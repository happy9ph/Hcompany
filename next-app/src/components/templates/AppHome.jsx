import { DemoBadge } from "@/components/ui/Badge.jsx";
import PageHeader, { Container, Section } from "@/components/ui/PageHeader.jsx";
import Card, { CardTitle } from "@/components/ui/Card.jsx";
import Icon from "@/components/ui/Icon.jsx";
import { SERVICES } from "@/lib/services.js";
import { DATA } from "@/lib/mock.js";
import { DemoNote } from "./blocks.jsx";

// Accueil de l'application : grille de services (identité colorée par service) et activité récente fictive.
export default function AppHome() {
  const list = Object.values(SERVICES).filter((s) => s.key !== "brand");
  return (
    <Container className="pb-16">
      <PageHeader title="Bonjour" description="Vos services, vos paiements et vos activités récentes." />
      <Section title="Services" action={<span className="text-xs text-ink-faint">Certains services sont encore en préparation</span>}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{list.map((s) => (
          <li key={s.key}><Card href={s.href} data-service={s.tone} className="h-full"><span className="grid h-11 w-11 place-items-center rounded-xl bg-svc text-on-svc"><Icon name={s.icon} size={22} /></span><h3 className="mt-3 font-semibold">{s.label}</h3><p className="mt-1 text-sm text-ink-soft">{s.tagline}</p></Card></li>))}</ul>
      </Section>
      <Section title="Activité récente" action={<DemoBadge />}>
        <Card padded={false}><ul className="divide-y divide-line">{DATA.tx.map((t) => (<li key={t.l} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm"><div><p className="font-medium">{t.l}</p><p className="text-xs text-ink-faint">{t.d}</p></div><span data-tabular className="font-medium">{t.a}</span></li>))}</ul></Card>
      </Section>
    </Container>
  );
}
