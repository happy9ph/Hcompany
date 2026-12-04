import { cn } from "@/lib/cn.js";
import Icon from "./Icon.jsx";

export function Stat({ label, value, delta, icon, hint }) {
  return (<div className="rounded-2xl border border-line bg-surface p-4"><div className="flex items-center justify-between text-sm text-ink-soft"><span>{label}</span>{icon && <span className="grid h-8 w-8 place-items-center rounded-full bg-svc-soft text-svc-ink"><Icon name={icon} size={16} /></span>}</div><p data-tabular className="mt-2 font-display text-3xl font-semibold">{value}</p>{(delta || hint) && <p className="mt-1 text-xs text-ink-soft">{delta && <span className="font-medium text-svc-ink">{delta}</span>} {hint}</p>}</div>);
}
export const StatGrid = ({ children }) => <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{children}</div>;

// Tableau lisible : défilement horizontal sur mobile, en-têtes liés (scope).
export function DataTable({ caption, columns, rows, empty = "Aucune ligne à afficher." }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[34rem] text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="bg-latte-soft text-xs uppercase tracking-wide text-ink-soft"><tr>{columns.map((c) => <th key={c.key} scope="col" className={cn("px-4 py-3 font-medium", c.align === "right" && "text-right")}>{c.label}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">
          {rows.length === 0 && <tr><td colSpan={columns.length} className="px-4 py-8 text-center text-ink-soft">{empty}</td></tr>}
          {rows.map((r, i) => (<tr key={i} className="hover:bg-latte-soft/60">{columns.map((c, j) => (j === 0 ? <th key={c.key} scope="row" className="px-4 py-3 font-medium text-ink">{r[c.key]}</th> : <td key={c.key} className={cn("px-4 py-3 text-ink-soft", c.align === "right" && "text-right")}>{r[c.key]}</td>))}</tr>))}
        </tbody>
      </table>
    </div>
  );
}
export function Steps({ steps, current = 0 }) {
  return (<ol aria-label="Progression" className="flex items-center gap-2 overflow-x-auto no-scrollbar">{steps.map((s, i) => { const done = i < current, on = i === current; return (<li key={s} aria-current={on ? "step" : undefined} className="flex items-center gap-2 whitespace-nowrap text-sm"><span className={cn("grid h-7 w-7 place-items-center rounded-full text-xs font-semibold", done || on ? "bg-svc text-on-svc" : "bg-latte-soft text-ink-soft")}>{done ? <Icon name="Check" size={14} /> : i + 1}</span><span className={on ? "font-medium text-ink" : "text-ink-soft"}>{s}</span>{i < steps.length - 1 && <span aria-hidden className="mx-1 h-px w-6 bg-line" />}</li>); })}</ol>);
}
export function Timeline({ items }) {
  return (<ol className="relative space-y-5 border-l border-line pl-6">{items.map((t, i) => (<li key={i} className="relative"><span aria-hidden className={cn("absolute -left-[1.95rem] top-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-surface", t.done ? "bg-svc text-on-svc" : "bg-latte-light text-ink-faint")}>{t.done && <Icon name="Check" size={11} />}</span><p className={cn("text-sm font-medium", !t.done && "text-ink-soft")}>{t.title}</p>{t.meta && <p className="text-xs text-ink-faint">{t.meta}</p>}</li>))}</ol>);
}
export function Rating({ value, count }) {
  return <span className="inline-flex items-center gap-1 text-sm"><Icon name="Star" size={14} className="fill-current text-svc-accent" /><span className="font-medium" data-tabular>{value.toFixed(1)}</span>{count != null && <span className="text-ink-faint">({count})</span>}</span>;
}
export const Price = ({ value, unit }) => <span data-tabular className="font-semibold">{value}{unit && <span className="text-xs font-normal text-ink-soft"> {unit}</span>}</span>;
export function KeyValue({ rows }) {
  return <dl className="divide-y divide-line text-sm">{rows.map(([k, v]) => (<div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-ink-soft">{k}</dt><dd data-tabular className="text-right font-medium">{v}</dd></div>))}</dl>;
}
// Visuel de remplacement (aucune image réelle en Phase 1) : aplat de la couleur du service + icône.
export function Media({ icon = "Image", className, label }) {
  return <div role="img" aria-label={label ?? "Visuel illustratif"} className={cn("grid place-items-center rounded-xl bg-gradient-to-br from-svc-soft to-latte-light text-svc-ink/70", className)}><Icon name={icon} size={30} /></div>;
}
