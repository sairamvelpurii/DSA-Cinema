import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './services/api';
import Navbar from './components/Navbar';
import LessonView from './components/LessonView';
import Dashboard from './pages/Dashboard';
import CurriculumPage from './pages/CurriculumPage';
import CategoryExplorerPage from './pages/CategoryExplorerPage';
import MovieUniversePage from './pages/MovieUniversePage';
import DataStructuresAcademyPage from './pages/DataStructuresAcademyPage';
import SortingAcademyPage from './pages/SortingAcademyPage';
import PatternDnaPage from './pages/PatternDnaPage';
import VisualizerHubPage from './pages/VisualizerHubPage';
import MasteryChallengePage from './pages/MasteryChallengePage';
import ContentManagementPage from './pages/ContentManagementPage';
import {
  PracticeArenaPage,
  RecallCenterPage,
  RevisionCenterPage,
  InterviewPage,
} from './pages/TrainingModesPages';
import {
  ProgressAnalyticsPage,
  BookmarksPage,
  PersonalNotesPage,
  SettingsPage,
} from './pages/WorkspacePages';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [previousTab, setPreviousTab] = useState('curriculum');

  // Core catalog data from MongoDB
  const [problems, setProblems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [movies, setMovies] = useState([]);
  const [dataStructures, setDataStructures] = useState([]);
  const [sortingAlgorithms, setSortingAlgorithms] = useState([]);
  const [patterns, setPatterns] = useState([]);

  // User learning state from MongoDB
  const [progressList, setProgressList] = useState([]);
  const [revisions, setRevisions] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [settings, setSettings] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  // Active sub-selections
  const [activeProblem, setActiveProblem] = useState(null);
  const [lessonMode, setLessonMode] = useState('learn');
  const [curriculumCategory, setCurriculumCategory] = useState('All');
  const [dsInitialSlug, setDsInitialSlug] = useState('');
  const [patternInitialSlug, setPatternInitialSlug] = useState('');
  const [masteryCategorySlug, setMasteryCategorySlug] = useState('two-pointers');

  // Connectivity & loading feedback
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(true);
  const [errorBanner, setErrorBanner] = useState('');

  const refreshLearningState = useCallback(async () => {
    try {
      const [progRes, revRes, bmRes, noteRes, attRes, setRes, anaRes] = await Promise.all([
        api.getProgress(),
        api.getRevisions(),
        api.getBookmarks(),
        api.getNotes(),
        api.getAttempts(),
        api.getSettings(),
        api.getAnalytics(),
      ]);
      setProgressList(progRes.progress || []);
      setRevisions(revRes.revisions || []);
      setBookmarks(bmRes.bookmarks || []);
      setNotes(noteRes.notes || []);
      setAttempts(attRes.attempts || []);
      setSettings(setRes || null);
      setAnalytics(anaRes || null);
    } catch (err) {
      setErrorBanner(err.message || 'Failed to sync learning state from MongoDB.');
    }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorBanner('');
    try {
      const health = await api.health();
      setDbConnected(Boolean(health?.ok || health?.dbState === 'connected' || health?.status === 'ok'));

      const [
        probRes,
        catRes,
        movRes,
        dsRes,
        sortRes,
        patRes,
      ] = await Promise.all([
        api.getProblems({ summaryOnly: true }),
        api.getCategories(),
        api.getMovies(),
        api.getDataStructures(),
        api.getSortingAlgorithms(),
        api.getPatterns(),
      ]);

      setProblems(probRes.problems || []);
      setCategories(catRes.categories || []);
      setMovies(movRes.movies || []);
      setDataStructures(dsRes.dataStructures || []);
      setSortingAlgorithms(sortRes.sortingAlgorithms || []);
      setPatterns(patRes.patterns || []);

      await refreshLearningState();
    } catch (err) {
      setDbConnected(false);
      setErrorBanner(
        err.message || 'Cannot reach Express/MongoDB backend on http://localhost:5000. Run mongod, npm run seed, and npm run dev:full.'
      );
    } finally {
      setLoading(false);
    }
  }, [refreshLearningState]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const progressMap = useMemo(() => {
    const map = {};
    for (const entry of progressList) {
      map[entry.problemId] = entry;
    }
    return map;
  }, [progressList]);

  const bookmarkSet = useMemo(
    () => new Set(bookmarks.map((b) => b.problemId)),
    [bookmarks]
  );

  const dueRevisionCount = useMemo(() => {
    const now = Date.now();
    return revisions.filter((rev) => {
      const st = progressMap[rev.problemId]?.status;
      return st === 'Needs Revision' || new Date(rev.nextRevisionDate).getTime() <= now;
    }).length;
  }, [revisions, progressMap]);

  const handleNavigate = (tab) => {
    if (tab !== 'lesson') {
      setPreviousTab(tab);
      if (tab === 'curriculum') {
        setCurriculumCategory('All');
      }
      setActiveProblem(null);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProblem = async (slugOrId, mode = 'learn') => {
    try {
      setErrorBanner('');
      const full = await api.getProblem(slugOrId);
      setActiveProblem(full);
      setLessonMode(mode);
      if (activeTab !== 'lesson') {
        setPreviousTab(activeTab);
      }
      setActiveTab('lesson');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorBanner(err.message || `Failed to load lesson "${slugOrId}" from MongoDB.`);
    }
  };

  const handleStageVisit = async (problemId, stageNumber) => {
    try {
      await api.recordStage(problemId, stageNumber);
      await refreshLearningState();
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleSaveRecall = async (payload) => {
    try {
      await api.recordRecall(payload);
      await refreshLearningState();
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleSavePractice = async (payload) => {
    try {
      await api.recordPractice(payload);
      await refreshLearningState();
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleRevisionRate = async (problemId, rating) => {
    try {
      await api.rateRevision(problemId, rating);
      await refreshLearningState();
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleToggleBookmark = async (problem) => {
    try {
      if (bookmarkSet.has(problem.problemId)) {
        await api.removeBookmark(problem.problemId);
      } else {
        await api.addBookmark({
          problemId: problem.problemId,
          title: problem.title,
          category: problem.category,
          difficulty: problem.difficulty,
        });
      }
      await refreshLearningState();
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleRemoveBookmark = async (problemId) => {
    try {
      await api.removeBookmark(problemId);
      await refreshLearningState();
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleSaveNote = async (problemId, payload) => {
    try {
      await api.saveNote(problemId, payload);
      await refreshLearningState();
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleDeleteNote = async (problemId) => {
    try {
      await api.deleteNote(problemId);
      await refreshLearningState();
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleSaveDraft = async (problemId, code) => {
    try {
      await api.saveDraft(problemId, code);
      await refreshLearningState();
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleSaveSettings = async (payload) => {
    try {
      const updated = await api.updateSettings(payload);
      setSettings(updated);
      await refreshLearningState();
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleSaveMasteryChallenge = async (categorySlug, score, answers) => {
    try {
      await api.saveMasteryChallenge({ categorySlug, score, answers });
      await refreshLearningState();
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleReloadAfterCms = async () => {
    await loadAll();
    if (activeProblem?.slug) {
      try {
        const refreshed = await api.getProblem(activeProblem.slug);
        setActiveProblem(refreshed);
      } catch {
        // Ignore if slug changed
      }
    }
  };

  return (
    <Navbar
      activeTab={activeTab === 'lesson' ? previousTab : activeTab}
      onNavigate={handleNavigate}
      dueRevisionCount={dueRevisionCount}
      masteredCount={analytics?.mastered || 0}
      totalCount={analytics?.totalProblems || problems.length || 250}
      dbConnected={dbConnected}
    >
      {errorBanner && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-200">
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={loadAll}
              className="px-3 py-1 rounded-lg bg-rose-500/20 border border-rose-400/50 text-rose-100 hover:bg-rose-500/30"
            >
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-teal-400 border-t-transparent animate-spin mx-auto" />
          <p className="text-sm font-mono text-slate-400">
            Loading DSA Cinema from MongoDB...
          </p>
        </div>
      ) : (
        <>
          {activeTab === 'lesson' && activeProblem && (
            <LessonView
              key={activeProblem.problemId}
              problem={activeProblem}
              progress={progressMap[activeProblem.problemId]}
              isBookmarked={bookmarkSet.has(activeProblem.problemId)}
              initialMode={lessonMode}
              defaultSpeedMs={settings?.defaultVisualizerSpeedMs || 900}
              hidePatternInColdOpen={settings?.hidePatternInColdOpen ?? true}
              onBack={() => {
                setActiveProblem(null);
                setActiveTab(previousTab || 'curriculum');
              }}
              onNavigate={handleNavigate}
              onOpenDataStructure={(slug) => {
                setDsInitialSlug(slug);
                setActiveProblem(null);
                setActiveTab('data-structures');
              }}
              onOpenPattern={(slug) => {
                setPatternInitialSlug(slug);
                setActiveProblem(null);
                setActiveTab('patterns');
              }}
              onStageVisit={handleStageVisit}
              onSaveRecall={handleSaveRecall}
              onSavePractice={handleSavePractice}
              onRevisionRate={handleRevisionRate}
              onToggleBookmark={handleToggleBookmark}
              onSaveNote={handleSaveNote}
              onSaveDraft={handleSaveDraft}
            />
          )}

          {activeTab === 'dashboard' && (
            <Dashboard
              analytics={analytics}
              problems={problems}
              categories={categories}
              onOpenProblem={handleOpenProblem}
              onNavigate={(tab) => handleNavigate(tab)}
            />
          )}

          {activeTab === 'curriculum' && (
            <CurriculumPage
              key={curriculumCategory}
              problems={problems}
              categories={categories}
              progressMap={progressMap}
              initialCategory={curriculumCategory}
              onOpenProblem={handleOpenProblem}
            />
          )}

          {activeTab === 'categories' && (
            <CategoryExplorerPage
              categories={categories}
              problems={problems}
              progressMap={progressMap}
              onSelectCategory={(catTitle) => {
                setCurriculumCategory(catTitle);
                setPreviousTab('curriculum');
                setActiveTab('curriculum');
              }}
              onOpenMastery={(catSlug) => {
                setMasteryCategorySlug(catSlug);
                setPreviousTab('mastery');
                setActiveTab('mastery');
              }}
              onOpenPattern={(patSlug) => {
                setPatternInitialSlug(patSlug);
                setPreviousTab('patterns');
                setActiveTab('patterns');
              }}
            />
          )}

          {activeTab === 'movies' && (
            <MovieUniversePage
              movies={movies}
              problems={problems}
              onOpenProblem={handleOpenProblem}
            />
          )}

          {activeTab === 'data-structures' && (
            <DataStructuresAcademyPage
              key={dsInitialSlug || 'ds'}
              dataStructures={dataStructures}
              problems={problems}
              initialSlug={dsInitialSlug}
              onOpenProblem={handleOpenProblem}
            />
          )}

          {activeTab === 'sorting' && (
            <SortingAcademyPage sortingAlgorithms={sortingAlgorithms} />
          )}

          {activeTab === 'patterns' && (
            <PatternDnaPage
              key={patternInitialSlug || 'patterns'}
              patterns={patterns}
              problems={problems}
              initialSlug={patternInitialSlug}
              onOpenProblem={handleOpenProblem}
            />
          )}

          {activeTab === 'visualizer' && (
            <VisualizerHubPage
              problems={problems}
              defaultSpeedMs={settings?.defaultVisualizerSpeedMs || 900}
            />
          )}

          {activeTab === 'recall' && (
            <RecallCenterPage
              problems={problems}
              onOpenProblem={handleOpenProblem}
            />
          )}

          {activeTab === 'practice' && (
            <PracticeArenaPage
              problems={problems}
              onOpenProblem={handleOpenProblem}
            />
          )}

          {activeTab === 'revisions' && (
            <RevisionCenterPage
              revisions={revisions}
              progressMap={progressMap}
              problems={problems}
              onRateRevision={handleRevisionRate}
              onOpenProblem={handleOpenProblem}
            />
          )}

          {activeTab === 'interview' && (
            <InterviewPage
              problems={problems}
              onSaveInterview={handleSavePractice}
            />
          )}

          {activeTab === 'mastery' && (
            <MasteryChallengePage
              categories={categories}
              initialCategorySlug={masteryCategorySlug}
              savedResults={settings?.masteryChallengeResults || {}}
              onSaveResult={handleSaveMasteryChallenge}
            />
          )}

          {activeTab === 'analytics' && (
            <ProgressAnalyticsPage
              analytics={analytics}
              attempts={attempts}
            />
          )}

          {activeTab === 'bookmarks' && (
            <BookmarksPage
              bookmarks={bookmarks}
              onRemoveBookmark={handleRemoveBookmark}
              onOpenProblem={handleOpenProblem}
            />
          )}

          {activeTab === 'notes' && (
            <PersonalNotesPage
              notes={notes}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
              onOpenProblem={handleOpenProblem}
            />
          )}

          {activeTab === 'cms' && (
            <ContentManagementPage
              problems={problems}
              categories={categories}
              movies={movies}
              dataStructures={dataStructures}
              sortingAlgorithms={sortingAlgorithms}
              onReloadAll={handleReloadAfterCms}
              onPreviewLesson={(slug) => handleOpenProblem(slug, 'learn')}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
              settings={settings}
              onSaveSettings={handleSaveSettings}
            />
          )}
        </>
      )}
    </Navbar>
  );
}
