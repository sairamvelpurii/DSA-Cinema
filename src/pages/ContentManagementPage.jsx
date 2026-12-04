import React, { useEffect, useState } from 'react';
import { Database, Download, Upload, Save, Eye, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

export default function ContentManagementPage({
  problems,
  categories,
  movies,
  dataStructures,
  sortingAlgorithms,
  onReloadAll,
  onPreviewLesson,
}) {
  const [cmsTab, setCmsTab] = useState('problems'); // 'problems' | 'movies' | 'ds' | 'sorting' | 'backup'
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [diffFilter, setDiffFilter] = useState('All');

  const [selectedSlug, setSelectedSlug] = useState(problems[0]?.slug || '');
  const [editorDoc, setEditorDoc] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);

  // Import/Export state
  const [importJson, setImportJson] = useState('');
  const [overwriteVerified, setOverwriteVerified] = useState(false);

  // Movie / DS / Sorting editor state
  const [selectedMovieId, setSelectedMovieId] = useState(movies[0]?.movieId || '');
  const [movieDraft, setMovieDraft] = useState(null);
  const [selectedDsSlug, setSelectedDsSlug] = useState(dataStructures[0]?.slug || '');
  const [dsDraft, setDsDraft] = useState(null);
  const [selectedSortSlug, setSelectedSortSlug] = useState(sortingAlgorithms[0]?.slug || '');
  const [sortDraft, setSortDraft] = useState(null);

  useEffect(() => {
    if (!selectedSlug) return;
    api.getProblem(selectedSlug).then(setEditorDoc).catch(() => {});
  }, [selectedSlug]);

  useEffect(() => {
    const m = movies.find((x) => x.movieId === selectedMovieId);
    if (m) setMovieDraft(JSON.parse(JSON.stringify(m)));
  }, [selectedMovieId, movies]);

  useEffect(() => {
    const d = dataStructures.find((x) => x.slug === selectedDsSlug);
    if (d) setDsDraft(JSON.parse(JSON.stringify(d)));
  }, [selectedDsSlug, dataStructures]);

  useEffect(() => {
    const s = sortingAlgorithms.find((x) => x.slug === selectedSortSlug);
    if (s) setSortDraft(JSON.parse(JSON.stringify(s)));
  }, [selectedSortSlug, sortingAlgorithms]);

  const filteredProblems = problems.filter((p) => {
    if (catFilter !== 'All' && p.category !== catFilter) return false;
    if (diffFilter !== 'All' && p.difficulty !== diffFilter) return false;
    if (search.trim() && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const saveProblem = async () => {
    if (!editorDoc) return;
    try {
      const updated = await api.updateProblem(editorDoc.slug, editorDoc);
      setEditorDoc(updated);
      setStatusMsg({ type: 'ok', text: `Saved '${updated.title}' to MongoDB!` });
      onReloadAll();
    } catch (err) {
      setStatusMsg({ type: 'err', text: err.message });
    }
  };

  const handleExport = async () => {
    try {
      const payload = await api.exportCms();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dsa-cinema-curriculum-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg({ type: 'ok', text: `Exported all ${payload.counts.problems} lessons from MongoDB!` });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err.message });
    }
  };

  const handleImport = async () => {
    try {
      const parsed = JSON.parse(importJson);
      const list = Array.isArray(parsed) ? parsed : parsed.problems || [];
      const res = await api.importCms({ problems: list, overwriteVerified });
      setStatusMsg({ type: 'ok', text: res.message });
      setImportJson('');
      onReloadAll();
    } catch (err) {
      setStatusMsg({ type: 'err', text: err.message });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase text-teal-400 flex items-center gap-1.5">
            <Database className="w-4 h-4" /> MongoDB Database Content Management
          </span>
          <h1 className="text-3xl font-display font-bold text-white mt-1">
            Curriculum, Stories, Pseudocode & Python CMS
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'problems', label: 'Problems (250)' },
            { id: 'movies', label: 'Movies (63)' },
            { id: 'ds', label: 'Data Structures (20)' },
            { id: 'sorting', label: 'Sorting (10)' },
            { id: 'backup', label: 'JSON Export / Import' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCmsTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                cmsTab === t.id
                  ? 'bg-teal-500 text-slate-950 border-teal-400 font-semibold'
                  : 'bg-slate-900 border-slate-800 text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
          }`}
        >
          {statusMsg.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {statusMsg.text}
        </div>
      )}

      {/* PROBLEMS EDITOR */}
      {cmsTab === 'problems' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 cinema-card rounded-2xl p-4 space-y-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 250 problems..."
              className="w-full rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-xs text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="rounded-lg bg-[#070A10] border border-slate-700 px-2 py-1.5 text-xs text-white"
              >
                <option value="All">All Categories</option>
                {categories.map((c) => <option key={c.slug} value={c.title}>{c.title}</option>)}
              </select>
              <select
                value={diffFilter}
                onChange={(e) => setDiffFilter(e.target.value)}
                className="rounded-lg bg-[#070A10] border border-slate-700 px-2 py-1.5 text-xs text-white"
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div className="max-h-[540px] overflow-y-auto space-y-1">
              {filteredProblems.map((p) => (
                <button
                  key={p.problemId}
                  type="button"
                  onClick={() => setSelectedSlug(p.slug)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs border ${
                    selectedSlug === p.slug
                      ? 'bg-teal-500/15 border-teal-400 text-teal-200'
                      : 'bg-[#070A10] border-slate-800 text-slate-300'
                  }`}
                >
                  #{p.order} {p.title}
                </button>
              ))}
            </div>
          </div>

          {editorDoc && (
            <div className="lg:col-span-8 cinema-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-display font-bold text-white">
                  Editing: #{editorDoc.order} {editorDoc.title}
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onPreviewLesson(editorDoc.slug, 'learn')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-amber-300"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview Lesson
                  </button>
                  <button
                    type="button"
                    onClick={saveProblem}
                    className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs"
                  >
                    <Save className="w-3.5 h-3.5" /> Save to MongoDB
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-mono text-slate-400 mb-1">Approved Telugu Movie</label>
                  <select
                    value={editorDoc.movieReference || ''}
                    onChange={(e) => setEditorDoc({ ...editorDoc, movieReference: e.target.value || null })}
                    className="w-full rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-white"
                  >
                    <option value="">Original Fictional Scenario</option>
                    {movies.map((m) => <option key={m.movieId} value={m.title}>{m.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-slate-400 mb-1">Main Character Names</label>
                  <input
                    type="text"
                    value={editorDoc.characters?.main || ''}
                    onChange={(e) =>
                      setEditorDoc({
                        ...editorDoc,
                        characters: { ...(editorDoc.characters || {}), main: e.target.value },
                      })
                    }
                    className="w-full rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block font-mono text-slate-400 mb-1">Scene Identification & Opening Narrative</label>
                <input
                  type="text"
                  value={editorDoc.story?.sceneIdentification || ''}
                  onChange={(e) =>
                    setEditorDoc({ ...editorDoc, story: { ...editorDoc.story, sceneIdentification: e.target.value } })
                  }
                  className="w-full rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-white mb-2"
                />
                <textarea
                  rows={3}
                  value={editorDoc.story?.opening || ''}
                  onChange={(e) =>
                    setEditorDoc({ ...editorDoc, story: { ...editorDoc.story, opening: e.target.value } })
                  }
                  className="w-full rounded-lg bg-[#070A10] border border-slate-700 p-3 text-white"
                />
              </div>

              <div className="text-xs">
                <label className="block font-mono text-slate-400 mb-1">Pattern Reasoning & Critical Clue</label>
                <textarea
                  rows={2}
                  value={editorDoc.criticalClue || ''}
                  onChange={(e) => setEditorDoc({ ...editorDoc, criticalClue: e.target.value })}
                  className="w-full rounded-lg bg-[#070A10] border border-slate-700 p-2.5 text-white mb-2"
                />
                <textarea
                  rows={2}
                  value={editorDoc.patternReasoning?.whyItApplies || ''}
                  onChange={(e) =>
                    setEditorDoc({
                      ...editorDoc,
                      patternReasoning: { ...editorDoc.patternReasoning, whyItApplies: e.target.value },
                    })
                  }
                  className="w-full rounded-lg bg-[#070A10] border border-slate-700 p-2.5 text-white"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-mono text-amber-300 mb-1">Optimized Pseudocode</label>
                  <textarea
                    rows={8}
                    value={editorDoc.optimizedPseudocode || ''}
                    onChange={(e) => setEditorDoc({ ...editorDoc, optimizedPseudocode: e.target.value })}
                    className="w-full rounded-lg bg-[#05080F] border border-slate-700 p-3 font-mono text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-mono text-teal-300 mb-1">Optimized Python 3</label>
                  <textarea
                    rows={8}
                    value={editorDoc.optimizedPython || ''}
                    onChange={(e) => setEditorDoc({ ...editorDoc, optimizedPython: e.target.value })}
                    className="w-full rounded-lg bg-[#05080F] border border-slate-700 p-3 font-mono text-teal-100"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MOVIES EDITOR */}
      {cmsTab === 'movies' && movieDraft && (
        <div className="cinema-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap justify-between gap-3">
            <select
              value={selectedMovieId}
              onChange={(e) => setSelectedMovieId(e.target.value)}
              className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-sm text-white"
            >
              {movies.map((m) => <option key={m.movieId} value={m.movieId}>{m.order}. {m.title}</option>)}
            </select>
            <button
              type="button"
              onClick={async () => {
                await api.updateMovie(movieDraft.movieId, movieDraft);
                setStatusMsg({ type: 'ok', text: `Updated ${movieDraft.title} in MongoDB!` });
                onReloadAll();
              }}
              className="px-4 py-2 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs inline-flex items-center gap-1"
            >
              <Save className="w-3.5 h-3.5" /> Save Movie
            </button>
          </div>
          <textarea
            rows={10}
            value={JSON.stringify({ characters: movieDraft.characters, verifiedScenes: movieDraft.verifiedScenes, themes: movieDraft.themes }, null, 2)}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value);
                setMovieDraft({ ...movieDraft, ...parsed });
              } catch {
                // ignore invalid intermediate JSON while typing
              }
            }}
            className="w-full rounded-xl bg-[#05080F] border border-slate-700 p-4 font-mono text-xs text-teal-100"
          />
        </div>
      )}

      {/* DATA STRUCTURES EDITOR */}
      {cmsTab === 'ds' && dsDraft && (
        <div className="cinema-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap justify-between gap-3">
            <select
              value={selectedDsSlug}
              onChange={(e) => setSelectedDsSlug(e.target.value)}
              className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-sm text-white"
            >
              {dataStructures.map((d) => <option key={d.slug} value={d.slug}>{d.order}. {d.name}</option>)}
            </select>
            <button
              type="button"
              onClick={async () => {
                await api.updateDataStructure(dsDraft.slug, dsDraft);
                setStatusMsg({ type: 'ok', text: `Updated Data Structure ${dsDraft.name}!` });
                onReloadAll();
              }}
              className="px-4 py-2 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs inline-flex items-center gap-1"
            >
              <Save className="w-3.5 h-3.5" /> Save Data Structure
            </button>
          </div>
          <textarea
            rows={5}
            value={dsDraft.whatItIs}
            onChange={(e) => setDsDraft({ ...dsDraft, whatItIs: e.target.value })}
            className="w-full rounded-xl bg-[#070A10] border border-slate-700 p-3 text-sm text-white"
          />
          <textarea
            rows={8}
            value={dsDraft.pythonImplementation}
            onChange={(e) => setDsDraft({ ...dsDraft, pythonImplementation: e.target.value })}
            className="w-full rounded-xl bg-[#05080F] border border-slate-700 p-3 font-mono text-xs text-teal-100"
          />
        </div>
      )}

      {/* SORTING EDITOR */}
      {cmsTab === 'sorting' && sortDraft && (
        <div className="cinema-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap justify-between gap-3">
            <select
              value={selectedSortSlug}
              onChange={(e) => setSelectedSortSlug(e.target.value)}
              className="rounded-lg bg-[#070A10] border border-slate-700 px-3 py-2 text-sm text-white"
            >
              {sortingAlgorithms.map((s) => <option key={s.slug} value={s.slug}>{s.order}. {s.name}</option>)}
            </select>
            <button
              type="button"
              onClick={async () => {
                await api.updateSortingAlgorithm(sortDraft.slug, sortDraft);
                setStatusMsg({ type: 'ok', text: `Updated ${sortDraft.name}!` });
                onReloadAll();
              }}
              className="px-4 py-2 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs inline-flex items-center gap-1"
            >
              <Save className="w-3.5 h-3.5" /> Save Sorting Lesson
            </button>
          </div>
          <textarea
            rows={4}
            value={sortDraft.intuitiveExplanation}
            onChange={(e) => setSortDraft({ ...sortDraft, intuitiveExplanation: e.target.value })}
            className="w-full rounded-xl bg-[#070A10] border border-slate-700 p-3 text-sm text-white"
          />
          <textarea
            rows={8}
            value={sortDraft.pythonImplementation}
            onChange={(e) => setSortDraft({ ...sortDraft, pythonImplementation: e.target.value })}
            className="w-full rounded-xl bg-[#05080F] border border-slate-700 p-3 font-mono text-xs text-teal-100"
          />
        </div>
      )}

      {/* JSON EXPORT & PROTECTED IMPORT */}
      {cmsTab === 'backup' && (
        <div className="cinema-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-display font-bold text-white">Export Full MongoDB Curriculum JSON</h2>
              <p className="text-xs text-slate-400">Includes all 250 problems, 63 movies, 20 DS, 10 Sorting, and 26 Patterns.</p>
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 text-slate-950 font-semibold text-xs"
            >
              <Download className="w-4 h-4" /> Download Full Backup JSON
            </button>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-amber-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Protected Lesson Import
            </h3>
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={overwriteVerified}
                onChange={(e) => setOverwriteVerified(e.target.checked)}
              />
              Allow overwriting already-verified lessons (unchecked by default to prevent accidental data loss)
            </label>
            <textarea
              rows={7}
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              placeholder="Paste exported JSON array or { problems: [...] } here..."
              className="w-full rounded-xl bg-[#05080F] border border-slate-700 p-3 font-mono text-xs text-white"
            />
            <button
              type="button"
              disabled={!importJson.trim()}
              onClick={handleImport}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-400 disabled:opacity-40 text-slate-950 font-semibold text-xs"
            >
              <Upload className="w-3.5 h-3.5" /> Run Protected Import
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
