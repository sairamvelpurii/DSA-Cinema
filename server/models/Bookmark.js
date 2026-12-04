import mongoose from 'mongoose';

const bookmarkSchema = new mongoose.Schema(
  {
    problemId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    difficulty: { type: String, required: true },
    tag: { type: String, default: 'Important' },
    reason: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.models.Bookmark || mongoose.model('Bookmark', bookmarkSchema);
