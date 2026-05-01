const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rawText: { type: String, default: '' },
  parsedData: {
    name: String,
    email: String,
    phone: String,
    location: String,
    skills: [String],
    experience: [mongoose.Schema.Types.Mixed],
    education: [mongoose.Schema.Types.Mixed],
    projects: [mongoose.Schema.Types.Mixed],
    summary: String
  },
  profileScore: { type: Number, default: 0 },
  strengths: [String],
  recommendations: [String],
  fileName: String,
  uploadedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
