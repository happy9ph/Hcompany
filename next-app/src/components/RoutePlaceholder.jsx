import { notFound } from "next/navigation";
import { ROUTES } from "@/lib/routes-manifest.js";
import AccessGate from "@/components/AccessGate.jsx";

const byVite = new Map(ROUTES.map((r) => [r.vite, r]));

// Page TEMPORAIRE de M2 : marque l'emplacement d'une route Vite dans l'App Router.
// Le contenu réel (pages, données, providers) est migré après M3. Ne fait AUCUN appel réseau.
export default function RoutePlaceholder({ id, params = {} }) {
  const entry = byVite.get(id);
  if (!entry) notFound();
  const keys = Object.keys(params);
  return (
    <main className="mx-auto max-w-content px-4 py-10" data-route-placeholder={id}>
      <p className="text-xs uppercase tracking-wide text-ink-faint">Migration M2 — emplacement de route (temporaire)</p>
      <h1 className="mt-2 font-display text-3xl">{entry.title}</h1>
      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-ink-faint">Route Vite</dt><dd><code>{entry.vite}</code></dd>
        <dt className="text-ink-faint">Source Vite</dt><dd><code>{entry.source ?? "—"}</code></dd>
        <dt className="text-ink-faint">Accès déclaré</dt><dd>{entry.access} <span className="text-ink-faint">(provisoire)</span></dd>
        {keys.map((k) => (<div key={k} className="contents"><dt className="text-ink-faint">Paramètre « {k} »</dt><dd><code>{String(params[k])}</code></dd></div>))}
      </dl>
      <div className="mt-6"><AccessGate access={entry.access}><p className="text-sm text-ink-soft">Route publique : contenu réel à migrer après M3.</p></AccessGate></div>
    </main>
  );
}
