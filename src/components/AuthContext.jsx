import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_BASE_URL, refreshSessionCode, startSessionRefresh, stopSessionRefresh } from '../config';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    const sessionCode = sessionStorage.getItem('sessionCode');
    if (!sessionCode) {
      setUser(null);
      setUserRole('');
      setIsLoggedIn(false);
      setLoading(false);
      return;
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/auth/user?email=me`, {
        headers: { 'X-Session-Code': sessionCode },
        credentials: 'include',
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          // Try to refresh session
          try {
            await refreshSessionCode();
            // Retry the request with new session
            const newSessionCode = sessionStorage.getItem('sessionCode');
            if (newSessionCode) {
              const retryResponse = await fetch(`${API_BASE_URL}/auth/user?email=me`, {
                headers: { 'X-Session-Code': newSessionCode },
                credentials: 'include',
              });
              
              if (retryResponse.ok) {
                const data = await retryResponse.json();
                if (data && data.user) {
                  setUser(data.user);
                  setUserRole(data.user.user_role || '');
                  setIsLoggedIn(true);
                  setLoading(false);
                  return;
                }
              }
            }
          } catch (refreshError) {
            console.error('Failed to refresh session:', refreshError);
          }
        }
        
        // If we get here, the session is truly expired
        setUser(null);
        setUserRole('');
        setIsLoggedIn(false);
        setLoading(false);
        return;
      }
      
      const data = await response.json();
      if (data && data.user) {
        setUser(data.user);
        setUserRole(data.user.user_role || '');
        setIsLoggedIn(true);
      } else {
        setUser(null);
        setUserRole('');
        setIsLoggedIn(false);
      }
      setLoading(false);
    } catch (err) {
      console.error('Error fetching user:', err);
      setUser(null);
      setUserRole('');
      setIsLoggedIn(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
    
    // Start automatic session refresh
    startSessionRefresh();
    
    // Cleanup on unmount
    return () => {
      stopSessionRefresh();
    };
  }, []);

  // Listen for session changes
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'sessionCode') {
        if (e.newValue) {
          fetchUser();
        } else {
          setUser(null);
          setUserRole('');
          setIsLoggedIn(false);
        }
      }
    };

    // Listen for custom auth update events
    const handleAuthUpdate = () => {
      fetchUser();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('auth-update', handleAuthUpdate);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('auth-update', handleAuthUpdate);
    };
  }, []);

  return (
    <AuthContext.Provider value={{ 
      user, 
      userRole, 
      isLoggedIn, 
      setUser, 
      setUserRole, 
      setIsLoggedIn, 
      loading,
      refreshUser: fetchUser 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 