import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Vendor, VendorType } from '../types/vendor.types';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface VendorListProps {
  vendors: Vendor[];
  onVendorPress: (vendor: Vendor) => void;
  onTaskPress: (vendor: Vendor) => void;
  onStatusChange: (vendorId: string, status: 'active' | 'inactive') => void;
}

const VendorList: React.FC<VendorListProps> = ({
  vendors,
  onVendorPress,
  onTaskPress,
  onStatusChange,
}) => {
  const router = useRouter();

  const getVendorIcon = (type: VendorType) => {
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
        return 'person';
    }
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

  return (
    <View style={styles.container}>
      {vendors.map((vendor) => (
        <View key={vendor.id} style={styles.vendorCard}>
          <View style={styles.vendorHeader}>
            <View style={styles.vendorInfo}>
              <View style={[styles.iconContainer, { backgroundColor: '#E3F2FD' }]}>
                <MaterialIcons
                  name={getVendorIcon(vendor.type) as any}
                  size={24}
                  color="#1976D2"
                />
              </View>
              <View>
                <Text style={styles.vendorName}>{vendor.name}</Text>
                <Text style={styles.vendorType}>{vendor.type.charAt(0).toUpperCase() + vendor.type.slice(1)}</Text>
              </View>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(vendor.status) }]}>
              <Text style={styles.statusText}>{vendor.status.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{vendor.performance.tasksCompleted}</Text>
              <Text style={styles.statLabel}>Tasks</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{vendor.performance.averageRating.toFixed(1)}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{vendor.performance.completionRate}%</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.button, styles.viewButton]}
              onPress={() => onVendorPress(vendor)}
            >
              <Text style={styles.buttonText}>View Details</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.taskButton]}
              onPress={() => onTaskPress(vendor)}
            >
              <Text style={styles.buttonText}>Tasks</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  vendorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  vendorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  vendorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  vendorName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
  },
  vendorType: {
    fontSize: 14,
    color: '#757575',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EEEEEE',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1976D2',
  },
  statLabel: {
    fontSize: 12,
    color: '#757575',
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  viewButton: {
    backgroundColor: '#E3F2FD',
  },
  taskButton: {
    backgroundColor: '#E8F5E9',
  },
  buttonText: {
    color: '#1976D2',
    fontWeight: '600',
  },
});

export default VendorList;
