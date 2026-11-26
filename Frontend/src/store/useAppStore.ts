import { create } from 'zustand';

interface AppState {
  isAuthenticated: boolean;
  user: null | { name: string; role: string };
  login: (user: { name: string; role: string }) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  isAuthenticated: false,
  user: null,
  login: (user) => set({ isAuthenticated: true, user }),
  logout: () => set({ isAuthenticated: false, user: null }),
}));
