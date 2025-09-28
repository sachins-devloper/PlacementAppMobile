import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  RefreshControl,
} from 'react-native';
import { NavigationProps, User } from '../types';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import Input from '../components/Input';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

const Resume: React.FC<NavigationProps> = ({ navigation }) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [resumeUrl, setResumeUrl] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const profileData = await apiService.getStudentProfile();
      setProfile(profileData);
      setResumeUrl(profileData.resume || '');
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load resume information');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadProfile();
    setRefreshing(false);
  };

  const handleSaveResume = async () => {
    if (!resumeUrl.trim()) {
      Alert.alert('Error', 'Please enter a resume URL');
      return;
    }

    try {
      await apiService.updateStudentResume(resumeUrl);
      setProfile({ ...profile!, resume: resumeUrl });
      setIsEditing(false);
      Alert.alert('Success', 'Resume updated successfully');
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.error || 'Failed to update resume');
    }
  };

  const handleOpenResume = async () => {
    if (!profile?.resume) {
      Alert.alert('No Resume', 'No resume URL available');
      return;
    }

    try {
      const supported = await Linking.canOpenURL(profile.resume);
      if (supported) {
        await Linking.openURL(profile.resume);
      } else {
        Alert.alert('Error', 'Cannot open this URL');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open resume');
    }
  };

  const getResumeFileName = (url: string): string => {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      const filename = pathname.split('/').pop();
      
      if (filename && filename.includes('.')) {
        return filename;
      }
      
      // For Google Drive links, try to extract file ID and create a filename
      if (url.includes('drive.google.com')) {
        const fileIdMatch = url.match(/\/file\/d\/([a-zA-Z0-9-_]+)/);
        if (fileIdMatch) {
          return `Resume_${fileIdMatch[1]}.pdf`;
        }
      }
      
      return 'Resume.pdf';
    } catch {
      return 'Resume.pdf';
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading resume..." overlay />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Resume Management</Text>
        </View>

        <View style={styles.content}>
          {profile?.resume ? (
            <View style={styles.resumeCard}>
              <View style={styles.resumeHeader}>
                <Text style={styles.resumeTitle}>Current Resume</Text>
                <TouchableOpacity
                  onPress={() => setIsEditing(true)}
                  style={styles.editButton}
                >
                  <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.resumeInfo}>
                <Text style={styles.resumeFileName}>
                  {getResumeFileName(profile.resume)}
                </Text>
                <Text style={styles.resumeUrl} numberOfLines={2}>
                  {profile.resume}
                </Text>
              </View>
              
              <Button
                title="Open Resume"
                onPress={handleOpenResume}
                style={styles.openButton}
              />
            </View>
          ) : (
            <View style={styles.noResumeCard}>
              <Text style={styles.noResumeIcon}>📄</Text>
              <Text style={styles.noResumeTitle}>No Resume Uploaded</Text>
              <Text style={styles.noResumeDescription}>
                Upload your resume to make it available to recruiters and administrators.
              </Text>
              <Button
                title="Add Resume"
                onPress={() => setIsEditing(true)}
                style={styles.addButton}
              />
            </View>
          )}

          <View style={styles.instructionsCard}>
            <Text style={styles.instructionsTitle}>Instructions</Text>
            <Text style={styles.instructionsText}>
              • Upload your resume to Google Drive, Dropbox, or any cloud storage{'\n'}
              • Make sure the file is publicly accessible{'\n'}
              • Supported formats: PDF, DOC, DOCX{'\n'}
              • Keep your resume updated with latest information{'\n'}
              • Use a professional filename
            </Text>
          </View>
        </View>

        {isEditing && (
          <View style={styles.modalOverlay}>
            <View style={styles.modal}>
              <Text style={styles.modalTitle}>
                {profile?.resume ? 'Update Resume' : 'Add Resume'}
              </Text>
              
              <Input
                label="Resume URL"
                placeholder="Paste your resume URL here"
                value={resumeUrl}
                onChangeText={setResumeUrl}
                keyboardType="url"
                autoCapitalize="none"
                multiline
                numberOfLines={3}
              />
              
              <Text style={styles.urlHint}>
                Example: https://drive.google.com/file/d/your-file-id/view
              </Text>
              
              <View style={styles.modalActions}>
                <Button
                  title="Cancel"
                  onPress={() => {
                    setIsEditing(false);
                    setResumeUrl(profile?.resume || '');
                  }}
                  variant="outline"
                  style={styles.modalButton}
                />
                <Button
                  title="Save"
                  onPress={handleSaveResume}
                  style={styles.modalButton}
                />
              </View>
            </View>
          </View>
        )}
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
  content: {
    flex: 1,
    padding: 20,
  },
  resumeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  resumeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  resumeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#3498db',
    borderRadius: 6,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  resumeInfo: {
    marginBottom: 16,
  },
  resumeFileName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  resumeUrl: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  openButton: {
    marginTop: 8,
  },
  noResumeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  noResumeIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  noResumeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  noResumeDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  addButton: {
    marginTop: 8,
  },
  instructionsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  instructionsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  urlHint: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 8,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
  },
});

export default Resume;


