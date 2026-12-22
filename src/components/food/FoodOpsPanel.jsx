import { useCallback, useEffect, useState } from "react";
import { AlertCircle, ChevronDown, Loader2, Phone, RefreshCw } from "lucide-react";

/**
 * H-Food au quotidien, pour Hcompany Staff : livraisons, livreurs, paiements en ligne.
 * - mode "agent" : lecture seule des livraisons et des livreurs. Aucun paiement, aucune action.
 * - mode "admin" : en plus, réaffecter, débloquer, confirmer, suspendre, et classer les anomalies de paiement.
 * Le serveur applique les droits, exige un motif et journalise chaque décision. Aucun bouton ne valide un paiement.
 */

const DELIVERY = {
  searching: ["Recherche d'un livreur", "wait"], no_rider: ["Aucun livreur trouvé", "bad"], assigned: ["En route vers le vendeur", "go"], at_pickup: ["Chez le vendeur", "go"],
  picked_up: ["En route vers le client", "go"], at_dropoff: ["Chez le client", "go"], delivered: ["Livrée", "ok"], failed: ["Échec de livraison", "bad"], returned: ["Retour au vendeur", "off"], cancelled: ["Annulée", "off"],
};
const RIDER = { approved: ["Actif", "ok"], suspended: ["Suspendu", "bad"], pending: ["Dossier en cours", "wait"], rejected: ["Refusé", "off"] };
const PAYMENT = { initiated: ["Demande envoyée", "wait"], pending: ["En attente du client", "wait"], unknown: ["Réponse pawaPay attendue", "wait"], completed: ["Payé", "ok"], failed: ["Échoué", "off"], review: ["À vérifier", "bad"] };
const ATTENTION = { refund_due: "Remboursement à faire", mismatch: "Montant reçu différent", conflict: "Résultat contradictoire chez pawaPay" };
const PURPOSE = { hfood_order: "Commande H-Food", promo: "Publicité" };
const ACTION = { reassign: "Changer de livreur", unlock: "Débloquer les codes", confirm: "Confirmer la livraison", returned: "Classer en retour" };
const WHO = { rider: "livreur", seller: "vendeur", customer: "client", staff: "Hcompany", system: "automatique" };
const VEHICLE = { foot: "À pied", bicycle: "Vélo", motorcycle: "Moto", car: "Voiture" };
const TONE = { ok: "bg-emerald-50 text-emerald-700 border-emerald-200", wait: "bg-amber-50 text-amber-800 border-amber-200", go: "bg-latte-soft text-coffee-dark border-latte-light", bad: "bg-red-50 text-red-700 border-red-200", off: "bg-line/60 text-ink-soft border-line" };

const btn = "rounded-lg px-3.5 py-2 text-xs font-medium border transition-colors disabled:opacity-50";
const card = "bg-surface border border-line rounded-2xl p-4 sm:p-5";
const money = (n, c) => `${Number(n || 0).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} ${c}`;
// Le serveur envoie des heures UTC sans fuseau.
const when = (v) => (v ? new Date(/Z|\+/.test(v) ? v : `${v}Z`).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "—");
const msgOf = (e) => {
  if (e?.status === 404 && e?.data?.detail === "Not Found") return "Le serveur ne propose pas encore cette fonction. Elle apparaîtra après sa mise à jour.";
  return (typeof e?.data?.detail === "string" && e.data.detail) || e?.message || "Une erreur est survenue.";
};

function Pill({ map, value }) {
  const [label, tone] = map[value] || [value, "off"];
  return <span className={`inline-flex shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium ${TONE[tone]}`}>{label}</span>;
}

function Tel({ value }) {
  return value ? <a href={`tel:${value}`} className="inline-flex items-center gap-1 underline underline-offset-2"><Phone size={11} />{value}</a> : null;
}

/** Une décision sensible : le motif est obligatoire et part dans le journal. */
function Decide({ actions, minLength = 3, placeholder = "Motif (obligatoire)", busy, onRun }) {
  const [reason, setReason] = useState("");
  if (!actions.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 mt-4">
      <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder={placeholder} aria-label="Motif" className="rounded-lg border border-line bg-cream px-3 py-2 text-xs w-full sm:w-64" />
      {actions.map(([key, label]) => (
        <button key={key} type="button" disabled={busy || reason.trim().length < minLength} className={`${btn} border-line text-ink`}
          onClick={() => window.confirm(`${label} ?`) && onRun(key, reason.trim()).then((ok) => ok && setReason(""))}>{label}</button>
      ))}
    </div>
  );
}

function Log({ load, render }) {
  const [rows, setRows] = useState(null), [open, setOpen] = useState(false), [err, setErr] = useState("");
  const toggle = async () => {
    setOpen((o) => !o);
    if (!open) { try { setRows(await load()); setErr(""); } catch (e) { setErr(msgOf(e)); } }
  };
  return (
    <div className="mt-3">
      <button type="button" onClick={toggle} aria-expanded={open} className="inline-flex items-center gap-1 text-xs text-ink-soft hover:text-ink"><ChevronDown size={13} className={open ? "rotate-180" : ""} />Journal</button>
      {open && (err ? <p className="text-xs text-red-700 mt-2">{err}</p> : !rows ? <Loader2 size={14} className="animate-spin mt-2" /> : (
        <ol className="mt-2 space-y-1 border-l border-line pl-3 text-xs text-ink-soft">{rows.map((r, i) => <li key={i}>{when(r.at)} · {render(r)}</li>)}</ol>
      ))}
    </div>
  );
}

const actionsFor = (d) => [
  ["no_rider", "assigned", "at_pickup"].includes(d.status) && "reassign",
  (d.pickup_attempts > 0 || d.dropoff_attempts > 0) && ["at_pickup", "at_dropoff", "assigned", "picked_up"].includes(d.status) && "unlock",
  ["picked_up", "at_dropoff", "failed"].includes(d.status) && "confirm",
  d.status === "failed" && "returned",
].filter(Boolean).map((k) => [k, ACTION[k]]);

function DeliveryRow({ d, admin, busy, run, api, withAuth }) {
  return (
    <li className={card}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium text-ink">{d.order_code}</p>
          <p className="text-xs text-ink-faint">Mission {d.code} · {when(d.created_at)}</p>
        </div>
        <Pill map={DELIVERY} value={d.status} />
      </div>
      <dl className="grid sm:grid-cols-3 gap-3 mt-3 text-xs text-ink-soft">
        <div><dt className="text-ink-faint">Vendeur</dt><dd className="text-ink">{d.pickup.name}</dd><dd>{[d.pickup.area, d.pickup.city].filter(Boolean).join(", ")}</dd><dd><Tel value={d.pickup.phone} /></dd></div>
        <div><dt className="text-ink-faint">Client</dt><dd className="text-ink">{d.dropoff.name || "—"}</dd><dd>{d.dropoff.address || d.dropoff.zone}</dd><dd><Tel value={d.dropoff.phone} /></dd></div>
        <div><dt className="text-ink-faint">Livreur</dt>{d.rider ? <><dd className="text-ink">{d.rider.name}</dd><dd>{VEHICLE[d.rider.vehicle] || d.rider.vehicle} {d.rider.plate}</dd><dd><Tel value={d.rider.phone} /></dd></> : <dd>Personne pour l'instant</dd>}</div>
      </dl>
      {(d.issue || d.reason) && <p className="mt-3 text-xs text-red-700">Signalé : {d.issue || d.reason}</p>}
      {admin && <p className="mt-3 text-xs text-ink-soft">Livraison {money(d.fee, d.currency)} · livreur {money(d.rider_amount, d.currency)} · Hcompany {money(d.platform_amount, d.currency)}</p>}
      <Log load={async () => (await withAuth((t) => api.foodOps.deliveryEvents(t, d.code))).events}
        render={(e) => `${DELIVERY[e.to]?.[0] || e.to} (${WHO[e.actor_role] || e.actor_role})${e.note ? ` : ${e.note}` : ""}`} />
      {admin && <Decide busy={busy} actions={actionsFor(d)} onRun={(action, reason) => run((t) => api.foodOps.deliveryAction(t, d.code, action, reason))} />}
    </li>
  );
}

function RiderRow({ r, admin, busy, run, api }) {
  return (
    <li className={card}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium text-ink">{r.display_name}{r.is_online && <span className="ml-2 text-[11px] text-emerald-700">En ligne</span>}</p>
          <p className="text-xs text-ink-soft">{VEHICLE[r.vehicle] || r.vehicle} {r.plate} · {r.city}, {r.country} · <Tel value={r.phone} /></p>
          <p className="text-xs text-ink-faint">{r.email}</p>
        </div>
        <Pill map={RIDER} value={r.status} />
      </div>
      {r.status_reason && <p className="mt-2 text-xs text-ink-soft">Motif : {r.status_reason}</p>}
      {admin && r.status === "approved" && <Decide busy={busy} actions={[["suspend", "Suspendre"]]} placeholder="Motif (le livreur le reçoit)" onRun={(a, reason) => run((t) => api.foodOps.riderDecision(t, r.id, a, reason))} />}
      {admin && r.status === "suspended" && <Decide busy={busy} actions={[["reinstate", "Réactiver"]]} placeholder="Motif (le livreur le reçoit)" onRun={(a, reason) => run((t) => api.foodOps.riderDecision(t, r.id, a, reason))} />}
    </li>
  );
}

function PaymentRow({ p, busy, run, api, withAuth }) {
  return (
    <li className={card}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium text-ink">{money(p.amount, p.currency)} · {p.reference}{p.sandbox && <span className="ml-2 text-[11px] text-amber-800">Test Sandbox</span>}</p>
          <p className="text-xs text-ink-soft">{PURPOSE[p.purpose] || p.purpose} · {p.operator} · +{p.phone} · {when(p.created_at)}</p>
          <p className="text-[11px] text-ink-faint break-all">Référence pawaPay : {p.id}</p>
        </div>
        <Pill map={PAYMENT} value={p.status} />
      </div>
      <p className="mt-2 text-xs text-ink-soft">Reçu : {p.paid_amount == null ? "—" : money(p.paid_amount, p.paid_currency || p.currency)} · Frais pawaPay : {p.provider_fee == null ? "non communiqués" : money(p.provider_fee, p.currency)}</p>
      {p.reason && p.attention !== "refund_due" && <p className="mt-2 text-xs text-ink-soft">{p.reason}</p>}
      {p.attention && <p className="mt-2 text-xs font-medium text-red-700">{ATTENTION[p.attention] || p.attention}</p>}
      <Log load={() => withAuth((t) => api.foodOps.paymentEvents(t, p.id))} render={(e) => `${PAYMENT[e.to]?.[0] || e.to}${e.detail ? ` : ${ATTENTION[e.detail] || e.detail}` : ""}`} />
      {p.attention && <Decide busy={busy} minLength={5} actions={[["close", "Classer l'anomalie"]]} placeholder="Ce qui a été fait (ex. remboursé le…)" onRun={(_, reason) => run((t) => api.foodOps.closePayment(t, p.id, reason))} />}
    </li>
  );
}

const TABS = {
  deliveries: { label: "Livraisons", empty: "Aucune livraison ici.", key: "deliveries", first: "",
    filters: [["", "Toutes"], ["no_rider", "Sans livreur"], ["searching", "Recherche"], ["assigned", "Vers le vendeur"], ["picked_up", "Vers le client"], ["failed", "Échecs"], ["delivered", "Livrées"]] },
  riders: { label: "Livreurs", empty: "Aucun livreur ici. Les demandes arrivent dans « Dossiers partenaires ».", key: "riders", first: "", filters: [["", "Tous"], ["approved", "Actifs"], ["suspended", "Suspendus"]] },
  payments: { label: "Paiements", empty: "Aucun paiement ici.", key: "payments", first: "attention", filters: [["attention", "À traiter"], ["", "Tous"], ["completed", "Payés"], ["pending", "En attente"], ["failed", "Échoués"]] },
};

export default function FoodOpsPanel({ mode = "agent", withAuth, api }) {
  const admin = mode === "admin";
  const [tab, setTab] = useState("deliveries"), [filter, setFilter] = useState(""), [data, setData] = useState(null), [err, setErr] = useState(""), [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try { setData({ tab, ...(await withAuth((t) => api.foodOps[tab](t, filter === "attention" ? { attention: true } : { status: filter || undefined }))) }); setErr(""); }
    catch (e) { if (e?.status !== 428) setErr(msgOf(e)); setData({ tab }); }
  }, [withAuth, api, tab, filter]);
  useEffect(() => { setData(null); load(); }, [load]);
  const run = async (fn) => {
    setBusy(true); setNote("");
    try { await withAuth(fn); await load(); return true; } catch (e) { if (e?.status !== 428) setErr(msgOf(e)); return false; } finally { setBusy(false); }
  };
  const reconcile = () => run(async (t) => { const r = await api.foodOps.reconcile(t); setNote(`${r.checked} paiement(s) en attente vérifié(s) auprès de pawaPay.`); });
  const open = (k) => { setTab(k); setFilter(TABS[k].first); setNote(""); };
  const rows = data?.tab === tab ? data[TABS[tab].key] || [] : null;
  const common = { admin, busy, run, api, withAuth };

  return (
    <section aria-label="Livraisons, livreurs et paiements" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="tablist">
        {Object.entries(TABS).filter(([k]) => admin || k !== "payments").map(([k, v]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => open(k)} className={`text-sm font-medium rounded-full px-4 py-2 ${tab === k ? "bg-ink text-cream" : "border border-line text-ink-soft"}`}>{v.label}</button>
        ))}
        <button type="button" onClick={load} aria-label="Actualiser" className="ml-auto w-9 h-9 rounded-full border border-line flex items-center justify-center text-ink-soft"><RefreshCw size={14} /></button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {TABS[tab].filters.map(([k, l]) => <button key={k || "all"} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={`${btn} ${filter === k ? "bg-latte-soft text-coffee-dark border-latte-light" : "border-line text-ink-soft"}`}>{l}</button>)}
        {tab === "payments" && <button type="button" disabled={busy} onClick={reconcile} className={`${btn} border-line text-ink sm:ml-auto`}>Vérifier auprès de pawaPay</button>}
      </div>
      {!admin && <p className="text-xs text-ink-soft">Lecture seule : les changements de livreur, les suspensions et les paiements reviennent à l'administrateur.</p>}
      {err && <p role="alert" className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"><AlertCircle size={15} className="shrink-0" />{err}</p>}
      {note && <p role="status" className="text-sm text-ink-soft">{note}</p>}
      {tab === "payments" && data?.completed?.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{data.completed.map((c) => (
          <div key={`${c.purpose}${c.currency}${c.sandbox}`} className={card}><p className="text-xs text-ink-faint">{PURPOSE[c.purpose] || c.purpose}{c.sandbox ? " (test)" : ""}</p><p className="font-display text-xl text-ink">{money(c.amount, c.currency)}</p><p className="text-xs text-ink-soft">{c.count} paiement(s)</p></div>
        ))}</div>
      )}
      {rows === null ? <p className="flex items-center gap-2 text-sm text-ink-soft"><Loader2 className="animate-spin" size={16} />Chargement…</p>
        : !rows.length ? (err ? null : <p className="text-sm text-ink-soft">{TABS[tab].empty}</p>)
        : <ul className="grid gap-3">{rows.map((x) => (tab === "deliveries" ? <DeliveryRow key={x.code} d={x} {...common} /> : tab === "riders" ? <RiderRow key={x.id} r={x} {...common} /> : <PaymentRow key={x.id} p={x} {...common} />))}</ul>}
    </section>
  );
}
