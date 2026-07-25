import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("tiffin_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("tiffin_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => {
        setUser(res.data.data);
        localStorage.setItem("tiffin_user", JSON.stringify(res.data.data));
      })
      .catch(() => {
        localStorage.removeItem("tiffin_token");
        localStorage.removeItem("tiffin_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    const data = res.data.data;
    localStorage.setItem("tiffin_token", data.token);
    localStorage.setItem("tiffin_user", JSON.stringify(data));
    setUser(data);
    return data;
  };

  const register = async (payload) => {
    const res = await api.post("/auth/register", payload);
    const data = res.data.data;
    localStorage.setItem("tiffin_token", data.token);
    localStorage.setItem("tiffin_user", JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("tiffin_token");
    localStorage.removeItem("tiffin_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
