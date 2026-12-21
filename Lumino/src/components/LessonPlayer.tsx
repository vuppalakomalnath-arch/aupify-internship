'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Code2, Award } from 'lucide-react';
import type { CourseRecord, LessonItem } from '@/lib/data/types';

export interface SafeQuizView {
  id: string;
  title: string;
  passScorePct: number;
  maxAttempts: number;
  questions: {
    id: string;
    prompt: string;
    options: { id: string; label: string }[];
  }[];
}

function renderInlineCode(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith('`') && part.endsWith('`') ? (
      <code
        key={idx}
        className="rounded-md border border-ink/15 bg-cream px-1.5 py-0.5 font-mono text-[13px] font-medium text-ink"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      <span key={idx}>{part}</span>
    ),
  );
}

export function LessonPlayer({
  course,
  activeLesson,
  completedLessonIds,
  enrolled,
  initialNote,
  quiz,
  challengeSlug,
}: {
  course: CourseRecord;
  activeLesson: LessonItem;
  completedLessonIds: string[];
  enrolled: boolean;
  initialNote: string;
  quiz: SafeQuizView | null;
  challengeSlug: string | null;
}) {
  const router = useRouter();
  const [completed, setCompleted] = useState<string[]>(completedLessonIds);
  const [note, setNote] = useState(initialNote);
  const [statusMsg, setStatusMsg] = useState('');
  const [noteMsg, setNoteMsg] = useState('');
  const [certId, setCertId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizResult, setQuizResult] = useState<{
    scorePct: number;
    passed: boolean;
    xpAwarded: number;
    feedback: { questionId: string; isCorrect: boolean; explanation: string }[];
  } | null>(null);

  const isDone = completed.includes(activeLesson.id);

  async function markComplete() {
    setStatusMsg('');
    const res = await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: course.id, lessonId: activeLesson.id }),
    });
    const data = (await res.json()) as {
      error?: string;
      xpAwarded?: number;
      certificateIssued?: string | null;
    };
    if (!res.ok) {
      setStatusMsg(data.error ?? 'Could not record completion.');
      return;
    }
    if (!completed.includes(activeLesson.id)) setCompleted([...completed, activeLesson.id]);
    setStatusMsg(
      data.xpAwarded && data.xpAwarded > 0
        ? `Lesson complete! +${data.xpAwarded} verified XP awarded.`
        : 'Lesson complete (XP already claimed).',
    );
    if (data.certificateIssued) setCertId(data.certificateIssued);
    router.refresh();
  }

  async function saveNote() {
    setNoteMsg('');
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: course.id, lessonId: activeLesson.id, content: note }),
    });
    setNoteMsg(res.ok ? 'Private note saved.' : 'Log in to save private notes.');
  }

  async function submitQuiz(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!quiz) return;
    const res = await fetch(`/api/quizzes/${quiz.id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers }),
    });
    const data = (await res.json()) as typeof quizResult & { error?: string };
    if (!res.ok) {
      setStatusMsg(data.error ?? 'Unable to grade quiz.');
      return;
    }
    setQuizResult(data);
    if (data.passed) await markComplete();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
      <aside className="lumio-card-calm h-fit p-4">
        <Link href={`/courses/${course.slug}`} className="font-display text-sm font-extrabold text-teal underline">
          ← {course.title}
        </Link>
        <div className="mt-4 space-y-4">
          {course.sections.map((sec) => (
            <div key={sec.id}>
              <p className="text-xs font-bold uppercase tracking-wide text-muted">{sec.title}</p>
              <ul className="mt-2 space-y-1">
                {sec.lessons.map((les) => {
                  const active = les.id === activeLesson.id;
                  const done = completed.includes(les.id);
                  return (
                    <li key={les.id}>
                      <Link
                        href={`/learn/${course.slug}?lesson=${les.id}`}
                        className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold ${
                          active ? 'bg-amber-soft text-ink' : 'text-muted hover:bg-cream hover:text-ink'
                        }`}
                      >
                        <span className="truncate">{les.title}</span>
                        {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal" aria-hidden="true" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      <article className="lumio-card-calm space-y-5 p-6 sm:p-8">
        <div>
          <span className="rounded-full border border-ink/20 bg-cream px-2.5 py-0.5 text-[11px] font-bold uppercase text-muted">
            {activeLesson.type} · {activeLesson.durationMinutes} min
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold">{activeLesson.title}</h1>
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-ink whitespace-pre-line">
          {activeLesson.contentMd.split('\n\n').map((para, i) => (
            <p key={i}>{renderInlineCode(para)}</p>
          ))}
        </div>

        {challengeSlug && (
          <div className="rounded-xl border-2 border-ink bg-teal-soft/50 p-4">
            <p className="inline-flex items-center gap-2 font-display text-base font-bold">
              <Code2 className="h-5 w-5 text-teal" aria-hidden="true" />
              Interactive Coding Challenge
            </p>
            <p className="mt-1 text-sm text-muted">
              Open this exercise inside the LUMIO Coding Playground.
            </p>
            <Link
              href={`/playground/${challengeSlug}`}
              className="lumio-btn mt-3 bg-teal px-4 py-2 text-xs text-white"
            >
              Open in Code Lab →
            </Link>
          </div>
        )}

        {quiz && (
          <form onSubmit={submitQuiz} className="space-y-4 rounded-xl border-2 border-ink bg-cream p-5">
            <div>
              <h2 className="font-display text-xl font-extrabold">{quiz.title}</h2>
              <p className="text-xs text-muted">
                Server-graded (pass score {quiz.passScorePct}%). Answer keys stay strictly on the
                server.
              </p>
            </div>
            {quiz.questions.map((q, idx) => (
              <fieldset key={q.id} className="space-y-2">
                <legend className="text-sm font-bold">
                  {idx + 1}. {q.prompt}
                </legend>
                {q.options.map((opt) => (
                  <label key={opt.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name={q.id}
                      required
                      checked={answers[q.id] === opt.id}
                      onChange={() => setAnswers({ ...answers, [q.id]: opt.id })}
                      className="accent-teal"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </fieldset>
            ))}
            <button type="submit" className="lumio-btn bg-coral px-5 py-2.5 text-sm text-ink">
              Submit Quiz for Grading
            </button>
            {quizResult && (
              <div className="space-y-2 rounded-xl border-2 border-ink bg-white p-4 text-sm">
                <p className="font-display text-lg font-extrabold">
                  Score: {quizResult.scorePct}% · {quizResult.passed ? 'Passed ✓' : 'Try again'}
                </p>
                {quizResult.feedback.map((f) => (
                  <p key={f.questionId} className="text-xs text-muted">
                    <strong className={f.isCorrect ? 'text-teal' : 'text-ink'}>
                      {f.isCorrect ? 'Correct:' : 'Review:'}
                    </strong>{' '}
                    {f.explanation}
                  </p>
                ))}
              </div>
            )}
          </form>
        )}

        <div className="flex flex-wrap items-center gap-3 border-t border-ink/10 pt-5">
          {enrolled || activeLesson.isPreview ? (
            <button
              type="button"
              onClick={markComplete}
              className="lumio-btn bg-teal px-5 py-2.5 text-sm text-white"
            >
              {isDone ? 'Completed ✓' : 'Mark Lesson Complete (+20 XP)'}
            </button>
          ) : (
            <Link href={`/courses/${course.slug}`} className="lumio-btn bg-coral px-5 py-2.5 text-sm text-ink">
              Enroll to unlock completion
            </Link>
          )}
          {statusMsg && (
            <span role="status" aria-live="polite" className="text-sm font-bold text-teal">
              {statusMsg}
            </span>
          )}
        </div>

        {certId && (
          <div className="rounded-xl border-2 border-ink bg-amber-soft p-4">
            <p className="inline-flex items-center gap-2 font-display text-lg font-extrabold">
              <Award className="h-5 w-5" aria-hidden="true" />
              Course Certificate Earned!
            </p>
            <Link href={`/verify/${certId}`} className="mt-1 block text-sm font-bold text-teal underline">
              View &amp; verify {certId} →
            </Link>
          </div>
        )}

        <div className="border-t border-ink/10 pt-5">
          <label htmlFor="lesson-note" className="block text-sm font-bold">
            Private Lesson Notes (only visible to you)
          </label>
          <textarea
            id="lesson-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Write a personal note or takeaway…"
            className="mt-2 w-full rounded-xl border-2 border-ink bg-white p-3 text-sm"
          />
          <div className="mt-2 flex items-center gap-3">
            <button type="button" onClick={saveNote} className="lumio-btn bg-white px-4 py-1.5 text-xs text-ink">
              Save note
            </button>
            {noteMsg && <span className="text-xs font-semibold text-teal">{noteMsg}</span>}
          </div>
        </div>
      </article>
    </div>
  );
}
