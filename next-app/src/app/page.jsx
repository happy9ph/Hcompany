// TEMPORAIRE (M1/M2) : vérification technique, à SUPPRIMER avant toute mise en production.
import Link from "next/link";

export default function Page() {
  return (
    <main className="mx-auto max-w-content px-4 py-16">
      <p className="text-xs uppercase tracking-[0.14em] text-ink-faint">Migration Next.js · M1</p>
      <h1 className="mt-3 font-display text-4xl">H-Company — fondation</h1>
      <p className="mt-3 text-ink-soft max-w-prose">Socle technique uniquement. Les pages métier restent sur le frontend Vite de production jusqu'à validation.</p>
      <Link href="/m1-check" className="mt-6 inline-flex rounded-full bg-coffee px-5 py-2.5 text-on-coffee">Contrôles techniques M1</Link>
    </main>
  );
}
