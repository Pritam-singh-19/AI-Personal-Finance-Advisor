import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getUser: () => api.get('/auth/me')
};

// Transactions API
export const transactionsAPI = {
  getAll: (params) => api.get('/transactions', { params }),
  create: (data) => api.post('/transactions', data),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  delete: (id) => api.delete(`/transactions/${id}`),
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/transactions/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  uploadPDF: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/transactions/upload-pdf', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getStats: (month) => api.get('/transactions/stats/summary', { params: { month } }),
  getTrends: (months) => api.get('/transactions/stats/trends', { params: { months } }),
  deleteAll: () => api.delete('/transactions/delete-all/confirm')
};

// Analysis API
export const analysisAPI = {
  generate: (month) => api.post('/analysis/generate', month ? { month } : {}),
  get: (month) => api.get(`/analysis/${month}`),
  getHistory: () => api.get('/analysis/history/all'),
  getAdvice: (question) => api.post('/analysis/advice', { question })
};

// Budget API
export const budgetAPI = {
  get: () => api.get('/budget'),
  updateMonthly: (amount) => api.put('/budget/monthly', { amount }),
  updateCategory: (category, amount) => api.put('/budget/category', { category, amount }),
  getStatus: () => api.get('/budget/status')
};

export default api;
