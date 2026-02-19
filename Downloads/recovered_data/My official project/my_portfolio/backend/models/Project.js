const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  image: {
    type: String,
    required: true
  },
  techStack: [{
    type: String,
    required: true
  }],
  description: {
    type: String,
    required: true
  },
  liveLink: {
    type: String,
    default: '#'
  },
  privateRepo: {
    type: String,
    default: '#'
  },
  category: {
    type: String,
    enum: ['Web', 'AI/ML', 'Tools'],
    required: true
  },
  order: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
