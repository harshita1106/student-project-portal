import axios from 'axios';

// Detect if we are running in production or development
const API_URL = import.meta.env.VITE_API_URL || 'https://student-project-portal-o51o.onrender.com/api';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10005,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to automatically add JWT bearer token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to catch central errors
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorDetails = {
      message: 'Network error. Please check if the server is running.',
      errors: null,
      status: error.response ? error.response.status : 0
    };

    if (error.response && error.response.data) {
      errorDetails.message = error.response.data.message || errorDetails.message;
      errorDetails.errors = error.response.data.errors || null;
    }

    // Auto logout if 401 Unauthorized occurs (e.g. token expired)
    if (errorDetails.status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.removeItem('token');
      // If we need to reload or let AuthContext handle it, it will sync
    }

    return Promise.reject(errorDetails);
  }
);

export const authService = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  register: (userData) => apiClient.post('/auth/register', userData),
  getMe: () => apiClient.get('/auth/me')
};

export const projectService = {
  getAll: (params = {}) => apiClient.get('/projects', { params }),
  getById: (id) => apiClient.get(`/projects/${id}`),
  create: (data) => apiClient.post('/projects', data),
  update: (id, data) => apiClient.put(`/projects/${id}`, data),
  delete: (id) => apiClient.delete(`/projects/${id}`),
  getStats: () => apiClient.get('/projects/stats'),
  getTechDistinct: () => apiClient.get('/projects/tech/distinct')
};

export const taskService = {
  getForProject: (projectId) => apiClient.get(`/projects/${projectId}/tasks`),
  create: (data) => apiClient.post('/tasks', data),
  update: (id, data) => apiClient.put(`/tasks/${id}`, data),
  delete: (id) => apiClient.delete(`/tasks/${id}`)
};
