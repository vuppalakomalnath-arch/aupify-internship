'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Play, RotateCcw, Save, AlertTriangle } from 'lucide-react';
import type { CodingChallenge } from '@/lib/data/types';

export function ChallengeEditor({
  challenge,
  initialCode,
  isAuthenticated,
}: {
  challenge: CodingChallenge;
  initialCode: string;
  isAuthenticated: boolean;
}) {
  const [code, setCode] = useState(initialCode);
  const [previewDoc, setPreviewDoc] = useState(
    challenge.language === 'html_css' ? initialCode : '',
  );
  const [output, setOutput] = useState('');
  const [isError, setIsError] = useState(false);
  const [draftMsg, setDraftMsg] = useState('');
  const [running, setRunning] = useState(false);

  async function handleRun() {
    setIsError(false);
    if (challenge.language === 'html_css') {
      setPreviewDoc(code);
      setOutput('Rendered inside sandboxed iframe (sandbox="allow-scripts").');
      return;
    }

    setRunning(true);
    setOutput('');
    try {
      const res = await fetch('/api/code/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: challenge.language, code }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setIsError(true);
        setOutput(
          data.error ??
            'Isolated server-side code execution runner is unavailable in this environment.',
        );
        return;
      }
      setOutput(data.message ?? 'Done.');
    } finally {
      setRunning(false);
    }
  }

  async function saveDraft() {
    if (!isAuthenticated) {
      setDraftMsg('Log in to save drafts to your account.');
      return;
    }
    const res = await fetch('/api/code/execute', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId: challenge.id, code }),
    });
    setDraftMsg(res.ok ? 'Draft saved.' : 'Could not save draft.');
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/playground" className="text-xs font-bold text-teal underline">
            ← All Challenges
          </Link>
          <h1 className="mt-1 font-display text-3xl font-extrabold">{challenge.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">{challenge.instructionsMd}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setCode(challenge.starterCode);
              if (challenge.language === 'html_css') setPreviewDoc(challenge.starterCode);
            }}
            className="lumio-btn bg-white px-3.5 py-2 text-xs text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={saveDraft}
            className="lumio-btn bg-amber-soft px-3.5 py-2 text-xs text-ink"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="lumio-btn bg-coral px-4 py-2 text-xs text-ink"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            {running ? 'Checking…' : challenge.language === 'html_css' ? 'Run Preview' : 'Run'}
          </button>
        </div>
      </div>

      {draftMsg && (
        <p role="status" aria-live="polite" className="text-xs font-bold text-teal">
          {draftMsg}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="lumio-card-calm overflow-hidden">
          <label
            htmlFor="challenge-code"
            className="block border-b border-ink/10 bg-white px-4 py-2 text-xs font-bold uppercase text-muted"
          >
            {challenge.language === 'html_css' ? 'HTML & CSS Editor' : `${challenge.language} Editor`}
          </label>
          <textarea
            id="challenge-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="min-h-[340px] w-full resize-y bg-white p-4 font-mono text-sm leading-relaxed text-ink focus:outline-none"
          />
        </div>

        <div className="lumio-card-calm overflow-hidden">
          <div className="border-b border-ink/10 bg-white px-4 py-2 text-xs font-bold uppercase text-muted">
            {challenge.language === 'html_css'
              ? 'Live Sandboxed Preview (no same-origin)'
              : 'Execution Console'}
          </div>
          {challenge.language === 'html_css' ? (
            <iframe
              sandbox="allow-scripts"
              srcDoc={previewDoc}
              title="Sandboxed HTML and CSS preview"
              className="min-h-[340px] w-full border-0 bg-white"
            />
          ) : (
            <div className="space-y-4 p-5">
              <div className="rounded-xl border border-ink/15 bg-cream p-3 text-xs">
                <p className="font-bold text-ink">Example</p>
                <p className="mt-1 font-mono text-muted">Input: {challenge.exampleInput}</p>
                <p className="font-mono text-muted">Output: {challenge.exampleOutput}</p>
              </div>
              {output ? (
                <div
                  role="status"
                  className={`rounded-xl border-2 border-ink p-4 text-xs font-semibold ${
                    isError ? 'bg-amber-soft/70 text-ink' : 'bg-teal-soft text-ink'
                  }`}
                >
                  {isError && (
                    <AlertTriangle className="mb-1 inline-block h-4 w-4 mr-1" aria-hidden="true" />
                  )}
                  {output}
                </div>
              ) : (
                <p className="text-xs text-muted">
                  Click <strong>Run</strong> to invoke the configured execution runner. Arbitrary
                  learner code is never executed inside the Next.js web server.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
