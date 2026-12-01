import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, TOKEN_KEY } from "../api";
import type { User } from "../types";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}
interface Ctx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(!!localStorage.getItem(TOKEN_KEY));

  // On every page load / refresh, restore the session from the token via the API
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    api
      .get<User>("/auth/me")
      .then((r) => setUser(r.data))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const finish = (d: { accessToken: string; user: User }) => {
    localStorage.setItem(TOKEN_KEY, d.accessToken);
    setUser(d.user);
  };

  const value: Ctx = {
    user,
    loading,
    login: async (email, password) => finish((await api.post("/auth/login", { email, password })).data),
    register: async (input) => finish((await api.post("/auth/register", input)).data),
    logout: () => {
      localStorage.removeItem(TOKEN_KEY); // clear client data
      setUser(null);
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
