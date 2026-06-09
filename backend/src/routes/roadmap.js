const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Roadmap = require('../models/Roadmap');
const Profile = require('../models/Profile');
const { generateAIResponse } = require('../config/ai');

// @desc    Generate a custom career roadmap
// @route   POST /api/roadmap/generate
// @access  Private
router.post('/generate', protect, async (req, res) => {
  try {
    const { targetRole } = req.body;

    if (!targetRole) {
      return res.status(400).json({ message: 'Please provide a target role' });
    }

    // Retrieve user profile to check existing skills
    const profile = await Profile.findOne({ user: req.user._id });
    const userSkills = profile ? profile.skills.join(', ') : '';

    // Build prompt for AI
    const systemPrompt = `You are an expert career advisor and tech lead.
Generate a structured, sequential career roadmap to help a user transition into the target role.
Take into account the user's current skills. Focus on what they need to learn next.
Your response MUST be a STRICT JSON object containing:
- role: target role string
- topics: array of 3-4 objects, each containing:
  - title: phase/topic title
  - description: description of what this phase covers
  - order: numeric sorting order (1, 2, 3...)
  - tasks: array of 3-4 objects, each containing:
    - title: specific learning milestone or actionable task

Your response must be ONLY valid JSON, with no markdown code blocks or backticks. Example:
{
  "role": "Frontend Developer",
  "topics": [
    {
      "title": "Version Control & Hosting",
      "description": "Learn Git...",
      "order": 1,
      "tasks": [
        { "title": "Master branching and merging" }
      ]
    }
  ]
}`;

    const userPrompt = `Target Role: ${targetRole}\nCurrent User Skills: ${userSkills || 'None listed'}`;

    const aiResponseRaw = await generateAIResponse(userPrompt, systemPrompt);

    let roadmapData;
    try {
      let cleanJson = aiResponseRaw.trim();
      if (cleanJson.startsWith('```json')) {
        cleanJson = cleanJson.replace(/```json/g, '').replace(/```/g, '').trim();
      } else if (cleanJson.startsWith('```')) {
        cleanJson = cleanJson.replace(/```/g, '').trim();
      }
      roadmapData = JSON.parse(cleanJson);
    } catch (jsonError) {
      console.error('Failed to parse Roadmap AI response as JSON. Raw response:', aiResponseRaw);
      // Fallback roadmap data
      roadmapData = {
        role: targetRole,
        topics: [
          {
            title: 'Foundations & Version Control',
            description: 'Learn fundamental CLI, Git commands, and basic networking.',
            order: 1,
            tasks: [
              { title: 'Learn Advanced Git Branching & Merging workflows' },
              { title: 'Understand HTTP status codes, verbs, and header payloads' }
            ]
          },
          {
            title: 'Advanced Programming & Frameworks',
            description: 'Master strict typing and modular app structure.',
            order: 2,
            tasks: [
              { title: 'Understand language syntax and modules' },
              { title: 'Build and deploy a simple full-stack app' }
            ]
          }
        ]
      };
    }

    // Create database document
    const newRoadmap = await Roadmap.create({
      user: req.user._id,
      targetRole: roadmapData.role || targetRole,
      topics: (roadmapData.topics || []).map(topic => ({
        title: topic.title,
        description: topic.description || '',
        order: topic.order || 1,
        tasks: (topic.tasks || []).map(task => ({
          title: task.title,
          completed: false
        }))
      }))
    });

    res.status(201).json(newRoadmap);
  } catch (error) {
    console.error('Generate roadmap server error:', error.message);
    res.status(500).json({ message: 'Server error during roadmap generation' });
  }
});

// @desc    Get user's roadmaps
// @route   GET /api/roadmap
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const roadmaps = await Roadmap.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(roadmaps);
  } catch (error) {
    console.error('Fetch roadmaps error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Toggle task completion status
// @route   PUT /api/roadmap/task/:roadmapId/:topicId/:taskId
// @access  Private
router.put('/task/:roadmapId/:topicId/:taskId', protect, async (req, res) => {
  try {
    const { roadmapId, topicId, taskId } = req.params;

    const roadmap = await Roadmap.findOne({ _id: roadmapId, user: req.user._id });
    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }

    const topic = roadmap.topics.id(topicId);
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found in roadmap' });
    }

    const task = topic.tasks.id(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found in topic' });
    }

    // Toggle status
    task.completed = !task.completed;
    await roadmap.save();

    res.json(roadmap);
  } catch (error) {
    console.error('Toggle task error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
