import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import {api} from '../api/apiInstance.js'
import axios from "axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]         = useState(null);
  const [token, setToken]       = useState(() => sessionStorage.getItem("accessToken"));
  const [loading, setLoading]   = useState(true);
  const refreshTimerRef         = useRef(null);

  // ── Attach Bearer token to every request ────────────────────────────────────
  useEffect(() => {
    const id = api.interceptors.request.use((config) => {
      const t = sessionStorage.getItem("accessToken");
      if (t) config.headers.Authorization = `Bearer ${t}`;
      return config;
    });
    return () => api.interceptors.request.eject(id);
  }, []);

  // ── Auto-refresh on 401 ──────────────────────────────────────────────────────
  useEffect(() => {
    const id = api.interceptors.response.use(
      (r) => r,
      async (err) => {
        const original = err.config;
        if (err.response?.status === 401 && !original._retry) {
          original._retry = true;
          try {
            const { data } = await axios.post("/api/auth/refresh", {}, { withCredentials: true });
            const newToken = data.data.accessToken;
            sessionStorage.setItem("accessToken", newToken);
            setToken(newToken);
            original.headers.Authorization = `Bearer ${newToken}`;
            return api(original);
          } catch {
            _clear();
            return Promise.reject(err);
          }
        }
        return Promise.reject(err);
      }
    );
    return () => api.interceptors.response.eject(id);
  }, []);

  // ── Schedule silent refresh 1 min before 15-min access token expires ────────
  const scheduleRefresh = useCallback((accessToken) => {
    clearTimeout(refreshTimerRef.current);
    try {
      const { exp } = JSON.parse(atob(accessToken.split(".")[1]));
      const msUntilExpiry = exp * 1000 - Date.now();
      const delay = Math.max(msUntilExpiry - 60_000, 0);
      refreshTimerRef.current = setTimeout(async () => {
        try {
          const { data } = await axios.post("/api/auth/refresh", {}, { withCredentials: true });
          const t = data.data.accessToken;
          sessionStorage.setItem("accessToken", t);
          setToken(t);
          scheduleRefresh(t);
        } catch {
          _clear();
        }
      }, delay);
    } catch { /* malformed token — ignore */ }
  }, []);

  const _clear = () => {
    sessionStorage.removeItem("accessToken");
    setToken(null);
    setUser(null);
    clearTimeout(refreshTimerRef.current);
  };

  // ── Restore session on mount ─────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const stored = sessionStorage.getItem("accessToken");
      if (!stored) { setLoading(false); return; }
      try {
        const { data } = await api.get("/auth/me");
        setUser(data.data.user);
        scheduleRefresh(stored);
      } catch {
        // Token stale — try refresh
        try {
          const { data } = await axios.post("/api/auth/refresh", {}, { withCredentials: true });
          const t = data.data.accessToken;
          sessionStorage.setItem("accessToken", t);
          setToken(t);
          const me = await api.get("/auth/me", { headers: { Authorization: `Bearer ${t}` } });
          setUser(me.data.data.user);
          scheduleRefresh(t);
        } catch {
          _clear();
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [scheduleRefresh]);

  // ── Public methods ───────────────────────────────────────────────────────────
  const register = async (username, email, password) => {
    const { data } = await api.post("/auth/register", { username, email, password });
    sessionStorage.setItem("accessToken", data.data.accessToken);
    setToken(data.data.accessToken);
    setUser(data.data.user);
    scheduleRefresh(data.data.accessToken);
    return data.data.user;
  };

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    sessionStorage.setItem("accessToken", data.data.accessToken);
    setToken(data.data.accessToken);
    setUser(data.data.user);
    scheduleRefresh(data.data.accessToken);
    return data.data.user;
  };

  const logout = async () => {
    console.log('logout clicked');
    
     try {
        await api.post("/auth/logout");
    } catch (e) {
        console.error(e);
    } finally {
        setUser(null); 
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
