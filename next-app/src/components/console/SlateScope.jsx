import s from "./console.module.css";
// Applique la palette « bleu ardoise » (clair et sombre) à un sous-arbre, sans toucher aux composants qu'il contient.
export default function SlateScope({ children }) { return <div className={`${s.slate} min-h-screen`}>{children}</div>; }
