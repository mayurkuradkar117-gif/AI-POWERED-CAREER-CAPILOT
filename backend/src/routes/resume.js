const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');
const { protect } = require('../middleware/auth');
const Resume = require('../models/Resume');
const Profile = require('../models/Profile');
const { generateAIResponse } = require('../config/ai');

// Configure Multer local disk storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, `${req.user._id}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

// File filter for resumes (PDF, Word, TXT)
const fileFilter = (req, file, cb) => {
  const filetypes = /pdf|docx|doc|txt/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname || mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only PDF, DOCX, DOC, and TXT files are allowed'));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter
});

// @desc    Upload & Analyze Resume
// @route   POST /api/resume/upload
// @access  Private
router.post('/upload', protect, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a resume file' });
    }

    const filePath = req.file.path;
    const fileExtension = path.extname(req.file.originalname).toLowerCase();
    let resumeText = '';

    // 1. Parse Resume Text according to file type
    try {
      if (fileExtension === '.pdf') {
        const dataBuffer = fs.readFileSync(filePath);
        const pdfData = await pdf(dataBuffer);
        resumeText = pdfData.text;
      } else if (fileExtension === '.docx' || fileExtension === '.doc') {
        const result = await mammoth.extractRawText({ path: filePath });
        resumeText = result.value;
      } else if (fileExtension === '.txt') {
        resumeText = fs.readFileSync(filePath, 'utf8');
      } else {
        return res.status(400).json({ message: 'Unsupported file type' });
      }
    } catch (parseError) {
      console.error('File parsing error:', parseError.message);
      return res.status(422).json({ 
        message: 'Could not extract text from file. Please ensure it is a valid PDF or Word document.' 
      });
    }

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({ message: 'The uploaded file appears to be empty or image-only' });
    }

    // 2. Call Gemini AI (or Mock) to analyze the resume
    const systemPrompt = `You are a professional recruiting coordinator and ATS scanner.
Analyze the resume and return a STRICT JSON object containing:
- atsScore: number between 0 and 100
- missingKeywords: array of strings containing technical keywords missing relative to industry expectations
- strength: a brief text describing the core strengths of this resume
- suggestions: a text describing 3-4 actionable tips to improve this resume

Your response must be ONLY valid JSON, with no markdown code blocks or backticks. Example:
{
  "atsScore": 75,
  "missingKeywords": ["Docker", "Kubernetes"],
  "strength": "Clean format...",
  "suggestions": "1. Use Action Verbs..."
}`;

    const userPrompt = `Resume text: \n\n ${resumeText.slice(0, 10000)}`; // limit size to avoid token issues

    const aiResponseRaw = await generateAIResponse(userPrompt, systemPrompt);
    
    let analysis;
    try {
      // Clean up the markdown JSON block formatting if present
      let cleanJson = aiResponseRaw.trim();
      if (cleanJson.startsWith('```json')) {
        cleanJson = cleanJson.replace(/```json/g, '').replace(/```/g, '').trim();
      } else if (cleanJson.startsWith('```')) {
        cleanJson = cleanJson.replace(/```/g, '').trim();
      }
      analysis = JSON.parse(cleanJson);
    } catch (jsonError) {
      console.error('Failed to parse AI response as JSON. Raw response:', aiResponseRaw);
      // Fallback structured analysis if JSON parsing failed
      analysis = {
        atsScore: 70,
        missingKeywords: ['TypeScript', 'Jest', 'CI/CD'],
        strength: 'Foundational experience in software engineering concepts.',
        suggestions: '1. Re-format resume to be ATS friendly.\n2. Quantify achievements using numbers and metrics.'
      };
    }

    // 3. Save to database
    const relativeFileUrl = `/uploads/${path.basename(filePath)}`;
    
    const newResume = await Resume.create({
      user: req.user._id,
      fileUrl: relativeFileUrl,
      fileName: req.file.originalname,
      contentText: resumeText,
      atsScore: analysis.atsScore || 70,
      analysis: {
        missingKeywords: analysis.missingKeywords || [],
        strength: analysis.strength || 'Good general experience.',
        suggestions: analysis.suggestions || ''
      }
    });

    // Proactively update user's profile with resume URL and parsed skills if profile exists
    const profile = await Profile.findOne({ user: req.user._id });
    if (profile) {
      profile.resumeUrl = relativeFileUrl;
      // Merge missing skills or try to extract skills from text if possible
      await profile.save();
    }

    res.status(201).json(newResume);
  } catch (error) {
    console.error('Resume upload/analysis server error:', error.message);
    res.status(500).json({ message: 'Server error during resume processing' });
  }
});

// @desc    Get user's uploaded resumes
// @route   GET /api/resume
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(resumes);
  } catch (error) {
    console.error('Fetch resumes error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
