import { cn } from "@/lib/cn.js";
import Icon from "./Icon.jsx";
const T = {
  neutral: "bg-latte-soft text-ink-soft",
  brand: "bg-svc-soft text-svc-ink",
  success: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300",
  warning: "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300",
  danger: "bg-red-100 text-red-900 dark:bg-red-950/60 dark:text-red-300",
};
export default function Badge({ tone = "neutral", icon, children, className }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", T[tone], className)}>{icon && <Icon name={icon} size={12} />}{children}</span>;
}
// Marque explicite des données fictives (règle Phase 1).
export function DemoBadge({ children = "Données fictives" }) { return <Badge tone="warning" icon="FlaskConical">{children}</Badge>; }
