import { canAccess, M2_SESSION } from "@/lib/access.js";

// M2 : démontre la STRUCTURE du contrôle d'accès, sans session ni appel backend.
// Pour toute route non publique, aucun contenu métier n'est rendu : seulement ce panneau.
export default function AccessGate({ access, children }) {
  if (canAccess(access, M2_SESSION)) return children;
  return (
    <div role="status" data-access-gate={access} className="rounded-xl border border-line bg-latte-soft p-4 text-sm">
      <p className="font-medium text-ink">Zone protégée ({access})</p>
      <p className="mt-1 text-ink-soft">Aucun contenu n&apos;est affiché : la session n&apos;existe pas encore côté Next (UserProvider = M3). Aucun appel au backend n&apos;est effectué.</p>
    </div>
  );
}
