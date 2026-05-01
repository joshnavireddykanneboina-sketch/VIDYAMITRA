const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const InterviewResult = require('../models/InterviewResult');

const INTERVIEW_QUESTIONS = {
  technical: [
    'Tell me about a technical challenge you faced and how you overcame it.',
    'Explain a complex technical concept you recently learned.',
    'How do you ensure code quality in your projects?',
    'Describe your experience with version control systems.',
    'How do you approach debugging a complex problem?',
    'What is your experience with databases and data modeling?',
    'Explain the concept of RESTful APIs.',
    'How do you handle performance optimization?'
  ],
  managerial: [
    'Describe a time you led a team through a challenging project.',
    'How do you prioritize tasks when everything seems urgent?',
    'Tell me about a time you disagreed with a team member. How did you resolve it?',
    'How do you handle pressure and tight deadlines?',
    'Describe your approach to mentoring junior team members.',
    'How do you handle project scope changes?'
  ],
  hr: [
    'Tell me about yourself and your career goals.',
    'Why are you interested in this position?',
    'Where do you see yourself in 5 years?',
    'What are your greatest strengths and weaknesses?',
    'Why should we hire you?',
    'How do you handle work-life balance?'
  ]
};

function evaluateAnswer(answer, question) {
  if (!answer || answer.trim().length < 20) return { score: 10, feedback: 'Response too brief. Provide more detail.' };
  const length = answer.trim().length;
  let score = 0;
  if (length > 200) score += 40;
  else if (length > 100) score += 30;
  else score += 15;
  const keywords = ['experience', 'team', 'project', 'solution', 'approach', 'challenge', 'result', 'learned', 'implemented', 'designed', 'achieved', 'collaborated', 'improved'];
  const foundKeywords = keywords.filter(k => answer.toLowerCase().includes(k));
  score += Math.min(foundKeywords.length * 8, 40);
  score += Math.floor(Math.random() * 20) + 10;
  return { score: Math.min(score, 100), feedback: score >= 60 ? 'Good response! Consider adding specific metrics.' : 'Expand with concrete examples and quantifiable results.' };
}

// @POST /api/interview/start
router.post('/start', protect, async (req, res) => {
  try {
    const { jobRole, mode } = req.body;
    const interview = await InterviewResult.create({ userId: req.user._id, jobRole, mode: mode || 'text', rounds: [], status: 'in_progress' });
    const technicalQs = INTERVIEW_QUESTIONS.technical.sort(() => Math.random() - 0.5).slice(0, 5);
    res.json({ success: true, interviewId: interview._id, currentRound: 'technical', questions: technicalQs, roundConfig: { technical: { count: 5, threshold: 60 }, managerial: { count: 4, threshold: 60 }, hr: { count: 4, threshold: 60 } } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/interview/submit-round
router.post('/submit-round', protect, async (req, res) => {
  try {
    const { interviewId, roundType, questions, answers, duration } = req.body;
    const evaluations = questions.map((q, i) => evaluateAnswer(answers[i] || '', q));
    const roundScore = Math.round(evaluations.reduce((s, e) => s + e.score, 0) / evaluations.length);
    const passed = roundScore >= 60;
    const interview = await InterviewResult.findByIdAndUpdate(interviewId, {
      $push: { rounds: { roundType, questions, answers, score: roundScore, passed, feedback: passed ? 'Round passed! Good performance.' : 'Needs improvement. Focus on detailed examples.', duration } }
    }, { new: true });

    const nextRound = roundType === 'technical' ? 'managerial' : roundType === 'managerial' ? 'hr' : null;
    const nextQuestions = nextRound ? INTERVIEW_QUESTIONS[nextRound].sort(() => Math.random() - 0.5).slice(0, 4) : null;

    if (!nextRound) {
      const allRounds = interview.rounds;
      const overallScore = Math.round(allRounds.reduce((s, r) => s + r.score, 0) / allRounds.length);
      await InterviewResult.findByIdAndUpdate(interviewId, { overallScore, status: 'completed' });
    }

    res.json({ success: true, roundScore, passed, evaluations, nextRound, nextQuestions, feedback: passed ? '✅ You passed this round!' : '❌ Score below 60%. Review feedback.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/interview/history
router.get('/history', protect, async (req, res) => {
  try {
    const history = await InterviewResult.find({ userId: req.user._id }).sort({ completedAt: -1 }).limit(10);
    res.json({ success: true, history });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
