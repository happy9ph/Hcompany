import { cn } from "@/lib/cn.js";
import Icon from "./Icon.jsx";
import Button from "./Button.jsx";

export function Skeleton({ className }) { return <div aria-hidden className={cn("skeleton rounded-xl", className)} />; }
export function SkeletonCards({ n = 3 }) {
  return (<div role="status" aria-label="Chargement" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: n }, (_, i) => (<div key={i} className="rounded-2xl border border-line bg-surface p-4 space-y-3"><Skeleton className="h-36" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>))}</div>);
}
export function EmptyState({ icon = "Inbox", title, description, action }) {
  return (<div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-svc-soft text-svc-ink"><Icon name={icon} size={22} /></span><h3 className="mt-4 font-display text-xl">{title}</h3>{description && <p className="mt-1.5 max-w-sm text-sm text-ink-soft">{description}</p>}{action && <div className="mt-5">{action}</div>}</div>);
}
export function ErrorState({ title = "Impossible de charger cette section", description = "Vérifiez votre connexion puis réessayez.", onRetry }) {
  return (<div role="alert" className="flex flex-col items-center rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center dark:border-red-900 dark:bg-red-950/30"><Icon name="TriangleAlert" size={26} className="text-red-700 dark:text-red-300" /><h3 className="mt-3 font-display text-xl text-ink">{title}</h3><p className="mt-1 max-w-sm text-sm text-ink-soft">{description}</p>{onRetry && <Button className="mt-4" variant="secondary" onClick={onRetry}>Réessayer</Button>}</div>);
}
const A = { info: ["Info", "bg-svc-soft text-svc-ink border-line"], warning: ["TriangleAlert", "bg-amber-50 text-amber-950 border-amber-200 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-900"], success: ["CircleCheck", "bg-emerald-50 text-emerald-950 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-200 dark:border-emerald-900"] };
export function Alert({ tone = "info", title, children, className, ...rest }) {
  const [i, c] = A[tone];
  return (<div role={tone === "warning" ? "note" : "status"} className={cn("flex gap-3 rounded-xl border p-3.5 text-sm", c, className)} {...rest}><Icon name={i} size={18} className="mt-0.5 shrink-0" /><div>{title && <p className="font-medium">{title}</p>}<div className={title ? "mt-0.5 opacity-90" : ""}>{children}</div></div></div>);
}
