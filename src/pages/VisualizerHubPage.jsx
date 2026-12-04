import React, { useState } from 'react';
import { PlaySquare, Search } from 'lucide-react';
import AlgorithmVisualizer from '../components/AlgorithmVisualizer';

export default function VisualizerHubPage({ problems, defaultSpeedMs = 900 }) {
  const [search, setSearch] = useState('');
  const [selectedSlug, setSelectedSlug] = useState(problems[0]?.slug || 'reverse-string');

  const filtered = problems.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
  });

  const activeProblem =
    problems.find((p) => p.slug === selectedSlug) || problems[0];

  if (!activeProblem) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase text-teal-400 flex items-center gap-1.5">
            <PlaySquare className="w-4 h-4" /> Algorithm Visualizer Lab
          </span>
          <h1 className="text-3xl font-display font-bold text-white mt-1">
            Interactive Step-by-Step Simulator
          </h1>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter any of 250 problems..."
            className="w-full rounded-lg bg-[#070A10] border border-slate-700 pl-9 pr-3 py-2 text-xs text-white"
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 cinema-card rounded-2xl p-3 space-y-1 max-h-[650px] overflow-y-auto">
          {filtered.map((p) => (
            <button
              key={p.problemId}
              type="button"
              onClick={() => setSelectedSlug(p.slug)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs border transition ${
                activeProblem.slug === p.slug
                  ? 'bg-teal-500/15 border-teal-400 text-teal-200'
                  : 'bg-[#070A10] border-slate-800/70 text-slate-300 hover:border-slate-600'
              }`}
            >
              <div className="font-semibold truncate">#{p.order} {p.title}</div>
              <div className="text-[10px] font-mono text-slate-400">{p.category}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-9">
          <AlgorithmVisualizer problem={activeProblem} defaultSpeedMs={defaultSpeedMs} />
        </div>
      </div>
    </div>
  );
}
