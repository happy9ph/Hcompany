import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ChevronLeft, Eye, FileText, Loader2, RefreshCw, Search, Send, ShieldCheck, X } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext.jsx";

/**
 * Dossiers partenaires v2 (backend partner-dossier), pour Hcompany Staff.
 * - mode "agent" : file, recherche, filtres, détail, pièces privées, acceptation/refus motivé par pièce,
 *   demande de complément, recommandation. L'agent ne décide JAMAIS : il transmet à l'admin.
 * - mode "admin" : tout ce que voit l'agent + décision finale motivée, accès (modules, agences relais/colis),
 *   suspension/réactivation du compte. Les règles sont appliquées par le backend (états, motifs, confirmations).
 */

const T = {
  fr: {
    search: "Rechercher (entreprise, contact, e-mail)", all: "Tous", status: "État", category: "Activité", country: "Pays",
    empty: "Aucun dossier dans cette vue.", refresh: "Actualiser", back: "Retour à la liste", submitted: "Envoyé le",
    reco: "Avis agent", docs: "Pièces", required: "obligatoire", optional: "facultative", toConfirm: "à confirmer",
    view: "Voir", accept: "Accepter", reject: "Refuser", reason: "Motif (visible du partenaire)", version: "v",
    startReview: "Commencer l'examen", requestInfo: "Demander un complément", recommend: "Transmettre à l'admin",
    recoApprove: "Avis favorable", recoReject: "Avis défavorable", note: "Note pour l'admin (obligatoire)",
    infoReason: "Ce qui est demandé au partenaire", infoDocs: "Pièces à (re)demander", send: "Envoyer", cancel: "Annuler",
    decision: "Décision finale", approve: "Accepter le partenariat", refuse: "Refuser le dossier", decisionReason: "Motif de la décision",
    history: "Historique", fields: "Informations du dossier", access: "Accès accordés", modules: "Modules", agencies: "Autorisations",
    grant: "Accorder", suspend: "Suspendre", account: "Compte", block: "Suspendre le compte", unblock: "Réactiver le compte",
    agentNever: "L'agent recommande ; la décision finale appartient à l'admin.", needAll: "Toutes les pièces obligatoires doivent être acceptées.",
    legacy: "Dossier v1 (ancien parcours) : à traiter dans « Candidatures ».", err: "Une erreur est survenue.", loading: "Chargement…",
    expires: "expire le", requested: "demandée", fileErr: "Fichier indisponible.", reasonNeeded: "Indiquez un motif.",
    countAll: (n) => `${n} dossier${n > 1 ? "s" : ""}`, confirmDecision: (d) => `Confirmer : ${d} ?`, actor: "par",
  },
  en: {
    search: "Search (business, contact, email)", all: "All", status: "Status", category: "Business", country: "Country",
    empty: "No application in this view.", refresh: "Refresh", back: "Back to list", submitted: "Sent on",
    reco: "Agent opinion", docs: "Documents", required: "required", optional: "optional", toConfirm: "to be confirmed",
    view: "View", accept: "Accept", reject: "Reject", reason: "Reason (visible to the partner)", version: "v",
    startReview: "Start review", requestInfo: "Request more information", recommend: "Send to admin",
    recoApprove: "Favourable", recoReject: "Unfavourable", note: "Note for the admin (required)",
    infoReason: "What the partner must provide", infoDocs: "Documents to (re)request", send: "Send", cancel: "Cancel",
    decision: "Final decision", approve: "Approve partnership", refuse: "Reject application", decisionReason: "Reason for the decision",
    history: "History", fields: "Application details", access: "Granted access", modules: "Modules", agencies: "Authorisations",
    grant: "Grant", suspend: "Suspend", account: "Account", block: "Suspend account", unblock: "Reactivate account",
    agentNever: "The agent recommends; the admin makes the final decision.", needAll: "All required documents must be accepted.",
    legacy: "v1 application (old flow): handle it in “Applications”.", err: "Something went wrong.", loading: "Loading…",
    expires: "expires", requested: "requested", fileErr: "File unavailable.", reasonNeeded: "Enter a reason.",
    countAll: (n) => `${n} application${n > 1 ? "s" : ""}`, confirmDecision: (d) => `Confirm: ${d}?`, actor: "by",
  },
};

const WF = {
  draft: { fr: "Brouillon", en: "Draft", cls: "bg-line/60 text-ink-faint" },
  submitted: { fr: "Envoyé", en: "Submitted", cls: "bg-latte-soft text-coffee-dark" },
  under_review: { fr: "En examen", en: "Under review", cls: "bg-latte-soft text-coffee-dark" },
  needs_information: { fr: "Complément demandé", en: "Info requested", cls: "bg-red-50 text-red-700" },
  pending_review: { fr: "À décider (admin)", en: "Awaiting admin", cls: "bg-amber-50 text-amber-800" },
  approved: { fr: "Accepté", en: "Approved", cls: "bg-emerald-50 text-emerald-700" },
  active: { fr: "Actif", en: "Active", cls: "bg-emerald-50 text-emerald-700" },
  rejected: { fr: "Refusé", en: "Rejected", cls: "bg-line/60 text-ink-faint" },
};
const DOC = {
  missing: { fr: "Manquante", en: "Missing", cls: "bg-line/60 text-ink-faint" },
  submitted: { fr: "À vérifier", en: "To check", cls: "bg-latte-soft text-coffee-dark" },
  in_review: { fr: "En vérification", en: "Being checked", cls: "bg-latte-soft text-coffee-dark" },
  accepted: { fr: "Acceptée", en: "Accepted", cls: "bg-emerald-50 text-emerald-700" },
  rejected: { fr: "Refusée", en: "Rejected", cls: "bg-red-50 text-red-700" },
  expired: { fr: "Expirée", en: "Expired", cls: "bg-red-50 text-red-700" },
};
const ENTITY = { individual: { fr: "Personne physique", en: "Individual" }, registered_business: { fr: "Entreprise individuelle", en: "Registered business" }, company: { fr: "Société", en: "Company" } };
const VEHICLE = { foot: { fr: "À pied", en: "On foot" }, bicycle: { fr: "Vélo", en: "Bicycle" }, motorcycle: { fr: "Moto", en: "Motorcycle" }, car: { fr: "Voiture", en: "Car" } };
const MODULE_LABEL = { restaurant: "H-Food", shopping: "H-Shopping", lodging: "H-Lodge", transport: "H-Transport", tourism: "H-Tourisme", learning: "H-Learning" };
const AGENT_QUEUE = ["submitted", "under_review", "needs_information"];

function Pill({ map, value, lang }) {
  const st = map[value] || { fr: value, en: value, cls: "bg-line/60 text-ink-faint" };
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ${st.cls}`}>{st[lang] || st.fr}</span>;
}

function fmt(value, lang, withTime = false) {
  if (!value) return "—";
  const d = new Date(String(value).endsWith("Z") || String(value).includes("+") ? value : `${value}Z`);
  return d.toLocaleString(lang === "en" ? "en-GB" : "fr-FR", withTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" });
}

const errText = (e, t) => {
  const d = e?.data?.detail;
  if (typeof d === "string") return d;
  if (d && typeof d === "object" && d.message) return `${d.message}${d.documents ? ` (${d.documents.join(", ")})` : ""}`;
  return t.err;
};

export default function DossierStaffPanel({ mode = "agent", withAuth, api }) {
  const { lang } = useLanguage();
  const t = T[lang] || T.fr;
  const [filters, setFilters] = useState({ status: mode === "admin" ? "pending_review" : "submitted", category: "", country: "", q: "" });
  const [data, setData] = useState({ total: 0, items: [] });
  const [catalog, setCatalog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [openId, setOpenId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData((await withAuth((tk) => api.partnerDossier.staff.list(tk, { ...filters, limit: 100 }))) || { total: 0, items: [] });
      setErr("");
    } catch (e) { setErr(errText(e, t)); } finally { setLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [withAuth, api, filters]);
  useEffect(() => { const id = setTimeout(load, 250); return () => clearTimeout(id); }, [load]);
  useEffect(() => {
    // Catalogue public : libellés des activités et des pays pour les filtres.
    api.partnerDossier.catalog().then(setCatalog).catch(() => setCatalog(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const catLabel = useCallback((k) => {
    const c = catalog?.categories?.find((x) => x.key === k);
    return c ? (lang === "en" ? c.label_en : c.label_fr) : k;
  }, [catalog, lang]);

  if (openId) return <DossierDetail id={openId} mode={mode} t={t} lang={lang} withAuth={withAuth} api={api} catLabel={catLabel} onBack={() => { setOpenId(null); load(); }} />;

  const statuses = mode === "admin" ? ["pending_review", ...AGENT_QUEUE, "approved", "active", "rejected", ""] : [...AGENT_QUEUE, "pending_review", "approved", "active", "rejected", ""];
  return (
    <div className="space-y-5">
      <p className="text-sm text-ink-soft flex items-center gap-2"><ShieldCheck size={15} /> {t.agentNever}</p>
      <div className="flex flex-wrap items-end gap-3 bg-surface border border-line rounded-2xl p-4">
        <label className="flex-1 min-w-[220px]">
          <span className="sr-only">{t.search}</span>
          <span className="relative block">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input value={filters.q} onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))} placeholder={t.search} className="w-full rounded-xl border border-line bg-cream/40 pl-9 pr-3 py-2.5 text-sm" />
          </span>
        </label>
        <Select label={t.status} value={filters.status} onChange={(v) => setFilters((f) => ({ ...f, status: v }))} options={statuses.map((s) => [s, s ? (WF[s]?.[lang] || s) : t.all])} />
        <Select label={t.category} value={filters.category} onChange={(v) => setFilters((f) => ({ ...f, category: v }))} options={[["", t.all], ...(catalog?.categories || []).map((c) => [c.key, lang === "en" ? c.label_en : c.label_fr])]} />
        <Select label={t.country} value={filters.country} onChange={(v) => setFilters((f) => ({ ...f, country: v }))} options={[["", t.all], ...(catalog?.countries || []).filter((c) => c.is_service_country).map((c) => [c.code, lang === "en" ? c.name_en : c.name_fr])]} />
        <button type="button" onClick={load} className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2.5 text-sm text-ink-soft hover:bg-cream/60"><RefreshCw size={14} /> {t.refresh}</button>
      </div>
      {err && <p className="text-sm text-red-700" role="alert">{err}</p>}
      <div className="bg-surface border border-line rounded-2xl overflow-hidden">
        <div className="px-4 py-3 text-xs text-ink-faint border-b border-line">{t.countAll(data.total)}</div>
        {loading ? (
          <div className="p-8 flex justify-center"><Loader2 size={18} className="animate-spin text-coffee" /></div>
        ) : data.items.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-soft">{t.empty}</p>
        ) : (
          <ul className="divide-y divide-line">
            {data.items.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => setOpenId(a.id)} className="w-full text-left px-4 py-3.5 hover:bg-cream/50 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-ink truncate">{a.company || "—"}</span>
                    <span className="block text-xs text-ink-soft truncate">{a.contact_name} · {a.email}</span>
                  </span>
                  <span className="text-xs text-ink-soft">{catLabel(a.category)}</span>
                  <span className="text-xs text-ink-soft">{[a.registration_country, ...(a.activity_countries || [])].filter((x, i, arr) => x && arr.indexOf(x) === i).join(" · ") || "—"}</span>
                  <span className="text-xs text-ink-faint">{fmt(a.submitted_at || a.created_at, lang)}</span>
                  <Pill map={WF} value={a.workflow_status} lang={lang} />
                  {a.dossier_version < 2 && <span className="text-[11px] text-ink-faint">v1</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="text-xs text-ink-soft">
      <span className="block mb-1">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="rounded-xl border border-line bg-cream/40 px-3 py-2.5 text-sm text-ink">
        {options.map(([v, l]) => <option key={v || "all"} value={v}>{l}</option>)}
      </select>
    </label>
  );
}

function DossierDetail({ id, mode, t, lang, withAuth, api, catLabel, onBack }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [doc, setDoc] = useState(null); // { url, contentType, label }
  const [form, setForm] = useState(null); // { kind: "info" | "reco" | "decision", ... }
  const [access, setAccess] = useState(null);

  const load = useCallback(async () => {
    try {
      const x = await withAuth((tk) => api.partnerDossier.staff.get(tk, id));
      setD(x);
      setErr("");
      if (mode === "admin" && ["approved", "active"].includes(x.workflow_status)) {
        setAccess(await withAuth((tk) => api.partnerDossier.admin.access(tk, id)).catch(() => null));
      }
    } catch (e) { setErr(errText(e, t)); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, mode, withAuth, api]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => () => { if (doc?.url) URL.revokeObjectURL(doc.url); }, [doc]);

  const run = async (fn) => {
    setBusy(true); setErr("");
    try { await fn(); setForm(null); await load(); } catch (e) { setErr(errText(e, t)); } finally { setBusy(false); }
  };

  const view = async (item) => {
    try {
      const { url, contentType } = await withAuth((tk) => api.partnerDossier.staff.documentBlobUrl(tk, item.document.id));
      setDoc({ url, contentType, label: lang === "en" ? item.label_en : item.label_fr });
    } catch { setErr(t.fileErr); }
  };

  const decideDoc = (item, decision) => {
    let reason = null;
    if (decision === "reject") {
      reason = window.prompt(t.reason);
      if (!reason || reason.trim().length < 3) return;
    }
    run(() => withAuth((tk) => api.partnerDossier.staff.reviewDocument(tk, item.document.id, { decision, reason: reason?.trim() || null })));
  };

  const requiredOk = useMemo(() => !!d && d.documents.filter((x) => x.required).every((x) => x.status === "accepted"), [d]);
  if (err && !d) return <div className="space-y-3"><BackBtn t={t} onBack={onBack} /><p className="text-sm text-red-700">{err}</p></div>;
  if (!d) return <div className="p-8 flex justify-center"><Loader2 size={18} className="animate-spin text-coffee" /></div>;

  const wf = d.workflow_status;
  const v2 = d.dossier_version >= 2;
  const reviewable = ["submitted", "under_review"].includes(wf);
  const docsReviewable = ["submitted", "under_review", "needs_information", "pending_review"].includes(wf);
  const field = (k, v) => (
    <div key={k}><p className="text-[11px] text-ink-faint uppercase tracking-wide">{k}</p><p className="text-sm text-ink break-words">{v || "—"}</p></div>
  );

  return (
    <div className="space-y-5">
      <BackBtn t={t} onBack={onBack} />
      <div className="bg-surface border border-line rounded-2xl p-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-2xl text-ink">{d.company || "—"}</h2>
          <p className="text-sm text-ink-soft">{d.contact_name} · {d.email} · {d.phone || "—"}</p>
          <p className="text-xs text-ink-faint mt-1">{catLabel(d.category)} · {t.submitted} {fmt(d.submitted_at, lang, true)} · #{d.id}</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <Pill map={WF} value={wf} lang={lang} />
          {d.agent_recommendation && wf === "pending_review" && <span className="text-xs text-ink-soft">{t.reco} : {d.agent_recommendation === "forwarded" ? t.recoApprove : t.recoReject}</span>}
        </div>
      </div>
      {err && <p className="text-sm text-red-700" role="alert">{err}</p>}
      {!v2 && <p className="text-sm text-ink-soft bg-cream/60 rounded-xl p-3">{t.legacy}</p>}

      {/* Actions */}
      {v2 && (
        <div className="flex flex-wrap gap-2">
          {wf === "submitted" && <Btn busy={busy} onClick={() => run(() => withAuth((tk) => api.partnerDossier.staff.startReview(tk, id)))}>{t.startReview}</Btn>}
          {reviewable && <Btn ghost busy={busy} onClick={() => setForm({ kind: "info", reason: "", documents: [] })}>{t.requestInfo}</Btn>}
          {reviewable && <Btn ghost busy={busy} onClick={() => setForm({ kind: "reco", recommendation: "approve", note: "" })}>{t.recommend}</Btn>}
          {mode === "admin" && wf === "pending_review" && <Btn busy={busy} onClick={() => setForm({ kind: "decision", decision: "approve", reason: "" })}>{t.decision}</Btn>}
        </div>
      )}

      {form && (
        <div className="bg-surface border border-coffee-light rounded-2xl p-5 space-y-3">
          {form.kind === "info" && (
            <>
              <TextArea label={t.infoReason} value={form.reason} onChange={(v) => setForm({ ...form, reason: v })} />
              <fieldset>
                <legend className="text-xs text-ink-soft mb-1.5">{t.infoDocs}</legend>
                <div className="flex flex-wrap gap-2">
                  {d.documents.map((x) => (
                    <label key={x.document_key} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs">
                      <input type="checkbox" checked={form.documents.includes(x.document_key)} onChange={(e) => setForm({ ...form, documents: e.target.checked ? [...form.documents, x.document_key] : form.documents.filter((k) => k !== x.document_key) })} />
                      {lang === "en" ? x.label_en : x.label_fr}
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}
          {form.kind === "reco" && (
            <>
              <Radio name="reco" value={form.recommendation} onChange={(v) => setForm({ ...form, recommendation: v })} options={[["approve", t.recoApprove], ["reject", t.recoReject]]} />
              {form.recommendation === "approve" && !requiredOk && <p className="text-xs text-red-700">{t.needAll}</p>}
              <TextArea label={t.note} value={form.note} onChange={(v) => setForm({ ...form, note: v })} />
            </>
          )}
          {form.kind === "decision" && (
            <>
              <Radio name="decision" value={form.decision} onChange={(v) => setForm({ ...form, decision: v })} options={[["approve", t.approve], ["reject", t.refuse]]} />
              {form.decision === "approve" && !requiredOk && <p className="text-xs text-red-700">{t.needAll}</p>}
              <TextArea label={t.decisionReason} value={form.reason} onChange={(v) => setForm({ ...form, reason: v })} />
            </>
          )}
          <div className="flex gap-2">
            <Btn busy={busy} onClick={() => {
              if (form.kind === "info") {
                if (form.reason.trim().length < 3) return setErr(t.reasonNeeded);
                return run(() => withAuth((tk) => api.partnerDossier.staff.requestInformation(tk, id, { reason: form.reason.trim(), documents: form.documents })));
              }
              if (form.kind === "reco") {
                if (form.note.trim().length < 3) return setErr(t.reasonNeeded);
                return run(() => withAuth((tk) => api.partnerDossier.staff.recommend(tk, id, { recommendation: form.recommendation, note: form.note.trim() })));
              }
              if (form.decision === "reject" && form.reason.trim().length < 3) return setErr(t.reasonNeeded);
              if (!window.confirm(t.confirmDecision(form.decision === "approve" ? t.approve : t.refuse))) return;
              return run(() => withAuth((tk) => api.partnerDossier.admin.decide(tk, id, { decision: form.decision, reason: form.reason.trim() || null })));
            }}><Send size={14} /> {t.send}</Btn>
            <Btn ghost onClick={() => setForm(null)}>{t.cancel}</Btn>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <div className="space-y-5 min-w-0">
          {/* Pièces */}
          <section className="bg-surface border border-line rounded-2xl p-5">
            <h3 className="font-display text-lg text-ink mb-3">{t.docs}</h3>
            <ul className="space-y-2.5">
              {d.documents.map((x) => (
                <li key={x.document_key} className="rounded-xl border border-line p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink flex items-center gap-1.5"><FileText size={14} /> {lang === "en" ? x.label_en : x.label_fr}</p>
                      <p className="text-[11px] text-ink-faint">
                        {x.required ? t.required : t.optional}{x.legal_status === "to_confirm" ? ` · ${t.toConfirm}` : ""}{x.requested ? ` · ${t.requested}` : ""}
                        {x.document?.has_file ? ` · ${t.version}${x.document.version}` : ""}{x.document?.expires_at ? ` · ${t.expires} ${fmt(x.document.expires_at, lang)}` : ""}
                      </p>
                      {x.document?.rejection_reason && <p className="text-xs text-red-700 mt-1">{x.document.rejection_reason}</p>}
                    </div>
                    <Pill map={DOC} value={x.status} lang={lang} />
                  </div>
                  {x.document?.has_file && (
                    <div className="flex flex-wrap gap-2 mt-2.5">
                      <Btn ghost small onClick={() => view(x)}><Eye size={13} /> {t.view}</Btn>
                      {docsReviewable && ["submitted", "in_review", "rejected", "accepted"].includes(x.status) && (
                        <>
                          {x.status !== "accepted" && <Btn small busy={busy} onClick={() => decideDoc(x, "accept")}><Check size={13} /> {t.accept}</Btn>}
                          {x.status !== "rejected" && <Btn ghost small busy={busy} onClick={() => decideDoc(x, "reject")}><X size={13} /> {t.reject}</Btn>}
                        </>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>

          {/* Informations */}
          <section className="bg-surface border border-line rounded-2xl p-5">
            <h3 className="font-display text-lg text-ink mb-3">{t.fields}</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {field(lang === "en" ? "Country of registration" : "Pays d'enregistrement", d.registration_country)}
              {field(lang === "en" ? "Countries of operation" : "Pays d'activité", (d.activity_countries || []).join(", "))}
              {field(lang === "en" ? "City / address" : "Ville / adresse", [d.city, d.address].filter(Boolean).join(" · "))}
              {field(lang === "en" ? "Legal status" : "Statut juridique", ENTITY[d.entity_type]?.[lang] || d.entity_type)}
              {field(lang === "en" ? "Legal form" : "Forme juridique", d.legal_form)}
              {field(lang === "en" ? "Registration no." : "N° d'enregistrement", d.registration_number)}
              {field(lang === "en" ? "Tax no." : "N° fiscal", d.tax_number)}
              {d.answers?.vehicle && field(lang === "en" ? "Vehicle" : "Véhicule", [VEHICLE[d.answers.vehicle]?.[lang] || d.answers.vehicle, d.answers.plate].filter(Boolean).join(" · "))}
              {field(lang === "en" ? "Situation" : "Situation", Object.entries(d.answers || {}).filter(([, v]) => v === true).map(([k]) => k).join(", "))}
            </div>
            {d.message && <p className="mt-3 text-sm text-ink-soft bg-cream/50 rounded-lg p-3 leading-relaxed whitespace-pre-line">{d.message}</p>}
          </section>

          {mode === "admin" && access && <AccessBox t={t} lang={lang} access={access} userId={d.user_id} withAuth={withAuth} api={api} onChange={load} appId={id} />}
        </div>

        {/* Historique */}
        <aside className="bg-surface border border-line rounded-2xl p-5">
          <h3 className="font-display text-lg text-ink mb-3">{t.history}</h3>
          <ol className="space-y-3 border-l-2 border-line pl-4">
            {[...(d.history || [])].reverse().map((h) => (
              <li key={h.id}>
                <p className="text-sm text-ink">{h.action}{h.detail ? ` · ${h.detail}` : ""}</p>
                <p className="text-[11px] text-ink-faint">{fmt(h.at, lang, true)} · {t.actor} {h.actor_role || "—"}{h.actor_id ? ` #${h.actor_id}` : ""}{h.from_status || h.to_status ? ` · ${h.from_status || "∅"} → ${h.to_status || "∅"}` : ""}</p>
                {h.reason && <p className="text-xs text-ink-soft">{h.reason}</p>}
              </li>
            ))}
          </ol>
        </aside>
      </div>

      {doc && (
        <div className="fixed inset-0 z-[200] bg-ink/60 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={doc.label} onClick={() => setDoc(null)}>
          <div className="bg-surface rounded-2xl p-4 w-full max-w-3xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <p className="font-medium text-ink">{doc.label}</p>
              <div className="flex gap-2">
                <a href={doc.url} target="_blank" rel="noreferrer" className="text-sm text-coffee underline">PDF / image</a>
                <button type="button" onClick={() => setDoc(null)} aria-label={t.cancel} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-line/50"><X size={16} /></button>
              </div>
            </div>
            {doc.contentType?.startsWith("image/") ? (
              <img src={doc.url} alt={doc.label} className="max-h-[75vh] object-contain mx-auto rounded-lg" />
            ) : (
              <iframe title={doc.label} src={doc.url} className="w-full h-[75vh] rounded-lg border border-line" sandbox="" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Accès du partenaire accepté : modules accordés, autorisations agence, compte. Toujours via le backend. */
function AccessBox({ t, lang, access, userId, withAuth, api, onChange, appId }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const act = async (fn) => { setBusy(true); setErr(""); try { await fn(); await onChange(); } catch (e) { setErr(errText(e, t)); } finally { setBusy(false); } };
  const setAgency = (kind, active) => {
    const reason = window.prompt(t.reason) ?? null;
    if (reason === null) return;
    if (!active && reason.trim().length < 3) return setErr(t.reasonNeeded);
    act(() => withAuth((tk) => api.partnerDossier.admin.setAccess(tk, userId, kind, { active, reason: reason.trim() })));
  };
  const account = (status) => act(() => withAuth((tk) => api.admin.updateAccountStatus(tk, appId, status)));
  return (
    <section className="bg-surface border border-line rounded-2xl p-5 space-y-4">
      <h3 className="font-display text-lg text-ink">{t.access} · {lang === "en" ? access.plan?.label_en : access.plan?.label_fr}</h3>
      {err && <p className="text-sm text-red-700">{err}</p>}
      <div>
        <p className="text-xs text-ink-soft mb-1.5">{t.modules}</p>
        <div className="flex flex-wrap gap-2">
          {(access.modules || []).filter((m) => m.state !== "not_granted").map((m) => (
            <span key={m.key} className="rounded-full border border-line px-3 py-1 text-xs">{MODULE_LABEL[m.key] || m.key} · {m.state}</span>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs text-ink-soft mb-1.5">{t.agencies}</p>
        <ul className="space-y-2">
          {(access.accesses || []).map((a) => (
            <li key={a.key} className="flex items-center justify-between gap-2 text-sm">
              <span>{lang === "en" ? a.label_en : a.label_fr} · <span className="text-ink-faint">{a.state}</span></span>
              {a.state === "active" ? <Btn ghost small busy={busy} onClick={() => setAgency(a.key, false)}>{t.suspend}</Btn> : <Btn small busy={busy} onClick={() => setAgency(a.key, true)}>{t.grant}</Btn>}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap gap-2 pt-2 border-t border-line">
        <span className="text-xs text-ink-soft self-center mr-2">{t.account}</span>
        <Btn ghost small busy={busy} onClick={() => window.confirm(`${t.block} ?`) && account("disabled")}>{t.block}</Btn>
        <Btn small busy={busy} onClick={() => account("active")}>{t.unblock}</Btn>
      </div>
    </section>
  );
}

function BackBtn({ t, onBack }) {
  return <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink"><ChevronLeft size={15} /> {t.back}</button>;
}

function Btn({ children, onClick, busy, ghost, small }) {
  return (
    <button type="button" onClick={onClick} disabled={busy} className={`inline-flex items-center gap-1.5 rounded-xl font-medium transition-colors disabled:opacity-50 ${small ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm"} ${ghost ? "border border-line text-ink-soft hover:bg-cream/60" : "bg-coffee text-white hover:bg-coffee-dark"}`}>
      {children}
    </button>
  );
}

function TextArea({ label, value, onChange }) {
  return (
    <label className="block text-xs text-ink-soft">
      <span className="block mb-1">{label}</span>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} maxLength={1000} className="w-full rounded-xl border border-line bg-cream/40 px-3 py-2 text-sm text-ink" />
    </label>
  );
}

function Radio({ name, value, onChange, options }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup">
      {options.map(([v, l]) => (
        <label key={v} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm cursor-pointer ${value === v ? "border-coffee bg-latte-soft text-ink" : "border-line text-ink-soft"}`}>
          <input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} /> {l}
        </label>
      ))}
    </div>
  );
}
