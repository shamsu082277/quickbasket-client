"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  authApi,
  clearAccessToken,
  getAccessToken,
  setAccessToken,
  type ApiUser,
} from "@/services";

export type AccountRole = "customer" | "store-manager" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: AccountRole;
  accountStatus: ApiUser["accountStatus"];
}

export interface AuthResult {
  ok: boolean;
  message: string;
  pendingApproval?: boolean;
}

interface RegisterInput {
  name: string;
  username?: string;
  profilePicture?: string;
  email: string;
  password: string;
  role: Exclude<AccountRole, "admin">;
}

export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  googleLogin: (credential: string) => Promise<AuthResult>;
  register: (input: RegisterInput) => Promise<AuthResult>;
  logout: () => Promise<void>;
  updateProfile: (input: {
    name?: string;
    username?: string;
    email?: string;
    phoneNumber?: string;
    address?: string;
  }) => Promise<AuthResult>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapUser(user: ApiUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    role:
      user.role === "manager"
        ? "store-manager"
        : user.role === "admin"
          ? "admin"
          : "customer",
    accountStatus: user.accountStatus,
  };
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const handleUnauthorized = () => {
      if (active) setUser(null);
    };
    window.addEventListener("quickbasket:auth-expired", handleUnauthorized);

    if (!getAccessToken()) {
      setIsLoading(false);
    } else {
      authApi
        .me()
        .then((profile) => {
          if (active) setUser(mapUser(profile));
        })
        .catch(() => {
          clearAccessToken();
          if (active) setUser(null);
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }

    return () => {
      active = false;
      window.removeEventListener("quickbasket:auth-expired", handleUnauthorized);
    };
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      const result = await authApi.login(email.trim(), password);
      if (!result.accessToken) {
        clearAccessToken();
        return { ok: false, message: "The server did not return a valid sign-in session." };
      }
      setAccessToken(result.accessToken);
      setUser(mapUser(result.user));
      return { ok: true, message: "You’re signed in to QuickBasket." };
    } catch (error) {
      return {
        ok: false,
        message: errorMessage(error, "Unable to sign in. Please try again."),
      };
    }
  }, []);

  const googleLogin = useCallback(async (credential: string): Promise<AuthResult> => {
    try {
      const result = await authApi.googleLogin(credential);
      if (!result.accessToken) {
        clearAccessToken();
        return { ok: false, message: "Google sign-in did not return a valid session." };
      }
      setAccessToken(result.accessToken);
      setUser(mapUser(result.user));
      return { ok: true, message: "You’re signed in with Google." };
    } catch (error) {
      return {
        ok: false,
        message: errorMessage(error, "Unable to sign in with Google."),
      };
    }
  }, []);

  const register = useCallback(async (input: RegisterInput): Promise<AuthResult> => {
    try {
      const result = await authApi.register({
        ...input,
        role: input.role === "store-manager" ? "manager" : "customer",
      });

      if (!result.accessToken) {
        clearAccessToken();
        setUser(null);
        return {
          ok: true,
          pendingApproval: true,
          message:
            "Your store manager application was submitted. An administrator must approve it before you can sign in.",
        };
      }

      setAccessToken(result.accessToken);
      setUser(mapUser(result.user));
      return { ok: true, message: "Your QuickBasket account is ready." };
    } catch (error) {
      return {
        ok: false,
        message: errorMessage(error, "Unable to create your account. Please try again."),
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getAccessToken()) await authApi.logout();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const updateProfile = useCallback(
    async (input: {
      name?: string;
      username?: string;
      email?: string;
      phoneNumber?: string;
      address?: string;
    }): Promise<AuthResult> => {
      try {
        const profile = await authApi.updateProfile(input);
        setUser(mapUser(profile));
        return { ok: true, message: "Your profile was updated." };
      } catch (error) {
        return {
          ok: false,
          message: errorMessage(error, "Unable to update your profile."),
        };
      }
    },
    [],
  );

  const value = useMemo(
    () => ({ user, isLoading, login, googleLogin, register, logout, updateProfile }),
    [user, isLoading, login, googleLogin, register, logout, updateProfile],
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
