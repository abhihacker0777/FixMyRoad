'use client';

import { create } from 'zustand';

export interface PortalUser {
  id: string;
  email?: string | null;
  username?: string | null;
  name?: string | null;
  emailNotifications?: boolean;
  role: 'CITIZEN' | 'OFFICER' | 'ADMIN' | 'SUPER_ADMIN';
}

interface AuthState {
  user: PortalUser | null;
  isAuthenticated: boolean;
  hydrated: boolean;
  setUser: (user: PortalUser | null) => void;
  hydrate: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  hydrated: false,
  setUser: (user) => set({ user, isAuthenticated: Boolean(user), hydrated: true }),
  hydrate: async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) {
        set({ user: null, isAuthenticated: false, hydrated: true });
        return;
      }
      const data = (await res.json()) as { user?: PortalUser | null };
      set({
        user: data.user ?? null,
        isAuthenticated: Boolean(data.user),
        hydrated: true
      });
    } catch {
      set({ user: null, isAuthenticated: false, hydrated: true });
    }
  },
  logout: async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    set({ user: null, isAuthenticated: false, hydrated: true });
  }
}));
