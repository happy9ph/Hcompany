// Faux backend local (aucun accès réseau externe, aucune donnée réelle) qui imite le CONTRAT observé dans le backend FastAPI
// (rapport M0 §3) pour tester les rewrites : cookie refresh_token HttpOnly/Path=/api/v1/auth, corps multipart, codes d'erreur.
import http from "node:http";
import crypto from "node:crypto";

export function startMock(port = 4100) {
  const srv = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://x");
    const chunks = []; for await (const c of req) chunks.push(c);
    const body = Buffer.concat(chunks);
    const send = (code, obj, headers = {}) => { res.writeHead(code, { "Content-Type": "application/json", ...headers }); res.end(JSON.stringify(obj)); };
    const COOKIE = "refresh_token=MOCK-REFRESH; HttpOnly; Secure; SameSite=None; Path=/api/v1/auth; Max-Age=2592000";

    if (url.pathname === "/api/v1/auth/login" && req.method === "POST")
      return send(200, { access_token: "mock-access", refresh_token: "MOCK-REFRESH", user: { id: 1, email: "x@example.test" } }, { "Set-Cookie": [COOKIE, "second=1; Path=/; SameSite=Lax"] });
    if (url.pathname === "/api/v1/auth/refresh" && req.method === "POST") {
      const fromCookie = /(?:^|;\s*)refresh_token=([^;]+)/.exec(req.headers.cookie || "")?.[1];
      let fromBody; try { fromBody = JSON.parse(body.toString() || "{}").refresh_token; } catch { /* corps vide */ }
      const tok = fromCookie || fromBody;
      if (!tok) return send(401, { detail: "Session expirée, reconnectez-vous." });
      return send(200, { access_token: "mock-access-2", refresh_token: tok, user: { id: 1 }, via: fromCookie ? "cookie" : "body" });
    }
    if (url.pathname === "/api/v1/auth/logout" && req.method === "POST")
      return send(200, { detail: "Déconnecté." }, { "Set-Cookie": "refresh_token=; Max-Age=0; Path=/api/v1/auth" });
    if (url.pathname === "/api/v1/upload" && req.method === "POST")
      return send(200, { bytes: body.length, sha256: crypto.createHash("sha256").update(body).digest("hex"), contentType: req.headers["content-type"] || null });
    if (url.pathname === "/api/v1/echo")
      return send(200, { method: req.method, query: url.search, bodyBytes: body.length, auth: req.headers.authorization || null, adminConfirm: req.headers["x-admin-confirm"] || null, host: req.headers.host });
    const m = /^\/api\/v1\/status\/(\d{3})$/.exec(url.pathname);
    if (m) return send(Number(m[1]), { detail: `mock ${m[1]}` });
    if (url.pathname === "/uploads/hello.txt") { res.writeHead(200, { "Content-Type": "text/plain" }); return res.end("fichier servi"); }
    return send(404, { detail: "Not found" });
  });
  return new Promise((r) => srv.listen(port, "127.0.0.1", () => r(srv)));
}

if (import.meta.url === `file://${process.argv[1]}`) { await startMock(Number(process.env.MOCK_PORT) || 4100); console.log("mock backend :4100"); }
