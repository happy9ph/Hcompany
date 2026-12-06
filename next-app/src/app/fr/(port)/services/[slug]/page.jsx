// /services/:slug — M2-A / T3 : SSG borné à la liste fermée SERVICE_SLUGS. Toute autre valeur : 404 sans rendu ni entrée de cache.
import { SERVICE_SLUGS } from "@/lib/migrated-routes.js";
export { default, metadata } from "@/app/(legacy)/(port)/services/[slug]/page.jsx";
export const dynamicParams = false;
export function generateStaticParams() { return SERVICE_SLUGS.map((slug) => ({ slug })); }
