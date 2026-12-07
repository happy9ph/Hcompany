"use client";
import { useState } from "react";
import { cn } from "@/lib/cn.js";
// Filtre à puces (état local, démonstration d'interaction sur données fictives).
export default function Chips({ options, initial, onChange, label = "Filtrer" }) {
  const [v, setV] = useState(initial ?? options[0]);
  return (<div role="group" aria-label={label} className="no-scrollbar flex gap-2 overflow-x-auto py-1">{options.map((o) => (<button key={o} type="button" aria-pressed={v === o} onClick={() => { setV(o); onChange?.(o); }} className={cn("tap whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition", v === o ? "border-svc bg-svc text-on-svc" : "border-line bg-surface text-ink-soft hover:text-ink")}>{o}</button>))}</div>);
}
