import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

export type UserRole = "admin" | "broker" | "analyst" | "viewer";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  permissions: string[];
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;

  hasPermission: (permission: string) => boolean;
  hasRole: (role: UserRole) => boolean;
  canAccessBorrowerActions: () => boolean;
  canEscalateToCommittee: () => boolean;
}

const mockUsers: Record<string, User> = {
  "admin@example.com": {
    id: "1",
    email: "admin@example.com",
    name: "Admin User",
    role: "admin",
    permissions: [
      "read:all",
      "write:all",
      "delete:all",
      "escalate:committee",
      "manage:users",
    ],
  },
  "broker@example.com": {
    id: "2",
    email: "broker@example.com",
    name: "Robert Turner",
    role: "broker",
    permissions: [
      "read:borrowers",
      "write:borrowers",
      "request:documents",
      "send:valuer",
      "approve:loans",
    ],
  },
  "analyst@example.com": {
    id: "3",
    email: "analyst@example.com",
    name: "Sarah Analyst",
    role: "analyst",
    permissions: ["read:borrowers", "write:analysis", "escalate:committee"],
  },
  "viewer@example.com": {
    id: "4",
    email: "viewer@example.com",
    name: "John Viewer",
    role: "viewer",
    permissions: ["read:borrowers"],
  },
};

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        isAuthenticated: false,
        isLoading: false,

        login: async (email: string, password: string) => {
          console.log("[v0] Auth: Attempting login for:", email);
          set({ isLoading: true });

          try {
            await new Promise((resolve) => setTimeout(resolve, 1000));

            if (password === "demo123" && mockUsers[email]) {
              const user = mockUsers[email];
              console.log("[v0] Auth: Login successful for user:", user);
              set({
                user,
                isAuthenticated: true,
                isLoading: false,
              });
            } else {
              console.log("[v0] Auth: Login failed - invalid credentials");
              throw new Error("Invalid credentials");
            }
          } catch (error) {
            console.error("[v0] Auth: Login error:", error);
            set({ isLoading: false });
            throw error;
          }
        },

        logout: () => {
          console.log("[v0] Auth: User logged out");
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        },

        setUser: (user) =>
          set({
            user,
            isAuthenticated: !!user,
          }),

        setLoading: (loading) => set({ isLoading: loading }),

        hasPermission: (permission: string) => {
          const { user } = get();
          return user?.permissions.includes(permission) || false;
        },

        hasRole: (role: UserRole) => {
          const { user } = get();
          return user?.role === role;
        },

        canAccessBorrowerActions: () => {
          const { hasPermission } = get();
          return hasPermission("write:borrowers") || hasPermission("write:all");
        },

        canEscalateToCommittee: () => {
          const { hasPermission } = get();
          return (
            hasPermission("escalate:committee") || hasPermission("write:all")
          );
        },
      }),
      {
        name: "auth-store",
        partialize: (state) => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
        }),
      }
    ),
    {
      name: "auth-store",
    }
  )
);
