import mongoose from 'mongoose';

const mappingRowSchema = new mongoose.Schema(
  {
    storyElement: { type: String, required: true },
    dsaConcept: { type: String, required: true },
    justification: { type: String, required: true },
  },
  { _id: false }
);

const questionAnswerSchema = new mongoose.Schema(
  {
    id: String,
    question: { type: String, required: true },
    expectedKeywords: [String],
    modelAnswer: { type: String, required: true },
  },
  { _id: false }
);

const problemSchema = new mongoose.Schema(
  {
    problemId: { type: String, required: true, unique: true, index: true },
    order: { type: Number, required: true, unique: true, index: true },
    leetcodeNumber: { type: Number, default: null },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true, index: true },
    difficulty: { type: String, required: true, enum: ['Easy', 'Medium', 'Hard'], index: true },
    originalUrl: { type: String, required: true },
    neetcodeUrl: { type: String, default: '' },
    summary: { type: String, required: true },
    inputOutput: {
      input: { type: String, default: '' },
      output: { type: String, default: '' },
    },
    constraints: [String],

    movieReference: { type: String, default: null, index: true },
    sceneType: {
      type: String,
      enum: ['real_scene', 'fictional_inspired', 'original_fictional'],
      default: 'fictional_inspired',
    },
    characters: {
      main: { type: String, default: '' },
      supporting: [String],
    },
    story: {
      sceneIdentification: { type: String, default: '' },
      location: { type: String, default: '' },
      sceneBackground: { type: String, default: '' },
      opening: { type: String, default: '' },
      mission: { type: String, default: '' },
      conflict: { type: String, default: '' },
      stakes: { type: String, default: '' },
      complication: { type: String, default: '' },
      criticalDecision: { type: String, default: '' },
      twist: { type: String, default: '' },
      resolution: { type: String, default: '' },
      algorithmicBridgeNotice: { type: String, default: '' },
      memoryTrigger: { type: String, default: '' },
      trigger: {
        characters: String,
        mission: String,
        criticalDecision: String,
        pattern: String,
      },
      mapping: [mappingRowSchema],
      whereAnalogyWorks: { type: String, default: '' },
      whereAnalogyStops: { type: String, default: '' },
    },
    criticalClue: { type: String, default: '' },

    pattern: { type: String, required: true, index: true },
    patternSlug: { type: String, required: true, index: true },
    patternVariation: { type: String, default: '' },
    patternReasoning: {
      whyItApplies: { type: String, default: '' },
      clues: [String],
      requiredConditions: [String],
      invariant: { type: String, default: '' },
      alternativePatterns: [String],
      whyAlternativesLessSuitable: { type: String, default: '' },
      whenToAvoid: [String],
    },

    relatedDataStructures: [
      {
        slug: String,
        name: String,
        whyNeeded: String,
      },
    ],

    bruteForce: {
      intuition: { type: String, default: '' },
      dryRun: [String],
      complexity: { type: String, default: '' },
      limitations: { type: String, default: '' },
    },
    optimizedApproach: {
      intuition: { type: String, default: '' },
      steps: [String],
      whyItWorks: { type: String, default: '' },
    },

    bruteForcePseudocode: { type: String, default: '' },
    optimizedPseudocode: { type: String, required: true },

    bruteForcePython: { type: String, default: '' },
    optimizedPython: { type: String, required: true },
    starterPython: { type: String, default: '' },
    pythonLineByLine: [
      {
        lines: String,
        code: String,
        explanation: String,
      },
    ],
    optimizedDryRun: [String],

    visualizationConfig: {
      supported: { type: Boolean, default: true },
      engineKey: { type: String, default: 'generic-trace' },
      visualType: { type: String, default: 'array' },
      defaultInputLabel: { type: String, default: '' },
      presets: [mongoose.Schema.Types.Mixed],
    },

    complexity: {
      time: { type: String, required: true },
      space: { type: String, required: true },
      bruteTime: { type: String, default: '' },
      bruteSpace: { type: String, default: '' },
    },
    edgeCases: [String],
    commonMistakes: [String],
    interviewRecognition: [
      {
        scenarioTitle: String,
        description: String,
        sharedPatternReasoning: String,
      },
    ],
    checkpoints: {
      shortScenePrompt: { type: String, default: '' },
      hints: [String],
      questions: [questionAnswerSchema],
    },

    contentReadiness: {
      curriculumRegistered: { type: Boolean, default: true },
      storyCompleted: { type: Boolean, default: false },
      explanationCompleted: { type: Boolean, default: false },
      pseudocodeCompleted: { type: Boolean, default: false },
      pythonCompleted: { type: Boolean, default: false },
      visualizationCompleted: { type: Boolean, default: false },
      lessonVerified: { type: Boolean, default: false },
    },
    verificationStatus: {
      type: String,
      enum: ['registered', 'in_progress', 'verified'],
      default: 'registered',
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Problem || mongoose.model('Problem', problemSchema);
