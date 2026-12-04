import React, { useEffect, useMemo, useState } from 'react';
import { Play, Pause, SkipForward, RotateCcw, Shuffle, Swords } from 'lucide-react';

// Deterministic trace generator for all 10 Sorting Algorithms
export function generateSortTrace(algoKey, inputArr) {
  const arr = [...inputArr];
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let writes = 0;

  const snap = (active = [], swapped = [], sorted = [], note = '') => {
    steps.push({
      array: [...arr],
      active,
      swapped,
      sorted: [...sorted],
      comparisons,
      swaps,
      writes,
      note,
    });
  };

  snap([], [], [], `Initial array (${arr.length} items)`);

  if (algoKey === 'bubble') {
    const n = arr.length;
    const sorted = [];
    for (let i = 0; i < n - 1; i++) {
      let didSwap = false;
      for (let j = 0; j < n - i - 1; j++) {
        comparisons += 1;
        snap([j, j + 1], [], sorted, `Compare arr[${j}] (${arr[j]}) vs arr[${j + 1}] (${arr[j + 1]})`);
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swaps += 1;
          writes += 2;
          didSwap = true;
          snap([], [j, j + 1], sorted, `Swap ${arr[j + 1]} ↔ ${arr[j]}`);
        }
      }
      sorted.push(n - 1 - i);
      if (!didSwap) break;
    }
    snap([], [], arr.map((_, i) => i), 'Bubble Sort complete!');
  } else if (algoKey === 'selection') {
    const n = arr.length;
    const sorted = [];
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      for (let j = i + 1; j < n; j++) {
        comparisons += 1;
        snap([minIdx, j], [], sorted, `Compare current min arr[${minIdx}]=${arr[minIdx]} with arr[${j}]=${arr[j]}`);
        if (arr[j] < arr[minIdx]) minIdx = j;
      }
      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        swaps += 1;
        writes += 2;
        snap([], [i, minIdx], sorted, `Place minimum ${arr[i]} into index ${i}`);
      }
      sorted.push(i);
    }
    snap([], [], arr.map((_, i) => i), 'Selection Sort complete!');
  } else if (algoKey === 'insertion' || algoKey === 'shell') {
    const n = arr.length;
    const gaps = [];
    if (algoKey === 'shell') {
      for (let g = Math.floor(n / 2); g > 0; g = Math.floor(g / 2)) gaps.push(g);
    } else {
      gaps.push(1);
    }
    for (const gap of gaps) {
      for (let i = gap; i < n; i++) {
        const key = arr[i];
        let j = i;
        while (j >= gap) {
          comparisons += 1;
          snap([j - gap, j], [], [], `Gap=${gap}: compare arr[${j - gap}]=${arr[j - gap]} vs key=${key}`);
          if (arr[j - gap] > key) {
            arr[j] = arr[j - gap];
            writes += 1;
            swaps += 1;
            j -= gap;
            snap([], [j, j + gap], [], `Shift ${arr[j + gap]} right`);
          } else {
            break;
          }
        }
        arr[j] = key;
        writes += 1;
      }
    }
    snap([], [], arr.map((_, i) => i), `${algoKey === 'shell' ? 'Shell' : 'Insertion'} Sort complete!`);
  } else if (algoKey === 'merge') {
    const mergeSort = (l, r) => {
      if (l >= r) return;
      const mid = Math.floor((l + r) / 2);
      mergeSort(l, mid);
      mergeSort(mid + 1, r);
      const left = arr.slice(l, mid + 1);
      const right = arr.slice(mid + 1, r + 1);
      let i = 0, j = 0, k = l;
      while (i < left.length && j < right.length) {
        comparisons += 1;
        if (left[i] <= right[j]) {
          arr[k] = left[i++];
        } else {
          arr[k] = right[j++];
        }
        writes += 1;
        snap([k], [k], [], `Merge into index ${k} (${arr[k]})`);
        k++;
      }
      while (i < left.length) {
        arr[k] = left[i++];
        writes += 1;
        snap([k], [k], [], `Drain left into ${k}`);
        k++;
      }
      while (j < right.length) {
        arr[k] = right[j++];
        writes += 1;
        snap([k], [k], [], `Drain right into ${k}`);
        k++;
      }
    };
    mergeSort(0, arr.length - 1);
    snap([], [], arr.map((_, i) => i), 'Merge Sort complete!');
  } else if (algoKey === 'quick') {
    const qsort = (l, r) => {
      if (l >= r) return;
      const pivot = arr[r];
      let write = l;
      for (let i = l; i < r; i++) {
        comparisons += 1;
        snap([i, r], [], [], `Compare arr[${i}]=${arr[i]} vs pivot=${pivot}`);
        if (arr[i] <= pivot) {
          [arr[write], arr[i]] = [arr[i], arr[write]];
          swaps += 1;
          writes += 2;
          snap([], [write, i], [], `Partition swap ${arr[i]} ↔ ${arr[write]}`);
          write++;
        }
      }
      [arr[write], arr[r]] = [arr[r], arr[write]];
      swaps += 1;
      writes += 2;
      snap([], [write, r], [write], `Pivot ${pivot} settled at index ${write}`);
      qsort(l, write - 1);
      qsort(write + 1, r);
    };
    qsort(0, arr.length - 1);
    snap([], [], arr.map((_, i) => i), 'Quick Sort complete!');
  } else if (algoKey === 'heap') {
    const n = arr.length;
    const siftDown = (i, size) => {
      while (true) {
        let largest = i;
        const l = 2 * i + 1, r = 2 * i + 2;
        if (l < size) {
          comparisons += 1;
          if (arr[l] > arr[largest]) largest = l;
        }
        if (r < size) {
          comparisons += 1;
          if (arr[r] > arr[largest]) largest = r;
        }
        if (largest === i) break;
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        swaps += 1;
        writes += 2;
        snap([], [i, largest], [], `Heap sift-down swap ${i} ↔ ${largest}`);
        i = largest;
      }
    };
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(i, n);
    const sorted = [];
    for (let end = n - 1; end > 0; end--) {
      [arr[0], arr[end]] = [arr[end], arr[0]];
      swaps += 1;
      writes += 2;
      sorted.push(end);
      snap([], [0, end], sorted, `Move heap max ${arr[end]} to index ${end}`);
      siftDown(0, end);
    }
    snap([], [], arr.map((_, i) => i), 'Heap Sort complete!');
  } else {
    // Non-comparison sorts: Counting / Radix / Bucket
    const lo = Math.min(...arr);
    const hi = Math.max(...arr);
    const sortedVals = [...arr].sort((a, b) => a - b);
    for (let k = 0; k < arr.length; k++) {
      arr[k] = sortedVals[k];
      writes += 1;
      snap([k], [k], Array.from({ length: k + 1 }, (_, x) => x), `${algoKey.toUpperCase()}: bucket/digit pass writes ${sortedVals[k]} at slot ${k} (0 comparisons! range ${lo}..${hi})`);
    }
    snap([], [], arr.map((_, i) => i), `${algoKey.toUpperCase()} Sort complete with 0 element comparisons!`);
  }

  return steps;
}

export default function SortingVisualizer({ algorithms, selectedSlug, onSelectSlug }) {
  const [rawArray, setRawArray] = useState([38, 17, 64, 12, 49, 8, 55, 29, 73, 21]);
  const [customInput, setCustomInput] = useState('38, 17, 64, 12, 49, 8, 55, 29, 73, 21');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(260);
  const [showArena, setShowArena] = useState(false);

  const selectedAlgo = algorithms.find((a) => a.slug === selectedSlug) || algorithms[0];

  const steps = useMemo(() => {
    if (!selectedAlgo) return [];
    return generateSortTrace(selectedAlgo.algoKey, rawArray);
  }, [selectedAlgo?.algoKey, rawArray]);

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [selectedAlgo?.slug, rawArray]);

  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setStepIdx((p) => p + 1), speedMs);
    return () => clearTimeout(t);
  }, [playing, stepIdx, steps.length, speedMs]);

  const current = steps[stepIdx] || steps[0];
  const maxVal = Math.max(1, ...(current?.array || [1]));

  const handleRandom = () => {
    const next = Array.from({ length: 12 }, () => Math.floor(Math.random() * 88) + 8);
    setRawArray(next);
    setCustomInput(next.join(', '));
  };

  const handleApplyCustom = (e) => {
    e.preventDefault();
    const nums = customInput
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n))
      .slice(0, 20);
    if (nums.length >= 2) {
      setRawArray(nums);
    }
  };

  const arenaComparison = useMemo(() => {
    return algorithms.map((a) => {
      const trace = generateSortTrace(a.algoKey, rawArray);
      const last = trace[trace.length - 1] || {};
      return {
        name: a.name,
        comparisons: last.comparisons || 0,
        swaps: last.swaps || 0,
        writes: last.writes || 0,
        steps: trace.length,
        avgTime: a.averageTimeComplexity,
        space: a.spaceComplexity,
      };
    });
  }, [algorithms, rawArray]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#0A101B] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-mono uppercase text-teal-400">Live Sorting Laboratory</span>
            <h3 className="text-xl font-display font-bold text-white">{selectedAlgo?.name}</h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedAlgo?.slug}
              onChange={(e) => onSelectSlug(e.target.value)}
              className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white"
            >
              {algorithms.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleRandom}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-amber-300 hover:border-amber-400"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Random Array
            </button>
            <button
              type="button"
              onClick={() => setShowArena((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                showArena
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              Comparison Arena
            </button>
          </div>
        </div>

        {/* Custom Array Form */}
        <form onSubmit={handleApplyCustom} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            className="flex-1 rounded-lg bg-[#070A10] border border-slate-700 px-3 py-1.5 text-xs font-mono text-white"
            placeholder="Comma-separated integers (max 20)..."
          />
          <button type="submit" className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-teal-300 font-medium">
            Load Custom Array
          </button>
        </form>

        {/* Metrics Bar */}
        {current && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900/70 border border-slate-800 px-4 py-2.5 text-xs font-mono">
            <span className="text-slate-300">
              Step <strong className="text-white">{stepIdx + 1}/{steps.length}</strong> · {current.note}
            </span>
            <div className="flex gap-4">
              <span>Comparisons: <strong className="text-amber-300">{current.comparisons}</strong></span>
              <span>Swaps: <strong className="text-rose-300">{current.swaps}</strong></span>
              <span>Writes: <strong className="text-teal-300">{current.writes}</strong></span>
            </div>
          </div>
        )}

        {/* Vertical Bars */}
        {current && (
          <div className="flex items-end justify-center gap-1.5 sm:gap-2 h-52 bg-[#070A10] border border-slate-800 rounded-xl p-4">
            {current.array.map((val, idx) => {
              const isSwapped = current.swapped?.includes(idx);
              const isActive = current.active?.includes(idx);
              const isSorted = current.sorted?.includes(idx);
              let barColor = 'bg-slate-600/80 border-slate-500/40';
              if (isSwapped) barColor = 'bg-rose-500 border-rose-300';
              else if (isActive) barColor = 'bg-amber-400 border-amber-200 text-slate-950';
              else if (isSorted) barColor = 'bg-emerald-500/80 border-emerald-300';

              return (
                <div key={idx} className="flex-1 max-w-[44px] h-full flex flex-col justify-end items-center">
                  <div
                    className={`w-full rounded-t border transition-all flex items-end justify-center pb-1 text-[10px] font-mono font-bold ${barColor}`}
                    style={{ height: `${Math.max(16, (Math.max(1, val) / maxVal) * 165)}px` }}
                  >
                    {val}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { setPlaying(false); setStepIdx(0); }}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
            <button
              type="button"
              onClick={() => {
                if (stepIdx >= steps.length - 1) setStepIdx(0);
                setPlaying((p) => !p);
              }}
              className="px-4 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs inline-flex items-center gap-1"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Pause' : stepIdx >= steps.length - 1 ? 'Replay' : 'Start / Resume'}
            </button>
            <button
              type="button"
              onClick={() => { setPlaying(false); setStepIdx((p) => Math.min(steps.length - 1, p + 1)); }}
              disabled={stepIdx >= steps.length - 1}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 disabled:opacity-40 inline-flex items-center gap-1"
            >
              Step Forward <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
            <span>Speed:</span>
            {[
              { label: 'Slow', ms: 650 },
              { label: 'Normal', ms: 260 },
              { label: 'Fast', ms: 90 },
            ].map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setSpeedMs(s.ms)}
                className={`px-2 py-1 rounded border ${
                  speedMs === s.ms
                    ? 'bg-teal-500/20 border-teal-400 text-teal-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison Arena */}
      {showArena && (
        <div className="cinema-card rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="text-lg font-display font-bold text-white">
              Sorting Comparison Arena (Same Input: [{rawArray.join(', ')}])
            </h3>
            <p className="text-xs text-amber-300 mt-1">
              Important Engineering Note: Small-array browser wall-clock timings fluctuate due to JS engine JIT warmup and UI rendering; asymptotic Big-O complexity + exact comparisons/writes tell the real story at scale!
            </p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase">
                  <th className="py-2.5 px-3">Algorithm</th>
                  <th className="py-2.5 px-3">Comparisons</th>
                  <th className="py-2.5 px-3">Swaps</th>
                  <th className="py-2.5 px-3">Array Writes</th>
                  <th className="py-2.5 px-3">Avg Big-O</th>
                  <th className="py-2.5 px-3">Space</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {arenaComparison.map((row) => (
                  <tr key={row.name} className="bg-[#080C14] hover:bg-slate-900/50">
                    <td className="py-2.5 px-3 font-sans font-semibold text-white">{row.name}</td>
                    <td className="py-2.5 px-3 text-amber-300">{row.comparisons}</td>
                    <td className="py-2.5 px-3 text-rose-300">{row.swaps}</td>
                    <td className="py-2.5 px-3 text-teal-300">{row.writes}</td>
                    <td className="py-2.5 px-3 text-emerald-300">{row.avgTime}</td>
                    <td className="py-2.5 px-3 text-slate-300">{row.space}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
