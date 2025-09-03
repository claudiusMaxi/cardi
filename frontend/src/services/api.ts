import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { getToken, getKeycloak } from './keycloak';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_BASE_URL}/api`,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
    });

    // Request interceptor to add auth token from Keycloak
    this.client.interceptors.request.use(
      (config) => {
        const token = getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle token refresh
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response.data,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const keycloak = getKeycloak();
            if (!keycloak) {
              throw new Error('Keycloak not initialized');
            }

            // Try to refresh the token using Keycloak
            const refreshed = await keycloak.updateToken(5); // Refresh if token expires in 5 seconds
            
            if (refreshed) {
              // Token was refreshed, retry the request with new token
              const newToken = getToken();
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return this.client(originalRequest);
            } else {
              // Token is still valid but request failed, likely an auth issue
              throw new Error('Authentication failed');
            }
          } catch (refreshError) {
            // Refresh failed, redirect to login
            const keycloak = getKeycloak();
            if (keycloak) {
              await keycloak.login();
            } else {
              window.location.href = '/login';
            }
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Generic methods
  async get<T = any>(url: string): Promise<T> {
    return this.client.get(url);
  }

  async post<T = any>(url: string, data?: any): Promise<T> {
    return this.client.post(url, data);
  }

  async put<T = any>(url: string, data?: any): Promise<T> {
    return this.client.put(url, data);
  }

  async delete<T = any>(url: string): Promise<T> {
    return this.client.delete(url);
  }

  async patch<T = any>(url: string, data?: any): Promise<T> {
    return this.client.patch(url, data);
  }

  // File upload method
  async uploadFile<T = any>(url: string, file: File, additionalData?: any): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);
    
    if (additionalData) {
      Object.keys(additionalData).forEach(key => {
        formData.append(key, additionalData[key]);
      });
    }

    return this.client.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }
}

export const api = new ApiService();

// Specific API methods
// Note: Authentication is handled through Keycloak, these endpoints are kept for compatibility
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  register: (data: any) =>
    api.post('/auth/register', data),
  
  logout: () => {
    const keycloak = getKeycloak();
    if (keycloak) {
      return keycloak.logout();
    }
    return api.post('/auth/logout', {});
  },
  
  refresh: () => {
    const keycloak = getKeycloak();
    if (keycloak) {
      return keycloak.updateToken(5);
    }
    return Promise.reject('Keycloak not initialized');
  },
  
  me: () =>
    api.get('/auth/me'),
};

export const cardsApi = {
  getCards: (params?: any) =>
    api.get(`/cards${params ? `?${new URLSearchParams(params).toString()}` : ''}`),
  
  getCard: (id: string) =>
    api.get(`/cards/${id}`),
  
  createCard: (data: any) =>
    api.post('/cards', data),
  
  updateCard: (id: string, data: any) =>
    api.put(`/cards/${id}`, data),
  
  deleteCard: (id: string) =>
    api.delete(`/cards/${id}`),
  
  getCardAnalytics: (id: string, period?: string) =>
    api.get(`/cards/${id}/analytics${period ? `?period=${period}` : ''}`),
};

export const templatesApi = {
  getTemplates: () =>
    api.get('/templates'),
  
  getTemplate: (id: string) =>
    api.get(`/templates/${id}`),
  
  previewTemplate: (id: string, data: any) =>
    api.post(`/templates/${id}/preview`, { data }),
};

export const publicApi = {
  getPublicCard: (slug: string) =>
    api.get(`/public/card/${slug}`),
  
  searchCards: (query: string, params?: any) =>
    api.get(`/public/cards/search?q=${encodeURIComponent(query)}&${new URLSearchParams(params || {}).toString()}`),
  
  getTrendingCards: (params?: any) =>
    api.get(`/public/cards/trending${params ? `?${new URLSearchParams(params).toString()}` : ''}`),
  
  downloadVCard: (slug: string) =>
    `${API_BASE_URL}/api/public/card/${slug}/vcard`,
};

export const userApi = {
  getProfile: () =>
    api.get('/users/profile'),
  
  updateProfile: (data: any) =>
    api.put('/users/profile', data),
  
  changePassword: (data: any) =>
    api.put('/users/password', data),
  
  deleteAccount: (password: string) =>
    api.delete('/users/account', { data: { password } }),
  
  getDashboard: () =>
    api.get('/users/dashboard'),
};

export const gdprApi = {
  updateConsent: (consent: boolean, analyticsConsent?: boolean) =>
    api.post('/gdpr/consent', { consent, analyticsConsent }),
  
  requestExport: (exportType?: string) =>
    api.post('/gdpr/export', { exportType }),
  
  getExportStatus: (exportId: string) =>
    api.get(`/gdpr/export/${exportId}`),
  
  downloadExport: (exportId: string) =>
    `${API_BASE_URL}/api/gdpr/export/${exportId}/download`,
  
  getDataSummary: () =>
    api.get('/gdpr/data-summary'),
};

export const adminApi = {
  getDashboard: () =>
    api.get('/admin/dashboard'),
  
  getUsers: (params?: any) =>
    api.get(`/admin/users${params ? `?${new URLSearchParams(params).toString()}` : ''}`),
  
  createUser: (data: any) =>
    api.post('/admin/users', data),
  
  updateUser: (userId: string, data: any) =>
    api.put(`/admin/users/${userId}`, data),
  
  deleteUser: (userId: string) =>
    api.delete(`/admin/users/${userId}`),
  
  getAuditLogs: (params?: any) =>
    api.get(`/admin/audit-logs${params ? `?${new URLSearchParams(params).toString()}` : ''}`),
  
  getAnalytics: (period?: string) =>
    api.get(`/admin/analytics${period ? `?period=${period}` : ''}`),
  
  bulkCreateCards: (data: any) =>
    api.post('/admin/bulk-create-cards', data),
};