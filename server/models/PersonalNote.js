import mongoose from 'mongoose';

const personalNoteSchema = new mongoose.Schema(
  {
    problemId: { type: String, required: true, unique: true, index: true },
    title: { type: String, default: '' },
    category: { type: String, default: '' },
    content: { type: String, default: '' },
    tags: [String],
  },
  { timestamps: true }
);

export default mongoose.models.PersonalNote || mongoose.model('PersonalNote', personalNoteSchema);
