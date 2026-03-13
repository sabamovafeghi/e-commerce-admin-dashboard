import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { mockApi } from "./mockApi";

const STORAGE_KEY = "commerceiq-auth";
const AuthContext = createContext(null);

function getStoredUser() {
  if (typeof window === "undefined") {
    return null;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return null;
  }

  try {
    const parsed = JSON.parse(stored);
    return {
      ...parsed,
      image: parsed?.image ?? "",
      status: parsed?.status ?? "Active",
      accessLevel: parsed?.accessLevel ?? (parsed?.role === "admin" ? "main" : "standard"),
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  useEffect(() => {
    if (user) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      return;
    }

    window.localStorage.removeItem(STORAGE_KEY);
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      role: user?.role ?? null,
      isAuthenticated: Boolean(user),
      login: async ({ email, password }) => {
        const users = await mockApi.list("users");
        const match = users.find((entry) => entry.email === email && entry.password === password);
        if (!match) {
          throw new Error("Invalid credentials");
        }

        if (match.status && match.status !== "Active") {
          throw new Error("Inactive account");
        }

        const sessionUser = {
          id: match.id,
          name: match.name,
          email: match.email,
          image: match.image ?? "",
          role: match.role,
          title: match.title,
          status: match.status ?? "Active",
          accessLevel: match.accessLevel ?? "standard",
        };
        setUser(sessionUser);
        return sessionUser;
      },
      updateSessionUser: (payload) => {
        setUser((current) => (current ? { ...current, ...payload } : current));
      },
      logout: () => setUser(null),
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
