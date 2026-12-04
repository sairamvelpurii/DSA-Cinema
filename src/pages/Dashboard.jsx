import React from 'react';
import {
  Play,
  CheckCircle2,
  RotateCcw,
  Flame,
  AlertTriangle,
  Film,
  ChevronRight,
  BookOpen,
} from 'lucide-react';

export default function Dashboard({
  analytics,
  problems,
  categories,
  onOpenProblem,
  onNavigate,
}) {
  const total = analytics?.totalProblems || problems.length || 250;
  const completed = analytics?.completed || 0;
  const mastered = analytics?.mastered || 0;
  const inProgress = analytics?.inProgress || 0;
  const needsRevision = analytics?.needsRevision || 0;
  const notStarted = analytics?.notStarted ?? total;
  const pct = analytics?.completionPercentage || 0;
  const streak = analytics?.studyStreakDays || 0;

  const nextProblem =
    problems.find((p) => p.verificationStatus === 'verified') || problems[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0D1526] via-[#090E18] to-[#111827] p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-xs font-mono text-amber-300">
              <Film className="w-3.5 h-3.5" />
              NEETCODE {total} · TELUGU CINEMA MEMORY SYSTEM · MONGODB PERSISTENT
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-white">
              Your Personal{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-amber-300">
                DSA University
              </span>
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              CINEMATIC SCENE → UNDERSTAND SITUATION → IDENTIFY CLUE → RECOGNIZE PATTERN → DATA STRUCTURE → PSEUDOCODE → PYTHON → SOLVE INDEPENDENTLY.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            {nextProblem && (
              <button
                type="button"
                onClick={() => onOpenProblem(nextProblem.slug, 'learn')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm shadow-glow-teal"
              >
                <Play className="w-4 h-4 fill-current" />
                Start #{nextProblem.order}: {nextProblem.title}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('curriculum')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-medium"
            >
              Browse All 250
            </button>
          </div>
        </div>
      </section>

      {/* Real MongoDB KPI Grid */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {[
          { label: 'Total Official', val: total, sub: `${analytics?.verifiedLessons || 0} verified lessons`, color: 'text-white' },
          { label: 'Completed', val: completed, sub: `${pct}% overall`, color: 'text-teal-300' },
          { label: 'Mastered', val: mastered, sub: 'Independent recall', color: 'text-amber-300' },
          { label: 'In Progress', val: inProgress, sub: 'Currently learning', color: 'text-sky-300' },
          { label: 'Needs Revision', val: needsRevision, sub: `${analytics?.dueRevisionsCount || 0} due now`, color: 'text-rose-300' },
          { label: 'Study Streak', val: `${streak}d`, sub: `Not started: ${notStarted}`, color: 'text-emerald-300' },
        ].map((kpi) => (
          <div key={kpi.label} className="cinema-card rounded-xl p-4 space-y-1">
            <div className="text-[11px] font-mono uppercase text-slate-400">{kpi.label}</div>
            <div className={`text-2xl font-display font-bold ${kpi.color}`}>{kpi.val}</div>
            <div className="text-[11px] text-slate-400">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {/* Category Progress + Weakest Patterns + Revisions */}
      <section className="grid lg:grid-cols-3 gap-6">
        {/* Category Progress (2 cols) */}
        <div className="lg:col-span-2 cinema-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-display font-bold text-white">18 NeetCode Category Progress</h2>
            <button
              type="button"
              onClick={() => onNavigate('categories')}
              className="text-xs font-mono text-teal-400 hover:text-teal-300 inline-flex items-center gap-1"
            >
              Explore Categories <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {(analytics?.categoryProgress || []).map((cat) => {
              const catPct = cat.total ? Math.round((cat.completed / cat.total) * 100) : 0;
              return (
                <button
                  key={cat.category}
                  type="button"
                  onClick={() => onNavigate('curriculum', { category: cat.category })}
                  className="text-left p-3 rounded-xl bg-[#070A10] border border-slate-800 hover:border-teal-500/40 transition space-y-1.5"
                >
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-white truncate">{cat.category}</span>
                    <span className="font-mono text-teal-300">{cat.completed}/{cat.total}</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-teal-400" style={{ width: `${catPct}%` }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Weakest Patterns & Upcoming Revisions */}
        <div className="space-y-5">
          <div className="cinema-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-mono uppercase text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Weakest Patterns
            </h3>
            {analytics?.weakestPatterns?.length ? (
              <div className="space-y-2">
                {analytics.weakestPatterns.map((wp) => (
                  <div key={wp.pattern} className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-[#070A10] border border-slate-800">
                    <span className="text-slate-200">{wp.pattern}</span>
                    <span className="font-mono text-amber-300">{wp.avgScore}% avg</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                No pattern recall scores recorded yet. Complete Recall or Practice attempts to surface weak patterns.
              </p>
            )}
          </div>

          <div className="cinema-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-mono uppercase text-amber-300 flex items-center gap-2">
              <RotateCcw className="w-4 h-4" /> Upcoming Revisions
            </h3>
            {analytics?.upcomingRevisions?.length ? (
              <div className="space-y-2">
                {analytics.upcomingRevisions.slice(0, 5).map((r) => (
                  <button
                    key={r.problemId}
                    type="button"
                    onClick={() => onOpenProblem(r.problemId, 'revision')}
                    className="w-full text-left flex items-center justify-between text-xs p-2.5 rounded-lg bg-[#070A10] border border-slate-800 hover:border-amber-400/40"
                  >
                    <span className="text-white truncate pr-2">{r.title || r.problemId}</span>
                    <span className="font-mono text-teal-300 shrink-0">
                      {new Date(r.nextRevisionDate).toLocaleDateString()}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Study problems to activate 1d / 3d / 7d / 14d / 30d spaced repetition.</p>
            )}
          </div>
        </div>
      </section>

      {/* Recently Studied & Academies Quick Access */}
      <section className="grid md:grid-cols-2 gap-6">
        <div className="cinema-card rounded-2xl p-5 space-y-3">
          <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400" /> Recently Studied
          </h3>
          {analytics?.recentlyStudied?.length ? (
            <div className="space-y-2">
              {analytics.recentlyStudied.map((entry) => (
                <button
                  key={entry.problemId}
                  type="button"
                  onClick={() => onOpenProblem(entry.problemId, 'learn')}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-[#070A10] border border-slate-800 hover:border-teal-500/40 text-xs"
                >
                  <span className="font-medium text-white">{entry.title || entry.problemId}</span>
                  <span className="font-mono text-teal-300">{entry.status}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Open any NeetCode 250 lesson to begin tracking study activity in MongoDB.</p>
          )}
        </div>

        <div className="cinema-card rounded-2xl p-5 space-y-3">
          <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-teal-400" /> Core Academies
          </h3>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {[
              { id: 'data-structures', title: 'Data Structures Academy', sub: '20 Structures + Live Ops' },
              { id: 'sorting', title: 'Sorting Academy', sub: '10 Algos + Arena' },
              { id: 'patterns', title: 'Pattern DNA Library', sub: '26 Core Patterns' },
              { id: 'movies', title: 'Telugu Movie Universe', sub: '63 Approved Films' },
            ].map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate(card.id)}
                className="p-3 rounded-xl bg-[#070A10] border border-slate-800 hover:border-teal-400/50 text-left transition"
              >
                <div className="text-sm font-semibold text-white">{card.title}</div>
                <div className="text-[11px] font-mono text-teal-300 mt-0.5">{card.sub}</div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
