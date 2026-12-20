// Hcompany — configuration Next.js (M1, étendue en M2).
// - rewrites same-origin vers le backend FastAPI : le cookie refresh_token reste « first-party »
//   (voir rapport M0 §3) — le navigateur ne parle jamais directement au backend.
// - en-têtes de sécurité repris de vercel.json (frontend Vite de référence).
// - API_ORIGIN est une variable SERVEUR : jamais préfixée NEXT_PUBLIC_.

import path from "node:path";
import { fileURLToPath } from "node:url";

export const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(self), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

export function buildRewrites(origin = process.env.API_ORIGIN) {
  const o = String(origin || "").replace(/\/+$/, "");
  if (!/^https?:\/\/[a-z0-9.-]+(:\d+)?$/i.test(o)) return []; // non configuré : aucun relais (échec explicite côté appel)
  return [
    { source: "/api/v1/:path*", destination: `${o}/api/v1/:path*` },
    { source: "/uploads/:path*", destination: `${o}/uploads/:path*` },
  ];
}

// Lot 1 (décision du propriétaire, 20 déc. 2026) — client API réel du port (src/port/lib/api.js), activé AU BUILD seulement si
//   1) HC_API_LIVE=1 est demandé explicitement, 2) API_ORIGIN est valide (rewrites actifs), et
//   3) API_ORIGIN est le backend CENTRAL : HTTPS sur un hôte autorisé (CENTRAL_API_HOSTS, plus HC_API_ALLOWED_HOSTS pour un
//      futur service Render de recette, même code). Aucun backend local : une origine de boucle locale n'est acceptée que pour
//      les tests automatisés avec faux backend (HC_API_ALLOW_LOOPBACK=1) ; une adresse de réseau privé (192.168.x…) jamais.
// Sans ces trois conditions, l'adaptateur sans réseau de la Phase 1 reste en place : un build Vercel existant ne bascule jamais seul
// (le projet hcompany-next-preview n'a pas HC_API_LIVE).
export const CENTRAL_API_HOSTS = ["hcompany-backend-cp9u.onrender.com"];
export function isLoopbackOrigin(origin) {
  try { return ["localhost", "127.0.0.1", "[::1]"].includes(new URL(String(origin)).hostname); } catch { return false; }
}
export function isCentralOrigin(origin, extraHosts = "") {
  let u; try { u = new URL(String(origin)); } catch { return false; }
  const allowed = [...CENTRAL_API_HOSTS, ...String(extraHosts || "").split(",").map((h) => h.trim().toLowerCase()).filter(Boolean)];
  return u.protocol === "https:" && !u.port && allowed.includes(u.hostname.toLowerCase());
}
export function apiLive(env = process.env) {
  if (env.HC_API_LIVE !== "1" || buildRewrites(env.API_ORIGIN).length === 0) return false;
  if (isCentralOrigin(env.API_ORIGIN, env.HC_API_ALLOWED_HOSTS)) return true;
  return isLoopbackOrigin(env.API_ORIGIN) && env.HC_API_ALLOW_LOOPBACK === "1"; // tests automatisés uniquement (faux backend)
}

// M2 — redirections de l'ancien routeur Vite (App.jsx). Temporaires (307) tant que la migration n'est pas validée :
// un 308 serait mis en cache par les navigateurs. Le fragment (#ancre) de l'URL d'origine est conservé par le navigateur
// lorsque Location n'en porte pas (RFC 9110 §10.2.2) — vérifié en navigateur dans le rapport M2.
export const REDIRECTS = [
  { source: "/partenaires", destination: "/infos", permanent: false },
  { source: "/cours/:id", destination: "/formations/:id", permanent: false },
  { source: "/formation-equipe", destination: "/formations/bouquets?plan=equipe#equipe", permanent: false },
  { source: "/logement/quartier", destination: "/app/logement", permanent: false },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Le dépôt contient aussi le projet Vite (package-lock.json parent) : on fixe la racine pour éviter l'inférence ambiguë.
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
  reactStrictMode: true,
  env: { HC_API_LIVE: apiLive() ? "1" : "0" }, // valeur figée au build (aucune URL ni secret exposé : un simple drapeau)
  poweredByHeader: false,
  // Par défaut Next.js ne met en mémoire que 10 Mo du corps d'une requête relayée et TRONQUE le reste
  // (constaté en M1 : upload multipart de 12 Mo -> « socket hang up »). On relève la limite ; la vraie limite
  // métier reste celle du backend (images 5 Mo par défaut). À revérifier sur la preview Vercel (routage différent).
  experimental: { proxyClientMaxBodySize: "50mb", globalNotFound: true }, // M3-P2-M1 (N-5) : 404 global avec plusieurs layouts racine
  async redirects() { return REDIRECTS; },
  async rewrites() { return [...buildRewrites()]; },
  async headers() { return [{ source: "/:path*", headers: SECURITY_HEADERS }]; },
};
export default nextConfig;
