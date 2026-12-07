"use client";
// M2-A / T6 — adaptateur de liens des composants de la Phase 1 (src/components), équivalent de src/port/router.jsx pour les pages portées.
// Sous /fr/… ou /en/…, un lien vers une route MIGRÉE du registre (src/lib/migrated-routes.js) reçoit le préfixe de langue ; tout autre
// chemin (non migré, /app/*, jetons, OAuth/QR, API, externe, ancre) reste tel quel. Hors préfixe de langue : aucun changement.
// Sans cela, un lien simple vers une route migrée forçait une redirection du proxy et pouvait changer de langue (cookie absent).
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { forwardRef } from "react";
import { localizePath } from "@/lib/migrated-routes.js";

export const usePathLang = () => ((usePathname() || "").match(/^\/(fr|en)(?=\/|$)/) || [])[1];

const LocalLink = forwardRef(function LocalLink({ href, ...rest }, ref) {
  const lang = usePathLang();
  const h = typeof href === "string" ? localizePath(href, lang) : href;
  return <NextLink ref={ref} href={h} {...rest} />;
});
export default LocalLink;
