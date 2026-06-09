const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  }
});

const TopicSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  order: {
    type: Number,
    required: true
  },
  tasks: [TaskSchema]
});

const RoadmapSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetRole: {
    type: String,
    required: true
  },
  topics: [TopicSchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const { getModel } = require('../config/mockDb');

module.exports = getModel('roadmaps', mongoose.model('Roadmap', RoadmapSchema));
