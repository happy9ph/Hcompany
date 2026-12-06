"use client";
import Link from "@/components/LocalLink.jsx"; // M2-A T6 : liens localisés sous /fr|/en (routes migrées seulement)
import { usePathname } from "next/navigation";
import { stripLang } from "@/lib/migrated-routes.js";
import { cn } from "@/lib/cn.js";
import Icon from "@/components/ui/Icon.jsx";

// variant : "pill" (barre haute), "side" (barre latérale), "tab" (barre basse mobile), "dark-side" (console).
export default function NavLink({ href, children, exact = false, icon, variant = "pill", onClick }) {
  const path = stripLang(usePathname()); // M2-A T6 : état actif calculé sans le préfixe de langue
  const on = exact ? path === href : path === href || path.startsWith(href + "/");
  const V = {
    pill: cn("rounded-full px-3 py-1.5 text-sm", on ? "bg-svc-soft text-svc-ink font-medium" : "text-ink-soft hover:text-ink hover:bg-latte-soft"),
    side: cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm", on ? "bg-svc-soft text-svc-ink font-medium" : "text-ink-soft hover:text-ink hover:bg-latte-soft"),
    "dark-side": cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm", on ? "bg-white/12 text-cream-fixed font-medium" : "text-cream-fixed/80 hover:text-cream-fixed hover:bg-white/8"),
    tab: cn("flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px]", on ? "text-svc-ink font-medium" : "text-ink-soft"),
  }[variant];
  return (<Link href={href} onClick={onClick} aria-current={on ? "page" : undefined} className={cn("tap transition-colors", V)}>{icon && <Icon name={icon} size={variant === "tab" ? 20 : 17} />}<span>{children}</span></Link>);
}
