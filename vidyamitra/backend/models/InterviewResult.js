const mongoose = require('mongoose');

const interviewResultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  jobRole: { type: String, required: true },
  rounds: [{
    roundType: { type: String, enum: ['technical', 'managerial', 'hr'] },
    questions: [mongoose.Schema.Types.Mixed],
    answers: [mongoose.Schema.Types.Mixed],
    score: Number,
    passed: Boolean,
    feedback: String,
    duration: Number
  }],
  overallScore: { type: Number, default: 0 },
  status: { type: String, enum: ['in_progress', 'completed', 'failed'], default: 'in_progress' },
  mode: { type: String, enum: ['text', 'voice'], default: 'text' },
  completedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('InterviewResult', interviewResultSchema);
