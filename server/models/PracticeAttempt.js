import mongoose from 'mongoose';

const practiceAttemptSchema = new mongoose.Schema(
  {
    problemId: { type: String, required: true, index: true },
    title: { type: String, default: '' },
    category: { type: String, default: '' },
    mode: {
      type: String,
      enum: ['learn', 'recall', 'practice', 'revision', 'interview', 'mastery'],
      required: true,
      index: true,
    },
    score: { type: Number, default: 0 },
    submittedCode: { type: String, default: '' },
    identifiedPattern: { type: String, default: '' },
    identifiedDataStructure: { type: String, default: '' },
    timeComplexityGuess: { type: String, default: '' },
    passedIndependentCheck: { type: Boolean, default: false },
    dimensions: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

export default mongoose.models.PracticeAttempt || mongoose.model('PracticeAttempt', practiceAttemptSchema);
