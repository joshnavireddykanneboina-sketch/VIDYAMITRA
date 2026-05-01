const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

const MOCK_JOBS = [
  { id: 1, title: 'Software Engineer', company: 'TechCorp', platform: 'Naukri', location: 'Remote', type: 'Full-time', salary: '₹15-25 LPA', match: 80, description: 'Build scalable web applications using modern tech stack', skills: ['JavaScript', 'React', 'Node.js'], status: 'DEVELOPING', url: 'https://www.naukri.com' },
  { id: 2, title: 'Python Developer', company: 'CodeAcademy', platform: 'LinkedIn', location: 'Remote', type: 'Part-time', salary: '₹500/hr', match: 84, description: 'Teach Python programming online', skills: ['Python', 'Communication'], status: 'FAIR MATCH', url: 'https://www.linkedin.com' },
  { id: 3, title: 'Senior Backend Engineer', company: 'CloudSystems', platform: 'LinkedIn', location: 'Remote', type: 'Full-time', salary: '₹20-35 LPA', match: 46, description: 'Design distributed systems and microservices', skills: ['Node.js', 'Docker', 'AWS'], status: 'DEVELOPING', url: 'https://www.linkedin.com' },
  { id: 4, title: 'Frontend Developer', company: 'WebInnovate', platform: 'Naukri', location: 'Remote', type: 'Full-time', salary: '₹12-20 LPA', match: 40, description: 'Create responsive user interfaces with React', skills: ['React', 'CSS', 'JavaScript'], status: 'DEVELOPING', url: 'https://www.naukri.com' },
  { id: 5, title: 'Data Scientist', company: 'DataDriven Inc', platform: 'Naukri', location: 'Hyderabad', type: 'Full-time', salary: '₹18-30 LPA', match: 55, description: 'Build ML models and analyze large datasets', skills: ['Python', 'Machine Learning', 'SQL'], status: 'DEVELOPING', url: 'https://www.naukri.com' },
  { id: 6, title: 'DevOps Engineer', company: 'CloudNative Co', platform: 'LinkedIn', location: 'Bangalore', type: 'Full-time', salary: '₹15-28 LPA', match: 45, description: 'Manage CI/CD pipelines and cloud infrastructure', skills: ['Docker', 'Kubernetes', 'AWS'], status: 'DEVELOPING', url: 'https://www.linkedin.com' },
  { id: 7, title: 'ML Engineer', company: 'AI Ventures', platform: 'Naukri', location: 'Remote', type: 'Full-time', salary: '₹22-40 LPA', match: 62, description: 'Build and deploy machine learning models at scale', skills: ['Python', 'TensorFlow', 'PyTorch'], status: 'FAIR MATCH', url: 'https://www.naukri.com' }
];

// @GET /api/jobs
router.get('/', protect, async (req, res) => {
  try {
    const { skills, location, type } = req.query;
    let jobs = MOCK_JOBS;
    if (skills) {
      const userSkills = skills.toLowerCase().split(',').map(s => s.trim());
      jobs = jobs.map(job => {
        const matchCount = job.skills.filter(s => userSkills.some(us => us.includes(s.toLowerCase()) || s.toLowerCase().includes(us))).length;
        return { ...job, match: Math.max(job.match, Math.round((matchCount / job.skills.length) * 100)) };
      }).sort((a, b) => b.match - a.match);
    }
    if (location && location !== 'Nationwide') jobs = jobs.filter(j => j.location === location || j.location === 'Remote');
    if (type && type !== 'All Types') jobs = jobs.filter(j => j.type === type);
    res.json({ success: true, jobs, total: jobs.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
