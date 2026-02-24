import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { api, setAccessToken, getAccessToken, apiCall } from "@/lib/api";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  isInitializing: boolean;
  // Impersonation
  isImpersonating: boolean;
  originalAdmin: User | null;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  initialize: () => Promise<void>;
  setUser: (user: User | null) => void;
  startImpersonation: (accessToken: string, targetUser: User) => void;
  endImpersonation: () => Promise<void>;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // State
      user: null,
      isAuthenticated: false,
      isLoading: false,
      isInitialized: false,
      isInitializing: false,
      isImpersonating: false,
      originalAdmin: null,

      // Actions
      setUser: (user) => {
        set({ user, isAuthenticated: !!user });
      },

      startImpersonation: (accessToken, targetUser) => {
        const currentUser = get().user;
        // Store the admin's original token so we can restore it later
        const originalToken = getAccessToken();
        if (originalToken) {
          sessionStorage.setItem("impersonation_original_token", originalToken);
        }
        setAccessToken(accessToken);
        set({
          user: targetUser,
          isAuthenticated: true,
          isImpersonating: true,
          originalAdmin: currentUser,
        });
      },

      endImpersonation: async () => {
        const originalToken = sessionStorage.getItem(
          "impersonation_original_token",
        );
        if (originalToken) {
          setAccessToken(originalToken);
          sessionStorage.removeItem("impersonation_original_token");
          // Refetch the admin's user data
          try {
            const user = await apiCall<User>(api.get("/auth/me"));
            set({
              user,
              isAuthenticated: true,
              isImpersonating: false,
              originalAdmin: null,
            });
          } catch {
            setAccessToken(null);
            set({
              user: null,
              isAuthenticated: false,
              isImpersonating: false,
              originalAdmin: null,
            });
          }
        }
      },

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const response = await apiCall<{ user: User; accessToken: string }>(
            api.post("/auth/login", { email, password }),
          );
          setAccessToken(response.accessToken);
          set({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
            isInitialized: true,
            isInitializing: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      signup: async (email, password, name) => {
        set({ isLoading: true });
        try {
          const response = await apiCall<{ user: User; accessToken: string }>(
            api.post("/auth/register", { email, password, name }),
          );
          setAccessToken(response.accessToken);
          set({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
            isInitialized: true,
            isInitializing: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await api.post("/auth/logout");
        } catch {
          // Ignore logout errors
        } finally {
          setAccessToken(null);
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },

      refreshUser: async () => {
        try {
          const user = await apiCall<User>(api.get("/auth/me"));
          set({ user, isAuthenticated: true });
        } catch {
          set({ user: null, isAuthenticated: false });
        }
      },

      initialize: async () => {
        const state = get();
        // Early return if already initialized or initializing
        if (state.isInitialized || state.isInitializing) return;

        // Immediately set initializing flag to prevent concurrent calls
        set({ isInitializing: true });

        try {
          // Try to refresh the token
          const response = await apiCall<{ accessToken: string }>(
            api.post("/auth/refresh-token"),
          );
          setAccessToken(response.accessToken);

          // Fetch user data
          const user = await apiCall<User>(api.get("/auth/me"));
          set({
            user,
            isAuthenticated: true,
            isInitializing: false,
            isInitialized: true,
          });
        } catch {
          setAccessToken(null);
          set({
            user: null,
            isAuthenticated: false,
            isInitializing: false,
            isInitialized: true,
          });
        }
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Only persist user data, not tokens or loading states
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        isImpersonating: state.isImpersonating,
        originalAdmin: state.originalAdmin,
      }),
    },
  ),
);
