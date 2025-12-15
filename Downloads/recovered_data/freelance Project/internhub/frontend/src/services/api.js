import axios from 'axios';

// Use production URL if in production, otherwise localhost
const API_URL = import.meta.env.PROD 
  ? 'https://internhub-backend-3m2p.onrender.com/api'
  : 'http://localhost:5001/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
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

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  // Register new user
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    if (response.data.success && response.data.data.token) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data));
    }
    return response.data;
  },

  // Login user
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.success && response.data.data.token) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data));
    }
    return response.data;
  },

  // Google OAuth login/register
  googleAuth: async (tokenId) => {
    const response = await api.post('/auth/google', { tokenId });
    
    // Check if role selection is required
    if (response.data.success && response.data.data.roleSelectionRequired) {
      // Return the response without storing token (role selection needed)
      return response.data;
    }
    
    // If role is already set, store token and user data
    if (response.data.success && response.data.data.token) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data));
    }
    return response.data;
  },
  
  // Set user role after Google OAuth
  setRole: async (roleData) => {
    const response = await api.post('/auth/google/set-role', roleData);
    if (response.data.success && response.data.data.token) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data));
    }
    return response.data;
  },

  // Get current user
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// Job API calls
export const jobAPI = {
  // Get all jobs (public)
  getAllJobs: async (params = {}) => {
    const response = await api.get('/jobs', { params });
    return response.data;
  },

  // Get job by ID
  getJobById: async (id) => {
    const response = await api.get(`/jobs/${id}`);
    return response.data;
  },

  // Create new job (employer only)
  createJob: async (jobData) => {
    const response = await api.post('/jobs', jobData);
    return response.data;
  },

  // Get employer's jobs
  getEmployerJobs: async (params = {}) => {
    const response = await api.get('/jobs/employer/my-jobs', { params });
    return response.data;
  },

  // Get employer analytics
  getAnalytics: async () => {
    const response = await api.get('/jobs/analytics/stats');
    return response.data;
  },

  // Update job
  updateJob: async (id, jobData) => {
    const response = await api.put(`/jobs/${id}`, jobData);
    return response.data;
  },

  // Delete job
  deleteJob: async (id) => {
    const response = await api.delete(`/jobs/${id}`);
    return response.data;
  }
};

// Application API calls
export const applicationAPI = {
  // Apply for a job (intern)
  applyForJob: async (applicationData) => {
    const response = await api.post('/applications', applicationData);
    return response.data;
  },

  // Get intern's applications
  getInternApplications: async (params = {}) => {
    const response = await api.get('/applications/intern/my-applications', { params });
    return response.data;
  },

  // Get employer's applications
  getEmployerApplications: async (params = {}) => {
    const response = await api.get('/applications/employer', { params });
    return response.data;
  },

  // Get applications for specific job
  getJobApplications: async (jobId, params = {}) => {
    const response = await api.get(`/applications/job/${jobId}`, { params });
    return response.data;
  },

  // Get application by ID
  getApplicationById: async (id) => {
    const response = await api.get(`/applications/${id}`);
    return response.data;
  },

  // Update application status (employer)
  updateApplicationStatus: async (id, statusData) => {
    const response = await api.put(`/applications/${id}/status`, statusData);
    return response.data;
  },

  // Withdraw application (intern)
  withdrawApplication: async (id) => {
    const response = await api.delete(`/applications/${id}`);
    return response.data;
  }
};

// Message API calls
export const messageAPI = {
  // Send a message
  sendMessage: async (messageData) => {
    const response = await api.post('/messages', messageData);
    return response.data;
  },

  // Get messages (inbox/sent)
  getMessages: async (params = {}) => {
    const response = await api.get('/messages', { params });
    return response.data;
  },

  // Get all conversations
  getConversations: async () => {
    const response = await api.get('/messages/conversations');
    return response.data;
  },

  // Get conversation with specific user
  getConversation: async (userId, params = {}) => {
    const response = await api.get(`/messages/conversation/${userId}`, { params });
    return response.data;
  },

  // Mark message as read
  markAsRead: async (id) => {
    const response = await api.put(`/messages/${id}/read`);
    return response.data;
  },

  // Delete message
  deleteMessage: async (id) => {
    const response = await api.delete(`/messages/${id}`);
    return response.data;
  }
};

// Profile API calls
export const profileAPI = {
  // Get current user profile
  getProfile: async () => {
    const response = await api.get('/profile');
    return response.data;
  },

  // Update profile
  updateProfile: async (profileData) => {
    const response = await api.put('/profile', profileData);
    if (response.data.success) {
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...currentUser, ...response.data.data }));
    }
    return response.data;
  },

  // Change password
  changePassword: async (passwordData) => {
    const response = await api.put('/profile/password', passwordData);
    return response.data;
  },

  // Get user by ID
  getUserById: async (id) => {
    const response = await api.get(`/profile/${id}`);
    return response.data;
  }
};

// Dashboard API calls
export const dashboardAPI = {
  // Get intern dashboard stats
  getInternStats: async () => {
    const response = await api.get('/dashboard/intern/stats');
    return response.data;
  },

  // Get employer dashboard stats
  getEmployerStats: async () => {
    const response = await api.get('/dashboard/employer/stats');
    return response.data;
  },

  // Get activity stats
  getActivityStats: async () => {
    const response = await api.get('/dashboard/activity');
    return response.data;
  }
};

// ATS API calls
export const atsAPI = {
  // Check resume for ATS compatibility
  checkResume: async (formData) => {
    const response = await api.post('/ats/check', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }
};

export default api;