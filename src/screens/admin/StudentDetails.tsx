import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Linking,
} from 'react-native';
import { NavigationProps, User, SemesterData } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import apiService from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Button from '../../components/Button';

const StudentDetails: React.FC<NavigationProps> = ({ navigation, route }) => {
  const { admin } = useAuth();
  const [student, setStudent] = useState<User | null>(null);
  const [semesters, setSemesters] = useState<SemesterData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'academic' | 'resume'>('profile');

  const studentId = route?.params?.studentId;

  useEffect(() => {
    if (studentId) {
      loadStudentDetails();
    }
  }, [studentId]);

  const loadStudentDetails = async () => {
    try {
      setLoading(true);
      const [studentData, semesterData] = await Promise.all([
        apiService.getStudentById(studentId),
        apiService.getStudentSemesters()
      ]);
      setStudent(studentData);
      setSemesters(semesterData);
    } catch (error) {
      console.error('Error loading student details:', error);
      Alert.alert('Error', 'Failed to load student details');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadStudentDetails();
    setRefreshing(false);
  };

  const handleDeleteStudent = () => {
    if (!student) return;

    Alert.alert(
      'Delete Student',
      `Are you sure you want to delete ${student.name}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.deleteStudent(student._id);
              Alert.alert('Success', 'Student deleted successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
              ]);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete student');
            }
          },
        },
      ]
    );
  };

  const handleOpenResume = async () => {
    if (!student?.resume) {
      Alert.alert('No Resume', 'No resume available for this student');
      return;
    }

    try {
      const supported = await Linking.canOpenURL(student.resume);
      if (supported) {
        await Linking.openURL(student.resume);
      } else {
        Alert.alert('Error', 'Cannot open this URL');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open resume');
    }
  };

  const calculateOverallCGPA = () => {
    if (semesters.length === 0) return 0;
    const totalPoints = semesters.reduce((sum, sem) => sum + sem.cgpa, 0);
    return (totalPoints / semesters.length).toFixed(2);
  };

  if (loading) {
    return <LoadingSpinner text="Loading student details..." overlay />;
  }

  if (!student) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Student not found</Text>
          <Button title="Go Back" onPress={() => navigation.goBack()} />
        </View>
      </SafeAreaView>
    );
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
          <Text style={styles.title}>Student Details</Text>
        </View>

        <View style={styles.studentCard}>
          <View style={styles.studentHeader}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarText}>
                {student.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.studentInfo}>
              <Text style={styles.studentName}>{student.name}</Text>
              <Text style={styles.studentRegister}>{student.registerNumber}</Text>
              <Text style={styles.studentDept}>
                {student.department} • {student.year} Year
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'profile' && styles.activeTab]}
            onPress={() => setActiveTab('profile')}
          >
            <Text style={[styles.tabText, activeTab === 'profile' && styles.activeTabText]}>
              Profile
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'academic' && styles.activeTab]}
            onPress={() => setActiveTab('academic')}
          >
            <Text style={[styles.tabText, activeTab === 'academic' && styles.activeTabText]}>
              Academic
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'resume' && styles.activeTab]}
            onPress={() => setActiveTab('resume')}
          >
            <Text style={[styles.tabText, activeTab === 'resume' && styles.activeTabText]}>
              Resume
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {activeTab === 'profile' && (
            <View style={styles.tabContent}>
              <View style={styles.infoCard}>
                <Text style={styles.cardTitle}>Personal Information</Text>
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Email</Text>
                  <Text style={styles.infoValue}>{student.email}</Text>
                </View>
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Phone</Text>
                  <Text style={styles.infoValue}>{student.phone}</Text>
                </View>
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Department</Text>
                  <Text style={styles.infoValue}>{student.department}</Text>
                </View>
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Year</Text>
                  <Text style={styles.infoValue}>{student.year}</Text>
                </View>
              </View>

              <View style={styles.linksCard}>
                <Text style={styles.cardTitle}>Links & Documents</Text>
                
                {student.portfolio && (
                  <View style={styles.linkRow}>
                    <Text style={styles.linkLabel}>Portfolio</Text>
                    <TouchableOpacity
                      style={styles.linkButton}
                      onPress={() => Linking.openURL(student.portfolio!)}
                    >
                      <Text style={styles.linkButtonText}>Open</Text>
                    </TouchableOpacity>
                  </View>
                )}
                
                {student.linkedin && (
                  <View style={styles.linkRow}>
                    <Text style={styles.linkLabel}>LinkedIn</Text>
                    <TouchableOpacity
                      style={styles.linkButton}
                      onPress={() => Linking.openURL(student.linkedin!)}
                    >
                      <Text style={styles.linkButtonText}>Open</Text>
                    </TouchableOpacity>
                  </View>
                )}
                
                {student.github && (
                  <View style={styles.linkRow}>
                    <Text style={styles.linkLabel}>GitHub</Text>
                    <TouchableOpacity
                      style={styles.linkButton}
                      onPress={() => Linking.openURL(student.github!)}
                    >
                      <Text style={styles.linkButtonText}>Open</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          )}

          {activeTab === 'academic' && (
            <View style={styles.tabContent}>
              <View style={styles.academicCard}>
                <Text style={styles.cardTitle}>Academic Performance</Text>
                
                <View style={styles.cgpaContainer}>
                  <Text style={styles.cgpaLabel}>Overall CGPA</Text>
                  <Text style={styles.cgpaValue}>{calculateOverallCGPA()}</Text>
                </View>

                {semesters.length > 0 ? (
                  <View style={styles.semestersContainer}>
                    {semesters.map((semester) => (
                      <View key={semester.semester} style={styles.semesterItem}>
                        <View style={styles.semesterHeader}>
                          <Text style={styles.semesterTitle}>
                            Semester {semester.semester}
                          </Text>
                          <View style={styles.semesterGrades}>
                            <Text style={styles.gradeText}>
                              SGPA: {semester.sgpa}
                            </Text>
                            <Text style={styles.gradeText}>
                              CGPA: {semester.cgpa}
                            </Text>
                          </View>
                        </View>
                        
                        <View style={styles.subjectsContainer}>
                          {semester.subjects.map((subject, index) => (
                            <View key={index} style={styles.subjectRow}>
                              <Text style={styles.subjectName}>{subject.name}</Text>
                              <View style={styles.subjectDetails}>
                                <Text style={styles.subjectCredits}>
                                  {subject.credits} credits
                                </Text>
                                <Text style={styles.subjectGrade}>
                                  {subject.grade}
                                </Text>
                              </View>
                            </View>
                          ))}
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.noDataText}>No academic records available</Text>
                )}
              </View>
            </View>
          )}

          {activeTab === 'resume' && (
            <View style={styles.tabContent}>
              <View style={styles.resumeCard}>
                <Text style={styles.cardTitle}>Resume</Text>
                
                {student.resume ? (
                  <>
                    <View style={styles.resumeInfo}>
                      <Text style={styles.resumeUrl} numberOfLines={2}>
                        {student.resume}
                      </Text>
                    </View>
                    
                    <Button
                      title="Open Resume"
                      onPress={handleOpenResume}
                      style={styles.openResumeButton}
                    />
                  </>
                ) : (
                  <Text style={styles.noResumeText}>No resume available</Text>
                )}
              </View>
            </View>
          )}
        </View>

        {admin?.role === 'admin' && (
          <View style={styles.actionsContainer}>
            <Button
              title="Delete Student"
              onPress={handleDeleteStudent}
              variant="danger"
              style={styles.deleteButton}
            />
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
    backgroundColor: '#e74c3c',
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
  studentCard: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  studentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3498db',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  studentRegister: {
    fontSize: 16,
    color: '#666',
    marginBottom: 2,
  },
  studentDept: {
    fontSize: 14,
    color: '#999',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#e74c3c',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  tabContent: {
    flex: 1,
  },
  infoCard: {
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
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    flex: 1,
    textAlign: 'right',
  },
  linksCard: {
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
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  linkLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  linkButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#3498db',
    borderRadius: 6,
  },
  linkButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  academicCard: {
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
  cgpaContainer: {
    alignItems: 'center',
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  cgpaLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  cgpaValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#27ae60',
  },
  semestersContainer: {
    marginTop: 16,
  },
  semesterItem: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  semesterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  semesterTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  semesterGrades: {
    flexDirection: 'row',
    gap: 16,
  },
  gradeText: {
    fontSize: 14,
    color: '#666',
  },
  subjectsContainer: {
    marginTop: 8,
  },
  subjectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  subjectName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  subjectDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  subjectCredits: {
    fontSize: 12,
    color: '#666',
  },
  subjectGrade: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#27ae60',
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
  resumeInfo: {
    marginBottom: 16,
  },
  resumeUrl: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  openResumeButton: {
    marginTop: 8,
  },
  noDataText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    paddingVertical: 20,
  },
  noResumeText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    paddingVertical: 20,
  },
  actionsContainer: {
    padding: 20,
  },
  deleteButton: {
    marginTop: 10,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#e74c3c',
    marginBottom: 20,
    textAlign: 'center',
  },
});

export default StudentDetails;


