import React, { useState, useEffect } from 'react';
import { budgetAPI } from '../services/api';
import { FiDollarSign, FiEdit2, FiCheck, FiX } from 'react-icons/fi';
import './Budget.css';

const CATEGORIES = [
  { value: 'food', label: 'Food', icon: '🍔' },
  { value: 'rent', label: 'Rent', icon: '🏠' },
  { value: 'transport', label: 'Transport', icon: '🚗' },
  { value: 'shopping', label: 'Shopping', icon: '🛍️' },
  { value: 'subscriptions', label: 'Subscriptions', icon: '📱' },
  { value: 'entertainment', label: 'Entertainment', icon: '🎬' },
  { value: 'healthcare', label: 'Healthcare', icon: '⚕️' },
  { value: 'utilities', label: 'Utilities', icon: '💡' },
  { value: 'others', label: 'Others', icon: '📦' }
];

const Budget = () => {
  const [budgetData, setBudgetData] = useState(null);
  const [budgetStatus, setBudgetStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingMonthly, setEditingMonthly] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [monthlyBudgetInput, setMonthlyBudgetInput] = useState('');
  const [categoryBudgetInput, setCategoryBudgetInput] = useState('');

  useEffect(() => {
    loadBudgetData();
  }, []);

  const loadBudgetData = async () => {
    try {
      setLoading(true);
      const [budgetRes, statusRes] = await Promise.all([
        budgetAPI.get(),
        budgetAPI.getStatus()
      ]);
      setBudgetData(budgetRes.data);
      setBudgetStatus(statusRes.data);
      setMonthlyBudgetInput(budgetRes.data.monthlyBudget.toString());
    } catch (error) {
      console.error('Error loading budget:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMonthlyBudget = async () => {
    try {
      await budgetAPI.updateMonthly(parseFloat(monthlyBudgetInput));
      setEditingMonthly(false);
      loadBudgetData();
    } catch (error) {
      console.error('Error updating monthly budget:', error);
      alert('Failed to update monthly budget');
    }
  };

  const handleUpdateCategoryBudget = async (category) => {
    try {
      await budgetAPI.updateCategory(category, parseFloat(categoryBudgetInput));
      setEditingCategory(null);
      loadBudgetData();
    } catch (error) {
      console.error('Error updating category budget:', error);
      alert('Failed to update category budget');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'good': return '#10b981';
      case 'normal': return '#3b82f6';
      case 'warning': return '#f59e0b';
      case 'over': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'good': return 'On Track';
      case 'normal': return 'Moderate';
      case 'warning': return 'Approaching Limit';
      case 'over': return 'Over Budget';
      default: return 'No Budget Set';
    }
  };

  if (loading) {
    return <div className="loading-container">Loading budget...</div>;
  }

  return (
    <div className="budget-page">
      <div className="page-header">
        <div>
          <h1>Budget Management</h1>
          <p>Set and track your spending limits</p>
        </div>
      </div>

      {/* Monthly Budget */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Monthly Budget</h2>
          {!editingMonthly && (
            <button className="btn btn-outline" onClick={() => setEditingMonthly(true)}>
              <FiEdit2 /> Edit
            </button>
          )}
        </div>

        <div className="monthly-budget-section">
          {editingMonthly ? (
            <div className="edit-budget">
              <input
                type="number"
                step="0.01"
                className="form-input budget-input"
                value={monthlyBudgetInput}
                onChange={(e) => setMonthlyBudgetInput(e.target.value)}
                placeholder="Enter monthly budget"
              />
              <div className="edit-actions">
                <button className="btn btn-primary" onClick={handleUpdateMonthlyBudget}>
                  <FiCheck /> Save
                </button>
                <button className="btn btn-outline" onClick={() => {
                  setEditingMonthly(false);
                  setMonthlyBudgetInput(budgetData.monthlyBudget.toString());
                }}>
                  <FiX /> Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="budget-display">
              <div className="budget-amount">₹{budgetData.monthlyBudget.toFixed(2)}</div>
              {budgetStatus?.monthlyBudgetStatus && (
                <div className="budget-status">
                  <div className="status-bar">
                    <div 
                      className="status-fill"
                      style={{ 
                        width: `${Math.min(budgetStatus.monthlyBudgetStatus.percentage, 100)}%`,
                        background: getStatusColor(budgetStatus.monthlyBudgetStatus.status)
                      }}
                    ></div>
                  </div>
                  <div className="status-info">
                    <span>Spent: ₹{budgetStatus.totalSpending.toFixed(2)}</span>
                    <span 
                      className="status-badge"
                      style={{ background: getStatusColor(budgetStatus.monthlyBudgetStatus.status) }}
                    >
                      {getStatusText(budgetStatus.monthlyBudgetStatus.status)}
                    </span>
                    <span>Remaining: ₹{budgetStatus.monthlyBudgetStatus.remaining.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Category Budgets */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Category Budgets</h2>
        </div>

        <div className="category-budgets">
          {CATEGORIES.map(cat => {
            const categoryBudget = budgetData.categoryBudgets[cat.value] || 0;
            const categorySpent = budgetStatus?.categorySpending?.[cat.value] || 0;
            const categoryStatus = budgetStatus?.categoryBudgetStatus?.[cat.value];
            const isEditing = editingCategory === cat.value;

            return (
              <div key={cat.value} className="category-budget-card">
                <div className="category-header">
                  <div className="category-info">
                    <span className="category-icon">{cat.icon}</span>
                    <span className="category-label">{cat.label}</span>
                  </div>
                  {!isEditing && (
                    <button 
                      className="btn-icon"
                      onClick={() => {
                        setEditingCategory(cat.value);
                        setCategoryBudgetInput(categoryBudget.toString());
                      }}
                    >
                      <FiEdit2 />
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="edit-budget">
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      value={categoryBudgetInput}
                      onChange={(e) => setCategoryBudgetInput(e.target.value)}
                      placeholder="Enter budget"
                    />
                    <div className="edit-actions">
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => handleUpdateCategoryBudget(cat.value)}
                      >
                        <FiCheck />
                      </button>
                      <button 
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          setEditingCategory(null);
                          setCategoryBudgetInput('');
                        }}
                      >
                        <FiX />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="category-budget-display">
                    <div className="budget-values">
                      <div className="budget-value">
                        <span className="value-label">Budget</span>
                        <span className="value-amount">₹{categoryBudget.toFixed(2)}</span>
                      </div>
                      <div className="budget-value">
                        <span className="value-label">Spent</span>
                        <span className="value-amount">₹{categorySpent.toFixed(2)}</span>
                      </div>
                    </div>

                    {categoryBudget > 0 && categoryStatus && (
                      <>
                        <div className="category-progress">
                          <div 
                            className="progress-fill"
                            style={{ 
                              width: `${Math.min(categoryStatus.percentage, 100)}%`,
                              background: getStatusColor(categoryStatus.status)
                            }}
                          ></div>
                        </div>
                        <div className="category-status-text" style={{ color: getStatusColor(categoryStatus.status) }}>
                          {getStatusText(categoryStatus.status)} - {categoryStatus.percentage.toFixed(0)}% used
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Budget;
