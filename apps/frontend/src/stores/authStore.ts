import { create } from 'zustand';

interface AuthState {
  token: string | null;
  userId: string | null;
  userName: string | null;
  isAnonymous: boolean;
  login: (token: string, userId: string, userName: string, isAnonymous: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  userId: typeof window !== 'undefined' ? localStorage.getItem('userId') : null,
  userName: typeof window !== 'undefined' ? localStorage.getItem('userName') : null,
  isAnonymous: typeof window !== 'undefined' ? localStorage.getItem('isAnonymous') === 'true' : false,
  
  login: (token, userId, userName, isAnonymous) => {
    localStorage.setItem('token', token);
    localStorage.setItem('userId', userId);
    localStorage.setItem('userName', userName);
    localStorage.setItem('isAnonymous', String(isAnonymous));
    set({ token, userId, userName, isAnonymous });
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('isAnonymous');
    set({ token: null, userId: null, userName: null, isAnonymous: false });
  }
}));