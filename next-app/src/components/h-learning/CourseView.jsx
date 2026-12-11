"use client";
// /formations/:id : fiche d'un cours, refonte de décembre 2026. Logique reprise à l'identique de la page du port
// (CourseDetail.jsx, inchangée) : useCourse, progression locale + serveur (api.learning.myProgress), leçons verrouillées,
// prochaine leçon. Seule la présentation change.
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, ChevronRight, Clock, GraduationCap, Lock, Play, PlayCircle, Sparkles, Users2 } from "lucide-react";
import { Link, Navigate, useParams } from "@/port/router.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { useLearningUi } from "@/port/components/learning/Shared.jsx";
import { useCourse, useCourses, formatDuration } from "@/port/data/courses.js";
import { useUser } from "@/port/context/Usercontext.jsx";
import { api } from "@/port/lib/api.js";
import { countDone, getLocalProgress, mergeServerProgress, nextLesson } from "@/port/lib/learningProgress.js";
import { CourseTile, Head, LCover, LearnFrame, Photo, btnGhost, btnPrimary, l, useLearnCopy, x } from "./LearnKit.jsx";
import { InPersonPanel } from "./HubView.jsx";

function groupBySection(lessons) {
  const groups = [];
  for (const ls of lessons) {
    const name = ls.section || "";
    const last = groups[groups.length - 1];
    if (last && last.name === name) last.items.push(ls);
    else groups.push({ name, items: [ls] });
  }
  return groups;
}

export default function CourseView() {
  const { id } = useParams();
  const ui = useLearningUi();
  const c = useLearnCopy();
  const { status, course } = useCourse(id);
  const { courses } = useCourses();
  const { withAuth, isAuthenticated } = useUser();
  const [progress, setProgress] = useState(getLocalProgress);
  usePageMeta(course ? { title: course.title, description: course.text } : null);

  useEffect(() => {
    if (!isAuthenticated || !course || course.id < 0) return;
    withAuth((token) => api.learning.myProgress(token, course.id))
      .then((rows) => setProgress({ ...mergeServerProgress(rows) }))
      .catch(() => {});
  }, [isAuthenticated, course, withAuth]);

  const lessons = course?.lessons || [];
  const groups = useMemo(() => groupBySection(lessons), [lessons]);
  const done = countDone(lessons, progress);
  const hasLocked = lessons.some((ls) => ls.locked);
  const next = nextLesson(lessons.filter((ls) => !ls.locked), progress);
  const others = courses.filter((co) => co.id !== course?.id).slice(0, 3);
  const links = [["programme", c.nav.program], ["presentiel", c.nav.inPerson]];

  if (status === "loading") {
    return (
      <LearnFrame links={[]} cta={ui.course.presCta} ctaTo="/formations/inscription" revealKey="loading">
        <div className="mx-auto max-w-content px-5 pb-24 pt-36 sm:px-6"><div className="h-[28rem] animate-pulse rounded-[2rem] bg-surface ring-1 ring-line" /></div>
      </LearnFrame>
    );
  }
  if (status === "missing") return <Navigate to="/formations" replace />;
  if (status === "error" || !course) {
    return (
      <LearnFrame links={[]} cta={ui.course.presCta} ctaTo="/formations/inscription" revealKey="error">
        <div className="mx-auto max-w-content px-6 pb-24 pt-40 text-center">
          <p className="mb-6 text-ink-soft">{c.loadError}</p>
          <Link to="/formations" className={btnPrimary}>{ui.course.back}</Link>
        </div>
      </LearnFrame>
    );
  }

  const started = done > 0;
  const watchTo = next ? `/formations/${course.id}/regarder/${next.id}` : hasLocked ? "/formations/bouquets" : null;
  const dur = formatDuration(course.total_seconds);
  const regTo = `/formations/inscription?cours=${course.id > 0 ? course.id : ""}`;
  const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
  const watchLabel = next ? (started ? ui.course.resume : ui.course.start) : ui.locked.cta;

  return (
    <LearnFrame links={links} cta={watchTo ? watchLabel : ui.course.presCta} ctaTo={watchTo || regTo} revealKey={course.id}>
      {/* ── Ouverture ── */}
      <section className="relative overflow-hidden px-5 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-36">
        <span aria-hidden="true" className={`${x.heroBg} pointer-events-none absolute inset-0`} />
        <span aria-hidden="true" className={`${x.heroGlow} pointer-events-none absolute inset-x-0 top-0 h-[38rem]`} />
        <div className="relative mx-auto grid max-w-content items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <nav aria-label="Fil d'Ariane" className={`${x.fadeUp} flex min-w-0 items-center gap-1.5 text-sm text-ink-faint`}>
              <Link to="/formations" className="shrink-0 hover:text-ink">{ui.brand}</Link><ChevronRight size={14} aria-hidden="true" className="shrink-0" />
              {course.category && <><span className="shrink-0">{course.category}</span><ChevronRight size={14} aria-hidden="true" className="shrink-0" /></>}
              <span aria-current="page" className="truncate text-ink-soft">{course.title}</span>
            </nav>
            <div className={`${x.fadeUp} mt-7 flex flex-wrap items-center gap-2`} style={{ "--d": "60ms" }}>
              {course.level && <span className="rounded-full bg-surface px-3.5 py-1.5 text-sm font-semibold text-ink ring-1 ring-line">{course.level}</span>}
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${course.members_only ? "bg-ink text-cream" : "bg-[#E3F4EA] text-[#1F6B43]"}`}>
                {course.members_only ? <Lock size={11} aria-hidden="true" /> : <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />}{course.members_only ? ui.locked.badge : c.free}
              </span>
            </div>
            <h1 className={`${x.fadeUp} mt-6 font-display text-ink`} style={{ "--d": "120ms", fontSize: "clamp(2.4rem, 1.5rem + 3.2vw, 4.4rem)", lineHeight: 1.02, letterSpacing: "-0.025em" }}>{course.title}</h1>
            {course.text && <p className={`${x.fadeUp} mt-6 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl`} style={{ "--d": "220ms" }}>{course.text}</p>}
            <ul className={`${x.fadeUp} mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft`} style={{ "--d": "280ms" }}>
              <li className="flex items-center gap-2"><PlayCircle size={16} aria-hidden="true" className="text-coffee" />{ui.course.lessons(lessons.length)}</li>
              {dur && <li className="flex items-center gap-2"><Clock size={16} aria-hidden="true" className="text-coffee" />{dur}</li>}
              {course.level && <li className="flex items-center gap-2"><GraduationCap size={16} aria-hidden="true" className="text-coffee" />{course.level}</li>}
            </ul>
            <div className={`${x.fadeUp} mt-9 flex flex-col gap-3 sm:flex-row`} style={{ "--d": "340ms" }}>
              {watchTo && (
                <Link to={watchTo} className={btnPrimary}>
                  {next ? <Play size={15} fill="currentColor" aria-hidden="true" /> : <Lock size={15} aria-hidden="true" />}{watchLabel}
                </Link>
              )}
              <Link to={regTo} className={btnGhost}>{ui.course.presCta}<ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>

          <div className={`${x.phoneIn} relative`}>
            <span aria-hidden="true" className="absolute -inset-8 -z-10 rounded-[3rem] bg-[radial-gradient(closest-side,var(--sl-glow),transparent)]" />
            {watchTo ? (
              <Link to={watchTo} aria-label={watchLabel} className="group block overflow-hidden rounded-[2rem] shadow-[0_60px_120px_-60px_rgba(17,27,39,0.65)] ring-1 ring-line">
                <LCover course={course} big play className="aspect-video w-full transition-transform duration-700 group-hover:scale-[1.03]" />
              </Link>
            ) : (
              <div className="overflow-hidden rounded-[2rem] shadow-[0_60px_120px_-60px_rgba(17,27,39,0.65)] ring-1 ring-line"><LCover course={course} big className="aspect-video w-full" /></div>
            )}
            {lessons.length > 0 && (
              <div className={`${x.pop} absolute -bottom-7 left-5 right-5 rounded-2xl bg-surface/90 p-4 shadow-[0_30px_60px_-30px_rgba(17,27,39,0.5)] ring-1 ring-line backdrop-blur-xl sm:left-auto sm:w-72`} style={{ "--d": "1000ms" }}>
                <p className="flex items-center justify-between text-sm"><span className="font-semibold text-ink">{c.progress}</span><span className="text-ink-faint">{c.lessonsDone(done, lessons.length)}</span></p>
                <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-latte-soft"><span className="block h-full rounded-full bg-coffee transition-all duration-700" style={{ width: `${Math.max(pct, 4)}%` }} /></span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Programme + colonne d'actions ── */}
      <section id="programme" className={`${l.anchor} bg-surface px-5 py-20 sm:px-6 sm:py-28`}>
        <div className="mx-auto grid max-w-content gap-14 lg:grid-cols-[1.55fr_1fr] lg:gap-16">
          <div className="space-y-16">
            {course.outcomes?.length > 0 && (
              <div className={x.show}>
                <h2 className="font-display text-3xl text-ink sm:text-4xl">{ui.course.learn}</h2>
                <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                  {course.outcomes.map((o) => (
                    <li key={o} className="flex items-start gap-3 rounded-2xl bg-cream p-5 leading-relaxed text-ink ring-1 ring-line">
                      <CheckCircle2 size={19} aria-hidden="true" className="mt-0.5 shrink-0 text-coffee" />{o}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <div className={`${x.show} flex flex-wrap items-end justify-between gap-3`}>
                <h2 className="font-display text-3xl text-ink sm:text-4xl">{ui.course.syllabus}</h2>
                {lessons.length > 0 && <span className="rounded-full bg-latte-soft px-3.5 py-1.5 text-sm font-semibold text-coffee-dark">{ui.course.done(done, lessons.length)}</span>}
              </div>
              {lessons.length === 0 ? (
                <div className={`${x.show} mt-8 flex flex-col items-start gap-5 rounded-3xl border border-dashed border-line bg-cream p-8 sm:flex-row sm:items-center`}>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-surface text-coffee ring-1 ring-line"><PlayCircle size={22} aria-hidden="true" /></span>
                  <p className="flex-1 leading-relaxed text-ink-soft">{ui.course.noLessons}</p>
                  <Link to={regTo} className="shrink-0 text-sm font-semibold text-coffee">{ui.course.presCta} →</Link>
                </div>
              ) : (
                <div className="mt-8 space-y-8">
                  {groups.map((g, gi) => (
                    <div key={gi} className={x.show}>
                      {g.name && <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-coffee">{g.name}</p>}
                      <ul className="overflow-hidden rounded-3xl bg-cream ring-1 ring-line">
                        {g.items.map((ls) => {
                          const idx = lessons.indexOf(ls) + 1;
                          const isDone = progress[ls.id]?.done;
                          const isNext = next && ls.id === next.id;
                          if (ls.locked) {
                            return (
                              <li key={ls.id} className="border-b border-line last:border-0">
                                <Link to="/formations/bouquets" className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-latte-soft">
                                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-ink-faint ring-1 ring-line"><Lock size={14} aria-hidden="true" /></span>
                                  <span className="flex-1 text-[0.95rem] leading-snug text-ink-soft">{ls.title}</span>
                                  <span className="text-[0.7rem] font-semibold uppercase tracking-wider text-coffee">{ui.locked.lesson}</span>
                                </Link>
                              </li>
                            );
                          }
                          return (
                            <li key={ls.id} className="border-b border-line last:border-0">
                              <Link to={`/formations/${course.id}/regarder/${ls.id}`} className={`group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-latte-soft ${isNext ? "bg-surface" : ""}`}>
                                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${isDone ? "bg-coffee text-on-coffee" : isNext ? "bg-ink text-cream" : "bg-surface text-coffee ring-1 ring-line"}`}>
                                  {isDone ? <CheckCircle2 size={16} aria-hidden="true" /> : isNext ? <Play size={12} fill="currentColor" aria-hidden="true" /> : idx}
                                </span>
                                <span className="flex-1 text-[0.95rem] leading-snug text-ink">{ls.title}</span>
                                {ls.members_only && <span className="text-[0.7rem] font-semibold uppercase tracking-wider text-coffee">{ui.locked.badge}</span>}
                                {ls.duration_seconds ? <span className="text-xs tabular-nums text-ink-faint">{formatDuration(ls.duration_seconds)}</span> : null}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={x.show}>
              <h2 className="font-display text-3xl text-ink sm:text-4xl">{ui.course.requirements}</h2>
              {course.requirements?.length ? (
                <ul className="mt-6 space-y-3 text-ink-soft">
                  {course.requirements.map((r) => <li key={r} className="flex gap-3"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coffee" />{r}</li>)}
                </ul>
              ) : <p className="mt-5 text-lg text-ink-soft">{ui.course.noRequirements}</p>}
            </div>
          </div>

          <aside className="h-fit space-y-4 lg:sticky lg:top-28">
            <div className={`${x.show} rounded-3xl bg-cream p-7 ring-1 ring-line`}>
              <p className="flex items-center gap-2 font-semibold text-ink"><span aria-hidden="true" className={`relative h-2 w-2 rounded-full bg-emerald-500 ${x.pulse} text-emerald-500`} />{ui.course.freeTitle}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{ui.course.freeText}</p>
              {watchTo && (
                <Link to={watchTo} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-4 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark">
                  {next ? <Play size={14} fill="currentColor" aria-hidden="true" /> : <Lock size={14} aria-hidden="true" />}{watchLabel}
                </Link>
              )}
            </div>
            {hasLocked && (
              <div className={`${x.show} rounded-3xl bg-latte-soft p-7 ring-1 ring-coffee/20`}>
                <p className="flex items-center gap-2 font-semibold text-ink"><Sparkles size={16} aria-hidden="true" className="text-coffee" />{ui.locked.course}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{ui.locked.courseText}</p>
                <Link to="/formations/bouquets" className="mt-4 inline-block text-sm font-semibold text-coffee">{ui.locked.cta} →</Link>
              </div>
            )}
            {!hasLocked && course.has_exclusive_access && lessons.some((ls) => ls.members_only) && (
              <p className="rounded-2xl bg-[#E3F4EA] px-5 py-4 text-sm font-medium text-[#1F6B43]">{ui.locked.yours}</p>
            )}
            <div className={`${x.show} ${l.night} overflow-hidden rounded-3xl`}>
              <Photo k="classroom" className="aspect-[16/9] w-full opacity-90" />
              <div className="p-7">
                <p className="font-display text-2xl">{ui.course.presTitle}</p>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{ui.course.presText}</p>
                <Link to={regTo} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-white py-4 text-sm font-medium text-[#111B27] transition-transform hover:scale-[1.02]">{ui.course.presCta}<ArrowRight size={15} aria-hidden="true" /></Link>
                <Link to="/formations/bouquets?plan=equipe#equipe" className="mt-3 flex items-center justify-center gap-2 text-sm text-white/70 hover:text-white"><Users2 size={14} aria-hidden="true" />{ui.inPerson.team}</Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {others.length > 0 && (
        <section className="bg-cream px-5 py-24 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-content">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Head kicker={ui.brand} title={ui.course.others} />
              <Link to="/formations#catalogue" className={`${x.show} inline-flex items-center gap-1.5 text-sm font-semibold text-coffee`}>{ui.course.back}<ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{others.map((co, i) => <li key={co.id}><CourseTile course={co} i={i} /></li>)}</ul>
          </div>
        </section>
      )}

      <div className="bg-cream pb-16"><InPersonPanel courseId={course.id > 0 ? course.id : null} /></div>
    </LearnFrame>
  );
}
