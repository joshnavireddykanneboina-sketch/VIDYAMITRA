const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const QuizResult = require('../models/QuizResult');
const InterviewResult = require('../models/InterviewResult');
const User = require('../models/User');

// @GET /api/progress
router.get('/', protect, async (req, res) => {
  try {
    const quizHistory = await QuizResult.find({ userId: req.user._id }).sort({ completedAt: -1 }).limit(20);
    const interviewHistory = await InterviewResult.find({ userId: req.user._id }).sort({ completedAt: -1 }).limit(10);
    const avgQuizScore = quizHistory.length > 0 ? Math.round(quizHistory.reduce((s, q) => s + q.score, 0) / quizHistory.length) : 0;
    const avgInterviewScore = interviewHistory.length > 0 ? Math.round(interviewHistory.reduce((s, i) => s + (i.overallScore || 0), 0) / interviewHistory.length) : 0;
    const quizzesPassed = quizHistory.filter(q => q.score >= 60).length;
    const interviewsPassed = interviewHistory.filter(i => i.status === 'completed' && i.overallScore >= 60).length;

    res.json({
      success: true,
      quizHistory,
      interviewHistory,
      stats: { avgQuizScore, avgInterviewScore, quizzesPassed, quizzesTaken: quizHistory.length, interviewsPassed, interviewsTaken: interviewHistory.length, profileScore: req.user.profileScore, skillsAssessed: req.user.skillsAssessed, streakDays: req.user.streakDays, achievements: req.user.achievements?.length || 0 }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
