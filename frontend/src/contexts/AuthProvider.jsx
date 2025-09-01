import React from 'react';
import { createContext, useState, useContext, useEffect, useRef } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useToast } from './ToastContext';
import { setLogoutFunction, setToastFunction } from '../utils/authHelper';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const timeoutRef = useRef(null);
  const addToast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    setLogoutFunction(logoutUser);
    setToastFunction(addToast);
  }, [addToast]);

  const scheduleTokenWarning = (expTime) => {
    const timeLeft = expTime - Date.now();
    const WARNING_BEFORE_EXPIRATION = 10 * 60 * 1000; 
    const warningTime = timeLeft - WARNING_BEFORE_EXPIRATION;

    if (warningTime > 0) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      timeoutRef.current = setTimeout(() => {
        addToast({
          type: 'warning',
          message: 'Tu sesión expirará en 10 minutos. Guarda tu trabajo o vuelve a iniciar sesión.',
          warningSesion: true
        });
      }, warningTime);
    }

    setTimeout(() => {
      logoutUser();
    }, timeLeft);
  };

  useEffect(() => {
    const token = sessionStorage.getItem('token');
    const storedUser = sessionStorage.getItem('user');
    const tokenExp = sessionStorage.getItem('token_expiration');

    if (token && storedUser && tokenExp) {
      setIsAuthenticated(true);
      setUser(JSON.parse(storedUser));
      scheduleTokenWarning(parseInt(tokenExp));
    }
    setLoading(false);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const updateUserContext = (newUserData) => {
    const updatedUser = { ...user, ...newUserData };
    setUser(updatedUser);
    sessionStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const loginUser = (token, user) => {
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('user', JSON.stringify(user));
    setIsAuthenticated(true);
    setUser(user);

    const decoded = jwtDecode(token);
    const expTime = decoded.exp * 1000;
    sessionStorage.setItem('token_expiration', expTime);

    scheduleTokenWarning(expTime);
  };

  const logoutUser = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token_expiration');
    localStorage.removeItem('operationalPlanningViewMode');
    setIsAuthenticated(false);
    setUser(null);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    navigate('/', { replace: true });
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        loginUser,
        logoutUser,
        updateUserContext,
        user,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
