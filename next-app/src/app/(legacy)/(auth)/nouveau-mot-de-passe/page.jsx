// Lot 2 (décision D-B4) : nouveau mot de passe RÉEL (page Vite portée : session ouverte par le code OTP « reset_password », aucun
// jeton dans l'URL), à la place de l'aperçu de la Phase 1 qui évoquait un lien ?token=.
import Page from "@/port/pages/auth/NewPassword.jsx";

export const metadata = { title: "New Password — H-Company" };
export default function P() { return <Page />; }
