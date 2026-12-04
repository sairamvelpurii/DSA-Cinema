import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Sliders,
  Lightbulb,
  AlertCircle,
} from 'lucide-react';
import {
  generateSteps,
  parseCustomInput,
  formatInputForBox,
} from '../engine/visualizerEngine';

const POINTER_COLOR = {
  teal: 'bg-teal-500/20 text-teal-300 border-teal-400/60',
  amber: 'bg-amber-500/20 text-amber-300 border-amber-400/60',
  emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60',
  rose: 'bg-rose-500/20 text-rose-300 border-rose-400/60',
};

export default function AlgorithmVisualizer({ problem, defaultSpeedMs = 900 }) {
  const vizConfig = problem.visualizationConfig || problem.visualizer || {
    engineKey: 'generic-trace',
    defaultInputLabel: 'Array Elements',
    presets: [{ name: 'Default Example', input: { nums: [2, 7, 11, 15] } }],
  };
  const presets = vizConfig.presets?.length
    ? vizConfig.presets
    : [{ name: 'Default Example', input: { nums: [2, 7, 11, 15] } }];

  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [activeInput, setActiveInput] = useState(presets[0]?.input || {});
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customText, setCustomText] = useState(
    formatInputForBox(vizConfig.engineKey, presets[0]?.input)
  );
  const [inputError, setInputError] = useState('');

  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(defaultSpeedMs);

  useEffect(() => {
    const first = presets[0]?.input || {};
    setSelectedPresetIdx(0);
    setActiveInput(first);
    setCustomText(formatInputForBox(vizConfig.engineKey, first));
    setInputError('');
    setStepIdx(0);
    setIsPlaying(false);
  }, [problem.problemId || problem.id]);

  const steps = useMemo(() => {
    return generateSteps(vizConfig.engineKey, activeInput);
  }, [vizConfig.engineKey, activeInput]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
    }, speedMs);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIdx, steps.length, speedMs]);

  const current = steps[stepIdx] || steps[0];

  const handlePresetChange = (idx) => {
    const nextInput = presets[idx].input;
    setSelectedPresetIdx(idx);
    setActiveInput(nextInput);
    setCustomText(formatInputForBox(vizConfig.engineKey, nextInput));
    setInputError('');
    setStepIdx(0);
    setIsPlaying(false);
  };

  const handleApplyCustom = (e) => {
    e.preventDefault();
    try {
      const parsed = parseCustomInput(vizConfig.engineKey, customText);
      setActiveInput(parsed);
      setInputError('');
      setStepIdx(0);
      setIsPlaying(false);
      setShowCustomInput(false);
    } catch (err) {
      setInputError(err.message || 'Invalid custom input format.');
    }
  };

  if (!current) {
    return (
      <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/50 text-slate-400">
        No visualization steps available for this configuration.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#0A101B] p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-teal-400">
            Interactive Algorithm Laboratory
          </span>
          <h3 className="text-lg font-display font-semibold text-white">
            {problem.title} — Step-by-Step Execution
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {presets.map((preset, idx) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => handlePresetChange(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                selectedPresetIdx === idx && !showCustomInput
                  ? 'bg-teal-500/20 border-teal-400/60 text-teal-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              {preset.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowCustomInput((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              showCustomInput
                ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                : 'bg-slate-900 border-slate-700 text-amber-300 hover:border-amber-500/50'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Change Input
          </button>
        </div>
      </div>

      {showCustomInput && (
        <form
          onSubmit={handleApplyCustom}
          className="rounded-xl bg-slate-900/90 border border-amber-500/30 p-4 space-y-2"
        >
          <label className="block text-xs font-mono text-amber-300">
            {vizConfig.defaultInputLabel || 'Custom Input'}
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              className="flex-1 rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-teal-400"
              placeholder="Enter custom test input..."
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm transition"
            >
              Apply Input
            </button>
          </div>
          {inputError && (
            <p className="text-xs text-rose-400 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              {inputError}
            </p>
          )}
        </form>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900/70 border border-slate-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-md text-xs font-mono font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">
            {current.decisionBadge}
          </span>
          <span className="text-xs font-mono text-slate-400">
            Step {stepIdx + 1} / {steps.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
          {Object.entries(current.metrics || {}).map(([k, v]) => (
            <div key={k} className="text-slate-300">
              <span className="text-slate-500">{k}: </span>
              <span className="text-teal-300 font-semibold">{String(v)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-[#070A10] border border-slate-800/90 p-4 sm:p-6 overflow-x-auto">
        {current.type === 'bars' ? (
          <BarVisualization step={current} />
        ) : current.type === 'dual-array' ? (
          <DualArrayVisualization step={current} />
        ) : (
          <SingleArrayVisualization step={current} />
        )}
      </div>

      <div className="rounded-xl bg-gradient-to-r from-teal-950/40 via-slate-900/80 to-slate-900/80 border border-teal-500/30 p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-teal-500/15 text-teal-300 shrink-0 mt-0.5">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-teal-300 mb-1">
              Why This Decision Happened
            </p>
            <p className="text-sm text-slate-100 leading-relaxed">{current.why}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(0);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:border-slate-500 text-xs font-medium transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((prev) => Math.max(0, prev - 1));
            }}
            disabled={stepIdx === 0}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:border-slate-500 disabled:opacity-40 text-xs font-medium transition"
          >
            <SkipBack className="w-3.5 h-3.5" />
            Previous
          </button>

          <button
            type="button"
            onClick={() => {
              if (stepIdx >= steps.length - 1) setStepIdx(0);
              setIsPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs transition"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : stepIdx >= steps.length - 1 ? 'Replay' : 'Play'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
            }}
            disabled={stepIdx >= steps.length - 1}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:border-slate-500 disabled:opacity-40 text-xs font-medium transition"
          >
            Next
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span>Speed:</span>
          {[
            { label: '0.5x', ms: 1600 },
            { label: '1x', ms: 900 },
            { label: '2x', ms: 450 },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setSpeedMs(opt.ms)}
              className={`px-2 py-1 rounded border ${
                speedMs === opt.ms
                  ? 'bg-teal-500/20 border-teal-400/50 text-teal-200'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SingleArrayVisualization({ step }) {
  const arr = step.array || [];
  const settled = new Set(step.highlights?.settled || []);
  const skipped = new Set(step.highlights?.skipped || []);
  const conflict = new Set(step.highlights?.conflict || []);
  const active = new Set(step.highlights?.active || []);

  const pointersAt = (idx) => (step.pointers || []).filter((p) => p.index === idx);

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 min-h-[120px] py-4">
      {arr.map((val, idx) => {
        const ptrs = pointersAt(idx);
        let boxClass = 'bg-slate-900 border-slate-700 text-slate-100';
        if (conflict.has(idx)) boxClass = 'bg-rose-500/20 border-rose-500 text-rose-200';
        else if (active.has(idx)) boxClass = 'bg-teal-500/20 border-teal-400 text-white shadow-glow-teal';
        else if (settled.has(idx)) boxClass = 'bg-emerald-500/15 border-emerald-500/60 text-emerald-200';
        else if (skipped.has(idx)) boxClass = 'bg-slate-900/40 border-slate-800 text-slate-500 opacity-55';

        return (
          <div key={`${idx}-${String(val)}`} className="flex flex-col items-center gap-1.5">
            <div className="h-6 flex items-center gap-1">
              {ptrs.map((p) => (
                <span
                  key={p.label}
                  className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-bold border ${
                    POINTER_COLOR[p.color] || POINTER_COLOR.teal
                  }`}
                >
                  {p.label}
                </span>
              ))}
            </div>
            <div
              className={`min-w-[44px] h-12 px-2.5 rounded-lg border-2 flex items-center justify-center font-mono text-sm font-bold transition-all ${boxClass}`}
            >
              {val === ' ' ? '␣' : String(val)}
            </div>
            <span className="text-[10px] font-mono text-slate-500">{idx}</span>
          </div>
        );
      })}
    </div>
  );
}

function DualArrayVisualization({ step }) {
  const renderRow = (arr, targetName, title, settledIndices = []) => {
    const settled = new Set(settledIndices);
    return (
      <div className="space-y-1.5">
        <p className="text-xs font-mono text-slate-400">{title}</p>
        <div className="flex flex-wrap items-center gap-2">
          {arr.map((val, idx) => {
            const ptrs = (step.pointers || []).filter(
              (p) => p.target === targetName && p.index === idx
            );
            const isSettled = settled.has(idx);
            return (
              <div key={`${targetName}-${idx}`} className="flex flex-col items-center gap-1">
                <div className="h-5 flex items-center gap-1">
                  {ptrs.map((p) => (
                    <span
                      key={p.label}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
                        POINTER_COLOR[p.color] || POINTER_COLOR.teal
                      }`}
                    >
                      {p.label}
                    </span>
                  ))}
                </div>
                <div
                  className={`min-w-[40px] h-10 px-2 rounded-lg border flex items-center justify-center font-mono text-sm font-semibold ${
                    isSettled
                      ? 'bg-emerald-500/15 border-emerald-500/60 text-emerald-200'
                      : 'bg-slate-900 border-slate-700 text-slate-100'
                  }`}
                >
                  {String(val)}
                </div>
                <span className="text-[10px] font-mono text-slate-500">{idx}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5 py-2">
      {renderRow(step.array || [], 'primary', 'Primary Stream / nums1', step.highlights?.primarySettled)}
      {renderRow(step.secondaryArray || [], 'secondary', 'Secondary Stream / nums2', step.highlights?.secondarySettled)}
      {step.outputArray && (
        <div className="pt-2 border-t border-slate-800">
          <p className="text-xs font-mono text-teal-300 mb-2">Merged Output Buffer</p>
          <div className="flex flex-wrap gap-1.5">
            {step.outputArray.length === 0 ? (
              <span className="text-xs font-mono text-slate-500">[ empty ]</span>
            ) : (
              step.outputArray.map((ch, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded bg-teal-500/15 border border-teal-500/40 font-mono text-sm text-teal-200 font-semibold"
                >
                  {ch}
                </span>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function BarVisualization({ step }) {
  const arr = step.array || [];
  const waterBars = step.waterBars || [];
  const maxVal = Math.max(1, ...arr, ...arr.map((h, i) => h + (waterBars[i] || 0)));
  const containerPair = step.highlights?.container || null;
  const containerH = step.highlights?.containerHeight || 0;

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-center gap-1.5 sm:gap-2.5 h-56 pt-8 pb-2">
        {arr.map((h, idx) => {
          const w = waterBars[idx] || 0;
          const ptrs = (step.pointers || []).filter((p) => p.index === idx);
          const barPct = (h / maxVal) * 100;
          const waterPct = (w / maxVal) * 100;
          const inContainer = containerPair && idx >= containerPair[0] && idx <= containerPair[1];
          const isWall = containerPair && (idx === containerPair[0] || idx === containerPair[1]);

          return (
            <div key={idx} className="flex-1 max-w-[44px] h-full flex flex-col justify-end items-center relative">
              {ptrs.length > 0 && (
                <div className="absolute -top-6 flex gap-0.5">
                  {ptrs.map((p) => (
                    <span
                      key={p.label}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
                        POINTER_COLOR[p.color] || POINTER_COLOR.teal
                      }`}
                    >
                      {p.label}
                    </span>
                  ))}
                </div>
              )}

              {inContainer && containerH > 0 && (
                <div
                  className="w-full bg-sky-500/20 border-t border-sky-400/60 absolute bottom-6 pointer-events-none"
                  style={{ height: `${(containerH / maxVal) * 148}px` }}
                />
              )}

              {w > 0 && (
                <div
                  className="w-full bg-sky-400/50 border-t border-sky-300 rounded-t-sm transition-all"
                  style={{ height: `${Math.max(4, waterPct * 1.48)}px` }}
                  title={`Trapped water: ${w}`}
                />
              )}

              <div
                className={`w-full rounded-t transition-all flex items-end justify-center pb-1 text-[10px] font-mono font-bold ${
                  isWall
                    ? 'bg-teal-400 text-slate-950'
                    : 'bg-slate-600/80 border border-slate-500/50 text-slate-100'
                }`}
                style={{ height: `${Math.max(14, barPct * 1.48)}px` }}
              >
                {h}
              </div>

              <span className="text-[10px] font-mono text-slate-500 mt-1">{idx}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
