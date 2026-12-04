"use client";
import { useMemo, useState } from "react";
import PageHeader, { Container } from "@/components/ui/PageHeader.jsx";
import Chips from "@/components/ui/Chips.jsx";
import { EmptyState, SkeletonCards, ErrorState } from "@/components/ui/States.jsx";
import Button from "@/components/ui/Button.jsx";
import Icon from "@/components/ui/Icon.jsx";
import { Select } from "@/components/ui/Field.jsx";
import { ItemGrid, DemoNote } from "./blocks.jsx";
import { DATA } from "@/lib/mock.js";

// Recherche + filtres : le texte filtre réellement la liste fictive ; états vide / chargement / erreur montrables.
export default function SearchView({ spec }) {
  const [q, setQ] = useState("");
  const [chip, setChip] = useState(spec.chips?.[0]);
  const [sort, setSort] = useState("pertinence");
  const [state, setState] = useState("ok");
  const all = DATA[spec.dataset] ?? [];
  const items = useMemo(() => {
    let r = all.filter((i) => (i.title + " " + i.sub).toLowerCase().includes(q.trim().toLowerCase()));
    if (sort === "prix") r = [...r].sort((a, b) => parseInt(a.price ?? 0) - parseInt(b.price ?? 0));
    if (sort === "note") r = [...r].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    return r;
  }, [all, q, sort]);
  return (
    <Container className="pb-14">
      <PageHeader breadcrumb={spec.breadcrumb} eyebrow={spec.eyebrow} title={spec.title} description={spec.desc} className="!pb-4" />
      <div className="sticky top-16 z-20 -mx-4 border-b border-line bg-cream/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1"><label htmlFor="sv-q" className="sr-only">{spec.placeholder}</label><Icon name="Search" size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" /><input id="sv-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={spec.placeholder} className="tap w-full rounded-full border border-line bg-surface py-2.5 pl-10 pr-4 text-sm focus-visible:outline-svc" /></div>
          <label className="flex items-center gap-2 text-sm text-ink-soft"><span>Trier</span><Select value={sort} onChange={(e) => setSort(e.target.value)} className="!w-auto !rounded-full"><option value="pertinence">Pertinence</option><option value="prix">Prix croissant</option><option value="note">Mieux notés</option></Select></label>
        </div>
        {spec.chips && <div className="mt-2"><Chips options={spec.chips} label="Filtres rapides" onChange={setChip} /></div>}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2"><p aria-live="polite" className="text-sm text-ink-soft">{state === "ok" ? `${items.length} résultat${items.length > 1 ? "s" : ""}${chip && chip !== spec.chips?.[0] ? ` · ${chip}` : ""}` : ""}</p><DemoNote /></div>
      <h2 className="sr-only">Résultats</h2>
      <div className="mt-4">
        {state === "loading" ? <SkeletonCards /> : state === "error" ? <ErrorState onRetry={() => setState("ok")} /> : items.length === 0
          ? <EmptyState icon="SearchX" title="Aucun résultat" description="Essayez un autre mot-clé ou retirez un filtre." action={<Button variant="secondary" onClick={() => setQ("")}>Effacer la recherche</Button>} />
          : <ItemGrid items={items} tpl={spec.itemHref} />}
      </div>
      <details className="mt-10 text-xs text-ink-faint"><summary className="cursor-pointer">Aperçu des états de l&apos;interface (conception)</summary><div className="mt-2 flex gap-2">{["ok", "loading", "error"].map((s) => <Button key={s} size="sm" variant={state === s ? "primary" : "secondary"} onClick={() => setState(s)}>{{ ok: "Normal", loading: "Chargement", error: "Erreur" }[s]}</Button>)}</div></details>
    </Container>
  );
}
