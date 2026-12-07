import { notFound } from "next/navigation";
import { ROUTES } from "@/lib/routes-manifest.js";
import { SPECS, FALLBACK } from "@/lib/page-specs.js";
import { MODULE_SERVICE, SERVICES } from "@/lib/services.js";
import AccessGate from "@/components/AccessGate.jsx";
import { Alert } from "@/components/ui/States.jsx";
import Hub from "@/components/templates/Hub.jsx";
import SearchView from "@/components/templates/SearchView.jsx";
import Detail from "@/components/templates/Detail.jsx";
import FormView from "@/components/templates/FormView.jsx";
import ListView from "@/components/templates/ListView.jsx";
import ItemView from "@/components/templates/ItemView.jsx";
import Dashboard from "@/components/templates/Dashboard.jsx";
import Auth from "@/components/templates/Auth.jsx";
import AppHome from "@/components/templates/AppHome.jsx";
import { Cart, Tracking, Legal, MapView, Player, Empty } from "@/components/templates/Misc.jsx";
import { DATA } from "@/lib/mock.js";

const byVite = new Map(ROUTES.map((r) => [r.vite, r]));

// Rendu des pages M3 · Phase 1. Remplace RoutePlaceholder : mêmes entrées (id, params), même contrôle d'accès structurel.
// Les pages non publiques s'affichent en « aperçu de conception » (données fictives, aucune session) et gardent
// l'attribut data-access-gate : la vraie garde reste à brancher avec le fournisseur Utilisateur.
export default function PageRenderer({ id, params = {} }) {
  const entry = byVite.get(id);
  if (!entry) notFound();
  const raw = SPECS[id] ?? FALLBACK;
  const spec = raw.rowsFrom ? { ...raw, rows: DATA[raw.rowsFrom].map((r) => ({ d: r.d, l: r.l, s: r.s, a: r.a })) } : raw;
  const svc = spec.svc ?? MODULE_SERVICE[entry.module] ?? "brand";
  const gated = entry.access !== "public";
  const view = {
    hub: <Hub spec={spec} svc={svc} />, search: <SearchView spec={spec} />, detail: <Detail spec={spec} params={params} />, form: <FormView spec={spec} />,
    list: <ListView spec={spec} />, item: <ItemView spec={spec} params={params} />, dashboard: <Dashboard spec={spec} />, auth: <Auth spec={spec} />,
    appHome: <AppHome />, cart: <Cart spec={spec} />, tracking: <Tracking spec={spec} />, legal: <Legal spec={spec} />, map: <MapView spec={spec} />, player: <Player spec={spec} />, empty: <Empty spec={spec} />,
  }[spec.t] ?? <Empty spec={FALLBACK} />;
  const notReady = svc !== "brand" && SERVICES[svc] && !SERVICES[svc].ready && spec.t !== "auth";
  return (
    <main data-route={id} data-service={svc} data-template={spec.t} {...(gated ? { "data-access-gate": entry.access } : {})}>
      {spec.t !== "auth" && (gated || notReady) && (
        <div className="border-b border-line bg-amber-50 dark:bg-amber-950/25">
          <div className="mx-auto flex max-w-content flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-xs text-amber-950 dark:text-amber-200 sm:px-6">
            <strong className="font-semibold">Aperçu de conception</strong>
            <span>{notReady ? `${SERVICES[svc].label} n'est pas encore fonctionnel : interface et données fictives uniquement.` : "Données fictives."}</span>
            {gated && <span>Zone {entry.access === "private" ? "connectée" : entry.access} : l&apos;accès réel sera appliqué avec la session (hors Phase 1).</span>}
          </div>
        </div>
      )}
      {spec.t === "auth" ? view : view}
    </main>
  );
}
