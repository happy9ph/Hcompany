"use client";
// /formations/:id/regarder/:lessonId : lecteur, refonte de décembre 2026. Logique reprise à l'identique de la page du
// port (CoursePlayer.jsx, inchangée) : lecteur YouTube, sauvegarde de progression locale + serveur toutes les 14 s,
// leçon terminée à 92 %, enchaînement automatique, leçons verrouillées. Seule la présentation change.
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Circle, Lock, Play } from "lucide-react";
import { Link, Navigate, useNavigate, useParams } from "@/port/router.jsx";
import YouTubePlayer from "@/port/components/learning/YouTubePlayer.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { useLearningUi } from "@/port/components/learning/Shared.jsx";
import { useCourse, formatDuration } from "@/port/data/courses.js";
import { useUser } from "@/port/context/Usercontext.jsx";
import { api } from "@/port/lib/api.js";
import { getLocalProgress, mergeServerProgress, setLocalProgress } from "@/port/lib/learningProgress.js";
import { LearnFrame, Photo, l, useLearnCopy, x } from "./LearnKit.jsx";

export default function PlayerView() {
  const { id, lessonId } = useParams();
  const navigate = useNavigate();
  const ui = useLearningUi();
  const c = useLearnCopy();
  const { status, course } = useCourse(id);
  const { withAuth, isAuthenticated } = useUser();
  const [progress, setProgress] = useState(getLocalProgress);
  const lastSent = useRef(0);

  const lessons = course?.lessons || [];
  const index = Math.max(0, lessons.findIndex((ls) => String(ls.id) === String(lessonId)));
  const lesson = lessons[index];
  usePageMeta(lesson ? { title: `${lesson.title} · ${course.title}`, description: course.text } : null);

  useEffect(() => {
    if (!isAuthenticated || !course || course.id < 0) return;
    withAuth((token) => api.learning.myProgress(token, course.id))
      .then((rows) => setProgress({ ...mergeServerProgress(rows) }))
      .catch(() => {});
  }, [isAuthenticated, course, withAuth]);

  const save = useCallback(
    (ls, patch) => {
      setProgress({ ...setLocalProgress(ls.id, patch) });
      if (isAuthenticated) {
        withAuth((token) => api.learning.saveProgress(token, ls.id, { completed: !!patch.done, position_seconds: patch.t ?? 0 })).catch(() => {});
      }
    },
    [isAuthenticated, withAuth]
  );

  const go = (ls) => navigate(`/formations/${course.id}/regarder/${ls.id}`);
  const next = lessons[index + 1];
  const prev = lessons[index - 1];
  const allDone = lessons.length > 0 && lessons.filter((ls) => !ls.locked).every((ls) => progress[ls.id]?.done);

  const onEnded = () => {
    if (!lesson) return;
    save(lesson, { done: true, t: 0 });
    if (next) go(next);
  };

  const onProgress = (t, total) => {
    if (!lesson || lesson.locked || Date.now() - lastSent.current < 14000) return;
    lastSent.current = Date.now();
    // une vidéo vue à plus de 92 % compte comme terminée
    save(lesson, { done: total > 0 && t / total > 0.92, t });
  };

  if (status === "loading") {
    return (
      <LearnFrame links={[]} cta={ui.player.bandCta} ctaTo="/formations/inscription" revealKey="loading">
        <div className="mx-auto max-w-[84rem] px-5 pb-24 pt-28 sm:px-6"><div className="aspect-video animate-pulse rounded-[2rem] bg-surface ring-1 ring-line" /></div>
      </LearnFrame>
    );
  }
  if (status === "missing" || (course && lessons.length === 0)) return <Navigate to={course ? `/formations/${course.id}` : "/formations"} replace />;
  if (!course || !lesson) return <Navigate to="/formations" replace />;

  const done = progress[lesson.id]?.done;
  const startAt = progress[lesson.id]?.done ? 0 : progress[lesson.id]?.t || 0;
  const doneCount = lessons.filter((ls) => progress[ls.id]?.done).length;
  const regTo = `/formations/inscription?cours=${course.id > 0 ? course.id : ""}`;

  return (
    <LearnFrame links={[]} cta={ui.player.bandCta} ctaTo={regTo} backTo={`/formations/${course.id}`} backLabel={ui.player.back} revealKey={lesson.id}>
      <section className="relative px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
        <span aria-hidden="true" className={`${x.heroGlow} pointer-events-none absolute inset-x-0 top-0 h-[30rem]`} />
        <div className="relative mx-auto max-w-[84rem]">
          <nav aria-label="Fil d'Ariane" className="flex min-w-0 items-center gap-1.5 text-sm text-ink-faint">
            <Link to="/formations" className="shrink-0 hover:text-ink">{ui.brand}</Link><ChevronRight size={14} aria-hidden="true" className="shrink-0" />
            <Link to={`/formations/${course.id}`} className="truncate hover:text-ink">{course.title}</Link>
          </nav>

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.75fr_1fr] lg:gap-8">
            <div className="min-w-0">
              <div className="overflow-hidden rounded-[1.6rem] bg-[#0B1119] shadow-[0_50px_100px_-50px_rgba(17,27,39,0.7)] ring-1 ring-line">
                {lesson.locked ? (
                  <div className={`${l.night} flex aspect-video flex-col items-center justify-center gap-4 px-6 text-center`}>
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15"><Lock size={24} aria-hidden="true" /></span>
                    <p className="max-w-md font-display text-xl sm:text-2xl">{ui.locked.title}</p>
                    <p className="hidden max-w-md text-sm leading-relaxed text-white/70 sm:block">{ui.locked.text}</p>
                    <div className="flex flex-wrap justify-center gap-3">
                      <Link to="/formations/bouquets" className="rounded-full bg-white px-6 py-3 text-sm font-medium text-[#111B27] transition-transform hover:scale-[1.03]">{ui.locked.cta}</Link>
                      {!isAuthenticated && <Link to="/connexion" state={{ redirectTo: `/formations/${course.id}/regarder/${lesson.id}` }} className="rounded-full px-6 py-3 text-sm ring-1 ring-white/25 transition-colors hover:bg-white/10">{ui.locked.signin}</Link>}
                    </div>
                  </div>
                ) : (
                  <YouTubePlayer key={lesson.youtube_id} videoId={lesson.youtube_id} startAt={startAt} onEnded={onEnded} onProgress={onProgress} labels={{ openYoutube: ui.player.openYoutube }} />
                )}
              </div>

              <div className="mt-7 flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-coffee">{ui.player.lessonOf(index + 1, lessons.length)}</p>
                  <h1 className="mt-2 font-display text-3xl leading-tight text-ink sm:text-4xl">{lesson.title}</h1>
                </div>
                <button type="button" disabled={lesson.locked} onClick={() => save(lesson, { done: !done, t: 0 })}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-colors disabled:opacity-40 ${done ? "bg-coffee text-on-coffee" : "bg-surface text-ink ring-1 ring-line hover:ring-coffee/40"}`}>
                  {done ? <CheckCircle2 size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}{done ? ui.player.doneLabel : ui.player.markDone}
                </button>
              </div>
              {lesson.description && <p className="mt-5 max-w-3xl whitespace-pre-line leading-relaxed text-ink-soft line-clamp-6">{lesson.description}</p>}
              <div className="mt-7 flex items-center gap-3">
                <button type="button" disabled={!prev} onClick={() => prev && go(prev)} className="inline-flex items-center gap-1.5 rounded-full bg-surface px-5 py-3 text-sm font-medium text-ink ring-1 ring-line transition-colors hover:ring-coffee/40 disabled:opacity-40"><ChevronLeft size={16} aria-hidden="true" />{ui.player.prev}</button>
                <button type="button" disabled={!next} onClick={() => next && go(next)} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark disabled:opacity-40">{ui.player.next}<ChevronRight size={16} aria-hidden="true" /></button>
              </div>
            </div>

            <aside className="overflow-hidden rounded-[1.6rem] bg-surface ring-1 ring-line lg:sticky lg:top-24">
              <div className="border-b border-line px-6 py-5">
                <p className="flex items-center justify-between text-sm"><span className="font-semibold text-ink">{ui.player.playlist}</span><span className="tabular-nums text-ink-faint">{c.lessonsDone(doneCount, lessons.length)}</span></p>
                <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-latte-soft"><span className="block h-full rounded-full bg-coffee transition-all duration-700" style={{ width: `${lessons.length ? Math.max(4, (doneCount / lessons.length) * 100) : 0}%` }} /></span>
              </div>
              <ol className={`${l.thinScroll} max-h-[58vh] overflow-y-auto p-2`}>
                {lessons.map((ls, i) => {
                  const active = ls.id === lesson.id;
                  const isDone = progress[ls.id]?.done;
                  return (
                    <li key={ls.id}>
                      <Link to={`/formations/${course.id}/regarder/${ls.id}`} replace aria-current={active ? "true" : undefined}
                        className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition-colors ${active ? "bg-latte-soft" : "hover:bg-cream"}`}>
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[0.72rem] font-semibold ${isDone ? "bg-coffee text-on-coffee" : active ? "bg-ink text-cream" : "bg-cream text-coffee ring-1 ring-line"}`}>
                          {ls.locked ? <Lock size={12} aria-hidden="true" /> : isDone ? <CheckCircle2 size={14} aria-hidden="true" /> : active ? <Play size={11} fill="currentColor" aria-hidden="true" /> : i + 1}
                        </span>
                        <span className={`flex-1 leading-snug ${active ? "font-semibold text-ink" : "text-ink-soft"}`}>{ls.title}</span>
                        {ls.duration_seconds ? <span className="text-[0.72rem] tabular-nums text-ink-faint">{formatDuration(ls.duration_seconds)}</span> : null}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </aside>
          </div>

          <div className={`${l.night} relative mt-16 grid overflow-hidden rounded-[2rem] sm:grid-cols-[1.3fr_0.7fr]`}>
            <div className="relative z-10 p-8 sm:p-12">
              <p className="font-display text-3xl">{allDone ? ui.player.finished : ui.player.bandTitle}</p>
              <p className="mt-3 max-w-xl leading-relaxed text-white/70">{allDone ? ui.player.finishedText : ui.player.bandText}</p>
              <Link to={regTo} className="group mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-sm font-medium text-[#111B27] transition-transform hover:scale-[1.02]">{ui.player.bandCta}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></Link>
            </div>
            <div className="relative hidden sm:block"><Photo k={allDone ? "graduates" : "classroom"} className={`${l.photoFadeL} absolute inset-0 h-full w-full`} /></div>
          </div>
        </div>
      </section>
    </LearnFrame>
  );
}
