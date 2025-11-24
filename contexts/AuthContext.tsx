import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { verifyToken } from '../services/authService';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
  isLoading: true,
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Verificar token al cargar la aplicación
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (token) {
          // Verificar que el token sea válido
          await verifyToken(token);
          setIsAuthenticated(true);
        }
      } catch (e) {
        // Token inválido o expirado
        localStorage.removeItem('authToken');
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = (token: string) => {
    try {
      localStorage.setItem('authToken', token);
      setIsAuthenticated(true);
    } catch (e) {
      console.error("Could not access localStorage:", e);
    }
  };

  const logout = () => {
    try {
      localStorage.removeItem('authToken');
      setIsAuthenticated(false);
    } catch (e) {
      console.error("Could not access localStorage:", e);
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
