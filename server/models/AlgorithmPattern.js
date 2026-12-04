import mongoose from 'mongoose';

const algorithmPatternSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    order: { type: Number, required: true, unique: true },
    name: { type: String, required: true, unique: true },
    tagline: { type: String, default: '' },
    coreIdea: { type: String, required: true },
    howToRecognize: { type: String, required: true },
    commonClues: [String],
    requiredConditions: [String],
    underlyingInvariant: { type: String, required: true },
    bruteForceAlternative: { type: String, required: true },
    optimizedReasoning: { type: String, required: true },
    whenItWorks: [String],
    whenItDoesNotWork: [String],
    variations: [
      {
        id: String,
        name: String,
        shortLabel: String,
        visualKey: String,
        cinematicScenario: {
          movie: String,
          scene: String,
          isRealScene: Boolean,
          summary: String,
        },
        reasoning: String,
        conditions: String,
        problemTitles: [String],
      },
    ],
    commonMistakes: [String],
    relatedProblemSlugs: [String],
    interactiveExample: {
      title: String,
      input: String,
      steps: [String],
      output: String,
    },
    pythonTemplate: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.AlgorithmPattern || mongoose.model('AlgorithmPattern', algorithmPatternSchema);
