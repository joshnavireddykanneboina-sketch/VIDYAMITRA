const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

const JOB_ROLES = {
  'Software Engineer': { skills: ['JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'Git'], salary: '$75,000 - $120,000', demand: 'High', experience: '2-5 years' },
  'Data Scientist': { skills: ['Python', 'Machine Learning', 'SQL', 'TensorFlow', 'Statistics', 'Pandas'], salary: '$80,000 - $140,000', demand: 'High', experience: '3-6 years' },
  'DevOps Engineer': { skills: ['AWS', 'Docker', 'Kubernetes', 'Linux', 'CI/CD', 'Git'], salary: '$80,000 - $130,000', demand: 'High', experience: '3-7 years' },
  'Product Manager': { skills: ['Agile', 'Analytics', 'Communication', 'Leadership', 'Strategy', 'SQL'], salary: '$90,000 - $150,000', demand: 'Medium', experience: '4-8 years' },
  'Frontend Developer': { skills: ['JavaScript', 'React', 'HTML', 'CSS', 'TypeScript', 'Git'], salary: '$65,000 - $110,000', demand: 'High', experience: '2-5 years' },
  'Backend Developer': { skills: ['Node.js', 'Python', 'SQL', 'MongoDB', 'REST API', 'Docker'], salary: '$70,000 - $120,000', demand: 'High', experience: '2-6 years' },
  'ML Engineer': { skills: ['Python', 'TensorFlow', 'PyTorch', 'Machine Learning', 'Cloud', 'SQL'], salary: '$90,000 - $150,000', demand: 'Very High', experience: '3-7 years' },
  'Data Analyst': { skills: ['SQL', 'Python', 'Excel', 'Tableau', 'Statistics', 'Communication'], salary: '$55,000 - $90,000', demand: 'Medium', experience: '1-4 years' },
  'Financial Analyst': { skills: ['Excel', 'SQL', 'Financial Modeling', 'Python', 'Statistics', 'Communication'], salary: '$60,000 - $100,000', demand: 'Medium', experience: '2-5 years' },
  'Business Analyst': { skills: ['SQL', 'Excel', 'Communication', 'Agile', 'Analytics', 'Leadership'], salary: '$60,000 - $95,000', demand: 'Medium', experience: '2-5 years' }
};

const DOMAINS = [
  { id: 'it', name: 'Information Technology', roles: ['Software Engineer', 'Data Scientist', 'DevOps Engineer', 'Frontend Developer', 'Backend Developer', 'ML Engineer'], icon: '<>' },
  { id: 'finance', name: 'Finance & Banking', roles: ['Financial Analyst', 'Data Analyst', 'Business Analyst'], icon: '$' },
  { id: 'sales', name: 'Sales & Marketing', roles: ['Business Analyst', 'Product Manager'], icon: '📈' },
  { id: 'data', name: 'Data & Analytics', roles: ['Data Scientist', 'Data Analyst', 'ML Engineer'], icon: '📊' }
];

// @GET /api/evaluate/domains
router.get('/domains', protect, (req, res) => {
  res.json({ success: true, domains: DOMAINS });
});

// @GET /api/evaluate/roles
router.get('/roles', protect, (req, res) => {
  const { domain } = req.query;
  const domainData = domain ? DOMAINS.find(d => d.id === domain) : null;
  const roleNames = domainData ? domainData.roles : Object.keys(JOB_ROLES);
  const roles = roleNames.map(name => ({ name, ...JOB_ROLES[name] }));
  res.json({ success: true, roles });
});

// @POST /api/evaluate/eligibility
router.post('/eligibility', protect, async (req, res) => {
  try {
    const { jobRole, userSkills } = req.body;
    const roleData = JOB_ROLES[jobRole];
    if (!roleData) return res.status(404).json({ success: false, message: 'Job role not found' });

    const normalizedUserSkills = (userSkills || []).map(s => s.toLowerCase());
    const requiredSkills = roleData.skills;
    const matchedSkills = requiredSkills.filter(s => normalizedUserSkills.some(us => us.includes(s.toLowerCase()) || s.toLowerCase().includes(us)));
    const missingSkills = requiredSkills.filter(s => !matchedSkills.includes(s));
    const score = Math.round((matchedSkills.length / requiredSkills.length) * 100);

    const recommendations = [];
    if (score < 40) recommendations.push('Start with foundational courses in your skill gaps');
    if (missingSkills.length > 0) recommendations.push(`Learn these key skills: ${missingSkills.slice(0, 3).join(', ')}`);
    recommendations.push('Complete online courses to improve skills alignment');
    recommendations.push('Practice with mock interviews to boost confidence');
    recommendations.push('Build projects showcasing the required skills');

    await User.findByIdAndUpdate(req.user._id, { selectedRole: jobRole });

    res.json({ success: true, score, matchedSkills, missingSkills, recommendations, roleData, total: requiredSkills.length, matched: matchedSkills.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/evaluate/training-plan
router.post('/training-plan', protect, async (req, res) => {
  try {
    const { jobRole, missingSkills, currentSkills } = req.body;
    const skills = missingSkills && missingSkills.length > 0 ? missingSkills.slice(0, 4) : ['JavaScript', 'Python', 'SQL', 'Communication'];

    const YOUTUBE_RESOURCES = {
      'JavaScript': { title: 'JavaScript Tutorial Full Course - Beginner to Pro', channel: 'SuperSimpleDev', duration: '3-5 hours', level: 'beginner', videoId: 'SBmSRK3feww' },
      'Python': { title: 'Python Full Course for Beginners [2025]', channel: 'Programming with Mosh', duration: '3-5 hours', level: 'beginner', videoId: 'kqtD5dpn9C8' },
      'React': { title: 'React 18 Tutorial for Beginners', channel: 'Dave Gray', duration: '4-6 hours', level: 'beginner', videoId: 'RVFAyFWO4go' },
      'Node.js': { title: 'Node.js Ultimate Beginner\'s Guide in 7 Easy Steps', channel: 'Fireship', duration: '3-5 hours', level: 'beginner', videoId: 'ENrzD9HAZK4' },
      'SQL': { title: 'SQL Tutorial - Full Database Course', channel: 'freeCodeCamp', duration: '4-5 hours', level: 'beginner', videoId: 'HXV3zeQKqGY' },
      'Machine Learning': { title: 'Machine Learning Full Course', channel: 'Simplilearn', duration: '5-7 hours', level: 'intermediate', videoId: 'NWONeJKn6kc' },
      'Docker': { title: 'Docker Tutorial for Beginners', channel: 'TechWorld with Nana', duration: '3-4 hours', level: 'beginner', videoId: '3c-iBn73dDE' },
      'AWS': { title: 'AWS Certified Cloud Practitioner - Full Course', channel: 'freeCodeCamp', duration: '10-12 hours', level: 'beginner', videoId: 'SOTamWNgDKc' },
      'default': { title: 'Complete Tutorial', channel: 'freeCodeCamp', duration: '3-5 hours', level: 'beginner', videoId: 'rfscVS0vtbw' }
    };

    const plan = skills.map((skill, i) => ({
      week: i + 1,
      skill,
      tasks: [
        `Study ${skill} fundamentals through interactive tutorials and documentation`,
        `Complete 5-7 beginner-level ${skill} coding exercises on platforms like LeetCode/HackerRank`,
        `Build a simple starter project implementing ${skill} concepts`,
        `Document your learning journey, challenges faced, and solutions found`,
        `Watch at least 3 comprehensive video tutorials on ${skill}`
      ],
      resource: YOUTUBE_RESOURCES[skill] || { ...YOUTUBE_RESOURCES['default'], title: `${skill} Complete Tutorial` },
      outcomes: [
        `Understand core ${skill} concepts and principles`,
        `Implement ${skill} in practical projects`,
        `Master ${skill} best practices for ${jobRole}`,
        `Build confidence to use ${skill} in real-world scenarios`
      ]
    }));

    res.json({ success: true, plan, jobRole, totalWeeks: skills.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
