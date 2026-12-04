import React, { useState } from 'react';
import { Brain, Terminal, RotateCcw, Shuffle, Eye, EyeOff, Clock, CheckCircle2 } from 'lucide-react';

export function PracticeArenaPage({ problems, onOpenProblem }) {
  const [catFilter, setCatFilter] = useState('All');
  const [search, setSearch] = useState('');
  const categories = ['All', ...new Set(problems.map((p) => p.category))];

  const filtered = problems.filter((p) => {
    if (catFilter !== 'All' && p.category !== catFilter) return false;
    if (search.trim() && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <span className="text-xs font-mono uppercase text-teal-400">Practice Arena // No Movie Hints</span>
        <h1 className="text-3xl font-display font-bold text-white mt-1">Independent Problem Solving</h1>
        <p className="text-sm text-slate-400 mt-1">
          Original problem titles, links, and concise summaries without movie references or pattern spoilers.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search problem..."
          className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-xs text-white w-64"
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-xs text-white"
        >
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((p) => (
          <div key={p.problemId} className="cinema-card rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-slate-400">#{p.order} · {p.category} · {p.difficulty}</div>
              <h2 className="text-lg font-display font-bold text-white mt-1">{p.title}</h2>
              <p className="text-xs text-slate-300 mt-2 line-clamp-3">{p.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenProblem(p.slug, 'practice')}
              className="w-full py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5"
            >
              <Terminal className="w-3.5 h-3.5" /> Solve Independently
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RecallCenterPage({ problems, onOpenProblem }) {
  const [catFilter, setCatFilter] = useState('All');
  const categories = ['All', ...new Set(problems.map((p) => p.category))];
  const filtered = problems.filter((p) => catFilter === 'All' || p.category === catFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase text-amber-400">Recall Mode // Scene Memory Triggers</span>
          <h1 className="text-3xl font-display font-bold text-white mt-1">Scene-to-Pattern Recall Center</h1>
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-xs text-white"
        >
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((p) => (
          <div key={p.problemId} className="cinema-card rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-amber-300">{p.movieReference || 'Original Scenario'}</div>
              <h2 className="text-base font-display font-bold text-white mt-1">
                {p.story?.sceneIdentification || p.title}
              </h2>
              <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                {p.checkpoints?.shortScenePrompt || p.story?.opening}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenProblem(p.slug, 'recall')}
              className="w-full py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5"
            >
              <Brain className="w-3.5 h-3.5" /> Test Recall
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RevisionCenterPage({ revisions, progressMap, problems, onRateRevision, onOpenProblem }) {
  const now = Date.now();
  const sorted = [...revisions].sort((a, b) => {
    const aForgotten = (progressMap[a.problemId]?.status === 'Needs Revision' ? 1 : 0);
    const bForgotten = (progressMap[b.problemId]?.status === 'Needs Revision' ? 1 : 0);
    if (aForgotten !== bForgotten) return bForgotten - aForgotten;
    return new Date(a.nextRevisionDate) - new Date(b.nextRevisionDate);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <span className="text-xs font-mono uppercase text-rose-400">
          Spaced Repetition // 1d → 3d → 7d → 14d → 30d
        </span>
        <h1 className="text-3xl font-display font-bold text-white mt-1">Revision Center</h1>
        <p className="text-sm text-slate-400 mt-1">
          Forgotten and difficult problems are prioritized at the top of your queue.
        </p>
      </div>

      {sorted.length === 0 ? (
        <div className="cinema-card rounded-2xl p-10 text-center space-y-2">
          <Clock className="w-8 h-8 text-slate-500 mx-auto" />
          <div className="text-lg font-display font-bold text-white">No Scheduled Revisions Yet</div>
          <p className="text-sm text-slate-400">Open any lesson to start its 1-day spaced repetition timer in MongoDB.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {sorted.map((rev) => {
            const prog = progressMap[rev.problemId];
            const prob = problems.find((p) => p.problemId === rev.problemId);
            const due = new Date(rev.nextRevisionDate).getTime() <= now || prog?.status === 'Needs Revision';
            return (
              <div key={rev.problemId} className="cinema-card rounded-2xl p-5 space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="text-xs font-mono text-slate-400">
                      Interval: {rev.intervalDays}d · Reviews: {rev.reviewCount} · Status: {prog?.status || 'Learning'}
                    </div>
                    <h2 className="text-lg font-display font-bold text-white">{rev.title || prob?.title}</h2>
                    {prob?.story?.memoryTrigger && (
                      <p className="text-xs text-amber-300 mt-1">{prob.story.memoryTrigger}</p>
                    )}
                  </div>
                  {due && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-rose-500/20 border border-rose-500/40 text-rose-300">
                      PRIORITY
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => onRateRevision(rev.problemId, 'easy')}
                    className="py-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-xs font-semibold text-emerald-300"
                  >
                    Easy
                  </button>
                  <button
                    type="button"
                    onClick={() => onRateRevision(rev.problemId, 'difficult')}
                    className="py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-semibold text-amber-300"
                  >
                    Difficult
                  </button>
                  <button
                    type="button"
                    onClick={() => onRateRevision(rev.problemId, 'forgot')}
                    className="py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-xs font-semibold text-rose-300"
                  >
                    Forgot
                  </button>
                </div>

                {prob && (
                  <button
                    type="button"
                    onClick={() => onOpenProblem(prob.slug, 'learn')}
                    className="w-full py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-teal-300 hover:border-teal-400"
                  >
                    Review Full Lesson →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function InterviewPage({ problems, onSaveInterview }) {
  const [drawIdx, setDrawIdx] = useState(() => Math.floor(Math.random() * problems.length));
  const [loadingDraw, setLoadingDraw] = useState(false);
  const [fullProblem, setFullProblem] = useState(null);

  const [understanding, setUnderstanding] = useState('');
  const [patternGuess, setPatternGuess] = useState('');
  const [dsGuess, setDsGuess] = useState('');
  const [approach, setApproach] = useState('');
  const [complexity, setComplexity] = useState('');
  const [code, setCode] = useState('class Solution:\n    def solve(self):\n        pass');
  const [result, setResult] = useState(null);
  const [revealRef, setRevealRef] = useState(false);

  const baseProb = problems[drawIdx] || problems[0];

  const loadFullAndReset = async (nextIdx) => {
    setDrawIdx(nextIdx);
    setUnderstanding('');
    setPatternGuess('');
    setDsGuess('');
    setApproach('');
    setComplexity('');
    setResult(null);
    setRevealRef(false);
    setLoadingDraw(true);
    try {
      const { api } = await import('../services/api');
      const full = await api.getProblem(problems[nextIdx].slug);
      setFullProblem(full);
      setCode(full.starterPython || full.optimizedPython || '');
    } finally {
      setLoadingDraw(false);
    }
  };

  React.useEffect(() => {
    if (baseProb) {
      loadFullAndReset(drawIdx);
    }
  }, []);

  const target = fullProblem || baseProb;

  const submitInterview = () => {
    const uOk = understanding.trim().length >= 15;
    const pOk = patternGuess.trim().toLowerCase().includes((target.pattern || '').toLowerCase().split(' ')[0]);
    const aOk = approach.trim().length >= 20;
    const cOk =
      complexity.trim().toLowerCase().replace(/\s+/g, '') ===
      (target.complexity?.time || '').toLowerCase().replace(/\s+/g, '');
    const codeOk = code.trim().length > 35;

    const score = (uOk ? 20 : 0) + (pOk ? 25 : 0) + (aOk ? 20 : 0) + (cOk ? 15 : 0) + (codeOk ? 20 : 0);
    setResult({ score, uOk, pOk, aOk, cOk, codeOk });
    onSaveInterview({
      problemId: target.problemId,
      code,
      identifiedPattern: patternGuess,
      identifiedDataStructure: dsGuess,
      timeComplexityGuess: complexity,
      score,
      independentPatternMatch: Boolean(pOk && cOk),
      mode: 'interview',
      dimensions: { uOk, pOk, aOk, cOk, codeOk },
    });
  };

  if (!target) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-mono uppercase text-rose-400">
            Interview Mode // Strictly Blind (No Movie, Pattern, or DS Hints)
          </span>
          <h1 className="text-3xl font-display font-bold text-white mt-1">
            {target.title} <span className="text-sm font-mono text-slate-400">({target.difficulty})</span>
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={loadingDraw}
            onClick={() => loadFullAndReset(Math.floor(Math.random() * problems.length))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs"
          >
            <Shuffle className="w-3.5 h-3.5" /> Random Question
          </button>
          <button
            type="button"
            onClick={() => setRevealRef((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
          >
            {revealRef ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {revealRef ? 'Hide Reference' : 'Reveal Reference'}
          </button>
        </div>
      </div>

      <div className="cinema-card rounded-2xl p-6 space-y-5">
        <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4 space-y-2">
          <p className="text-slate-100">{target.summary}</p>
          {target.inputOutput && (
            <div className="text-xs font-mono text-teal-300">
              Input: {target.inputOutput.input} | Output: {target.inputOutput.output}
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <input
            type="text"
            value={understanding}
            onChange={(e) => setUnderstanding(e.target.value)}
            placeholder="1. Problem Understanding (goal + key constraint)"
            className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2.5 text-sm text-white"
          />
          <input
            type="text"
            value={patternGuess}
            onChange={(e) => setPatternGuess(e.target.value)}
            placeholder="2. Pattern Recognition (e.g. Two Pointers, Sliding Window, DP)"
            className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2.5 text-sm text-white"
          />
          <input
            type="text"
            value={dsGuess}
            onChange={(e) => setDsGuess(e.target.value)}
            placeholder="Data Structure Needed (e.g. Hash Map, Min-Heap, Stack)"
            className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2.5 text-sm text-white"
          />
          <input
            type="text"
            value={complexity}
            onChange={(e) => setComplexity(e.target.value)}
            placeholder="4. Optimal Time Complexity (e.g. O(n), O(V + E))"
            className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2.5 text-sm font-mono text-white"
          />
        </div>

        <input
          type="text"
          value={approach}
          onChange={(e) => setApproach(e.target.value)}
          placeholder="3. Approach & Invariant reasoning..."
          className="w-full rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2.5 text-sm text-white"
        />

        <textarea
          rows={9}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          className="w-full rounded-xl bg-[#05080F] border border-slate-700 p-4 font-mono text-sm text-teal-100"
        />

        <button
          type="button"
          onClick={submitInterview}
          className="px-6 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm inline-flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" /> Submit Interview Evaluation to MongoDB
        </button>

        {result && (
          <div className="rounded-xl bg-slate-900 border border-teal-500/40 p-4 text-xs font-mono space-y-1">
            <div className="text-base font-display font-bold text-white">Score: {result.score}%</div>
            <div className={result.uOk ? 'text-emerald-300' : 'text-rose-300'}>Understanding: {result.uOk ? 'PASS' : 'NEEDS DETAIL'}</div>
            <div className={result.pOk ? 'text-emerald-300' : 'text-rose-300'}>Pattern: {result.pOk ? 'PASS' : `Target: ${target.pattern}`}</div>
            <div className={result.aOk ? 'text-emerald-300' : 'text-rose-300'}>Approach: {result.aOk ? 'PASS' : 'NEEDS DETAIL'}</div>
            <div className={result.cOk ? 'text-emerald-300' : 'text-rose-300'}>Complexity: {result.cOk ? 'PASS' : `Target: ${target.complexity?.time}`}</div>
            <div className={result.codeOk ? 'text-emerald-300' : 'text-rose-300'}>Python Code: {result.codeOk ? 'PASS' : 'INCOMPLETE'}</div>
          </div>
        )}

        {revealRef && (
          <div className="rounded-xl bg-[#05080F] border border-amber-500/40 p-4 space-y-2">
            <div className="text-xs font-mono text-amber-300">
              {target.pattern} · {target.complexity?.time} / {target.complexity?.space}
            </div>
            <pre className="text-xs font-mono text-teal-100 overflow-x-auto">{target.optimizedPython}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
