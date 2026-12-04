import React, { useMemo, useState } from 'react';
import { Clapperboard, Search, Film, Users, Play } from 'lucide-react';
import SceneArtwork from '../components/SceneArtwork';

export default function MovieUniversePage({ movies, problems, onOpenProblem }) {
  const [search, setSearch] = useState('');
  const [selectedMovieId, setSelectedMovieId] = useState(movies[0]?.movieId || 'rrr');

  const filteredMovies = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return movies;
    return movies.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        (m.characters || []).some((c) => c.name.toLowerCase().includes(q)) ||
        (m.themes || []).some((t) => t.toLowerCase().includes(q))
    );
  }, [movies, search]);

  const activeMovie =
    movies.find((m) => m.movieId === selectedMovieId) || filteredMovies[0] || movies[0];

  const linkedProblems = useMemo(() => {
    if (!activeMovie) return [];
    return problems.filter((p) => p.movieReference === activeMovie.title);
  }, [problems, activeMovie]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-amber-400">
            <Clapperboard className="w-4 h-4" />
            Strict 63 Approved Telugu Movies Catalog
          </span>
          <h1 className="text-3xl font-display font-bold text-white mt-1">
            Telugu Movie Universe ({movies.length} Approved Films)
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Explore verified characters, real scenes, fictional inspirations, and linked NeetCode problems across your 63-film universe.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search movie, character, theme..."
            className="w-full rounded-lg bg-[#070A10] border border-slate-700 pl-9 pr-3 py-2 text-xs text-white"
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Movie Directory */}
        <div className="lg:col-span-5 cinema-card rounded-2xl p-4 max-h-[680px] overflow-y-auto space-y-2">
          {filteredMovies.map((m) => {
            const count = problems.filter((p) => p.movieReference === m.title).length;
            const active = activeMovie?.movieId === m.movieId;
            return (
              <button
                key={m.movieId}
                type="button"
                onClick={() => setSelectedMovieId(m.movieId)}
                className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-amber-500/15 border-amber-400 text-white'
                    : 'bg-[#070A10] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">
                    {m.order}. {m.title}{' '}
                    <span className="text-xs font-normal text-slate-400">({m.releaseYear})</span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {(m.characters || []).map((c) => c.name).join(', ')}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-teal-300 shrink-0">
                  {count} DSA
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Movie Detail */}
        {activeMovie && (
          <div className="lg:col-span-7 cinema-card rounded-2xl p-6 space-y-5">
            <SceneArtwork
              visualCue={activeMovie.movieId}
              movieTitle={`${activeMovie.title} (${activeMovie.releaseYear})`}
              sceneTitle={activeMovie.verifiedScenes?.[0]?.title || activeMovie.genre}
              sceneType="real_scene"
            />

            <div className="flex flex-wrap gap-2">
              {(activeMovie.themes || []).map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-xs font-mono text-teal-200"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase text-amber-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Characters & Roles
              </h3>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {(activeMovie.characters || []).map((c) => (
                  <div key={c.name} className="p-3 rounded-xl bg-[#070A10] border border-slate-800">
                    <div className="text-sm font-semibold text-white">{c.name}</div>
                    <div className="text-xs text-teal-300">{c.role}</div>
                    {c.traits && <div className="text-[11px] text-slate-400 mt-0.5">{c.traits}</div>}
                  </div>
                ))}
              </div>
            </div>

            {activeMovie.verifiedScenes?.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono uppercase text-teal-300 flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5" /> Verified Film Scenes
                </h3>
                {activeMovie.verifiedScenes.map((sc) => (
                  <div key={sc.title} className="p-3.5 rounded-xl bg-[#070A10] border border-slate-800">
                    <div className="text-sm font-semibold text-amber-200">{sc.title}</div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{sc.summary}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <h3 className="text-xs font-mono uppercase text-amber-300">
                Connected NeetCode Problems ({linkedProblems.length})
              </h3>
              {linkedProblems.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Available in CMS to attach to new or customized lessons.
                </p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {linkedProblems.map((p) => (
                    <button
                      key={p.problemId}
                      type="button"
                      onClick={() => onOpenProblem(p.slug, 'learn')}
                      className="p-3 rounded-xl bg-[#070A10] border border-slate-800 hover:border-teal-400 text-left flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          #{p.order} {p.title}
                        </div>
                        <div className="text-[11px] font-mono text-teal-300 truncate">{p.pattern}</div>
                      </div>
                      <Play className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
