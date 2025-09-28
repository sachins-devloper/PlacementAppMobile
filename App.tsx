import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider as PaperProvider } from 'react-native-paper';

// Import screens
import FrontPage from './src/screens/FrontPage';
import Login from './src/screens/Login';
import Register from './src/screens/Register';
import ForgotPassword from './src/screens/ForgotPassword';
import Profile from './src/screens/Profile';
import EditProfile from './src/screens/EditProfile';
import Semester from './src/screens/Semester';
import Resume from './src/screens/Resume';
import AdminLogin from './src/screens/admin/AdminLogin';
import Departments from './src/screens/admin/Departments';
import StudentList from './src/screens/admin/StudentList';
import StudentDetails from './src/screens/admin/StudentDetails';
import Reps from './src/screens/admin/Reps';
import Staff from './src/screens/admin/Staff';

// Import context providers
import { AuthProvider } from './src/contexts/AuthContext';

const Stack = createStackNavigator();

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <PaperProvider>
        <AuthProvider>
          <StatusBar 
            barStyle={isDarkMode ? 'light-content' : 'dark-content'} 
            backgroundColor={isDarkMode ? '#000' : '#fff'}
          />
          <NavigationContainer>
            <Stack.Navigator
              initialRouteName="FrontPage"
              screenOptions={{
                headerShown: false,
                cardStyle: { backgroundColor: '#fff' }
              }}
            >
              {/* Public screens */}
              <Stack.Screen name="FrontPage" component={FrontPage} />
              <Stack.Screen name="Login" component={Login} />
              <Stack.Screen name="Register" component={Register} />
              <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
              <Stack.Screen name="AdminLogin" component={AdminLogin} />
              
              {/* Student screens */}
              <Stack.Screen name="Profile" component={Profile} />
              <Stack.Screen name="EditProfile" component={EditProfile} />
              <Stack.Screen name="Semester" component={Semester} />
              <Stack.Screen name="Resume" component={Resume} />
              
              {/* Admin screens */}
              <Stack.Screen name="Departments" component={Departments} />
              <Stack.Screen name="StudentList" component={StudentList} />
              <Stack.Screen name="StudentDetails" component={StudentDetails} />
              <Stack.Screen name="Reps" component={Reps} />
              <Stack.Screen name="Staff" component={Staff} />
            </Stack.Navigator>
          </NavigationContainer>
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

export default App;