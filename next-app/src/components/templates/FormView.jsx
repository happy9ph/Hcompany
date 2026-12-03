import DemoForm from "@/components/ui/DemoForm.jsx";
import { Container } from "@/components/ui/PageHeader.jsx";
import PageHeader from "@/components/ui/PageHeader.jsx";
import Card, { CardTitle } from "@/components/ui/Card.jsx";
import Button from "@/components/ui/Button.jsx";
import { Field, TextInput, TextArea, Select, Check } from "@/components/ui/Field.jsx";
import { Steps, KeyValue } from "@/components/ui/Data.jsx";
import { Alert } from "@/components/ui/States.jsx";
import { DemoNote } from "./blocks.jsx";

function Control({ f, p }) {
  if (f.type === "select") return <Select {...p} defaultValue="">{[["", "Choisir…"], ...f.options.map((o) => [o, o])].map(([v, l]) => <option key={l} value={v}>{l}</option>)}</Select>;
  if (f.type === "textarea") return <TextArea {...p} placeholder={f.placeholder} />;
  return <TextInput {...p} type={f.type ?? "text"} placeholder={f.placeholder} inputMode={f.inputMode} autoComplete={f.autoComplete} />;
}
// Formulaire en sections + récapitulatif facultatif. Les champs sont utilisables ; l'envoi est désactivé en Phase 1.
export default function FormView({ spec }) {
  return (
    <Container className="pb-16">
      <PageHeader breadcrumb={spec.breadcrumb} eyebrow={spec.eyebrow} title={spec.title} description={spec.desc} />
      {spec.steps && <div className="mb-6"><Steps steps={spec.steps} current={spec.step ?? 0} /></div>}
      <div className={"grid gap-6 " + (spec.summary ? "lg:grid-cols-[1fr_21rem]" : "max-w-2xl")}>
        <DemoForm className="space-y-5">
          {spec.sections.map((s) => (
            <Card key={s.title}>
              <CardTitle>{s.title}</CardTitle>
              <div className="grid gap-4 sm:grid-cols-2">
                {s.fields.map((f) => (f.type === "check" ? <div key={f.label} className="sm:col-span-2"><Check label={f.label} /></div> :
                  <Field key={f.label} label={f.label} hint={f.hint} required={f.required} className={f.wide || f.type === "textarea" ? "sm:col-span-2" : ""}>{(p) => <Control f={f} p={p} />}</Field>))}
              </div>
            </Card>
          ))}
          <div className="flex flex-wrap items-center gap-3"><Button type="submit" size="lg" disabledReason="Envoi désactivé en Phase 1 — aucune donnée n'est transmise">{spec.submit ?? "Enregistrer"}</Button><DemoNote>Formulaire de démonstration : rien n&apos;est envoyé.</DemoNote></div>
        </DemoForm>
        {spec.summary && (<aside className="lg:sticky lg:top-24 lg:self-start"><Card><CardTitle>{spec.summary.title ?? "Récapitulatif"}</CardTitle><KeyValue rows={spec.summary.rows} />{spec.summary.total && <div className="mt-3 flex justify-between border-t border-line pt-3 font-semibold"><span>Total</span><span data-tabular>{spec.summary.total}</span></div>}{spec.summary.note && <Alert className="mt-4" tone="warning">{spec.summary.note}</Alert>}</Card></aside>)}
      </div>
    </Container>
  );
}
