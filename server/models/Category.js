import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    order: { type: Number, required: true, unique: true },
    title: { type: String, required: true, unique: true },
    subtitle: { type: String, default: '' },
    description: { type: String, default: '' },
    officialCount: { type: Number, required: true },
    primaryPatternSlug: { type: String, default: '' },
    progressionTiers: [
      {
        tier: Number,
        name: String,
        description: String,
        problemSlugs: [String],
      },
    ],
    masteryChallenges: [
      {
        id: String,
        title: String,
        prompt: String,
        isCategoryPattern: Boolean,
        correctApproach: String,
        options: [String],
        explanation: String,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.Category || mongoose.model('Category', categorySchema);
