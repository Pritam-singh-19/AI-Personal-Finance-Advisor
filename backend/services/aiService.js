const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const analyzeSpending = async (transactions, userBudget = null) => {
  try {
    // Prepare transaction data for AI
    const categoryTotals = {};
    let totalSpending = 0;

    transactions.forEach(transaction => {
      if (transaction.type === 'expense') {
        totalSpending += transaction.amount;
        categoryTotals[transaction.category] = 
          (categoryTotals[transaction.category] || 0) + transaction.amount;
      }
    });

    // Sort categories by spending
    const sortedCategories = Object.entries(categoryTotals)
      .sort(([, a], [, b]) => b - a)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: ((amount / totalSpending) * 100).toFixed(1)
      }));

    // Prepare prompt for AI
    const prompt = `You are a personal finance advisor. Analyze the following spending data and provide SHORT, point-to-point insights:

Total Spending: ₹${totalSpending.toFixed(2)}
${userBudget ? `Monthly Budget: ₹${userBudget}` : ''}

Category Breakdown:
${sortedCategories.map(cat => `- ${cat.category}: ₹${cat.amount.toFixed(2)} (${cat.percentage}%)`).join('\n')}

Transactions: ${transactions.length}

Provide BRIEF analysis (maximum 150 words total):
• Summary: 1-2 lines about spending pattern
• Top Concerns: List top 2-3 categories (one line each)
• Quick Tips: 2-3 actionable reduction tips (one line each)
• Savings Goal: Suggest realistic monthly savings in ₹

Keep it SHORT, bullet-pointed, and scannable. Use ₹ symbol for all amounts. Be direct and encouraging.`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const analysis = response.text();

    // Extract saving goal from AI response (basic parsing)
    const savingGoalMatch = analysis.match(/\$?(\d+(?:,\d{3})*(?:\.\d{2})?)/);
    const suggestedSavingGoal = savingGoalMatch ? parseFloat(savingGoalMatch[1].replace(',', '')) : totalSpending * 0.1;

    return {
      totalSpending,
      categoryBreakdown: categoryTotals,
      topCategories: sortedCategories.slice(0, 3),
      aiSummary: analysis,
      suggestedBudget: totalSpending * 1.1, // 10% buffer
      suggestedSavingGoal
    };

  } catch (error) {
    console.error('AI Analysis Error:', error);
    throw new Error('Failed to generate AI analysis');
  }
};

const getSpendingAdvice = async (question, userContext = {}) => {
  try {
    const contextInfo = `
User Context:
- Total Monthly Spending: ₹${userContext.totalSpending || 'N/A'}
- Monthly Budget: ₹${userContext.monthlyBudget || 'N/A'}
- Top Spending Category: ${userContext.topCategory || 'N/A'}
`;

    const prompt = `You are a helpful personal finance advisor. ${contextInfo}

User Question: ${question}

Provide a SHORT, clear, and practical answer (maximum 100 words). Use ₹ for amounts. Be direct and actionable.`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    
    return response.text();
  } catch (error) {
    console.error('AI Advice Error:', error);
    throw new Error('Failed to get AI advice');
  }
};

const analyzeTransactionsFromText = async (bankStatementText) => {
  try {
    const prompt = `You are a bank statement parser. Extract ALL transactions from this bank statement text and return them as a JSON array.

Bank Statement Text:
${bankStatementText}

Extract each transaction with these exact fields:
- date: Transaction date in YYYY-MM-DD format
- description: Brief description (max 50 chars)
- amount: Numeric amount (positive number only)
- type: "income" or "expense" (determine from context - credits/deposits are income, debits/withdrawals are expense)
- category: One of: food, rent, transport, shopping, subscriptions, entertainment, healthcare, utilities, others

Return ONLY a valid JSON array with this structure:
[
  {
    "date": "2024-12-01",
    "description": "Salary Credit",
    "amount": 50000,
    "type": "income",
    "category": "others"
  },
  {
    "date": "2024-12-02",
    "description": "Grocery Store",
    "amount": 2500,
    "type": "expense",
    "category": "food"
  }
]

Rules:
1. Extract ALL visible transactions
2. Use YYYY-MM-DD date format
3. Amount must be positive numbers only
4. Categorize intelligently based on description
5. Return ONLY the JSON array, no markdown, no explanations
6. If no transactions found, return empty array []`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Clean up response - remove markdown code blocks if present
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    // Parse JSON
    const transactions = JSON.parse(text);

    // Validate transactions array
    if (!Array.isArray(transactions)) {
      throw new Error('AI did not return a valid array');
    }

    // Validate each transaction has required fields
    const validTransactions = transactions.filter(t => 
      t.date && t.description && t.amount && t.type && t.category
    );

    return validTransactions;
  } catch (error) {
    console.error('Transaction Extraction Error:', error);
    throw new Error('Failed to extract transactions from bank statement. Please ensure the PDF contains a valid bank statement.');
  }
};

module.exports = {
  analyzeSpending,
  getSpendingAdvice,
  analyzeTransactionsFromText
};
