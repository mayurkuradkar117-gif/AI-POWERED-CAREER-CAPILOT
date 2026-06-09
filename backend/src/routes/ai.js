const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { generateAIResponse } = require('../config/ai');

// Helper to clean JSON response from AI
const cleanJson = (rawResponse) => {
  let clean = rawResponse.trim();
  if (clean.startsWith('```json')) {
    clean = clean.replace(/```json/g, '').replace(/```/g, '').trim();
  } else if (clean.startsWith('```')) {
    clean = clean.replace(/```/g, '').trim();
  }
  return clean;
};

// @desc    Career Coach Chat
// @route   POST /api/ai/chat
// @access  Private
router.post('/chat', protect, async (req, res) => {
  try {
    const { message, chatHistory } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Please provide a message' });
    }

    const systemPrompt = `You are DevPilot AI, a career-oriented developer assistant and mentor.
Provide helpful, professional, and concrete advice on resume building, interview practice, system design, portfolio creation, and general developer career paths.`;

    // Compile simple chat transcript for context
    let contextPrompt = '';
    if (chatHistory && Array.isArray(chatHistory)) {
      chatHistory.slice(-5).forEach(msg => {
        contextPrompt += `${msg.sender === 'user' ? 'User' : 'Assistant'}: ${msg.text}\n`;
      });
    }
    contextPrompt += `User: ${message}`;

    const reply = await generateAIResponse(contextPrompt, systemPrompt);
    res.json({ reply });
  } catch (error) {
    console.error('Chat error:', error.message);
    res.status(500).json({ message: 'Server error during chat' });
  }
});

// @desc    Cover Letter Generator
// @route   POST /api/ai/cover-letter
// @access  Private
router.post('/cover-letter', protect, async (req, res) => {
  try {
    const { jobTitle, companyName, jobDescription, profileInfo } = req.body;

    if (!jobTitle || !companyName) {
      return res.status(400).json({ message: 'Please provide job title and company name' });
    }

    const systemPrompt = `You are a professional resume writer.
Generate a tailored, high-converting, premium cover letter for the specified job role and company.
Keep it under 350 words. Use standard formal business formatting. Do not output markdown code blocks.`;

    const userPrompt = `Job Title: ${jobTitle}\nCompany Name: ${companyName}\nJob Description: ${jobDescription || 'Standard requirements'}\nCandidate background: ${profileInfo || 'Software developer interested in scaling apps.'}`;

    const coverLetter = await generateAIResponse(userPrompt, systemPrompt);
    res.json({ coverLetter });
  } catch (error) {
    console.error('Cover letter error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    LinkedIn Profile Optimizer
// @route   POST /api/ai/linkedin
// @access  Private
router.post('/linkedin', protect, async (req, res) => {
  try {
    const { currentHeadline, currentSummary, skills } = req.body;

    const systemPrompt = `You are a recruiter specializing in LinkedIn profile optimization.
Analyze the user's current headline and summary, and suggest a high-impact developer headline, a professional summary, key resume keywords to include, and a profile strength score (0-100).
Your response must be a STRICT JSON object containing:
- headline: string
- summary: string
- suggestedKeywords: array of strings
- profileStrengthScore: number

Your response must be ONLY valid JSON, with no markdown code blocks or backticks.`;

    const userPrompt = `Current Headline: ${currentHeadline || 'None'}\nCurrent Summary: ${currentSummary || 'None'}\nSkills: ${skills || 'None'}`;

    const aiResponseRaw = await generateAIResponse(userPrompt, systemPrompt);
    
    let analysis;
    try {
      analysis = JSON.parse(cleanJson(aiResponseRaw));
    } catch (err) {
      console.error('LinkedIn parser error:', err.message);
      analysis = {
        headline: `${currentHeadline || 'Software Developer'} | React & Node.js Engineer | Building Scalable Tech`,
        summary: `Results-driven developer with skills in web applications, optimization, and REST API development. Passionate about solving complex problems and collaborating with product teams.`,
        suggestedKeywords: ['React', 'JavaScript', 'Node.js', 'Web Apps'],
        profileStrengthScore: 78
      };
    }

    res.json(analysis);
  } catch (error) {
    console.error('LinkedIn API error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    GitHub Portfolio Analyzer
// @route   POST /api/ai/github
// @access  Private
router.post('/github', protect, async (req, res) => {
  try {
    const { githubUsername } = req.body;

    if (!githubUsername) {
      return res.status(400).json({ message: 'Please provide a GitHub username' });
    }

    const systemPrompt = `You are a technical recruiter.
Provide a simulated assessment of the user's GitHub profile containing repo count, language composition, annual contributions count, profile analysis, and 2 customized project ideas to build.
Your response must be a STRICT JSON object containing:
- repositoriesCount: number
- languages: array of objects with keys "name" (string) and "percentage" (number)
- contributionsCount: number
- analysis: string (recruiter review)
- projectRecommendations: array of objects with keys "title" (string) and "description" (string)

Your response must be ONLY valid JSON, with no markdown code blocks or backticks.`;

    const userPrompt = `GitHub Username: ${githubUsername}`;

    const aiResponseRaw = await generateAIResponse(userPrompt, systemPrompt);
    
    let analysis;
    try {
      analysis = JSON.parse(cleanJson(aiResponseRaw));
    } catch (err) {
      console.error('GitHub parser error:', err.message);
      analysis = {
        repositoriesCount: 8,
        languages: [
          { name: 'JavaScript', percentage: 70 },
          { name: 'HTML', percentage: 20 },
          { name: 'CSS', percentage: 10 }
        ],
        contributionsCount: 154,
        analysis: `Good starting activity on GitHub. Projects are focused on front-end layouts. Expand into full-stack and deployments to attract enterprise roles.`,
        projectRecommendations: [
          {
            title: 'Full-Stack Developer Platform',
            description: 'Implement user auth, database storage, and deploy it to a cloud provider.'
          }
        ]
      };
    }

    res.json(analysis);
  } catch (error) {
    console.error('GitHub API error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Mock Interview Coach
// @route   POST /api/ai/interview
// @access  Private
router.post('/interview', protect, async (req, res) => {
  try {
    const { targetRole, question, answer } = req.body;

    if (!targetRole || !question || !answer) {
      return res.status(400).json({ message: 'Please provide role, question, and answer' });
    }

    const systemPrompt = `You are an expert technical interviewer.
Evaluate the candidate's answer for the target role. Assess technical accuracy, communication quality, and confidence.
Your response must be a STRICT JSON object containing:
- score: number between 1 and 10
- feedback: detailed text describing what they did well and where they can improve
- confidenceScore: number between 0 and 100 representing confidence delivery
- communicationScore: number between 0 and 100 representing clarity and wording

Your response must be ONLY valid JSON, with no markdown code blocks or backticks.`;

    const userPrompt = `Target Role: ${targetRole}\nQuestion: ${question}\nCandidate Answer: ${answer}`;

    const aiResponseRaw = await generateAIResponse(userPrompt, systemPrompt);
    
    let grading;
    try {
      grading = JSON.parse(cleanJson(aiResponseRaw));
    } catch (err) {
      console.error('Interview grading parser error:', err.message);
      grading = {
        score: 7,
        feedback: `Your response answers the basic question. Make sure to detail your practical experience using standard concepts and explain architectural implications.`,
        confidenceScore: 80,
        communicationScore: 75
      };
    }

    res.json(grading);
  } catch (error) {
    console.error('Interview API error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
