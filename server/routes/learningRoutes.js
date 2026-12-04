import express from 'express';
import Problem from '../models/Problem.js';
import LearningProgress from '../models/LearningProgress.js';
import RevisionSchedule from '../models/RevisionSchedule.js';
import Bookmark from '../models/Bookmark.js';
import PersonalNote from '../models/PersonalNote.js';
import PracticeAttempt from '../models/PracticeAttempt.js';
import UserSettings from '../models/UserSettings.js';

const router = express.Router();
const REVISION_INTERVALS = [1, 3, 7, 14, 30];

function addDays(base, days) {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

async function touchStudyStreak() {
  const today = todayKey();
  const settings = await UserSettings.findOneAndUpdate(
    { settingsId: 'default' },
    { $setOnInsert: { settingsId: 'default' } },
    { upsert: true, new: true }
  );
  const dates = new Set(settings.activeStudyDates || []);
  if (!dates.has(today)) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yKey = yesterday.toISOString().slice(0, 10);
    const nextStreak = settings.lastActiveDate === yKey ? (settings.studyStreakDays || 0) + 1 : 1;
    return UserSettings.findOneAndUpdate(
      { settingsId: 'default' },
      {
        $addToSet: { activeStudyDates: today },
        $set: { studyStreakDays: nextStreak, lastActiveDate: today },
      },
      { new: true }
    );
  }
  return settings;
}

function deriveStatus(entry) {
  if (entry.status === 'Needs Revision') return 'Needs Revision';
  const recallOk = (entry.recallScore ?? 0) >= 80;
  const patternOk = (entry.patternRecognitionScore ?? 0) >= 80;
  if (entry.independentRecognition && recallOk && patternOk) {
    return 'Mastered';
  }
  if ((entry.stagesCompleted?.length ?? 0) >= 12 && recallOk) {
    return 'Completed';
  }
  if ((entry.solutionAttempts || 0) > 0 || (entry.userPythonDraft && entry.userPythonDraft.trim().length > 25)) {
    if (entry.status === 'Completed' || entry.status === 'Mastered') return entry.status;
    return 'Practiced';
  }
  if ((entry.stagesCompleted?.length ?? 0) > 0 || entry.lastStudied) {
    return 'Learning';
  }
  return 'Not Started';
}

function mapMasteryStatus(status) {
  switch (status) {
    case 'Mastered':
      return 'Mastered';
    case 'Needs Revision':
      return 'Needs Review';
    case 'Completed':
      return 'Completed';
    case 'Learning':
    case 'Practiced':
      return 'In Progress';
    default:
      return 'Unstarted';
  }
}

async function ensureProgressDoc(problemId) {
  let doc = await LearningProgress.findOne({ problemId });
  if (!doc) {
    const prob = await Problem.findOne({ $or: [{ problemId }, { slug: problemId }] }).lean();
    doc = await LearningProgress.findOneAndUpdate(
      { problemId },
      {
        $setOnInsert: {
          problemId,
          title: prob?.title || '',
          category: prob?.category || '',
          difficulty: prob?.difficulty || 'Easy',
          status: 'Not Started',
          masteryStatus: 'Unstarted',
        },
      },
      { upsert: true, new: true }
    );
  }
  return doc;
}

// GET /api/progress
router.get('/progress', async (req, res, next) => {
  try {
    const progress = await LearningProgress.find().lean();
    res.json({ count: progress.length, progress });
  } catch (err) {
    next(err);
  }
});

// POST /api/progress/stage (opening/visiting a section never marks Completed/Mastered!)
router.post('/progress/stage', async (req, res, next) => {
  try {
    const { problemId, stageNumber } = req.body || {};
    if (!problemId || !stageNumber) {
      return res.status(400).json({ error: 'problemId and stageNumber are required.' });
    }
    const existing = await ensureProgressDoc(problemId);
    const now = new Date();
    const nextRev = existing.nextRevision || addDays(now, 1);

    if (!existing.nextRevision) {
      await RevisionSchedule.findOneAndUpdate(
        { problemId },
        {
          $setOnInsert: {
            problemId,
            title: existing.title,
            category: existing.category,
            intervalIndex: 0,
            intervalDays: 1,
            nextRevisionDate: nextRev,
            lastRating: 'initial',
          },
        },
        { upsert: true }
      );
    }

    const updated = await LearningProgress.findOneAndUpdate(
      { problemId },
      {
        $addToSet: { stagesCompleted: Number(stageNumber) },
        $set: { lastStudied: now, nextRevision: nextRev },
      },
      { new: true }
    );

    const status = deriveStatus(updated);
    const masteryStatus = mapMasteryStatus(status);
    const finalDoc = await LearningProgress.findOneAndUpdate(
      { problemId },
      { $set: { status, masteryStatus } },
      { new: true }
    );

    await touchStudyStreak();
    res.json(finalDoc);
  } catch (err) {
    next(err);
  }
});

// POST /api/progress/recall
router.post('/progress/recall', async (req, res, next) => {
  try {
    const { problemId, recallScore = 0, patternScore = 0, independent = false, mode = 'recall', dimensions } = req.body || {};
    if (!problemId) return res.status(400).json({ error: 'problemId is required.' });

    const doc = await ensureProgressDoc(problemId);
    doc.attempts = (doc.attempts || 0) + 1;
    doc.lastStudied = new Date();
    doc.recallScore = Math.max(doc.recallScore ?? 0, Number(recallScore));
    doc.patternRecognitionScore = Math.max(doc.patternRecognitionScore ?? 0, Number(patternScore));
    doc.independentRecognition = doc.independentRecognition || Boolean(independent);
    if (!doc.nextRevision) doc.nextRevision = addDays(new Date(), 1);

    if (doc.status === 'Needs Revision' && doc.recallScore >= 80 && doc.patternRecognitionScore >= 80) {
      doc.status = 'Completed';
    }
    doc.status = deriveStatus(doc);
    doc.masteryStatus = mapMasteryStatus(doc.status);
    await doc.save();

    await PracticeAttempt.create({
      problemId,
      title: doc.title,
      category: doc.category,
      mode,
      score: Number(recallScore),
      passedIndependentCheck: Boolean(independent),
      dimensions,
    });
    await touchStudyStreak();

    res.json(doc);
  } catch (err) {
    next(err);
  }
});

// POST /api/progress/practice (Practice & Interview Modes)
router.post('/progress/practice', async (req, res, next) => {
  try {
    const {
      problemId,
      code = '',
      identifiedPattern = '',
      identifiedDataStructure = '',
      timeComplexityGuess = '',
      score = 0,
      independentPatternMatch = false,
      mode = 'practice',
      dimensions,
    } = req.body || {};
    if (!problemId) return res.status(400).json({ error: 'problemId is required.' });

    const doc = await ensureProgressDoc(problemId);
    doc.attempts = (doc.attempts || 0) + 1;
    doc.solutionAttempts = (doc.solutionAttempts || 0) + 1;
    doc.lastStudied = new Date();
    if (code) doc.userPythonDraft = code;
    doc.patternRecognitionScore = Math.max(doc.patternRecognitionScore ?? 0, Number(score));
    if (independentPatternMatch) {
      doc.independentRecognition = true;
      doc.recallScore = Math.max(doc.recallScore ?? 0, Number(score));
    }
    if (!doc.nextRevision) doc.nextRevision = addDays(new Date(), 1);
    doc.status = deriveStatus(doc);
    doc.masteryStatus = mapMasteryStatus(doc.status);
    await doc.save();

    await PracticeAttempt.create({
      problemId,
      title: doc.title,
      category: doc.category,
      mode,
      score: Number(score),
      submittedCode: code,
      identifiedPattern,
      identifiedDataStructure,
      timeComplexityGuess,
      passedIndependentCheck: Boolean(independentPatternMatch),
      dimensions,
    });
    await touchStudyStreak();

    res.json(doc);
  } catch (err) {
    next(err);
  }
});

// POST /api/progress/draft
router.post('/progress/draft', async (req, res, next) => {
  try {
    const { problemId, userPythonDraft = '' } = req.body || {};
    if (!problemId) return res.status(400).json({ error: 'problemId is required.' });
    const doc = await ensureProgressDoc(problemId);
    doc.userPythonDraft = userPythonDraft;
    await doc.save();
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

// GET & POST /api/revisions
router.get('/revisions', async (req, res, next) => {
  try {
    const schedules = await RevisionSchedule.find().sort({ nextRevisionDate: 1 }).lean();
    res.json({ count: schedules.length, revisions: schedules });
  } catch (err) {
    next(err);
  }
});

router.post('/revisions/rate', async (req, res, next) => {
  try {
    const { problemId, rating } = req.body || {};
    if (!problemId || !['easy', 'difficult', 'forgot'].includes(rating)) {
      return res.status(400).json({ error: "problemId and rating ('easy' | 'difficult' | 'forgot') required." });
    }

    const prog = await ensureProgressDoc(problemId);
    let rev = await RevisionSchedule.findOne({ problemId });
    if (!rev) {
      rev = new RevisionSchedule({
        problemId,
        title: prog.title,
        category: prog.category,
        intervalIndex: 0,
        intervalDays: 1,
        nextRevisionDate: new Date(),
      });
    }

    let idx = rev.intervalIndex ?? 0;
    if (rating === 'easy') {
      idx = Math.min(REVISION_INTERVALS.length - 1, idx + 1);
      prog.independentRecognition = true;
      if (prog.status === 'Needs Revision') prog.status = 'Completed';
    } else if (rating === 'difficult') {
      prog.status = 'Needs Revision';
    } else if (rating === 'forgot') {
      idx = 0;
      prog.status = 'Needs Revision';
      prog.independentRecognition = false;
      rev.forgottenCount = (rev.forgottenCount || 0) + 1;
    }

    const days = REVISION_INTERVALS[idx];
    const nextDate = addDays(new Date(), days);
    rev.intervalIndex = idx;
    rev.intervalDays = days;
    rev.nextRevisionDate = nextDate;
    rev.lastReviewedAt = new Date();
    rev.lastRating = rating;
    rev.reviewCount = (rev.reviewCount || 0) + 1;
    await rev.save();

    prog.attempts = (prog.attempts || 0) + 1;
    prog.lastStudied = new Date();
    prog.nextRevision = nextDate;
    if (rating === 'easy') prog.status = deriveStatus(prog);
    prog.masteryStatus = mapMasteryStatus(prog.status);
    await prog.save();

    await PracticeAttempt.create({
      problemId,
      title: prog.title,
      category: prog.category,
      mode: 'revision',
      score: rating === 'easy' ? 100 : rating === 'difficult' ? 60 : 20,
      passedIndependentCheck: rating === 'easy',
      dimensions: { rating, intervalDays: days },
    });
    await touchStudyStreak();

    res.json({ progress: prog, revision: rev });
  } catch (err) {
    next(err);
  }
});

// Bookmarks CRUD
router.get('/bookmarks', async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find().sort({ createdAt: -1 }).lean();
    res.json({ count: bookmarks.length, bookmarks });
  } catch (err) {
    next(err);
  }
});

router.post('/bookmarks', async (req, res, next) => {
  try {
    const { problemId, title, category, difficulty, tag = 'Important', reason = '' } = req.body || {};
    if (!problemId) return res.status(400).json({ error: 'problemId required.' });
    const saved = await Bookmark.findOneAndUpdate(
      { problemId },
      { $set: { problemId, title, category, difficulty, tag, reason } },
      { upsert: true, new: true, runValidators: true }
    ).lean();
    res.json(saved);
  } catch (err) {
    next(err);
  }
});

router.delete('/bookmarks/:problemId', async (req, res, next) => {
  try {
    await Bookmark.deleteOne({ problemId: req.params.problemId });
    res.json({ deleted: true, problemId: req.params.problemId });
  } catch (err) {
    next(err);
  }
});

// Personal Notes CRUD
router.get('/notes', async (req, res, next) => {
  try {
    const notes = await PersonalNote.find().sort({ updatedAt: -1 }).lean();
    res.json({ count: notes.length, notes });
  } catch (err) {
    next(err);
  }
});

router.put('/notes/:problemId', async (req, res, next) => {
  try {
    const { problemId } = req.params;
    const { content = '', tags = [], title = '', category = '' } = req.body || {};
    const prog = await ensureProgressDoc(problemId);
    prog.notes = content;
    await prog.save();

    const saved = await PersonalNote.findOneAndUpdate(
      { problemId },
      {
        $set: {
          problemId,
          title: title || prog.title,
          category: category || prog.category,
          content,
          tags,
        },
      },
      { upsert: true, new: true }
    ).lean();

    res.json(saved);
  } catch (err) {
    next(err);
  }
});

router.delete('/notes/:problemId', async (req, res, next) => {
  try {
    await PersonalNote.deleteOne({ problemId: req.params.problemId });
    await LearningProgress.updateOne({ problemId: req.params.problemId }, { $set: { notes: '' } });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// Practice Attempts History
router.get('/attempts', async (req, res, next) => {
  try {
    const attempts = await PracticeAttempt.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ count: attempts.length, attempts });
  } catch (err) {
    next(err);
  }
});

// Settings & Mastery Challenge Results
router.get('/settings', async (req, res, next) => {
  try {
    let settings = await UserSettings.findOne({ settingsId: 'default' }).lean();
    if (!settings) {
      settings = (await UserSettings.create({ settingsId: 'default' })).toObject();
    }
    res.json(settings);
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const { learnerName, dailyGoalProblems, hidePatternInColdOpen, defaultVisualizerSpeedMs } = req.body || {};
    const updated = await UserSettings.findOneAndUpdate(
      { settingsId: 'default' },
      { $set: { learnerName, dailyGoalProblems, hidePatternInColdOpen, defaultVisualizerSpeedMs } },
      { upsert: true, new: true, runValidators: true }
    ).lean();
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.post('/settings/mastery-challenge', async (req, res, next) => {
  try {
    const { categorySlug = 'two-pointers', score = 0, answers = {} } = req.body || {};
    let settings = await UserSettings.findOne({ settingsId: 'default' });
    if (!settings) settings = await UserSettings.create({ settingsId: 'default' });

    const prevMap = settings.masteryChallengeResults || {};
    const prevCat = prevMap[categorySlug] || {};
    prevMap[categorySlug] = {
      bestScore: Math.max(prevCat.bestScore ?? 0, Number(score)),
      lastScore: Number(score),
      attempts: (prevCat.attempts || 0) + 1,
      lastAttemptAt: new Date().toISOString(),
      answers,
    };
    settings.masteryChallengeResults = prevMap;
    settings.markModified('masteryChallengeResults');
    await settings.save();

    await PracticeAttempt.create({
      problemId: `mastery-${categorySlug}`,
      title: `Mastery Challenge (${categorySlug})`,
      category: categorySlug,
      mode: 'mastery',
      score: Number(score),
      passedIndependentCheck: Number(score) >= 75,
      dimensions: { answers },
    });
    await touchStudyStreak();

    res.json(settings);
  } catch (err) {
    next(err);
  }
});

// Real MongoDB Analytics Aggregation
router.get('/analytics', async (req, res, next) => {
  try {
    const [problems, progresses, revisions, bookmarks, notes, recentAttempts, settings] = await Promise.all([
      Problem.find({}, { problemId: 1, title: 1, slug: 1, category: 1, difficulty: 1, pattern: 1, verificationStatus: 1, contentReadiness: 1 }).lean(),
      LearningProgress.find().lean(),
      RevisionSchedule.find().sort({ nextRevisionDate: 1 }).lean(),
      Bookmark.countDocuments(),
      PersonalNote.countDocuments(),
      PracticeAttempt.find().sort({ createdAt: -1 }).limit(15).lean(),
      UserSettings.findOne({ settingsId: 'default' }).lean(),
    ]);

    const progMap = new Map(progresses.map((p) => [p.problemId, p]));
    const now = Date.now();

    let completed = 0;
    let mastered = 0;
    let inProgress = 0;
    let needsRevision = 0;
    let notStarted = 0;
    let verifiedLessons = 0;

    const categoryStats = {};
    const patternStats = {};

    for (const p of problems) {
      if (p.verificationStatus === 'verified') verifiedLessons += 1;
      const entry = progMap.get(p.problemId);
      const st = entry?.status || 'Not Started';

      if (st === 'Mastered') {
        mastered += 1;
        completed += 1;
      } else if (st === 'Completed') {
        completed += 1;
      } else if (st === 'Needs Revision') {
        needsRevision += 1;
      } else if (st === 'Learning' || st === 'Practiced') {
        inProgress += 1;
      } else {
        notStarted += 1;
      }

      if (!categoryStats[p.category]) {
        categoryStats[p.category] = { category: p.category, total: 0, completed: 0, mastered: 0, inProgress: 0 };
      }
      categoryStats[p.category].total += 1;
      if (st === 'Completed' || st === 'Mastered') categoryStats[p.category].completed += 1;
      if (st === 'Mastered') categoryStats[p.category].mastered += 1;
      if (st === 'Learning' || st === 'Practiced') categoryStats[p.category].inProgress += 1;

      if (!patternStats[p.pattern]) {
        patternStats[p.pattern] = { pattern: p.pattern, total: 0, attempts: 0, scoreSum: 0, scoreCount: 0, forgotten: 0 };
      }
      patternStats[p.pattern].total += 1;
      if (entry) {
        patternStats[p.pattern].attempts += entry.attempts || 0;
        if (typeof entry.patternRecognitionScore === 'number') {
          patternStats[p.pattern].scoreSum += entry.patternRecognitionScore;
          patternStats[p.pattern].scoreCount += 1;
        }
        if (st === 'Needs Revision') patternStats[p.pattern].forgotten += 1;
      }
    }

    const dueRevisions = revisions.filter((r) => new Date(r.nextRevisionDate).getTime() <= now);
    const recentlyStudied = progresses
      .filter((p) => p.lastStudied)
      .sort((a, b) => new Date(b.lastStudied) - new Date(a.lastStudied))
      .slice(0, 8);

    const weakestPatterns = Object.values(patternStats)
      .filter((x) => x.scoreCount > 0 || x.forgotten > 0)
      .map((x) => ({
        pattern: x.pattern,
        avgScore: x.scoreCount > 0 ? Math.round(x.scoreSum / x.scoreCount) : 0,
        forgotten: x.forgotten,
        total: x.total,
      }))
      .sort((a, b) => a.avgScore - b.avgScore || b.forgotten - a.forgotten)
      .slice(0, 6);

    const total = problems.length;
    res.json({
      totalProblems: total,
      verifiedLessons,
      completed,
      mastered,
      inProgress,
      needsRevision,
      notStarted,
      completionPercentage: total > 0 ? Math.round((completed / total) * 100) : 0,
      bookmarksCount: bookmarks,
      notesCount: notes,
      dueRevisionsCount: dueRevisions.length,
      upcomingRevisions: revisions.slice(0, 10),
      recentlyStudied,
      recentAttempts,
      categoryProgress: Object.values(categoryStats),
      weakestPatterns,
      studyStreakDays: settings?.studyStreakDays || 0,
      settings: settings || { learnerName: 'DSA Cinema Scholar', dailyGoalProblems: 2 },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
