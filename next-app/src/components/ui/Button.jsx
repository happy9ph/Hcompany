import Link from "@/components/LocalLink.jsx"; // M2-A T6 : liens localisés sous /fr|/en (routes migrées seulement)
import { cn } from "@/lib/cn.js";
import Icon from "./Icon.jsx";

const V = {
  primary: "bg-svc text-on-svc hover:brightness-110 shadow-sm",
  secondary: "border border-line bg-surface text-ink hover:bg-latte-soft",
  ghost: "text-ink-soft hover:text-ink hover:bg-latte-soft",
  dark: "bg-ink text-cream hover:opacity-90",
  danger: "border border-red-300 text-red-700 hover:bg-red-50 dark:text-red-300 dark:border-red-900 dark:hover:bg-red-950/40",
};
const S = { sm: "h-9 px-3.5 text-sm", md: "h-11 px-5 text-sm", lg: "h-12 px-6 text-base" };

// `disabledReason` : bouton volontairement inactif en Phase 1 (non branché) — expliqué via title + aria-disabled.
export default function Button({ href, variant = "primary", size = "md", icon, iconRight, loading, disabled, disabledReason, className, children, type = "button", ...rest }) {
  const off = disabled || !!disabledReason || loading;
  const cls = cn("tap inline-flex items-center justify-center gap-2 rounded-full font-medium transition focus-visible:outline-offset-2 select-none", V[variant], S[size], off && "opacity-55 cursor-not-allowed pointer-events-none", className);
  const inner = (<>{loading ? <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" aria-hidden /> : icon ? <Icon name={icon} size={16} /> : null}{children}{iconRight && <Icon name={iconRight} size={16} />}</>);
  if (href && !off) return <Link href={href} className={cls} {...rest}>{inner}</Link>;
  return <button type={type} className={cls} disabled={disabled || loading} aria-disabled={off || undefined} title={disabledReason} {...rest}>{inner}</button>;
}
