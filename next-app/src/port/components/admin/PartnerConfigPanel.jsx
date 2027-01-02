"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Loader2, Plus, Save, X } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext.jsx";

/**
 * Admin : demandes de modules/autorisations et configuration « Devenir partenaire »
 * (activités, types de pièces, matrice pays × activité × statut juridique), sans toucher au code.
 * Toutes les écritures passent par les routes admin confirmées du backend.
 */

const T = {
  fr: {
    tabs: { requests: "Demandes de modules", categories: "Activités", docs: "Types de pièces", matrix: "Matrice documentaire" },
    noRequests: "Aucune demande en attente.", confirm: "Confirmer", cancel: "Annuler", accept: "Accorder", refuse: "Refuser", reason: "Motif (visible du partenaire)",
    plan: "Offre", activeMods: "modules actifs", save: "Enregistrer", saved: "Enregistré.", err: "Une erreur est survenue.",
    key: "Clé", labelFr: "Libellé FR", labelEn: "Libellé EN", module: "Module", access: "Autorisation", active: "Active", order: "Ordre",
    formats: "Formats", maxMb: "Taille max (Mo)", expiry: "Date d'expiration", reasonFr: "Pourquoi (FR)", reasonEn: "Pourquoi (EN)",
    category: "Activité", country: "Pays", entity: "Statut", document: "Pièce", level: "Niveau", legal: "Statut légal", appliesTo: "S'applique à",
    condition: "Condition", noteFr: "Note FR", noteEn: "Note EN", add: "Ajouter une règle", any: "Tous", filter: "Filtrer",
    legalHelp: "« à confirmer » : la pièce reste facultative tant que la règle n'est pas validée juridiquement.",
    status: { requested: "En attente", approved: "Accordées", rejected: "Refusées" },
  },
  en: {
    tabs: { requests: "Module requests", categories: "Business types", docs: "Document types", matrix: "Document matrix" },
    noRequests: "No pending request.", confirm: "Confirm", cancel: "Cancel", accept: "Grant", refuse: "Reject", reason: "Reason (visible to the partner)",
    plan: "Plan", activeMods: "active modules", save: "Save", saved: "Saved.", err: "Something went wrong.",
    key: "Key", labelFr: "Label FR", labelEn: "Label EN", module: "Module", access: "Authorisation", active: "Active", order: "Order",
    formats: "Formats", maxMb: "Max size (MB)", expiry: "Expiry date", reasonFr: "Why (FR)", reasonEn: "Why (EN)",
    category: "Business", country: "Country", entity: "Status", document: "Document", level: "Level", legal: "Legal status", appliesTo: "Applies to",
    condition: "Condition", noteFr: "Note FR", noteEn: "Note EN", add: "Add a rule", any: "All", filter: "Filter",
    legalHelp: "“to confirm”: the document stays optional until the rule is legally validated.",
    status: { requested: "Pending", approved: "Granted", rejected: "Rejected" },
  },
};
const TARGET = { restaurant: "H-Food", shopping: "H-Shopping", lodging: "H-Lodge", transport: "H-Transport", tourism: "H-Tourisme", learning: "H-Learning", relay_agency: "Agence relais", parcel_agency: "Agence colis" };
const errText = (e, t) => (typeof e?.data?.detail === "string" ? e.data.detail : e?.data?.detail?.message || t.err);
const input = "rounded-lg border border-line bg-cream/40 px-2.5 py-1.5 text-sm text-ink w-full";

export default function PartnerConfigPanel({ withAuth, api }) {
  const { lang } = useLanguage();
  const t = T[lang] || T.fr;
  const [tab, setTab] = useState("requests");
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="tablist">
        {Object.entries(t.tabs).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`rounded-full px-4 py-2 text-sm font-medium ${tab === k ? "bg-ink text-cream" : "bg-surface border border-line text-ink-soft hover:bg-cream/60"}`}>{l}</button>
        ))}
      </div>
      {tab === "requests" ? <Requests t={t} lang={lang} withAuth={withAuth} api={api} /> : <Config tab={tab} t={t} lang={lang} withAuth={withAuth} api={api} />}
    </div>
  );
}

function Requests({ t, lang, withAuth, api }) {
  const [status, setStatus] = useState("requested");
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    // Le backend répond { items: [...] }.
    try { const r = await withAuth((tk) => api.partnerDossier.admin.moduleRequests(tk, status)); setItems(Array.isArray(r) ? r : r?.items || []); setErr(""); } catch (e) { setErr(errText(e, t)); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, withAuth, api]);
  useEffect(() => { load(); }, [load]);
  const [ask, setAsk] = useState(null); // { id, decision, reason } : motif saisi sous la demande
  const decide = async (r, { decision, reason }) => {
    setBusy(true);
    try { setAsk(null); await withAuth((tk) => api.partnerDossier.admin.decideModuleRequest(tk, r.id, { decision, reason })); await load(); }
    catch (e) { setErr(errText(e, t)); } finally { setBusy(false); }
  };
  return (
    <div className="bg-surface border border-line rounded-2xl p-5 space-y-4">
      <div className="flex gap-2">
        {Object.entries(t.status).map(([k, l]) => (
          <button key={k} type="button" onClick={() => setStatus(k)} className={`rounded-full px-3 py-1.5 text-xs ${status === k ? "bg-latte-soft text-ink" : "border border-line text-ink-soft"}`}>{l}</button>
        ))}
      </div>
      {err && <p className="text-sm text-red-700" role="alert">{err}</p>}
      {items === null ? <Loader2 size={18} className="animate-spin text-coffee" /> : items.length === 0 ? <p className="text-sm text-ink-soft">{t.noRequests}</p> : (
        <ul className="divide-y divide-line">
          {items.map((r) => (
            <li key={r.id} className="py-3 flex flex-wrap items-center gap-3 justify-between">
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">{TARGET[r.target] || r.target} · <span className="text-ink-soft font-normal">{r.email}</span></p>
                <p className="text-xs text-ink-faint">
                  {t.plan} {lang === "en" ? r.plan?.label_en : r.plan?.label_fr} · {r.plan?.active_modules ?? 0}{r.plan?.max_modules ? `/${r.plan.max_modules}` : ""} {t.activeMods}
                  {r.note ? ` · « ${r.note} »` : ""}{r.reason ? ` · ${r.reason}` : ""}
                </p>
              </div>
              {r.status === "requested" && (
                <div className="flex gap-2">
                  <button type="button" disabled={busy} onClick={() => setAsk({ id: r.id, decision: "approve", reason: "" })} className="inline-flex items-center gap-1 rounded-lg bg-ink text-cream px-3 py-1.5 text-xs disabled:opacity-50"><Check size={13} /> {t.accept}</button>
                  <button type="button" disabled={busy} onClick={() => setAsk({ id: r.id, decision: "reject", reason: "" })} className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs text-ink-soft disabled:opacity-50"><X size={13} /> {t.refuse}</button>
                </div>
              )}
              {ask?.id === r.id && (
                <div className="w-full space-y-2">
                  <label className="block text-xs text-ink-soft">{t.reason}
                    <textarea rows={2} maxLength={500} value={ask.reason} onChange={(e) => setAsk({ ...ask, reason: e.target.value })} className={`${input} mt-1`} />
                  </label>
                  <div className="flex gap-2">
                    <button type="button" disabled={busy || (ask.decision === "reject" && ask.reason.trim().length < 3)} onClick={() => decide(r, { ...ask, reason: ask.reason.trim() })} className="rounded-lg bg-ink text-cream px-3 py-1.5 text-xs disabled:opacity-50">{t.confirm} : {(ask.decision === "approve" ? t.accept : t.refuse).toLowerCase()}</button>
                    <button type="button" onClick={() => setAsk(null)} className="rounded-lg border border-line px-3 py-1.5 text-xs text-ink-soft">{t.cancel}</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Config({ tab, t, lang, withAuth, api }) {
  const [cfg, setCfg] = useState(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const load = useCallback(async () => {
    try { setCfg(await withAuth((tk) => api.partnerDossier.admin.config(tk))); setErr(""); } catch (e) { setErr(errText(e, t)); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [withAuth, api]);
  useEffect(() => { load(); }, [load]);
  const save = async (fn) => {
    setErr(""); setMsg("");
    try { await withAuth(fn); setMsg(t.saved); await load(); } catch (e) { setErr(errText(e, t)); }
  };
  if (!cfg) return err ? <p className="text-sm text-red-700">{err}</p> : <Loader2 size={18} className="animate-spin text-coffee" />;
  return (
    <div className="space-y-3">
      {err && <p className="text-sm text-red-700" role="alert">{err}</p>}
      {msg && <p className="text-sm text-emerald-700" role="status">{msg}</p>}
      {tab === "categories" && <Categories t={t} cfg={cfg} save={save} api={api} />}
      {tab === "docs" && <DocTypes t={t} cfg={cfg} save={save} api={api} />}
      {tab === "matrix" && <Matrix t={t} lang={lang} cfg={cfg} save={save} api={api} />}
    </div>
  );
}

function Row({ initial, render, onSave, t }) {
  const [v, setV] = useState(initial);
  useEffect(() => setV(initial), [initial]);
  const dirty = JSON.stringify(v) !== JSON.stringify(initial);
  return (
    <tr className="border-t border-line align-top">
      {render(v, (patch) => setV({ ...v, ...patch }))}
      <td className="p-2">
        <button type="button" disabled={!dirty} onClick={() => onSave(v)} aria-label={t.save} className="inline-flex items-center gap-1 rounded-lg bg-ink text-cream px-2.5 py-1.5 text-xs disabled:opacity-30"><Save size={13} /></button>
      </td>
    </tr>
  );
}

const Table = ({ head, children }) => (
  <div className="bg-surface border border-line rounded-2xl overflow-x-auto">
    <table className="w-full text-sm">
      <thead><tr className="text-left text-[11px] uppercase tracking-wide text-ink-faint">{head.map((h) => <th key={h} className="p-2 font-medium">{h}</th>)}<th /></tr></thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

function Categories({ t, cfg, save, api }) {
  return (
    <Table head={[t.key, t.labelFr, t.labelEn, t.module, t.access, t.order, t.active]}>
      {cfg.categories.map((c) => (
        <Row key={c.key} t={t} initial={c} onSave={(v) => save((tk) => api.partnerDossier.admin.putCategory(tk, c.key, {
          label_fr: v.label_fr, label_en: v.label_en, description_fr: v.description_fr || "", description_en: v.description_en || "",
          service: v.service || "", module: v.module || null, access_kind: v.access_kind || null, is_active: !!v.is_active, sort_order: Number(v.sort_order) || 0,
        }))} render={(v, set) => (
          <>
            <td className="p-2 font-mono text-xs text-ink-soft">{c.key}</td>
            <td className="p-2"><input className={input} value={v.label_fr} onChange={(e) => set({ label_fr: e.target.value })} /></td>
            <td className="p-2"><input className={input} value={v.label_en} onChange={(e) => set({ label_en: e.target.value })} /></td>
            <td className="p-2 text-xs text-ink-soft">{v.module ? TARGET[v.module] || v.module : "—"}</td>
            <td className="p-2 text-xs text-ink-soft">{v.access_kind ? TARGET[v.access_kind] || v.access_kind : "—"}</td>
            <td className="p-2 w-20"><input type="number" className={input} value={v.sort_order ?? 0} onChange={(e) => set({ sort_order: e.target.value })} /></td>
            <td className="p-2"><input type="checkbox" checked={!!v.is_active} onChange={(e) => set({ is_active: e.target.checked })} /></td>
          </>
        )} />
      ))}
    </Table>
  );
}

function DocTypes({ t, cfg, save, api }) {
  return (
    <Table head={[t.key, t.labelFr, t.labelEn, t.formats, t.maxMb, t.expiry, t.active]}>
      {cfg.document_types.map((d) => (
        <Row key={d.key} t={t} initial={{ ...d, formats: Array.isArray(d.formats) ? d.formats.join(",") : d.formats }} onSave={(v) => save((tk) => api.partnerDossier.admin.putDocumentType(tk, d.key, {
          label_fr: v.label_fr, label_en: v.label_en, reason_fr: v.reason_fr || "", reason_en: v.reason_en || "",
          formats: String(v.formats).split(",").map((x) => x.trim()).filter(Boolean), max_mb: Number(v.max_mb) || 5, has_expiry: !!v.has_expiry, is_active: !!v.is_active,
        }))} render={(v, set) => (
          <>
            <td className="p-2 font-mono text-xs text-ink-soft">{d.key}</td>
            <td className="p-2"><input className={input} value={v.label_fr} onChange={(e) => set({ label_fr: e.target.value })} /></td>
            <td className="p-2"><input className={input} value={v.label_en} onChange={(e) => set({ label_en: e.target.value })} /></td>
            <td className="p-2 w-36"><input className={input} value={v.formats} onChange={(e) => set({ formats: e.target.value })} /></td>
            <td className="p-2 w-20"><input type="number" min={1} max={10} className={input} value={v.max_mb} onChange={(e) => set({ max_mb: e.target.value })} /></td>
            <td className="p-2"><input type="checkbox" checked={!!v.has_expiry} onChange={(e) => set({ has_expiry: e.target.checked })} /></td>
            <td className="p-2"><input type="checkbox" checked={!!v.is_active} onChange={(e) => set({ is_active: e.target.checked })} /></td>
          </>
        )} />
      ))}
    </Table>
  );
}

const EMPTY_RULE = { category_key: "*", country: "*", entity_type: "*", document_key: "", level: "optional", condition: "", applies_to: "registration", legal_status: "to_confirm", note_fr: "", note_en: "", is_active: true, sort_order: 0 };

function Matrix({ t, lang, cfg, save, api }) {
  const [f, setF] = useState({ category_key: "", country: "" });
  const [draft, setDraft] = useState(EMPTY_RULE);
  const docLabel = useMemo(() => Object.fromEntries(cfg.document_types.map((d) => [d.key, lang === "en" ? d.label_en : d.label_fr])), [cfg, lang]);
  const cats = ["*", ...cfg.categories.map((c) => c.key)];
  const rules = cfg.requirements.filter((r) => (!f.category_key || r.category_key === f.category_key) && (!f.country || r.country === f.country));
  const body = (v) => ({ category_key: v.category_key, country: v.country, entity_type: v.entity_type, document_key: v.document_key, level: v.level,
    condition: v.condition || "", applies_to: v.applies_to, legal_status: v.legal_status, note_fr: v.note_fr || "", note_en: v.note_en || "",
    is_active: !!v.is_active, sort_order: Number(v.sort_order) || 0 });
  const sel = (value, onChange, opts) => (
    <select className={input} value={value} onChange={(e) => onChange(e.target.value)}>{opts.map((o) => <option key={o} value={o}>{o === "*" ? t.any : docLabel[o] || o}</option>)}</select>
  );
  const cells = (v, set) => (
    <>
      <td className="p-2 min-w-[120px]">{sel(v.category_key, (x) => set({ category_key: x }), cats)}</td>
      <td className="p-2 w-20">{sel(v.country, (x) => set({ country: x }), ["*", "ZM", "CD"])}</td>
      <td className="p-2 min-w-[120px]">{sel(v.entity_type, (x) => set({ entity_type: x }), ["*", "individual", "registered_business", "company"])}</td>
      <td className="p-2 min-w-[160px]">{sel(v.document_key, (x) => set({ document_key: x }), ["", ...cfg.document_types.map((d) => d.key)])}</td>
      <td className="p-2">{sel(v.level, (x) => set({ level: x }), ["required", "optional"])}</td>
      <td className="p-2">{sel(v.legal_status, (x) => set({ legal_status: x }), ["platform", "confirmed", "to_confirm"])}</td>
      <td className="p-2">{sel(v.applies_to, (x) => set({ applies_to: x }), ["registration", "activity"])}</td>
      <td className="p-2 min-w-[110px]"><input className={input} value={v.condition || ""} onChange={(e) => set({ condition: e.target.value })} /></td>
      <td className="p-2"><input type="checkbox" checked={!!v.is_active} onChange={(e) => set({ is_active: e.target.checked })} /></td>
    </>
  );
  return (
    <div className="space-y-3">
      <p className="text-xs text-ink-soft">{t.legalHelp}</p>
      <div className="flex flex-wrap gap-3 items-end">
        <label className="text-xs text-ink-soft">{t.category}<select className={input} value={f.category_key} onChange={(e) => setF({ ...f, category_key: e.target.value })}><option value="">{t.any}</option>{cats.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
        <label className="text-xs text-ink-soft">{t.country}<select className={input} value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })}><option value="">{t.any}</option>{["*", "ZM", "CD"].map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
      </div>
      <Table head={[t.category, t.country, t.entity, t.document, t.level, t.legal, t.appliesTo, t.condition, t.active]}>
        {rules.map((r) => <Row key={r.id} t={t} initial={r} onSave={(v) => save((tk) => api.partnerDossier.admin.putRequirement(tk, r.id, body(v)))} render={cells} />)}
        <tr className="border-t-2 border-line bg-cream/40 align-top">
          {cells(draft, (p) => setDraft({ ...draft, ...p }))}
          <td className="p-2">
            <button type="button" disabled={!draft.document_key} aria-label={t.add} onClick={() => save((tk) => api.partnerDossier.admin.addRequirement(tk, body(draft))).then(() => setDraft(EMPTY_RULE))}
              className="inline-flex items-center gap-1 rounded-lg bg-ink text-cream px-2.5 py-1.5 text-xs disabled:opacity-30"><Plus size={13} /></button>
          </td>
        </tr>
      </Table>
    </div>
  );
}
