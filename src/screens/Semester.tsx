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
} from 'react-native';
import { NavigationProps, SemesterData } from '../types';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import Input from '../components/Input';

const Semester: React.FC<NavigationProps> = ({ navigation }) => {
  const { user } = useAuth();
  const [semesters, setSemesters] = useState<SemesterData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingSemester, setEditingSemester] = useState<number | null>(null);

  useEffect(() => {
    loadSemesters();
  }, []);

  const loadSemesters = async () => {
    try {
      setLoading(true);
      const semesterData = await apiService.getStudentSemesters();
      setSemesters(semesterData);
    } catch (error) {
      console.error('Error loading semesters:', error);
      Alert.alert('Error', 'Failed to load academic records');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadSemesters();
    setRefreshing(false);
  };

  const handleEditSemester = (semesterNumber: number) => {
    setEditingSemester(semesterNumber);
    setIsEditing(true);
  };

  const handleSaveSemester = async (semesterData: SemesterData) => {
    try {
      const updatedSemesters = semesters.map(sem => 
        sem.semester === semesterData.semester ? semesterData : sem
      );
      await apiService.updateStudentSemesters(updatedSemesters);
      setSemesters(updatedSemesters);
      setIsEditing(false);
      setEditingSemester(null);
      Alert.alert('Success', 'Academic records updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update academic records');
    }
  };

  const calculateOverallCGPA = () => {
    if (semesters.length === 0) return 0;
    const totalPoints = semesters.reduce((sum, sem) => sum + sem.cgpa, 0);
    return (totalPoints / semesters.length).toFixed(2);
  };

  if (loading) {
    return <LoadingSpinner text="Loading academic records..." overlay />;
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
          <Text style={styles.title}>Academic Records</Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Overall Performance</Text>
          <Text style={styles.cgpaText}>CGPA: {calculateOverallCGPA()}</Text>
        </View>

        {semesters.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No academic records found</Text>
            <Button
              title="Add First Semester"
              onPress={() => handleEditSemester(1)}
              style={styles.addButton}
            />
          </View>
        ) : (
          <View style={styles.semestersContainer}>
            {semesters.map((semester) => (
              <View key={semester.semester} style={styles.semesterCard}>
                <View style={styles.semesterHeader}>
                  <Text style={styles.semesterTitle}>
                    Semester {semester.semester}
                  </Text>
                  <TouchableOpacity
                    onPress={() => handleEditSemester(semester.semester)}
                    style={styles.editButton}
                  >
                    <Text style={styles.editButtonText}>Edit</Text>
                  </TouchableOpacity>
                </View>
                
                <View style={styles.gradeInfo}>
                  <View style={styles.gradeItem}>
                    <Text style={styles.gradeLabel}>SGPA</Text>
                    <Text style={styles.gradeValue}>{semester.sgpa}</Text>
                  </View>
                  <View style={styles.gradeItem}>
                    <Text style={styles.gradeLabel}>CGPA</Text>
                    <Text style={styles.gradeValue}>{semester.cgpa}</Text>
                  </View>
                </View>

                <View style={styles.subjectsContainer}>
                  <Text style={styles.subjectsTitle}>Subjects</Text>
                  {semester.subjects.map((subject, index) => (
                    <View key={index} style={styles.subjectRow}>
                      <Text style={styles.subjectName}>{subject.name}</Text>
                      <View style={styles.subjectDetails}>
                        <Text style={styles.subjectCredits}>{subject.credits} credits</Text>
                        <Text style={styles.subjectGrade}>{subject.grade}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {isEditing && editingSemester && (
          <SemesterEditModal
            semesterNumber={editingSemester}
            semesterData={semesters.find(s => s.semester === editingSemester)}
            onSave={handleSaveSemester}
            onClose={() => {
              setIsEditing(false);
              setEditingSemester(null);
            }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

interface SemesterEditModalProps {
  semesterNumber: number;
  semesterData?: SemesterData;
  onSave: (data: SemesterData) => void;
  onClose: () => void;
}

const SemesterEditModal: React.FC<SemesterEditModalProps> = ({
  semesterNumber,
  semesterData,
  onSave,
  onClose,
}) => {
  const [form, setForm] = useState<SemesterData>({
    semester: semesterNumber,
    subjects: semesterData?.subjects || [
      { name: '', credits: 0, grade: '' },
    ],
    cgpa: semesterData?.cgpa || 0,
    sgpa: semesterData?.sgpa || 0,
  });

  const addSubject = () => {
    setForm({
      ...form,
      subjects: [...form.subjects, { name: '', credits: 0, grade: '' }],
    });
  };

  const removeSubject = (index: number) => {
    if (form.subjects.length > 1) {
      setForm({
        ...form,
        subjects: form.subjects.filter((_, i) => i !== index),
      });
    }
  };

  const updateSubject = (index: number, field: string, value: string | number) => {
    const updatedSubjects = [...form.subjects];
    updatedSubjects[index] = { ...updatedSubjects[index], [field]: value };
    setForm({ ...form, subjects: updatedSubjects });
  };

  const handleSave = () => {
    onSave(form);
  };

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modal}>
        <Text style={styles.modalTitle}>Edit Semester {semesterNumber}</Text>
        
        <ScrollView style={styles.modalContent}>
          <Input
            label="SGPA"
            placeholder="Enter SGPA"
            value={form.sgpa.toString()}
            onChangeText={(text) => setForm({ ...form, sgpa: parseFloat(text) || 0 })}
            keyboardType="numeric"
          />
          
          <Input
            label="CGPA"
            placeholder="Enter CGPA"
            value={form.cgpa.toString()}
            onChangeText={(text) => setForm({ ...form, cgpa: parseFloat(text) || 0 })}
            keyboardType="numeric"
          />

          <Text style={styles.subjectsTitle}>Subjects</Text>
          {form.subjects.map((subject, index) => (
            <View key={index} style={styles.subjectEditContainer}>
              <Input
                label={`Subject ${index + 1} Name`}
                placeholder="Enter subject name"
                value={subject.name}
                onChangeText={(text) => updateSubject(index, 'name', text)}
              />
              
              <View style={styles.subjectInputRow}>
                <Input
                  label="Credits"
                  placeholder="Credits"
                  value={subject.credits.toString()}
                  onChangeText={(text) => updateSubject(index, 'credits', parseInt(text) || 0)}
                  keyboardType="numeric"
                  style={styles.creditsInput}
                />
                
                <Input
                  label="Grade"
                  placeholder="Grade"
                  value={subject.grade}
                  onChangeText={(text) => updateSubject(index, 'grade', text)}
                  style={styles.gradeInput}
                />
              </View>
              
              {form.subjects.length > 1 && (
                <Button
                  title="Remove Subject"
                  onPress={() => removeSubject(index)}
                  variant="danger"
                  size="small"
                />
              )}
            </View>
          ))}
          
          <Button
            title="Add Subject"
            onPress={addSubject}
            variant="outline"
            style={styles.addSubjectButton}
          />
        </ScrollView>

        <View style={styles.modalActions}>
          <Button
            title="Cancel"
            onPress={onClose}
            variant="outline"
            style={styles.modalButton}
          />
          <Button
            title="Save"
            onPress={handleSave}
            style={styles.modalButton}
          />
        </View>
      </View>
    </View>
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
  summaryCard: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  cgpaText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#27ae60',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  addButton: {
    marginTop: 10,
  },
  semestersContainer: {
    padding: 20,
  },
  semesterCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  semesterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  semesterTitle: {
    fontSize: 20,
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
  gradeInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  gradeItem: {
    alignItems: 'center',
  },
  gradeLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  gradeValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  subjectsContainer: {
    marginTop: 16,
  },
  subjectsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  subjectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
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
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalContent: {
    maxHeight: 400,
  },
  subjectEditContainer: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  subjectInputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  creditsInput: {
    flex: 1,
  },
  gradeInput: {
    flex: 1,
  },
  addSubjectButton: {
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
  },
});

export default Semester;


