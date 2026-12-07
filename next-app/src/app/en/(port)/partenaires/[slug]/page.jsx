// /partenaires/:slug — M2-A / T3 : SSG borné à la liste fermée PARTNER_SLUGS (u-study et h-learning sont des routes statiques distinctes).
// Toute autre valeur : 404 sans rendu ni entrée de cache.
import { PARTNER_SLUGS } from "@/lib/migrated-routes.js";
export { default, metadata } from "@/app/(legacy)/(port)/partenaires/[slug]/page.jsx";
export const dynamicParams = false;
export function generateStaticParams() { return PARTNER_SLUGS.map((slug) => ({ slug })); }
