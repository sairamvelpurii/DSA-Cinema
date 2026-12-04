import mongoose from 'mongoose';

const movieReferenceSchema = new mongoose.Schema(
  {
    movieId: { type: String, required: true, unique: true, index: true },
    order: { type: Number, required: true, unique: true },
    title: { type: String, required: true, unique: true },
    releaseYear: { type: Number, default: null },
    genre: { type: String, default: 'Telugu Cinema' },
    themes: [String],
    characters: [
      {
        name: { type: String, required: true },
        role: { type: String, default: '' },
        traits: { type: String, default: '' },
      },
    ],
    verifiedScenes: [
      {
        title: String,
        summary: String,
        charactersInvolved: [String],
      },
    ],
    fictionalScenarios: [
      {
        title: String,
        summary: String,
      },
    ],
    relatedProblemIds: [String],
    relatedPatterns: [String],
  },
  { timestamps: true }
);

export default mongoose.models.MovieReference || mongoose.model('MovieReference', movieReferenceSchema);
