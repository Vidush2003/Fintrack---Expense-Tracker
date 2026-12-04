import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  clearSessionTokens,
  getStoredRefreshToken,
  refreshSession,
  setSessionExpiredHandler,
  setSessionTokens,
} from "../api/axios";
import { fetchMe, loginUser, logoutUser, registerUser } from "../api/auth.api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | authenticated | unauthenticated

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
      setStatus("unauthenticated");
    });

    let active = true;
    (async () => {
      if (getStoredRefreshToken()) {
        const ok = await refreshSession();
        if (ok) {
          try {
            const me = await fetchMe();
            if (active) {
              setUser(me);
              setStatus("authenticated");
              return;
            }
          } catch {
            clearSessionTokens();
          }
        }
      }
      if (active) {
        setUser(null);
        setStatus("unauthenticated");
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await loginUser({ email, password });
    setSessionTokens(res);
    setUser(res.user);
    setStatus("authenticated");
    return res.user;
  }, []);

  const register = useCallback(
    async (name, email, password) => {
      await registerUser({ name, email, password });
      return login(email, password);
    },
    [login],
  );

  const logout = useCallback(async () => {
    const rt = getStoredRefreshToken();
    if (rt) {
      await logoutUser(rt).catch(() => undefined);
    }
    clearSessionTokens();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
