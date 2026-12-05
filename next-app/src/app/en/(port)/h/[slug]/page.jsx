// /h/:slug — P1 : SSG borné aux slugs connus (N-3). Toute autre valeur : 404 sans rendu ni entrée de cache.
import { H_SLUGS } from "@/lib/migrated-routes.js";
export { default, metadata } from "@/app/(legacy)/(port)/h/[slug]/page.jsx";
export const dynamicParams = false;
export function generateStaticParams() { return H_SLUGS.map((slug) => ({ slug })); }
