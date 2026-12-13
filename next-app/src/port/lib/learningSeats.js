/**
 * Places occupées d'un bouquet H-Learning, titulaire compris.
 *
 * `members_count` (backend, `GET /learning/me/subscription`) compte les
 * membres ajoutés, SANS le titulaire : la table des membres ne contient
 * jamais le titulaire (le backend refuse son propre e-mail, 422). D'où `+ 1`.
 * Il est renvoyé à tout lecteur (titulaire ou simple membre), sans e-mail.
 *
 * - `members_count` entier ≥ 0 → members_count + 1 ;
 * - sinon, titulaire → liste des membres + 1 (ancien backend) ;
 * - sinon (simple membre sans compteur) → `null` : nombre inconnu, on
 *   n'affiche que le total plutôt qu'un chiffre faux.
 */
export function seatsUsed(sub) {
  if (!sub) return null;
  const count = sub.members_count;
  if (Number.isInteger(count) && count >= 0) return count + 1;
  if (sub.is_owner === true) return (Array.isArray(sub.members) ? sub.members.length : 0) + 1;
  return null;
}

/** Texte de la tuile « Places » : « 3 / 5 », ou « 5 places » si inconnu. */
export function seatsLabel(sub, fr = true) {
  const total = Number.isInteger(sub?.seats) && sub.seats > 0 ? sub.seats : 1;
  const used = seatsUsed(sub);
  if (used === null) return fr ? `${total} place${total > 1 ? "s" : ""}` : `${total} seat${total > 1 ? "s" : ""}`;
  return `${used} / ${total}`;
}
