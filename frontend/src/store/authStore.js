import { create } from "zustand";

/**
 * Access tokens are kept in memory only (never localStorage) to reduce
 * XSS exposure. The refresh token lives in an httpOnly cookie set by the
 * backend, so a page reload triggers a silent /auth/refresh call.
 */
export const useAuthStore = create((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isInitializing: true,

  setSession: (user, accessToken) =>
    set({ user, accessToken, isAuthenticated: true, isInitializing: false }),

  updateUser: (user) => set({ user }),

  clearSession: () =>
    set({ user: null, accessToken: null, isAuthenticated: false, isInitializing: false }),

  finishInitializing: () => set({ isInitializing: false }),
}));
