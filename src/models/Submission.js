import mongoose from 'mongoose';

const SubmissionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  ocrCode: { type: String, required: true },
  score: { type: Number, required: true },
  maxMarks: { type: Number, required: true },
  matchPercentage: { type: Number, required: true },
  feedback: { type: String, required: true },
  aiProbability: { type: Number, required: true },
  webPlagiarismScore: { type: Number, required: true },
  plagiarismVerdict: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Submission || mongoose.model('Submission', SubmissionSchema);