"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type AccountRole = "customer" | "store-manager";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
}

interface MockAccount extends AuthUser {
  password: string;
}

export interface AuthResult {
  ok: boolean;
  message: string;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: AccountRole;
}

export interface AuthContextValue {
  user: AuthUser | null;
  login: (email: string, password: string) => AuthResult;
  register: (input: RegisterInput) => AuthResult;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<MockAccount[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);

  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const account = accounts.find(
        (candidate) =>
          candidate.email.toLowerCase() === email.trim().toLowerCase(),
      );
      if (!account || account.password !== password) {
        return {
          ok: false,
          message: "We couldn't sign you in with those details. Check them or create an account.",
        };
      }

      setUser({
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
      });
      return { ok: true, message: "You’re signed in to QuickBasket." };
    },
    [accounts],
  );

  const register = useCallback(
    (input: RegisterInput): AuthResult => {
      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();
      if (!name || !email || input.password.length < 8) {
        return {
          ok: false,
          message: "Enter your name, a valid email, and a password of at least 8 characters.",
        };
      }
      if (accounts.some((account) => account.email === email)) {
        return {
          ok: false,
          message: "An account with this email already exists. Please sign in.",
        };
      }

      const account: MockAccount = {
        id: `mock-user-${Date.now()}`,
        name,
        email,
        password: input.password,
        role: input.role,
      };
      setAccounts((current) => [...current, account]);
      setUser({
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
      });
      return {
        ok: true,
        message: "Your temporary QuickBasket account is ready.",
      };
    },
    [accounts],
  );

  const logout = useCallback(() => setUser(null), []);

  const value = useMemo(
    () => ({ user, login, register, logout }),
    [user, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
