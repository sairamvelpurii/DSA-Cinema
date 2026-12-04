import mongoose from 'mongoose';

const learningProgressSchema = new mongoose.Schema(
  {
    problemId: { type: String, required: true, unique: true, index: true },
    title: { type: String, default: '' },
    category: { type: String, default: '', index: true },
    difficulty: { type: String, default: 'Easy' },
    status: {
      type: String,
      enum: ['Not Started', 'Learning', 'Practiced', 'Completed', 'Needs Revision', 'Mastered'],
      default: 'Not Started',
      index: true,
    },
    attempts: { type: Number, default: 0 },
    lastStudied: { type: Date, default: null },
    nextRevision: { type: Date, default: null },
    recallScore: { type: Number, default: null },
    patternRecognitionScore: { type: Number, default: null },
    independentRecognition: { type: Boolean, default: false },
    solutionAttempts: { type: Number, default: 0 },
    stagesCompleted: [Number],
    userPythonDraft: { type: String, default: '' },
    notes: { type: String, default: '' },
    masteryStatus: {
      type: String,
      enum: ['Unstarted', 'In Progress', 'Completed', 'Needs Review', 'Mastered'],
      default: 'Unstarted',
    },
  },
  { timestamps: true }
);

export default mongoose.models.LearningProgress || mongoose.model('LearningProgress', learningProgressSchema);
