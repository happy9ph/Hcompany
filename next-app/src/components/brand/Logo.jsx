// Logo H-Company (décembre 2026, proposition B « Élan ») : un H en trois traits arrondis, dans la famille du R de Rafiki.
// Les montants s'élèvent de gauche à droite et la barre monte en diagonale, en trois tons d'orange. SVG pur, sans dépendance.
// Les couleurs sont fixes (marque) : lisible sur fond clair comme sur le mode sombre graphite.
export const LOGO_TONES = { dark: "#E5641F", mid: "#EC8048", light: "#F2A577" };

export default function Logo({ size = 32, className = "", title = "H-Company" }) {
  const { dark, mid, light } = LOGO_TONES;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}>
      <g fill="none" strokeWidth="15" strokeLinecap="round">
        <line x1="29" y1="63" x2="71" y2="45" stroke={mid} />
        <line x1="29" y1="36" x2="29" y2="80" stroke={light} />
        <line x1="71" y1="20" x2="71" y2="80" stroke={dark} />
      </g>
    </svg>
  );
}
