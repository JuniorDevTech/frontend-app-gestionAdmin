import { createContext, useEffect, useState } from "react";
import api from "../services/api";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔐 LOGIN
  const loginUser = async (data) => {
    try {
      localStorage.setItem("token", data.token);

      // 🔥 AJOUT IMPORTANT
      api.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;

      const res = await api.get("/users/me");
      setUser(res.data);
    } catch (error) {
      logout();
      throw error;
    }
  };

  // 🚪 LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  // 🔁 AUTO LOGIN
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

        const res = await api.get("/users/me");
        setUser(res.data);
        // eslint-disable-next-line no-unused-vars
      } catch (error) {
        logout();
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loginUser, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
