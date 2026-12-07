import { ICONS } from "./icons.js";
// Icône décorative par défaut (aria-hidden). Passer `label` pour une icône porteuse de sens.
// Les noms viennent du registre explicite (icons.js) ; un nom inconnu retombe sur « Circle » (testé).
export default function Icon({ name, size = 18, label, className = "", ...rest }) {
  const C = ICONS[name] ?? ICONS.Circle;
  return <C width={size} height={size} strokeWidth={1.75} className={className} aria-hidden={label ? undefined : true} aria-label={label} role={label ? "img" : undefined} {...rest} />;
}
