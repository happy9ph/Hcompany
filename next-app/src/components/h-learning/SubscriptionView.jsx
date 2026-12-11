"use client";
// /formations/mon-bouquet : l'abonnement de la personne connectée, refonte de décembre 2026. Logique reprise À L'IDENTIQUE
// de la page du port (MySubscription.jsx, inchangée) : api.learning.mySubscription / addMember / removeMember, redirection
// vers /connexion. Seule la présentation change.
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Check, Loader2, Lock, Mail, Trash2, Users2 } from "lucide-react";
import { Link, useLocation, useNavigate } from "@/port/router.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { useLearningUi } from "@/port/components/learning/Shared.jsx";
import { useUser } from "@/port/context/Usercontext.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { api } from "@/port/lib/api.js";
import { formatDate } from "@/port/lib/pricing.js";
import { LearnFrame, Photo, btnPrimary, field, l, x } from "./LearnKit.jsx";

const STATUS_TONE = {
  active: "bg-[#E3F4EA] text-[#1F6B43]",
  pending: "bg-amber-50 text-amber-700",
  expired: "bg-latte-soft text-ink-soft",
  cancelled: "bg-latte-soft text-ink-soft",
  failed: "bg-red-50 text-red-700",
};

function amount(sub) {
  return `${new Intl.NumberFormat("fr-FR").format(Math.round(sub.amount_pivot))} ${sub.pivot_currency}`;
}

export default function SubscriptionView() {
  const ui = useLearningUi();
  const a = ui.account;
  const { lang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, withAuth } = useUser();
  const [data, setData] = useState(null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  usePageMeta({ title: a.title, description: a.lead });

  const load = useCallback(() => {
    withAuth((token) => api.learning.mySubscription(token))
      .then(setData)
      .catch(() => setData({ active: null, history: [] }));
  }, [withAuth]);

  useEffect(() => {
    if (isAuthenticated) load();
  }, [isAuthenticated, load]);

  async function addMember(e) {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setError("");
    try {
      await withAuth((token) => api.learning.addMember(token, data.active.id, email.trim()));
      setEmail("");
      load();
    } catch (err) {
      setError(err?.data?.detail || ui.checkout.error);
    } finally {
      setBusy(false);
    }
  }

  async function removeMember(memberId) {
    setBusy(true);
    try {
      await withAuth((token) => api.learning.removeMember(token, data.active.id, memberId));
      load();
    } catch {
      /* la liste se rechargera au prochain essai */
    } finally {
      setBusy(false);
    }
  }

  const shell = (body) => (
    <LearnFrame links={[]} cta={ui.plans.eyebrow} ctaTo="/formations/bouquets" backLabel={a.back} revealKey={data ? "ready" : "wait"}>
      <section className="relative min-h-[78vh] overflow-hidden px-5 pb-24 pt-28 sm:px-6 sm:pt-36">
        <span aria-hidden="true" className={`${x.heroBg} pointer-events-none absolute inset-0`} />
        <span aria-hidden="true" className={`${x.heroGlow} pointer-events-none absolute inset-x-0 top-0 h-[34rem]`} />
        <div className="relative mx-auto max-w-4xl">{body}</div>
      </section>
    </LearnFrame>
  );

  if (isLoading) return shell(<div className="h-72 animate-pulse rounded-[2rem] bg-surface ring-1 ring-line" />);
  if (!isAuthenticated) {
    return shell(
      <div className="mx-auto max-w-xl overflow-hidden rounded-[2rem] bg-surface text-center shadow-[0_50px_100px_-60px_rgba(17,27,39,0.6)] ring-1 ring-line">
        <Photo k="laptop" className="aspect-[16/8] w-full" />
        <div className="p-8 sm:p-10">
          <span className="mx-auto -mt-16 mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-coffee shadow-lg ring-1 ring-line"><Lock size={22} aria-hidden="true" /></span>
          <h1 className="font-display text-3xl text-ink">{a.title}</h1>
          <p className="mx-auto mt-3 max-w-sm text-ink-soft">{a.signinNeeded}</p>
          <button type="button" onClick={() => navigate("/connexion", { state: { redirectTo: location.pathname } })} className={`${btnPrimary} mt-8`}>{a.signin}</button>
        </div>
      </div>
    );
  }

  const active = data?.active;
  const isTeam = active && active.seats > 1;
  const used = active ? 1 + active.members.length : 0;

  return shell(
    <>
      <Link to="/formations" className={`${x.fadeUp} inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink`}><ArrowLeft size={15} aria-hidden="true" />{a.back}</Link>
      <h1 className={`${x.fadeUp} mt-5 font-display text-ink`} style={{ "--d": "80ms", fontSize: "clamp(2.4rem, 1.6rem + 2.6vw, 4rem)", lineHeight: 1.02, letterSpacing: "-0.025em" }}>{a.title}</h1>
      <p className={`${x.fadeUp} mt-4 text-lg text-ink-soft`} style={{ "--d": "140ms" }}>{a.lead}</p>

      <div className={`${x.fadeUp} mt-10`} style={{ "--d": "200ms" }}>
        {!data ? (
          <div className="h-56 animate-pulse rounded-[2rem] bg-surface ring-1 ring-line" />
        ) : !active ? (
          <div className="grid overflow-hidden rounded-[2rem] bg-surface ring-1 ring-line sm:grid-cols-[1fr_0.8fr]">
            <div className="p-8 sm:p-10">
              <p className="font-display text-2xl text-ink">{a.none}</p>
              <p className="mt-3 leading-relaxed text-ink-soft">{a.noneText}</p>
              <Link to="/formations/bouquets" className={`${btnPrimary} mt-8`}>{a.see}</Link>
            </div>
            <Photo k="graduates" className="hidden h-full w-full sm:block" />
          </div>
        ) : (
          <section className={`${l.night} relative overflow-hidden rounded-[2rem] p-8 sm:p-10`}>
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-300"><span aria-hidden="true" className={`relative h-1.5 w-1.5 rounded-full bg-emerald-300 text-emerald-300 ${x.pulse}`} />{a.active}</span>
                <h2 className="mt-4 font-display text-4xl sm:text-5xl">{active.plan_name}</h2>
                {active.org_name && <p className="mt-1 text-sm text-white/65">{active.org_name}</p>}
              </div>
              <div className="rounded-2xl bg-white/8 px-5 py-4 text-right ring-1 ring-white/10">
                <p className="text-sm text-white/80">{a.until(formatDate(active.ends_at, lang))}</p>
                {active.days_left != null && <p className="mt-1 font-display text-2xl">{a.daysLeft(active.days_left)}</p>}
              </div>
            </div>
            <ul className="mt-8 flex flex-wrap gap-2">
              {[active.includes_exclusive && ui.plans.exclusive, active.includes_inperson && ui.plans.inperson].filter(Boolean).map((t) => (
                <li key={t} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm ring-1 ring-white/10"><Check size={13} aria-hidden="true" />{t}</li>
              ))}
            </ul>
            {!active.is_owner ? (
              <p className="mt-7 text-sm text-white/70">{a.sharedText}</p>
            ) : (
              <Link to={`/formations/bouquets/${active.plan_code}/paiement?periode=${active.period}${isTeam ? `&places=${active.seats}` : ""}`} className="mt-8 inline-block rounded-full bg-white px-7 py-3.5 text-sm font-medium text-[#111B27] transition-transform hover:scale-[1.03]">{a.renew}</Link>
            )}
          </section>
        )}
      </div>

      {active?.is_owner && isTeam && (
        <section className="mt-6 rounded-[2rem] bg-surface p-7 ring-1 ring-line sm:p-9">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-2xl text-ink"><Users2 size={20} aria-hidden="true" className="text-coffee" />{a.members}</h2>
            <p className="text-sm text-ink-soft">{a.membersLead(used, active.seats)}</p>
          </div>
          <span className="mt-4 block h-1.5 overflow-hidden rounded-full bg-latte-soft"><span className="block h-full rounded-full bg-coffee" style={{ width: `${Math.min(100, (used / active.seats) * 100)}%` }} /></span>
          <ul className="mt-6 divide-y divide-line">
            {active.members.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 py-3.5 text-sm">
                <span className="flex min-w-0 items-center gap-3 text-ink"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-latte-soft text-coffee"><Mail size={14} aria-hidden="true" /></span><span className="truncate">{m.email}</span></span>
                <button type="button" disabled={busy} onClick={() => removeMember(m.id)} className="flex h-9 w-9 items-center justify-center rounded-full text-ink-faint transition-colors hover:bg-red-50 hover:text-red-600" aria-label={`${a.remove} ${m.email}`}><Trash2 size={15} aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
          {used < active.seats ? (
            <form onSubmit={addMember} className="mt-4 flex gap-2">
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={a.memberPh} className={`${field} min-w-0 flex-1`} />
              <button type="submit" disabled={busy} className="flex items-center gap-2 rounded-2xl bg-ink px-6 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark disabled:opacity-50">{busy && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}{a.add}</button>
            </form>
          ) : <p className="mt-4 text-sm text-ink-soft">{a.memberFull}</p>}
          {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
          <p className="mt-3 text-xs text-ink-faint">{a.memberHint}</p>
        </section>
      )}

      {data?.history?.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl text-ink">{a.history}</h2>
          <ul className="mt-5 overflow-hidden rounded-[2rem] bg-surface ring-1 ring-line">
            {data.history.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-5 text-sm last:border-0">
                <div>
                  <p className="font-semibold text-ink">{s.plan_name}{s.seats > 1 ? ` · ${s.seats}` : ""}</p>
                  <p className="mt-0.5 text-xs text-ink-faint">{formatDate(s.created_at, lang)} · {a.method[s.method] || s.method} · {a.ref} {s.reference}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="tabular-nums text-ink">{amount(s)}</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_TONE[s.status] || STATUS_TONE.expired}`}>{a.status[s.status] || s.status}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
