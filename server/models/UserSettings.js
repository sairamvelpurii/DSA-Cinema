import mongoose from 'mongoose';

const userSettingsSchema = new mongoose.Schema(
  {
    settingsId: { type: String, required: true, unique: true, default: 'default' },
    learnerName: { type: String, default: 'DSA Cinema Scholar' },
    dailyGoalProblems: { type: Number, default: 2, min: 1, max: 20 },
    hidePatternInColdOpen: { type: Boolean, default: true },
    defaultVisualizerSpeedMs: { type: Number, default: 900 },
    studyStreakDays: { type: Number, default: 0 },
    lastActiveDate: { type: String, default: null },
    activeStudyDates: [String],
    masteryChallengeResults: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.models.UserSettings || mongoose.model('UserSettings', userSettingsSchema);
