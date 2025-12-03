# Testing Guide

## 🧪 Complete Testing Checklist

### Pre-Testing Setup
- [ ] Backend server running on port 5000
- [ ] Frontend running on port 3000
- [ ] MongoDB connected successfully
- [ ] .env files configured

## 1. Authentication Testing

### Registration
- [ ] Navigate to `/register`
- [ ] Test with valid data:
  - Name: John Doe
  - Email: john@example.com
  - Password: password123
  - Confirm Password: password123
- [ ] Click "Create Account"
- [ ] ✅ Should redirect to dashboard
- [ ] ✅ Should see welcome message with user name

### Login
- [ ] Logout from current session
- [ ] Navigate to `/login`
- [ ] Test with registered credentials
- [ ] Click "Sign In"
- [ ] ✅ Should redirect to dashboard
- [ ] ✅ Token should be stored in localStorage

### Invalid Credentials
- [ ] Try login with wrong password
- [ ] ✅ Should show error message
- [ ] Try login with non-existent email
- [ ] ✅ Should show error message

### Protected Routes
- [ ] Logout
- [ ] Try to access `/dashboard` directly
- [ ] ✅ Should redirect to login page

## 2. Transaction Management Testing

### Manual Transaction Entry
- [ ] Navigate to Transactions page
- [ ] Click "Add Transaction"
- [ ] Fill in form:
  - Date: Today's date
  - Description: "Starbucks Coffee"
  - Amount: 6.50
  - Category: Food (or leave for auto-detect)
  - Type: Expense
- [ ] Click "Add Transaction"
- [ ] ✅ Transaction should appear in list
- [ ] ✅ Category should be auto-assigned as "food"

### CSV Upload
- [ ] Click "Upload CSV"
- [ ] Click "Download Sample CSV"
- [ ] ✅ Sample CSV should download
- [ ] Upload the sample CSV file
- [ ] ✅ Should show success message
- [ ] ✅ Multiple transactions should appear
- [ ] ✅ Categories should be auto-assigned

### Transaction Filtering
- [ ] Select a category from dropdown
- [ ] ✅ List should filter to show only that category
- [ ] Select a date range
- [ ] Click "Apply"
- [ ] ✅ Should show transactions within range

### Transaction Deletion
- [ ] Click delete icon on a transaction
- [ ] Confirm deletion
- [ ] ✅ Transaction should be removed from list

## 3. Budget Management Testing

### Set Monthly Budget
- [ ] Navigate to Budget page
- [ ] Click "Edit" on Monthly Budget
- [ ] Enter amount: 3000
- [ ] Click "Save"
- [ ] ✅ Budget should update
- [ ] ✅ Progress bar should show current spending

### Set Category Budgets
- [ ] Click edit icon on "Food" category
- [ ] Enter amount: 500
- [ ] Click save icon
- [ ] ✅ Budget should update
- [ ] ✅ Progress indicator should appear
- [ ] Repeat for other categories

### Budget Status Indicators
- [ ] Add transactions to exceed a category budget
- [ ] ✅ Progress bar should turn red
- [ ] ✅ Status should show "Over Budget"
- [ ] Check dashboard
- [ ] ✅ Alert should appear for over-budget category

## 4. Dashboard Testing

### Initial Load
- [ ] Navigate to Dashboard
- [ ] ✅ Should show total spending
- [ ] ✅ Should show monthly budget
- [ ] ✅ Should show remaining balance
- [ ] ✅ Should show transaction count

### Spending Chart
- [ ] ✅ Pie chart should display categories
- [ ] Hover over chart sections
- [ ] ✅ Tooltip should show category and amount
- [ ] ✅ Percentages should be visible

### Budget Overview
- [ ] ✅ Progress bar should show current status
- [ ] ✅ Color should match status (green/blue/orange/red)
- [ ] ✅ Spent, Budget, and Remaining should display

### Alerts
- [ ] If over budget in any category
- [ ] ✅ Alert banner should appear at top
- [ ] ✅ Alert should specify which category

## 5. AI Analysis Testing

### Generate Analysis
- [ ] Ensure you have at least 5 transactions
- [ ] Navigate to Dashboard
- [ ] Click "Generate Analysis"
- [ ] Wait for AI processing (5-10 seconds)
- [ ] ✅ AI summary should appear
- [ ] ✅ Should include:
  - Spending pattern summary
  - Top spending categories
  - Recommendations
  - Suggested savings

### View Analysis Details
- [ ] Navigate to Analysis page
- [ ] ✅ Should show current month analysis
- [ ] ✅ Total spending should display
- [ ] ✅ Suggested budget should show
- [ ] ✅ Top categories should be listed

### Historical Analysis
- [ ] Look at Analysis History section
- [ ] Click on a previous month
- [ ] ✅ Should load that month's analysis
- [ ] Select different month from dropdown
- [ ] ✅ Analysis should update

### Generate New Month Analysis
- [ ] Click "Generate" button
- [ ] ✅ New analysis should be created
- [ ] ✅ Should appear in history

## 6. AI Chat Testing

### Ask Questions
- [ ] Navigate to Analysis page
- [ ] In chat section, type: "How can I reduce my spending?"
- [ ] Click send or press Enter
- [ ] ✅ AI should respond with advice
- [ ] Try another question: "What is a good savings rate?"
- [ ] ✅ Should get relevant response

### Suggestion Chips
- [ ] Click on a suggestion chip
- [ ] ✅ Question should populate input
- [ ] Send the question
- [ ] ✅ Should receive response

### Chat History
- [ ] Send multiple questions
- [ ] ✅ All messages should remain visible
- [ ] ✅ User messages on right (blue)
- [ ] ✅ AI messages on left (gray)

## 7. Responsive Design Testing

### Mobile View (< 768px)
- [ ] Resize browser to mobile width
- [ ] ✅ Navigation should collapse to hamburger menu
- [ ] ✅ Charts should resize appropriately
- [ ] ✅ Tables should remain readable
- [ ] ✅ Forms should stack vertically

### Tablet View (768px - 992px)
- [ ] Resize to tablet width
- [ ] ✅ Layout should adjust
- [ ] ✅ Sidebar should remain accessible
- [ ] ✅ Charts should resize

### Desktop View (> 992px)
- [ ] Resize to desktop width
- [ ] ✅ Full layout with sidebar
- [ ] ✅ Multi-column grids
- [ ] ✅ Optimal spacing

## 8. Error Handling Testing

### Network Errors
- [ ] Stop backend server
- [ ] Try to add a transaction
- [ ] ✅ Should show error message
- [ ] Restart backend
- [ ] Try again
- [ ] ✅ Should work normally

### Invalid Data
- [ ] Try to add transaction with negative amount
- [ ] ✅ Should handle gracefully
- [ ] Try to set budget with letters
- [ ] ✅ Should validate input

### Session Expiration
- [ ] Clear localStorage token
- [ ] Try to access protected route
- [ ] ✅ Should redirect to login

## 9. Performance Testing

### Load Time
- [ ] Clear browser cache
- [ ] Load application
- [ ] ✅ Should load within 3 seconds

### Large Data Sets
- [ ] Upload CSV with 50+ transactions
- [ ] ✅ Should process without freezing
- [ ] Navigate between pages
- [ ] ✅ Should remain responsive

### Chart Rendering
- [ ] With many categories
- [ ] ✅ Charts should render smoothly
- [ ] ✅ No performance degradation

## 10. Browser Compatibility

### Chrome
- [ ] Test all features
- [ ] ✅ Everything should work

### Firefox
- [ ] Test all features
- [ ] ✅ Everything should work

### Safari
- [ ] Test all features
- [ ] ✅ Everything should work

### Edge
- [ ] Test all features
- [ ] ✅ Everything should work

## 11. Data Persistence Testing

### Logout and Login
- [ ] Add some transactions
- [ ] Set budgets
- [ ] Logout
- [ ] Login again
- [ ] ✅ All data should persist
- [ ] ✅ Transactions should still be there
- [ ] ✅ Budgets should be saved

### Refresh Page
- [ ] Make changes
- [ ] Refresh browser
- [ ] ✅ Changes should persist
- [ ] ✅ Still logged in

## 12. Security Testing

### SQL Injection Attempts
- [ ] Try entering SQL commands in forms
- [ ] ✅ Should be sanitized
- [ ] ✅ Should not crash server

### XSS Attempts
- [ ] Try entering `<script>` tags
- [ ] ✅ Should be escaped
- [ ] ✅ Should not execute

### Authorization
- [ ] Try accessing another user's data
- [ ] ✅ Should be protected
- [ ] ✅ Should only see own data

## 🐛 Bug Tracking Template

If you find any issues, document them:

**Bug Report:**
- **Page**: [Which page]
- **Action**: [What you did]
- **Expected**: [What should happen]
- **Actual**: [What actually happened]
- **Browser**: [Chrome/Firefox/Safari/Edge]
- **Device**: [Desktop/Mobile/Tablet]
- **Screenshot**: [If applicable]

## ✅ Testing Completion

Once all tests pass:
- [ ] All authentication flows work
- [ ] All CRUD operations succeed
- [ ] CSV upload functions properly
- [ ] Budgets track correctly
- [ ] AI analysis generates successfully
- [ ] AI chat responds appropriately
- [ ] Charts display correctly
- [ ] Responsive design works
- [ ] Error handling works
- [ ] Data persists correctly
- [ ] No console errors
- [ ] No broken links
- [ ] All buttons functional
- [ ] All forms validate

## 📊 Test Results Summary

**Date**: ___________
**Tester**: ___________
**Total Tests**: 100+
**Passed**: _____
**Failed**: _____
**Blocked**: _____

**Overall Status**: ⬜ Pass / ⬜ Fail

**Notes**:
_______________________________________
_______________________________________
_______________________________________

---

## 🚀 Quick Test Scenarios

### Scenario 1: New User (5 minutes)
1. Register new account
2. Upload sample CSV
3. Set monthly budget to $3000
4. Generate AI analysis
5. Check dashboard for overview

### Scenario 2: Daily Usage (3 minutes)
1. Login
2. Add today's coffee purchase ($5)
3. Check dashboard alerts
4. View updated budget status

### Scenario 3: Monthly Review (7 minutes)
1. Login
2. Navigate to Analysis page
3. Generate current month analysis
4. Ask AI for saving tips
5. Adjust budgets based on insights
6. Check dashboard for changes

### Scenario 4: Bulk Import (4 minutes)
1. Login
2. Prepare CSV with 20 transactions
3. Upload CSV
4. Verify all transactions imported
5. Check auto-categorization accuracy
6. Generate AI analysis with new data

---

Happy Testing! 🧪✨

Remember: The goal is to ensure a smooth, bug-free experience for all users!
