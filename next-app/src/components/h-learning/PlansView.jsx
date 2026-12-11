"use client";
// /formations/bouquets : les bouquets H-Learning, refonte de décembre 2026. Logique reprise à l'identique de la page du
// port (PlansPage.jsx, inchangée) : usePlans, devise mémorisée, période, nombre de places, lien vers le paiement.
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, GraduationCap, Lock, MessageCircle, Minus, Smartphone, Sparkles, Users2 } from "lucide-react";
import { useNavigate, useSearchParams } from "@/port/router.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { useLearningUi } from "@/port/components/learning/Shared.jsx";
import { CurrencySelect, PeriodToggle, useCurrencyChoice, useMoney } from "@/port/components/learning/Pricing.jsx";
import { usePlans } from "@/port/data/plans.js";
import { planTotal } from "@/port/lib/pricing.js";
import { Faq, Head, Kicker, LearnFrame, Photo, l, useLearnCopy, x } from "./LearnKit.jsx";

const OPS = [["Zamtel", "#1B8A3A"], ["MTN", "#E0A800"], ["Airtel", "#D4001A"]];

function PlanCard({ plan, period, seats, setSeats, money, ui, index, onChoose }) {
  const unit = period === "year" ? plan.price_yearly : plan.price_monthly;
  const total = planTotal(plan, period, seats);
  const unitLabel = plan.per_seat ? (period === "year" ? ui.perSeatYear : ui.perSeatMonth) : period === "year" ? ui.perYear : ui.perMonth;
  const Icon = plan.audience === "team" ? Users2 : plan.audience === "pro" ? Sparkles : GraduationCap;
  const dark = plan.highlight;
  const sub = dark ? "text-white/65" : "text-ink-soft";
  return (
    <article id={plan.code} style={{ "--d": `${index * 90}ms` }}
      className={`${x.show} relative flex scroll-mt-28 flex-col rounded-[2rem] p-8 sm:p-9 ${dark ? `${l.night} shadow-[0_50px_100px_-50px_rgba(17,27,39,0.85)] lg:-my-4 lg:py-12` : "bg-surface ring-1 ring-line"}`}>
      {dark && <span className="absolute -top-3.5 left-8"><span className={`${l.shine} inline-block rounded-full bg-white px-3.5 py-1.5 text-[0.7rem] font-semibold uppercase tracking-wider text-[#111B27]`}>{ui.popular}</span></span>}
      <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${dark ? "bg-white/10 text-white" : "bg-latte-soft text-coffee"}`}><Icon size={22} aria-hidden="true" /></span>
      <h3 className="mt-7 font-display text-3xl">{plan.name}</h3>
      {plan.tagline && <p className={`mt-2 min-h-[2.75rem] text-sm leading-relaxed ${sub}`}>{plan.tagline}</p>}
      <p className="mt-7 flex flex-wrap items-baseline gap-2">
        <span className="font-display text-5xl tracking-tight">{money(unit)}</span>
        <span className={`text-sm ${sub}`}>{unitLabel}</span>
      </p>
      {plan.per_seat ? (
        <div className={`mt-6 rounded-2xl p-4 ${dark ? "bg-white/8 ring-1 ring-white/10" : "bg-cream ring-1 ring-line"}`}>
          <label className={`block text-xs font-medium ${sub}`} htmlFor={`seats-${plan.code}`}>{ui.seats} <span className="opacity-70">· {ui.seatsHint(plan.min_seats, plan.max_seats)}</span></label>
          <div className="mt-2 flex items-center gap-3">
            <input id={`seats-${plan.code}`} type="number" inputMode="numeric" min={plan.min_seats} max={plan.max_seats} value={seats}
              onChange={(e) => setSeats(e.target.value === "" ? "" : Number(e.target.value))}
              onBlur={() => setSeats(Math.min(plan.max_seats, Math.max(plan.min_seats, Number(seats) || plan.min_seats)))}
              className="w-24 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-coffee focus:outline-none" />
            <span className="text-sm">{ui.total} : <strong className="font-semibold">{money(total)}</strong></span>
          </div>
        </div>
      ) : <div className="mt-6 hidden h-[5.6rem] lg:block" aria-hidden="true" />}
      <ul className="mt-7 flex-1 space-y-3 text-sm">
        {(plan.features.length ? plan.features : [plan.includes_inperson && ui.inperson, plan.includes_exclusive && ui.exclusive].filter(Boolean)).map((f) => (
          <li key={f} className="flex gap-3">
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${dark ? "bg-white/15 text-white" : "bg-latte-soft text-coffee"}`}><Check size={12} aria-hidden="true" /></span>
            <span className={dark ? "text-white/90" : "text-ink-soft"}>{f}</span>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onChoose(plan)}
        className={`group mt-9 inline-flex w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-medium transition-all ${dark ? "bg-white text-[#111B27] hover:scale-[1.02]" : "bg-ink text-cream hover:bg-coffee-dark"}`}>
        {plan.audience === "team" ? ui.teamChoose : ui.choose}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
      </button>
    </article>
  );
}

export default function PlansView() {
  const ui = useLearningUi();
  const p = ui.plans;
  const c = useLearnCopy();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { status, offline, plans, currencies, pivot } = usePlans();
  const { currency, choose } = useCurrencyChoice(currencies, pivot);
  const money = useMoney(currency);
  const [period, setPeriod] = useState(params.get("periode") === "month" ? "month" : "year");
  const team = plans.find((pl) => pl.per_seat);
  const [seats, setSeats] = useState(team?.min_seats || 5);
  usePageMeta({ title: p.eyebrow, description: p.lead });

  // Les bouquets arrivent après le premier rendu : on rejoue l'ancre (#equipe) une fois prêts.
  useEffect(() => {
    if (status !== "ready" || !window.location.hash) return;
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [status]);

  const saving = useMemo(() => Math.max(0, ...plans.map((pl) => pl.yearly_saving_pct || 0)), [plans]);
  const effectiveSeats = (plan) => Math.min(plan.max_seats, Math.max(plan.min_seats, Number(seats) || plan.min_seats));
  const choosePlan = (plan) => {
    const q = new URLSearchParams({ periode: period, devise: currency?.code || pivot });
    if (plan.per_seat) q.set("places", String(effectiveSeats(plan)));
    navigate(`/formations/bouquets/${plan.code}/paiement?${q.toString()}`);
  };
  const links = [["offres", c.nav.plans], ["comparer", c.nav.compare], ["faq", c.nav.faq]];

  return (
    <LearnFrame links={links} cta={ui.inPerson.cta} ctaTo="/formations/inscription" revealKey={status}>
      <section id="offres" className={`${l.anchor} relative overflow-hidden px-5 pb-20 pt-28 sm:px-6 sm:pb-28 sm:pt-36`}>
        <span aria-hidden="true" className={`${x.heroBg} pointer-events-none absolute inset-0`} />
        <span aria-hidden="true" className={`${x.heroGlow} pointer-events-none absolute inset-x-0 top-0 h-[38rem]`} />
        <div className="relative mx-auto max-w-content">
          <div className="mx-auto max-w-3xl text-center">
            <Kicker className={`${x.fadeUp} flex justify-center`}>{p.eyebrow}</Kicker>
            <h1 className={`${x.fadeUp} mt-6 font-display text-ink`} style={{ "--d": "80ms", fontSize: "clamp(2.5rem, 1.5rem + 3.6vw, 4.8rem)", lineHeight: 1.02, letterSpacing: "-0.025em" }}>{p.title}</h1>
            <p className={`${x.fadeUp} mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft sm:text-xl`} style={{ "--d": "180ms" }}>{p.lead}</p>
            <div className={`${x.fadeUp} mt-9 flex flex-wrap items-center justify-center gap-3`} style={{ "--d": "260ms" }}>
              <PeriodToggle value={period} onChange={setPeriod} labels={{ month: p.month, year: p.year, save: p.save }} saving={saving} />
              <CurrencySelect currencies={currencies} value={currency?.code} onChange={choose} label={p.currency} />
            </div>
            <p className={`${x.fadeUp} mt-3 text-xs text-ink-faint`} style={{ "--d": "300ms" }}>{p.billedIn(pivot)}</p>
          </div>

          <div className="mt-16">
            {status === "loading" ? (
              <div className="grid gap-5 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-[32rem] animate-pulse rounded-[2rem] bg-surface ring-1 ring-line" />)}</div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-3 lg:items-stretch">
                {plans.map((plan, i) => <PlanCard key={plan.code} plan={plan} period={period} seats={plan.per_seat ? seats : 1} setSeats={setSeats} money={money} ui={p} index={i} onChoose={choosePlan} />)}
              </div>
            )}
            {offline && <p className="mt-6 text-center text-xs text-ink-faint">{p.offline}</p>}
          </div>

          <div className={`${x.show} mt-12 grid items-center gap-6 rounded-3xl bg-surface p-7 ring-1 ring-line sm:p-9 md:grid-cols-[auto_1fr_auto]`}>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-latte-soft text-coffee"><Lock size={20} aria-hidden="true" /></span>
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-ink">{p.payTitle}</h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-soft">{p.payText}</p>
            </div>
            <div className="flex flex-wrap gap-2" aria-hidden="true">
              {OPS.map(([n, col]) => <span key={n} className="flex items-center gap-2 rounded-full bg-cream px-3.5 py-2 text-xs font-semibold text-ink ring-1 ring-line"><Smartphone size={13} style={{ color: col }} />{n}</span>)}
            </div>
          </div>
        </div>
      </section>

      <section id="comparer" className={`${l.anchor} bg-surface px-5 py-24 sm:px-6 sm:py-32`}>
        <div className="mx-auto max-w-content">
          <Head kicker={p.colPaid} title={p.compareTitle} />
          <div className={`${x.show} mt-12 overflow-hidden rounded-[2rem] bg-cream ring-1 ring-line`}>
            <div className="grid grid-cols-[1fr_5rem_5rem] border-b border-line px-5 py-5 text-xs font-semibold uppercase tracking-wider text-coffee sm:grid-cols-[1fr_9rem_9rem] sm:px-8">
              <span /><span className="text-center">{p.colFree}</span><span className="text-center">{p.colPaid}</span>
            </div>
            {p.compareRows.map((r) => (
              <div key={r.label} className="grid grid-cols-[1fr_5rem_5rem] items-center border-b border-line px-5 py-5 text-[0.95rem] last:border-0 sm:grid-cols-[1fr_9rem_9rem] sm:px-8">
                <span className="text-ink">{r.label}</span>
                {[r.free, r.paid].map((v, i) => (
                  <span key={i} className="flex justify-center">
                    {v === true ? <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-cream"><Check size={14} aria-hidden="true" /></span>
                      : v ? <span className="rounded-full bg-latte-soft px-2.5 py-1 text-xs font-semibold text-coffee-dark">{v}</span>
                      : <Minus size={16} aria-hidden="true" className="text-ink-faint" />}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream px-3 py-16 sm:px-6">
        <div className={`${l.night} ${x.show} relative mx-auto grid max-w-[84rem] overflow-hidden rounded-[2.2rem] md:grid-cols-[1.2fr_0.8fr]`}>
          <div className="relative z-10 p-8 sm:p-14">
            <h2 className="font-display text-[2rem] leading-tight sm:text-5xl">{p.bigTeamTitle}</h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/70">{p.bigTeamText}</p>
            <a href="https://wa.me/260770381780" target="_blank" rel="noopener noreferrer" className="mt-9 inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-sm font-medium text-[#111B27] transition-transform hover:scale-[1.02]">
              <MessageCircle size={16} aria-hidden="true" />{p.bigTeamCta}
            </a>
          </div>
          <div className="relative min-h-[16rem]"><Photo k="graduates" className={`${l.photoFadeL} absolute inset-0 h-full w-full`} /></div>
        </div>
      </section>

      <Faq kicker={p.eyebrow} title={p.faqTitle} items={p.faq} />
    </LearnFrame>
  );
}
