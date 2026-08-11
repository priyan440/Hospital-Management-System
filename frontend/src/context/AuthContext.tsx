import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

interface User {
  hospitalId: string;
  fullName: string;
  role: string;
  email?: string;
  phone?: string;
  specialization?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (hospitalId: string, password: string) => Promise<User>;
  logout: () => void;
  loading: boolean;
  updateUser: (userData: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<String | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('hms_token');
    const savedUser = localStorage.getItem('hms_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
    }
    setLoading(false);
  }, []);

  const login = async (hospitalId: string, password: string): Promise<User> => {
    const response = await axios.post('http://localhost:8085/api/auth/login', {
      hospitalId,
      password
    });
    const { token: jwtToken, ...userData } = response.data;
    localStorage.setItem('hms_token', jwtToken);
    localStorage.setItem('hms_user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
    axios.defaults.headers.common['Authorization'] = `Bearer ${jwtToken}`;
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('hms_token');
    localStorage.removeItem('hms_user');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  const updateUser = (userData: User) => {
    localStorage.setItem('hms_user', JSON.stringify(userData));
    setUser(userData);
  };

  return (
    <AuthContext.Provider value={{ user, token: token as string, login, logout, loading, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
