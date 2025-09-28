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
import { NavigationProps, User } from '../types';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import Input from '../components/Input';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

const EditProfile: React.FC<NavigationProps> = ({ navigation }) => {
  const { user } = useAuth();
  const [form, setForm] = useState<Partial<User>>({
    name: '',
    email: '',
    phone: '',
    resume: '',
    portfolio: '',
    linkedin: '',
    github: '',
  });
  const [errors, setErrors] = useState<Partial<User>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const profileData = await apiService.getStudentProfile();
      setForm({
        name: profileData.name,
        email: profileData.email,
        phone: profileData.phone,
        resume: profileData.resume || '',
        portfolio: profileData.portfolio || '',
        linkedin: profileData.linkedin || '',
        github: profileData.github || '',
      });
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<User> = {};

    if (!form.name?.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!form.email?.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!form.phone?.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[0-9]{10}$/.test(form.phone)) {
      newErrors.phone = 'Phone number must be exactly 10 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);
      await apiService.updateStudentProfile(form);
      Alert.alert('Success', 'Profile updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.error || 'Failed to update profile');
    } finally {
      setIsLoading(false);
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
    return <LoadingSpinner text="Loading profile..." overlay />;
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
          <Text style={styles.title}>Edit Profile</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Full Name"
            placeholder="Enter your full name"
            value={form.name || ''}
            onChangeText={(text) => {
              setForm({ ...form, name: text });
              if (errors.name) setErrors({ ...errors, name: undefined });
            }}
            error={errors.name}
          />

          <Input
            label="Email"
            placeholder="Enter your email address"
            value={form.email || ''}
            onChangeText={(text) => {
              setForm({ ...form, email: text });
              if (errors.email) setErrors({ ...errors, email: undefined });
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />

          <Input
            label="Phone Number"
            placeholder="Enter 10-digit mobile number"
            value={form.phone || ''}
            onChangeText={handlePhoneChange}
            keyboardType="numeric"
            error={errors.phone}
            maxLength={10}
          />

          <Text style={styles.sectionTitle}>Links & Documents</Text>

          <Input
            label="Resume URL"
            placeholder="Enter resume URL (Google Drive, Dropbox, etc.)"
            value={form.resume || ''}
            onChangeText={(text) => setForm({ ...form, resume: text })}
            keyboardType="default"
            autoCapitalize="none"
          />

          <Input
            label="Portfolio URL"
            placeholder="Enter portfolio URL"
            value={form.portfolio || ''}
            onChangeText={(text) => setForm({ ...form, portfolio: text })}
            keyboardType="default"
            autoCapitalize="none"
          />

          <Input
            label="LinkedIn URL"
            placeholder="Enter LinkedIn profile URL"
            value={form.linkedin || ''}
            onChangeText={(text) => setForm({ ...form, linkedin: text })}
            keyboardType="default"
            autoCapitalize="none"
          />

          <Input
            label="GitHub URL"
            placeholder="Enter GitHub profile URL"
            value={form.github || ''}
            onChangeText={(text) => setForm({ ...form, github: text })}
            keyboardType="default"
            autoCapitalize="none"
          />

          <Button
            title={isLoading ? 'Saving...' : 'Save Changes'}
            onPress={handleSave}
            loading={isLoading}
            disabled={isLoading}
            style={styles.saveButton}
          />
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
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#3498db',
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  form: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 16,
  },
  saveButton: {
    marginTop: 20,
  },
});

export default EditProfile;
