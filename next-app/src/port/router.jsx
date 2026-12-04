"use client";
// Adaptateur minimal React Router → Next.js pour les composants Vite portés (même API, aucun routeur Vite).
import NextLink from "next/link";
import { useRouter, usePathname, useSearchParams as useNextSearchParams, useParams as useNextParams } from "next/navigation";
import { createContext, forwardRef, useCallback, useContext, useEffect, useMemo } from "react";

const href0 = (to) => (typeof to === "string" ? to : `${to?.pathname ?? ""}${to?.search ?? ""}${to?.hash ?? ""}`);
// SPIKE M3 : préfixe de langue ajouté seulement aux 6 routes du prototype (les autres restent sans préfixe, hors du spike).
const SPIKE = /^\/(infos|h\/[^/?#]+|formations|formations\/\d+|connexion|compte)([?#].*)?$/;
const PREFIX = /^\/(fr|en)(?=\/|$)/;
export const stripLang = (p) => (typeof p === "string" ? p.replace(PREFIX, "") || "/" : p);
const withLang = (h, lang) => (lang && SPIKE.test(h) ? `/${lang}${h}` : h);
const useHref = () => { const lang = useNextParams()?.lang; return useCallback((to) => withLang(href0(to), lang), [lang]); };
export const Link = forwardRef(function Link({ to, replace, state, reloadDocument, ...rest }, ref) { // eslint-disable-line no-unused-vars
  const href = useHref();
  return <NextLink ref={ref} href={href(to ?? "#")} replace={replace} {...rest} />;
});
export function NavLink({ to, className, children, end, ...rest }) {
  const href = useHref(); const path = stripLang(usePathname()); const h0 = href0(to); const h = href(to);
  const on = end ? path === h0 : path === h0 || path.startsWith(h0 + "/");
  const cls = typeof className === "function" ? className({ isActive: on }) : className;
  return <NextLink href={h} className={cls} aria-current={on ? "page" : undefined} {...rest}>{typeof children === "function" ? children({ isActive: on }) : children}</NextLink>;
}
export function useNavigate() {
  const r = useRouter(); const href = useHref();
  return useMemo(() => (to, opts = {}) => { if (typeof to === "number") return to < 0 ? r.back() : r.forward(); return opts.replace ? r.replace(href(to)) : r.push(href(to)); }, [r, href]);
}
export function useLocation() {
  const pathname = stripLang(usePathname()); const sp = useNextSearchParams();
  const hash = typeof window !== "undefined" ? window.location.hash : "";
  return useMemo(() => ({ pathname, search: sp.toString() ? `?${sp}` : "", hash, state: null, key: pathname + sp }), [pathname, sp, hash]);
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
export function Navigate({ to, replace }) {
  const r = useRouter(); const href = useHref(); const h = href(to);
  useEffect(() => { (replace ? r.replace : r.push)(h); }, [r, h, replace]);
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
