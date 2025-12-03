import React, { useState, useEffect } from 'react';
import { analysisAPI } from '../services/api';
import { FiRefreshCw, FiMessageSquare, FiSend, FiClock } from 'react-icons/fi';
import './Analysis.css';

const Analysis = () => {
  const [analyses, setAnalyses] = useState([]);
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('');
  
  // AI Chat
  const [question, setQuestion] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);

  useEffect(() => {
    loadAnalyses();
    
    // Set current month as default
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    setSelectedMonth(month);
    loadAnalysisForMonth(month);
  }, []);

  const loadAnalyses = async () => {
    try {
      setLoading(true);
      const response = await analysisAPI.getHistory();
      setAnalyses(response.data.analyses);
    } catch (error) {
      console.error('Error loading analyses:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAnalysisForMonth = async (month) => {
    try {
      const response = await analysisAPI.get(month);
      setCurrentAnalysis(response.data.analysis);
    } catch (error) {
      setCurrentAnalysis(null);
    }
  };

  const handleMonthChange = (month) => {
    setSelectedMonth(month);
    loadAnalysisForMonth(month);
  };

  const generateNewAnalysis = async () => {
    try {
      setGenerating(true);
      const response = await analysisAPI.generate(selectedMonth);
      setCurrentAnalysis(response.data.analysis);
      loadAnalyses(); // Refresh list
    } catch (error) {
      console.error('Error generating analysis:', error);
      alert(error.response?.data?.message || 'Failed to generate analysis');
    } finally {
      setGenerating(false);
    }
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    const userMessage = { type: 'user', text: question };
    setChatHistory([...chatHistory, userMessage]);
    setQuestion('');
    setChatLoading(true);

    try {
      const response = await analysisAPI.getAdvice(question);
      const aiMessage = { type: 'ai', text: response.data.advice };
      setChatHistory(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error getting AI advice:', error);
      const errorMessage = { type: 'error', text: 'Failed to get AI response. Please try again.' };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setChatLoading(false);
    }
  };

  // Generate month options (last 12 months)
  const getMonthOptions = () => {
    const options = [];
    const now = new Date();
    
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      options.push({ value: monthStr, label });
    }
    
    return options;
  };

  return (
    <div className="analysis-page">
      <div className="page-header">
        <div>
          <h1>AI Analysis</h1>
          <p>Get intelligent insights about your spending patterns</p>
        </div>
      </div>

      <div className="grid grid-2">
        {/* Current Analysis */}
        <div className="analysis-section">
          <div className="card">
            <div className="card-header">
              <div className="month-selector">
                <FiClock />
                <select
                  className="form-select"
                  value={selectedMonth}
                  onChange={(e) => handleMonthChange(e.target.value)}
                >
                  {getMonthOptions().map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <button 
                className="btn btn-primary"
                onClick={generateNewAnalysis}
                disabled={generating}
              >
                <FiRefreshCw className={generating ? 'spinning' : ''} />
                {generating ? 'Analyzing...' : 'Generate'}
              </button>
            </div>

            {currentAnalysis ? (
              <div className="analysis-content">
                <div className="analysis-stats">
                  <div className="stat-item">
                    <span className="stat-label">Total Spending</span>
                    <span className="stat-value">${currentAnalysis.totalSpending.toFixed(2)}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Suggested Budget</span>
                    <span className="stat-value">${currentAnalysis.suggestedBudget?.toFixed(2)}</span>
                  </div>
                </div>

                <div className="analysis-summary">
                  <div className="summary-header">
                    <h3>AI Insights</h3>
                    <button 
                      className="btn-icon refresh-btn"
                      onClick={generateNewAnalysis}
                      disabled={generating}
                      title="Refresh Analysis"
                    >
                      <FiRefreshCw className={generating ? 'spinning' : ''} />
                    </button>
                  </div>
                  <pre>{currentAnalysis.aiSummary}</pre>
                </div>

                {currentAnalysis.topCategories && currentAnalysis.topCategories.length > 0 && (
                  <div className="top-categories">
                    <h3>Top Spending Categories</h3>
                    <div className="categories-list">
                      {currentAnalysis.topCategories.map((cat, index) => (
                        <div key={index} className="category-item">
                          <div className="category-rank">#{index + 1}</div>
                          <div className="category-details">
                            <div className="category-name">{cat.category}</div>
                            <div className="category-amount">${cat.amount.toFixed(2)}</div>
                          </div>
                          <div className="category-percentage">{cat.percentage}%</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="empty-state">
                <p>No analysis available for this month</p>
                <button 
                  className="btn btn-primary"
                  onClick={generateNewAnalysis}
                  disabled={generating}
                >
                  {generating ? 'Generating...' : 'Generate AI Analysis'}
                </button>
              </div>
            )}
          </div>

          {/* Historical Analyses */}
          {analyses.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Analysis History</h2>
              </div>
              <div className="history-list">
                {analyses.map((analysis, index) => (
                  <div 
                    key={index} 
                    className={`history-item ${selectedMonth === analysis.month ? 'active' : ''}`}
                    onClick={() => handleMonthChange(analysis.month)}
                  >
                    <div className="history-month">
                      {new Date(analysis.month + '-01').toLocaleDateString('en-US', { 
                        month: 'long', 
                        year: 'numeric' 
                      })}
                    </div>
                    <div className="history-amount">${analysis.totalSpending.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* AI Chat */}
        <div className="card chat-card">
          <div className="card-header">
            <h2 className="card-title">
              <FiMessageSquare /> Ask AI Advisor
            </h2>
          </div>

          <div className="chat-container">
            <div className="chat-messages">
              {chatHistory.length === 0 ? (
                <div className="chat-welcome">
                  <FiMessageSquare size={48} />
                  <p>Ask me anything about personal finance!</p>
                  <div className="suggestion-chips">
                    <button 
                      className="chip"
                      onClick={() => setQuestion('How can I reduce my spending?')}
                    >
                      How can I reduce my spending?
                    </button>
                    <button 
                      className="chip"
                      onClick={() => setQuestion('What is a good savings rate?')}
                    >
                      What is a good savings rate?
                    </button>
                    <button 
                      className="chip"
                      onClick={() => setQuestion('Tips for budgeting')}
                    >
                      Tips for budgeting
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {chatHistory.map((message, index) => (
                    <div key={index} className={`chat-message ${message.type}`}>
                      <div className="message-content">{message.text}</div>
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="chat-message ai">
                      <div className="message-content typing">AI is thinking...</div>
                    </div>
                  )}
                </>
              )}
            </div>

            <form className="chat-input-form" onSubmit={handleAskQuestion}>
              <input
                type="text"
                className="form-input"
                placeholder="Ask a question..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                disabled={chatLoading}
              />
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={chatLoading || !question.trim()}
              >
                <FiSend />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analysis;
