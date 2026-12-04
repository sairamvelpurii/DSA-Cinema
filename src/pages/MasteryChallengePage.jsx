import React, { useEffect, useState } from 'react';
import { Trophy, CheckCircle2, XCircle, RotateCcw, ShieldAlert } from 'lucide-react';
import RichText from '../components/RichText';

export default function MasteryChallengePage({
  categories,
  initialCategorySlug = 'two-pointers',
  savedResults,
  onSaveResult,
}) {
  const [selectedSlug, setSelectedSlug] = useState(initialCategorySlug);
  const [selected, setSelected] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialCategorySlug) setSelectedSlug(initialCategorySlug);
  }, [initialCategorySlug]);

  useEffect(() => {
    setSelected({});
    setSubmitted(false);
  }, [selectedSlug]);

  const activeCategory =
    categories.find((c) => c.slug === selectedSlug) || categories[0];
  const challenges = activeCategory?.masteryChallenges || [];

  const answeredCount = Object.keys(selected).length;
  const score = challenges.reduce(
    (acc, ch) => acc + (selected[ch.id] === ch.correctApproach ? 1 : 0),
    0
  );
  const pct = challenges.length ? Math.round((score / challenges.length) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="rounded-2xl border border-amber-500/40 bg-gradient-to-br from-amber-950/30 via-[#0A101B] to-slate-900 p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-xs font-mono text-amber-300">
            <Trophy className="w-3.5 h-3.5" />
            CATEGORY MASTERY CHALLENGE // UNLABELED TRANSFER TEST
          </span>
          <select
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-1.5 text-xs text-white"
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title} Mastery
              </option>
            ))}
          </select>
        </div>

        <h1 className="text-3xl font-display font-bold text-white">
          {activeCategory?.title} — Blind Pattern Transfer Test
        </h1>
        <p className="text-sm text-slate-300">
          Solve mixed problems and decoys with ZERO movie stories or pattern labels. Best MongoDB score:{' '}
          <strong className="text-teal-300">
            {savedResults?.[selectedSlug]?.bestScore ?? 'Not attempted'}
            {savedResults?.[selectedSlug]?.bestScore != null ? '%' : ''}
          </strong>
        </p>
      </div>

      <div className="space-y-4">
        {challenges.map((ch, idx) => {
          const picked = selected[ch.id];
          const isCorrect = picked === ch.correctApproach;
          return (
            <div key={ch.id} className="cinema-card rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-400">CHALLENGE {idx + 1} / {challenges.length}</span>
                {submitted && (
                  <span className={isCorrect ? 'text-emerald-300 inline-flex items-center gap-1' : 'text-rose-300 inline-flex items-center gap-1'}>
                    {isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                )}
              </div>
              <h2 className="text-lg font-display font-bold text-white">{ch.title}</h2>
              <p className="text-sm text-slate-200"><RichText text={ch.prompt} /></p>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {ch.options.map((opt) => {
                  let cls = 'bg-slate-900/70 border-slate-800 text-slate-300';
                  if (submitted) {
                    if (opt === ch.correctApproach) cls = 'bg-emerald-500/15 border-emerald-400 text-emerald-200';
                    else if (picked === opt) cls = 'bg-rose-500/15 border-rose-400 text-rose-200';
                  } else if (picked === opt) {
                    cls = 'bg-teal-500/20 border-teal-400 text-teal-200';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => setSelected((p) => ({ ...p, [ch.id]: opt }))}
                      className={`p-3 rounded-xl border text-left text-xs sm:text-sm transition ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <div className="rounded-xl bg-[#070A10] border border-slate-800 p-3.5 text-xs text-slate-200 flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span><RichText text={ch.explanation} /></span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {challenges.length > 0 && (
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 flex items-center justify-between">
          {!submitted ? (
            <>
              <span className="text-xs font-mono text-slate-300">Answered {answeredCount} / {challenges.length}</span>
              <button
                type="button"
                disabled={answeredCount < challenges.length}
                onClick={() => {
                  setSubmitted(true);
                  onSaveResult(selectedSlug, pct, selected);
                }}
                className="px-6 py-2.5 rounded-xl bg-amber-400 disabled:opacity-40 text-slate-950 font-semibold text-sm"
              >
                Submit Mastery Challenge
              </button>
            </>
          ) : (
            <>
              <div className="text-xl font-display font-bold text-white">
                Result: {score}/{challenges.length} ({pct}%)
              </div>
              <button
                type="button"
                onClick={() => { setSelected({}); setSubmitted(false); }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 text-sm text-white"
              >
                <RotateCcw className="w-4 h-4" /> Retake
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
