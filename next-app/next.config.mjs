// Hcompany — configuration Next.js (M1).
// - rewrites same-origin vers le backend FastAPI : le cookie refresh_token reste « first-party »
//   (voir rapport M0 §3) — le navigateur ne parle jamais directement au backend.
// - en-têtes de sécurité repris de vercel.json (frontend Vite de référence).
// - API_ORIGIN est une variable SERVEUR : jamais préfixée NEXT_PUBLIC_.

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

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Par défaut Next.js ne met en mémoire que 10 Mo du corps d'une requête relayée et TRONQUE le reste
  // (constaté en M1 : upload multipart de 12 Mo -> « socket hang up »). On relève la limite ; la vraie limite
  // métier reste celle du backend (images 5 Mo par défaut). À revérifier sur la preview Vercel (routage différent).
  experimental: { proxyClientMaxBodySize: "50mb" },
  async rewrites() { return buildRewrites(); },
  async headers() { return [{ source: "/:path*", headers: SECURITY_HEADERS }]; },
};
export default nextConfig;
