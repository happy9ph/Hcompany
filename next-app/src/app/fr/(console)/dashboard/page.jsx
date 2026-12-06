// M2-A / T5 — page à accès restreint : réexport de la page historique (garde d'accès incluse, inchangée ; D-08 non touchée).
// Rendu dynamique conservé (force-dynamic) : mêmes en-têtes de cache que la route historique (private, no-store), aucune mise en cache partagée.
export { default, metadata } from "@/app/(legacy)/(console)/dashboard/page.jsx";
export const dynamic = "force-dynamic";
