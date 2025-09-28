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
import { NavigationProps, Admin } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import apiService from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const Reps: React.FC<NavigationProps> = ({ navigation }) => {
  const { admin } = useAuth();
  const [reps, setReps] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadReps();
  }, []);

  const loadReps = async () => {
    try {
      setLoading(true);
      const repsData = await apiService.getReps();
      setReps(repsData);
    } catch (error) {
      console.error('Error loading reps:', error);
      Alert.alert('Error', 'Failed to load representatives');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadReps();
    setRefreshing(false);
  };

  if (loading) {
    return <LoadingSpinner text="Loading representatives..." overlay />;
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
          <Text style={styles.title}>Representatives</Text>
          <Text style={styles.subtitle}>
            Manage department representatives
          </Text>
        </View>

        <View style={styles.content}>
          <View style={styles.statsCard}>
            <Text style={styles.statsTitle}>Overview</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{reps.length}</Text>
                <Text style={styles.statLabel}>Total Reps</Text>
              </View>
            </View>
          </View>

          <View style={styles.repsCard}>
            <Text style={styles.cardTitle}>Representatives List</Text>
            {reps.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No representatives found</Text>
              </View>
            ) : (
              reps.map((rep) => (
                <View key={rep._id} style={styles.repItem}>
                  <View style={styles.repInfo}>
                    <View style={styles.repAvatar}>
                      <Text style={styles.repAvatarText}>
                        {rep.username.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.repDetails}>
                      <Text style={styles.repName}>{rep.username}</Text>
                      <Text style={styles.repRole}>
                        {rep.role.charAt(0).toUpperCase() + rep.role.slice(1)}
                      </Text>
                      <Text style={styles.repDate}>
                        Added: {new Date(rep.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.repActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => {
                        Alert.alert(
                          'Representative Info',
                          `Username: ${rep.username}\nRole: ${rep.role}\nCreated: ${new Date(rep.createdAt).toLocaleDateString()}`
                        );
                      }}
                    >
                      <Text style={styles.actionButtonText}>Info</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>

          <View style={styles.quickActionsCard}>
            <Text style={styles.cardTitle}>Quick Actions</Text>
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('StudentList')}
            >
              <Text style={styles.quickActionIcon}>👥</Text>
              <Text style={styles.quickActionText}>View All Students</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('Departments')}
            >
              <Text style={styles.quickActionIcon}>🏢</Text>
              <Text style={styles.quickActionText}>View Departments</Text>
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
    backgroundColor: '#e74c3c',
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
    color: '#fadbd8',
  },
  content: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  statsCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#e74c3c',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  repsCard: {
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
  repItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  repInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  repAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#3498db',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  repAvatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  repDetails: {
    flex: 1,
  },
  repName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  repRole: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  repDate: {
    fontSize: 12,
    color: '#999',
  },
  repActions: {
    marginLeft: 12,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#3498db',
    borderRadius: 6,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  quickActionsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  quickActionIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  quickActionText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
});

export default Reps;


