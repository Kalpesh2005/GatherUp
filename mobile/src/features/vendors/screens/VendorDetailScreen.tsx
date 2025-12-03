import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';

import { Vendor, Task } from '../types/vendor.types';
import { vendorApi } from '../api/vendorApi';
import { Button } from '../../../components/Button';
import { TaskList } from '../components/TaskList';
import { PerformanceMetrics } from '../components/PerformanceMetrics';
import { theme } from '../../../theme';

type RootStackParamList = {
  VendorDetail: { vendorId: string };
  TaskForm: { vendorId: string; task?: Task };
};

type Props = StackScreenProps<RootStackParamList, 'VendorDetail'>;

export const VendorDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { vendorId } = route.params;
  const [activeTab, setActiveTab] = useState<'tasks' | 'performance'>('tasks');

  const {
    data: vendor,
    isLoading,
    error,
    refetch,
  } = useQuery(['vendor', vendorId], () => vendorApi.getVendorById(vendorId));

  const handleAddTask = () => {
    navigation.navigate('TaskForm', { vendorId });
  };

  const handleTaskPress = (task: Task) => {
    navigation.navigate('TaskForm', { vendorId, task });
  };

  const handleStatusChange = async (taskId: string, status: Task['status']) => {
    try {
      await vendorApi.updateTaskStatus(taskId, status);
      refetch();
    } catch (error) {
      console.error('Failed to update task status:', error);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (error || !vendor) {
    return (
      <View style={styles.centered}>
        <Text>Error loading vendor details</Text>
        <Button onPress={() => refetch()}>Retry</Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={[styles.avatar, { backgroundColor: getVendorColor(vendor.type) }]}>
            <MaterialIcons name={getVendorIcon(vendor.type)} size={32} color="#fff" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.vendorName}>{vendor.name}</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(vendor.status) }]}>
              <Text style={styles.statusText}>{vendor.status.toUpperCase()}</Text>
            </View>
          </View>
        </View>
        <Text style={styles.vendorType}>{formatVendorType(vendor.type)}</Text>
      </View>

      {/* Contact Info */}
      <View style={styles.contactInfo}>
        <View style={styles.contactItem}>
          <MaterialIcons name="email" size={20} color={theme.colors.primary} />
          <Text style={styles.contactText}>{vendor.contact.email}</Text>
        </View>
        <View style={styles.contactItem}>
          <MaterialIcons name="phone" size={20} color={theme.colors.primary} />
          <Text style={styles.contactText}>{vendor.contact.phone}</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'tasks' && styles.activeTab]}
          onPress={() => setActiveTab('tasks')}
        >
          <Text style={[styles.tabText, activeTab === 'tasks' && styles.activeTabText]}>
            Tasks
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'performance' && styles.activeTab]}
          onPress={() => setActiveTab('performance')}
        >
          <Text style={[styles.tabText, activeTab === 'performance' && styles.activeTabText]}>
            Performance
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {activeTab === 'tasks' ? (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Assigned Tasks</Text>
              <Button
                size="small"
                onPress={handleAddTask}
                icon="plus"
                style={styles.addButton}
              >
                Add Task
              </Button>
            </View>
            <TaskList
              tasks={vendor.tasks}
              onTaskPress={handleTaskPress}
              onStatusChange={handleStatusChange}
            />
          </>
        ) : (
          <PerformanceMetrics metrics={vendor.performance} />
        )}
      </ScrollView>
    </View>
  );
};

// Helper functions
const getVendorIcon = (type: string) => {
  switch (type) {
    case 'food':
      return 'restaurant';
    case 'decoration':
      return 'palette';
    case 'security':
      return 'security';
    case 'media':
      return 'photo-camera';
    default:
      return 'business';
  }
};

const getVendorColor = (type: string) => {
  switch (type) {
    case 'food':
      return '#FF7043';
    case 'decoration':
      return '#66BB6A';
    case 'security':
      return '#5C6BC0';
    case 'media':
      return '#EC407A';
    default:
      return '#78909C';
  }
};

const formatVendorType = (type: string) => {
  return type.charAt(0).toUpperCase() + type.slice(1) + ' Vendor';
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active':
      return '#4CAF50';
    case 'inactive':
      return '#F44336';
    case 'pending':
      return '#FFC107';
    default:
      return '#9E9E9E';
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  headerText: {
    flex: 1,
  },
  vendorName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  vendorType: {
    fontSize: 16,
    color: '#666',
  },
  contactInfo: {
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderTopWidth: 1,
    borderColor: '#eee',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  contactText: {
    marginLeft: 10,
    fontSize: 15,
    color: '#555',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  tab: {
    flex: 1,
    padding: 15,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: theme.colors.primary,
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  addButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
});
