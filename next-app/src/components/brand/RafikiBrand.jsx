// Marque de l'en-tête de l'espace /app : logo et nom Rafiki, avec la mention « from Hcompany » en dessous
// (demande du propriétaire, 12/12/2026). Logo vectoriel repris de happy9ph/rafiki (tool/logo/rafiki_logo.svg, ff37802) :
// « R » en traits orange dégradés, sans le carré blanc (logo fourni par le propriétaire), lisible en clair comme en sombre.

export function RafikiMark({ size = 30, className = "" }) {
  return (
    <svg viewBox="100 95 160 180" width={size} height={size} aria-hidden="true" focusable="false" className={`shrink-0 ${className}`}>
      <path d="M124.96,117.58 L197.92,117.58" stroke="#E8652A" strokeWidth="25.6" strokeLinecap="round" fill="none" />
      <path d="M197.28,117.58 A38.14,38.14 0 0 1 220.00,187.02" stroke="#E8652A" strokeWidth="25.6" strokeLinecap="butt" fill="none" />
      <path d="M192.16,193.42 L238.24,254.86" stroke="#EB7535" strokeWidth="25.6" strokeLinecap="round" fill="none" />
      <path d="M157.60,219.02 L187.04,258.06" stroke="#EE8D5A" strokeWidth="25.6" strokeLinecap="round" fill="none" />
      <path d="M115.68,248.46 a13.76,13.76 0 1 0 27.52,0 a13.76,13.76 0 1 0 -27.52,0 Z" fill="#F29D6C" />
    </svg>
  );
}

/** Logo + « Rafiki » + « from Hcompany ». compact : logo seul (barre latérale réduite), le nom reste lu par les lecteurs d'écran. */
export default function RafikiBrand({ size = 30, compact = false, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      <RafikiMark size={size} />
      <span className={compact ? "sr-only" : "min-w-0 leading-none"}>
        <span className="block text-[17px] font-extrabold tracking-[-0.3px] text-ink truncate">Rafiki</span>
        <span className="block mt-1 text-[11px] font-medium text-ink-soft truncate">from Hcompany</span>
      </span>
    </span>
  );
}
