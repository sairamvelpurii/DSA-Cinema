import React, { useMemo, useState } from 'react';
import { Search, ExternalLink, CheckCircle2, Play, Terminal, Brain } from 'lucide-react';

const DIFF_STYLE = {
  Easy: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  Medium: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  Hard: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
};

export default function CurriculumPage({
  problems,
  categories,
  progressMap,
  initialCategory = 'All',
  onOpenProblem,
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [diffFilter, setDiffFilter] = useState('All');
  const [readinessFilter, setReadinessFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (diffFilter !== 'All' && p.difficulty !== diffFilter) return false;
      if (readinessFilter !== 'All' && p.verificationStatus !== readinessFilter) return false;
      if (q) {
        return (
          p.title.toLowerCase().includes(q) ||
          p.pattern.toLowerCase().includes(q) ||
          (p.movieReference || '').toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [problems, search, categoryFilter, diffFilter, readinessFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase text-teal-400">Official NeetCode 250 Registry</span>
          <h1 className="text-3xl font-display font-bold text-white mt-1">
            All {problems.length} Official Problems
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Honest content-readiness tracking across all 18 official categories stored in MongoDB.
          </p>
        </div>

        <div className="text-xs font-mono text-slate-300">
          Showing <strong className="text-teal-300">{filtered.length}</strong> / {problems.length}
        </div>
      </div>

      {/* Filters */}
      <div className="cinema-card rounded-2xl p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, movie, pattern..."
            className="w-full rounded-lg bg-[#070A10] border border-slate-700 pl-9 pr-3 py-2 text-xs text-white"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-xs text-white"
        >
          <option value="All">All 18 Categories ({problems.length})</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.title}>
              {c.title} ({c.officialCount})
            </option>
          ))}
        </select>

        <select
          value={diffFilter}
          onChange={(e) => setDiffFilter(e.target.value)}
          className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-xs text-white"
        >
          <option value="All">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <select
          value={readinessFilter}
          onChange={(e) => setReadinessFilter(e.target.value)}
          className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-xs text-white"
        >
          <option value="All">All Readiness States</option>
          <option value="verified">Lesson Verified</option>
          <option value="in_progress">In Progress</option>
          <option value="registered">Registered</option>
        </select>
      </div>

      {/* Curriculum Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#080C14]">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-900 border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
              <th className="py-3 px-4">#</th>
              <th className="py-3 px-4">Title</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Difficulty</th>
              <th className="py-3 px-4">Telugu Movie Anchor</th>
              <th className="py-3 px-4">Readiness</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {filtered.map((p) => {
              const prog = progressMap[p.problemId];
              const st = prog?.status || 'Not Started';
              const cr = p.contentReadiness || {};
              return (
                <tr key={p.problemId} className="hover:bg-slate-900/60 transition">
                  <td className="py-3 px-4 font-mono text-slate-400">{p.order}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{p.title}</div>
                    <a
                      href={p.originalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-mono text-teal-400 hover:underline inline-flex items-center gap-1"
                    >
                      LC #{p.leetcodeNumber || '?'} <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </td>
                  <td className="py-3 px-4 text-slate-300">{p.category}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] border ${DIFF_STYLE[p.difficulty]}`}>
                      {p.difficulty}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-amber-300 text-xs">
                    {p.movieReference || 'Original Scenario'}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                      <span className={cr.storyCompleted ? 'text-emerald-300' : 'text-slate-500'}>S</span>
                      <span className={cr.explanationCompleted ? 'text-emerald-300' : 'text-slate-500'}>E</span>
                      <span className={cr.pseudocodeCompleted ? 'text-emerald-300' : 'text-slate-500'}>Ps</span>
                      <span className={cr.pythonCompleted ? 'text-emerald-300' : 'text-slate-500'}>Py</span>
                      <span className={cr.visualizationCompleted ? 'text-emerald-300' : 'text-slate-500'}>V</span>
                      {cr.lessonVerified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 ml-1" />}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-300">{st}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenProblem(p.slug, 'learn')}
                        className="px-2.5 py-1 rounded bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs inline-flex items-center gap-1"
                      >
                        <Play className="w-3 h-3 fill-current" /> Learn
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenProblem(p.slug, 'recall')}
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-300"
                        title="Recall Mode"
                      >
                        <Brain className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenProblem(p.slug, 'practice')}
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                        title="Practice Mode"
                      >
                        <Terminal className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
