"use client";
import { useState } from "react";
import { Container } from "@/components/ui/PageHeader.jsx";
import PageHeader from "@/components/ui/PageHeader.jsx";
import Card from "@/components/ui/Card.jsx";
import Chips from "@/components/ui/Chips.jsx";
import Badge from "@/components/ui/Badge.jsx";
import Button from "@/components/ui/Button.jsx";
import Icon from "@/components/ui/Icon.jsx";
import { EmptyState } from "@/components/ui/States.jsx";
import { DATA, TONE } from "@/lib/mock.js";
import { DemoNote } from "./blocks.jsx";

// Liste « mes … » : filtres, lignes cliquables vers le détail, état vide démontrable.
export default function ListView({ spec }) {
  const [f, setF] = useState(spec.chips?.[0]);
  const [empty, setEmpty] = useState(false);
  const rows = empty ? [] : (DATA[spec.dataset] ?? []).filter((r) => !spec.chips || f === spec.chips[0] || r.meta === f || r.sub.includes(f));
  return (
    <Container className="pb-16">
      <PageHeader breadcrumb={spec.breadcrumb} eyebrow={spec.eyebrow} title={spec.title} description={spec.desc} actions={spec.action && <Button href={spec.action.href} icon={spec.action.icon}>{spec.action.label}</Button>} />
      {spec.chips && <Chips options={spec.chips} onChange={setF} label="Filtrer la liste" />}
      <div className="mt-4 flex justify-end"><DemoNote /></div>
      <div className="mt-3">
        {rows.length === 0 ? <EmptyState icon={spec.emptyIcon ?? "Inbox"} title={spec.emptyTitle ?? "Rien à afficher pour le moment"} description={spec.emptyDesc} action={spec.action && <Button href={spec.action.href}>{spec.action.label}</Button>} /> : (
          <ul className="space-y-3">{rows.map((r) => (<li key={r.id}><Card href={spec.detailHref?.replace("{id}", r.id)} className="flex items-center gap-4 !p-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-svc-soft text-svc-ink"><Icon name={r.icon} size={20} /></span><div className="min-w-0 flex-1"><p className="truncate font-semibold">{r.title}</p><p className="truncate text-sm text-ink-soft">{r.sub}</p></div><div className="text-right"><p data-tabular className="text-sm font-semibold">{r.price}</p><Badge tone={TONE[r.tag] ?? "neutral"} className="mt-1">{r.meta}</Badge></div></Card></li>))}</ul>
        )}
      </div>
      <details className="mt-8 text-xs text-ink-faint"><summary className="cursor-pointer">Aperçu des états (conception)</summary><div className="mt-2"><Button size="sm" variant="secondary" onClick={() => setEmpty((v) => !v)}>{empty ? "Afficher les éléments" : "Afficher l'état vide"}</Button></div></details>
    </Container>
  );
}
