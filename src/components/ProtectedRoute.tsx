import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { NavigationProps } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'student' | 'admin' | 'staff' | 'rep' | 'admin_or_staff' | 'admin_or_rep';
  navigation: any;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole, 
  navigation 
}) => {
  const { token, role, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!token) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Please log in to access this page</Text>
        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.buttonText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (requiredRole) {
    const hasAccess = checkRoleAccess(role, requiredRole);
    
    if (!hasAccess) {
      return (
        <View style={styles.container}>
          <Text style={styles.errorText}>You don't have permission to access this page</Text>
          <TouchableOpacity 
            style={styles.button}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.buttonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      );
    }
  }

  return <>{children}</>;
};

const checkRoleAccess = (userRole: string | null, requiredRole: string): boolean => {
  if (!userRole) return false;
  
  switch (requiredRole) {
    case 'student':
      return userRole === 'student';
    case 'admin':
      return userRole === 'admin';
    case 'staff':
      return userRole === 'staff';
    case 'rep':
      return userRole === 'rep';
    case 'admin_or_staff':
      return userRole === 'admin' || userRole === 'staff';
    case 'admin_or_rep':
      return userRole === 'admin' || userRole === 'rep';
    default:
      return false;
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#e74c3c',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#3498db',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ProtectedRoute;


