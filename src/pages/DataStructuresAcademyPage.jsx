import React, { useEffect, useState } from 'react';
import { Cpu, ArrowRight, Code2 } from 'lucide-react';
import DataStructureVisualizer from '../components/DataStructureVisualizer';
import RichText from '../components/RichText';

export default function DataStructuresAcademyPage({
  dataStructures,
  problems,
  initialSlug,
  onOpenProblem,
}) {
  const [selectedSlug, setSelectedSlug] = useState(
    initialSlug || dataStructures[0]?.slug || 'array'
  );

  useEffect(() => {
    if (initialSlug) setSelectedSlug(initialSlug);
  }, [initialSlug]);

  const active =
    dataStructures.find((d) => d.slug === selectedSlug) || dataStructures[0];

  if (!active) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <span className="text-xs font-mono uppercase text-teal-400">
          Foundational Memory & Operations
        </span>
        <h1 className="text-3xl font-display font-bold text-white mt-1">
          Data Structures Academy ({dataStructures.length} Structures)
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Understand how every data structure works in memory, interact with live operations, and connect directly to NeetCode problems.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-3 cinema-card rounded-2xl p-3 space-y-1 max-h-[760px] overflow-y-auto">
          {dataStructures.map((ds) => (
            <button
              key={ds.slug}
              type="button"
              onClick={() => setSelectedSlug(ds.slug)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-medium border transition flex items-center justify-between ${
                active.slug === ds.slug
                  ? 'bg-teal-500/15 border-teal-400 text-teal-200'
                  : 'bg-[#070A10] border-slate-800/70 text-slate-300 hover:border-slate-600'
              }`}
            >
              <span>
                {ds.order}. {ds.name}
              </span>
              <span className="text-[10px] font-mono text-slate-400">{ds.category}</span>
            </button>
          ))}
        </div>

        {/* Right 17-Point Detail */}
        <div className="lg:col-span-9 cinema-card rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div>
              <span className="text-xs font-mono text-amber-300 uppercase">
                {active.category} Structure
              </span>
              <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-teal-400" /> {active.name}
              </h2>
            </div>
            <span className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-teal-300">
              Space: {active.spaceComplexity}
            </span>
          </div>

          {/* 14. Interactive Visualization */}
          <div className="space-y-2">
            <h3 className="text-xs font-mono uppercase text-amber-300">
              Interactive Operation Simulator
            </h3>
            <DataStructureVisualizer key={active.slug} ds={active} />
          </div>

          {/* 1-4 Core Intuition */}
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4 space-y-2">
              <div className="text-xs font-mono uppercase text-teal-300">1. What It Is</div>
              <p className="text-slate-200"><RichText text={active.whatItIs} /></p>
              <div className="text-xs font-mono uppercase text-amber-300 pt-2">2. Why It Exists</div>
              <p className="text-slate-300"><RichText text={active.whyItExists} /></p>
            </div>
            <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4 space-y-2">
              <div className="text-xs font-mono uppercase text-teal-300">3. How It Works Internally</div>
              <p className="text-slate-200"><RichText text={active.howItWorksInternally} /></p>
              <div className="text-xs font-mono uppercase text-amber-300 pt-2">4. How Data Is Stored</div>
              <p className="text-slate-300"><RichText text={active.howDataIsStored} /></p>
            </div>
          </div>

          {/* 5-7 Operations & Complexities */}
          <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap justify-between gap-2">
              <h3 className="text-xs font-mono uppercase text-amber-300">
                5 & 6. Operations & Time Complexities
              </h3>
              <span className="text-xs font-mono text-teal-300">{active.timeComplexitySummary}</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {(active.mainOperations || []).map((op) => (
                <div key={op.operation} className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="text-white font-semibold"><RichText text={op.operation} /></span>
                    <span className="text-emerald-300">{op.timeComplexity}</span>
                  </div>
                  <p className="text-slate-400 mt-1"><RichText text={op.description} /></p>
                </div>
              ))}
            </div>
          </div>

          {/* 8-12 Pros / Cons / When to Use / Applications */}
          <div className="grid md:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="rounded-xl bg-emerald-950/20 border border-emerald-500/30 p-4 space-y-2">
              <div className="text-xs font-mono uppercase text-emerald-300">8. Advantages & 10. When to Use</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-200">
                {(active.advantages || []).map((x) => <li key={x}><RichText text={x} /></li>)}
                {(active.whenToUse || []).map((x) => <li key={x}><RichText text={x} /></li>)}
              </ul>
            </div>
            <div className="rounded-xl bg-rose-950/20 border border-rose-500/30 p-4 space-y-2">
              <div className="text-xs font-mono uppercase text-rose-300">9. Disadvantages & 11. When NOT to Use</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-200">
                {(active.disadvantages || []).map((x) => <li key={x}><RichText text={x} /></li>)}
                {(active.whenNotToUse || []).map((x) => <li key={x}><RichText text={x} /></li>)}
              </ul>
            </div>
          </div>

          {/* 13. Python Implementation */}
          <div className="rounded-xl bg-[#05080F] border border-slate-800 overflow-hidden">
            <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs font-mono text-teal-300 flex items-center gap-2">
              <Code2 className="w-3.5 h-3.5" /> 13. Python 3 Implementation
            </div>
            <pre className="p-4 text-xs sm:text-sm font-mono text-teal-100 overflow-x-auto">
              {active.pythonImplementation}
            </pre>
          </div>

          {/* 15 & 16 Example & Common Mistakes */}
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4">
              <div className="text-xs font-mono uppercase text-teal-300 mb-1">15. Key Example</div>
              <p className="text-slate-200"><RichText text={active.exampleWalkthrough} /></p>
              <div className="text-xs font-mono uppercase text-amber-300 mt-3 mb-1">12. Common Interview Uses</div>
              <p className="text-xs text-slate-300">{(active.commonInterviewApplications || []).join(' · ')}</p>
            </div>
            <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4">
              <div className="text-xs font-mono uppercase text-rose-300 mb-1">16. Common Mistakes</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-300">
                {(active.commonMistakes || []).map((m) => <li key={m}><RichText text={m} /></li>)}
              </ul>
            </div>
          </div>

          {/* 17. Relevant NeetCode Questions */}
          <div className="pt-2 border-t border-slate-800 space-y-2">
            <div className="text-xs font-mono uppercase text-amber-300">17. Relevant NeetCode Problems</div>
            <div className="flex flex-wrap gap-2">
              {(active.relevantNeetCodeSlugs || []).map((slug) => {
                const match = problems.find((p) => p.slug === slug || p.problemId === slug);
                if (!match) return null;
                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => onOpenProblem(match.slug, 'learn')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/40 text-xs text-teal-200"
                  >
                    #{match.order} {match.title} <ArrowRight className="w-3 h-3" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
