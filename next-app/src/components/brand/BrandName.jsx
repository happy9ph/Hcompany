// Nom de marque H-Company (décembre 2026, demande du propriétaire) : le logo « Élan » EST le H du nom. On n'écrit donc
// jamais le H à côté du logo : le tracé est posé sur la ligne de base, collé à « -Company ». Le texte complet reste
// disponible pour les lecteurs d'écran. Tout se règle en em : la taille suit la classe text-* du parent.
import { LOGO_TONES } from "./Logo.jsx";

export default function BrandName({ className = "" }) {
  const { dark, mid, light } = LOGO_TONES;
  return (
    <span data-brand translate="no" className={`inline-flex items-baseline whitespace-nowrap font-display tracking-tight ${className}`}>
      <span className="sr-only">H-Company</span>
      {/* Cadre serré sur le tracé (sans les marges du logo carré) : le bas des montants tombe sur la ligne de base. */}
      <svg aria-hidden="true" viewBox="20 11 60 78" className="mr-[0.05em] h-[0.95em] w-auto shrink-0">
        <g fill="none" strokeWidth="15" strokeLinecap="round">
          <line x1="29" y1="63" x2="71" y2="45" stroke={mid} />
          <line x1="29" y1="36" x2="29" y2="80" stroke={light} />
          <line x1="71" y1="20" x2="71" y2="80" stroke={dark} />
        </g>
      </svg>
      <span aria-hidden="true">-Company</span>
    </span>
  );
}
