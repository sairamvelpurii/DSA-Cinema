import React, { useState } from 'react';
import { BarChart3, Bookmark, StickyNote, Settings, Trash2, Play, Save } from 'lucide-react';

export function ProgressAnalyticsPage({ analytics, attempts }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <span className="text-xs font-mono uppercase text-teal-400 flex items-center gap-1.5">
          <BarChart3 className="w-4 h-4" /> Real MongoDB Telemetry
        </span>
        <h1 className="text-3xl font-display font-bold text-white mt-1">Progress Analytics</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="cinema-card rounded-xl p-4">
          <div className="text-xs font-mono text-slate-400">VERIFIED LESSONS</div>
          <div className="text-2xl font-display font-bold text-emerald-300 mt-1">
            {analytics?.verifiedLessons || 0} / {analytics?.totalProblems || 250}
          </div>
        </div>
        <div className="cinema-card rounded-xl p-4">
          <div className="text-xs font-mono text-slate-400">MASTERED PROBLEMS</div>
          <div className="text-2xl font-display font-bold text-amber-300 mt-1">
            {analytics?.mastered || 0}
          </div>
        </div>
        <div className="cinema-card rounded-xl p-4">
          <div className="text-xs font-mono text-slate-400">BOOKMARKS / NOTES</div>
          <div className="text-2xl font-display font-bold text-teal-300 mt-1">
            {analytics?.bookmarksCount || 0} / {analytics?.notesCount || 0}
          </div>
        </div>
        <div className="cinema-card rounded-xl p-4">
          <div className="text-xs font-mono text-slate-400">STUDY STREAK</div>
          <div className="text-2xl font-display font-bold text-white mt-1">
            {analytics?.studyStreakDays || 0} days
          </div>
        </div>
      </div>

      <div className="cinema-card rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-display font-bold text-white">Category Completion Breakdown</h2>
        <div className="space-y-3">
          {(analytics?.categoryProgress || []).map((cat) => {
            const pct = cat.total ? Math.round((cat.completed / cat.total) * 100) : 0;
            return (
              <div key={cat.category} className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-white">{cat.category}</span>
                  <span className="text-teal-300">
                    {cat.completed}/{cat.total} completed · {cat.mastered} mastered ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-teal-400 to-amber-400" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="cinema-card rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-display font-bold text-white">Recent Attempts Log (MongoDB)</h2>
        {attempts.length === 0 ? (
          <p className="text-xs text-slate-400">No Recall, Practice, Revision, or Interview attempts recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {attempts.slice(0, 12).map((a) => (
              <div key={a._id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#070A10] border border-slate-800 text-xs font-mono">
                <span className="text-white">{a.title || a.problemId}</span>
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded bg-slate-900 text-amber-300 uppercase">{a.mode}</span>
                  <span className="text-teal-300">Score: {a.score}%</span>
                  <span className="text-slate-500">{new Date(a.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function BookmarksPage({ bookmarks, onRemoveBookmark, onOpenProblem }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <span className="text-xs font-mono uppercase text-amber-400 flex items-center gap-1.5">
          <Bookmark className="w-4 h-4" /> MongoDB Bookmarks
        </span>
        <h1 className="text-3xl font-display font-bold text-white mt-1">Saved Problems ({bookmarks.length})</h1>
      </div>

      {bookmarks.length === 0 ? (
        <div className="cinema-card rounded-2xl p-10 text-center text-sm text-slate-400">
          No bookmarked problems yet. Click &quot;Bookmark&quot; inside any problem lesson to save it here.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {bookmarks.map((b) => (
            <div key={b.problemId} className="cinema-card rounded-2xl p-5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono text-slate-400">{b.category} · {b.difficulty}</div>
                <div className="text-lg font-display font-bold text-white">{b.title}</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenProblem(b.problemId, 'learn')}
                  className="px-3 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs inline-flex items-center gap-1"
                >
                  <Play className="w-3 h-3 fill-current" /> Open
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveBookmark(b.problemId)}
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function PersonalNotesPage({ notes, onSaveNote, onDeleteNote, onOpenProblem }) {
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState('');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <span className="text-xs font-mono uppercase text-teal-400 flex items-center gap-1.5">
          <StickyNote className="w-4 h-4" /> MongoDB Personal Notes
        </span>
        <h1 className="text-3xl font-display font-bold text-white mt-1">Study Notes ({notes.length})</h1>
      </div>

      {notes.length === 0 ? (
        <div className="cinema-card rounded-2xl p-10 text-center text-sm text-slate-400">
          No notes saved yet. Write notes inside Section 10 of any lesson.
        </div>
      ) : (
        <div className="space-y-4">
          {notes.map((n) => (
            <div key={n.problemId} className="cinema-card rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-mono text-amber-300">{n.category}</span>
                  <h2 className="text-lg font-display font-bold text-white">{n.title || n.problemId}</h2>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenProblem(n.problemId, 'learn')}
                    className="px-3 py-1 rounded bg-slate-800 text-xs text-teal-300"
                  >
                    Open Lesson
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(n.problemId);
                      setDraft(n.content);
                    }}
                    className="px-3 py-1 rounded bg-slate-800 text-xs text-amber-300"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(n.problemId)}
                    className="p-1.5 rounded bg-slate-900 text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {editingId === n.problemId ? (
                <div className="space-y-2">
                  <textarea
                    rows={3}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="w-full rounded-lg bg-[#070A10] border border-slate-700 p-3 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onSaveNote(n.problemId, { content: draft, title: n.title, category: n.category });
                      setEditingId(null);
                    }}
                    className="px-4 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs"
                  >
                    Save Update
                  </button>
                </div>
              ) : (
                <p className="text-sm text-slate-200 whitespace-pre-wrap">{n.content}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SettingsPage({ settings, onSaveSettings }) {
  const [name, setName] = useState(settings?.learnerName || 'DSA Cinema Scholar');
  const [dailyGoal, setDailyGoal] = useState(settings?.dailyGoalProblems || 2);
  const [hidePattern, setHidePattern] = useState(settings?.hidePatternInColdOpen ?? true);
  const [speedMs, setSpeedMs] = useState(settings?.defaultVisualizerSpeedMs || 900);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    onSaveSettings({
      learnerName: name,
      dailyGoalProblems: Number(dailyGoal),
      hidePatternInColdOpen: Boolean(hidePattern),
      defaultVisualizerSpeedMs: Number(speedMs),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <span className="text-xs font-mono uppercase text-teal-400 flex items-center gap-1.5">
          <Settings className="w-4 h-4" /> MongoDB User Settings
        </span>
        <h1 className="text-3xl font-display font-bold text-white mt-1">Learning Preferences</h1>
      </div>

      <form onSubmit={handleSave} className="cinema-card rounded-2xl p-6 space-y-5">
        <div>
          <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">Learner Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">Daily Problem Goal</label>
          <input
            type="number"
            min="1"
            max="20"
            value={dailyGoal}
            onChange={(e) => setDailyGoal(e.target.value)}
            className="w-32 rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-sm font-mono text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">Default Visualizer Step Speed</label>
          <select
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-sm text-white"
          >
            <option value={1600}>0.5x Slow (1600ms)</option>
            <option value={900}>1x Standard (900ms)</option>
            <option value={450}>2x Fast (450ms)</option>
          </select>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={hidePattern}
            onChange={(e) => setHidePattern(e.target.checked)}
            className="rounded border-slate-600 bg-slate-900 text-teal-500"
          />
          Hide pattern badge during Sections 1–3 (Cold Open spoiler guard)
        </label>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm"
          >
            <Save className="w-4 h-4" /> Save Settings to MongoDB
          </button>
          {saved && <span className="text-xs font-mono text-emerald-400">Saved!</span>}
        </div>
      </form>
    </div>
  );
}
