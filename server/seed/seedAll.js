import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { isApprovedMovieOrFictional } from '../config/approvedMovies.js';
import Problem from '../models/Problem.js';
import Category from '../models/Category.js';
import MovieReference from '../models/MovieReference.js';
import DataStructure from '../models/DataStructure.js';
import SortingAlgorithm from '../models/SortingAlgorithm.js';
import AlgorithmPattern from '../models/AlgorithmPattern.js';
import UserSettings from '../models/UserSettings.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');

function readJson(relPath) {
  const full = path.join(DATA_DIR, relPath);
  return JSON.parse(fs.readFileSync(full, 'utf-8'));
}

async function seedAll() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dsa_cinema';
  await connectDB(uri);
  console.log('Connected to MongoDB for seeding:', uri);

  // 1. Seed 63 Approved Telugu Movies
  const movies = readJson('movies63.json');
  await MovieReference.deleteMany({});
  await MovieReference.insertMany(movies);
  console.log(`Seeded ${movies.length} MovieReference docs.`);

  // 2. Seed 18 NeetCode Categories
  const categories = readJson('categories18.json');
  await Category.deleteMany({});
  await Category.insertMany(categories);
  console.log(`Seeded ${categories.length} Category docs.`);

  // 3. Seed 20 Data Structures
  const dsAll = [...readJson('ds_part1.json'), ...readJson('ds_part2.json')];
  await DataStructure.deleteMany({});
  await DataStructure.insertMany(dsAll);
  console.log(`Seeded ${dsAll.length} DataStructure docs.`);

  // 4. Seed 10 Sorting Algorithms
  const sorting = readJson('sorting10.json');
  await SortingAlgorithm.deleteMany({});
  await SortingAlgorithm.insertMany(sorting);
  console.log(`Seeded ${sorting.length} SortingAlgorithm docs.`);

  // 5. Seed 26 Algorithm Patterns
  const patterns = [...readJson('patterns_part1.json'), ...readJson('patterns_part2.json')];
  await AlgorithmPattern.deleteMany({});
  await AlgorithmPattern.insertMany(patterns);
  console.log(`Seeded ${patterns.length} AlgorithmPattern docs.`);

  // 6. Seed Problems from server/seed/data/problems/*.json
  const problemsDir = path.join(DATA_DIR, 'problems');
  let problemDocs = [];
  if (fs.existsSync(problemsDir)) {
    const files = fs
      .readdirSync(problemsDir)
      .filter((f) => f.endsWith('.json'))
      .sort();
    for (const file of files) {
      const batch = JSON.parse(fs.readFileSync(path.join(problemsDir, file), 'utf-8'));
      for (const p of batch) {
        if (!isApprovedMovieOrFictional(p.movieReference, p.sceneType)) {
          throw new Error(
            `Unapproved movieReference "${p.movieReference}" in ${file} (${p.slug})`
          );
        }
        problemDocs.push(p);
      }
    }
  }

  await Problem.deleteMany({});
  if (problemDocs.length > 0) {
    await Problem.insertMany(problemDocs);
  }
  console.log(`Seeded ${problemDocs.length} Problem docs.`);

  // 7. Ensure default UserSettings document exists
  await UserSettings.findOneAndUpdate(
    { settingsId: 'default' },
    {
      $setOnInsert: {
        settingsId: 'default',
        learnerName: 'DSA Cinema Scholar',
        dailyGoalProblems: 2,
        hidePatternInColdOpen: true,
        defaultVisualizerSpeedMs: 900,
      },
    },
    { upsert: true }
  );
  console.log('Ensured default UserSettings doc.');

  await mongoose.disconnect();
  console.log('Seeding completed cleanly!');
}

seedAll().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
