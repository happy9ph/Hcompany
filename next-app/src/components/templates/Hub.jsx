import { DemoBadge } from "@/components/ui/Badge.jsx";
import { Container, Section } from "@/components/ui/PageHeader.jsx";
import Button from "@/components/ui/Button.jsx";
import Icon from "@/components/ui/Icon.jsx";
import Card from "@/components/ui/Card.jsx";
import { DATA } from "@/lib/mock.js";
import { ItemGrid, DemoNote, Feature } from "./blocks.jsx";
import { SERVICES } from "@/lib/services.js";

// Page d'accueil d'un service : héros à la couleur du service, recherche, catégories, sélection, étapes.
export default function Hub({ spec, svc }) {
  const s = SERVICES[svc];
  const items = DATA[spec.dataset] ?? [];
  return (
    <>
      <section className="bg-svc text-on-svc">
        <Container className="py-12 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] opacity-80">{s.label}</p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-semibold leading-[1.1] sm:text-5xl">{spec.title}</h1>
          <p className="mt-4 max-w-xl text-base opacity-90">{spec.desc}</p>
          {spec.search && (
            <div role="search" className="mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl bg-surface p-2 text-ink shadow-lg sm:flex-row">
              <label className="sr-only" htmlFor="hub-q">{spec.search}</label>
              <div className="flex flex-1 items-center gap-2 px-3"><Icon name="Search" size={18} className="text-ink-faint" /><input id="hub-q" className="tap w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-ink-faint" placeholder={spec.search} /></div>
              <Button href={spec.searchHref} variant="dark" icon="Search">Rechercher</Button>
            </div>
          )}
        </Container>
      </section>
      <Container>
        {spec.categories && (
          <Section title="Parcourir par catégorie">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{spec.categories.map(([icon, label]) => (<li key={label}><Card className="flex flex-col items-center gap-2 py-5 text-center text-sm font-medium"><span className="grid h-11 w-11 place-items-center rounded-full bg-svc-soft text-svc-ink"><Icon name={icon} size={20} /></span>{label}</Card></li>))}</ul>
          </Section>
        )}
        {items.length > 0 && (<Section title={spec.featuredTitle ?? "À la une"} action={<DemoBadge />}><ItemGrid items={items.slice(0, 3)} tpl={spec.itemHref} /></Section>)}
        {spec.how && (<Section title="Comment ça marche"><div className="grid gap-6 rounded-2xl border border-line bg-surface p-6 sm:grid-cols-3">{spec.how.map(([icon, t, d]) => <Feature key={t} icon={icon} title={t}>{d}</Feature>)}</div></Section>)}
        <div className="pb-12" />
      </Container>
    </>
  );
}
