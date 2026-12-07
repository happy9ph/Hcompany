// Sentry (navigateur) — PRÉPARATION M1, volontairement passive.
// Précaution héritée de M0 : le frontend Vite n'importe Sentry qu'à la demande (un import statique y a déjà causé un
// plantage en production). Ici aussi : rien n'est chargé tant que NEXT_PUBLIC_SENTRY_DSN est vide.
// NEXT_PUBLIC_SENTRY_DSN est un DSN public, non secret. Aucun enveloppage withSentryConfig() n'est activé en M1
// (upload de source maps, tunnel, etc. : à décider en M5 avec test serveur + client sur la preview).
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
if (dsn) {
  import("@sentry/nextjs").then((Sentry) => {
    Sentry.init({ dsn, environment: process.env.NEXT_PUBLIC_VERCEL_ENV || "preview", tracesSampleRate: 0, sendDefaultPii: false });
  }).catch(() => { /* ne jamais casser l'application à cause du monitoring */ });
}
