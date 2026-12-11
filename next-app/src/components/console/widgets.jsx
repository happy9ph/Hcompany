// Briques partagées des espaces de gestion (partenaire, admin) : cartes, indicateurs, graphiques, statuts.
// Purement visuelles : aucune donnée réelle, aucun appel réseau.
import { ArrowUpRight, ArrowDownRight, Minus, CheckCircle2, Clock, XCircle, Info } from "lucide-react";
import s from "./console.module.css";

const cx = (...a) => a.filter(Boolean).join(" ");

export function Card({ title, sub, action, children, className = "", bodyClass = "p-5", style }) {
  return (
    <section className={cx(s.card, s.rise, className)} style={style} aria-label={typeof title === "string" ? title : undefined}>
      {(title || action) && (
        <div className={s.cardHead}>
          <div className="min-w-0"><h2 className={s.cardTitle}>{title}</h2>{sub && <p className={s.cardSub}>{sub}</p>}</div>
          {action}
        </div>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  );
}

/** Courbe miniature (une série). Décorative : la valeur est lue dans le chiffre à côté. */
export function Sparkline({ data, className = "" }) {
  const w = 120, h = 36, max = Math.max(...data), min = Math.min(...data), span = max - min || 1;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - 3 - ((v - min) / span) * (h - 8)]);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={cx("h-9 w-full", className)} aria-hidden="true">
      <path d={`${line} L${w} ${h} L0 ${h}Z`} className={s.sparkFill} />
      <path d={line} className={s.spark} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Delta({ value }) {
  if (!value) return <span className={cx(s.delta, s.flat)}><Minus size={12} aria-hidden="true" />stable</span>;
  const down = value.trim().startsWith("-") || value.trim().startsWith("−");
  const I = down ? ArrowDownRight : ArrowUpRight;
  return <span className={cx(s.delta, down ? s.down : s.up)}><I size={12} aria-hidden="true" />{value}</span>;
}

export function Kpi({ label, value, delta, icon: I, trend, hint, style }) {
  return (
    <div className={cx(s.card, s.kpi, s.rise)} style={style}>
      <div className={s.kpiLabel}>{I && <span className={s.kpiIcon}><I size={16} aria-hidden="true" /></span>}<span className="truncate">{label}</span></div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className={s.kpiValue}>{value}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2"><Delta value={delta} />{hint && <span className="text-xs text-ink-faint">{hint}</span>}</div>
        </div>
        {trend && <div className="w-24 shrink-0 sm:w-28"><Sparkline data={trend} /></div>}
      </div>
    </div>
  );
}

/** Histogramme à une série. Chaque barre est focalisable et porte une infobulle (valeur + libellé). */
export function BarChart({ data, format = (v) => v, height = 200, label, highlightLast = true }) {
  const max = Math.max(...data.map((d) => d.v)) || 1;
  const ticks = [max, Math.round(max * 0.75), Math.round(max * 0.5), Math.round(max * 0.25)];
  return (
    <figure className="m-0">
      <div className="flex gap-3">
        <div className="flex shrink-0 flex-col justify-between pb-6 text-right text-[11px] tabular-nums text-ink-faint" style={{ height }} aria-hidden="true">
          {ticks.map((t, i) => <span key={i} className="-translate-y-1.5">{format(t)}</span>)}
        </div>
        <div className="min-w-0 flex-1">
          <div className={s.grid} style={{ height: height - 24 }}>
            <div className={s.bars} role="list" aria-label={label}>
              {data.map((d, i) => (
                <div key={d.l} role="listitem" tabIndex={0} aria-label={`${d.l} : ${format(d.v)}`} className={s.barCol}>
                  <span className={s.tip}>{format(d.v)}<br /><span style={{ opacity: 0.7 }}>{d.l}</span></span>
                  <div className={cx(s.bar, highlightLast && i !== data.length - 1 && s.barSoft)} style={{ height: `${(d.v / max) * 100}%`, animationDelay: `${i * 30}ms` }} />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex gap-[6px] text-[11px] text-ink-faint" aria-hidden="true">
            {data.map((d, i) => <span key={d.l} className="flex-1 truncate text-center">{(() => { const st = Math.ceil(data.length / 7), last = data.length - 1; return i === last || (i % st === 0 && last - i >= st) ? d.short ?? d.l : ""; })()}</span>)}
          </div>
        </div>
      </div>
    </figure>
  );
}

export function Ring({ pct, size = 96, children }) {
  const r = 40, c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="9" className={s.ring} />
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100} className={s.ringOn} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

const STATUS = {
  ok: [s.ok, CheckCircle2], warn: [s.warn, Clock], bad: [s.bad, XCircle], info: [s.info, Info],
};
export function Status({ tone = "info", children }) {
  const [c, I] = STATUS[tone];
  return <span className={cx(s.pill, c)}><I size={12} aria-hidden="true" />{children}</span>;
}

export function Avatar({ name }) {
  const init = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return <span className={s.avatar} aria-hidden="true">{init}</span>;
}

export function PreviewBar({ children }) {
  return (
    <div className={s.preview}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-xs sm:px-6">
        <strong className="font-semibold">Aperçu de conception</strong>
        <span>{children}</span>
      </div>
    </div>
  );
}

export { s as styles, cx };
