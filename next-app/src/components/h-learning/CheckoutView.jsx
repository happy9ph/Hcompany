"use client";
// /formations/bouquets/:code/paiement : paiement d'un bouquet, refonte de décembre 2026. Logique reprise À L'IDENTIQUE de
// la page du port (Checkout.jsx, inchangée) : même appel api.learning.checkout, mêmes champs, même validation, même
// redirection vers /connexion. Seule la présentation change (formulaire à gauche, récapitulatif collant à droite).
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, CheckCircle2, Loader2, Lock, ShieldCheck, Smartphone } from "lucide-react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "@/port/router.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { useLearningUi } from "@/port/components/learning/Shared.jsx";
import { CurrencySelect, PeriodToggle, useCurrencyChoice, useMoney } from "@/port/components/learning/Pricing.jsx";
import { usePlans } from "@/port/data/plans.js";
import { useUser } from "@/port/context/Usercontext.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { api } from "@/port/lib/api.js";
import { OPERATORS, buildPhone, formatDate, formatMoney, operatorByKey, phoneIsComplete, planTotal } from "@/port/lib/pricing.js";
import { Field, LearnFrame, Photo, btnPrimary, field, l, useLearnCopy, x } from "./LearnKit.jsx";

function Row({ label, sub, value, strong }) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div>
        <p className={strong ? "font-semibold text-ink" : "text-sm text-ink-soft"}>{label}</p>
        {sub && <p className="mt-0.5 text-xs text-ink-faint">{sub}</p>}
      </div>
      <p className={strong ? "whitespace-nowrap font-display text-3xl text-ink" : "text-sm text-ink"}>{value}</p>
    </div>
  );
}

function Shell({ children, narrow = true }) {
  const ui = useLearningUi();
  return (
    <LearnFrame links={[]} cta={ui.plans.eyebrow} ctaTo="/formations/bouquets" backTo="/formations/bouquets" backLabel={ui.checkout.seePlans} revealKey="checkout">
      <section className="relative min-h-[78vh] overflow-hidden px-5 pb-24 pt-28 sm:px-6 sm:pt-36">
        <span aria-hidden="true" className={`${x.heroBg} pointer-events-none absolute inset-0`} />
        <span aria-hidden="true" className={`${x.heroGlow} pointer-events-none absolute inset-x-0 top-0 h-[34rem]`} />
        <div className={`relative mx-auto ${narrow ? "max-w-xl" : "max-w-content"}`}>{children}</div>
      </section>
    </LearnFrame>
  );
}

function SuccessView({ sub, ui, lang }) {
  const c = ui.checkout;
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-[2rem] bg-surface text-center shadow-[0_50px_100px_-60px_rgba(17,27,39,0.6)] ring-1 ring-line">
      <Photo k="graduates" className="aspect-[16/7] w-full" />
      <div className="p-8 sm:p-10">
        <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="mx-auto -mt-16 mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-ink text-cream ring-8 ring-surface">
          <CheckCircle2 size={30} aria-hidden="true" />
        </motion.span>
        <h1 className="font-display text-3xl text-ink sm:text-4xl">{c.successTitle}</h1>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink-soft">{c.successText(sub.plan_name, formatDate(sub.ends_at, lang))}</p>
        <p className="mt-4 text-xs text-ink-faint">{c.reference} · <span className="font-mono">{sub.reference}</span></p>
        <div className="mt-8 rounded-3xl bg-cream p-6 text-left ring-1 ring-line">
          <p className="text-xs font-semibold uppercase tracking-wider text-coffee">{c.next}</p>
          <ul className="mt-4 space-y-3">
            {c.nextItems.map((t) => <li key={t} className="flex gap-3 text-sm text-ink-soft"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-cream"><Check size={12} aria-hidden="true" /></span>{t}</li>)}
          </ul>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/formations#catalogue" className="rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark">{c.toCourses}</Link>
          <Link to="/formations/mon-bouquet" className="rounded-full bg-surface px-6 py-3.5 text-sm font-medium text-ink ring-1 ring-line transition-colors hover:ring-coffee/40">{c.toAccount}</Link>
        </div>
      </div>
    </motion.div>
  );
}

export default function CheckoutView() {
  const ui = useLearningUi();
  const c = ui.checkout;
  const lc = useLearnCopy();
  const { lang } = useLanguage();
  const { code } = useParams();
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, withAuth } = useUser();
  const { status, plans, currencies, pivot, testMode } = usePlans();
  const plan = plans.find((p) => p.code === code);
  const { currency, choose } = useCurrencyChoice(currencies, params.get("devise") || pivot);
  const money = useMoney(currency);
  // Le paiement est toujours facturé dans la monnaie pivot ; l'autre devise n'est qu'un repère.
  const pivotCur = currencies.find((cu) => cu.code === pivot);
  const pm = (n) => formatMoney(n, pivotCur || { code: pivot }, lang);
  usePageMeta({ title: plan ? c.title(plan.name) : ui.plans.eyebrow, description: ui.plans.lead });

  const [period, setPeriod] = useState(params.get("periode") === "month" ? "month" : "year");
  const [seats, setSeats] = useState(Number(params.get("places")) || 0);
  const [org, setOrg] = useState("");
  const [operator, setOperator] = useState(OPERATORS[0].key);
  const [prefix, setPrefix] = useState(OPERATORS[0].prefixes[0]);
  const [digits, setDigits] = useState("");
  const [phase, setPhase] = useState("idle"); // idle | paying | done
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const op = operatorByKey(operator);
  useEffect(() => {
    if (plan?.per_seat && !seats) setSeats(plan.min_seats);
  }, [plan, seats]);

  const seatCount = plan?.per_seat ? Math.min(plan.max_seats, Math.max(plan.min_seats, Number(seats) || plan.min_seats)) : 1;
  const total = plan ? planTotal(plan, period, seatCount) : 0;
  const unit = plan ? (period === "year" ? plan.price_yearly : plan.price_monthly) : 0;
  const validUntil = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + (period === "year" ? 365 : 30));
    return d.toISOString();
  }, [period]);

  const pickOperator = (key) => {
    const nx = operatorByKey(key);
    setOperator(key);
    setPrefix(nx.prefixes[0]);
  };

  const canPay = plan && phoneIsComplete(digits) && (plan.audience !== "team" || org.trim()) && phase === "idle";

  async function pay(e) {
    e.preventDefault();
    if (!canPay) return;
    setError("");
    setPhase("paying");
    const started = Date.now();
    try {
      const sub = await withAuth((token) =>
        api.learning.checkout(token, {
          plan_code: plan.code,
          period,
          seats: seatCount,
          org_name: org.trim() || null,
          method: operator,
          phone: buildPhone(prefix, digits),
          currency: currency?.code || pivot,
        })
      );
      // Laisse lire « confirmez sur votre téléphone » même si la réponse est instantanée.
      const wait = Math.max(0, 1400 - (Date.now() - started));
      await new Promise((r) => setTimeout(r, wait));
      setResult(sub);
      setPhase("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err?.data?.detail || c.error);
      setPhase("idle");
    }
  }

  if (status === "loading" || isLoading) return <Shell><div className="h-96 animate-pulse rounded-[2rem] bg-surface ring-1 ring-line" /></Shell>;

  if (!plan) {
    return (
      <Shell>
        <div className="rounded-[2rem] bg-surface p-10 text-center ring-1 ring-line">
          <p className="mb-6 font-semibold text-ink">{c.notFound}</p>
          <Link to="/formations/bouquets" className={btnPrimary}>{c.seePlans}</Link>
        </div>
      </Shell>
    );
  }

  if (phase === "done" && result) return <Shell><SuccessView sub={result} ui={ui} lang={lang} /></Shell>;

  if (!isAuthenticated) {
    return (
      <Shell>
        <div className="overflow-hidden rounded-[2rem] bg-surface text-center shadow-[0_50px_100px_-60px_rgba(17,27,39,0.6)] ring-1 ring-line">
          <div className={`${l.night} px-8 pb-10 pt-10`}>
            <p className="text-sm text-white/60">{c.title(plan.name)}</p>
            <p className="mt-2 font-display text-5xl">{money(period === "year" ? plan.price_yearly : plan.price_monthly)}</p>
            <p className="mt-1 text-sm text-white/60">{period === "year" ? ui.plans.perYear : ui.plans.perMonth}</p>
          </div>
          <div className="p-8 sm:p-10">
            <span className="mx-auto -mt-16 mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-coffee shadow-lg ring-1 ring-line"><Lock size={22} aria-hidden="true" /></span>
            <h1 className="font-display text-3xl text-ink">{c.signinTitle}</h1>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">{c.signinText}</p>
            <button type="button" onClick={() => navigate("/connexion", { state: { redirectTo: `${location.pathname}${location.search}` } })} className={`${btnPrimary} mt-8`}>{c.signin}</button>
            <Link to="/formations/bouquets" className="mt-4 block text-sm text-ink-soft hover:text-ink">{c.back}</Link>
          </div>
        </div>
      </Shell>
    );
  }

  const indicative = currency && currency.code !== pivot ? c.indicative(money(total)) : null;

  return (
    <Shell narrow={false}>
      <form onSubmit={pay} noValidate>
        <Link to="/formations/bouquets" className={`${x.fadeUp} inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink`}><ArrowLeft size={15} aria-hidden="true" />{c.back}</Link>
        <h1 className={`${x.fadeUp} mt-5 font-display text-ink`} style={{ "--d": "80ms", fontSize: "clamp(2.3rem, 1.6rem + 2.4vw, 3.8rem)", lineHeight: 1.04, letterSpacing: "-0.02em" }}>{c.title(plan.name)}</h1>

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:gap-8">
          <div className={`${x.fadeUp} space-y-5`} style={{ "--d": "160ms" }}>
            <section className="rounded-[2rem] bg-surface p-6 ring-1 ring-line sm:p-8">
              <h2 className="text-sm font-semibold text-ink">{c.period}</h2>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <PeriodToggle value={period} onChange={setPeriod} labels={{ month: c.month, year: c.year, save: (n) => c.save(n) }} saving={plan.yearly_saving_pct} />
                <CurrencySelect currencies={currencies} value={currency?.code} onChange={choose} label={ui.plans.currency} />
              </div>
              {plan.per_seat && (
                <div className="mt-6 grid gap-4 sm:grid-cols-[9rem_1fr]">
                  <Field label={c.seats}>
                    <input type="number" inputMode="numeric" min={plan.min_seats} max={plan.max_seats} value={seats}
                      onChange={(e) => setSeats(e.target.value === "" ? "" : Number(e.target.value))} onBlur={() => setSeats(seatCount)} className={field} />
                  </Field>
                  <Field label={c.org}><input value={org} onChange={(e) => setOrg(e.target.value)} placeholder={c.orgPh} maxLength={160} className={field} /></Field>
                </div>
              )}
            </section>

            <section className="rounded-[2rem] bg-surface p-6 ring-1 ring-line sm:p-8">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink"><ShieldCheck size={16} aria-hidden="true" className="text-emerald-600" />{c.mobileMoney}</p>
              <div className="mt-5 grid grid-cols-3 gap-3" role="radiogroup" aria-label={c.mobileMoney}>
                {OPERATORS.map((o) => {
                  const on = o.key === operator;
                  return (
                    <button key={o.key} type="button" role="radio" aria-checked={on} onClick={() => pickOperator(o.key)}
                      className={`relative flex flex-col items-center gap-2.5 rounded-2xl px-3 py-5 transition-all ${on ? "bg-latte-soft ring-2 ring-coffee" : "bg-cream ring-1 ring-line hover:ring-coffee/40"}`}>
                      {on && <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-coffee text-on-coffee"><Check size={11} aria-hidden="true" /></span>}
                      <span className="flex h-10 w-10 items-center justify-center rounded-full text-white" style={{ background: o.accent }}><Smartphone size={17} aria-hidden="true" /></span>
                      <span className="text-sm font-semibold text-ink">{o.label}</span>
                    </button>
                  );
                })}
              </div>

              <label className="mt-7 block text-sm font-medium text-ink" htmlFor="momo-number">{c.number}</label>
              <div className="mt-2 flex overflow-hidden rounded-2xl border border-line bg-surface transition focus-within:border-coffee focus-within:ring-4 focus-within:ring-coffee/10">
                {op.prefixes.length > 1 ? (
                  <select aria-label="Prefix" value={prefix} onChange={(e) => setPrefix(e.target.value)} className="border-r border-line bg-cream px-3 text-sm text-ink focus:outline-none">
                    {op.prefixes.map((p) => <option key={p} value={p}>0{p}</option>)}
                  </select>
                ) : <span className="flex items-center border-r border-line bg-cream px-4 text-sm text-ink">0{prefix}</span>}
                <input id="momo-number" inputMode="numeric" autoComplete="tel-national" value={digits} onChange={(e) => setDigits(e.target.value.replace(/\D/g, "").slice(0, 7))} placeholder="XXXXXXX"
                  className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-base tracking-[0.2em] text-ink placeholder:text-ink-faint focus:outline-none" />
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="h-1 flex-1 overflow-hidden rounded-full bg-latte-soft"><span className="block h-full rounded-full bg-coffee transition-all duration-300" style={{ width: `${(digits.length / 7) * 100}%` }} /></span>
                <span className="text-xs tabular-nums text-ink-faint">{c.digits(digits.length)}</span>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-ink-soft">{c.hint}</p>
            </section>
          </div>

          <aside className={`${x.fadeUp} lg:sticky lg:top-28`} style={{ "--d": "240ms" }} aria-label={c.order}>
            <div className="overflow-hidden rounded-[2rem] bg-surface shadow-[0_50px_100px_-60px_rgba(17,27,39,0.55)] ring-1 ring-line">
              <div className={`${l.night} p-7`}>
                <p className="text-xs font-semibold uppercase tracking-wider text-white/60">{lc.summary}</p>
                <p className="mt-2 font-display text-3xl">{plan.name}</p>
                {plan.tagline && <p className="mt-1 text-sm text-white/65">{plan.tagline}</p>}
              </div>
              <div className="px-7 pb-7 pt-2">
                <div className="divide-y divide-line">
                  <Row label={plan.name} sub={plan.per_seat ? `${seatCount} × ${pm(unit)}` : period === "year" ? c.year : c.month} value={pm(total)} />
                  <Row label={c.subtotal} value={pm(total)} />
                  <Row label={c.due} sub={indicative} value={pm(total)} strong />
                </div>
                <p className="mt-2 rounded-2xl bg-cream px-4 py-3 text-xs leading-relaxed text-ink-soft ring-1 ring-line">{c.noAuto(formatDate(validUntil, lang))}</p>

                <AnimatePresence>
                  {error && <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</motion.p>}
                </AnimatePresence>

                <button type="submit" disabled={!canPay} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-4 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark disabled:cursor-not-allowed disabled:opacity-40">
                  {phase === "paying" ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Lock size={15} aria-hidden="true" />}
                  {phase === "paying" ? c.paying : c.pay(pm(total))}
                </button>
                {phase === "paying" && <p className="mt-3 text-center text-xs text-coffee" role="status">{c.confirmPhone}</p>}
                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-ink-faint"><ShieldCheck size={13} aria-hidden="true" />{c.secure}</p>
                {testMode && <p className="mt-2 text-center text-[0.7rem] text-ink-faint">{c.simulated}</p>}
              </div>
            </div>
          </aside>
        </div>
      </form>
    </Shell>
  );
}
