"use client";
export default function Error({ reset }) {
  return (<main lang="fr" className="mx-auto max-w-content px-4 py-24 text-center"><h1 className="font-display text-3xl">Une erreur est survenue</h1><button onClick={reset} className="mt-6 rounded-full bg-coffee px-5 py-2.5 text-on-coffee">Réessayer</button></main>);
}
