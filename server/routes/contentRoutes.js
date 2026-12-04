import express from 'express';
import Problem from '../models/Problem.js';
import Category from '../models/Category.js';
import MovieReference from '../models/MovieReference.js';
import DataStructure from '../models/DataStructure.js';
import SortingAlgorithm from '../models/SortingAlgorithm.js';
import AlgorithmPattern from '../models/AlgorithmPattern.js';
import { APPROVED_TELUGU_MOVIES, isApprovedMovieOrFictional } from '../config/approvedMovies.js';

const router = express.Router();

function computeReadiness(doc) {
  const storyOk = Boolean(
    doc.story?.opening &&
      doc.story?.mission &&
      doc.story?.conflict &&
      doc.story?.criticalDecision &&
      doc.story?.memoryTrigger &&
      Array.isArray(doc.story?.mapping) &&
      doc.story.mapping.length >= 2
  );
  const explanationOk = Boolean(
    doc.summary &&
      doc.pattern &&
      doc.patternReasoning?.whyItApplies &&
      doc.optimizedApproach?.intuition
  );
  const pseudocodeOk = Boolean(doc.optimizedPseudocode && doc.optimizedPseudocode.trim().length > 15);
  const pythonOk = Boolean(doc.optimizedPython && doc.optimizedPython.trim().length > 15);
  const vizOk = Boolean(doc.visualizationConfig?.supported);
  const verified = Boolean(storyOk && explanationOk && pseudocodeOk && pythonOk);

  return {
    contentReadiness: {
      curriculumRegistered: true,
      storyCompleted: storyOk,
      explanationCompleted: explanationOk,
      pseudocodeCompleted: pseudocodeOk,
      pythonCompleted: pythonOk,
      visualizationCompleted: vizOk,
      lessonVerified: verified,
    },
    verificationStatus: verified ? 'verified' : storyOk || explanationOk ? 'in_progress' : 'registered',
  };
}

// GET /api/problems
router.get('/problems', async (req, res, next) => {
  try {
    const { category, difficulty, search, verificationStatus, summaryOnly } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (difficulty && difficulty !== 'All') filter.difficulty = difficulty;
    if (verificationStatus && verificationStatus !== 'All') {
      filter.verificationStatus = verificationStatus;
    }
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: rx },
        { category: rx },
        { pattern: rx },
        { movieReference: rx },
        { summary: rx },
      ];
    }

    const projection =
      summaryOnly === 'true'
        ? {
            problemId: 1,
            order: 1,
            leetcodeNumber: 1,
            title: 1,
            slug: 1,
            category: 1,
            difficulty: 1,
            originalUrl: 1,
            neetcodeUrl: 1,
            summary: 1,
            movieReference: 1,
            sceneType: 1,
            characters: 1,
            'story.sceneIdentification': 1,
            'story.opening': 1,
            'story.memoryTrigger': 1,
            'checkpoints.shortScenePrompt': 1,
            pattern: 1,
            patternSlug: 1,
            patternVariation: 1,
            relatedDataStructures: 1,
            complexity: 1,
            visualizationConfig: 1,
            contentReadiness: 1,
            verificationStatus: 1,
          }
        : {};

    const problems = await Problem.find(filter, projection).sort({ order: 1 }).lean();
    res.json({ count: problems.length, problems });
  } catch (err) {
    next(err);
  }
});

// GET /api/problems/:slugOrId
router.get('/problems/:slugOrId', async (req, res, next) => {
  try {
    const key = req.params.slugOrId;
    const problem = await Problem.findOne({
      $or: [{ slug: key }, { problemId: key }],
    }).lean();
    if (!problem) {
      return res.status(404).json({ error: `Problem '${key}' not found.` });
    }
    res.json(problem);
  } catch (err) {
    next(err);
  }
});

// PUT /api/problems/:slugOrId (CMS Update)
router.put('/problems/:slugOrId', async (req, res, next) => {
  try {
    const key = req.params.slugOrId;
    const existing = await Problem.findOne({
      $or: [{ slug: key }, { problemId: key }],
    });
    if (!existing) {
      return res.status(404).json({ error: `Problem '${key}' not found.` });
    }

    const body = req.body || {};
    if (!isApprovedMovieOrFictional(body.movieReference, body.sceneType || existing.sceneType)) {
      return res.status(400).json({
        error: `Movie '${body.movieReference}' is NOT in the 63 approved Telugu movies list.`,
      });
    }

    // Prevent overwriting official uniqueness fields inadvertently
    const merged = { ...existing.toObject(), ...body };
    const { contentReadiness, verificationStatus } = computeReadiness(merged);

    const updated = await Problem.findOneAndUpdate(
      { _id: existing._id },
      {
        $set: {
          ...body,
          problemId: existing.problemId,
          slug: existing.slug,
          order: existing.order,
          contentReadiness,
          verificationStatus,
        },
      },
      { new: true, runValidators: true }
    ).lean();

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// GET /api/categories
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ order: 1 }).lean();
    res.json({ count: categories.length, categories });
  } catch (err) {
    next(err);
  }
});

// GET /api/movies
router.get('/movies', async (req, res, next) => {
  try {
    const movies = await MovieReference.find().sort({ order: 1 }).lean();
    res.json({ count: movies.length, approvedList: APPROVED_TELUGU_MOVIES, movies });
  } catch (err) {
    next(err);
  }
});

// PUT /api/movies/:movieId
router.put('/movies/:movieId', async (req, res, next) => {
  try {
    const existing = await MovieReference.findOne({ movieId: req.params.movieId });
    if (!existing) {
      return res.status(404).json({ error: 'Movie not found in approved 63-movie catalog.' });
    }
    const { characters, verifiedScenes, fictionalScenarios, themes, releaseYear, genre } = req.body;
    const updated = await MovieReference.findOneAndUpdate(
      { _id: existing._id },
      { $set: { characters, verifiedScenes, fictionalScenarios, themes, releaseYear, genre } },
      { new: true, runValidators: true }
    ).lean();
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// GET & PUT /api/data-structures
router.get('/data-structures', async (req, res, next) => {
  try {
    const items = await DataStructure.find().sort({ order: 1 }).lean();
    res.json({ count: items.length, dataStructures: items });
  } catch (err) {
    next(err);
  }
});

router.put('/data-structures/:slug', async (req, res, next) => {
  try {
    const updated = await DataStructure.findOneAndUpdate(
      { slug: req.params.slug },
      { $set: req.body },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return res.status(404).json({ error: 'Data structure not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// GET & PUT /api/sorting
router.get('/sorting', async (req, res, next) => {
  try {
    const items = await SortingAlgorithm.find().sort({ order: 1 }).lean();
    res.json({ count: items.length, sortingAlgorithms: items });
  } catch (err) {
    next(err);
  }
});

router.put('/sorting/:slug', async (req, res, next) => {
  try {
    const updated = await SortingAlgorithm.findOneAndUpdate(
      { slug: req.params.slug },
      { $set: req.body },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return res.status(404).json({ error: 'Sorting algorithm not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// GET & PUT /api/patterns
router.get('/patterns', async (req, res, next) => {
  try {
    const items = await AlgorithmPattern.find().sort({ order: 1 }).lean();
    res.json({ count: items.length, patterns: items });
  } catch (err) {
    next(err);
  }
});

router.put('/patterns/:slug', async (req, res, next) => {
  try {
    const updated = await AlgorithmPattern.findOneAndUpdate(
      { slug: req.params.slug },
      { $set: req.body },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return res.status(404).json({ error: 'Algorithm pattern not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// CMS Curriculum Export & Protected Import
router.get('/cms/export', async (req, res, next) => {
  try {
    const [problems, categories, movies, dataStructures, sortingAlgorithms, patterns] = await Promise.all([
      Problem.find().sort({ order: 1 }).lean(),
      Category.find().sort({ order: 1 }).lean(),
      MovieReference.find().sort({ order: 1 }).lean(),
      DataStructure.find().sort({ order: 1 }).lean(),
      SortingAlgorithm.find().sort({ order: 1 }).lean(),
      AlgorithmPattern.find().sort({ order: 1 }).lean(),
    ]);
    res.json({
      exportedAt: new Date().toISOString(),
      counts: {
        problems: problems.length,
        categories: categories.length,
        movies: movies.length,
        dataStructures: dataStructures.length,
        sortingAlgorithms: sortingAlgorithms.length,
        patterns: patterns.length,
      },
      problems,
      categories,
      movies,
      dataStructures,
      sortingAlgorithms,
      patterns,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/cms/import', async (req, res, next) => {
  try {
    const { problems = [], overwriteVerified = false } = req.body || {};
    if (!Array.isArray(problems) || problems.length === 0) {
      return res.status(400).json({ error: 'Provide a non-empty problems array to import.' });
    }

    let updatedCount = 0;
    let skippedVerified = 0;
    const errors = [];

    for (const item of problems) {
      if (!item.problemId && !item.slug) {
        errors.push('Skipped record missing problemId/slug.');
        continue;
      }
      if (!isApprovedMovieOrFictional(item.movieReference, item.sceneType)) {
        errors.push(`Rejected ${item.problemId}: unapproved movie '${item.movieReference}'.`);
        continue;
      }

      const key = item.problemId || item.slug;
      const existing = await Problem.findOne({ $or: [{ problemId: key }, { slug: key }] });
      if (existing && existing.verificationStatus === 'verified' && !overwriteVerified) {
        skippedVerified += 1;
        continue;
      }

      const { contentReadiness, verificationStatus } = computeReadiness(item);
      if (existing) {
        await Problem.updateOne(
          { _id: existing._id },
          { $set: { ...item, contentReadiness, verificationStatus } },
          { runValidators: true }
        );
        updatedCount += 1;
      }
    }

    res.json({
      updatedCount,
      skippedVerified,
      errors,
      message: `Imported ${updatedCount} lesson(s); protected ${skippedVerified} verified lesson(s).`,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
