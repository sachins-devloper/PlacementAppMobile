import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { NavigationProps, RegisterFormData, Department } from '../types';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import Input from '../components/Input';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

const Register: React.FC<NavigationProps> = ({ navigation }) => {
  const { loading } = useAuth();
  const [form, setForm] = useState<RegisterFormData>({
    name: '',
    registerNumber: '7100',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    department: '',
    year: '',
    otp: '',
  });
  const [errors, setErrors] = useState<Partial<RegisterFormData>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      const deptData = await apiService.getPublicDepartments();
      setDepartments(deptData);
    } catch (error) {
      console.error('Error loading departments:', error);
    }
  };

  const validatePassword = (password: string): string | null => {
    if (password.length < 6) {
      return 'Password must be at least 6 characters long';
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      return 'Password must contain at least one special character';
    }
    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number';
    }
    return null;
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<RegisterFormData> = {};

    if (!form.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!form.registerNumber) {
      newErrors.registerNumber = 'Register number is required';
    } else if (!/^7100[0-9]{8}$/.test(form.registerNumber)) {
      newErrors.registerNumber = 'Register number must start with 7100 and be exactly 12 digits';
    }

    if (!form.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!form.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[0-9]{10}$/.test(form.phone)) {
      newErrors.phone = 'Phone number must be exactly 10 digits';
    }

    if (!form.department) {
      newErrors.department = 'Department is required';
    }

    if (!form.year) {
      newErrors.year = 'Year is required';
    }

    if (!otpSent || !form.otp) {
      newErrors.otp = 'Please verify your email with OTP';
    }

    const passwordError = validatePassword(form.password);
    if (passwordError) {
      newErrors.password = passwordError;
    }

    if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendOTP = async () => {
    if (!form.email) {
      Alert.alert('Error', 'Please enter your email first');
      return;
    }

    try {
      setOtpSending(true);
      await apiService.sendOTP(form.email, 'register');
      setOtpSent(true);
      setResendCooldown(60);
      
      // Start countdown
      const interval = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      Alert.alert('OTP Sent', 'Please check your email for the verification code');
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.error || 'Failed to send OTP');
    } finally {
      setOtpSending(false);
    }
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);
      
      // Verify OTP first
      await apiService.verifyOTP(form.email, 'register', form.otp);
      
      // Register student
      const { confirmPassword, ...registerData } = form;
      await apiService.studentRegister(registerData);
      
      Alert.alert(
        'Registration Successful',
        'Your registration has been submitted and is pending approval. You will be notified by email once approved.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    } catch (error: any) {
      Alert.alert('Registration Error', error?.response?.data?.error || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterNumberChange = (text: string) => {
    const digitsOnly = text.replace(/\D/g, '');
    const suffix = digitsOnly.replace(/^7100?/, '').slice(0, 8);
    const next = `7100${suffix}`.slice(0, 12);
    setForm({ ...form, registerNumber: next });
    if (errors.registerNumber) {
      setErrors({ ...errors, registerNumber: undefined });
    }
  };

  const handlePhoneChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 10);
    setForm({ ...form, phone: digits });
    if (errors.phone) {
      setErrors({ ...errors, phone: undefined });
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading..." overlay />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Student Registration</Text>
          <Text style={styles.subtitle}>Create your account</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Full Name"
            placeholder="Enter your full name"
            value={form.name}
            onChangeText={(text) => {
              setForm({ ...form, name: text });
              if (errors.name) setErrors({ ...errors, name: undefined });
            }}
            error={errors.name}
          />

          <Input
            label="Register Number"
            placeholder="7100XXXXXXXX (12 digits)"
            value={form.registerNumber}
            onChangeText={handleRegisterNumberChange}
            keyboardType="numeric"
            error={errors.registerNumber}
            maxLength={12}
          />

          <Input
            label="Email"
            placeholder="Enter your email address"
            value={form.email}
            onChangeText={(text) => {
              setForm({ ...form, email: text });
              if (errors.email) setErrors({ ...errors, email: undefined });
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />

          <Input
            label="Mobile Number"
            placeholder="Enter 10-digit mobile number"
            value={form.phone}
            onChangeText={handlePhoneChange}
            keyboardType="numeric"
            error={errors.phone}
            maxLength={10}
          />

          <View style={styles.dropdownContainer}>
            <Text style={styles.dropdownLabel}>Department</Text>
            <View style={styles.dropdown}>
              <Text style={styles.dropdownText}>
                {form.department || 'Select Department'}
              </Text>
            </View>
            {errors.department && (
              <Text style={styles.errorText}>{errors.department}</Text>
            )}
          </View>

          <View style={styles.dropdownContainer}>
            <Text style={styles.dropdownLabel}>Year</Text>
            <View style={styles.dropdown}>
              <Text style={styles.dropdownText}>
                {form.year || 'Select Year'}
              </Text>
            </View>
            {errors.year && (
              <Text style={styles.errorText}>{errors.year}</Text>
            )}
          </View>

          <View style={styles.otpSection}>
            <View style={styles.otpInputContainer}>
              <Input
                label="Email Verification"
                placeholder="Enter your email above"
                value={form.email}
                onChangeText={() => {}}
                editable={false}
                style={styles.otpEmailInput}
              />
              <Button
                title={otpSending ? 'Sending...' : (otpSent ? (resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP') : 'Send OTP')}
                onPress={handleSendOTP}
                disabled={otpSending || !form.email || resendCooldown > 0}
                size="small"
                style={styles.otpButton}
              />
            </View>
            {otpSent && (
              <Input
                label="OTP Code"
                placeholder="Enter 6-digit OTP"
                value={form.otp}
                onChangeText={(text) => {
                  setForm({ ...form, otp: text.replace(/\s/g, '') });
                  if (errors.otp) setErrors({ ...errors, otp: undefined });
                }}
                keyboardType="numeric"
                error={errors.otp}
                maxLength={6}
              />
            )}
          </View>

          <Input
            label="Password"
            placeholder="Enter your password"
            value={form.password}
            onChangeText={(text) => {
              setForm({ ...form, password: text });
              if (errors.password) setErrors({ ...errors, password: undefined });
            }}
            secureTextEntry
            error={errors.password}
          />

          <Input
            label="Confirm Password"
            placeholder="Confirm your password"
            value={form.confirmPassword}
            onChangeText={(text) => {
              setForm({ ...form, confirmPassword: text });
              if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: undefined });
            }}
            secureTextEntry
            error={errors.confirmPassword}
          />

          <Button
            title={isLoading ? 'Registering...' : 'Register'}
            onPress={handleRegister}
            loading={isLoading}
            disabled={isLoading}
            style={styles.registerButton}
          />

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: '#3498db',
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    padding: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#ecf0f1',
  },
  form: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  dropdownContainer: {
    marginBottom: 16,
  },
  dropdownLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#fff',
    minHeight: 44,
    justifyContent: 'center',
  },
  dropdownText: {
    fontSize: 16,
    color: '#333',
  },
  otpSection: {
    marginBottom: 16,
  },
  otpInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  otpEmailInput: {
    flex: 1,
  },
  otpButton: {
    minWidth: 100,
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 14,
    marginTop: 4,
  },
  registerButton: {
    marginBottom: 20,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontSize: 16,
    color: '#666',
  },
  loginLink: {
    fontSize: 16,
    color: '#3498db',
    fontWeight: '600',
  },
});

export default Register;
