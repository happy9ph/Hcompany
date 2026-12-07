"use client";
import { useState } from "react";

// Étiquette d'honnêteté (M3 Phase 1) : les pages reprises de Vite n'ont ni session, ni backend, ni paiement.
export default function PortBanner() {
  const [open, setOpen] = useState(false);
  return (
    <aside aria-label="Mode aperçu hors ligne" className="fixed bottom-20 left-3 z-[60] max-w-[20rem] text-xs md:bottom-3 md:left-1/2 md:-translate-x-1/2" data-port-banner>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="rounded-full border border-amber-500/40 bg-amber-100 px-3 py-1.5 font-medium text-amber-900 shadow dark:bg-amber-950 dark:text-amber-100">
        Aperçu hors ligne · données fictives
      </button>
      {open && (
        <p role="note" className="mt-2 rounded-xl border border-amber-500/40 bg-amber-50 p-3 text-amber-900 shadow dark:bg-amber-950 dark:text-amber-100">
          Cette page reproduit la version Vite de H-Company. Aucune donnée réelle n&apos;est chargée : les listes vides, les chargements et les messages d&apos;erreur viennent de l&apos;absence de connexion au serveur, pas d&apos;un défaut. Aucune session, aucun paiement et aucune action n&apos;est exécutée.
        </p>
      )}
    </aside>
  );
}
