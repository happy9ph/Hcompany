import Card from "@/components/ui/Card.jsx";
import Badge, { DemoBadge } from "@/components/ui/Badge.jsx";
import { Media, Rating, Price } from "@/components/ui/Data.jsx";
import Icon from "@/components/ui/Icon.jsx";
import { TONE } from "@/lib/mock.js";

// Carte d'élément (produit, plat, trajet, séjour…). Le lien est facultatif : aucun faux détail si non fourni.
export function ItemCard({ it, href, horizontal }) {
  return (
    <Card href={href} padded={false} className={horizontal ? "flex gap-4 p-3" : "overflow-hidden"}>
      <Media icon={it.icon} className={horizontal ? "h-24 w-24 shrink-0" : "h-40 rounded-none"} />
      <div className={horizontal ? "min-w-0 flex-1" : "p-4"}>
        <div className="flex items-start justify-between gap-2"><h3 className="min-w-0 text-base font-semibold leading-snug">{it.title}</h3>{it.tag && <Badge tone={TONE[it.tag] ?? "brand"}>{it.tag}</Badge>}</div>
        <p className="mt-1 text-sm text-ink-soft">{it.sub}</p>
        {it.meta && <p className="mt-0.5 text-xs text-ink-faint">{it.meta}</p>}
        <div className="mt-3 flex items-center justify-between gap-2">{it.price ? <Price value={it.price} /> : <span />}{it.rating != null && <Rating value={it.rating} />}</div>
      </div>
    </Card>
  );
}
export const hrefFrom = (tpl, it) => (tpl ? tpl.replace("{id}", it.id) : undefined);
export function ItemGrid({ items, tpl, cols = "sm:grid-cols-2 lg:grid-cols-3" }) {
  return <ul className={"grid gap-4 " + cols}>{items.map((it) => <li key={it.id}><ItemCard it={it} href={hrefFrom(tpl, it)} /></li>)}</ul>;
}
export function DemoNote({ children = "Données fictives : aucun élément réel, aucune action possible." }) {
  return <p className="flex items-center gap-2 text-xs text-ink-faint"><DemoBadge />{children}</p>;
}
export function Feature({ icon, title, children }) {
  return (<div className="flex gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-svc-soft text-svc-ink"><Icon name={icon} size={18} /></span><div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-0.5 text-sm text-ink-soft">{children}</p></div></div>);
}
