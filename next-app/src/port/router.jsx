"use client";
// Adaptateur minimal React Router → Next.js pour les composants Vite portés (même API, aucun routeur Vite).
import NextLink from "next/link";
import { useRouter, usePathname, useSearchParams as useNextSearchParams, useParams as useNextParams } from "next/navigation";
import { createContext, forwardRef, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { localizePath, stripLang } from "@/lib/migrated-routes.js";
import { navigateWithState, readNavState, resetNavState, resolveNavState, subscribeNavState, syncNavState } from "@/lib/nav-state.js";

export { stripLang };
const href0 = (to) => (typeof to === "string" ? to : `${to?.pathname ?? ""}${to?.search ?? ""}${to?.hash ?? ""}`);
// M3-P2-M1 — adaptateur centralisé : sous /fr/… ou /en/… (paramètre d'URL `lang`), un lien vers une route MIGRÉE du registre
// reçoit le préfixe de langue ; tout autre chemin (non migré, OAuth/QR, API, externe, ancre) reste tel quel. Hors préfixe : aucun changement.
const useHref = () => { const lang = (usePathname().match(/^\/(fr|en)(?=\/|$)/) || [])[1]; return useCallback((to) => localizePath(href0(to), lang), [lang]); };
// M2-B2 : `state` est conservé dans history.state (src/lib/nav-state.js). Le href rendu est inchangé ; sans `state`, le clic
// suit exactement le chemin d'avant (navigation par next/link). Clic modifié (nouvel onglet…) ou cible externe : rien n'est intercepté.
export const Link = forwardRef(function Link({ to, replace, state, reloadDocument, onClick, target, ...rest }, ref) { // eslint-disable-line no-unused-vars
  const href = useHref(); const r = useRouter(); const h = href(to ?? "#");
  const click = (e) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (target && target !== "_self")) return;
    if (state === undefined) { resetNavState(); return; }
    if (!h.startsWith("/") || h.startsWith("//")) return;
    e.preventDefault();
    navigateWithState({ router: r, href: h, state, replace });
  };
  return <NextLink ref={ref} href={h} replace={replace} target={target} onClick={click} {...rest} />;
});
export function NavLink({ to, className, children, end, ...rest }) {
  const href = useHref(); const path = stripLang(usePathname()); const h0 = href0(to); const h = href(to);
  const on = end ? path === h0 : path === h0 || path.startsWith(h0 + "/");
  const cls = typeof className === "function" ? className({ isActive: on }) : className;
  return <NextLink href={h} className={cls} aria-current={on ? "page" : undefined} {...rest}>{typeof children === "function" ? children({ isActive: on }) : children}</NextLink>;
}
export function useNavigate() {
  const r = useRouter(); const href = useHref();
  return useMemo(() => (to, opts = {}) => { if (typeof to === "number") return to < 0 ? r.back() : r.forward(); navigateWithState({ router: r, href: href(to), state: opts.state, replace: opts.replace }); }, [r, href]);
}
export function useLocation() {
  const rawPath = usePathname(); const pathname = stripLang(rawPath); const sp = useNextSearchParams();
  const hash = typeof window !== "undefined" ? window.location.hash : "";
  // M2-B2 : état de navigation (null au rendu serveur et sans état), résolu pour l'URL que Next rend (disponible dès le premier
  // rendu de la page d'arrivée, A-1) ; écrit dans l'entrée d'arrivée après chaque navigation.
  const entry = useSyncExternalStore(subscribeNavState, readNavState, () => null);
  const state = resolveNavState(rawPath, sp.toString(), entry);
  useEffect(() => { syncNavState(); }, [pathname, sp]);
  return useMemo(() => ({ pathname, search: sp.toString() ? `?${sp}` : "", hash, state, key: pathname + sp }), [pathname, sp, hash, state]);
}
export const useNavigationType = () => "PUSH";
export const useParams = useNextParams;
export function useSearchParams() {
  const sp = useNextSearchParams(); const r = useRouter(); const path = usePathname();
  const set = useCallback((next, opts = {}) => {
    const cur = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
    const v = typeof next === "function" ? next(cur) : next;
    const q = new URLSearchParams(v).toString();
    (opts.replace ? r.replace : r.push)(`${path}${q ? `?${q}` : ""}`);
  }, [r, path]);
  return [useMemo(() => new URLSearchParams(sp.toString()), [sp]), set];
}
export function Navigate({ to, replace, state }) {
  const r = useRouter(); const href = useHref(); const h = href(to);
  useEffect(() => { navigateWithState({ router: r, href: h, state, replace }); }, [r, h, replace]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
const OutletCtx = createContext(null);
export const OutletProvider = ({ children, outlet }) => <OutletCtx.Provider value={outlet ?? children}>{children}</OutletCtx.Provider>;
const OutletCtxData = createContext(undefined);
export const Outlet = ({ context }) => <OutletCtxData.Provider value={context}>{useContext(OutletCtx)}</OutletCtxData.Provider>;
export const useOutletContext = () => useContext(OutletCtxData);
// matchPath minimal (motifs « /a/:id/* »)
export function matchPath(pattern, pathname) {
  const pat = typeof pattern === "string" ? pattern : pattern.path; const end = typeof pattern === "object" && pattern.end === false;
  const re = new RegExp("^" + pat.replace(/\/\*$/, "(?:/.*)?").replace(/:(\w+)/g, "([^/]+)") + (end || pat.endsWith("*") ? "" : "/?$"));
  const m = pathname.match(re); if (!m) return null;
  const keys = [...pat.matchAll(/:(\w+)/g)].map((x) => x[1]);
  return { params: Object.fromEntries(keys.map((k, i) => [k, m[i + 1]])), pathname, pattern };
}
