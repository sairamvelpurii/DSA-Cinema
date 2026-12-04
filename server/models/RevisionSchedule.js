import mongoose from 'mongoose';

const revisionScheduleSchema = new mongoose.Schema(
  {
    problemId: { type: String, required: true, unique: true, index: true },
    title: { type: String, default: '' },
    category: { type: String, default: '' },
    intervalIndex: { type: Number, default: 0, min: 0, max: 4 },
    intervalDays: { type: Number, default: 1, enum: [1, 3, 7, 14, 30] },
    nextRevisionDate: { type: Date, required: true, index: true },
    lastReviewedAt: { type: Date, default: Date.now },
    lastRating: { type: String, enum: ['easy', 'difficult', 'forgot', 'initial'], default: 'initial' },
    reviewCount: { type: Number, default: 0 },
    forgottenCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.RevisionSchedule || mongoose.model('RevisionSchedule', revisionScheduleSchema);
