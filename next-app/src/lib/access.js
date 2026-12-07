// Contrôle d'accès — M2 : STRUCTURE seulement. Aucune session n'existe encore côté Next (UserProvider = M3).
// `canAccess` est pur et sans effet : il documente la règle visée et sera branché sur le vrai utilisateur en M3.
// Règles de rôle PROVISOIRES (déduites d'un scan statique de la version Vite), à confirmer en M3.

/** Copie à l'identique de src/lib/home.js (Vite) : où envoyer chacun après connexion. */
export function homeFor(user) {
  const role = user?.role;
  if (role === "admin") return "/admin";
  if (role === "agent") return "/agent";
  if (role === "partner") return "/dashboard";
  return "/app";
}

/** access : "public" | "private" | "partner" | "agent" | "admin". user : null si pas de session. */
export function canAccess(access, user) {
  if (access === "public") return true;
  if (!user) return false;
  if (access === "private") return true;
  if (access === "admin") return user.role === "admin";
  if (access === "agent") return user.role === "agent" || user.role === "admin";
  if (access === "partner") return user.role === "partner";
  return false; // niveau inconnu : refus par défaut
}

/** M2 : il n'y a pas de session. Valeur explicite pour que personne ne la prenne pour une vraie vérification. */
export const M2_SESSION = null;
