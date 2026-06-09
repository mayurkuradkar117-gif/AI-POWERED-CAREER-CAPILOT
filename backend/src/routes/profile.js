const express = require('express');
const router = express.Router();
const Profile = require('../models/Profile');
const { protect } = require('../middleware/auth');

// @desc    Get current user's profile
// @route   GET /api/profile
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let profile = await Profile.findOne({ user: req.user._id });
    
    if (!profile) {
      // Fallback: create if somehow not initialized during registration
      profile = await Profile.create({
        user: req.user._id,
        name: req.user.email.split('@')[0]
      });
    }

    res.json(profile);
  } catch (error) {
    console.error('Fetch profile error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Create or update user profile
// @route   POST /api/profile
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const {
      name,
      title,
      bio,
      avatar,
      skills,
      experience,
      education,
      socialLinks,
      resumeUrl
    } = req.body;

    // Build profile object
    const profileFields = {};
    profileFields.user = req.user._id;
    if (name !== undefined) profileFields.name = name;
    if (title !== undefined) profileFields.title = title;
    if (bio !== undefined) profileFields.bio = bio;
    if (avatar !== undefined) profileFields.avatar = avatar;
    
    // Skills - Split string into array, or use array directly
    if (skills !== undefined) {
      profileFields.skills = Array.isArray(skills) 
        ? skills 
        : skills.split(',').map(skill => skill.trim()).filter(skill => skill !== '');
    }

    if (experience !== undefined) profileFields.experience = experience;
    if (education !== undefined) profileFields.education = education;
    if (socialLinks !== undefined) profileFields.socialLinks = socialLinks;
    if (resumeUrl !== undefined) profileFields.resumeUrl = resumeUrl;

    let profile = await Profile.findOne({ user: req.user._id });

    if (profile) {
      // Update
      profile = await Profile.findOneAndUpdate(
        { user: req.user._id },
        { $set: profileFields },
        { new: true }
      );
      return res.json(profile);
    }

    // Create if doesn't exist
    profile = new Profile(profileFields);
    await profile.save();
    res.json(profile);
  } catch (error) {
    console.error('Update profile error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
