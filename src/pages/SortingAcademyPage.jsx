import React, { useState } from 'react';
import { ArrowUpDown, Code2 } from 'lucide-react';
import SortingVisualizer from '../components/SortingVisualizer';
import RichText from '../components/RichText';

export default function SortingAcademyPage({ sortingAlgorithms }) {
  const [selectedSlug, setSelectedSlug] = useState(
    sortingAlgorithms[0]?.slug || 'bubble-sort'
  );

  const active =
    sortingAlgorithms.find((s) => s.slug === selectedSlug) || sortingAlgorithms[0];

  if (!active) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <span className="text-xs font-mono uppercase text-amber-400">Sorting Foundations</span>
        <h1 className="text-3xl font-display font-bold text-white mt-1">
          Sorting Algorithms Academy ({sortingAlgorithms.length} Algorithms)
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Interactive bar visualizations, comparisons/swaps/writes telemetry, pseudocode, Python implementations, and the Comparison Arena.
        </p>
      </div>

      {/* Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {sortingAlgorithms.map((algo) => (
          <button
            key={algo.slug}
            type="button"
            onClick={() => setSelectedSlug(algo.slug)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              active.slug === algo.slug
                ? 'bg-teal-500 text-slate-950 border-teal-400 font-semibold'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
            }`}
          >
            {algo.order}. {algo.name}
          </button>
        ))}
      </div>

      <SortingVisualizer
        algorithms={sortingAlgorithms}
        selectedSlug={active.slug}
        onSelectSlug={setSelectedSlug}
      />

      {/* Complete Lesson Specs */}
      <div className="cinema-card rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
            <ArrowUpDown className="w-5 h-5 text-teal-400" /> {active.name}
          </h2>
          <div className="flex flex-wrap gap-2 text-xs font-mono">
            <span className={`px-2.5 py-1 rounded border ${active.isStable ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' : 'bg-rose-500/15 border-rose-500/40 text-rose-300'}`}>
              {active.isStable ? 'Stable' : 'Unstable'}
            </span>
            <span className={`px-2.5 py-1 rounded border ${active.isInPlace ? 'bg-teal-500/15 border-teal-500/40 text-teal-300' : 'bg-amber-500/15 border-amber-500/40 text-amber-300'}`}>
              {active.isInPlace ? 'In-Place' : 'Out-of-Place'}
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-[#070A10] border border-slate-800">
            <div className="text-slate-400">Best Time</div>
            <div className="text-emerald-300 font-bold mt-1">{active.bestTimeComplexity}</div>
          </div>
          <div className="p-3 rounded-xl bg-[#070A10] border border-slate-800">
            <div className="text-slate-400">Average Time</div>
            <div className="text-teal-300 font-bold mt-1">{active.averageTimeComplexity}</div>
          </div>
          <div className="p-3 rounded-xl bg-[#070A10] border border-slate-800">
            <div className="text-slate-400">Worst Time</div>
            <div className="text-rose-300 font-bold mt-1">{active.worstTimeComplexity}</div>
          </div>
          <div className="p-3 rounded-xl bg-[#070A10] border border-slate-800">
            <div className="text-slate-400">Space Complexity</div>
            <div className="text-amber-300 font-bold mt-1">{active.spaceComplexity}</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4 space-y-2">
            <div className="text-xs font-mono uppercase text-amber-300">Intuitive Explanation</div>
            <p className="text-slate-200"><RichText text={active.intuitiveExplanation} /></p>
            <div className="text-xs font-mono uppercase text-teal-300 pt-2">How It Works</div>
            <p className="text-slate-300"><RichText text={active.howItWorks} /></p>
          </div>

          <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4">
            <div className="text-xs font-mono uppercase text-teal-300 mb-2">Step-by-Step Algorithm</div>
            <ol className="list-decimal pl-4 space-y-1.5 text-slate-200">
              {(active.stepByStepAlgorithm || []).map((step) => (
                <li key={step}><RichText text={step} /></li>
              ))}
            </ol>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#05080F] border border-slate-800 overflow-hidden">
            <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs font-mono text-amber-300">
              Language-Independent Pseudocode
            </div>
            <pre className="p-4 text-xs font-mono text-slate-200 overflow-x-auto">{active.pseudocode}</pre>
          </div>

          <div className="rounded-xl bg-[#05080F] border border-slate-800 overflow-hidden">
            <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs font-mono text-teal-300 flex items-center gap-2">
              <Code2 className="w-3.5 h-3.5" /> Python 3 Implementation
            </div>
            <pre className="p-4 text-xs font-mono text-teal-100 overflow-x-auto">{active.pythonImplementation}</pre>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 text-xs sm:text-sm">
          <div className="rounded-xl bg-emerald-950/20 border border-emerald-500/30 p-4">
            <div className="text-xs font-mono uppercase text-emerald-300 mb-1.5">Advantages</div>
            <ul className="list-disc pl-4 space-y-1 text-slate-200">
              {(active.advantages || []).map((a) => <li key={a}>{a}</li>)}
            </ul>
          </div>
          <div className="rounded-xl bg-rose-950/20 border border-rose-500/30 p-4">
            <div className="text-xs font-mono uppercase text-rose-300 mb-1.5">Disadvantages</div>
            <ul className="list-disc pl-4 space-y-1 text-slate-200">
              {(active.disadvantages || []).map((d) => <li key={d}>{d}</li>)}
            </ul>
          </div>
          <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4">
            <div className="text-xs font-mono uppercase text-amber-300 mb-1.5">Applications & Interview Questions</div>
            <ul className="list-disc pl-4 space-y-1 text-slate-300">
              {(active.practicalApplications || []).map((p) => <li key={p}>{p}</li>)}
              {(active.commonInterviewQuestions || []).map((q) => <li key={q} className="text-teal-200">{q}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
