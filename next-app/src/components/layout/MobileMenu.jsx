"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "@/components/LocalLink.jsx"; // M2-A T6 : liens localisés sous /fr|/en (routes migrées seulement)
import Icon from "@/components/ui/Icon.jsx";

// Tiroir de navigation mobile : fermeture par Échap, clic sur le voile, changement de page ; focus rendu au bouton.
export default function MobileMenu({ items, extra = [] }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const btn = useRef(null);
  const first = useRef(null);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    first.current?.focus();
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open]);
  return (
    <>
      <button ref={btn} type="button" onClick={() => setOpen(true)} aria-label="Ouvrir le menu" aria-expanded={open} aria-controls="mobile-menu" className="tap grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-latte-soft lg:hidden"><Icon name="Menu" size={22} /></button>
      {open && (
        <div className="fixed inset-0 z-[300] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Fermer le menu" tabIndex={-1} onClick={() => setOpen(false)} className="absolute inset-0 bg-black/45" />
          <div id="mobile-menu" className="absolute right-0 top-0 flex h-full w-[min(20rem,86vw)] flex-col bg-surface p-4 shadow-2xl">
            <div className="mb-2 flex items-center justify-between"><span className="font-display text-lg">Menu</span><button type="button" onClick={() => { setOpen(false); btn.current?.focus(); }} aria-label="Fermer le menu" className="tap grid h-10 w-10 place-items-center rounded-full hover:bg-latte-soft"><Icon name="X" size={20} /></button></div>
            <nav aria-label="Services" className="flex-1 overflow-y-auto">
              <ul className="space-y-1">{items.map((n, i) => (<li key={n.href}><Link ref={i === 0 ? first : undefined} href={n.href} className="tap flex items-center gap-3 rounded-xl px-3 py-3 text-base text-ink hover:bg-latte-soft"><span data-service={n.service ?? "brand"} className="grid h-9 w-9 place-items-center rounded-full bg-svc-soft text-svc-ink"><Icon name={n.icon ?? "Circle"} size={18} /></span>{n.label}</Link></li>))}</ul>
            </nav>
            <div className="space-y-2 border-t border-line pt-4">{extra.map((e) => (<Link key={e.href} href={e.href} className={"tap flex h-11 items-center justify-center rounded-full text-sm font-medium " + (e.primary ? "bg-ink text-cream" : "border border-line text-ink")}>{e.label}</Link>))}</div>
          </div>
        </div>
      )}
    </>
  );
}
