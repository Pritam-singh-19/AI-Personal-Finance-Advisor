import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { transactionsAPI, budgetAPI, analysisAPI } from '../services/api';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line } from 'recharts';
import { FiDollarSign, FiTrendingUp, FiTrendingDown, FiAlertCircle, FiRefreshCw } from 'react-icons/fi';
import './Dashboard.css';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

const CATEGORY_LABELS = {
  food: 'Food',
  rent: 'Rent',
  transport: 'Transport',
  shopping: 'Shopping',
  subscriptions: 'Subscriptions',
  entertainment: 'Entertainment',
  healthcare: 'Healthcare',
  utilities: 'Utilities',
  others: 'Others'
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [budgetStatus, setBudgetStatus] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingAnalysis, setGeneratingAnalysis] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    loadDashboardData();
  }, [selectedMonth]);

  // Reload dashboard when returning from other pages
  useEffect(() => {
    if (location.state?.refresh) {
      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      
      // Reset to current month when coming back with refresh flag
      setSelectedMonth(currentMonth);
    }
  }, [location]);

  // Refresh data when page becomes visible (user returns to dashboard)
  // Only if viewing current month
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const now = new Date();
        const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        
        // Only auto-refresh if viewing current month
        if (selectedMonth === currentMonth) {
          loadDashboardData();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [selectedMonth]);

  // Auto-refresh dashboard data every 30 seconds to catch updates
  // Only refresh if viewing current month
  useEffect(() => {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    if (selectedMonth === currentMonth) {
      const intervalId = setInterval(() => {
        loadDashboardData();
      }, 30000); // Refresh every 30 seconds

      return () => clearInterval(intervalId);
    }
  }, [selectedMonth]);

  // Listen for transaction updates via custom event
  // Only auto-refresh if viewing current month
  useEffect(() => {
    const handleTransactionUpdate = () => {
      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      
      // Only auto-refresh if user is viewing current month
      if (selectedMonth === currentMonth) {
        loadDashboardData();
      }
    };

    window.addEventListener('transactionUpdated', handleTransactionUpdate);
    
    return () => {
      window.removeEventListener('transactionUpdated', handleTransactionUpdate);
    };
  }, [selectedMonth]);

  const loadDashboardData = async () => {
    try {
      // Don't show full loading screen if this is a refresh
      if (!stats) {
        setLoading(true);
      }
      
      const [statsRes, budgetRes, trendsRes] = await Promise.all([
        transactionsAPI.getStats(selectedMonth),
        budgetAPI.getStatus(),
        transactionsAPI.getTrends(6)
      ]);

      console.log('Dashboard stats loaded:', statsRes.data.stats);
      
      setStats(statsRes.data.stats);
      setBudgetStatus(budgetRes.data);
      setTrends(trendsRes.data.trends || []);

      // Try to load existing analysis for selected month
      try {
        const analysisRes = await analysisAPI.get(selectedMonth);
        setAnalysis(analysisRes.data.analysis);
      } catch (error) {
        // No analysis exists yet
        setAnalysis(null);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
      alert('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const generateAnalysis = async () => {
    try {
      setGeneratingAnalysis(true);
      // Generate analysis for selected month
      const response = await analysisAPI.generate(selectedMonth);
      setAnalysis(response.data.analysis);
    } catch (error) {
      console.error('Error generating analysis:', error);
      const errorMsg = error.response?.data?.message || 'Failed to generate analysis';
      alert(errorMsg);
    } finally {
      setGeneratingAnalysis(false);
    }
  };

  // Generate list of last 12 months for dropdown
  const getMonthOptions = () => {
    const months = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      months.push({ value, label });
    }
    return months;
  };

  const clearAnalysis = () => {
    setAnalysis(null);
  };

  if (loading) {
    return <div className="loading-container">Loading dashboard...</div>;
  }

  const categoryData = Object.entries(stats?.categoryBreakdown || {}).map(([key, value]) => ({
    name: CATEGORY_LABELS[key] || key,
    value: value,
    percentage: stats.totalExpenses > 0 ? ((value / stats.totalExpenses) * 100).toFixed(1) : 0
  }));

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your financial overview</p>
        </div>
        <div className="header-actions">
          <select 
            className="month-selector"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {getMonthOptions().map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button 
            className="btn btn-secondary"
            onClick={loadDashboardData}
            disabled={loading}
            title="Refresh Dashboard"
          >
            <FiRefreshCw className={loading ? 'spinning' : ''} />
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Alerts */}
      {budgetStatus?.alerts && budgetStatus.alerts.length > 0 && (
        <div className="alerts-section">
          {budgetStatus.alerts.map((alert, index) => (
            <div key={index} className={`alert alert-${alert.type}`}>
              <FiAlertCircle />
              <span>{alert.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-4" key={`stats-${stats?.transactionCount}-${stats?.totalExpenses}`}>
        <div className="stat-card">
          <div className="stat-icon">
            <FiDollarSign />
          </div>
          <div className="stat-content">
            <div className="stat-label">Total Spending</div>
            <div className="stat-value" key={stats?.totalExpenses}>
              ₹{stats?.totalExpenses?.toFixed(2) || '0.00'}
            </div>
          </div>
        </div>

        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
          <div className="stat-icon">
            <FiTrendingUp />
          </div>
          <div className="stat-content">
            <div className="stat-label">Total Income</div>
            <div className="stat-value" key={stats?.totalIncome}>
              ₹{stats?.totalIncome?.toFixed(2) || '0.00'}
            </div>
          </div>
        </div>

        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
          <div className="stat-icon">
            <FiTrendingDown />
          </div>
          <div className="stat-content">
            <div className="stat-label">Net Savings</div>
            <div className="stat-value" 
              key={`${stats?.totalIncome}-${stats?.totalExpenses}`}
              style={{ color: (stats?.totalIncome - stats?.totalExpenses) >= 0 ? '#10b981' : '#ef4444' }}
            >
              ₹{((stats?.totalIncome || 0) - (stats?.totalExpenses || 0)).toFixed(2)}
            </div>
          </div>
        </div>

        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' }}>
          <div className="stat-icon">
            <FiDollarSign />
          </div>
          <div className="stat-content">
            <div className="stat-label">Transactions</div>
            <div className="stat-value" key={stats?.transactionCount}>
              {stats?.transactionCount || 0}
            </div>
          </div>
        </div>
      </div>

      {/* Income vs Expense Trends */}
      {trends.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Income vs Expenses (Last 6 Months)</h2>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
              <Legend />
              <Bar dataKey="totalIncome" fill="#10b981" name="Income" />
              <Bar dataKey="totalExpenses" fill="#ef4444" name="Expenses" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Spending Trends Line Chart */}
      {trends.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Spending Trends</h2>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
              <Legend />
              <Line type="monotone" dataKey="totalExpenses" stroke="#ef4444" strokeWidth={2} name="Expenses" />
              <Line type="monotone" dataKey="totalIncome" stroke="#10b981" strokeWidth={2} name="Income" />
              <Line type="monotone" dataKey="netSavings" stroke="#6366f1" strokeWidth={2} name="Net Savings" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Charts and Analysis */}
      <div className="grid grid-2">
        {/* Category Breakdown */}
        <div className="card" key={`category-${stats?.totalExpenses}-${stats?.transactionCount}`}>
          <div className="card-header">
            <h2 className="card-title">Spending by Category</h2>
          </div>
          {categoryData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={300} key={JSON.stringify(categoryData)}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name}: ${percentage}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}-${entry.value}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="category-legend">
                {categoryData.map((cat, index) => (
                  <div key={`${cat.name}-${cat.value}`} className="legend-item">
                    <span className="legend-color" style={{ background: COLORS[index % COLORS.length] }}></span>
                    <span>{cat.name}: ₹{cat.value.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="empty-state">
              <p>No spending data available</p>
              <button className="btn btn-primary" onClick={() => navigate('/transactions')}>
                Add Transactions
              </button>
            </div>
          )}
        </div>

        {/* Budget Status */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Budget Overview</h2>
          </div>
          {budgetStatus?.monthlyBudget > 0 ? (
            <div className="budget-overview">
              <div className="budget-progress">
                <div className="progress-bar">
                  <div 
                    className={`progress-fill ${budgetStatus.monthlyBudgetStatus?.status}`}
                    style={{ width: `${Math.min(budgetStatus.monthlyBudgetStatus?.percentage || 0, 100)}%` }}
                  ></div>
                </div>
                <div className="progress-label">
                  {budgetStatus.monthlyBudgetStatus?.percentage?.toFixed(0)}% used
                </div>
              </div>

              <div className="budget-details">
                <div className="budget-detail-item">
                  <span>Spent:</span>
                  <strong>₹{budgetStatus.totalSpending?.toFixed(2)}</strong>
                </div>
                <div className="budget-detail-item">
                  <span>Budget:</span>
                  <strong>₹{budgetStatus.monthlyBudget?.toFixed(2)}</strong>
                </div>
                <div className="budget-detail-item">
                  <span>Remaining:</span>
                  <strong className={budgetStatus.monthlyBudgetStatus?.remaining >= 0 ? 'text-success' : 'text-danger'}>
                    ₹{budgetStatus.monthlyBudgetStatus?.remaining?.toFixed(2)}
                  </strong>
                </div>
              </div>

              <button className="btn btn-outline" onClick={() => navigate('/budget')}>
                Manage Budget
              </button>
            </div>
          ) : (
            <div className="empty-state">
              <p>No budget set yet</p>
              <button className="btn btn-primary" onClick={() => navigate('/budget')}>
                Set Budget
              </button>
            </div>
          )}
        </div>
      </div>

      {/* AI Analysis */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">AI Spending Analysis</h2>
          <div className="header-actions">
            {analysis && (
              <button 
                className="btn btn-outline"
                onClick={clearAnalysis}
                title="Clear Analysis"
              >
                Clear
              </button>
            )}
            <button 
              className="btn btn-secondary"
              onClick={generateAnalysis}
              disabled={generatingAnalysis || stats?.transactionCount === 0}
            >
              <FiRefreshCw className={generatingAnalysis ? 'spinning' : ''} />
              {generatingAnalysis ? 'Analyzing...' : 'Generate Analysis'}
            </button>
          </div>
        </div>
        {analysis ? (
          <div className="analysis-content">
            <div className="analysis-summary">
              <div className="summary-header">
                <h3>AI Insights</h3>
                <button 
                  className="btn-icon refresh-btn"
                  onClick={generateAnalysis}
                  disabled={generatingAnalysis}
                  title="Refresh Analysis"
                >
                  <FiRefreshCw className={generatingAnalysis ? 'spinning' : ''} />
                </button>
              </div>
              <pre>{analysis.aiSummary}</pre>
            </div>
            {analysis.topCategories && analysis.topCategories.length > 0 && (
              <div className="top-categories">
                <h3>Top Spending Categories</h3>
                <div className="grid grid-3">
                  {analysis.topCategories.map((cat, index) => (
                    <div key={index} className="category-card">
                      <div className="category-name">{CATEGORY_LABELS[cat.category]}</div>
                      <div className="category-amount">₹{cat.amount.toFixed(2)}</div>
                      <div className="category-percentage">{cat.percentage}%</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="empty-state">
            <p>No AI analysis available yet</p>
            {stats?.transactionCount > 0 ? (
              <button className="btn btn-primary" onClick={generateAnalysis} disabled={generatingAnalysis}>
                {generatingAnalysis ? 'Generating...' : 'Generate AI Analysis'}
              </button>
            ) : (
              <p className="text-secondary">Add some transactions first to generate analysis</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
