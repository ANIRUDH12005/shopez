/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState } from "react";
import API from "../api/axios";

const AuthContext = createContext(null);

const STORAGE_KEY = "shopez_auth";

function readStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, user: null };
    const parsed = JSON.parse(raw);
    return {
      token: typeof parsed?.token === "string" ? parsed.token : null,
      user: parsed?.user ?? null
    };
  } catch {
    return { token: null, user: null };
  }
}

function writeStoredAuth({ token, user }) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
  if (token) localStorage.setItem("token", token); // backward-compatible
  else localStorage.removeItem("token");
}

export function AuthProvider({ children }) {
  const stored = readStoredAuth();
  const [token, setToken] = useState(stored.token);
  const [user, setUser] = useState(stored.user);

  const isAuthenticated = Boolean(token);

  const login = async ({ email, password }) => {
    const res = await API.post("/auth/login", { email, password });
    const next = {
      token: res.data?.token ?? null,
      user: { _id: res.data?._id, name: res.data?.name, email: res.data?.email }
    };
    setToken(next.token);
    setUser(next.user);
    writeStoredAuth(next);
    return next;
  };

  const signup = async ({ name, email, password }) => {
    const res = await API.post("/auth/register", { name, email, password });
    const next = {
      token: res.data?.token ?? null,
      user: { _id: res.data?._id, name: res.data?.name, email: res.data?.email }
    };
    setToken(next.token);
    setUser(next.user);
    writeStoredAuth(next);
    return next;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    writeStoredAuth({ token: null, user: null });
  };

  const value = useMemo(
    () => ({ token, user, isAuthenticated, login, signup, logout }),
    [token, user, isAuthenticated]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

