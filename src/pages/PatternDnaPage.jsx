import React, { useEffect, useState } from 'react';
import { Dna, AlertTriangle, CheckCircle2, ArrowRight, Film, Code2 } from 'lucide-react';
import PatternVariationSvg from '../components/PatternVariationSvg';
import RichText from '../components/RichText';

export default function PatternDnaPage({ patterns, problems, initialSlug, onOpenProblem }) {
  const [selectedSlug, setSelectedSlug] = useState(
    initialSlug || patterns[0]?.slug || 'two-pointers'
  );

  useEffect(() => {
    if (initialSlug) setSelectedSlug(initialSlug);
  }, [initialSlug]);

  const active = patterns.find((p) => p.slug === selectedSlug) || patterns[0];
  if (!active) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-teal-400">
          <Dna className="w-4 h-4" />
          Pattern Transfer Learning Library
        </span>
        <h1 className="text-3xl font-display font-bold text-white mt-1">
          Algorithm Pattern DNA ({patterns.length} Patterns)
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Master reusable invariants, clues, counter-examples, variations, and Python templates across all core DSA patterns.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Sidebar List */}
        <div className="lg:col-span-3 cinema-card rounded-2xl p-3 space-y-1 max-h-[760px] overflow-y-auto">
          {patterns.map((pat) => (
            <button
              key={pat.slug}
              type="button"
              onClick={() => setSelectedSlug(pat.slug)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium border transition ${
                active.slug === pat.slug
                  ? 'bg-teal-500/15 border-teal-400 text-teal-200'
                  : 'bg-[#070A10] border-slate-800/70 text-slate-300 hover:border-slate-600'
              }`}
            >
              {pat.order}. {pat.name}
            </button>
          ))}
        </div>

        {/* Active Pattern Detail */}
        <div className="lg:col-span-9 cinema-card rounded-2xl p-6 space-y-6">
          <div className="space-y-2 border-b border-slate-800 pb-4">
            <h2 className="text-2xl font-display font-bold text-white">{active.name}</h2>
            <p className="text-sm text-teal-300">{active.tagline}</p>
            <p className="text-sm text-slate-200 leading-relaxed">
              <RichText text={active.coreIdea} />
            </p>
          </div>

          <div className="rounded-xl bg-teal-950/25 border border-teal-500/40 p-4 space-y-1">
            <div className="text-xs font-mono uppercase text-teal-300">Underlying Invariant</div>
            <p className="text-sm text-white"><RichText text={active.underlyingInvariant} /></p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4 space-y-2">
              <div className="text-xs font-mono uppercase text-amber-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> How to Recognize & Clues
              </div>
              <p className="text-slate-300"><RichText text={active.howToRecognize} /></p>
              <ul className="list-disc pl-4 space-y-1 text-slate-200">
                {(active.commonClues || []).map((c) => <li key={c}><RichText text={c} /></li>)}
              </ul>
              <div className="text-xs font-mono uppercase text-teal-300 pt-2">Required Conditions</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-300">
                {(active.requiredConditions || []).map((c) => <li key={c}><RichText text={c} /></li>)}
              </ul>
            </div>

            <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4 space-y-2">
              <div className="text-xs font-mono uppercase text-rose-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> When It Does NOT Work & Mistakes
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-200">
                {(active.whenItDoesNotWork || []).map((w) => <li key={w}><RichText text={w} /></li>)}
              </ul>
              <div className="text-xs font-mono uppercase text-amber-300 pt-2">Common Mistakes</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-300">
                {(active.commonMistakes || []).map((m) => <li key={m}><RichText text={m} /></li>)}
              </ul>
            </div>
          </div>

          {/* Brute Force vs Optimized Reasoning */}
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-rose-950/15 border border-rose-500/30 p-4">
              <div className="text-xs font-mono uppercase text-rose-300 mb-1">Brute-Force Alternative</div>
              <p className="text-slate-300"><RichText text={active.bruteForceAlternative} /></p>
            </div>
            <div className="rounded-xl bg-emerald-950/15 border border-emerald-500/30 p-4">
              <div className="text-xs font-mono uppercase text-emerald-300 mb-1">Optimized Reasoning</div>
              <p className="text-slate-200"><RichText text={active.optimizedReasoning} /></p>
            </div>
          </div>

          {/* Variations / Pattern DNA */}
          {active.variations?.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-mono uppercase text-amber-300">Pattern Variations & Telugu Movie DNA</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {active.variations.map((v) => (
                  <div key={v.id} className="rounded-xl bg-[#070A10] border border-slate-800 p-4 space-y-3">
                    <div className="font-display font-bold text-white">{v.name}</div>
                    <PatternVariationSvg visualKey={v.visualKey || 'opposite'} />
                    {v.cinematicScenario && (
                      <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 text-xs space-y-1">
                        <div className="font-mono text-amber-300 flex items-center gap-1">
                          <Film className="w-3 h-3" /> {v.cinematicScenario.movie} — {v.cinematicScenario.scene}
                        </div>
                        <p className="text-slate-200">{v.cinematicScenario.summary}</p>
                      </div>
                    )}
                    <p className="text-xs text-slate-300"><RichText text={v.reasoning} /></p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Example + Python Template */}
          <div className="grid md:grid-cols-2 gap-4">
            {active.interactiveExample && (
              <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4 space-y-2">
                <div className="text-xs font-mono uppercase text-amber-300">
                  Interactive Trace: {active.interactiveExample.title}
                </div>
                <div className="text-xs font-mono text-teal-300">{active.interactiveExample.input}</div>
                <ul className="space-y-1 text-xs font-mono text-slate-300">
                  {(active.interactiveExample.steps || []).map((st) => <li key={st}>→ {st}</li>)}
                </ul>
                <div className="text-xs font-mono text-emerald-300">Output: {active.interactiveExample.output}</div>
              </div>
            )}

            <div className="rounded-xl bg-[#05080F] border border-slate-800 overflow-hidden">
              <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs font-mono text-teal-300 flex items-center gap-2">
                <Code2 className="w-3.5 h-3.5" /> Reusable Python Template
              </div>
              <pre className="p-4 text-xs font-mono text-teal-100 overflow-x-auto">{active.pythonTemplate}</pre>
            </div>
          </div>

          {/* Related Problems */}
          <div className="pt-2 border-t border-slate-800 space-y-2">
            <div className="text-xs font-mono uppercase text-amber-300">Related NeetCode 250 Problems</div>
            <div className="flex flex-wrap gap-2">
              {(active.relatedProblemSlugs || []).map((slug) => {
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
