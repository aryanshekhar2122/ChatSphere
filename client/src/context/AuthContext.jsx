import { createContext, useState, useEffect } from 'react';
import { loginAPI, registerAPI, logoutAPI, updateProfileAPI, uploadAvatarAPI } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (name, password) => {
    setError(null);
    setLoading(true);
    try {
      const res = await loginAPI(name, password);
      if (res.success) {
        setUser(res.data);
        localStorage.setItem('user', JSON.stringify(res.data));
        localStorage.setItem('token', res.data.token);
      }
      setLoading(false);
      return res;
    } catch (err) {
      setLoading(false);
      const errMsg = err.response?.data?.message || 'Login failed';
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const register = async (name, email, password) => {
    setError(null);
    setLoading(true);
    try {
      const res = await registerAPI(name, email, password);
      setLoading(false);
      return res;
    } catch (err) {
      setLoading(false);
      const errMsg = err.response?.data?.message || 'Registration failed';
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const logout = async () => {
    setError(null);
    try {
      await logoutAPI();
    } catch (err) {
      console.error('Logout API failed:', err);
    } finally {
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  };

  const updateProfile = async (name, email) => {
    setError(null);
    setLoading(true);
    try {
      const res = await updateProfileAPI({ name, email });
      if (res.success) {
        const updatedUser = { ...user, name: res.data.name, email: res.data.email };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      setLoading(false);
      return res;
    } catch (err) {
      setLoading(false);
      const errMsg = err.response?.data?.message || 'Update profile failed';
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const updateAvatar = async (file) => {
    setError(null);
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await uploadAvatarAPI(formData);
      if (res.success) {
        const updatedUser = { ...user, avatar: res.data.avatar };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      setLoading(false);
      return res;
    } catch (err) {
      setLoading(false);
      const errMsg = err.response?.data?.message || 'Avatar upload failed';
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        updateAvatar,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
