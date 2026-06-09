const mongoose = require('mongoose');

const ResumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  contentText: {
    type: String,
    default: ''
  },
  atsScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  analysis: {
    missingKeywords: {
      type: [String],
      default: []
    },
    strength: {
      type: String,
      default: ''
    },
    suggestions: {
      type: String,
      default: ''
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const { getModel } = require('../config/mockDb');

module.exports = getModel('resumes', mongoose.model('Resume', ResumeSchema));
