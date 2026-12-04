import Link from "next/link";
export default function NotFound() {
  return (<main lang="fr" className="mx-auto max-w-content px-4 py-24 text-center"><h1 className="font-display text-5xl">404</h1><p className="mt-3 text-ink-soft">Page introuvable.</p><Link href="/" className="mt-6 inline-block underline">Accueil</Link></main>);
}
