import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getMe, login as loginApi, register as registerApi, logout as logoutApi } from "../api/authApi";
import { setTokens, getAccessToken, clearTokens } from "../utils/token";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  async function fetchUser() {
    try {
      const res = await getMe();
      setUser(res.data.user || res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        clearTokens();
      }
    } finally {
      setLoading(false);
    }
  }

  const login = useCallback(async (data) => {
    const res = await loginApi(data);
    const { accessToken, refreshToken, user: userData } = res.data;
    setTokens(accessToken, refreshToken);
    setUser(userData);
    return userData;
  }, []);

  const register = useCallback(async (data) => {
    const res = await registerApi(data);
    const { accessToken, refreshToken, user: userData } = res.data;
    setTokens(accessToken, refreshToken);
    setUser(userData);
    return userData;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch {
    } finally {
      clearTokens();
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
