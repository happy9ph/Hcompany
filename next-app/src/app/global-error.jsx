"use client";
export default function GlobalError({ reset }) {
  return (<html lang="fr"><body style={{ fontFamily: "system-ui", padding: "6rem 1rem", textAlign: "center" }}><h1>Une erreur est survenue</h1><button onClick={reset}>Réessayer</button></body></html>);
}
