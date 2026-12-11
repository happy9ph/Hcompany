"use client";
// /formations/inscription : inscription au présentiel, refonte de décembre 2026. Logique reprise À L'IDENTIQUE de la page
// du port (InPersonRegistration.jsx, inchangée) : mêmes champs, même appel api.learning.register (avec ou sans jeton),
// mêmes messages d'erreur. Seule la présentation change.
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CheckCircle2, ChevronRight, Loader2, Users2 } from "lucide-react";
import { Link, useSearchParams } from "@/port/router.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { useLearningUi } from "@/port/components/learning/Shared.jsx";
import { useCourses } from "@/port/data/courses.js";
import { useUser } from "@/port/context/Usercontext.jsx";
import { api } from "@/port/lib/api.js";
import { Field, Kicker, LearnFrame, Photo, btnPrimary, field, l, x } from "./LearnKit.jsx";

export default function RegistrationView() {
  const ui = useLearningUi();
  const r = ui.reg;
  const [params] = useSearchParams();
  const { courses } = useCourses();
  const { user, isAuthenticated, withAuth } = useUser();
  const real = courses.filter((co) => co.id > 0);
  usePageMeta({ title: r.eyebrow, description: r.lead });

  const [form, setForm] = useState({ full_name: "", email: "", phone: "", city: "", course_id: params.get("cours") || "", availability: "", message: "" });
  const [state, setState] = useState("idle"); // idle | sending | done
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, full_name: f.full_name || user.full_name || user.name || "", email: f.email || user.email || "" }));
  }, [user]);

  async function submit(e) {
    e.preventDefault();
    if (!form.full_name.trim() || !form.email.trim()) return setError(r.required);
    setError("");
    setState("sending");
    const payload = {
      ...form,
      course_id: form.course_id ? Number(form.course_id) : null,
      phone: form.phone || null, city: form.city || null,
      availability: form.availability || null, message: form.message || null,
    };
    try {
      if (isAuthenticated) await withAuth((token) => api.learning.register(payload, token));
      else await api.learning.register(payload);
      setState("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err?.status === 429 ? "Trop de demandes pour le moment, réessayez plus tard." : err?.status === 422 ? r.required : r.error);
      setState("idle");
    }
  }

  return (
    <LearnFrame links={[]} cta={ui.hero.ctaWatch} ctaTo="/formations#catalogue" backLabel={r.back} revealKey={state}>
      <section className="relative overflow-hidden px-5 pb-24 pt-28 sm:px-6 sm:pt-36">
        <span aria-hidden="true" className={`${x.heroBg} pointer-events-none absolute inset-0`} />
        <span aria-hidden="true" className={`${x.heroGlow} pointer-events-none absolute inset-x-0 top-0 h-[34rem]`} />
        <div className="relative mx-auto max-w-content">
          <AnimatePresence mode="wait">
            {state === "done" ? (
              <motion.div key="done" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl overflow-hidden rounded-[2rem] bg-surface text-center shadow-[0_50px_100px_-60px_rgba(17,27,39,0.6)] ring-1 ring-line">
                <Photo k="classroom" className="aspect-[16/7] w-full" />
                <div className="p-8 sm:p-12">
                  <span className="mx-auto -mt-16 mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-ink text-cream ring-8 ring-surface"><CheckCircle2 size={30} aria-hidden="true" /></span>
                  <h1 className="font-display text-4xl text-ink">{r.successTitle}</h1>
                  <p className="mt-4 leading-relaxed text-ink-soft">{r.successText}</p>
                  <ol className="mt-10 space-y-3 text-left">
                    {r.next.map((s, i) => (
                      <li key={s} className="flex items-center gap-4 rounded-2xl bg-cream px-5 py-4 text-sm text-ink ring-1 ring-line">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold text-cream">{i + 1}</span>{s}
                      </li>
                    ))}
                  </ol>
                  <p className="mt-10 text-sm text-ink-soft">{r.meanwhile}</p>
                  <Link to="/formations#catalogue" className={`${btnPrimary} mt-5`}>{r.watch}</Link>
                </div>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid items-start gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
                <div>
                  <nav aria-label="Fil d'Ariane" className={`${x.fadeUp} flex items-center gap-1.5 text-sm text-ink-faint`}>
                    <Link to="/formations" className="hover:text-ink">{ui.brand}</Link><ChevronRight size={14} aria-hidden="true" /><span aria-current="page" className="text-ink-soft">{ui.inPerson.eyebrow}</span>
                  </nav>
                  <Kicker className={`${x.fadeUp} mt-7`} style={{ "--d": "60ms" }}>{r.eyebrow}</Kicker>
                  <h1 className={`${x.fadeUp} mt-6 font-display text-ink`} style={{ "--d": "120ms", fontSize: "clamp(2.6rem, 1.5rem + 3.6vw, 4.8rem)", lineHeight: 1, letterSpacing: "-0.03em" }}>{r.title}</h1>
                  <p className={`${x.fadeUp} mt-6 max-w-xl text-lg leading-relaxed text-ink-soft`} style={{ "--d": "200ms" }}>{r.lead}</p>

                  <form onSubmit={submit} noValidate className={`${x.fadeUp} mt-10 space-y-5 rounded-[2rem] bg-surface p-6 shadow-[0_40px_90px_-60px_rgba(17,27,39,0.55)] ring-1 ring-line sm:p-9`} style={{ "--d": "280ms" }}>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label={r.name}><input className={field} value={form.full_name} onChange={set("full_name")} autoComplete="name" required /></Field>
                      <Field label={r.email}><input className={field} type="email" value={form.email} onChange={set("email")} autoComplete="email" required /></Field>
                      <Field label={r.phone}><input className={field} type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" /></Field>
                      <Field label={r.city}><input className={field} value={form.city} onChange={set("city")} placeholder={r.cityPh} autoComplete="address-level2" /></Field>
                    </div>
                    <Field label={r.course}>
                      <select className={field} value={form.course_id} onChange={set("course_id")}>
                        <option value="">{r.courseAny}</option>
                        {real.map((co) => <option key={co.id} value={co.id}>{co.title}</option>)}
                      </select>
                    </Field>
                    <Field label={r.availability}><input className={field} value={form.availability} onChange={set("availability")} placeholder={r.availabilityPh} /></Field>
                    <Field label={r.message}><textarea className={`${field} min-h-28 resize-y`} value={form.message} onChange={set("message")} placeholder={r.messagePh} /></Field>
                    {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
                    <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                      <button type="submit" disabled={state === "sending"} className={btnPrimary}>
                        {state === "sending" && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}{state === "sending" ? r.sending : r.submit}
                      </button>
                      {!isAuthenticated && <p className="max-w-xs text-xs leading-relaxed text-ink-faint">{r.account} <Link to="/connexion" className="font-semibold text-coffee underline-offset-2 hover:underline">{r.signIn}</Link></p>}
                    </div>
                  </form>
                </div>

                <aside className="space-y-4 lg:sticky lg:top-28">
                  <figure className={`${x.phoneIn} relative overflow-hidden rounded-[2rem] shadow-[0_60px_120px_-60px_rgba(17,27,39,0.6)] ring-1 ring-line`}>
                    <Photo k="campus" eager className="aspect-[4/5] w-full" />
                    <figcaption className={`${l.night} absolute inset-x-3 bottom-3 rounded-[1.5rem] p-6`}>
                      <p className="font-display text-2xl">{r.aside.title}</p>
                      <ul className="mt-4 space-y-2.5">
                        {r.aside.items.map((it) => <li key={it} className="flex items-center gap-3 text-sm text-white/90"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/12 ring-1 ring-white/15"><Check size={12} aria-hidden="true" /></span>{it}</li>)}
                      </ul>
                    </figcaption>
                  </figure>
                  <div className={`${x.fadeUp} rounded-[2rem] bg-surface p-7 ring-1 ring-line`} style={{ "--d": "600ms" }}>
                    <p className="flex items-center gap-2 font-semibold text-ink"><Users2 size={17} aria-hidden="true" className="text-coffee" />{r.aside.teamTitle}</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{r.aside.teamText}</p>
                    <Link to="/formations/bouquets?plan=equipe#equipe" className="mt-4 inline-block text-sm font-semibold text-coffee">{r.aside.teamCta} →</Link>
                  </div>
                </aside>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </LearnFrame>
  );
}
