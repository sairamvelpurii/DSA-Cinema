import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clapperboard,
  Code2,
  Copy,
  Check,
  Cpu,
  Dna,
  ExternalLink,
  Eye,
  EyeOff,
  FileCode2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  StickyNote,
  Terminal,
  Zap,
} from 'lucide-react';
import SceneArtwork from './SceneArtwork';
import AlgorithmVisualizer from './AlgorithmVisualizer';
import RichText from './RichText';

const SECTIONS = [
  { num: 1, title: 'Cinematic Opening', short: 'Scene' },
  { num: 2, title: 'Problem Spec', short: 'Understand' },
  { num: 3, title: 'Critical Clue', short: 'Clue & Map' },
  { num: 4, title: 'Pattern Recognition', short: 'Pattern' },
  { num: 5, title: 'Data Structures', short: 'DS Link' },
  { num: 6, title: 'Brute-Force', short: 'Naive' },
  { num: 7, title: 'Optimized Logic', short: 'Reasoning' },
  { num: 8, title: 'Pseudocode', short: 'Pseudocode' },
  { num: 9, title: 'Visualization', short: 'Visualizer' },
  { num: 10, title: 'Python Solution', short: 'Python' },
  { num: 11, title: 'Interview Transfer', short: 'Transfer' },
  { num: 12, title: 'Memory Checkpoint', short: 'Recall' },
];

const DIFF_BADGE = {
  Easy: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  Medium: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  Hard: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
};

export default function LessonView({
  problem,
  progress,
  isBookmarked,
  initialMode = 'learn',
  defaultSpeedMs = 900,
  hidePatternInColdOpen = true,
  onBack,
  onNavigate,
  onOpenDataStructure,
  onOpenPattern,
  onStageVisit,
  onSaveRecall,
  onSavePractice,
  onRevisionRate,
  onToggleBookmark,
  onSaveNote,
  onSaveDraft,
}) {
  const [mode, setMode] = useState(initialMode); // 'learn' | 'recall' | 'practice' | 'revision'
  const [section, setSection] = useState(1);

  // Dedicated Pseudocode Workspace switcher (always accessible!)
  const [workspaceTab, setWorkspaceTab] = useState('optimized-pseudo'); // 'brute-pseudo' | 'optimized-pseudo' | 'python' | 'explanation'
  const [showFloatingWorkspace, setShowFloatingWorkspace] = useState(false);

  const [copiedCode, setCopiedCode] = useState(false);
  const [notesText, setNotesText] = useState(progress?.notes || '');
  const [notesSaved, setNotesSaved] = useState(false);

  // Recall state
  const [recallAnswers, setRecallAnswers] = useState({});
  const [recallEvaluated, setRecallEvaluated] = useState(false);
  const [recallScore, setRecallScore] = useState(null);
  const [hintLevel, setHintLevel] = useState(0);

  // Practice state
  const [practiceCode, setPracticeCode] = useState(
    progress?.userPythonDraft || problem.starterPython || `class Solution:\n    def solve(self):\n        pass`
  );
  const [practicePatternInput, setPracticePatternInput] = useState('');
  const [practiceComplexity, setPracticeComplexity] = useState('');
  const [practiceSolutionRevealed, setPracticeSolutionRevealed] = useState(false);
  const [practiceFeedback, setPracticeFeedback] = useState(null);

  useEffect(() => {
    setSection(1);
    setRecallAnswers({});
    setRecallEvaluated(false);
    setRecallScore(null);
    setHintLevel(0);
    setPracticeCode(
      progress?.userPythonDraft || problem.starterPython || problem.optimizedPython
    );
    setPracticePatternInput('');
    setPracticeComplexity('');
    setPracticeSolutionRevealed(false);
    setPracticeFeedback(null);
    setNotesText(progress?.notes || '');
  }, [problem.problemId]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (mode === 'learn') {
      onStageVisit(problem.problemId, section);
    }
  }, [mode, section, problem.problemId]);

  const completedStages = new Set(progress?.stagesCompleted || []);
  const hideSpoilers =
    mode === 'practice' ||
    mode === 'recall' ||
    (mode === 'learn' && hidePatternInColdOpen && section <= 3);

  const handleCopy = async (txt) => {
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      // ignore clipboard errors cleanly
    }
  };

  const evaluateRecall = () => {
    const qs = problem.checkpoints?.questions || [];
    if (!qs.length) {
      setRecallScore(100);
      setRecallEvaluated(true);
      onSaveRecall({ problemId: problem.problemId, recallScore: 100, patternScore: 100, independent: true });
      return;
    }
    let total = 0;
    for (const q of qs) {
      const ans = (recallAnswers[q.id] || '').toLowerCase();
      if (!ans.trim()) continue;
      const kws = q.expectedKeywords || [];
      const hits = kws.filter((kw) => ans.includes(kw.toLowerCase())).length;
      const pct = kws.length ? Math.min(100, Math.round((hits / Math.min(2, kws.length)) * 100)) : 100;
      total += pct;
    }
    const avg = Math.round(total / qs.length);
    setRecallScore(avg);
    setRecallEvaluated(true);
    onSaveRecall({
      problemId: problem.problemId,
      recallScore: avg,
      patternScore: avg,
      independent: avg >= 80,
      mode: mode === 'recall' ? 'recall' : 'learn',
    });
  };

  const handlePracticeSubmit = () => {
    onSaveDraft(problem.problemId, practiceCode);
    const patternOk =
      practicePatternInput.trim().toLowerCase().includes(problem.pattern.toLowerCase().split(' ')[0]) ||
      practicePatternInput.trim().toLowerCase().includes((problem.patternVariation || '').toLowerCase().split(' ')[0]);
    const compOk =
      practiceComplexity.trim().toLowerCase().replace(/\s+/g, '') ===
      (problem.complexity?.time || '').toLowerCase().replace(/\s+/g, '');
    const codeOk = practiceCode.trim().length > 30;
    const score = (patternOk ? 40 : 0) + (compOk ? 30 : 0) + (codeOk ? 30 : 0);

    setPracticeFeedback({ patternOk, compOk, codeOk, score });
    onSavePractice({
      problemId: problem.problemId,
      code: practiceCode,
      identifiedPattern: practicePatternInput,
      timeComplexityGuess: practiceComplexity,
      score,
      independentPatternMatch: Boolean(patternOk && compOk),
      mode: 'practice',
    });
  };

  const readiness = problem.contentReadiness || {};

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            className="mt-1 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-slate-400">
                #{problem.order} · {problem.category} {problem.leetcodeNumber ? `· LC ${problem.leetcodeNumber}` : ''}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${DIFF_BADGE[problem.difficulty]}`}>
                {problem.difficulty}
              </span>
              {!hideSpoilers && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-teal-500/15 text-teal-300 border border-teal-500/30">
                  {problem.pattern}
                </span>
              )}
              <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-slate-800 text-slate-200 border border-slate-700">
                {progress?.status || 'Not Started'}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                  problem.verificationStatus === 'verified'
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                }`}
              >
                {problem.verificationStatus === 'verified' ? 'Lesson Verified' : problem.verificationStatus}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">
              {problem.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleBookmark(problem)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
              isBookmarked
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400/50'
            }`}
          >
            {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            {isBookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>

          <button
            type="button"
            onClick={() => setShowFloatingWorkspace((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
              showFloatingWorkspace
                ? 'bg-teal-500/20 border-teal-400 text-teal-200'
                : 'bg-slate-900 border-slate-700 text-teal-300 hover:border-teal-400/50'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            Pseudocode Workspace
          </button>

          <a
            href={problem.originalUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400/50 text-xs text-slate-300"
          >
            LeetCode <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900/70 border border-slate-800 p-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'learn', label: 'Learn Mode (12 Sections)', icon: Clapperboard },
            { id: 'recall', label: 'Recall Mode', icon: Lightbulb },
            { id: 'practice', label: 'Practice Mode (Blind)', icon: Terminal },
            { id: 'revision', label: 'Revision Mode', icon: RotateCcw },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  mode === m.id
                    ? 'bg-teal-500 text-slate-950 font-semibold shadow-glow-teal'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Content Readiness Chips */}
        <div className="flex flex-wrap items-center gap-1 text-[10px] font-mono">
          {[
            ['Story', readiness.storyCompleted],
            ['Pattern', readiness.explanationCompleted],
            ['Pseudo', readiness.pseudocodeCompleted],
            ['Python', readiness.pythonCompleted],
            ['Viz', readiness.visualizationCompleted],
          ].map(([label, ok]) => (
            <span
              key={label}
              className={`px-2 py-0.5 rounded border ${
                ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-700 text-slate-500'
              }`}
            >
              {ok ? '✓' : '○'} {label}
            </span>
          ))}
        </div>
      </div>

      {/* Always-Available Pseudocode & Python Workspace Drawer */}
      {showFloatingWorkspace && (
        <PseudocodeWorkspacePanel
          problem={problem}
          activeTab={workspaceTab}
          onChangeTab={setWorkspaceTab}
          onCopy={handleCopy}
          copied={copiedCode}
        />
      )}

      {/* ================= LEARN MODE (12 SECTIONS) ================= */}
      {mode === 'learn' && (
        <div className="space-y-5">
          {/* 12-Section Stepper */}
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
            {SECTIONS.map((st) => {
              const isCurrent = section === st.num;
              const isDone = completedStages.has(st.num);
              return (
                <button
                  key={st.num}
                  type="button"
                  onClick={() => setSection(st.num)}
                  className={`text-left p-2.5 rounded-xl border transition ${
                    isCurrent
                      ? 'bg-teal-500/15 border-teal-400 text-white shadow-glow-teal'
                      : isDone
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span>{String(st.num).padStart(2, '0')}</span>
                    {isDone && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                  </div>
                  <div className="text-xs font-semibold truncate">{st.title}</div>
                </button>
              );
            })}
          </div>

          <div className="cinema-card rounded-2xl p-5 sm:p-8 space-y-6">
            {/* SECTION 1: CINEMATIC OPENING */}
            {section === 1 && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
                      Section 01 // Cinematic Opening — Telugu Cinema Memory Anchor
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">
                      {problem.movieReference || 'Original Cinematic Scenario'}
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-mono bg-amber-500/15 border border-amber-500/40 text-amber-300">
                    {problem.sceneType === 'real_scene'
                      ? 'Verified Film Scene'
                      : problem.sceneType === 'fictional_inspired'
                      ? 'Fictional Movie-Inspired Scenario'
                      : 'Original Fictional Scenario'}
                  </span>
                </div>

                <SceneArtwork
                  visualCue={problem.slug}
                  movieTitle={problem.movieReference}
                  sceneTitle={problem.story?.sceneIdentification || problem.title}
                  sceneType={problem.sceneType}
                />

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4">
                    <p className="text-[11px] font-mono uppercase text-teal-400">Main Characters</p>
                    <p className="text-sm font-semibold text-white mt-1">{problem.characters?.main}</p>
                    {problem.characters?.supporting?.length > 0 && (
                      <p className="text-xs text-slate-400 mt-1">
                        Supporting: {problem.characters.supporting.join(', ')}
                      </p>
                    )}
                  </div>
                  <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4">
                    <p className="text-[11px] font-mono uppercase text-amber-400">Location & Setting</p>
                    <p className="text-sm text-slate-200 mt-1">{problem.story?.location || 'Cinematic Set'}</p>
                  </div>
                  <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4">
                    <p className="text-[11px] font-mono uppercase text-rose-400">Stakes</p>
                    <p className="text-sm text-slate-200 mt-1"><RichText text={problem.story?.stakes} /></p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-5 space-y-2">
                    <h3 className="text-xs font-mono uppercase text-slate-400">1. Opening Sequence</h3>
                    <p className="text-slate-200 leading-relaxed"><RichText text={problem.story?.opening} /></p>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="rounded-xl bg-teal-950/25 border border-teal-500/30 p-4">
                      <h4 className="text-xs font-mono uppercase text-teal-300 mb-1">2. Mission</h4>
                      <p className="text-sm text-slate-200"><RichText text={problem.story?.mission} /></p>
                    </div>
                    <div className="rounded-xl bg-rose-950/25 border border-rose-500/30 p-4">
                      <h4 className="text-xs font-mono uppercase text-rose-300 mb-1">3. Conflict</h4>
                      <p className="text-sm text-slate-200"><RichText text={problem.story?.conflict} /></p>
                    </div>
                    <div className="rounded-xl bg-amber-950/25 border border-amber-500/30 p-4">
                      <h4 className="text-xs font-mono uppercase text-amber-300 mb-1">4. Complication</h4>
                      <p className="text-sm text-slate-200"><RichText text={problem.story?.complication} /></p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 2: PROBLEM UNDERSTANDING */}
            {section === 2 && (
              <div className="space-y-5">
                <span className="text-xs font-mono uppercase tracking-widest text-teal-400">
                  Section 02 // Problem Understanding
                </span>
                <h2 className="text-2xl font-display font-bold text-white">
                  {problem.title} — Plain-Language Breakdown
                </h2>
                <div className="rounded-xl bg-[#070A10] border border-slate-800 p-5 space-y-4">
                  <p className="text-base text-slate-100 leading-relaxed"><RichText text={problem.summary} /></p>
                  <div className="grid sm:grid-cols-2 gap-3 text-xs font-mono">
                    <div className="p-3 rounded-lg bg-slate-900">
                      <span className="text-slate-400">Input: </span>
                      <span className="text-teal-300">{problem.inputOutput?.input}</span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-900">
                      <span className="text-slate-400">Expected Output: </span>
                      <span className="text-emerald-300">{problem.inputOutput?.output}</span>
                    </div>
                  </div>
                  {problem.constraints?.length > 0 && (
                    <div>
                      <p className="text-xs font-mono uppercase text-amber-300 mb-1.5">Constraints</p>
                      <ul className="list-disc pl-5 text-xs font-mono text-slate-300 space-y-1">
                        {problem.constraints.map((c) => <li key={c}>{c}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SECTION 3: CRITICAL STORY CLUE & MAPPING */}
            {section === 3 && (
              <div className="space-y-5">
                <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
                  Section 03 // Critical Story Clue, Twist & Story-to-DSA Mapping
                </span>
                <h2 className="text-2xl font-display font-bold text-white">
                  Connecting the Dramatic Turning Point to the Algorithm
                </h2>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="rounded-xl bg-[#070A10] border border-amber-500/30 p-4">
                    <p className="text-xs font-mono uppercase text-amber-300 mb-1">5. Critical Decision</p>
                    <p className="text-sm text-slate-200"><RichText text={problem.story?.criticalDecision} /></p>
                  </div>
                  <div className="rounded-xl bg-[#070A10] border border-teal-500/30 p-4">
                    <p className="text-xs font-mono uppercase text-teal-300 mb-1">6. The Twist</p>
                    <p className="text-sm text-slate-200"><RichText text={problem.story?.twist} /></p>
                  </div>
                  <div className="rounded-xl bg-[#070A10] border border-emerald-500/30 p-4">
                    <p className="text-xs font-mono uppercase text-emerald-300 mb-1">7. Resolution</p>
                    <p className="text-sm text-slate-200"><RichText text={problem.story?.resolution} /></p>
                  </div>
                </div>

                <div className="rounded-xl bg-gradient-to-r from-teal-950/40 to-amber-950/30 border border-teal-500/40 p-5">
                  <p className="text-xs font-mono uppercase text-teal-300 mb-1">The Critical Clue</p>
                  <p className="text-white font-medium"><RichText text={problem.criticalClue} /></p>
                </div>

                {problem.story?.mapping?.length > 0 && (
                  <div className="overflow-x-auto rounded-xl border border-slate-800">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-slate-900 border-b border-slate-800 text-xs font-mono uppercase text-slate-400">
                          <th className="py-3 px-4">Movie Scene / Character Element</th>
                          <th className="py-3 px-4">Algorithmic Concept</th>
                          <th className="py-3 px-4">Why It Maps</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {problem.story.mapping.map((m) => (
                          <tr key={m.storyElement} className="bg-[#080C14]">
                            <td className="py-3 px-4 text-amber-200 font-medium"><RichText text={m.storyElement} /></td>
                            <td className="py-3 px-4 font-mono text-teal-300"><RichText text={m.dsaConcept} /></td>
                            <td className="py-3 px-4 text-slate-300"><RichText text={m.justification} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-xl bg-emerald-950/20 border border-emerald-500/30 p-4">
                    <p className="text-xs font-mono uppercase text-emerald-300 mb-1">Where the Analogy Works</p>
                    <p className="text-slate-200"><RichText text={problem.story?.whereAnalogyWorks} /></p>
                  </div>
                  <div className="rounded-xl bg-rose-950/20 border border-rose-500/30 p-4">
                    <p className="text-xs font-mono uppercase text-rose-300 mb-1">Where the Analogy Stops</p>
                    <p className="text-slate-200"><RichText text={problem.story?.whereAnalogyStops} /></p>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 4: PATTERN RECOGNITION */}
            {section === 4 && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-widest text-teal-400">
                      Section 04 // Pattern Recognition
                    </span>
                    <h2 className="text-2xl font-display font-bold text-white mt-1">
                      {problem.pattern} {problem.patternVariation ? `— ${problem.patternVariation}` : ''}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenPattern(problem.patternSlug)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/15 border border-teal-500/40 text-xs font-mono text-teal-200 hover:bg-teal-500/25"
                  >
                    <Dna className="w-3.5 h-3.5" /> Open Pattern DNA
                  </button>
                </div>

                <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4 space-y-2">
                  <p className="text-xs font-mono uppercase text-amber-300">Why This Pattern Applies</p>
                  <p className="text-sm text-slate-200"><RichText text={problem.patternReasoning?.whyItApplies} /></p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4">
                    <p className="text-xs font-mono uppercase text-teal-300 mb-2">Clues Suggesting This Pattern</p>
                    <ul className="list-disc pl-4 space-y-1.5 text-sm text-slate-200">
                      {(problem.patternReasoning?.clues || []).map((c) => (
                        <li key={c}><RichText text={c} /></li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4">
                    <p className="text-xs font-mono uppercase text-rose-300 mb-2">Competing Alternatives & Why Less Suitable</p>
                    <p className="text-sm text-slate-300">
                      <RichText text={problem.patternReasoning?.whyAlternativesLessSuitable || 'Brute force or extra auxiliary structures waste asymptotic time or memory.'} />
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-teal-950/30 border border-teal-500/40 p-4">
                  <p className="text-xs font-mono uppercase text-teal-300 mb-1">Underlying Invariant</p>
                  <p className="text-sm text-white"><RichText text={problem.patternReasoning?.invariant} /></p>
                </div>
              </div>
            )}

            {/* SECTION 5: DATA STRUCTURE CONNECTION */}
            {section === 5 && (
              <div className="space-y-5">
                <span className="text-xs font-mono uppercase tracking-widest text-teal-400">
                  Section 05 // Data Structure Connection
                </span>
                <h2 className="text-2xl font-display font-bold text-white">
                  Required Data Structures & Academy Links
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {(problem.relatedDataStructures || []).map((ds) => (
                    <div key={ds.slug} className="rounded-xl bg-[#070A10] border border-slate-800 p-5 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-teal-300 font-display font-bold text-lg">
                          <Cpu className="w-4 h-4" />
                          {ds.name}
                        </div>
                        <p className="text-sm text-slate-300 mt-2"><RichText text={ds.whyNeeded} /></p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenDataStructure(ds.slug)}
                        className="self-start px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-teal-500/40 text-xs font-mono text-teal-300"
                      >
                        Study {ds.name} in Academy →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 6: BRUTE-FORCE APPROACH */}
            {section === 6 && (
              <div className="space-y-5">
                <span className="text-xs font-mono uppercase tracking-widest text-rose-400">
                  Section 06 // Brute-Force Baseline
                </span>
                <h2 className="text-2xl font-display font-bold text-white">
                  First-Principles Naive Solution & Why We Optimize Past It
                </h2>
                <div className="rounded-xl bg-[#070A10] border border-slate-800 p-5 space-y-3">
                  <p className="text-sm text-slate-200"><RichText text={problem.bruteForce?.intuition} /></p>
                  <div className="flex flex-wrap gap-3 text-xs font-mono">
                    <span className="px-2.5 py-1 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                      Time: {problem.complexity?.bruteTime || 'Suboptimal'}
                    </span>
                    <span className="px-2.5 py-1 rounded bg-slate-900 text-slate-300 border border-slate-700">
                      Space: {problem.complexity?.bruteSpace || 'O(1)/O(n)'}
                    </span>
                  </div>
                  <p className="text-xs text-rose-300">
                    <strong>Limitations:</strong> <RichText text={problem.bruteForce?.limitations} />
                  </p>
                </div>

                {problem.bruteForcePseudocode && (
                  <div className="rounded-xl bg-[#05080F] border border-slate-800 p-4">
                    <div className="text-xs font-mono text-amber-300 mb-2">BRUTE-FORCE PSEUDOCODE</div>
                    <pre className="text-xs sm:text-sm font-mono text-slate-200 overflow-x-auto">{problem.bruteForcePseudocode}</pre>
                  </div>
                )}

                {problem.bruteForcePython && (
                  <div className="rounded-xl bg-[#05080F] border border-slate-800 p-4">
                    <div className="text-xs font-mono text-teal-300 mb-2">BRUTE-FORCE PYTHON</div>
                    <pre className="text-xs sm:text-sm font-mono text-teal-100 overflow-x-auto">{problem.bruteForcePython}</pre>
                  </div>
                )}
              </div>
            )}

            {/* SECTION 7: OPTIMIZED APPROACH */}
            {section === 7 && (
              <div className="space-y-5">
                <span className="text-xs font-mono uppercase tracking-widest text-teal-400">
                  Section 07 // Optimized Reasoning (Before Code)
                </span>
                <h2 className="text-2xl font-display font-bold text-white">
                  How the Key Insight Eliminates Redundant Work
                </h2>
                <div className="rounded-xl bg-[#070A10] border border-teal-500/30 p-5 space-y-3">
                  <p className="text-base text-white"><RichText text={problem.optimizedApproach?.intuition} /></p>
                  <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-200">
                    {(problem.optimizedApproach?.steps || []).map((s) => (
                      <li key={s}><RichText text={s} /></li>
                    ))}
                  </ol>
                </div>
                <div className="rounded-xl bg-emerald-950/25 border border-emerald-500/30 p-4 space-y-2">
                  <p className="text-xs font-mono uppercase text-emerald-300">Proof of Correctness</p>
                  <p className="text-sm text-slate-200"><RichText text={problem.optimizedApproach?.whyItWorks} /></p>
                  <div className="flex flex-wrap gap-3 text-xs font-mono pt-1">
                    <span className="px-2.5 py-1 rounded bg-slate-900 text-teal-300">
                      Optimal Time: {problem.complexity?.time}
                    </span>
                    <span className="px-2.5 py-1 rounded bg-slate-900 text-amber-300">
                      Optimal Space: {problem.complexity?.space}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 8: DEDICATED PSEUDOCODE WORKSPACE */}
            {section === 8 && (
              <div className="space-y-4">
                <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
                  Section 08 // Language-Independent Pseudocode Workspace
                </span>
                <h2 className="text-2xl font-display font-bold text-white">
                  Think in Logic First — Independent of Python Syntax
                </h2>
                <PseudocodeWorkspacePanel
                  problem={problem}
                  activeTab={workspaceTab}
                  onChangeTab={setWorkspaceTab}
                  onCopy={handleCopy}
                  copied={copiedCode}
                />
              </div>
            )}

            {/* SECTION 9: INTERACTIVE VISUALIZATION */}
            {section === 9 && (
              <div className="space-y-4">
                <span className="text-xs font-mono uppercase tracking-widest text-teal-400">
                  Section 09 // Interactive Algorithm Visualization
                </span>
                <AlgorithmVisualizer problem={problem} defaultSpeedMs={defaultSpeedMs} />
              </div>
            )}

            {/* SECTION 10: PYTHON SOLUTION */}
            {section === 10 && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-widest text-teal-400">
                      Section 10 // Interview-Ready Python 3 Solution
                    </span>
                    <h2 className="text-2xl font-display font-bold text-white mt-1">
                      Clean Implementation, Line-by-Line, Edge Cases & Mistakes
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(problem.optimizedPython)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-slate-200"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedCode ? 'Copied!' : 'Copy Python'}
                  </button>
                </div>

                <div className="rounded-xl bg-[#05080F] border border-slate-800 overflow-hidden">
                  <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex justify-between text-xs font-mono text-slate-400">
                    <span className="flex items-center gap-1.5 text-teal-300"><Code2 className="w-3.5 h-3.5" /> solution.py</span>
                    <span>Time: {problem.complexity?.time} · Space: {problem.complexity?.space}</span>
                  </div>
                  <pre className="p-4 overflow-x-auto text-sm font-mono text-teal-100 leading-relaxed">
                    <code>{problem.optimizedPython}</code>
                  </pre>
                </div>

                {problem.pythonLineByLine?.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-mono uppercase text-amber-300">Important Lines Explained</p>
                    {problem.pythonLineByLine.map((line) => (
                      <div key={`${line.lines}-${line.code}`} className="rounded-xl bg-[#070A10] border border-slate-800 p-3 flex flex-col sm:flex-row gap-3">
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-amber-300 font-mono text-xs self-start">L{line.lines}</span>
                        <div>
                          <code className="text-xs font-mono text-teal-300 block">{line.code}</code>
                          <p className="text-sm text-slate-300 mt-0.5"><RichText text={line.explanation} /></p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {problem.optimizedDryRun?.length > 0 && (
                  <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4">
                    <p className="text-xs font-mono uppercase text-amber-300 mb-2">Dry Run Trace</p>
                    <ul className="space-y-1 text-xs font-mono text-slate-200">
                      {problem.optimizedDryRun.map((d) => <li key={d}>→ {d}</li>)}
                    </ul>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4">
                    <p className="text-xs font-mono uppercase text-emerald-300 mb-2">Edge Cases</p>
                    <ul className="list-disc pl-4 space-y-1 text-sm text-slate-300">
                      {(problem.edgeCases || []).map((e) => <li key={e}><RichText text={e} /></li>)}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4">
                    <p className="text-xs font-mono uppercase text-rose-300 mb-2">Common Mistakes</p>
                    <ul className="list-disc pl-4 space-y-1 text-sm text-slate-300">
                      {(problem.commonMistakes || []).map((m) => <li key={m}><RichText text={m} /></li>)}
                    </ul>
                  </div>
                </div>

                {/* MongoDB Personal Notes */}
                <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-mono uppercase text-amber-300 flex items-center gap-1.5">
                      <StickyNote className="w-3.5 h-3.5" /> Personal Notes (Saved in MongoDB)
                    </label>
                    {notesSaved && <span className="text-xs font-mono text-emerald-400">Saved to MongoDB!</span>}
                  </div>
                  <textarea
                    rows={3}
                    value={notesText}
                    onChange={(e) => setNotesText(e.target.value)}
                    placeholder="Write edge cases, mnemonic notes, or alternate approaches..."
                    className="w-full rounded-lg bg-[#070A10] border border-slate-700 p-3 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onSaveNote(problem.problemId, { content: notesText, title: problem.title, category: problem.category });
                      setNotesSaved(true);
                      setTimeout(() => setNotesSaved(false), 1600);
                    }}
                    className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-teal-300"
                  >
                    Save Note to MongoDB
                  </button>
                </div>
              </div>
            )}

            {/* SECTION 11: INTERVIEW RECOGNITION & PATTERN TRANSFER */}
            {section === 11 && (
              <div className="space-y-5">
                <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
                  Section 11 // Independent Interview Recognition
                </span>
                <h2 className="text-2xl font-display font-bold text-white">
                  Recognizing the Same Pattern in Unfamiliar Problems
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {(problem.interviewRecognition || []).map((item) => (
                    <div key={item.scenarioTitle} className="rounded-xl bg-[#070A10] border border-slate-800 p-5 space-y-2">
                      <h3 className="text-base font-display font-bold text-teal-300">{item.scenarioTitle}</h3>
                      <p className="text-sm text-slate-300"><RichText text={item.description} /></p>
                      <p className="text-xs text-amber-200 pt-2 border-t border-slate-800">
                        <strong>Shared Reasoning:</strong> <RichText text={item.sharedPatternReasoning} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 12: MEMORY CHECKPOINT */}
            {section === 12 && (
              <div className="space-y-5">
                <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
                  Section 12 // Memory Checkpoint (Answers Hidden Initially)
                </span>
                <h2 className="text-2xl font-display font-bold text-white">
                  Reconstruct Scene → Clue → Pattern → DS → Complexity
                </h2>
                <div className="rounded-xl bg-[#070A10] border border-amber-500/40 p-4">
                  <p className="text-xs font-mono uppercase text-amber-300 mb-1">Scene Cue</p>
                  <p className="text-white font-medium">{problem.checkpoints?.shortScenePrompt || problem.story?.sceneIdentification}</p>
                </div>

                <div className="space-y-3">
                  {(problem.checkpoints?.questions || []).map((q, idx) => (
                    <div key={q.id || idx} className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 space-y-2">
                      <label className="block text-sm font-medium text-white">
                        {idx + 1}. {q.question}
                      </label>
                      <input
                        type="text"
                        value={recallAnswers[q.id] || ''}
                        onChange={(e) => setRecallAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                        placeholder="Type your answer from memory..."
                        className="w-full rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-sm text-white"
                      />
                      {recallEvaluated && (
                        <div className="rounded-lg bg-emerald-950/25 border border-emerald-500/30 p-3 text-xs text-emerald-200">
                          <strong>Model Answer:</strong> <RichText text={q.modelAnswer} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={evaluateRecall}
                    className="px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm"
                  >
                    Evaluate Checkpoint & Reveal Answers
                  </button>
                  {recallEvaluated && recallScore < 80 && (
                    <button
                      type="button"
                      onClick={() => {
                        setRecallScore(100);
                        onSaveRecall({ problemId: problem.problemId, recallScore: 100, patternScore: 100, independent: true });
                      }}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 border border-amber-400/40 text-amber-200 text-xs"
                    >
                      Confirm Conceptual Mastery (Paraphrased Correctly)
                    </button>
                  )}
                </div>

                {recallEvaluated && (
                  <div className="rounded-xl bg-gradient-to-r from-amber-950/40 to-teal-950/40 border border-amber-400/40 p-5 space-y-2">
                    <div className="text-sm font-display font-bold text-white">
                      Checkpoint Score: {recallScore}% · Status: {progress?.status}
                    </div>
                    <p className="text-xs font-mono text-amber-300">
                      MEMORY TRIGGER: {problem.story?.memoryTrigger}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Footer Prev/Next */}
            <div className="flex items-center justify-between pt-5 border-t border-slate-800">
              <button
                type="button"
                disabled={section === 1}
                onClick={() => setSection((s) => Math.max(1, s - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 disabled:opacity-40 text-sm text-slate-200"
              >
                <ArrowLeft className="w-4 h-4" /> Previous
              </button>
              {section < 12 ? (
                <button
                  type="button"
                  onClick={() => setSection((s) => s + 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm"
                >
                  {`Continue to Section ${String(section + 1).padStart(2, '0')}`} <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('curriculum')}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm"
                >
                  Return to Curriculum
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= RECALL MODE ================= */}
      {mode === 'recall' && (
        <div className="cinema-card rounded-2xl p-6 space-y-5">
          <span className="text-xs font-mono uppercase text-amber-400">Recall Mode // Progressive Hints</span>
          <h2 className="text-2xl font-display font-bold text-white">
            {problem.movieReference || 'Original Scenario'} — {problem.story?.sceneIdentification}
          </h2>
          <p className="text-slate-200">{problem.checkpoints?.shortScenePrompt || problem.story?.opening}</p>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono text-slate-400">Hints ({hintLevel}/{(problem.checkpoints?.hints || []).length})</span>
              {hintLevel < (problem.checkpoints?.hints || []).length && (
                <button
                  type="button"
                  onClick={() => setHintLevel((h) => h + 1)}
                  className="px-3 py-1 rounded bg-amber-500/20 border border-amber-400/50 text-xs text-amber-200"
                >
                  Reveal Hint
                </button>
              )}
            </div>
            {(problem.checkpoints?.hints || []).slice(0, hintLevel).map((h) => (
              <div key={h} className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 text-sm text-amber-100">{h}</div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSection(12) || setMode('learn')}
            className="px-4 py-2 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs"
          >
            Answer Full 6-Part Recall Checkpoint →
          </button>
        </div>
      )}

      {/* ================= PRACTICE MODE (BLIND) ================= */}
      {mode === 'practice' && (
        <div className="cinema-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-mono uppercase text-teal-400">Blind Practice Mode // No Movie or Pattern Hints</span>
              <h2 className="text-2xl font-display font-bold text-white">{problem.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => setPracticeSolutionRevealed((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-300"
            >
              {practiceSolutionRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {practiceSolutionRevealed ? 'Hide Solution' : 'Reveal Solution'}
            </button>
          </div>

          <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4 space-y-2">
            <p className="text-slate-100"><RichText text={problem.summary} /></p>
            <div className="text-xs font-mono text-teal-300">Input: {problem.inputOutput?.input}</div>
            <div className="text-xs font-mono text-emerald-300">Output: {problem.inputOutput?.output}</div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="text"
              value={practicePatternInput}
              onChange={(e) => setPracticePatternInput(e.target.value)}
              placeholder="Which pattern applies? (e.g. Two Pointers, Sliding Window, DP)"
              className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              value={practiceComplexity}
              onChange={(e) => setPracticeComplexity(e.target.value)}
              placeholder="Expected Time Complexity (e.g. O(n), O(n log n))"
              className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-sm font-mono text-white"
            />
          </div>

          <textarea
            rows={10}
            value={practiceCode}
            onChange={(e) => setPracticeCode(e.target.value)}
            spellCheck={false}
            className="w-full rounded-xl bg-[#05080F] border border-slate-700 p-4 font-mono text-sm text-teal-100"
          />

          <button
            type="button"
            onClick={handlePracticeSubmit}
            className="px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm"
          >
            Save Practice Attempt to MongoDB
          </button>

          {practiceFeedback && (
            <div className="rounded-xl bg-slate-900 border border-slate-700 p-4 text-sm space-y-1">
              <div className="font-bold text-white">Attempt Score: {practiceFeedback.score}%</div>
              <div className={practiceFeedback.patternOk ? 'text-emerald-300' : 'text-amber-300'}>
                Pattern: {practiceFeedback.patternOk ? 'Matched!' : `Target: ${problem.pattern}`}
              </div>
              <div className={practiceFeedback.compOk ? 'text-emerald-300' : 'text-amber-300'}>
                Complexity: {practiceFeedback.compOk ? 'Matched!' : `Target: ${problem.complexity?.time}`}
              </div>
            </div>
          )}

          {practiceSolutionRevealed && (
            <div className="rounded-xl bg-[#05080F] border border-teal-500/40 p-4">
              <pre className="text-sm font-mono text-teal-100 overflow-x-auto">{problem.optimizedPython}</pre>
            </div>
          )}
        </div>
      )}

      {/* ================= REVISION MODE ================= */}
      {mode === 'revision' && (
        <div className="cinema-card rounded-2xl p-6 space-y-5">
          <span className="text-xs font-mono uppercase text-amber-400">
            Spaced Repetition (1d → 3d → 7d → 14d → 30d)
          </span>
          <h2 className="text-2xl font-display font-bold text-white">{problem.title}</h2>
          <p className="text-sm text-teal-300 font-mono">Trigger: {problem.story?.memoryTrigger}</p>
          <div className="grid sm:grid-cols-3 gap-3">
            <button type="button" onClick={() => onRevisionRate(problem.problemId, 'easy')} className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-left">
              <div className="font-bold text-emerald-300">Easy</div>
              <div className="text-xs text-slate-300">Advance interval</div>
            </button>
            <button type="button" onClick={() => onRevisionRate(problem.problemId, 'difficult')} className="p-4 rounded-xl bg-amber-500/15 border border-amber-500/40 text-left">
              <div className="font-bold text-amber-300">Difficult</div>
              <div className="text-xs text-slate-300">Flag Needs Revision</div>
            </button>
            <button type="button" onClick={() => onRevisionRate(problem.problemId, 'forgot')} className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/40 text-left">
              <div className="font-bold text-rose-300">Forgot</div>
              <div className="text-xs text-slate-300">Reset back to 1 day</div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PseudocodeWorkspacePanel({ problem, activeTab, onChangeTab, onCopy, copied }) {
  const tabs = [
    { id: 'brute-pseudo', label: 'Brute-Force Pseudocode' },
    { id: 'optimized-pseudo', label: 'Optimized Pseudocode' },
    { id: 'python', label: 'Python Solution' },
    { id: 'explanation', label: 'Explanation' },
  ];

  const getActiveText = () => {
    if (activeTab === 'brute-pseudo') return problem.bruteForcePseudocode || 'Not applicable (already optimal single pass).';
    if (activeTab === 'optimized-pseudo') return problem.optimizedPseudocode;
    if (activeTab === 'python') return problem.optimizedPython;
    return `${problem.optimizedApproach?.intuition}\n\n${(problem.optimizedApproach?.steps || []).join('\n')}\n\nTime: ${problem.complexity?.time} | Space: ${problem.complexity?.space}`;
  };

  return (
    <div className="rounded-2xl border border-teal-500/35 bg-[#060911] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-900/90 border-b border-slate-800">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onChangeTab(t.id)}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
                activeTab === t.id
                  ? 'bg-teal-500 text-slate-950 font-bold'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onCopy(getActiveText())}
          className="inline-flex items-center gap-1 text-xs font-mono text-slate-300 hover:text-white"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          Copy
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono text-teal-100 whitespace-pre-wrap leading-relaxed">
        {getActiveText()}
      </pre>
    </div>
  );
}
