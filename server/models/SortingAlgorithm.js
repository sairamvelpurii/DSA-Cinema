import mongoose from 'mongoose';

const sortingAlgorithmSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    algoKey: { type: String, required: true, unique: true },
    order: { type: Number, required: true, unique: true },
    name: { type: String, required: true, unique: true },
    intuitiveExplanation: { type: String, required: true },
    howItWorks: { type: String, required: true },
    stepByStepAlgorithm: [String],
    pseudocode: { type: String, required: true },
    pythonImplementation: { type: String, required: true },
    bestTimeComplexity: { type: String, required: true },
    averageTimeComplexity: { type: String, required: true },
    worstTimeComplexity: { type: String, required: true },
    spaceComplexity: { type: String, required: true },
    isStable: { type: Boolean, required: true },
    isInPlace: { type: Boolean, required: true },
    advantages: [String],
    disadvantages: [String],
    practicalApplications: [String],
    commonInterviewQuestions: [String],
  },
  { timestamps: true }
);

export default mongoose.models.SortingAlgorithm || mongoose.model('SortingAlgorithm', sortingAlgorithmSchema);
