// M2-A / T4 — coque publique (site) sous /{lang}/… : réutilise le layout historique sans modification.
// Son <div lang="fr"> déclare la langue du CONTENU (gabarits Phase 1, français uniquement, non traduits ; WCAG 3.1.2) : il reste « fr » sous /en,
// limite linguistique documentée (comme les textes légaux). La langue du document (<html lang>) est la constante du dossier (layout racine).
export { default } from "@/app/(legacy)/(site)/layout.jsx";
