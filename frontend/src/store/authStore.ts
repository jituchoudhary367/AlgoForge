import { create } from 'zustand';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar?: string | null;
  role: string;
  onboardingComplete: boolean;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  permissions: string[];

  setTokens: (accessToken: string, refreshToken: string) => void;
  setUser: (user: AuthUser) => void;
  logout: () => void;
  refreshToken: () => Promise<void>;
  initialize: () => Promise<void>;
  fetchPermissions: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: localStorage.getItem('accessToken'),
  isLoading: true,
  isAuthenticated: false,
  permissions: [],

  setTokens: (accessToken, refreshToken) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    set({ accessToken, isAuthenticated: true });
  },

  setUser: (user) => {
    set({ user, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({ user: null, accessToken: null, isAuthenticated: false });
    window.location.href = '/login';
  },

  refreshToken: async () => {
    const storedRefresh = localStorage.getItem('refreshToken');
    if (!storedRefresh) throw new Error('No refresh token');

    const res = await axios.post(`${API_URL}/api/auth/refresh`, {
      refreshToken: storedRefresh,
    });
    const { accessToken, refreshToken: newRefresh } = res.data.data ?? res.data;
    localStorage.setItem('accessToken', accessToken);
    if (newRefresh) localStorage.setItem('refreshToken', newRefresh);
    set({ accessToken, isAuthenticated: true });
  },

  fetchPermissions: async () => {
    const token = get().accessToken;
    if (!token) return;
    try {
      const res = await axios.get(`${API_URL}/api/users/me/permissions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ permissions: res.data });
    } catch {
      // Handle error gracefully
      set({ permissions: [] });
    }
  },

  initialize: async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      set({ isLoading: false });
      return;
    }
    try {
      const res = await axios.get(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const userData = res.data.data ?? res.data;
      set({ user: userData, accessToken: token, isAuthenticated: true, isLoading: false });
      
      // Fetch permissions upon initialization if successful
      await get().fetchPermissions();
    } catch {
      // Token might be expired – try refresh
      try {
        await get().refreshToken();
        const newToken = localStorage.getItem('accessToken');
        const res2 = await axios.get(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${newToken}` },
        });
        const userData2 = res2.data.data ?? res2.data;
        set({ user: userData2, isAuthenticated: true, isLoading: false });
        
        await get().fetchPermissions();
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false, permissions: [] });
      }
    }
  },
}));
