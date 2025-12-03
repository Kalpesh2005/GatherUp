import { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { VendorsAPI } from '@/lib/api';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader } from '@/ui/Card';
import { Button } from '@/ui/Button';
import { MaterialIcons } from '@expo/vector-icons';
import { rw } from '@/ui/responsive';

export default function VendorDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const { data: vendor, isLoading } = useQuery({
    queryKey: ['vendor', id],
    queryFn: () => VendorsAPI.get(id as string),
    enabled: !!id,
  });

  const { data: tasks } = useQuery({
    queryKey: ['vendor-tasks', id],
    queryFn: () => VendorsAPI.getTasks(id as string),
    enabled: !!id,
  });

  // Mock performance data if not in vendor object
  const performance = vendor?.performance || {
    tasksCompleted: 0,
    completionRate: 0,
    onTimeCompletionRate: 0,
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['vendor', id] }),
      queryClient.invalidateQueries({ queryKey: ['vendor-tasks', id] }),
    ]);
    setRefreshing(false);
  };

  const getVendorIcon = (type: string) => {
    switch (type) {
      case 'food': return 'restaurant';
      case 'decoration': return 'palette';
      case 'security': return 'security';
      case 'media': return 'photo-camera';
      default: return 'person';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return colors.success;
      case 'inactive': return colors.danger;
      case 'pending': return colors.warning;
      default: return colors.textMuted;
    }
  };

  if (isLoading || !vendor) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.textMuted }}>Loading vendor details...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: '100%', maxWidth: 1024, alignSelf: 'center', gap: spacing(2) }}>
          {/* Header */}
          <View style={{ marginBottom: spacing(1) }}>
            <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text }}>{vendor.name}</Text>
            <Text style={{ fontSize: 16, color: colors.textMuted }}>
              {vendor.type.charAt(0).toUpperCase() + vendor.type.slice(1)} Vendor
            </Text>
          </View>

          {/* Vendor Info Card */}
          <Card>
            <View style={{ gap: spacing(2) }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(1.5) }}>
                <View
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    backgroundColor: colors.surfaceLight,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <MaterialIcons
                    name={getVendorIcon(vendor.type) as any}
                    size={32}
                    color={colors.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View
                    style={{
                      backgroundColor: getStatusColor(vendor.status),
                      paddingHorizontal: spacing(1),
                      paddingVertical: spacing(0.5),
                      borderRadius: 8,
                      alignSelf: 'flex-start',
                    }}
                  >
                    <Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>
                      {vendor.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={{ gap: spacing(1) }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(1) }}>
                  <MaterialIcons name="email" size={20} color={colors.textMuted} />
                  <Text style={{ color: colors.text }}>{vendor.contact.email}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(1) }}>
                  <MaterialIcons name="phone" size={20} color={colors.textMuted} />
                  <Text style={{ color: colors.text }}>{vendor.contact.phone}</Text>
                </View>
              </View>
            </View>
          </Card>

          {/* Performance Metrics */}
          {performance && (
            <Card>
              <CardHeader title="Performance Metrics" />
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-around',
                  paddingVertical: spacing(2),
                }}
              >
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 24, fontWeight: '800', color: colors.primary }}>
                    {performance.tasksCompleted || 0}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: spacing(0.5) }}>
                    Tasks Completed
                  </Text>
                </View>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 24, fontWeight: '800', color: colors.primary }}>
                    {performance.completionRate || 0}%
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: spacing(0.5) }}>
                    Completion Rate
                  </Text>
                </View>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 24, fontWeight: '800', color: colors.primary }}>
                    {performance.onTimeCompletionRate || 0}%
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: spacing(0.5) }}>
                    On-Time Rate
                  </Text>
                </View>
              </View>
            </Card>
          )}

          {/* Tasks Summary */}
          <Card>
            <CardHeader
              title="Tasks"
              subtitle={`${tasks?.length || 0} total tasks assigned`}
            />
            <View style={{ gap: spacing(1) }}>
              {tasks && tasks.length > 0 ? (
                tasks.slice(0, 5).map((task: any) => (
                  <View
                    key={task._id || task.id}
                    style={{
                      padding: spacing(1.5),
                      backgroundColor: colors.surface,
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: colors.border,
                    }}
                  >
                    <Text style={{ color: colors.text, fontWeight: '600' }}>{task.title}</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: spacing(0.5) }}>
                      Status: {task.status} • Due: {new Date(task.dueDate).toLocaleDateString()}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={{ color: colors.textMuted, textAlign: 'center', padding: spacing(2) }}>
                  No tasks assigned yet
                </Text>
              )}
            </View>
            {tasks && tasks.length > 5 && (
              <Button
                variant="outline"
                title="View All Tasks"
                onPress={() => router.push(`/vendor/${id}/tasks`)}
                style={{ marginTop: spacing(1) }}
              />
            )}
          </Card>

          {/* Actions */}
          <View style={{ flexDirection: 'row', gap: spacing(1), flexWrap: 'wrap' }}>
            <Button
              variant="outline"
              title="Manage Tasks"
              onPress={() => router.push(`/vendor/${id}/tasks`)}
              style={{ flex: 1, minWidth: 150 }}
            />
            <Button
              variant="outline"
              title="Edit Vendor"
              onPress={() => router.push(`/vendor/${id}/edit`)}
              style={{ flex: 1, minWidth: 150 }}
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
