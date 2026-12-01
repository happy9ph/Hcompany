// Équivalent Next.js de api/geo.js (Vite/Vercel) : pays d'après l'en-tête posé par Vercel. Même format de réponse.
export const dynamic = "force-dynamic";

export function GET(request) {
  const country = (request.headers.get("x-vercel-ip-country") || "").toUpperCase().slice(0, 2) || null;
  return Response.json({ country }, { headers: { "Cache-Control": "private, max-age=0, must-revalidate" } });
}
