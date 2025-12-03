const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  month: {
    type: String,
    required: true // Format: "YYYY-MM"
  },
  totalSpending: {
    type: Number,
    required: true
  },
  categoryBreakdown: {
    type: Map,
    of: Number,
    default: {}
  },
  aiSummary: {
    type: String,
    default: ''
  },
  topCategories: [{
    category: String,
    amount: Number,
    percentage: Number
  }],
  savingSuggestions: {
    type: String,
    default: ''
  },
  suggestedBudget: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
analysisSchema.index({ user: 1, month: -1 });

module.exports = mongoose.model('Analysis', analysisSchema);
