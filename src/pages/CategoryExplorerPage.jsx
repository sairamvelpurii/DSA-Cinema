import React from 'react';
import { FolderKanban, ArrowRight, Trophy } from 'lucide-react';

export default function CategoryExplorerPage({
  categories,
  problems,
  progressMap,
  onSelectCategory,
  onOpenMastery,
  onOpenPattern,
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <span className="text-xs font-mono uppercase text-teal-400">Structured Roadmap</span>
        <h1 className="text-3xl font-display font-bold text-white mt-1">
          Category Explorer (All 18 NeetCode Categories)
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Every official category from Arrays & Hashing through Bit Manipulation, linked to its Pattern DNA and Mastery Challenge.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map((cat) => {
          const catProblems = problems.filter((p) => p.category === cat.title);
          const completed = catProblems.filter((p) => {
            const st = progressMap[p.problemId]?.status;
            return st === 'Completed' || st === 'Mastered';
          }).length;
          const mastered = catProblems.filter(
            (p) => progressMap[p.problemId]?.status === 'Mastered'
          ).length;
          const pct = catProblems.length ? Math.round((completed / catProblems.length) * 100) : 0;

          return (
            <div key={cat.slug} className="cinema-card cinema-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-amber-300 flex items-center gap-1.5">
                    <FolderKanban className="w-3.5 h-3.5" />
                    ACT {String(cat.order).padStart(2, '0')}
                  </span>
                  <span className="text-teal-300">{cat.officialCount} problems</span>
                </div>
                <h2 className="text-xl font-display font-bold text-white">{cat.title}</h2>
                <p className="text-xs text-slate-400">{cat.subtitle}</p>
                <p className="text-xs text-slate-300 leading-relaxed">{cat.description}</p>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>Completed: {completed}/{catProblems.length}</span>
                  <span className="text-amber-300">Mastered: {mastered}</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-teal-400" style={{ width: `${pct}%` }} />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.title)}
                    className="flex-1 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs inline-flex items-center justify-center gap-1"
                  >
                    Open {cat.officialCount} Problems <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  {cat.primaryPatternSlug && (
                    <button
                      type="button"
                      onClick={() => onOpenPattern(cat.primaryPatternSlug)}
                      className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-teal-300 hover:border-teal-400"
                    >
                      DNA
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenMastery(cat.slug)}
                    className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-amber-300 hover:border-amber-400"
                    title="Category Mastery Challenge"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
