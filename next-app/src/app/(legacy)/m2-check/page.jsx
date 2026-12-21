import { notFound } from "next/navigation";
import { SITE_PUBLIC } from "@/lib/site-metadata.js"; // en production publique : route technique retirée (404)
import Link from "next/link";
import { ROUTES } from "@/lib/routes-manifest.js";

export const metadata = { title: "Contrôle M2 (temporaire)" };

// TEMPORAIRE (M2) : index de toutes les routes migrées + accès au déclencheur d'erreur.
// À SUPPRIMER avant toute mise en production (avec "/" technique, /m1-check et /m2-check/crash).
export default function M2Check() {
  if (SITE_PUBLIC) notFound();
  const pages = ROUTES.filter((r) => r.kind === "page");
  const others = ROUTES.filter((r) => r.kind !== "page");
  return (
    <main className="mx-auto max-w-content px-4 py-10">
      <p className="text-xs uppercase tracking-wide text-ink-faint">TEMPORAIRE — à supprimer avant la production</p>
      <h1 className="mt-2 font-display text-3xl">Contrôle des routes M2</h1>
      <p className="mt-2 text-sm text-ink-soft">{pages.length} pages · {others.length} autres entrées (redirections, layout, 404, racine). Les routes dynamiques sont ouvertes avec une valeur d&apos;exemple.</p>
      <p className="mt-4 text-sm"><Link className="underline" href="/m2-check/crash">Déclencher une erreur applicative (teste error.jsx)</Link></p>
      <ul className="mt-6 grid gap-1 text-sm sm:grid-cols-2">
        {pages.map((r) => (
          <li key={r.vite}><Link className="underline" href={r.next.replace(/:(\w+)/g, "exemple")}>{r.vite}</Link> <span className="text-ink-faint">· {r.access}</span></li>
        ))}
      </ul>
    </main>
  );
}
