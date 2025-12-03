const express = require('express');
const router = express.Router();
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

// Category keywords for auto-categorization
const categoryKeywords = {
  food: ['restaurant', 'grocery', 'food', 'cafe', 'starbucks', 'mcdonald', 'pizza', 'burger', 'dining', 'uber eats', 'doordash', 'grubhub', 'supermarket'],
  rent: ['rent', 'lease', 'housing', 'apartment', 'mortgage'],
  transport: ['uber', 'lyft', 'gas', 'fuel', 'parking', 'metro', 'bus', 'train', 'transit', 'taxi', 'car'],
  shopping: ['amazon', 'walmart', 'target', 'shop', 'store', 'mall', 'retail', 'clothing', 'fashion'],
  subscriptions: ['netflix', 'spotify', 'subscription', 'prime', 'hulu', 'disney', 'apple music', 'youtube premium'],
  entertainment: ['movie', 'cinema', 'theatre', 'concert', 'game', 'entertainment', 'ticket'],
  healthcare: ['hospital', 'doctor', 'pharmacy', 'medical', 'health', 'clinic', 'medicine', 'cvs', 'walgreens'],
  utilities: ['electric', 'water', 'internet', 'phone', 'utility', 'bill', 'cable', 'telecom']
};

// Auto-categorize transaction based on description
const autoCategorizе = (description) => {
  const lowerDesc = description.toLowerCase();
  
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(keyword => lowerDesc.includes(keyword))) {
      return category;
    }
  }
  
  return 'others';
};

// @route   GET /api/transactions
// @desc    Get all transactions for user with filters
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { startDate, endDate, category, type } = req.query;
    
    // Build query
    const query = { user: req.user._id };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (type && type !== 'all') {
      query.type = type;
    }
    
    const transactions = await Transaction.find(query).sort({ date: -1 });
    
    res.json({ transactions });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/transactions
// @desc    Add a new transaction manually
// @access  Private
router.post('/', [
  auth,
  body('date').notEmpty().withMessage('Date is required'),
  body('description').notEmpty().trim().withMessage('Description is required'),
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('category').optional().isIn(['food', 'rent', 'transport', 'shopping', 'subscriptions', 'entertainment', 'healthcare', 'utilities', 'others'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { date, description, amount, category, type } = req.body;
    
    // Auto-categorize if not provided
    const finalCategory = category || autoCategorizе(description);

    const transaction = new Transaction({
      user: req.user._id,
      date: new Date(date),
      description,
      amount: Math.abs(parseFloat(amount)),
      category: finalCategory,
      type: type || 'expense'
    });

    await transaction.save();

    res.status(201).json({ transaction });
  } catch (error) {
    console.error('Add transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/transactions/upload
// @desc    Upload CSV file with transactions
// @access  Private
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const transactions = [];
    const errors = [];

    // Read and parse CSV file
    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (row) => {
        try {
          // Expected format: date, description, amount
          // You can adjust this based on your CSV format
          const date = new Date(row.date || row.Date);
          const description = row.description || row.Description || '';
          const amount = Math.abs(parseFloat(row.amount || row.Amount || 0));
          
          if (!isNaN(date.getTime()) && description && amount > 0) {
            const category = autoCategorizе(description);
            
            transactions.push({
              user: req.user._id,
              date,
              description,
              amount,
              category,
              type: 'expense'
            });
          }
        } catch (err) {
          errors.push(`Error parsing row: ${JSON.stringify(row)}`);
        }
      })
      .on('end', async () => {
        try {
          // Insert all transactions
          if (transactions.length > 0) {
            await Transaction.insertMany(transactions);
          }

          // Clean up uploaded file
          fs.unlinkSync(req.file.path);

          res.json({
            message: 'Transactions uploaded successfully',
            imported: transactions.length,
            errors: errors.length > 0 ? errors : undefined
          });
        } catch (error) {
          console.error('Insert transactions error:', error);
          fs.unlinkSync(req.file.path);
          res.status(500).json({ message: 'Error saving transactions' });
        }
      })
      .on('error', (error) => {
        console.error('CSV parsing error:', error);
        fs.unlinkSync(req.file.path);
        res.status(500).json({ message: 'Error parsing CSV file' });
      });

  } catch (error) {
    console.error('Upload error:', error);
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/transactions/upload-pdf
// @desc    Upload PDF bank statement and extract transactions using AI
// @access  Private
router.post('/upload-pdf', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Check if file is PDF
    if (!req.file.originalname.toLowerCase().endsWith('.pdf')) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Only PDF files are allowed' });
    }

    // Read PDF file
    const pdfBuffer = fs.readFileSync(req.file.path);

    // Extract transactions using AI
    const { extractTransactionsFromPDF } = require('../services/pdfService');
    const extractedTransactions = await extractTransactionsFromPDF(pdfBuffer);

    if (!extractedTransactions || extractedTransactions.length === 0) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ 
        message: 'No transactions found in the PDF. Please ensure it is a valid bank statement.' 
      });
    }

    // Add user ID to all transactions
    const transactionsToInsert = extractedTransactions.map(t => ({
      user: req.user._id,
      date: new Date(t.date),
      description: t.description,
      amount: Math.abs(parseFloat(t.amount)),
      category: t.category,
      type: t.type
    }));

    // Insert all transactions
    const insertedTransactions = await Transaction.insertMany(transactionsToInsert);

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    res.json({
      message: 'Bank statement processed successfully',
      imported: insertedTransactions.length,
      transactions: insertedTransactions
    });

  } catch (error) {
    console.error('PDF upload error:', error);
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ 
      message: error.message || 'Error processing bank statement PDF' 
    });
  }
});

// @route   PUT /api/transactions/:id
// @desc    Update a transaction
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const { date, description, amount, category, type } = req.body;
    
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    if (date) transaction.date = new Date(date);
    if (description) transaction.description = description;
    if (amount) transaction.amount = Math.abs(parseFloat(amount));
    if (category) transaction.category = category;
    if (type) transaction.type = type;

    await transaction.save();

    res.json({ transaction });
  } catch (error) {
    console.error('Update transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/transactions/:id
// @desc    Delete a transaction
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/transactions/delete-all
// @desc    Delete all transactions for the user
// @access  Private
router.delete('/delete-all/confirm', auth, async (req, res) => {
  try {
    const result = await Transaction.deleteMany({ user: req.user._id });

    res.json({ 
      message: 'All transactions deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Delete all transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/transactions/stats
// @desc    Get transaction statistics
// @access  Private
router.get('/stats/summary', auth, async (req, res) => {
  try {
    const { month } = req.query;
    
    let startDate, endDate;
    
    if (month) {
      // Format: "YYYY-MM"
      const [year, monthNum] = month.split('-');
      startDate = new Date(year, monthNum - 1, 1);
      endDate = new Date(year, monthNum, 0, 23, 59, 59);
    } else {
      // Current month
      const now = new Date();
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    }

    const transactions = await Transaction.find({
      user: req.user._id,
      date: { $gte: startDate, $lte: endDate }
    });

    // Calculate statistics
    const stats = {
      totalExpenses: 0,
      totalIncome: 0,
      categoryBreakdown: {},
      transactionCount: transactions.length
    };

    transactions.forEach(transaction => {
      if (transaction.type === 'expense') {
        stats.totalExpenses += transaction.amount;
        stats.categoryBreakdown[transaction.category] = 
          (stats.categoryBreakdown[transaction.category] || 0) + transaction.amount;
      } else {
        stats.totalIncome += transaction.amount;
      }
    });

    res.json({ stats, period: { startDate, endDate } });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/transactions/stats/trends
// @desc    Get spending trends over multiple months
// @access  Private
router.get('/stats/trends', auth, async (req, res) => {
  try {
    const { months = 6 } = req.query;
    const trends = [];
    
    for (let i = 0; i < parseInt(months); i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      
      const startDate = new Date(date.getFullYear(), date.getMonth(), 1);
      const endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);
      
      const transactions = await Transaction.find({
        user: req.user._id,
        date: { $gte: startDate, $lte: endDate }
      });
      
      const monthData = {
        month: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        label: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        totalExpenses: 0,
        totalIncome: 0,
        netSavings: 0,
        categoryBreakdown: {},
        transactionCount: transactions.length
      };
      
      transactions.forEach(t => {
        if (t.type === 'expense') {
          monthData.totalExpenses += t.amount;
          monthData.categoryBreakdown[t.category] = 
            (monthData.categoryBreakdown[t.category] || 0) + t.amount;
        } else {
          monthData.totalIncome += t.amount;
        }
      });
      
      monthData.netSavings = monthData.totalIncome - monthData.totalExpenses;
      trends.unshift(monthData);
    }
    
    res.json({ trends });
  } catch (error) {
    console.error('Get trends error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
