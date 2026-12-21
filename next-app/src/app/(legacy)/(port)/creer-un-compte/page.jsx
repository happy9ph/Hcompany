// Plus de page d'inscription séparée : /connexion crée le compte à la première connexion (Google ou code e-mail).
// La route reste pour les anciens liens et renvoie vers /connexion en gardant l'état de navigation.
import Page from "@/components/auth/VersConnexion.jsx";

export const metadata = { title: "Sign In — H-Company" };
export default function P() { return <Page />; }
