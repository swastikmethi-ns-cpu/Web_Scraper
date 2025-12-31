import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: (username, password) =>
    api.post('/signup', { username, password }),
  
  login: async (username, password) => {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    
    const response = await api.post('/token', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response;
  },
  
  getMe: () => api.get('/me'),
};

export const scraperAPI = {
  scrape: (data) => api.post('/scrape', data),
  parse: (data) => api.post('/parse', data),
  qa: (data) => api.post('/qa', data),
  scrapeAndQA: (data) => api.post('/scrape-qa', data),
  getHistory: () => api.get('/history'),
};

export default api;
