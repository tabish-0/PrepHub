import { createContext, useState, useEffect } from "react";
import { signupApi, loginApi } from "../api/authApi";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // On app load, check if user info was saved from a previous session
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");
    const fullName = localStorage.getItem("fullName");

    if (token && email && fullName) {
      setUser({ token, email, fullName });
    }
    setLoading(false);
  }, []);

  const saveAuthData = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("email", data.email);
    localStorage.setItem("fullName", data.fullName);
    setUser({ token: data.token, email: data.email, fullName: data.fullName });
  };

  const signup = async (formData) => {
    const response = await signupApi(formData);
    saveAuthData(response.data);
  };

  const login = async (formData) => {
    const response = await loginApi(formData);
    saveAuthData(response.data);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("fullName");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};