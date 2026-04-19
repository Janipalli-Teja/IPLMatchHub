const mongoose = require('mongoose');

const keywordSchema = new mongoose.Schema({
  term: {
    type: String,
    required: true,
    unique: true,
  },
  category: {
    type: String,
    enum: ['prediction', 'dream11', 'pitch-report', 'playing-11', 'general'],
    default: 'general',
  },
  usageCount: {
    type: Number,
    default: 0,
  }
}, { timestamps: true });

module.exports = mongoose.model('Keyword', keywordSchema);
