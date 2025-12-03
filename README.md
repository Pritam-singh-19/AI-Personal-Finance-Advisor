# AI Personal Finance Advisor

A full-stack web application built with the MERN stack that helps users understand and manage their personal finances using AI-powered insights.

## Features

### 🔐 Authentication
- Secure user registration and login
- JWT-based authentication
- Password encryption with bcrypt

### 💰 Transaction Management
- Manual transaction entry
- CSV file upload for bulk imports
- Automatic category detection
- Filter by date range and category
- Transaction history view

### 📊 Budget Management
- Set monthly budget limits
- Category-specific budgets
- Real-time budget tracking
- Visual progress indicators
- Budget status alerts (on track, warning, over budget)

### 🤖 AI-Powered Analysis
- Google Gemini AI integration
- Spending pattern analysis
- Category breakdown insights
- Personalized saving tips
- Budget recommendations
- Interactive AI chat assistant

### 📈 Dashboard
- Overview of financial status
- Spending statistics
- Interactive charts (Pie charts, Bar charts)
- Budget vs actual comparison
- Alert notifications for budget limits

## Tech Stack

### Backend
- **Node.js** & **Express.js** - Server framework
- **MongoDB** & **Mongoose** - Database
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File uploads
- **CSV-Parser** - CSV file processing
- **Google Generative AI** - AI insights

### Frontend
- **React.js** - UI framework
- **React Router** - Navigation
- **Axios** - HTTP client
- **Recharts** - Data visualization
- **React Icons** - Icon library

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
Create a `.env` file in the backend directory with:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/finance-advisor
JWT_SECRET=your_jwt_secret_key_change_this_in_production
GEMINI_API_KEY=AIzaSyBUF56aJjimTnJKETmbo9T7bOGcMxdLJok
NODE_ENV=development
```

4. Start MongoDB (if running locally):
```bash
mongod
```

5. Start the backend server:
```bash
npm run dev
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
yarn install
```

3. Configure environment variables:
Create a `.env` file in the frontend directory with:
```
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the frontend development server:
```bash
yarn start
```

The frontend will run on `http://localhost:3000`

## Usage

### Getting Started

1. **Register** - Create a new account
2. **Add Transactions** - Manually add transactions or upload a CSV file
3. **Set Budget** - Configure your monthly and category budgets
4. **View Dashboard** - See your financial overview and insights
5. **Generate AI Analysis** - Get personalized spending insights
6. **Ask AI** - Chat with the AI advisor for financial advice

### CSV Upload Format

Your CSV file should have the following columns:
```csv
date,description,amount
2024-01-15,Grocery Store,85.50
2024-01-16,Gas Station,45.00
2024-01-17,Restaurant,32.75
```

### Automatic Categorization

The system automatically categorizes transactions based on keywords:
- **Food**: restaurant, grocery, cafe, food
- **Rent**: rent, lease, housing, apartment
- **Transport**: uber, lyft, gas, parking, metro
- **Shopping**: amazon, walmart, shop, store
- **Subscriptions**: netflix, spotify, subscription
- **Entertainment**: movie, cinema, concert, game
- **Healthcare**: hospital, doctor, pharmacy, medical
- **Utilities**: electric, water, internet, phone

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Transactions
- `GET /api/transactions` - Get all transactions
- `POST /api/transactions` - Add new transaction
- `POST /api/transactions/upload` - Upload CSV file
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/stats/summary` - Get statistics

### Budget
- `GET /api/budget` - Get budget settings
- `PUT /api/budget/monthly` - Update monthly budget
- `PUT /api/budget/category` - Update category budget
- `GET /api/budget/status` - Get budget status with alerts

### Analysis
- `POST /api/analysis/generate` - Generate AI analysis
- `GET /api/analysis/:month` - Get analysis for specific month
- `GET /api/analysis/history/all` - Get all historical analyses
- `POST /api/analysis/advice` - Get AI advice

## Project Structure

```
AI-Personal_Finance_Advisor/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Transaction.js
│   │   └── Analysis.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── transactions.js
│   │   ├── budget.js
│   │   └── analysis.js
│   ├── services/
│   │   └── aiService.js
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   └── server.js
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.js
    │   │   └── Layout.css
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Dashboard.js
    │   │   ├── Transactions.js
    │   │   ├── Budget.js
    │   │   ├── Analysis.js
    │   │   └── [CSS files]
    │   ├── services/
    │   │   └── api.js
    │   ├── App.js
    │   ├── App.css
    │   └── index.js
    ├── .env
    ├── package.json
    └── README.md
```

## Features Highlights

### 🎨 Modern UI/UX
- Clean and intuitive interface
- Responsive design for mobile and desktop
- Smooth animations and transitions
- Color-coded budget status indicators
- Interactive charts and visualizations

### 🔒 Security
- Secure password hashing
- JWT-based authentication
- Protected API routes
- Input validation and sanitization

### 🤖 AI Integration
- Gemini AI for intelligent insights
- Natural language processing
- Personalized recommendations
- Interactive chat assistance

### 📱 Responsive Design
- Mobile-first approach
- Tablet and desktop optimized
- Touch-friendly interface
- Collapsible navigation on mobile

## Contributing

This project was created as an assignment to demonstrate full-stack development skills with AI integration.

## License

ISC

## Author

Built with ❤️ using the MERN stack and Google Gemini AI
