"use client";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/cn.js";

// Onglets accessibles (rôle tablist, flèches gauche/droite). `panels` : [{id,label,content,count}]
export default function Tabs({ panels, className, variant = "underline" }) {
  const base = useId();
  const [cur, setCur] = useState(panels[0]?.id);
  const refs = useRef({});
  const move = (e, i) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const n = panels[(i + d + panels.length) % panels.length];
    setCur(n.id); refs.current[n.id]?.focus(); e.preventDefault();
  };
  return (
    <div className={className}>
      <div role="tablist" className={cn("no-scrollbar flex gap-1 overflow-x-auto", variant === "underline" ? "border-b border-line" : "rounded-full bg-latte-soft p-1 w-fit max-w-full")}>
        {panels.map((p, i) => {
          const on = p.id === cur;
          return (<button key={p.id} ref={(el) => (refs.current[p.id] = el)} role="tab" id={`${base}-t-${p.id}`} aria-selected={on} aria-controls={`${base}-p-${p.id}`} tabIndex={on ? 0 : -1} onKeyDown={(e) => move(e, i)} onClick={() => setCur(p.id)}
            className={cn("tap whitespace-nowrap px-4 py-2 text-sm font-medium transition", variant === "underline" ? cn("-mb-px border-b-2", on ? "border-svc text-ink" : "border-transparent text-ink-soft hover:text-ink") : cn("rounded-full", on ? "bg-surface text-ink shadow-sm" : "text-ink-soft hover:text-ink"))}>
            {p.label}{p.count != null && <span className="ml-1.5 text-xs text-ink-faint">{p.count}</span>}
          </button>);
        })}
      </div>
      {panels.map((p) => (<div key={p.id} role="tabpanel" id={`${base}-p-${p.id}`} aria-labelledby={`${base}-t-${p.id}`} hidden={p.id !== cur} className="pt-5">{p.id === cur && p.content}</div>))}
    </div>
  );
}
