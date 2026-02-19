const mongoose = require('mongoose');

const skillItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    required: true
  },
  percentage: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  }
});

const skillSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    trim: true
  },
  skills: [skillItemSchema],
  order: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model('Skill', skillSchema);
