const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const Analysis = require('../models/Analysis');
const auth = require('../middleware/auth');
const { analyzeSpending, getSpendingAdvice } = require('../services/aiService');

// @route   POST /api/analysis/generate
// @desc    Generate AI analysis for current or specific month
// @access  Private
router.post('/generate', auth, async (req, res) => {
  try {
    const { month } = req.body; // Format: "YYYY-MM"
    
    let startDate, endDate, monthStr;
    
    if (month) {
      const [year, monthNum] = month.split('-');
      startDate = new Date(year, monthNum - 1, 1);
      endDate = new Date(year, monthNum, 0, 23, 59, 59);
      monthStr = month;
    } else {
      const now = new Date();
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    }

    // Get transactions for the period
    const transactions = await Transaction.find({
      user: req.user._id,
      date: { $gte: startDate, $lte: endDate }
    });

    if (transactions.length === 0) {
      return res.status(400).json({ message: 'No transactions found for this period' });
    }

    // Generate AI analysis
    const analysisData = await analyzeSpending(transactions, req.user.monthlyBudget);

    // Delete existing analysis to force fresh generation
    await Analysis.deleteOne({
      user: req.user._id,
      month: monthStr
    });

    // Create new analysis with fresh AI insights
    const analysis = new Analysis({
      user: req.user._id,
      month: monthStr,
      totalSpending: analysisData.totalSpending,
      categoryBreakdown: analysisData.categoryBreakdown,
      aiSummary: analysisData.aiSummary,
      topCategories: analysisData.topCategories,
      suggestedBudget: analysisData.suggestedBudget
    });

    await analysis.save();

    res.json({ analysis });
  } catch (error) {
    console.error('Generate analysis error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   GET /api/analysis/:month
// @desc    Get saved analysis for a specific month
// @access  Private
router.get('/:month', auth, async (req, res) => {
  try {
    const analysis = await Analysis.findOne({
      user: req.user._id,
      month: req.params.month
    });

    if (!analysis) {
      return res.status(404).json({ message: 'No analysis found for this month' });
    }

    res.json({ analysis });
  } catch (error) {
    console.error('Get analysis error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analysis/history/all
// @desc    Get all historical analyses
// @access  Private
router.get('/history/all', auth, async (req, res) => {
  try {
    const analyses = await Analysis.find({
      user: req.user._id
    }).sort({ month: -1 }).limit(12); // Last 12 months

    res.json({ analyses });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/analysis/advice
// @desc    Get AI advice for a specific question
// @access  Private
router.post('/advice', auth, async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ message: 'Question is required' });
    }

    // Get recent spending data for context
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const transactions = await Transaction.find({
      user: req.user._id,
      date: { $gte: startDate }
    });

    let totalSpending = 0;
    const categoryTotals = {};

    transactions.forEach(t => {
      if (t.type === 'expense') {
        totalSpending += t.amount;
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      }
    });

    const topCategory = Object.entries(categoryTotals)
      .sort(([, a], [, b]) => b - a)[0];

    const userContext = {
      totalSpending,
      monthlyBudget: req.user.monthlyBudget,
      topCategory: topCategory ? `${topCategory[0]} ($${topCategory[1].toFixed(2)})` : 'N/A'
    };

    const advice = await getSpendingAdvice(question, userContext);

    res.json({ advice });
  } catch (error) {
    console.error('Get advice error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

module.exports = router;
