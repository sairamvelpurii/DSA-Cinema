import mongoose from 'mongoose';

const dataStructureSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    order: { type: Number, required: true, unique: true },
    name: { type: String, required: true, unique: true },
    category: { type: String, default: 'Linear' },
    interactiveType: { type: String, required: true },
    whatItIs: { type: String, required: true },
    whyItExists: { type: String, required: true },
    howItWorksInternally: { type: String, required: true },
    howDataIsStored: { type: String, required: true },
    mainOperations: [
      {
        operation: String,
        description: String,
        timeComplexity: String,
      },
    ],
    timeComplexitySummary: { type: String, required: true },
    spaceComplexity: { type: String, required: true },
    advantages: [String],
    disadvantages: [String],
    whenToUse: [String],
    whenNotToUse: [String],
    commonInterviewApplications: [String],
    pythonImplementation: { type: String, required: true },
    interactiveConfig: {
      controls: [String],
      defaultData: mongoose.Schema.Types.Mixed,
      description: String,
    },
    exampleWalkthrough: { type: String, required: true },
    commonMistakes: [String],
    relevantNeetCodeSlugs: [String],
  },
  { timestamps: true }
);

export default mongoose.models.DataStructure || mongoose.model('DataStructure', dataStructureSchema);
