const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdf = require('pdf-parse');
const { protect } = require('../middleware/auth');
const Resume = require('../models/Resume');
const User = require('../models/User');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (['.pdf', '.doc', '.docx', '.txt'].includes(ext)) cb(null, true);
  else cb(new Error('Only PDF, DOC, DOCX, TXT files allowed'));
}});

function extractSkills(text) {
  const skillKeywords = ['javascript','python','react','node.js','nodejs','express','mongodb','sql','html','css','java','c++','typescript','vue','angular','docker','kubernetes','aws','git','machine learning','deep learning','tensorflow','pytorch','pandas','numpy','fastapi','django','flask','spring','mysql','postgresql','redis','graphql','rest api','agile','scrum','linux','bash','php','ruby','swift','kotlin','android','ios','data science','nlp','computer vision'];
  const found = [];
  const lower = text.toLowerCase();
  skillKeywords.forEach(skill => { if (lower.includes(skill)) found.push(skill); });
  return [...new Set(found)];
}

function scoreProfile(text, skills) {
  let score = 0;
  const lower = text.toLowerCase();
  if (lower.includes('experience') || lower.includes('work')) score += 20;
  if (lower.includes('education') || lower.includes('degree')) score += 20;
  if (skills.length > 5) score += 20;
  else if (skills.length > 2) score += 10;
  if (lower.includes('project')) score += 15;
  if (/\b[\w.-]+@[\w.-]+\.\w{2,4}\b/.test(text)) score += 10;
  if (/\b\d{10}\b|\+\d{10,12}/.test(text)) score += 5;
  if (lower.includes('achievement') || lower.includes('award') || lower.includes('certif')) score += 10;
  return Math.min(score, 100);
}

// @POST /api/resume/parse
router.post('/parse', protect, upload.single('file'), async (req, res) => {
  try {
    let rawText = '';
    if (req.file) {
      if (req.file.mimetype === 'application/pdf' || req.file.originalname.endsWith('.pdf')) {
        const dataBuffer = fs.readFileSync(req.file.path);
        const data = await pdf(dataBuffer);
        rawText = data.text;
      } else {
        rawText = fs.readFileSync(req.file.path, 'utf8');
      }
      fs.unlinkSync(req.file.path);
    } else if (req.body.text) {
      rawText = req.body.text;
    } else {
      return res.status(400).json({ success: false, message: 'No file or text provided' });
    }

    const skills = extractSkills(rawText);
    const profileScore = scoreProfile(rawText, skills);
    const emailMatch = rawText.match(/\b[\w.-]+@[\w.-]+\.\w{2,4}\b/);
    const phoneMatch = rawText.match(/\b\d{10}\b|\+\d{10,12}/);
    const lines = rawText.split('\n').filter(l => l.trim());
    const name = lines[0]?.trim() || 'Unknown';

    const strengths = [];
    const recommendations = [];
    if (skills.length >= 5) strengths.push('Strong technical skill set');
    if (rawText.toLowerCase().includes('experience')) strengths.push('Relevant work experience');
    if (rawText.toLowerCase().includes('education')) strengths.push('Well-documented educational background');
    if (emailMatch) strengths.push('Complete contact information provided');
    if (skills.length < 5) recommendations.push('Add more technical skills to your resume');
    if (!rawText.toLowerCase().includes('project')) recommendations.push('Add more detailed work experience or projects to demonstrate capabilities');
    if (!phoneMatch) recommendations.push('Add your phone number for better recruiter reach');
    if (!rawText.toLowerCase().includes('certif')) recommendations.push('Consider adding certifications to strengthen your profile');

    const parsedData = { name, email: emailMatch ? emailMatch[0] : null, phone: phoneMatch ? phoneMatch[0] : null, skills, summary: lines.slice(1, 4).join(' ') };

    const resume = await Resume.findOneAndUpdate(
      { userId: req.user._id },
      { userId: req.user._id, rawText, parsedData, profileScore, strengths, recommendations, fileName: req.file?.originalname || 'text_input' },
      { upsert: true, new: true }
    );

    await User.findByIdAndUpdate(req.user._id, { resumeData: parsedData, profileScore, skillsAssessed: skills.length });

    res.json({ success: true, resume: { ...resume.toObject(), profileScore, strengths, recommendations, skills, name: parsedData.name, email: parsedData.email, phone: parsedData.phone } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/resume/build
router.post('/build', protect, async (req, res) => {
  try {
    const { personalInfo, education, experience, projects, skills } = req.body;
    const rawText = `
      ${personalInfo?.firstName} ${personalInfo?.lastName}
      ${personalInfo?.email} ${personalInfo?.phone}
      ${personalInfo?.location}
      ${personalInfo?.summary}
      Education: ${education?.map(e => `${e.degree} ${e.institution} ${e.year}`).join(', ')}
      Experience: ${experience?.map(e => `${e.jobTitle} at ${e.company} ${e.duration}: ${e.description}`).join('. ')}
      Projects: ${projects?.map(p => `${p.title}: ${p.description} Technologies: ${p.technologies}`).join('. ')}
      Skills: ${skills?.join(', ')}
    `;
    const parsedSkills = extractSkills(rawText);
    const profileScore = scoreProfile(rawText, parsedSkills);
    const resume = await Resume.findOneAndUpdate(
      { userId: req.user._id },
      { userId: req.user._id, rawText, parsedData: { name: `${personalInfo?.firstName} ${personalInfo?.lastName}`, email: personalInfo?.email, phone: personalInfo?.phone, skills: parsedSkills, experience, education, projects, summary: personalInfo?.summary }, profileScore, strengths: ['Built with AI assistance'], recommendations: [], fileName: 'built_resume' },
      { upsert: true, new: true }
    );
    await User.findByIdAndUpdate(req.user._id, { resumeData: resume.parsedData, profileScore });
    res.json({ success: true, resume: resume.toObject(), profileScore });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/resume/me
router.get('/me', protect, async (req, res) => {
  try {
    const resume = await Resume.findOne({ userId: req.user._id });
    res.json({ success: true, resume });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
