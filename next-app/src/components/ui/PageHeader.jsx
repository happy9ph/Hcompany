import Link from "@/components/LocalLink.jsx"; // M2-A T6 : liens localisés sous /fr|/en (routes migrées seulement)
import { cn } from "@/lib/cn.js";
import Icon from "./Icon.jsx";

export function Container({ className, wide, children, ...r }) { return <div className={cn("mx-auto w-full px-4 sm:px-6", wide ? "max-w-[90rem]" : "max-w-content", className)} {...r}>{children}</div>; }
export function Breadcrumb({ items = [] }) {
  if (!items.length) return null;
  return (<nav aria-label="Fil d'Ariane" className="mb-3"><ol className="flex flex-wrap items-center gap-1 text-xs text-ink-soft">{items.map((it, i) => (<li key={i} className="flex items-center gap-1">{i > 0 && <Icon name="ChevronRight" size={12} />}{it.href && i < items.length - 1 ? <Link href={it.href} className="hover:text-ink underline-offset-2 hover:underline">{it.label}</Link> : <span aria-current={i === items.length - 1 ? "page" : undefined} className={i === items.length - 1 ? "text-ink" : ""}>{it.label}</span>}</li>))}</ol></nav>);
}
export default function PageHeader({ eyebrow, title, description, actions, breadcrumb, className }) {
  return (<header className={cn("pb-6 pt-8 sm:pt-10", className)}><Breadcrumb items={breadcrumb} />{eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-svc-ink">{eyebrow}</p>}<div className="flex flex-wrap items-end justify-between gap-4"><div className="min-w-0 max-w-2xl"><h1 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">{title}</h1>{description && <p className="mt-2 text-base text-ink-soft">{description}</p>}</div>{actions && <div className="flex flex-wrap gap-2">{actions}</div>}</div></header>);
}
export function Section({ title, description, action, children, className }) {
  return (<section className={cn("py-6", className)}>{(title || action) && <div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="font-display text-2xl font-semibold">{title}</h2>{description && <p className="mt-1 text-sm text-ink-soft">{description}</p>}</div>{action}</div>}{children}</section>);
}
