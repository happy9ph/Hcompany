// Lot 2 : retour de connexion Google RÉEL (page Vite portée) : lit les jetons dans le fragment (#), jamais dans la requête, puis
// /auth/oauth/complete pose le cookie de rafraîchissement. Remplace l'aperçu de la Phase 1.
import Page from "@/port/pages/auth/OAuthCallback.jsx";

export const metadata = { title: "OAuth Callback — H-Company" };
export default function P() { return <Page />; }
