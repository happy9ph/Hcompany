// Lot 2 : « / » = RootGate de Vite (redirection côté client selon la session : /admin, /agent, /dashboard ou /app ; /app sans session).
// Remplace la page technique temporaire de M1 (C-03).
import PortProviders from "@/port/PortProviders.jsx";
import RootGate from "@/port/RootGate.jsx";
import { getRequestLang } from "@/lib/lang-server.js";

export const metadata = { title: "H-Company" };
export default async function Page() {
  return <PortProviders clientOnly lang={await getRequestLang()}><RootGate /></PortProviders>;
}
