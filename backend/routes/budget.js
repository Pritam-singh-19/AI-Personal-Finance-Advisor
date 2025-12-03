const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

// @route   GET /api/budget
// @desc    Get user's budget settings
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    res.json({
      monthlyBudget: req.user.monthlyBudget,
      categoryBudgets: req.user.categoryBudgets
    });
  } catch (error) {
    console.error('Get budget error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/budget/monthly
// @desc    Update monthly budget
// @access  Private
router.put('/monthly', auth, async (req, res) => {
  try {
    const { amount } = req.body;

    if (amount === undefined || amount < 0) {
      return res.status(400).json({ message: 'Valid amount is required' });
    }

    req.user.monthlyBudget = amount;
    await req.user.save();

    res.json({
      monthlyBudget: req.user.monthlyBudget,
      message: 'Monthly budget updated successfully'
    });
  } catch (error) {
    console.error('Update monthly budget error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/budget/category
// @desc    Update category budget
// @access  Private
router.put('/category', auth, async (req, res) => {
  try {
    const { category, amount } = req.body;

    if (!category || amount === undefined || amount < 0) {
      return res.status(400).json({ message: 'Category and valid amount are required' });
    }

    const validCategories = ['food', 'rent', 'transport', 'shopping', 'subscriptions', 'entertainment', 'healthcare', 'utilities', 'others'];
    
    if (!validCategories.includes(category)) {
      return res.status(400).json({ message: 'Invalid category' });
    }

    req.user.categoryBudgets[category] = amount;
    await req.user.save();

    res.json({
      categoryBudgets: req.user.categoryBudgets,
      message: 'Category budget updated successfully'
    });
  } catch (error) {
    console.error('Update category budget error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/budget/status
// @desc    Get current budget status with alerts
// @access  Private
router.get('/status', auth, async (req, res) => {
  try {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // Get current month transactions
    const transactions = await Transaction.find({
      user: req.user._id,
      type: 'expense',
      date: { $gte: startDate, $lte: endDate }
    });

    // Calculate spending
    let totalSpending = 0;
    const categorySpending = {};

    transactions.forEach(transaction => {
      totalSpending += transaction.amount;
      categorySpending[transaction.category] = 
        (categorySpending[transaction.category] || 0) + transaction.amount;
    });

    // Calculate budget status
    const monthlyBudgetStatus = calculateBudgetStatus(
      totalSpending,
      req.user.monthlyBudget
    );

    const categoryBudgetStatus = {};
    Object.keys(req.user.categoryBudgets).forEach(category => {
      const budget = req.user.categoryBudgets[category];
      const spent = categorySpending[category] || 0;
      
      if (budget > 0) {
        categoryBudgetStatus[category] = calculateBudgetStatus(spent, budget);
      }
    });

    // Generate alerts
    const alerts = [];

    if (monthlyBudgetStatus.status === 'over') {
      alerts.push({
        type: 'danger',
        category: 'overall',
        message: `You've exceeded your monthly budget by $${monthlyBudgetStatus.difference.toFixed(2)}!`
      });
    } else if (monthlyBudgetStatus.status === 'warning') {
      alerts.push({
        type: 'warning',
        category: 'overall',
        message: `You've used ${monthlyBudgetStatus.percentage.toFixed(0)}% of your monthly budget.`
      });
    }

    Object.entries(categoryBudgetStatus).forEach(([category, status]) => {
      if (status.status === 'over') {
        alerts.push({
          type: 'danger',
          category,
          message: `${capitalizeFirst(category)} spending exceeded budget by $${status.difference.toFixed(2)}!`
        });
      } else if (status.status === 'warning') {
        alerts.push({
          type: 'warning',
          category,
          message: `${capitalizeFirst(category)}: ${status.percentage.toFixed(0)}% of budget used.`
        });
      }
    });

    res.json({
      totalSpending,
      monthlyBudget: req.user.monthlyBudget,
      monthlyBudgetStatus,
      categorySpending,
      categoryBudgets: req.user.categoryBudgets,
      categoryBudgetStatus,
      alerts
    });
  } catch (error) {
    console.error('Get budget status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to calculate budget status
function calculateBudgetStatus(spent, budget) {
  if (budget === 0) {
    return {
      spent,
      budget,
      remaining: 0,
      percentage: 0,
      status: 'no-budget'
    };
  }

  const percentage = (spent / budget) * 100;
  const remaining = budget - spent;
  const difference = Math.abs(remaining);

  let status;
  if (percentage >= 100) {
    status = 'over';
  } else if (percentage >= 80) {
    status = 'warning';
  } else if (percentage >= 50) {
    status = 'normal';
  } else {
    status = 'good';
  }

  return {
    spent,
    budget,
    remaining,
    percentage,
    difference,
    status
  };
}

// Helper function to capitalize first letter
function capitalizeFirst(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

module.exports = router;
