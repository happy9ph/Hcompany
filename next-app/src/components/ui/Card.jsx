import Link from "@/components/LocalLink.jsx"; // M2-A T6 : liens localisés sous /fr|/en (routes migrées seulement)
import { cn } from "@/lib/cn.js";
export default function Card({ href, as: As, className, children, padded = true, ...rest }) {
  const base = cn("rounded-2xl border border-line bg-surface", padded && "p-5", href && "block transition hover:border-svc hover:shadow-md focus-visible:outline-offset-2", className);
  if (href) return <Link href={href} className={base} {...rest}>{children}</Link>;
  const T = As ?? "div";
  return <T className={base} {...rest}>{children}</T>;
}
export function CardTitle({ children, action, className }) {
  return <div className={cn("mb-3 flex items-center justify-between gap-3", className)}><h2 className="text-base font-semibold text-ink">{children}</h2>{action}</div>;
}
