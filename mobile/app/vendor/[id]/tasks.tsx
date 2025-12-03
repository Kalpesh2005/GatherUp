import { useState } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { VendorsAPI } from '@/lib/api';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader } from '@/ui/Card';
import { Button } from '@/ui/Button';
import { MaterialIcons } from '@expo/vector-icons';
import { Task } from '../../src/features/vendors/types/vendor.types';

export default function VendorTasks() {
  const params = useLocalSearchParams();
  const { id } = params as { id: string };
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const { data: vendor } = useQuery({
    queryKey: ['vendor', id],
    queryFn: () => VendorsAPI.get(id),
    enabled: !!id,
  });

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['vendor-tasks', id],
    queryFn: () => VendorsAPI.getTasks(id),
    enabled: !!id,
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['vendor-tasks', id] });
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return colors.success;
      case 'in_progress':
        return colors.secondary;
      case 'accepted':
        return colors.primary;
      case 'rejected':
        return colors.danger;
      case 'pending':
      default:
        return colors.warning;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return 'check-circle';
      case 'in_progress':
        return 'hourglass-empty';
      case 'accepted':
        return 'check';
      case 'rejected':
        return 'cancel';
      case 'pending':
      default:
        return 'schedule';
    }
  };

  const formatDate = (dateString: string | Date) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: colors.textMuted }}>Loading tasks...</Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: '100%', maxWidth: 960, alignSelf: 'center', gap: spacing(2) }}>
          {/* Header */}
          <View style={{ gap: spacing(0.5) }}>
            <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text }}>
              {vendor?.name || 'Vendor'}
            </Text>
            <Text style={{ fontSize: 18, fontWeight: '600', color: colors.primary, textTransform: 'capitalize' }}>
              {vendor?.type ? `${vendor.type} Vendor` : 'Vendor Tasks'}
            </Text>
          </View>

          <View style={{ height: 1, backgroundColor: colors.border, marginVertical: spacing(1) }} />

          <Button title="+ Assign New Task" onPress={() => router.push(`/vendor/${id}/add-task`)} />

          {tasks && tasks.length > 0 ? (
            <View style={{ gap: spacing(2) }}>
              {tasks.map((task: Task) => {
                const taskId = task._id || task.id || '';
                const eventTitle = typeof task.eventId === 'object' && task.eventId?.title
                  ? task.eventId.title
                  : 'Event';
                return (
                  <Card key={taskId}>
                    <View style={{ gap: spacing(1.5) }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18 }}>
                            {task.title}
                          </Text>
                          <Text style={{ color: colors.textMuted, fontSize: 14, marginTop: spacing(0.25) }}>
                            {eventTitle}
                          </Text>
                        </View>
                        <View
                          style={{
                            backgroundColor: getStatusColor(task.status),
                            paddingHorizontal: spacing(1),
                            paddingVertical: spacing(0.5),
                            borderRadius: 8,
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: spacing(0.5),
                          }}
                        >
                          <MaterialIcons
                            name={getStatusIcon(task.status) as any}
                            size={16}
                            color="white"
                          />
                          <Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>
                            {task.status.replace('_', ' ').toUpperCase()}
                          </Text>
                        </View>
                      </View>

                      <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
                        {task.description}
                      </Text>

                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          paddingTop: spacing(1),
                          borderTopWidth: 1,
                          borderColor: colors.border,
                        }}
                      >
                        <View>
                          <Text style={{ color: colors.textMuted, fontSize: 12 }}>Assigned</Text>
                          <Text style={{ color: colors.text, fontSize: 14 }}>
                            {formatDate(task.assignedDate)}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={{ color: colors.textMuted, fontSize: 12 }}>Due Date</Text>
                          <Text style={{ color: colors.text, fontSize: 14 }}>
                            {formatDate(task.dueDate)}
                          </Text>
                        </View>
                      </View>

                      {task.completionProof && (
                        <View
                          style={{
                            backgroundColor: colors.surface,
                            padding: spacing(1.5),
                            borderRadius: 8,
                            borderWidth: 1,
                            borderColor: colors.border,
                          }}
                        >
                          <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5) }}>
                            Completion Proof
                          </Text>
                          {task.completionProof.photos && task.completionProof.photos.length > 0 && (
                            <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                              📷 {task.completionProof.photos.length} photo(s) uploaded
                            </Text>
                          )}
                          {task.completionProof.notes && (
                            <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: spacing(0.5) }}>
                              {task.completionProof.notes}
                            </Text>
                          )}
                        </View>
                      )}

                      <Button
                        variant="outline"
                        title="View Details"
                        onPress={() => router.push(`/task/${taskId}?vendorId=${id}`)}
                      />
                    </View>
                  </Card>
                );
              })}
            </View>
          ) : (
            <Card>
              <View style={{ padding: spacing(2), alignItems: 'center' }}>
                <MaterialIcons name="assignment" size={48} color={colors.textMuted} style={{ marginBottom: spacing(1) }} />
                <Text style={{ color: colors.textMuted, marginBottom: spacing(2), textAlign: 'center' }}>
                  No tasks assigned to this vendor yet.
                </Text>
                <Button title="Assign First Task" onPress={() => router.push(`/vendor/${id}/add-task`)} />
              </View>
            </Card>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

