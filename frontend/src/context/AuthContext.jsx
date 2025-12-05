import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('authToken');
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    
    if (token && isLoggedIn === 'true') {
      // Demo mode - restore user from localStorage
      const demoUser = {
        id: localStorage.getItem('currentUserId'),
        email: localStorage.getItem('userEmail'),
        firstName: 'Admin',
        lastName: 'User',
        userType: localStorage.getItem('userType') || 'admin'
      };
      setUser(demoUser);
      setIsAuthenticated(true);
      
      // Uncomment below when auth backend is ready:
      /*
      try {
        const response = await api.getCurrentUser();
        if (response.success && response.user) {
          setUser(response.user);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        logout();
      }
      */
    }
    setLoading(false);
  };

  const login = async (email, password) => {
    try {
      // Verify credentials with backend
      if (email && password) {
        // Call backend API to verify credentials
        try {
          const response = await api.verifyCredentials({ email, password });
          
          if (!response.success) {
            return { success: false, message: response.message || 'Invalid email or password' };
          }
        } catch (error) {
          const errorMsg = error.response?.data?.message || 'Invalid email or password';
          return { success: false, message: errorMsg };
        }
        
        const demoUser = {
          id: 'demo-admin-123',
          email: email,
          firstName: 'Admin',
          lastName: 'User',
          userType: 'admin'
        };
        
        const demoToken = 'demo-token-' + Date.now();
        
        localStorage.setItem('authToken', demoToken);
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userType', demoUser.userType);
        localStorage.setItem('userEmail', demoUser.email);
        localStorage.setItem('currentUserId', demoUser.id);
        localStorage.setItem('currentUserName', `${demoUser.firstName} ${demoUser.lastName}`);
        
        setUser(demoUser);
        setIsAuthenticated(true);
        return { success: true, user: demoUser };
      } else {
        return { success: false, message: 'Please enter email and password' };
      }
      
      // Uncomment below when auth backend is ready:
      /*
      const response = await api.login({ email, password });
      if (response.success && response.token) {
        localStorage.setItem('authToken', response.token);
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userType', response.user.userType);
        localStorage.setItem('userEmail', response.user.email);
        localStorage.setItem('currentUserId', response.user.id);
        localStorage.setItem('currentUserName', `${response.user.firstName || ''} ${response.user.lastName || ''}`.trim());
        
        setUser(response.user);
        setIsAuthenticated(true);
        return { success: true, user: response.user };
      } else {
        return { success: false, message: response.message || 'Login failed' };
      }
      */
    } catch (error) {
      return { success: false, message: error.message || 'Login failed' };
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.register(userData);
      if (response.success) {
        return { success: true, message: response.message };
      } else {
        return { success: false, message: response.message || 'Registration failed' };
      }
    } catch (error) {
      return { success: false, message: error.message || 'Registration failed' };
    }
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
