# Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### Step 1: Start Backend Server
Open a terminal in the project root and run:
```bash
cd backend
npm run dev
```
Wait for the message: "MongoDB Connected Successfully" and "Server running on port 5000"

### Step 2: Start Frontend
Open a **NEW** terminal in the project root and run:
```bash
cd frontend
yarn start
```
The app will open automatically at `http://localhost:3000`

### Step 3: Create Your Account
1. Click "Sign up" or navigate to Register
2. Enter your name, email, and password
3. Click "Create Account"

### Step 4: Add Some Transactions
You have two options:

#### Option A: Upload CSV
1. Go to Transactions page
2. Click "Upload CSV"
3. Download the sample CSV or create your own
4. Upload the file

#### Option B: Manual Entry
1. Go to Transactions page
2. Click "Add Transaction"
3. Fill in the details and click "Add"

### Step 5: Set Your Budget
1. Go to Budget page
2. Click "Edit" on Monthly Budget
3. Set your monthly budget (e.g., $3000)
4. Set category budgets if desired
5. Click "Save"

### Step 6: Generate AI Insights
1. Go to Dashboard
2. Click "Generate Analysis"
3. Wait for AI to analyze your spending
4. View personalized insights and recommendations

### Step 7: Ask AI for Advice
1. Go to Analysis page
2. Use the AI Chat on the right side
3. Ask questions like:
   - "How can I reduce my food expenses?"
   - "What's a good savings rate?"
   - "Tips for better budgeting"

## 📝 Sample CSV Format

Create a CSV file with these columns:
```csv
date,description,amount
2024-12-01,Grocery Store,125.50
2024-12-02,Gas Station,45.00
2024-12-03,Netflix,15.99
```

## 🎯 Key Features to Try

### Dashboard
- View total spending and budget status
- See spending by category (pie chart)
- Check budget alerts
- View AI analysis summary

### Transactions
- Add transactions manually
- Upload CSV files
- Filter by date and category
- Auto-categorization

### Budget
- Set monthly budget limit
- Set category-specific budgets
- View real-time budget tracking
- See visual progress indicators

### Analysis
- Generate AI-powered insights
- View spending patterns
- Get saving recommendations
- Chat with AI advisor

## 🔧 Troubleshooting

### Backend won't start
- Make sure MongoDB is running or check your MongoDB Atlas connection
- Verify .env file exists in backend folder
- Check if port 5000 is available

### Frontend won't start
- Make sure backend is running first
- Check if port 3000 is available
- Verify .env file exists in frontend folder

### MongoDB Connection Error
- If using local MongoDB, start it: `mongod`
- If using MongoDB Atlas, check your connection string in backend/.env
- Make sure your IP is whitelisted in MongoDB Atlas

### AI Not Working
- Verify GEMINI_API_KEY in backend/.env
- Check if you have transactions to analyze
- Make sure backend server is running

## 💡 Tips

1. **Start with Sample Data**: Use the CSV upload feature with sample data to quickly populate your account
2. **Set Realistic Budgets**: Base your budgets on actual spending patterns
3. **Regular Analysis**: Generate AI analysis monthly for best insights
4. **Category Consistency**: Let auto-categorization work, it learns from keywords
5. **Budget Alerts**: Pay attention to the alerts on the dashboard

## 🎨 UI Features

- **Responsive Design**: Works on mobile, tablet, and desktop
- **Color-Coded Status**: 
  - Green = On track
  - Blue = Normal
  - Orange = Warning
  - Red = Over budget
- **Interactive Charts**: Hover over charts for details
- **Smooth Animations**: Modern, polished user experience

## 📊 Understanding Budget Status

- **Good (Green)**: < 50% of budget used
- **Normal (Blue)**: 50-80% of budget used
- **Warning (Orange)**: 80-100% of budget used
- **Over Budget (Red)**: > 100% of budget used

## 🤖 AI Features

The AI uses Google Gemini to:
- Analyze spending patterns
- Identify top spending categories
- Suggest areas to reduce spending
- Recommend realistic saving goals
- Answer financial questions
- Provide personalized advice

## 🔐 Security

- All passwords are encrypted
- JWT authentication for API security
- Secure session management
- Input validation on all forms

Enjoy managing your finances smarter with AI! 💰✨
