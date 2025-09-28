import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContextType, User, Admin } from '../types';
import apiService from '../services/api';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<'student' | 'admin' | 'staff' | 'rep' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const [storedToken, storedUser, storedAdmin, storedRole] = await AsyncStorage.multiGet([
        'token',
        'user',
        'admin',
        'role',
      ]);

      if (storedToken[1] && storedRole[1]) {
        setToken(storedToken[1]);
        setRole(storedRole[1] as any);
        
        if (storedUser[1]) {
          setUser(JSON.parse(storedUser[1]));
        }
        if (storedAdmin[1]) {
          setAdmin(JSON.parse(storedAdmin[1]));
        }
      }
    } catch (error) {
      console.error('Error loading stored auth:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string, userType: 'student' | 'admin') => {
    try {
      setLoading(true);
      
      if (userType === 'student') {
        const { token: authToken, user: userData } = await apiService.studentLogin(email, password);
        
        await AsyncStorage.multiSet([
          ['token', authToken],
          ['user', JSON.stringify(userData)],
          ['role', 'student'],
        ]);
        
        setToken(authToken);
        setUser(userData);
        setRole('student');
        setAdmin(null);
      } else {
        const { token: authToken, admin: adminData } = await apiService.adminLogin(email, password);
        
        await AsyncStorage.multiSet([
          ['token', authToken],
          ['admin', JSON.stringify(adminData)],
          ['role', adminData.role],
        ]);
        
        setToken(authToken);
        setAdmin(adminData);
        setRole(adminData.role);
        setUser(null);
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.multiRemove(['token', 'user', 'admin', 'role']);
      setToken(null);
      setUser(null);
      setAdmin(null);
      setRole(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const value: AuthContextType = {
    user,
    admin,
    token,
    role,
    login,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


